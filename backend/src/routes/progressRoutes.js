const express = require('express');
const router = express.Router();
const store = require('../models/store');
const { requireAuth } = require('../middleware/authMiddleware');

// GET /api/progress - Get user's learning progress
router.get('/', requireAuth, (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId || 'user_default';
    const documentId = req.query.documentId;
    if (documentId) {
      const progress = store.getProgress(userId, documentId);
      return res.json({ success: true, data: progress });
    }
    // Return all progress records for this user
    const allProgress = store.getProgress ? store.getProgress(userId, 'default') : {};
    return res.json({ success: true, data: allProgress });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/progress/:documentId - Get progress for specific document
router.get('/:documentId', requireAuth, (req, res) => {
  try {
    const userId = req.user?._id || req.query.userId || 'user_default';
    const { documentId } = req.params;
    const progress = store.getProgress(userId, documentId);
    return res.json({ success: true, data: progress });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/progress/:documentId - Update progress for specific document
router.post('/:documentId', requireAuth, (req, res) => {
  try {
    const userId = req.user?._id || req.body.userId || 'user_default';
    const { documentId } = req.params;
    const updated = store.saveProgress(userId, documentId, req.body);
    return res.json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
