const express = require('express');
const router = express.Router();
const {
  upload,
  uploadDocumentHandler,
  analyzeDocumentHandler,
  getDocumentHandler,
  getDocumentAnalysisHandler,
  getDocumentTopicsHandler,
  listDocumentsHandler,
  deleteDocumentHandler,
  getProgressHandler,
  updateProgressHandler
} = require('../controllers/documentController');

const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

router.post('/upload', requireAuth, upload.single('file'), uploadDocumentHandler);
router.post('/:id/analyze', requireAuth, analyzeDocumentHandler);
router.get('/:id/topics', getDocumentTopicsHandler);
router.get('/:id/analysis', getDocumentAnalysisHandler);
router.get('/:id/progress', requireAuth, getProgressHandler);
router.post('/:id/progress', requireAuth, updateProgressHandler);
router.delete('/:id', requireAuth, deleteDocumentHandler);
router.get('/:id', getDocumentHandler);
router.get('/', optionalAuth, listDocumentsHandler);

module.exports = router;
