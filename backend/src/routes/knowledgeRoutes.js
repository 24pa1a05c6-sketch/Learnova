const express = require('express');
const router = express.Router();
const {
  getKnowledgeMapHandler,
  getExamInsightsHandler,
  getTopicContextHandler
} = require('../controllers/knowledgeController');

router.get('/:documentId', getKnowledgeMapHandler);
router.get('/:documentId/exam', getExamInsightsHandler);
router.get('/:documentId/topics/:topicId', getTopicContextHandler);

module.exports = router;
