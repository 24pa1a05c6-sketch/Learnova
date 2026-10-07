const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const store = require('../models/store');
const { 
  UserModel, 
  createUser, 
  findUserByEmail, 
  comparePassword, 
  isDbConnected 
} = require('../models/User');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { AUDIO_DIR } = require('../services/ttsService');

const register = async (req, res) => {
  try {
    const { name, email, password, role = 'student' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Full name, email, and password are required.' });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Full name must be at least 2 characters long.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters long.' });
    }

    const existing = isDbConnected()
      ? await UserModel.findOne({ email: cleanEmail })
      : store.getUserByEmail(cleanEmail);

    if (existing) {
      return res.status(400).json({ success: false, error: 'A user with this email already exists.' });
    }

    const newUser = await createUser({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: role === 'admin' ? 'admin' : 'student',
      credits: role === 'admin' ? 999999 : 100
    });

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Account created successfully with 100 free credits.',
      data: {
        token,
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          credits: newUser.credits
        }
      }
    });
  } catch (error) {
    console.error('[Auth Controller Register Error]:', error);
    const status = error.status || 500;
    return res.status(status).json({ success: false, error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!isDbConnected() && process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
      return res.status(503).json({ 
        success: false, 
        error: 'MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false. Cannot authenticate against real database.' 
      });
    }

    let user = isDbConnected()
      ? await UserModel.findOne({ email: cleanEmail })
      : store.getUserByEmail(cleanEmail);

    // Seed default admin/student if first time access
    if (!user && (cleanEmail === 'admin@learnova.edu' || cleanEmail === 'student@learnova.edu')) {
      if (isDbConnected()) {
        const { seedDefaultUsersInAtlas } = require('../models/User');
        await seedDefaultUsersInAtlas();
        user = await UserModel.findOne({ email: cleanEmail });
      } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED !== 'false') {
        user = store.getUserByEmail(cleanEmail);
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const passwordHash = user.passwordHash || (user.toObject && user.toObject().passwordHash);
    const isMatch = await comparePassword(password, passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const userId = (user._id || user.id).toString();
    const token = jwt.sign(
      { userId, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({
      success: true,
      data: {
        token,
        user: {
          _id: userId,
          name: user.name,
          email: user.email,
          role: user.role,
          credits: user.role === 'admin' ? 999999 : (user.credits || 100)
        }
      }
    });
  } catch (error) {
    console.error('[Auth Controller Login Error]:', error);
    const status = error.status || 500;
    return res.status(status).json({ success: false, error: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, error: 'Authentication required. Please log in.' });
    }

    let liveUser = null;
    if (isDbConnected()) {
      if (user._id && require('mongoose').Types.ObjectId.isValid(user._id)) {
        liveUser = await UserModel.findById(user._id);
      }
      if (!liveUser && user.email) {
        liveUser = await UserModel.findOne({ email: user.email.toLowerCase().trim() });
      }
    } else {
      liveUser = store.getUserById(user._id) || store.getUserByEmail(user.email);
    }

    const currentRecord = liveUser ? (liveUser.toObject ? liveUser.toObject() : liveUser) : user;
    const finalCredits = currentRecord.role === 'admin' ? 999999 : (currentRecord.credits ?? 100);

    return res.json({
      success: true,
      credits: finalCredits,
      data: {
        _id: (currentRecord._id || user._id).toString(),
        name: currentRecord.name || user.name,
        email: currentRecord.email || user.email,
        role: currentRecord.role || user.role,
        credits: finalCredits
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const resetTokens = new Map();

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const user = isDbConnected() 
      ? await UserModel.findOne({ email: cleanEmail })
      : await findUserByEmail(cleanEmail);

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists with this email, password reset instructions have been generated.'
      });
    }

    const resetToken = 'rst_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10);
    resetTokens.set(resetToken, {
      email: cleanEmail,
      expiresAt: Date.now() + 3600000 // 1 hour
    });

    if (isDbConnected()) {
      await UserModel.updateOne(
        { email: cleanEmail },
        { resetToken, resetExpires: new Date(Date.now() + 3600000) }
      );
    }

    console.log(`[Auth] Password reset token generated for ${cleanEmail}: ${resetToken}`);

    return res.json({
      success: true,
      message: 'Password reset token generated successfully.',
      data: {
        resetToken,
        instructions: 'Use this resetToken with your new password at POST /api/auth/reset-password'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ success: false, error: 'Email, resetToken, and newPassword are required.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters long.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let isValidToken = false;

    if (isDbConnected()) {
      const user = await UserModel.findOne({ email: cleanEmail, resetToken });
      if (user && user.resetExpires && user.resetExpires > new Date()) {
        isValidToken = true;
        const salt = await bcrypt.genSalt(10);
        user.passwordHash = await bcrypt.hash(newPassword, salt);
        user.resetToken = null;
        user.resetExpires = null;
        user.updatedAt = new Date();
        await user.save();
      }
    }

    if (!isValidToken) {
      const tokenData = resetTokens.get(resetToken);
      if (!tokenData || tokenData.email !== cleanEmail || Date.now() > tokenData.expiresAt) {
        return res.status(400).json({ success: false, error: 'Invalid or expired password reset token.' });
      }
      const salt = await bcrypt.genSalt(10);
      const newHash = await bcrypt.hash(newPassword, salt);
      const memUser = store.getUserByEmail(cleanEmail);
      if (memUser) {
        memUser.passwordHash = newHash;
        memUser.updatedAt = new Date().toISOString();
        store.saveUser(memUser);
      }
      resetTokens.delete(resetToken);
    }

    return res.json({
      success: true,
      message: 'Password reset successfully. You can now login with your new credentials.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const resetDemoData = async (req, res) => {
  try {
    if (req.user && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Only administrators can reset demo data.' });
    }
    const result = store.resetDatabase({ preserveUsers: true });
    return res.json({ success: true, message: result.message });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const listUsers = async (req, res) => {
  try {
    if (isDbConnected()) {
      const users = await UserModel.find({}, '-passwordHash').lean();
      return res.json({ success: true, data: users });
    }
    const users = store.getAllUsers();
    return res.json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const adjustUserCredits = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, reason } = req.body;
    let currentCredits = 100;

    if (isDbConnected() && require('mongoose').Types.ObjectId.isValid(id)) {
      const user = await UserModel.findById(id);
      if (user) {
        currentCredits = user.credits;
        const newBal = Math.max(0, currentCredits + Number(amount || 0));
        user.credits = newBal;
        user.updatedAt = new Date();
        await user.save();
        store.updateUserCredits(id, newBal);
        return res.json({ success: true, data: { userId: id, newBalance: newBal } });
      }
    }

    const user = store.getUser(id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    const newBal = Math.max(0, (user.credits || 0) + Number(amount || 0));
    store.updateUserCredits(id, newBal);
    return res.json({ success: true, data: { userId: id, newBalance: newBal } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    let userCount = 0;
    if (isDbConnected()) {
      userCount = await UserModel.countDocuments();
    } else {
      userCount = store.getAllUsers().length;
    }

    const documents = store.getAllDocumentRecords();
    const transactions = store.getCreditTransactions();
    const lessons = store.getAllLessons ? store.getAllLessons() : [];
    
    let audioCount = 0;
    try {
      if (fs.existsSync(AUDIO_DIR)) {
        audioCount = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3')).length;
      }
    } catch (_) {}

    return res.json({
      success: true,
      data: {
        totalUsers: userCount,
        totalDocuments: documents.length,
        totalTransactions: transactions.length,
        totalLessons: lessons.length,
        ttsAudioCount: audioCount,
        systemHealth: {
          status: 'online',
          uptime: Math.round(process.uptime()),
          memoryUsageMb: Math.round(process.memoryUsage().heapUsed / (1024 * 1024)),
          ttsProvider: process.env.TTS_PROVIDER || 'EdgeNeuralTTS',
          mongodbConnected: require('mongoose').connection.readyState === 1
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  resetDemoData,
  listUsers,
  adjustUserCredits,
  getAdminStats
};
