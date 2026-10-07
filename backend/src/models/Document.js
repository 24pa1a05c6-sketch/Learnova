const mongoose = require('mongoose');
const store = require('./store');

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  fileSize: { type: Number, required: true },
  extractedText: { type: String, required: true },
  numPages: { type: Number, default: 1 },
  pages: [{ pageNumber: Number, text: String, charCount: Number }],
  summary: { type: String, default: '' },
  status: { type: String, enum: ['processing', 'ready', 'failed'], default: 'ready' },
  createdAt: { type: Date, default: Date.now }
});

let DocumentModel;
try {
  DocumentModel = mongoose.model('Document', documentSchema);
} catch (e) {
  DocumentModel = mongoose.model('Document');
}

const saveDocument = async (data) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const doc = new DocumentModel(data);
      const saved = await doc.save();
      store.saveDocumentRecord(saved.toObject());
      return saved;
    } catch (err) {
      console.warn('[Mongoose Save Warning] MongoDB save error:', err.message);
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`MongoDB Atlas document save failed: ${err.message} (DEVELOPMENT_FALLBACK_ENABLED=false)`);
      }
    }
  } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.saveDocumentRecord(data);
};

const getDocumentById = async (id) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const doc = await DocumentModel.findById(id);
      if (doc) return doc;
    } catch (err) {
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`MongoDB Atlas document read failed: ${err.message} (DEVELOPMENT_FALLBACK_ENABLED=false)`);
      }
    }
  } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.getDocumentRecord(id);
};

const getAllDocuments = async (userId = null) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const query = userId ? { userId } : {};
      const docs = await DocumentModel.find(query).sort({ createdAt: -1 });
      if (docs && docs.length > 0) return docs;
    } catch (err) {
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`MongoDB Atlas documents query failed: ${err.message} (DEVELOPMENT_FALLBACK_ENABLED=false)`);
      }
    }
  } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.getAllDocumentRecords(userId);
};

module.exports = {
  DocumentModel,
  saveDocument,
  getDocumentById,
  getAllDocuments
};
