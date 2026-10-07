const path = require('path');
const fs = require('fs');
const TTSProvider = require('./TTSProvider');
const GeminiTTSProvider = require('./GeminiTTSProvider');
const ElevenLabsTTSProvider = require('./ElevenLabsTTSProvider');
const EdgeNeuralTTSProvider = require('./EdgeNeuralTTSProvider');

const AzureTTSProvider = require('./AzureTTSProvider');

const AUDIO_DIR = path.join(__dirname, '../../../uploads/audio');
if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

class TeacherVoiceService {
  constructor() {
    this.geminiProvider = new GeminiTTSProvider();
    this.elevenLabsProvider = new ElevenLabsTTSProvider();
    this.azureProvider = new AzureTTSProvider();
    this.edgeProvider = new EdgeNeuralTTSProvider();
  }

  getProvider(providerName) {
    const selected = (providerName || process.env.TTS_PROVIDER || 'gemini').toLowerCase();
    if (selected === 'gemini' && this.geminiProvider.isAvailable()) {
      return this.geminiProvider;
    }
    if (selected === 'elevenlabs' && this.elevenLabsProvider.isAvailable()) {
      return this.elevenLabsProvider;
    }
    if (selected === 'azure' && this.azureProvider.isAvailable()) {
      return this.azureProvider;
    }
    // Fallback or explicit Edge neural provider
    return this.edgeProvider;
  }

  cleanTextForSpeech(rawText) {
    if (!rawText) return '';
    return rawText
      .replace(/[*_#`~]/g, '')
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/\{|\}/g, '')
      .replace(/\s+/g, ' ')
      .replace(/&/g, ' and ')
      .replace(/</g, ' less than ')
      .replace(/>/g, ' greater than ')
      .replace(/"/g, ' ')
      .replace(/'/g, '’')
      .trim();
  }

  async synthesizeSpeech({ text, language = 'en', gender = 'male', segmentId, provider: requestedProvider }) {
    const cleanSpeech = this.cleanTextForSpeech(text);
    if (!cleanSpeech) {
      return { audioUrl: null, durationSeconds: 0, format: 'audio/mpeg' };
    }

    const genderKey = (gender || 'male').toLowerCase();
    const safeId = segmentId || ('seg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6));
    const targetFileName = safeId.includes(`_${genderKey}`) ? `${safeId}.mp3` : `${safeId}_${genderKey}.mp3`;
    const targetFilePath = path.join(AUDIO_DIR, targetFileName);

    // 1. Check cache
    if (fs.existsSync(targetFilePath)) {
      const stats = fs.statSync(targetFilePath);
      if (stats.size > 1000) {
        const durationSec = Math.max(2, Math.round((stats.size / 6000) * 10) / 10);
        return {
          audioUrl: `/api/audio/${targetFileName}`,
          durationSeconds: durationSec,
          format: 'audio/mpeg',
          cached: true,
          provider: 'cached'
        };
      }
    }

    // 2. Select provider
    let provider = this.getProvider(requestedProvider);
    let result = null;

    try {
      console.log(`[TeacherVoiceService] Synthesizing speech with ${provider.name} for "${safeId}"...`);
      result = await provider.synthesize({
        text: cleanSpeech,
        language,
        gender,
        targetFilePath
      });
    } catch (err) {
      if (process.env.TTS_FALLBACK_ENABLED === 'false') {
        console.error(`[TeacherVoiceService] Provider ${provider.name} failed (${err.message}) and TTS_FALLBACK_ENABLED=false. Fallback blocked.`);
        throw new Error(`Real Gemini TTS failed: ${err.message}. (TTS_FALLBACK_ENABLED=false)`);
      }
      console.warn(`[TeacherVoiceService] Provider ${provider.name} failed (${err.message}). Trying backup provider...`);
      if (provider !== this.edgeProvider && this.edgeProvider.isAvailable()) {
        try {
          result = await this.edgeProvider.synthesize({
            text: cleanSpeech,
            language,
            gender,
            targetFilePath
          });
        } catch (edgeErr) {
          throw new Error(`All TTS providers failed: primary=${err.message}, fallback=${edgeErr.message}`);
        }
      } else {
        throw err;
      }
    }

    return {
      audioUrl: `/api/audio/${targetFileName}`,
      durationSeconds: result.durationSeconds,
      format: result.format || 'audio/mpeg',
      cached: false,
      provider: result.provider || provider.name
    };
  }

  async getHealthStatus() {
    return {
      activeProvider: (process.env.TTS_PROVIDER || 'gemini').toLowerCase(),
      activeModel: process.env.GEMINI_TTS_MODEL || this.geminiProvider.model || 'gemini-3.8-flash-tts',
      geminiAvailable: this.geminiProvider.isAvailable(),
      elevenLabsAvailable: this.elevenLabsProvider.isAvailable(),
      azureAvailable: this.azureProvider.isAvailable(),
      edgeNeuralAvailable: this.edgeProvider.isAvailable()
    };
  }
}

const voiceServiceInstance = new TeacherVoiceService();

module.exports = {
  TTSProvider,
  GeminiTTSProvider,
  ElevenLabsTTSProvider,
  AzureTTSProvider,
  EdgeNeuralTTSProvider,
  TeacherVoiceService,
  voiceService: voiceServiceInstance,
  AUDIO_DIR
};
