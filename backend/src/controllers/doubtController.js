const { resolveDoubt } = require('../services/doubtService');
const store = require('../models/store');

const askDoubtHandler = async (req, res) => {
  try {
    const {
      documentId,
      topicTitle,
      currentSegmentTitle,
      currentNarration,
      previousNarrations = [],
      activeBoardState = [],
      sourcePages = [],
      question,
      conversationHistory = [],
      learningLevel = 'college',
      language = 'en',
      gender = 'male',
      sessionId
    } = req.body;

    const effectiveUserId = req.user?._id || req.body?.userId || 'user_admin';

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }

    console.log(`[Doubt Controller] User "${effectiveUserId}" asked: "${question}" (Topic: ${topicTitle}, Segment: ${currentSegmentTitle}, Gender: ${gender})`);

    const result = await resolveDoubt({
      documentId,
      topicTitle,
      currentSegmentTitle,
      currentNarration,
      previousNarrations,
      activeBoardState,
      sourcePages,
      question,
      conversationHistory,
      learningLevel,
      language,
      gender,
      userId: effectiveUserId,
      sessionId
    });

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('[Doubt Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * POST /api/doubts - Create/Ask a new doubt
 */
const createDoubtHandler = askDoubtHandler;

/**
 * POST /api/doubts/:sessionId/messages - Add a follow-up message to an existing doubt session
 */
const postDoubtMessageHandler = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const {
      question,
      documentId,
      topicTitle,
      currentSegmentTitle,
      currentNarration,
      activeBoardState = [],
      sourcePages = [],
      learningLevel = 'college',
      language = 'en',
      gender = 'male'
    } = req.body;

    const effectiveUserId = req.user?._id || req.body?.userId || 'user_admin';

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Follow-up question cannot be empty.' });
    }

    // Retrieve previous messages from store for multi-turn conversational context
    const existingSession = store.getDoubtSessionRecord(sessionId);
    const conversationHistory = (existingSession.messages || []).map(m => ({
      question: m.question,
      answerText: m.answerText
    }));

    const result = await resolveDoubt({
      documentId: documentId || existingSession.documentId,
      topicTitle: topicTitle || existingSession.topicTitle || 'Current Topic',
      currentSegmentTitle: currentSegmentTitle || existingSession.currentSegmentTitle,
      currentNarration: currentNarration || '',
      previousNarrations: [],
      activeBoardState,
      sourcePages,
      question,
      conversationHistory,
      learningLevel,
      language,
      gender,
      userId: effectiveUserId,
      sessionId
    });

    return res.json({
      success: true,
      data: {
        sessionId,
        ...result
      }
    });
  } catch (error) {
    console.error('[Doubt Message Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * GET /api/doubts/:sessionId - Retrieve doubt history for a session
 */
const getDoubtSessionHandler = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = store.getDoubtSessionRecord(sessionId);
    return res.json({
      success: true,
      data: session
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  askDoubtHandler,
  createDoubtHandler,
  postDoubtMessageHandler,
  getDoubtSessionHandler
};
