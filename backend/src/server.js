const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB, getIsConnected, getConnectionError } = require('./config/db');
const { AUDIO_DIR, voiceService } = require('./services/ttsService');
const { geminiService } = require('./services/geminiService');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const documentRoutes = require('./routes/documentRoutes');
const knowledgeRoutes = require('./routes/knowledgeRoutes');
const lessonRoutes = require('./routes/lessonRoutes');
const doubtRoutes = require('./routes/doubtRoutes');
const creditRoutes = require('./routes/creditRoutes');
const audioRoutes = require('./routes/audioRoutes');
const progressRoutes = require('./routes/progressRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));

// REAL API HEALTH CHECK (Step 7)
app.get('/api/health', async (req, res) => {
  try {
    const mongoConnected = mongoose.connection.readyState === 1;
    const mongoStatus = mongoConnected ? 'connected' : 'disconnected';
    const devFallbackEnabled = process.env.DEVELOPMENT_FALLBACK_ENABLED !== 'false';
    const ttsFallbackEnabled = process.env.TTS_FALLBACK_ENABLED !== 'false';
    const persistenceMode = mongoConnected 
      ? 'MongoDB Atlas' 
      : (devFallbackEnabled ? 'DEVELOPMENT FALLBACK' : 'OFF (Fallback Disabled)');

    // Verify Gemini API connectivity safely without leaking secrets
    const geminiHealth = await geminiService.checkHealth();
    const geminiAvailable = geminiHealth.status === 'ok';
    const geminiConfigured = geminiService.isConfigured();
    const activeGeminiModel = process.env.GEMINI_MODEL || geminiService.primaryModel || 'gemini-3.8-flash';

    // Verify TTS provider availability and model
    const ttsHealth = await voiceService.getHealthStatus();
    const activeTTSProvider = (process.env.TTS_PROVIDER || 'gemini').toLowerCase();
    const activeTTSModel = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
    const activeProviderAvailable = Boolean(
      (activeTTSProvider === 'gemini' && ttsHealth.geminiAvailable) ||
      (activeTTSProvider === 'elevenlabs' && ttsHealth.elevenLabsAvailable) ||
      (activeTTSProvider === 'azure' && ttsHealth.azureAvailable) ||
      (activeTTSProvider === 'edgeneural' && ttsHealth.edgeNeuralAvailable)
    );
    const hasAvailableTTS = activeProviderAvailable || (ttsFallbackEnabled && ttsHealth.edgeNeuralAvailable);

    const jwtConfigured = Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '');

    return res.json({
      backend: 'ok',
      database: {
        provider: 'mongodb',
        status: mongoStatus,
        connected: mongoConnected,
        persistenceMode: persistenceMode
      },
      gemini: {
        model: activeGeminiModel,
        configured: geminiConfigured,
        available: geminiAvailable
      },
      tts: {
        provider: activeTTSProvider,
        model: activeTTSModel,
        available: hasAvailableTTS
      },
      authentication: {
        jwtConfigured: jwtConfigured
      },
      fallbacks: {
        developmentFallbackEnabled: devFallbackEnabled,
        ttsFallbackEnabled: ttsFallbackEnabled
      },
      // Safe diagnostics for administrative insight
      diagnostics: {
        databaseStatus: mongoStatus,
        databaseError: mongoConnected ? null : (getConnectionError() || 'MongoDB unreachable (disconnected)'),
        persistenceMode: persistenceMode,
        developmentFallbackEnabled: devFallbackEnabled,
        ttsFallbackEnabled: ttsFallbackEnabled,
        geminiStatus: geminiHealth.status,
        geminiModel: activeGeminiModel,
        geminiMessage: geminiHealth.message || null,
        activeTTSProviderAvailable: activeProviderAvailable,
        ttsModel: activeTTSModel,
        fallbackTTSAvailable: ttsFallbackEnabled && ttsHealth.edgeNeuralAvailable,
        ttsProviders: ttsHealth
      },
      // Backward-compatible keys for existing consumers
      mongodb: mongoStatus,
      services: {
        gemini: {
          ...geminiHealth,
          model: activeGeminiModel
        },
        tts: {
          ...ttsHealth,
          model: activeTTSModel
        },
        database: {
          status: mongoStatus,
          connected: mongoConnected,
          persistenceMode: persistenceMode,
          host: mongoConnected ? mongoose.connection.host : null
        }
      },
      environment: {
        geminiModel: activeGeminiModel,
        geminiTtsModel: activeTTSModel,
        geminiKeyConfigured: geminiConfigured,
        mongoUriConfigured: Boolean(process.env.MONGODB_URI),
        jwtSecretConfigured: jwtConfigured,
        ttsProvider: activeTTSProvider,
        developmentFallbackEnabled: devFallbackEnabled,
        ttsFallbackEnabled: ttsFallbackEnabled,
        port: PORT,
        nodeEnv: process.env.NODE_ENV || 'development'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({
      backend: 'ok',
      database: {
        provider: 'mongodb',
        status: 'disconnected',
        connected: false,
        persistenceMode: 'DEVELOPMENT FALLBACK'
      },
      gemini: {
        model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        configured: false,
        available: false
      },
      tts: {
        provider: (process.env.TTS_PROVIDER || 'gemini').toLowerCase(),
        model: process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts',
        available: false
      },
      authentication: {
        jwtConfigured: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== '')
      },
      error: error.message
    });
  }
});

// Dev reset endpoint for acceptance testing
app.post('/api/dev/reset', (req, res) => {
  try {
    const store = require('./models/store');
    const result = store.resetDatabase({ preserveUsers: false });
    return res.json({ success: true, message: 'Database reset to clean state for test run', result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/progress', progressRoutes);

// Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('[Express Global Error]:', err.stack);
  res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
});

// Start Server with duplicate process prevention and graceful shutdown
const startServer = async () => {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 Learnova AI Teacher Engine listening on port ${PORT}`);
    console.log(`   Health Check: http://localhost:${PORT}/api/health`);
    console.log(`=================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Learnova Lifecycle Error] Port ${PORT} is ALREADY IN USE by another process.`);
      console.error(`[Learnova Lifecycle Error] Prevented starting duplicate backend instance. Terminating.`);
      process.exit(1);
    } else {
      console.error('[Learnova Server Error]:', err);
      process.exit(1);
    }
  });

  const handleShutdown = (signal) => {
    console.log(`\n[Server Lifecycle] Received ${signal}. Releasing port ${PORT}...`);
    server.close(() => {
      console.log(`[Server Lifecycle] Port ${PORT} released. Clean exit.`);
      process.exit(0);
    });
    setTimeout(() => {
      console.warn('[Server Lifecycle] Forcefully terminating hanging connections.');
      process.exit(1);
    }, 2500);
  };

  process.on('SIGINT', () => handleShutdown('SIGINT'));
  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
};

startServer();
