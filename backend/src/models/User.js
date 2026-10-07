const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const store = require('./store');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  credits: { type: Number, default: 100 },
  resetToken: { type: String, default: null },
  resetExpires: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

let UserModel;
try {
  UserModel = mongoose.model('User', userSchema);
} catch (e) {
  UserModel = mongoose.model('User');
}

const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

const comparePassword = async (plainPassword, hash) => {
  return bcrypt.compare(plainPassword, hash);
};

const isDbConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Seed default admin and student users into MongoDB Atlas on startup
const seedDefaultUsersInAtlas = async () => {
  if (!isDbConnected()) return;
  try {
    const adminEmail = 'admin@learnova.edu';
    const existingAdmin = await UserModel.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const adminHash = await hashPassword('admin123');
      await UserModel.create({
        name: 'Learnova Administrator',
        email: adminEmail,
        passwordHash: adminHash,
        role: 'admin',
        credits: 999999
      });
      console.log('[MongoDB Atlas] ✓ Seeded default admin account (admin@learnova.edu)');
    }

    const studentEmail = 'student@learnova.edu';
    const existingStudent = await UserModel.findOne({ email: studentEmail });
    if (!existingStudent) {
      const studentHash = await hashPassword('student123');
      await UserModel.create({
        name: 'Student Learner',
        email: studentEmail,
        passwordHash: studentHash,
        role: 'student',
        credits: 100
      });
      console.log('[MongoDB Atlas] ✓ Seeded default student account (student@learnova.edu)');
    }
  } catch (err) {
    console.warn('[MongoDB Atlas] Note while seeding default accounts:', err.message);
  }
};

// Automatically seed when connection is ready or opens
if (isDbConnected()) {
  seedDefaultUsersInAtlas();
} else {
  mongoose.connection.once('open', seedDefaultUsersInAtlas);
}

const createUser = async ({ name, email, password, role = 'student', credits = 100 }) => {
  const cleanEmail = email.toLowerCase().trim();
  if (isDbConnected()) {
    const existing = await UserModel.findOne({ email: cleanEmail });
    if (existing) {
      const err = new Error('A user with this email already exists.');
      err.status = 400;
      throw err;
    }

    const passwordHash = await hashPassword(password);
    const user = new UserModel({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: role === 'admin' ? 'admin' : 'student',
      credits: role === 'admin' ? 999999 : credits
    });

    const saved = await user.save();
    const plain = saved.toObject();
    plain._id = plain._id.toString();

    try {
      store.saveUser(plain);
    } catch (_) {}

    return plain;
  }

  if (!isDbConnected()) {
    if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
      throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
    }
  }

  // Fallback to persistent disk store when MongoDB is disconnected
  const existing = store.getUserByEmail(cleanEmail);
  if (existing) {
    const err = new Error('A user with this email already exists.');
    err.status = 400;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  const plain = {
    _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: name.trim(),
    email: cleanEmail,
    passwordHash,
    role: role === 'admin' ? 'admin' : 'student',
    credits: role === 'admin' ? 999999 : credits,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  store.saveUser(plain);
  return plain;
};

const findUserByEmail = async (email) => {
  const cleanEmail = (email || '').toLowerCase().trim();
  if (isDbConnected()) {
    const user = await UserModel.findOne({ email: cleanEmail });
    if (!user) return null;
    const plain = user.toObject();
    plain._id = plain._id.toString();
    return plain;
  }
  if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.getUserByEmail(cleanEmail) || null;
};

const findUserById = async (id) => {
  if (isDbConnected()) {
    let user = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      user = await UserModel.findById(id);
    }
    if (!user) {
      user = await UserModel.findOne({ 
        $or: [
          { email: id.toLowerCase().trim() },
          { email: id === 'user_admin' ? 'admin@learnova.edu' : id === 'user_student' ? 'student@learnova.edu' : 'none' }
        ] 
      });
    }

    if (!user) return null;
    const plain = user.toObject();
    plain._id = plain._id.toString();
    return plain;
  }
  if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.getUserById(id) || store.getUser(id) || null;
};

module.exports = {
  UserModel,
  hashPassword,
  comparePassword,
  createUser,
  findUserByEmail,
  findUserById,
  isDbConnected,
  seedDefaultUsersInAtlas
};
