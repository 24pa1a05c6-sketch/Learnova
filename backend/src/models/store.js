const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Data storage directory
const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'learnova_db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbState = {
  users: {},
  creditTransactions: [],
  documents: {},
  analyses: {},
  knowledgeMaps: {},
  teachingPlans: {},
  lessons: {},
  doubtSessions: {},
  sources: {},
  progress: {}
};

// Seed default users if missing
const ensureDefaultUsers = () => {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const studentHash = bcrypt.hashSync('student123', 10);

  if (!dbState.users['user_admin']) {
    dbState.users['user_admin'] = {
      _id: 'user_admin',
      name: 'Learnova Administrator',
      email: 'admin@learnova.edu',
      passwordHash: adminHash,
      role: 'admin',
      credits: 999999,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } else {
    dbState.users['user_admin'].role = 'admin';
    dbState.users['user_admin'].credits = 999999;
  }

  if (!dbState.users['user_student']) {
    dbState.users['user_student'] = {
      _id: 'user_student',
      name: 'Student Learner',
      email: 'student@learnova.edu',
      passwordHash: studentHash,
      role: 'student',
      credits: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } else {
    dbState.users['user_student'].role = 'student';
    dbState.users['user_student'].credits = 100;
  }

  if (!dbState.users['user_default']) {
    dbState.users['user_default'] = {
      _id: 'user_default',
      name: 'Student Learner',
      email: 'student_default@learnova.edu',
      passwordHash: studentHash,
      role: 'student',
      credits: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } else {
    if (!dbState.users['user_default'].passwordHash) {
      dbState.users['user_default'].passwordHash = studentHash;
    }
    if (!dbState.users['user_default'].role) {
      dbState.users['user_default'].role = 'student';
    }
  }

  if (!dbState.progress) {
    dbState.progress = {};
  }
};

// Load existing data from disk on boot
try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    dbState = { ...dbState, ...parsed };
    console.log(`[Store] Loaded persistent database from ${DB_FILE}`);
  }
} catch (err) {
  console.warn('[Store Warning] Failed to read database file, initializing clean state:', err.message);
}

ensureDefaultUsers();

// Helper to save state atomically to disk
const persistState = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Store Error] Failed to persist database state:', err);
  }
};

// Save immediately to ensure seeded users are recorded
persistState();

// ==================== USER & CREDITS ====================

const getUser = (userId = 'user_default') => {
  if (!dbState.users[userId]) {
    // Search by email or return default student
    const byEmail = Object.values(dbState.users).find(u => u.email === userId);
    if (byEmail) return byEmail;

    dbState.users[userId] = {
      _id: userId,
      name: 'Student Learner',
      email: `${userId}@learnova.edu`,
      passwordHash: bcrypt.hashSync('student123', 10),
      role: 'student',
      credits: 100,
      createdAt: new Date().toISOString()
    };
    persistState();
  }
  return dbState.users[userId];
};

const getUserById = (id) => {
  return dbState.users[id] || null;
};

const getUserByEmail = (email) => {
  const cleanEmail = (email || '').toLowerCase().trim();
  return Object.values(dbState.users).find(u => (u.email || '').toLowerCase() === cleanEmail) || null;
};

const saveUser = (user) => {
  const id = user._id || 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
  const record = {
    _id: id,
    role: user.role || 'student',
    credits: user.role === 'admin' ? 999999 : (user.credits !== undefined ? user.credits : 100),
    createdAt: user.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...user
  };
  dbState.users[id] = record;
  persistState();
  return record;
};

const getAllUsers = () => {
  return Object.values(dbState.users).map(({ passwordHash, ...safe }) => safe);
};

const updateUserCredits = (userId, newBalance) => {
  const user = getUser(userId);
  if (user.role === 'admin') {
    user.credits = 999999;
  } else {
    user.credits = newBalance;
  }
  user.updatedAt = new Date().toISOString();
  persistState();
  return user;
};

const addCreditTransaction = (tx) => {
  const transaction = {
    transactionId: tx.transactionId || 'tx_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    createdAt: new Date().toISOString(),
    status: 'success',
    ...tx
  };
  dbState.creditTransactions.unshift(transaction);
  persistState();
  return transaction;
};

const getCreditTransactions = (userId) => {
  if (!userId) return dbState.creditTransactions;
  return dbState.creditTransactions.filter(tx => tx.userId === userId);
};

// ==================== DOCUMENTS ====================

const saveDocumentRecord = (doc) => {
  const id = doc._id || 'doc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const record = {
    _id: id,
    userId: doc.userId || 'user_admin',
    createdAt: new Date().toISOString(),
    status: 'ready',
    ...doc
  };
  dbState.documents[id] = record;
  persistState();
  return record;
};

const getDocumentRecord = (id) => {
  return dbState.documents[id] || null;
};

const getAllDocumentRecords = (userId = null) => {
  const docs = Object.values(dbState.documents);
  if (userId) {
    return docs
      .filter(d => d.userId === userId || d.userId === 'user_admin' || !d.userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  return docs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const deleteDocumentAndData = (documentId) => {
  delete dbState.documents[documentId];
  delete dbState.analyses['analysis_' + documentId];
  delete dbState.knowledgeMaps['kmap_' + documentId];
  delete dbState.teachingPlans['plan_' + documentId];
  delete dbState.progress[documentId];

  // Remove lessons associated with this documentId
  for (const key of Object.keys(dbState.lessons)) {
    if (dbState.lessons[key]?.documentId === documentId || key.startsWith(`${documentId}_`)) {
      delete dbState.lessons[key];
    }
  }

  // Remove doubt sessions
  for (const key of Object.keys(dbState.doubtSessions)) {
    if (key.includes(documentId)) {
      delete dbState.doubtSessions[key];
    }
  }

  // Remove sources
  for (const key of Object.keys(dbState.sources)) {
    if (key.startsWith(`${documentId}_`)) {
      delete dbState.sources[key];
    }
  }

  persistState();
  return true;
};

// ==================== ANALYSES & KNOWLEDGE MAPS ====================

const saveAnalysisRecord = (analysis) => {
  const id = analysis._id || 'analysis_' + analysis.documentId;
  const record = {
    _id: id,
    createdAt: new Date().toISOString(),
    ...analysis
  };
  dbState.analyses[id] = record;
  persistState();
  return record;
};

const getAnalysisByDocumentId = (documentId) => {
  return dbState.analyses['analysis_' + documentId] || null;
};

const saveKnowledgeMapRecord = (kmap) => {
  const id = kmap._id || 'kmap_' + kmap.documentId;
  const record = {
    _id: id,
    createdAt: new Date().toISOString(),
    ...kmap
  };
  dbState.knowledgeMaps[id] = record;
  persistState();
  return record;
};

const getKnowledgeMapByDocumentId = (documentId) => {
  return dbState.knowledgeMaps['kmap_' + documentId] || null;
};

// ==================== TEACHING PLANS ====================

const saveTeachingPlanRecord = (plan) => {
  const id = plan._id || 'plan_' + plan.documentId;
  const record = {
    _id: id,
    createdAt: new Date().toISOString(),
    ...plan
  };
  dbState.teachingPlans[id] = record;
  persistState();
  return record;
};

const getTeachingPlanByDocumentId = (documentId) => {
  return dbState.teachingPlans['plan_' + documentId] || null;
};

// ==================== LESSONS ====================

const saveLessonRecord = (lesson) => {
  const id = lesson._id || 'les_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const rawLang = (lesson.language || 'en').toLowerCase().trim();
  const langCode = (rawLang === 'english' || rawLang === 'en') ? 'en' :
                   (rawLang === 'telugu' || rawLang === 'te') ? 'te' :
                   (rawLang === 'hindi' || rawLang === 'hi') ? 'hi' : rawLang;
  const genderKey = (lesson.teacherGender || 'male').toLowerCase().trim();
  const record = {
    _id: id,
    createdAt: new Date().toISOString(),
    ...lesson
  };
  dbState.lessons[id] = record;
  
  // Index strictly by all normalized keys to guarantee instant retrieval
  const normTopic = (lesson.topicId || '').replace('_0', '-').replace('_', '-').replace(/^topic-0/, 'topic-');
  dbState.lessons[`${lesson.documentId}_${lesson.topicId}_${langCode}_${genderKey}`] = record;
  dbState.lessons[`${lesson.documentId}_${lesson.topicId}_${langCode}`] = record;
  dbState.lessons[`${lesson.documentId}_${lesson.topicId}_${rawLang}`] = record;
  dbState.lessons[`${lesson.documentId}_${lesson.topicId}`] = record;
  if (normTopic && normTopic !== lesson.topicId) {
    dbState.lessons[`${lesson.documentId}_${normTopic}_${langCode}`] = record;
    dbState.lessons[`${lesson.documentId}_${normTopic}_${rawLang}`] = record;
    dbState.lessons[`${lesson.documentId}_${normTopic}`] = record;
  }
  persistState();
  return record;
};

const getLessonRecord = (id) => {
  return dbState.lessons[id] || null;
};

const getCachedLesson = (documentId, topicId, language = 'en') => {
  if (!documentId) return null;
  const rawLang = (language || 'en').toLowerCase().trim();
  const langKey = (rawLang === 'english' || rawLang === 'en') ? 'en' :
                  (rawLang === 'telugu' || rawLang === 'te') ? 'te' :
                  (rawLang === 'hindi' || rawLang === 'hi') ? 'hi' : rawLang;
  
  // Normalize topic variations: topic_01 <-> topic-1 <-> topic-01
  const cleanTopicId = topicId ? String(topicId).trim() : '';
  const normTopic = cleanTopicId.replace('_0', '-').replace('_', '-').replace(/^topic-0/, 'topic-');
  const zeroTopic = normTopic.replace(/^topic-([0-9])$/, 'topic_0$1');

  const candidates = [
    `${documentId}_${cleanTopicId}_${langKey}_male`,
    `${documentId}_${cleanTopicId}_${langKey}`,
    `${documentId}_${cleanTopicId}_${rawLang}`,
    `${documentId}_${cleanTopicId}`,
    `${documentId}_${normTopic}_${langKey}`,
    `${documentId}_${normTopic}_${rawLang}`,
    `${documentId}_${normTopic}`,
    `${documentId}_${zeroTopic}_${langKey}`,
    `${documentId}_${zeroTopic}`
  ];

  for (const key of candidates) {
    if (dbState.lessons[key]) return dbState.lessons[key];
  }

  // If topicId is missing or empty, return the first cached lesson for this document
  if (!cleanTopicId || cleanTopicId === 'undefined' || cleanTopicId === 'null') {
    const docLesson = Object.values(dbState.lessons).find(l => l.documentId === documentId);
    if (docLesson) return docLesson;
  }

  return null;
};

const getAllLessons = () => {
  return Object.values(dbState.lessons);
};

// ==================== DOUBT SESSIONS ====================

const saveDoubtMessageRecord = (sessionId, message) => {
  if (!dbState.doubtSessions[sessionId]) {
    dbState.doubtSessions[sessionId] = {
      sessionId,
      messages: [],
      createdAt: new Date().toISOString()
    };
  }
  dbState.doubtSessions[sessionId].messages.push({
    messageId: 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    timestamp: new Date().toISOString(),
    ...message
  });
  persistState();
  return dbState.doubtSessions[sessionId];
};

const getDoubtSessionRecord = (sessionId) => {
  return dbState.doubtSessions[sessionId] || { sessionId, messages: [] };
};

// ==================== SOURCES ====================

const saveSourcesForTopic = (documentId, topicId, sources) => {
  const key = `${documentId}_${topicId}`;
  dbState.sources[key] = {
    documentId,
    topicId,
    sources,
    updatedAt: new Date().toISOString()
  };
  persistState();
  return dbState.sources[key];
};

const getSourcesForTopic = (documentId, topicId) => {
  const key = `${documentId}_${topicId}`;
  return dbState.sources[key]?.sources || [];
};

// ==================== PROGRESS TRACKING ====================

const saveProgress = (userId, documentId, progressData) => {
  const key = `${userId}_${documentId}`;
  if (!dbState.progress) dbState.progress = {};
  dbState.progress[key] = {
    userId,
    documentId,
    updatedAt: new Date().toISOString(),
    ...dbState.progress[key],
    ...progressData
  };
  persistState();
  return dbState.progress[key];
};

const getProgress = (userId, documentId) => {
  const key = `${userId}_${documentId}`;
  return dbState.progress?.[key] || {
    userId,
    documentId,
    completedTopics: [],
    currentTopicId: null,
    timeLearnedSeconds: 0,
    doubtsAskedCount: 0
  };
};

// ==================== RESET TEST / DEMO DATA ====================

const resetDatabase = ({ preserveUsers = true } = {}) => {
  const keptUsers = preserveUsers ? dbState.users : {};
  dbState = {
    users: keptUsers,
    creditTransactions: [],
    documents: {},
    analyses: {},
    knowledgeMaps: {},
    teachingPlans: {},
    lessons: {},
    doubtSessions: {},
    sources: {},
    progress: {}
  };
  ensureDefaultUsers();
  persistState();
  console.log('[Store] Database reset successfully completed.');
  return { success: true, message: 'All documents, analyses, lessons, and cached data reset.' };
};

module.exports = {
  getUser,
  getUserById,
  getUserByEmail,
  saveUser,
  getAllUsers,
  updateUserCredits,
  addCreditTransaction,
  getCreditTransactions,
  saveDocumentRecord,
  getDocumentRecord,
  getAllDocumentRecords,
  deleteDocumentAndData,
  saveAnalysisRecord,
  getAnalysisByDocumentId,
  saveKnowledgeMapRecord,
  getKnowledgeMapByDocumentId,
  saveTeachingPlanRecord,
  getTeachingPlanByDocumentId,
  saveLessonRecord,
  getLessonRecord,
  getCachedLesson,
  getAllLessons,
  saveDoubtMessageRecord,
  getDoubtSessionRecord,
  saveSourcesForTopic,
  getSourcesForTopic,
  saveProgress,
  getProgress,
  resetDatabase,
  resetStore: resetDatabase
};
