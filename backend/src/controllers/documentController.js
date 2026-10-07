const multer = require('multer');
const { extractTextFromPDF } = require('../services/pdfService');
const { analyzeDocument } = require('../services/analysisService');
const { buildKnowledgeMap, getKnowledgeMap } = require('../services/knowledgeService');
const { saveDocument, getDocumentById, getAllDocuments } = require('../models/Document');
const { deductCredits, estimateCost } = require('../services/creditService');
const store = require('../models/store');

// Memory storage for file uploads
const upload = multer({
  limits: { fileSize: 30 * 1024 * 1024 }, // 30MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF documents are supported'));
    }
  }
});

const uploadDocumentHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No PDF file uploaded' });
    }

    console.log(`[Document Controller] Processing PDF upload: ${req.file.originalname} (${req.file.size} bytes)`);

    const extracted = await extractTextFromPDF(req.file.buffer, req.file.originalname);

    const effectiveUserId = req.user?._id || req.body?.userId || 'user_admin';

    const docData = {
      userId: effectiveUserId,
      filename: req.file.originalname,
      title: extracted.title,
      fileSize: req.file.size,
      extractedText: extracted.text,
      rawText: extracted.rawText,
      numPages: extracted.numPages,
      pages: extracted.pages,
      chunks: extracted.chunks,
      summary: extracted.text.slice(0, 600) + '...',
      status: 'ready'
    };

    const savedDoc = await saveDocument(docData);

    return res.status(201).json({
      success: true,
      data: {
        documentId: savedDoc._id,
        filename: savedDoc.filename,
        title: savedDoc.title,
        numPages: savedDoc.numPages,
        pageCount: savedDoc.pages?.length || savedDoc.numPages,
        extractedTextPreview: savedDoc.extractedText.slice(0, 300) + '...'
      }
    });
  } catch (error) {
    console.error('[Document Upload Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const analyzeDocumentHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    const effectiveUserId = req.user?._id || req.body?.userId || 'user_admin';
    const isAdmin = req.user?.role === 'admin' || effectiveUserId === 'user_admin';
    const { level = 'college', language = 'en', skipCreditDeduction = false, force = false } = req.body;

    const doc = await getDocumentById(documentId);
    if (!doc) {
      return res.status(404).json({ success: false, error: `Document ${documentId} not found` });
    }

    // Check if document already has an analysis (unless force=true)
    if (!force) {
      const existingAnalysis = store.getAnalysisByDocumentId(documentId);
      const existingKmap = store.getKnowledgeMapByDocumentId(documentId);
      if (existingAnalysis && existingKmap) {
        console.log(`[Document Controller] Returning cached analysis for document "${documentId}"`);
        return res.json({
          success: true,
          data: {
            analysis: existingAnalysis,
            knowledgeMap: existingKmap,
            teachingPlan: existingAnalysis.teachingPlan,
            isCached: true
          }
        });
      }
    }

    // Deduct credits for analysis - STRICT BACKEND RULE: Admin is NEVER charged!
    if (!skipCreditDeduction && !isAdmin) {
      const costEstimate = estimateCost('pdf_analysis', { pageCount: doc.numPages });
      await deductCredits({
        userId: effectiveUserId,
        type: 'pdf_analysis',
        operation: `Deep Analysis: ${doc.filename}`,
        credits: costEstimate.estimatedCredits,
        referenceId: documentId
      });
    }

    // Run deep 11-stage analysis
    const analysis = await analyzeDocument({
      documentId: doc._id,
      pages: doc.pages || [{ pageNumber: 1, text: doc.extractedText, charCount: doc.extractedText.length }],
      chunks: doc.chunks || [],
      filename: doc.filename,
      title: doc.title,
      rawText: doc.rawText || doc.extractedText
    }, { level, language });

    // Compile and store structured KnowledgeMap
    const knowledgeMap = buildKnowledgeMap(analysis);

    return res.json({
      success: true,
      data: {
        analysis,
        knowledgeMap,
        teachingPlan: analysis.teachingPlan,
        isCached: false
      }
    });
  } catch (error) {
    console.error('[Document Analyze Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getDocumentHandler = async (req, res) => {
  try {
    const doc = await getDocumentById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    return res.json({ success: true, data: doc });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getDocumentAnalysisHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    const analysis = store.getAnalysisByDocumentId(documentId);
    const knowledgeMap = store.getKnowledgeMapByDocumentId(documentId);

    if (!analysis) {
      return res.status(404).json({ success: false, error: 'Analysis not found for this document' });
    }

    return res.json({
      success: true,
      data: {
        analysis,
        knowledgeMap,
        teachingPlan: analysis.teachingPlan
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const listDocumentsHandler = async (req, res) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const filterUserId = (isAdmin || !req.user) ? null : req.user?._id;
    const docs = await getAllDocuments(filterUserId);
    const enriched = (docs || []).map(doc => {
      const d = doc.toObject ? doc.toObject() : doc;
      const analysis = store.getAnalysisByDocumentId(d._id);
      return {
        ...d,
        topicsCount: analysis?.topics?.length || (analysis?.units?.[0]?.topics?.length) || 0,
        defsCount: analysis?.definitions?.length || 0,
        formulasCount: analysis?.formulas?.length || 0,
        subject: analysis?.subject || 'Academic Curriculum',
        unitTitle: analysis?.unitTitle || d.title
      };
    });
    return res.json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const deleteDocumentHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    store.deleteDocumentAndData(documentId);
    return res.json({ success: true, message: `Document ${documentId} and all associated analyses, lessons, and data deleted.` });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getProgressHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    const userId = req.user?._id || req.query.userId || 'user_default';
    const progress = store.getProgress(userId, documentId);
    return res.json({ success: true, data: progress });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const updateProgressHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    const userId = req.user?._id || req.body.userId || 'user_default';
    const progressData = req.body;
    const updated = store.saveProgress(userId, documentId, progressData);
    return res.json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getDocumentTopicsHandler = async (req, res) => {
  try {
    const documentId = req.params.id;
    const analysis = store.getAnalysisByDocumentId(documentId);
    if (!analysis) {
      return res.status(404).json({ success: false, error: 'Analysis not found for this document. Run analysis first.' });
    }
    const topics = analysis.topics || (analysis.units || []).flatMap(u => u.topics || []);
    return res.json({
      success: true,
      data: {
        documentId,
        subject: analysis.subject,
        unitTitle: analysis.unitTitle,
        topicsCount: topics.length,
        topics
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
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
};
