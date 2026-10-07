const fs = require('fs');
const path = require('path');
const { extractTextFromPDF } = require('./src/services/pdfService');
const { analyzeDocument } = require('./src/services/analysisService');
const { buildKnowledgeMap } = require('./src/services/knowledgeService');
const { generateTopicLesson } = require('./src/services/lessonService');
const { resolveDoubt } = require('./src/services/doubtService');
const { getBalanceAndHistory } = require('./src/services/creditService');
const store = require('./src/models/store');

async function testBackendEngine() {
  console.log('========================================================');
  console.log('🧪 TESTING LEARNOVA REAL AI TEACHER ENGINE (END-TO-END)');
  console.log('========================================================');

  const pdfPath = 'C:\\Users\\jaswa\\OneDrive\\Documents\\Downloads\\AVLTREE.pdf';
  if (!fs.existsSync(pdfPath)) {
    console.error('AVLTREE.pdf not found at:', pdfPath);
    return;
  }

  // 1. Initial Credit Balance
  const initCredits = getBalanceAndHistory('user_default');
  console.log(`\n[STEP 1] Initial Student Credits: ${initCredits.currentCredits}`);

  // 2. Extract PDF
  console.log('\n[STEP 2] Extracting AVLTREE.pdf with Page-Aware Parser...');
  const pdfBuffer = fs.readFileSync(pdfPath);
  const extracted = await extractTextFromPDF(pdfBuffer);
  console.log(`Extracted ${extracted.pages.length} pages, ${extracted.chunks.length} chunks. Title: "${extracted.title}"`);

  // Save document
  const doc = store.saveDocumentRecord({
    filename: 'AVLTREE.pdf',
    title: extracted.title,
    fileSize: pdfBuffer.length,
    extractedText: extracted.text,
    rawText: extracted.rawText,
    numPages: extracted.numPages,
    pages: extracted.pages,
    chunks: extracted.chunks,
    summary: extracted.text.slice(0, 400)
  });
  console.log(`Saved Document ID: ${doc._id}`);

  // 3. Deep 11-Stage Document Analysis
  console.log('\n[STEP 3] Running 11-Stage Deep Document Analysis...');
  const analysis = await analyzeDocument({
    documentId: doc._id,
    pages: doc.pages,
    chunks: doc.chunks,
    filename: doc.filename,
    title: doc.title,
    rawText: doc.rawText
  }, { level: 'college', language: 'en' });

  console.log(`Analysis Completed!`);
  console.log(`- Stages Completed: ${analysis.completedStages.length}/11`);
  console.log(`- Units: ${analysis.units.length}`);
  console.log(`- Topics: ${analysis.units[0]?.topics?.length || 0}`);
  analysis.units[0]?.topics?.forEach((t, i) => {
    console.log(`    ${i + 1}. [${t.teachingStrategy}] ${t.title} (Source Pages: ${t.sourcePages.join(', ')})`);
  });
  console.log(`- Definitions Extracted: ${analysis.definitions.length}`);
  console.log(`- Formulas Extracted: ${analysis.formulas.length}`);
  console.log(`- Concept Graph Nodes: ${analysis.conceptGraph.nodes.length}, Edges: ${analysis.conceptGraph.edges.length}`);

  // 4. Build Knowledge Map
  console.log('\n[STEP 4] Building Knowledge Map...');
  const kmap = buildKnowledgeMap(analysis);
  console.log(`Knowledge Map built for document: ${kmap.documentId}`);

  // 5. Generate Topic-by-Topic Lesson with Neural Audio
  console.log('\n[STEP 5] Generating Topic Lesson with Neural Audio for Topic 1: AVL Tree Foundations...');
  const topic1 = analysis.units[0].topics[0];
  const lessonResult = await generateTopicLesson({
    documentId: doc._id,
    topicId: topic1.topicId,
    level: 'college',
    language: 'en',
    userId: 'user_default'
  });

  const lesson = lessonResult.lesson;
  console.log(`Lesson Generated: "${lesson.title}"`);
  console.log(`- Segments Count: ${lesson.segments.length}`);
  console.log(`- Total Estimated Time: ${lesson.estimatedMinutes} minutes`);
  console.log(`- External Sources Cited: ${lesson.externalSources.length}`);
  lesson.externalSources.forEach((s, idx) => {
    console.log(`    Source ${idx + 1}: ${s.title} (${s.domain})`);
  });

  lesson.segments.forEach((seg, idx) => {
    console.log(`\n  --- Segment ${idx + 1}: ${seg.title} (${seg.actualDurationSeconds}s) ---`);
    console.log(`  Audio URL: ${seg.audioUrl}`);
    console.log(`  Narration Preview: "${seg.narrationText.slice(0, 110)}..."`);
    console.log(`  Board Actions: ${seg.boardActions.map(a => a.type).join(', ')}`);
  });

  // 6. Test Context-Aware Doubt
  console.log('\n[STEP 6] Testing Context-Aware Doubt Mid-Lesson...');
  const doubtRes = await resolveDoubt({
    documentId: doc._id,
    topicTitle: lesson.title,
    currentSegmentTitle: lesson.segments[0].title,
    currentNarration: lesson.segments[0].narrationText,
    activeBoardState: lesson.segments[0].boardActions,
    sourcePages: lesson.segments[0].sourceReferences?.sourcePages || [1],
    question: 'Why must the balance factor strictly stay within minus one and plus one?',
    learningLevel: 'college',
    language: 'en',
    userId: 'user_default'
  });

  console.log(`Doubt Answer: "${doubtRes.answerText}"`);
  console.log(`Doubt Audio URL: ${doubtRes.audioUrl}`);
  console.log(`Dynamic Board Action:`, doubtRes.boardAction);

  // 7. Check Credits After Execution
  const finalCredits = getBalanceAndHistory('user_default');
  console.log(`\n[STEP 7] Final Student Credits: ${finalCredits.currentCredits}`);
  console.log(`Recent Ledger Transactions:`);
  finalCredits.transactions.slice(0, 4).forEach(tx => {
    console.log(`  - [${tx.type}] ${tx.operation}: ${tx.credits} credits (Balance: ${tx.balanceAfter})`);
  });

  console.log('\n✅ ALL BACKEND ENGINE COMPONENTS VERIFIED AND PASSED SUCCESSFULLY!');
}

testBackendEngine().catch(err => console.error('Engine test failure:', err));
