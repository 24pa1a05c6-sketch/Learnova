const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

// Authentication token management
let authToken = (typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('learnova_token')) : null);

export const setAuthToken = (token) => {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('learnova_token', token);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('learnova_token');
      localStorage.removeItem('user');
      localStorage.removeItem('learnova_user');
    }
  }
};

export const purgeAuthSession = () => {
  setAuthToken(null);
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('learnova_token');
    localStorage.removeItem('user');
    localStorage.removeItem('learnova_user');
  }
};

export const getAuthToken = () => authToken;

const getHeaders = (extraHeaders = {}) => {
  const headers = { ...extraHeaders };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
};

// ==================== SYSTEM HEALTH API ====================

export const getHealth = async () => {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
};

// ==================== AUTHENTICATION API ====================

export const loginUser = async (email, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to login');
  }
  setAuthToken(data.data.token);
  return data.data;
};

export const registerUser = async (name, email, password, role = 'student') => {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to register');
  }
  setAuthToken(data.data.token);
  return data.data;
};

export const forgotPasswordUser = async (email) => {
  const res = await fetch(`${API_BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to request password reset');
  }
  return data;
};

export const resetPasswordUser = async (email, resetToken, newPassword) => {
  const res = await fetch(`${API_BASE}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, resetToken, newPassword })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to reset password');
  }
  return data;
};

export const getMe = async () => {
  if (!authToken) {
    return null;
  }
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders()
    });
    if (res.status === 401) {
      setAuthToken(null);
      return null;
    }
    const data = await res.json();
    if (!data.success) {
      return null;
    }
    return data.data;
  } catch (err) {
    return null;
  }
};

export const resetTestData = async () => {
  const res = await fetch(`${API_BASE}/auth/reset-demo`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to reset test data');
  }
  return data;
};

// ==================== DOCUMENT & ANALYSIS API ====================

export const uploadPDFDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: 'POST',
    headers: getHeaders(),
    body: formData
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to upload PDF document');
  }
  return data.data;
};

export const analyzeDocument = async (documentId, { level = 'college', language = 'en', userId = 'user_default', skipCreditDeduction = false, force = false } = {}) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}/analyze`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ level, language, userId, skipCreditDeduction, force })
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to analyze document');
  }
  return data.data;
};

export const getDocumentDetails = async (documentId) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch document');
  }
  return data.data;
};

export const getDocumentTopics = async (documentId) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}/topics`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch document topics');
  }
  return data.data;
};

export const getDocumentAnalysis = async (documentId) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}/analysis`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch document analysis');
  }
  return data.data;
};

export const getKnowledgeMap = async (documentId) => {
  const res = await fetch(`${API_BASE}/knowledge/${documentId}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch knowledge map');
  }
  return data.data;
};

export const getExamInsights = async (documentId) => {
  const res = await fetch(`${API_BASE}/knowledge/${documentId}/exam`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch exam insights');
  }
  return data.data;
};

export const listDocuments = async () => {
  const res = await fetch(`${API_BASE}/documents`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to list documents');
  }
  return data.data;
};

export const deleteDocument = async (documentId) => {
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete document');
  }
  return data;
};

// ==================== PROGRESS API ====================

export const getDocumentProgress = async (documentId, userId) => {
  const query = userId ? `?userId=${userId}` : '';
  const res = await fetch(`${API_BASE}/progress/${documentId}${query}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  return data.data;
};

export const updateDocumentProgress = async (documentId, progressData) => {
  const res = await fetch(`${API_BASE}/progress/${documentId}`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(progressData)
  });
  const data = await res.json();
  return data.data;
};

// ==================== LESSON & TTS API ====================

export const estimateLessonCost = async (topicTitle, includeTTS = true, includeResearch = true) => {
  const res = await fetch(`${API_BASE}/lessons/estimate`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ topicTitle, includeTTS, includeResearch })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to estimate lesson cost');
  }
  return data.data;
};

export const generateTopicLesson = async ({
  documentId,
  topicId,
  level = 'college',
  language = 'en',
  gender = 'male',
  userId = 'user_default',
  skipCreditDeduction = false,
  signal
}) => {
  const res = await fetch(`${API_BASE}/lessons/generate`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    signal,
    body: JSON.stringify({
      documentId,
      topicId,
      level,
      language,
      gender,
      userId,
      skipCreditDeduction
    })
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to generate topic lesson');
  }
  return data;
};

export const getLesson = async (lessonId) => {
  const res = await fetch(`${API_BASE}/lessons/${lessonId}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch lesson');
  }
  return data.data;
};

export const generateLessonAudio = async (lessonId, segmentIndex = null, provider = null, gender = 'male') => {
  const res = await fetch(`${API_BASE}/lessons/${lessonId}/audio`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ segmentIndex, provider, gender })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to synthesize lesson audio');
  }
  return data.data;
};

export const getLessonSegmentAudio = async (lessonId, segmentIndex, voice = 'male') => {
  const res = await fetch(`${API_BASE}/lessons/${lessonId}/segments/${segmentIndex}/audio?voice=${encodeURIComponent(voice)}`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch segment audio');
  }
  return data.data;
};

// ==================== DOUBTS API ====================

export const askContextDoubt = async (params) => {
  const res = await fetch(`${API_BASE}/doubts/ask`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params)
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to resolve doubt');
  }
  return data.data;
};

export const postDoubtFollowUp = async (sessionId, params) => {
  const res = await fetch(`${API_BASE}/doubts/${sessionId}/messages`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params)
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to send follow-up doubt');
  }
  return data.data;
};

// ==================== CREDITS API ====================

export const getCreditBalance = async () => {
  const res = await fetch(`${API_BASE}/credits/balance`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch credit balance');
  }
  return data.credits !== undefined ? data.credits : (data.data?.credits ?? data.data?.currentCredits ?? 0);
};

// ==================== ADMIN API ====================

export const getAdminStats = async () => {
  const res = await fetch(`${API_BASE}/auth/stats`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch admin stats');
  }
  return data.data;
};

export const listAdminUsers = async () => {
  const res = await fetch(`${API_BASE}/auth/users`, {
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to list users');
  }
  return data.data;
};

export const adjustUserCredits = async (userId, amount, reason) => {
  const res = await fetch(`${API_BASE}/auth/users/${userId}/credits`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ amount, reason })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to adjust credits');
  }
  return data.data;
};
