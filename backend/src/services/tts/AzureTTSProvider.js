const fs = require('fs');
const TTSProvider = require('./TTSProvider');

const AZURE_VOICES = {
  en: 'en-US-ChristopherNeural',
  hi: 'hi-IN-MadhurNeural',
  te: 'te-IN-MohanNeural'
};

class AzureTTSProvider extends TTSProvider {
  constructor() {
    super('AzureTTS');
  }

  isAvailable() {
    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;
    return Boolean(key && key.trim() !== '' && key !== 'your_azure_speech_key_here' && region && region.trim() !== '');
  }

  async synthesize({ text, language = 'en', targetFilePath }) {
    if (!this.isAvailable()) {
      throw new Error('Azure Speech API is not configured: AZURE_SPEECH_KEY and AZURE_SPEECH_REGION required.');
    }

    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;
    const langKey = (language || 'en').toLowerCase().trim();
    const voiceName = AZURE_VOICES[langKey] || AZURE_VOICES.en;

    console.log(`[AzureTTSProvider] Synthesizing speech (${text.length} chars) using ${voiceName} in ${region}...`);

    const ssml = `<speak version='1.0' xml:lang='${langKey === 'te' ? 'te-IN' : langKey === 'hi' ? 'hi-IN' : 'en-US'}'>
      <voice name='${voiceName}'>
        <prosody rate='0%' pitch='0%'>${text}</prosody>
      </voice>
    </speak>`;

    const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
        'User-Agent': 'Learnova-TTS'
      },
      body: ssml
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Azure TTS API error (${response.status}): ${errText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(targetFilePath, buffer);

    const durationSec = Math.max(2, Math.round((buffer.length / 16000) * 10) / 10);
    return {
      durationSeconds: durationSec,
      format: 'audio/mpeg',
      provider: 'AzureTTS'
    };
  }
}

module.exports = AzureTTSProvider;
