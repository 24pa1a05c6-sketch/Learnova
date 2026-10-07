const fs = require('fs');
const { GoogleGenAI } = require('@google/genai');
const TTSProvider = require('./TTSProvider');

/**
 * Prebuilt voice catalog for Gemini TTS
 * Supports dual-gender per language:
 * - en: Male 'Puck', Female 'Aoede'
 * - te: Male 'Fenrir', Female 'Kore'
 * - hi: Male 'Fenrir', Female 'Kore'
 */
const GEMINI_VOICES = {
  en: {
    male: 'Puck',
    female: 'Aoede',
    default: 'Puck'
  },
  te: {
    male: 'Fenrir',
    female: 'Kore',
    default: 'Fenrir'
  },
  hi: {
    male: 'Fenrir',
    female: 'Kore',
    default: 'Fenrir'
  }
};

class GeminiTTSProvider extends TTSProvider {
  constructor() {
    super('GeminiTTS');
    this.model = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  }

  isAvailable() {
    const apiKey = process.env.GEMINI_API_KEY;
    return Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'your_gemini_api_key_here');
  }

  getClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!this.isAvailable()) {
      throw new Error('Gemini API key is not configured in backend environment variables (GEMINI_API_KEY).');
    }
    return new GoogleGenAI({ apiKey });
  }

  resolveVoice(language = 'en', gender = 'male') {
    const langKey = (language || 'en').toLowerCase().trim();
    const gKey = (gender || 'male').toLowerCase().trim();

    if (langKey.includes('te') || langKey.includes('telugu')) {
      return GEMINI_VOICES.te[gKey] || GEMINI_VOICES.te.default;
    }
    if (langKey.includes('hi') || langKey.includes('hindi') || langKey.includes('hinglish')) {
      return GEMINI_VOICES.hi[gKey] || GEMINI_VOICES.hi.default;
    }
    return GEMINI_VOICES.en[gKey] || GEMINI_VOICES.en.default;
  }

  splitIntoSentenceChunks(text, maxWords = 300) {
    const sentences = text.match(/[^.!?\n]+[.!?\n]+(?:\s|$)|[^.!?\n]+$/g) || [text];
    const chunks = [];
    let currentChunk = [];
    let currentWordCount = 0;

    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (!trimmed) continue;
      const words = trimmed.split(/\s+/).filter(Boolean).length;

      if (currentWordCount + words > maxWords && currentChunk.length > 0) {
        chunks.push(currentChunk.join(' '));
        currentChunk = [trimmed];
        currentWordCount = words;
      } else {
        currentChunk.push(trimmed);
        currentWordCount += words;
      }
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(' '));
    }

    return chunks.length > 0 ? chunks : [text];
  }

  async synthesize({ text, language = 'en', gender = 'male', targetFilePath }) {
    if (!this.isAvailable()) {
      throw new Error('Gemini API key is not configured in backend environment variables (GEMINI_API_KEY).');
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No spoken text provided for Gemini TTS synthesis.');
    }

    const ai = this.getClient();
    const voiceName = this.resolveVoice(language, gender);
    const verbatimTranscript = text.trim();
    const totalWords = verbatimTranscript.split(/\s+/).filter(Boolean).length;

    console.log(`[GeminiTTSProvider] Synthesizing long-form lecture (${totalWords} words, ${verbatimTranscript.length} chars) via model "${this.model}" (voice: ${voiceName}, gender: ${gender}, lang: ${language})...`);

    try {
      // Split into clean sentence-bounded chunks if long-form (>300 words)
      const chunks = totalWords > 300 
        ? this.splitIntoSentenceChunks(verbatimTranscript, 280) 
        : [verbatimTranscript];

      const audioBuffers = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunkText = chunks[i];
        if (chunks.length > 1) {
          console.log(`[GeminiTTSProvider] Synthesizing lecture chunk ${i + 1}/${chunks.length} (${chunkText.split(/\s+/).length} words)...`);
        }

        const response = await ai.models.generateContent({
          model: this.model,
          contents: chunkText,
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName
                }
              }
            }
          }
        });

        const candidate = response.candidates?.[0];
        const audioPart = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.mimeType?.startsWith('audio'));

        if (audioPart && audioPart.inlineData?.data) {
          audioBuffers.push(Buffer.from(audioPart.inlineData.data, 'base64'));
        } else {
          throw new Error(`Gemini API response did not contain an audio part candidate for chunk ${i + 1}.`);
        }
      }

      if (audioBuffers.length === 0) {
        throw new Error('No audio buffers synthesized from Gemini Audio API.');
      }

      const finalAudioBuffer = Buffer.concat(audioBuffers);
      fs.writeFileSync(targetFilePath, finalAudioBuffer);

      // Duration: 48kbps mono MP3 is ~6000 bytes/sec; spoken pace is ~2.2 words/sec
      const durationFromAudio = Math.round((finalAudioBuffer.length / 6000) * 10) / 10;
      const durationFromWords = Math.round(totalWords / 2.2);
      const durationSec = Math.max(15, Math.max(durationFromWords, Math.round(durationFromAudio)));

      console.log(`[GeminiTTSProvider] Long-form audio successfully generated (${finalAudioBuffer.length} bytes, ~${durationSec}s across ${chunks.length} chunks).`);
      return {
        durationSeconds: durationSec,
        format: 'audio/mp3',
        provider: 'GeminiTTS',
        voice: voiceName,
        gender
      };
    } catch (err) {
      console.error(`[GeminiTTSProvider Error]: ${err.message}`);
      throw new Error(`Gemini TTS API synthesis failed: ${err.message}`);
    }
  }
}

module.exports = GeminiTTSProvider;
