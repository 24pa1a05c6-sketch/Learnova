const express = require('express');
const {
  askDoubtHandler,
  createDoubtHandler,
  postDoubtMessageHandler,
  getDoubtSessionHandler
} = require('../controllers/doubtController');

const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', requireAuth, createDoubtHandler);
router.post('/ask', requireAuth, askDoubtHandler);
router.post('/:sessionId/messages', requireAuth, postDoubtMessageHandler);
router.get('/:sessionId', requireAuth, getDoubtSessionHandler);

module.exports = router;
