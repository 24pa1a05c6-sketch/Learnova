const mongoose = require('mongoose');
const store = require('./store');

const lessonSchema = new mongoose.Schema({
  documentId: { type: String, required: true },
  topicId: { type: String, required: true },
  title: { type: String, required: true },
  subject: { type: String, default: 'General Study' },
  learningLevel: { type: String, default: 'College' },
  language: { type: String, default: 'English' },
  estimatedMinutes: { type: Number, default: 5 },
  segments: [
    {
      segmentId: String,
      topicId: String,
      title: String,
      strategy: String,
      narrationText: String,
      audioUrl: String,
      actualDurationSeconds: Number,
      boardActions: Array,
      sourceReferences: {
        sourcePages: [Number],
        sourceChunks: [String],
        externalSources: [Object]
      }
    }
  ],
  externalSources: [
    {
      title: String,
      url: String,
      publisher: String,
      domain: String,
      relevantTopic: String,
      informationUsed: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

let LessonModel;
try {
  LessonModel = mongoose.model('Lesson', lessonSchema);
} catch (e) {
  LessonModel = mongoose.model('Lesson');
}

const saveLesson = async (data) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const lesson = new LessonModel(data);
      const saved = await lesson.save();
      store.saveLessonRecord(saved.toObject());
      return saved;
    } catch (err) {
      console.warn('[Mongoose Save Warning] MongoDB lesson save error:', err.message);
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`MongoDB Atlas lesson save failed: ${err.message} (DEVELOPMENT_FALLBACK_ENABLED=false)`);
      }
    }
  } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.saveLessonRecord(data);
};

const getLessonById = async (id) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const lesson = await LessonModel.findById(id);
      if (lesson) return lesson;
    } catch (err) {
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`MongoDB Atlas lesson read failed: ${err.message} (DEVELOPMENT_FALLBACK_ENABLED=false)`);
      }
    }
  } else if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
    throw new Error('MongoDB Atlas is disconnected and DEVELOPMENT_FALLBACK_ENABLED=false');
  }
  return store.getLessonRecord(id);
};

const getCachedLessonByTopic = async (documentId, topicId) => {
  if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false' && mongoose.connection.readyState !== 1) {
    return null;
  }
  return store.getCachedLesson(documentId, topicId);
};

module.exports = {
  LessonModel,
  saveLesson,
  getLessonById,
  getCachedLessonByTopic
};
