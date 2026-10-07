const express = require('express');
const router = express.Router();
const {
  estimateLessonCostHandler,
  generateLessonHandler,
  getLessonHandler,
  generateLessonAudioHandler,
  getLessonSegmentAudioHandler
} = require('../controllers/lessonController');

const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.post('/estimate', estimateLessonCostHandler);
router.post('/generate', optionalAuth, generateLessonHandler);
router.get('/:id', getLessonHandler);
router.post('/:id/audio', optionalAuth, generateLessonAudioHandler);
router.get('/:id/segments/:index/audio', optionalAuth, getLessonSegmentAudioHandler);
router.post('/:id/segments/:index/audio', optionalAuth, getLessonSegmentAudioHandler);

module.exports = router;
