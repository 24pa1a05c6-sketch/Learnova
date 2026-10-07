const fs = require('fs');
const TTSProvider = require('./TTSProvider');

class ElevenLabsTTSProvider extends TTSProvider {
  constructor() {
    super('ElevenLabsTTS');
  }

  isAvailable() {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    return Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'your_elevenlabs_api_key_here');
  }

  async synthesize({ text, language = 'en', targetFilePath }) {
    if (!this.isAvailable()) {
      throw new Error('ElevenLabs API key is not configured in environment variables (ELEVENLABS_API_KEY).');
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Rachel / Standard lecturer

    console.log(`[ElevenLabsTTSProvider] Synthesizing speech (${text.length} chars) with voice ${voiceId}...`);

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.75,
          similarity_boost: 0.85
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs API error (${response.status}): ${errText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(targetFilePath, buffer);

    const durationSec = Math.max(2, Math.round((buffer.length / 16000) * 10) / 10);
    return {
      durationSeconds: durationSec,
      format: 'audio/mpeg',
      provider: 'ElevenLabsTTS'
    };
  }
}

module.exports = ElevenLabsTTSProvider;
