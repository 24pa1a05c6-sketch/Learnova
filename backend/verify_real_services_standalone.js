const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { GoogleGenAI } = require('@google/genai');

dotenv.config({ path: path.join(__dirname, '.env') });

async function runTests() {
  console.log('=== REAL-SERVICE DIAGNOSTIC TEST ===');
  console.log('Node Version:', process.version);
  console.log('DEVELOPMENT_FALLBACK_ENABLED:', process.env.DEVELOPMENT_FALLBACK_ENABLED || 'undefined');
  console.log('TTS_FALLBACK_ENABLED:', process.env.TTS_FALLBACK_ENABLED || 'undefined');
  console.log('GEMINI_API_KEY loaded:', Boolean(process.env.GEMINI_API_KEY), 'Prefix:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.slice(0, 8) + '...' : 'none');
  console.log('GEMINI_MODEL:', process.env.GEMINI_MODEL);
  console.log('GEMINI_TTS_MODEL:', process.env.GEMINI_TTS_MODEL);
  console.log('MONGODB_URI loaded:', Boolean(process.env.MONGODB_URI), 'Host:', process.env.MONGODB_URI ? process.env.MONGODB_URI.split('@')[1]?.split('/')[0] : 'none');
  console.log('JWT_SECRET loaded:', Boolean(process.env.JWT_SECRET));

  console.log('\n--- TEST 1: GEMINI TEXT API ---');
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log(`Sending generateContent to model: ${process.env.GEMINI_MODEL || 'gemini-3.8-flash'}...`);
    const resp = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      contents: 'Respond with "PONG" only.',
      config: { maxOutputTokens: 100 }
    });
    console.log('Gemini API Success! Response text:', resp.text);
  } catch (err) {
    console.error('Gemini API Failed! Full Error:', err.message);
    if (err.status) console.error('Error status:', err.status);
    if (err.errorDetails) console.error('Error details:', JSON.stringify(err.errorDetails));
  }

  console.log('\n--- TEST 2: MONGODB ATLAS CONNECTIVITY ---');
  try {
    console.log('Connecting to MongoDB URI with 5000ms timeout...');
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB Atlas Connected successfully!');
    console.log('Host:', mongoose.connection.host);
    console.log('Database Name:', mongoose.connection.name);
    console.log('ReadyState:', mongoose.connection.readyState);
    await mongoose.disconnect();
  } catch (err) {
    console.error('MongoDB Atlas Connection Failed! Full Error:', err.message);
  }

  console.log('\n--- TEST 3: GEMINI TTS API ---');
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const ttsModel = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
    console.log(`Sending audio generateContent to model: ${ttsModel}...`);
    const resp = await ai.models.generateContent({
      model: ttsModel,
      contents: 'Hello, welcome to Learnova classroom.',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Puck'
            }
          }
        }
      }
    });
    const candidate = resp.candidates?.[0];
    const audioPart = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.mimeType?.startsWith('audio'));
    if (audioPart && audioPart.inlineData?.data) {
      const buffer = Buffer.from(audioPart.inlineData.data, 'base64');
      console.log('Gemini TTS Success! Audio buffer size:', buffer.length, 'bytes');
    } else {
      console.log('Gemini TTS Response received, but no audio part found. Parts:', JSON.stringify(candidate?.content?.parts));
    }
  } catch (err) {
    console.error('Gemini TTS Failed! Full Error:', err.message);
  }

  console.log('\n=== DIAGNOSTIC COMPLETE ===');
}

runTests().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
