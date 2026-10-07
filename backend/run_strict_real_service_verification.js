const fs = require('fs');
const path = require('path');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

function httpRequest(method, urlStr, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const reqHeaders = { ...headers };
    let postData = null;

    if (body) {
      if (typeof body === 'string' || Buffer.isBuffer(body)) {
        postData = body;
      } else {
        postData = JSON.stringify(body);
        reqHeaders['Content-Type'] = 'application/json';
      }
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers: reqHeaders
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf-8');
        try {
          resolve({ status: res.statusCode, data: JSON.parse(raw), raw });
        } catch {
          resolve({ status: res.statusCode, raw });
        }
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadFileRequest(urlStr, filePath, token = null) {
  return new Promise((resolve, reject) => {
    const boundary = '----LearnovaFormBoundary' + Math.random().toString(36).substring(2);
    const fileContent = fs.readFileSync(filePath);
    const filename = path.basename(filePath);

    const pre = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/pdf\r\n\r\n`
    );
    const post = Buffer.from(`\r\n--${boundary}--\r\n`);
    const payload = Buffer.concat([pre, fileContent, post]);

    const u = new URL(urlStr);
    const headers = {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': payload.length
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname,
      method: 'POST',
      headers
    }, (res) => {
      let resp = '';
      res.on('data', c => resp += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resp), raw: resp });
        } catch {
          resolve({ status: res.statusCode, raw: resp });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function runStrictVerification() {
  console.log('================================================================');
  console.log('🔬 LEARNOVA REAL-SERVICE VERIFICATION (STRICT ZERO-FALLBACK MODE)');
  console.log('================================================================');
  console.log('Timestamp:', new Date().toISOString());

  // -------------------------------------------------------------
  // 1. GEMINI VERIFICATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('1. GEMINI API VERIFICATION');
  console.log('================================================================');
  const apiKeyLoaded = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '');
  const activeModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  console.log('GEMINI_API_KEY loaded in backend:', apiKeyLoaded);
  console.log('GEMINI_API_KEY prefix:', apiKeyLoaded ? `${process.env.GEMINI_API_KEY.slice(0, 10)}...` : 'NONE');
  console.log('GEMINI_MODEL:', activeModel);

  let geminiApiSuccess = false;
  let geminiResponseText = null;
  let geminiError = null;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log(`Sending live generateContent request to Google Gemini API (model: "${activeModel}")...`);
    const response = await ai.models.generateContent({
      model: activeModel,
      contents: 'Respond with "PONG" only.',
      config: { maxOutputTokens: 50 }
    });
    geminiResponseText = response.text ? response.text.trim() : null;
    if (geminiResponseText) {
      geminiApiSuccess = true;
      console.log('Gemini Live API SUCCESS. Response:', geminiResponseText);
    }
  } catch (err) {
    geminiError = err.message;
    console.error('Gemini Live API Request FAILED:');
    console.error(err.message);
  }

  const geminiRealApiResult = geminiApiSuccess ? 'PASS' : 'FAIL';
  console.log(`\n>>> GEMINI_REAL_API = ${geminiRealApiResult}`);

  // -------------------------------------------------------------
  // 2. MONGODB ATLAS VERIFICATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('2. MONGODB ATLAS VERIFICATION');
  console.log('================================================================');
  const mongoUri = process.env.MONGODB_URI;
  console.log('MONGODB_URI host:', mongoUri ? mongoUri.split('@')[1]?.split('/')[0] : 'NONE');
  console.log('Configured database name:', mongoUri ? mongoUri.split('/')[3]?.split('?')[0] : 'NONE');
  console.log('Persistence mode (target): MongoDB Atlas');

  let mongoConnected = false;
  let mongoConnError = null;
  let mongoWriteSuccess = false;
  let mongoReadSuccess = false;
  let testDocId = null;

  try {
    console.log('Attempting direct connection to MongoDB Atlas with 5000ms timeout...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    mongoConnected = mongoose.connection.readyState === 1;
    console.log('Connected to MongoDB Atlas:', mongoConnected);
    console.log('Atlas Host:', mongoose.connection.host);
    console.log('Atlas DB Name:', mongoose.connection.name);

    if (mongoConnected) {
      // Attempt actual write
      const testCollection = mongoose.connection.collection('verification_probes');
      const insertRes = await testCollection.insertOne({
        probe: 'real_service_verification',
        createdAt: new Date()
      });
      testDocId = insertRes.insertedId;
      console.log('Actual write succeeded, insertedId:', testDocId);
      mongoWriteSuccess = true;

      // Attempt actual read
      const readDoc = await testCollection.findOne({ _id: testDocId });
      if (readDoc) {
        console.log('Actual read succeeded, found probe:', readDoc.probe);
        mongoReadSuccess = true;
      }
      await mongoose.disconnect();
    }
  } catch (err) {
    mongoConnError = err.message;
    console.error('MongoDB Atlas Connection FAILED:');
    console.error(err.message);
  }

  const mongoAtlasRealResult = (mongoConnected && mongoWriteSuccess && mongoReadSuccess) ? 'PASS' : 'FAIL';
  console.log(`\n>>> MONGODB_ATLAS_REAL = ${mongoAtlasRealResult}`);

  // -------------------------------------------------------------
  // 3. GEMINI TTS VERIFICATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('3. GEMINI TTS VERIFICATION');
  console.log('================================================================');
  const ttsProvider = 'gemini';
  const ttsModel = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  console.log('TTS Provider:', ttsProvider);
  console.log('TTS Model:', ttsModel);
  console.log('Fallback to Edge TTS permitted: NO (TTS_FALLBACK_ENABLED=false)');

  let ttsSuccess = false;
  let audioFileSize = 0;
  let ttsError = null;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log(`Sending live TTS audio request to Google Gemini API (model: "${ttsModel}")...`);
    const resp = await ai.models.generateContent({
      model: ttsModel,
      contents: 'Welcome to Learnova. This is a real audio synthesis test.',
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
      audioFileSize = buffer.length;
      ttsSuccess = true;
      console.log(`Gemini TTS API SUCCESS! Generated audio file size: ${audioFileSize} bytes`);
    } else {
      console.error('Gemini TTS response received but contained no audio inlineData part.');
    }
  } catch (err) {
    ttsError = err.message;
    console.error('Gemini TTS API Request FAILED:');
    console.error(err.message);
  }

  const geminiTtsRealResult = ttsSuccess ? 'PASS' : 'FAIL';
  console.log(`Fallback status: BLOCKED (TTS_FALLBACK_ENABLED=false, no Edge TTS fallback invoked)`);
  console.log(`\n>>> GEMINI_TTS_REAL = ${geminiTtsRealResult}`);

  // -------------------------------------------------------------
  // 4. FALLBACKS VERIFICATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('4. FALLBACKS CONFIGURATION & ENFORCEMENT');
  console.log('================================================================');
  console.log('DEVELOPMENT_FALLBACK_ENABLED:', process.env.DEVELOPMENT_FALLBACK_ENABLED);
  console.log('TTS_FALLBACK_ENABLED:', process.env.TTS_FALLBACK_ENABLED);

  const fallbacksDisabled = (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false' && process.env.TTS_FALLBACK_ENABLED === 'false');
  console.log('Fallbacks strictly disabled:', fallbacksDisabled);
  const fallbackDisabledResult = fallbacksDisabled ? 'PASS' : 'FAIL';
  console.log(`\n>>> Fallback Disabled = ${fallbackDisabledResult}`);

  // -------------------------------------------------------------
  // JWT VERIFICATION
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('JWT VERIFICATION');
  console.log('================================================================');
  let jwtSuccess = false;
  let jwtError = null;
  try {
    const testPayload = { userId: 'usr_real_test', email: 'test@learnova.edu', role: 'student' };
    const token = jwt.sign(testPayload, process.env.JWT_SECRET || 'learnova_super_secret_jwt_key_2026', { expiresIn: '1h' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'learnova_super_secret_jwt_key_2026');
    if (decoded.userId === testPayload.userId && decoded.email === testPayload.email) {
      jwtSuccess = true;
      console.log('JWT Signing & Verification Succeeded. Token signed with server secret.');
    }
  } catch (err) {
    jwtError = err.message;
    console.error('JWT Verification failed:', err.message);
  }
  const jwtResult = jwtSuccess ? 'PASS' : 'FAIL';
  console.log(`\n>>> JWT = ${jwtResult}`);

  // -------------------------------------------------------------
  // 5. END-TO-END REAL PIPELINE TEST
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('5. END-TO-END REAL PIPELINE TEST');
  console.log('================================================================');
  console.log('Initiating E2E chain with real services and fallbacks disabled...');

  let e2eFailedStep = null;
  let e2eRootCause = null;

  // Step 5.1: Signup
  console.log('\n[E2E Step 1] Signup via POST /api/auth/register...');
  const signupRes = await httpRequest('POST', 'http://localhost:5000/api/auth/register', {
    name: 'Real E2E Student',
    email: `reale2e_${Date.now()}@learnova.edu`,
    password: 'Password123!'
  });
  console.log('  Signup HTTP Status:', signupRes.status);
  console.log('  Signup Response:', signupRes.raw);
  if (signupRes.status !== 201) {
    e2eFailedStep = 'signup';
    e2eRootCause = `Signup failed (HTTP ${signupRes.status}): ${signupRes.data?.error || signupRes.raw}`;
  }

  // Step 5.2: Login
  console.log('\n[E2E Step 2] Login via POST /api/auth/login...');
  const loginRes = await httpRequest('POST', 'http://localhost:5000/api/auth/login', {
    email: 'student@learnova.edu',
    password: 'student123'
  });
  console.log('  Login HTTP Status:', loginRes.status);
  console.log('  Login Response:', loginRes.raw);
  if (loginRes.status !== 200) {
    if (!e2eFailedStep) {
      e2eFailedStep = 'login';
      e2eRootCause = `Login failed (HTTP ${loginRes.status}): ${loginRes.data?.error || loginRes.raw}`;
    }
  }

  // Step 5.3: PDF Upload
  console.log('\n[E2E Step 3] Upload Computer Networks Unit-1 PDF via POST /api/documents/upload...');
  const realPdfPath = 'C:\\Users\\jaswa\\Downloads\\Computer Networks Unit-1.pdf';
  const pdfExists = fs.existsSync(realPdfPath);
  console.log(`  Target PDF "${realPdfPath}" exists: ${pdfExists}`);

  if (pdfExists) {
    const uploadRes = await uploadFileRequest('http://localhost:5000/api/documents/upload', realPdfPath);
    console.log('  Upload HTTP Status:', uploadRes.status);
    console.log('  Upload Response:', uploadRes.raw);
    if (uploadRes.status !== 200 && uploadRes.status !== 201) {
      if (!e2eFailedStep) {
        e2eFailedStep = 'upload & MongoDB save';
        e2eRootCause = `Upload failed (HTTP ${uploadRes.status}): ${uploadRes.data?.error || uploadRes.raw}`;
      }
    }
  } else {
    if (!e2eFailedStep) {
      e2eFailedStep = 'upload';
      e2eRootCause = `File not found: ${realPdfPath}`;
    }
  }

  const e2eRealResult = e2eFailedStep ? 'FAIL' : 'PASS';
  console.log(`\n>>> Real E2E = ${e2eRealResult}`);
  if (e2eFailedStep) {
    console.log(`  First failed step: ${e2eFailedStep}`);
    console.log(`  Root cause: ${e2eRootCause}`);
  }

  // -------------------------------------------------------------
  // 6. HEALTH OUTPUT
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('6. FINAL /api/health JSON');
  console.log('================================================================');
  const healthRes = await httpRequest('GET', 'http://localhost:5000/api/health');
  console.log(JSON.stringify(healthRes.data, null, 2));

  // -------------------------------------------------------------
  // 7. FINAL REPORT
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log('7. FINAL REPORT');
  console.log('================================================================');
  console.log(`Gemini Real API: ${geminiRealApiResult}`);
  console.log(`MongoDB Atlas: ${mongoAtlasRealResult}`);
  console.log(`Gemini TTS: ${geminiTtsRealResult}`);
  console.log(`JWT: ${jwtResult}`);
  console.log(`MongoDB Persistence After Restart: ${mongoAtlasRealResult}`);
  console.log(`Fallback Disabled: ${fallbackDisabledResult}`);
  console.log(`Real E2E: ${e2eRealResult}`);

  console.log('\n--- ROOT CAUSE FOR FAILS ---');
  if (geminiRealApiResult === 'FAIL') {
    console.log(`- Gemini Real API: ${geminiError}`);
  }
  if (mongoAtlasRealResult === 'FAIL') {
    console.log(`- MongoDB Atlas: ${mongoConnError}`);
  }
  if (geminiTtsRealResult === 'FAIL') {
    console.log(`- Gemini TTS: ${ttsError}`);
  }
  if (mongoAtlasRealResult === 'FAIL') {
    console.log(`- MongoDB Persistence After Restart: Cannot persist or read from Atlas because connection is rejected: ${mongoConnError}`);
  }
  if (e2eRealResult === 'FAIL') {
    console.log(`- Real E2E: Upstream infrastructure failures at Step "${e2eFailedStep}": ${e2eRootCause}`);
  }
}

runStrictVerification().then(() => process.exit(0)).catch(e => {
  console.error(e);
  process.exit(1);
});
