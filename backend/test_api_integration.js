const fs = require('fs');
const path = require('path');
const http = require('http');

function request(method, urlStr, body = null, headers = {}) {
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
        const raw = Buffer.concat(chunks);
        const contentType = res.headers['content-type'] || '';
        if (contentType.includes('application/json')) {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw.toString('utf-8')), headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: raw.toString('utf-8'), headers: res.headers });
          }
        } else {
          resolve({ status: res.statusCode, raw, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadFile(urlStr, filePath, token = null) {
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
          resolve({ status: res.statusCode, data: JSON.parse(resp) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: resp });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function runEndToEndVerification() {
  console.log('================================================================');
  console.log('🚀 LEARNOVA — FULL END-TO-END API INTEGRATION TEST SUITE');
  console.log('================================================================');

  const testReport = {};

  // 1. Health Check
  console.log('\n[TEST 1] GET /api/health (System & Provider Connectivity)');
  try {
    const health = await request('GET', 'http://localhost:5000/api/health');
    console.log('  Status code:', health.status);
    console.log('  Backend:', health.data?.backend);
    console.log('  MongoDB:', health.data?.mongodb);
    console.log('  Gemini:', health.data?.gemini);
    console.log('  TTS:', health.data?.tts);
    testReport['HealthCheck'] = health.status === 200 && health.data?.backend === 'ok' ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Health check failed:', err.message);
    testReport['HealthCheck'] = 'FAIL';
  }

  // 2. Authentication API (Signup, Login, Forgot Password, Me)
  console.log('\n[TEST 2] Authentication API (Signup, Login, Forgot Password)');
  let authToken = null;
  let studentUser = null;
  try {
    const testEmail = `test_student_${Date.now()}@learnova.edu`;
    const signupRes = await request('POST', 'http://localhost:5000/api/auth/signup', {
      name: 'Integration Test Student',
      email: testEmail,
      password: 'SecurePassword123!',
      role: 'student'
    });
    console.log('  Signup Status:', signupRes.status, 'User ID:', signupRes.data?.data?.user?._id);

    const loginRes = await request('POST', 'http://localhost:5000/api/auth/login', {
      email: testEmail,
      password: 'SecurePassword123!'
    });
    console.log('  Login Status:', loginRes.status, 'Token received:', Boolean(loginRes.data?.data?.token));
    authToken = loginRes.data?.data?.token;
    studentUser = loginRes.data?.data?.user;

    const meRes = await request('GET', 'http://localhost:5000/api/auth/me', null, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Get Profile Status:', meRes.status, 'Verified Role:', meRes.data?.data?.role);

    // Test Forgot Password flow
    const forgotRes = await request('POST', 'http://localhost:5000/api/auth/forgot-password', {
      email: testEmail
    });
    console.log('  Forgot Password Status:', forgotRes.status, 'Reset Token Generated:', Boolean(forgotRes.data?.data?.resetToken));

    const resetToken = forgotRes.data?.data?.resetToken;
    const resetRes = await request('POST', 'http://localhost:5000/api/auth/reset-password', {
      email: testEmail,
      resetToken,
      newPassword: 'UpdatedPassword456!'
    });
    console.log('  Reset Password Status:', resetRes.status, 'Message:', resetRes.data?.message);

    testReport['Authentication'] = (signupRes.status === 201 && loginRes.status === 200 && meRes.status === 200 && resetRes.status === 200) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Auth test failed:', err.message);
    testReport['Authentication'] = 'FAIL';
  }

  // 3. Document Upload
  console.log('\n[TEST 3] POST /api/documents/upload (Real PDF Upload)');
  let documentId = null;
  try {
    const candidatePaths = [
      'C:\\Users\\jaswa\\Downloads\\Computer Networks Unit-1.pdf',
      'C:\\Users\\jaswa\\OneDrive\\Documents\\Downloads\\AVLTREE.pdf'
    ];
    let pdfPath = candidatePaths.find(p => fs.existsSync(p));
    if (!pdfPath) {
      // Create minimal valid test PDF if neither exists
      pdfPath = path.join(__dirname, 'uploads/test_study_doc.pdf');
      fs.writeFileSync(pdfPath, '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000052 00000 n\n0000000101 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF');
    }
    console.log(`  Uploading real study document: "${pdfPath}"...`);

    const uploadRes = await uploadFile('http://localhost:5000/api/documents/upload', pdfPath, authToken);
    console.log('  Upload Status:', uploadRes.status);
    documentId = uploadRes.data?.data?.documentId;
    console.log('  Created Document ID:', documentId, 'Pages:', uploadRes.data?.data?.numPages);
    testReport['PDF_Upload'] = (uploadRes.status === 201 || uploadRes.status === 200) && Boolean(documentId) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  PDF Upload failed:', err.message);
    testReport['PDF_Upload'] = 'FAIL';
  }

  // 4. Document Analysis (11-Stage Curriculum Engine)
  console.log('\n[TEST 4] POST /api/documents/:id/analyze');
  let analysis = null;
  try {
    const analyzeRes = await request('POST', `http://localhost:5000/api/documents/${documentId}/analyze`, {
      level: 'college',
      language: 'en',
      userId: studentUser?._id || 'user_default'
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Analysis Status:', analyzeRes.status);
    analysis = analyzeRes.data?.data?.analysis;
    console.log('  Extracted Subject:', analysis?.subject);
    console.log('  Stages Completed:', analysis?.completedStages?.length);
    console.log('  Units Count:', analysis?.units?.length);
    console.log('  Topics Extracted:', analysis?.units?.[0]?.topics?.length);
    console.log('  Definitions Count:', analysis?.definitions?.length);
    console.log('  Formulas Count:', analysis?.formulas?.length);
    testReport['DocumentAnalysis'] = (analyzeRes.status === 200 && analysis?.units?.length > 0) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Analysis failed:', err.message);
    testReport['DocumentAnalysis'] = 'FAIL';
  }

  // 5. GET /api/documents/:id/topics
  console.log('\n[TEST 5] GET /api/documents/:id/topics');
  let firstTopic = null;
  try {
    const topicsRes = await request('GET', `http://localhost:5000/api/documents/${documentId}/topics`);
    console.log('  Topics Status:', topicsRes.status);
    console.log('  Total Topics:', topicsRes.data?.data?.topicsCount);
    firstTopic = topicsRes.data?.data?.topics?.[0];
    console.log('  First Topic Title:', firstTopic?.title);
    testReport['TopicsAPI'] = (topicsRes.status === 200 && topicsRes.data?.data?.topics?.length > 0) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Topics API failed:', err.message);
    testReport['TopicsAPI'] = 'FAIL';
  }

  // 6. Lesson Generation (Visual Blackboard + Synchronized Timestamps)
  console.log('\n[TEST 6] POST /api/lessons/generate');
  let lesson = null;
  try {
    const lessonRes = await request('POST', 'http://localhost:5000/api/lessons/generate', {
      documentId,
      topicId: firstTopic?.topicId || 'topic-1',
      level: 'college',
      language: 'en',
      userId: studentUser?._id || 'user_default'
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Lesson Generation Status:', lessonRes.status);
    lesson = lessonRes.data?.data;
    console.log('  Lesson ID:', lesson?._id);
    console.log('  Lesson Title:', lesson?.title);
    console.log('  Segments Count:', lesson?.segments?.length);
    console.log('  First Segment Narration Words:', lesson?.segments?.[0]?.narrationText?.split(' ')?.length);
    console.log('  First Segment Board Actions:', lesson?.segments?.[0]?.boardActions?.map(a => a.type).join(', '));
    testReport['LessonGeneration'] = (lessonRes.status === 200 || lessonRes.status === 201) && Boolean(lesson?._id) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Lesson generation failed:', err.message);
    testReport['LessonGeneration'] = 'FAIL';
  }

  // 7. Lesson Audio Generation & Streaming (TTSProvider)
  console.log('\n[TEST 7] POST /api/lessons/:id/audio & GET /api/audio/:file (TTS Engine)');
  try {
    const audioGenRes = await request('POST', `http://localhost:5000/api/lessons/${lesson?._id}/audio`, {
      segmentIndex: 0
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Audio Generation Status:', audioGenRes.status);
    const audioUrl = audioGenRes.data?.data?.audioResults?.[0]?.audioUrl || lesson?.segments?.[0]?.audioUrl;
    console.log('  Audio URL:', audioUrl);

    if (audioUrl) {
      const streamRes = await request('GET', `http://localhost:5000${audioUrl}`);
      console.log('  Audio Stream Status:', streamRes.status);
      console.log('  Audio Content-Type:', streamRes.headers?.['content-type']);
      console.log('  Audio Content-Length:', streamRes.headers?.['content-length'], 'bytes');
      testReport['TTS_Audio'] = (streamRes.status === 200 && Number(streamRes.headers?.['content-length']) > 1000) ? 'PASS' : 'FAIL';
    } else {
      testReport['TTS_Audio'] = 'FAIL';
    }
  } catch (err) {
    console.error('  TTS test failed:', err.message);
    testReport['TTS_Audio'] = 'FAIL';
  }

  // 8. Context-Aware Doubt Interruption & Multi-Turn Conversation
  console.log('\n[TEST 8] POST /api/doubts & POST /api/doubts/:sessionId/messages');
  let doubtSessionId = null;
  try {
    const doubtRes = await request('POST', 'http://localhost:5000/api/doubts', {
      documentId,
      topicTitle: lesson?.title,
      currentSegmentTitle: lesson?.segments?.[0]?.title,
      currentNarration: lesson?.segments?.[0]?.narrationText,
      activeBoardState: lesson?.segments?.[0]?.boardActions,
      sourcePages: [1, 2],
      question: 'What is the physical layer responsible for in this architecture?',
      learningLevel: 'college',
      language: 'en',
      userId: studentUser?._id || 'user_default'
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Doubt 1 Status:', doubtRes.status);
    console.log('  Dr. Nova Spoken Answer:', doubtRes.data?.data?.answerText);
    console.log('  Blackboard Action Generated:', doubtRes.data?.data?.boardAction?.type);
    console.log('  Doubt Audio URL:', doubtRes.data?.data?.audioUrl);
    doubtSessionId = doubtRes.data?.data?.sessionId;

    // Follow-up question in the same session
    const followUpRes = await request('POST', `http://localhost:5000/api/doubts/${doubtSessionId}/messages`, {
      documentId,
      topicTitle: lesson?.title,
      currentSegmentTitle: lesson?.segments?.[0]?.title,
      question: 'Can you give a simple real-world analogy for that?',
      learningLevel: 'college',
      language: 'en',
      userId: studentUser?._id || 'user_default'
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Follow-up Doubt Status:', followUpRes.status);
    console.log('  Dr. Nova Follow-up Answer:', followUpRes.data?.data?.answerText);
    testReport['DoubtAPI'] = (doubtRes.status === 200 && followUpRes.status === 200 && Boolean(doubtRes.data?.data?.answerText)) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Doubt API failed:', err.message);
    testReport['DoubtAPI'] = 'FAIL';
  }

  // 9. Credits API & Authoritative Balance Check
  console.log('\n[TEST 9] GET /api/credits & GET /api/credits/balance');
  try {
    const credRes = await request('GET', 'http://localhost:5000/api/credits', null, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Credits Status:', credRes.status);
    console.log('  Current Balance:', credRes.data?.data?.currentCredits);
    console.log('  Transactions Count:', credRes.data?.data?.transactions?.length);
    testReport['CreditsAPI'] = (credRes.status === 200 && credRes.data?.data?.currentCredits !== undefined) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Credits test failed:', err.message);
    testReport['CreditsAPI'] = 'FAIL';
  }

  // 10. Progress Tracking API
  console.log('\n[TEST 10] POST /api/progress/:documentId & GET /api/progress/:documentId');
  try {
    const saveProgRes = await request('POST', `http://localhost:5000/api/progress/${documentId}`, {
      completedTopics: [firstTopic?.topicId || 'topic-1'],
      currentTopicId: firstTopic?.topicId || 'topic-1',
      timeLearnedSeconds: 320,
      doubtsAskedCount: 2
    }, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Save Progress Status:', saveProgRes.status);

    const getProgRes = await request('GET', `http://localhost:5000/api/progress/${documentId}`, null, {
      'Authorization': `Bearer ${authToken}`
    });
    console.log('  Get Progress Status:', getProgRes.status, 'Completed Topics:', getProgRes.data?.data?.completedTopics);
    testReport['ProgressAPI'] = (saveProgRes.status === 200 && getProgRes.status === 200) ? 'PASS' : 'FAIL';
  } catch (err) {
    console.error('  Progress API failed:', err.message);
    testReport['ProgressAPI'] = 'FAIL';
  }

  console.log('\n================================================================');
  console.log('📊 FINAL TEST RESULTS SUMMARY:');
  console.log('================================================================');
  console.table(testReport);

  return testReport;
}

runEndToEndVerification().catch(err => {
  console.error('FATAL TEST ERROR:', err);
  process.exit(1);
});
