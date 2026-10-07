const mongoose = require('mongoose');
const store = require('../models/store');
const { getBalanceAndHistory, estimateCost } = require('../services/creditService');

const getCreditBalanceHandler = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required to view credit balance.' });
    }

    let balance = 0;
    let role = req.user.role || 'student';

    if (mongoose.connection.readyState === 1) {
      const UserModel = mongoose.models.User || mongoose.model('User');
      let dbUser = null;
      if (mongoose.Types.ObjectId.isValid(userId)) {
        dbUser = await UserModel.findById(userId);
      }
      if (!dbUser && req.user.email) {
        dbUser = await UserModel.findOne({ email: req.user.email.toLowerCase().trim() });
      }
      if (dbUser) {
        balance = dbUser.role === 'admin' ? 999999 : (dbUser.credits ?? 100);
        role = dbUser.role;
      }
    } else {
      const u = store.getUser(userId) || store.getUserByEmail(req.user.email);
      balance = u ? (u.role === 'admin' ? 999999 : (u.credits ?? 100)) : 100;
      role = u?.role || role;
    }

    const transactions = store.getCreditTransactions(userId);
    return res.json({
      success: true,
      credits: balance,
      data: {
        userId,
        currentCredits: balance,
        credits: balance,
        role,
        transactions
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getCreditTransactionsHandler = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required to view transactions.' });
    }
    const transactions = store.getCreditTransactions(userId);
    return res.json({ success: true, data: transactions });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const estimateCreditCostHandler = (req, res) => {
  try {
    const { operation, params = {} } = req.body;
    const estimate = estimateCost(operation, params);
    return res.json({ success: true, data: estimate });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getCreditBalanceHandler,
  getCreditTransactionsHandler,
  estimateCreditCostHandler
};
