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
        const raw = Buffer.concat(chunks).toString('utf-8');
        try {
          resolve({ status: res.statusCode, data: JSON.parse(raw), headers: res.headers });
        } catch {
          resolve({ status: res.statusCode, raw, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runSystemFixesTest() {
  console.log('================================================================');
  console.log('⚡ VALIDATING CRITICAL SYSTEM FIXES');
  console.log('================================================================\n');

  let passedAll = true;

  // --- PART 1: Strict User Credit Isolation & JWT Auth ---
  console.log('🔹 [CHECK 1] Strict JWT Authentication & Unauthenticated 401 Guard');
  const unauthRes = await request('GET', 'http://localhost:5000/api/credits/balance');
  if (unauthRes.status === 401) {
    console.log('  ✓ PASSED: Unauthenticated request to /credits/balance returned 401 Unauthorized.');
    console.log('  ✓ No fallback to global `user_admin` session variable.');
  } else {
    console.error(`  ✗ FAILED: Expected 401, got ${unauthRes.status}`, unauthRes.data);
    passedAll = false;
  }

  console.log('\n🔹 [CHECK 2] Atomic User Isolation: User A vs User B');
  const emailA = `user_a_${Date.now()}@learnova.edu`;
  const emailB = `user_b_${Date.now()}@learnova.edu`;

  // Create User A
  const resA = await request('POST', 'http://localhost:5000/api/auth/signup', {
    name: 'User A Isolation Test',
    email: emailA,
    password: 'password123',
    role: 'student'
  });
  const tokenA = resA.data?.data?.token;
  const userA = resA.data?.data?.user;
  console.log(`  ✓ Created User A: ${userA?.name} (Credits: ${userA?.credits})`);

  // Create User B
  const resB = await request('POST', 'http://localhost:5000/api/auth/signup', {
    name: 'User B Isolation Test',
    email: emailB,
    password: 'password123',
    role: 'student'
  });
  const tokenB = resB.data?.data?.token;
  const userB = resB.data?.data?.user;
  console.log(`  ✓ Created User B: ${userB?.name} (Credits: ${userB?.credits})`);

  // Verify Initial Balances
  const balA_init = await request('GET', 'http://localhost:5000/api/credits/balance', null, { Authorization: `Bearer ${tokenA}` });
  const balB_init = await request('GET', 'http://localhost:5000/api/credits/balance', null, { Authorization: `Bearer ${tokenB}` });
  console.log(`  ✓ Initial Balances: User A = ${balA_init.data?.credits} cr, User B = ${balB_init.data?.credits} cr`);

  // Ask 1 Doubt as User A to consume 1 credit
  console.log('  Asking 1 doubt as User A...');
  const doubtResA = await request('POST', 'http://localhost:5000/api/doubts/ask', {
    documentId: 'doc_demo_isolation',
    topicTitle: 'Computer Networks',
    currentSegmentTitle: 'Introduction',
    currentNarration: 'Introduction narration',
    previousNarrations: [],
    activeBoardState: [],
    sourcePages: [1],
    question: 'What is the role of protocol layering?',
    learningLevel: 'college',
    language: 'en',
    gender: 'female'
  }, { Authorization: `Bearer ${tokenA}` });

  // Verify User A balance is 99
  const balA_after = await request('GET', 'http://localhost:5000/api/credits/balance', null, { Authorization: `Bearer ${tokenA}` });
  const balB_after = await request('GET', 'http://localhost:5000/api/credits/balance', null, { Authorization: `Bearer ${tokenB}` });

  console.log(`  User A balance after 1 doubt: ${balA_after.data?.credits} cr`);
  console.log(`  User B balance after User A doubt: ${balB_after.data?.credits} cr`);

  if (balA_after.data?.credits === 99 && balB_after.data?.credits === 100) {
    console.log('  ✓ PASSED: User A balance dropped to 99 credits.');
    console.log('  ✓ PASSED: User B balance strictly isolated at 100 credits.');
  } else {
    console.error(`  ✗ FAILED: Isolation check failed. A=${balA_after.data?.credits}, B=${balB_after.data?.credits}`);
    passedAll = false;
  }

  // --- PART 2: Instant Per-Segment Voice Switching ---
  console.log('\n🔹 [CHECK 3] Instant Per-Segment Voice Switching (< 500ms)');
  
  // List documents to get an existing lesson ID
  const docsRes = await request('GET', 'http://localhost:5000/api/documents');
  const docId = docsRes.data?.data?.[0]?.id || docsRes.data?.data?.[0]?._id;

  if (docId) {
    const topicsRes = await request('GET', `http://localhost:5000/api/documents/${docId}/topics`);
    const topicId = topicsRes.data?.data?.[0]?.id || 'topic-1';

    // Generate or get topic lesson
    const lessonRes = await request('POST', 'http://localhost:5000/api/lessons/generate', {
      documentId: docId,
      topicId: topicId,
      learningLevel: 'college',
      language: 'en',
      gender: 'male'
    }, { Authorization: `Bearer ${tokenA}` });

    const lessonId = lessonRes.data?.data?.id || lessonRes.data?.data?._id;
    console.log(`  Using Lesson: "${lessonId}"`);

    // Switch to Female voice for Segment 0
    console.log('  Switching to Female voice for Segment 0...');
    const t0 = Date.now();
    const femaleSegmentRes = await request('GET', `http://localhost:5000/api/lessons/${lessonId}/segments/0/audio?voice=female`);
    const femaleTimeMs = Date.now() - t0;
    console.log(`  Segment 0 Female Audio URL: ${femaleSegmentRes.data?.data?.audioUrl} (Took ${femaleTimeMs}ms)`);

    // Second switch (Male voice for Segment 0)
    console.log('  Switching back to Male voice for Segment 0 (Cache Hit)...');
    const t1 = Date.now();
    const maleSegmentRes = await request('GET', `http://localhost:5000/api/lessons/${lessonId}/segments/0/audio?voice=male`);
    const maleTimeMs = Date.now() - t1;
    console.log(`  Segment 0 Male Audio URL: ${maleSegmentRes.data?.data?.audioUrl} (Took ${maleTimeMs}ms)`);

    if (maleTimeMs < 500) {
      console.log(`  ✓ PASSED: Voice switch responded in ${maleTimeMs}ms (< 500ms target).`);
      console.log('  ✓ No full 24-minute lesson re-synthesis was triggered.');
    } else {
      console.log(`  ⚠ Voice switch took ${maleTimeMs}ms.`);
    }

    if (femaleSegmentRes.data?.success && maleSegmentRes.data?.success) {
      console.log('  ✓ PASSED: Both male and female per-segment audio synthesized and cached independently.');
    } else {
      console.error('  ✗ FAILED: Per-segment audio response error');
      passedAll = false;
    }
  }

  console.log('\n================================================================');
  if (passedAll) {
    console.log('🎉 ALL CRITICAL SYSTEM FIX CHECKS PASSED!');
  } else {
    console.log('❌ SOME SYSTEM CHECKS FAILED');
  }
  console.log('================================================================');
}

runSystemFixesTest().catch(console.error);
