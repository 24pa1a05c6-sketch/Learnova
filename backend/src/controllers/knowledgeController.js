const { getKnowledgeMap, getExamInsights, getTopicContext } = require('../services/knowledgeService');

const getKnowledgeMapHandler = async (req, res) => {
  try {
    const documentId = req.params.documentId;
    const kmap = getKnowledgeMap(documentId);
    if (!kmap) {
      return res.status(404).json({ success: false, error: 'Knowledge Map not found for this document' });
    }
    return res.json({ success: true, data: kmap });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getExamInsightsHandler = async (req, res) => {
  try {
    const documentId = req.params.documentId;
    const insights = getExamInsights(documentId);
    if (!insights) {
      return res.status(404).json({ success: false, error: 'No exam insights found for this document' });
    }
    return res.json({ success: true, data: insights });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getTopicContextHandler = async (req, res) => {
  try {
    const { documentId, topicId } = req.params;
    const context = getTopicContext(documentId, topicId);
    if (!context) {
      return res.status(404).json({ success: false, error: 'Topic context not found' });
    }
    return res.json({ success: true, data: context });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getKnowledgeMapHandler,
  getExamInsightsHandler,
  getTopicContextHandler
};
