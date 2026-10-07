const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const store = require('../models/store');

const JWT_SECRET = process.env.JWT_SECRET || 'learnova_super_secret_jwt_key_2026';

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token || token === 'null' || token === 'undefined') {
    return res.status(401).json({ success: false, error: 'Authentication required. Missing Bearer token.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, error: 'Invalid token payload.' });
    }

    const userId = decoded.userId.toString();

    // Check MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      const UserModel = mongoose.models.User || mongoose.model('User');
      let user = null;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        user = await UserModel.findById(userId);
      }
      if (!user && decoded.email) {
        user = await UserModel.findOne({ email: decoded.email.toLowerCase().trim() });
      }
      if (user) {
        req.user = {
          id: user._id.toString(),
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          credits: user.role === 'admin' ? 999999 : (user.credits ?? 100)
        };
        return next();
      }
    }

    // Disk store fallback when MongoDB is unreachable
    const memUser = store.getUserById(userId) || store.getUserByEmail(decoded.email);
    if (memUser) {
      req.user = {
        id: memUser._id.toString(),
        _id: memUser._id.toString(),
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        credits: memUser.role === 'admin' ? 999999 : (memUser.credits ?? 100)
      };
      return next();
    }

    return res.status(401).json({ success: false, error: 'User associated with this token no longer exists.' });
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired authorization token.' });
  }
};

const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      return next();
    }
    return res.status(403).json({ success: false, error: 'Forbidden: Admin access required.' });
  });
};

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token || token === 'null' || token === 'undefined') {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.userId) {
      req.user = null;
      return next();
    }

    const userId = decoded.userId.toString();

    // Check MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      const UserModel = mongoose.models.User || mongoose.model('User');
      let user = null;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        user = await UserModel.findById(userId);
      }
      if (!user && decoded.email) {
        user = await UserModel.findOne({ email: decoded.email.toLowerCase().trim() });
      }
      if (user) {
        req.user = {
          id: user._id.toString(),
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          credits: user.role === 'admin' ? 999999 : (user.credits ?? 100)
        };
        return next();
      }
    }

    // Disk store fallback when MongoDB is unreachable
    const memUser = store.getUserById(userId) || store.getUserByEmail(decoded.email);
    if (memUser) {
      req.user = {
        id: memUser._id.toString(),
        _id: memUser._id.toString(),
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        credits: memUser.role === 'admin' ? 999999 : (memUser.credits ?? 100)
      };
      return next();
    }

    req.user = null;
    return next();
  } catch (err) {
    req.user = null;
    return next();
  }
};

module.exports = {
  JWT_SECRET,
  requireAuth,
  requireAdmin,
  optionalAuth
};

