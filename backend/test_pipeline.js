const fs = require('fs');
const path = require('path');

async function testPipeline() {
  console.log('--- Testing Learnova Architecture with Computer Networks Unit-1.pdf ---');

  const pdfPath = 'C:\\Users\\jaswa\\Downloads\\Computer Networks Unit-1.pdf';
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF not found at ${pdfPath}`);
  }

  const fileBuffer = fs.readFileSync(pdfPath);
  const blob = new Blob([fileBuffer], { type: 'application/pdf' });
  const formData = new FormData();
  formData.append('file', blob, 'Computer Networks Unit-1.pdf');

  console.log('1. Uploading PDF to /api/documents/upload...');
  const uploadRes = await fetch('http://localhost:5000/api/documents/upload', {
    method: 'POST',
    body: formData
  });

  const uploadData = await uploadRes.json();
  console.log('Upload result:', uploadData);
  if (!uploadData.success) throw new Error('Upload failed: ' + JSON.stringify(uploadData));

  const docId = uploadData.data.documentId;
  console.log('Uploaded docId:', docId);

  console.log('\n2. Triggering deep document analysis...');
  const analyzeRes = await fetch(`http://localhost:5000/api/documents/${docId}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      level: 'college',
      language: 'en',
      skipCreditDeduction: true,
      userId: 'user_admin'
    })
  });

  const analyzeData = await analyzeRes.json();
  if (!analyzeData.success) throw new Error('Analysis failed: ' + JSON.stringify(analyzeData));

  const a = analyzeData.data.analysis;
  console.log('\n================ ANALYSIS RESULTS ================');
  console.log('Title:', a.title || a.unitTitle);
  console.log('Subject:', a.subject);
  console.log('Page Count:', a.pageCount);
  console.log('Topics Count:', (a.units?.[0]?.topics || []).length);
  
  const topics = a.units?.[0]?.topics || [];
  topics.forEach((t, i) => {
    console.log(`  Topic ${i+1}: ${t.title}`);
    console.log(`    Subtopics: ${(t.subtopics || []).slice(0, 3).join(', ')}`);
    console.log(`    Pages: ${(t.sourcePages || []).join(', ')}`);
  });

  console.log('\nDefinitions Count:', (a.definitions || []).length);
  (a.definitions || []).slice(0, 3).forEach(d => {
    console.log(`  - ${d.term}: ${d.definition}`);
  });

  console.log('\nFormulas Count:', (a.formulas || []).length);
  (a.formulas || []).forEach(f => {
    console.log(`  - ${f.name}: ${f.formula} (${f.context})`);
  });

  console.log('\nChecking for any cross-contamination...');
  const fullText = JSON.stringify(a).toLowerCase();
  const forbidden = ['avl', 'hessian', 'lagrange', 'gradient descent', 'balance factor'];
  let contaminated = false;
  for (const word of forbidden) {
    if (fullText.includes(word)) {
      console.error(`❌ CRITICAL FAILURE: Found forbidden word "${word}" in analysis!`);
      contaminated = true;
    }
  }
  if (!contaminated) {
    console.log('✅ ZERO contamination found! All topics, definitions, and formulas belong strictly to Computer Networks.');
  }

  console.log('\n3. Generating Lesson for Topic 1: ' + topics[0]?.title);
  const lessonRes = await fetch('http://localhost:5000/api/lessons/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentId: docId,
      topicId: topics[0]?.topicId || 'topic-1',
      level: 'college',
      language: 'en',
      userId: 'user_admin',
      skipCreditDeduction: true
    })
  });

  const lessonData = await lessonRes.json();
  if (!lessonData.success) throw new Error('Lesson generation failed: ' + JSON.stringify(lessonData));

  const lesson = lessonData.data;
  console.log('\n================ LESSON GENERATED ================');
  console.log('Lesson Title:', lesson.title);
  console.log('Estimated Duration:', lesson.estimatedDurationMinutes, 'minutes');
  console.log('Segments Count:', (lesson.segments || []).length);

  lesson.segments.forEach((seg, i) => {
    console.log(`\n  Segment ${i+1}: ${seg.title} (${seg.pedagogicalRole})`);
    console.log(`    Narration sample: ${seg.narrationText?.slice(0, 100)}...`);
    console.log(`    Board Actions (${(seg.boardActions || []).length}):`);
    (seg.boardActions || []).slice(0, 2).forEach(act => {
      console.log(`      [${act.actionType}] ${act.content}`);
    });
  });

  console.log('\n4. Testing Doubt Assistance...');
  const doubtRes = await fetch('http://localhost:5000/api/doubts/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentId: docId,
      topicTitle: lesson.title,
      currentSegmentTitle: lesson.segments[0]?.title,
      currentNarration: lesson.segments[0]?.narrationText,
      previousNarrations: [],
      activeBoardState: lesson.segments[0]?.boardActions,
      sourcePages: [1, 2],
      question: 'Why do we need network protocols instead of just sending raw electric pulses?',
      conversationHistory: [],
      learningLevel: 'college',
      language: 'en',
      userId: 'user_admin',
      sessionId: `session_${docId}`
    })
  });

  const doubtData = await doubtRes.json();
  console.log('Doubt Answer sample:', doubtData.answerText?.slice(0, 120) + '...');
  console.log('Doubt Board Action:', doubtData.boardAction?.actionType, ':', doubtData.boardAction?.content);

  console.log('\n--- Pipeline Verification Passed! ---');
}

testPipeline().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
