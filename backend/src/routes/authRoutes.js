const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getMe, 
  forgotPassword,
  resetPassword,
  resetDemoData,
  listUsers,
  adjustUserCredits,
  getAdminStats
} = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

router.post('/signup', register);
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', requireAuth, getMe);
router.post('/reset-demo', requireAuth, requireAdmin, resetDemoData);
router.get('/users', requireAuth, requireAdmin, listUsers);
router.post('/users/:id/credits', requireAuth, requireAdmin, adjustUserCredits);
router.get('/stats', requireAuth, requireAdmin, getAdminStats);

module.exports = router;
