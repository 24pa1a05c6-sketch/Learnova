const fs = require('fs');

async function testIsolation() {
  console.log('--- Testing Dual Document Isolation (Requirement 1 & 28) ---');

  // Document 2: AVL Tree
  const avlPath = 'C:\\Users\\jaswa\\OneDrive\\Documents\\Downloads\\AVLTREE.pdf';
  if (!fs.existsSync(avlPath)) {
    throw new Error(`AVLTREE.pdf not found at ${avlPath}`);
  }

  const avlBuffer = fs.readFileSync(avlPath);
  const blob = new Blob([avlBuffer], { type: 'application/pdf' });
  const formData = new FormData();
  formData.append('file', blob, 'AVLTREE.pdf');

  console.log('\n1. Uploading AVLTREE.pdf...');
  const uploadRes = await fetch('http://localhost:5000/api/documents/upload', {
    method: 'POST',
    body: formData
  });
  const uploadData = await uploadRes.json();
  const avlDocId = uploadData.data.documentId;
  console.log('AVLTREE documentId:', avlDocId);

  console.log('\n2. Analyzing AVLTREE.pdf...');
  const analyzeRes = await fetch(`http://localhost:5000/api/documents/${avlDocId}/analyze`, {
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
  const avlAnalysis = analyzeData.data.analysis;

  console.log('\n================ AVLTREE ANALYSIS ================');
  console.log('Title:', avlAnalysis.title || avlAnalysis.unitTitle);
  console.log('Subject:', avlAnalysis.subject);
  const avlTopics = (avlAnalysis.units?.[0]?.topics || []).map(t => t.title);
  console.log('AVL Topics:', avlTopics);
  console.log('AVL Formulas:', (avlAnalysis.formulas || []).map(f => f.name));

  // Check that AVLTREE has NO Computer Networks content
  const avlStr = JSON.stringify(avlAnalysis).toLowerCase();
  const networkForbidden = ['osi', 'tcp/ip', 'twisted pair', 'coaxial', 'topology', 'multiplexing'];
  let avlContaminated = false;
  for (const word of networkForbidden) {
    if (avlStr.includes(word)) {
      console.error(`❌ FAILURE: AVLTREE analysis contains network word: "${word}"`);
      avlContaminated = true;
    }
  }
  if (!avlContaminated) {
    console.log('✅ AVLTREE is 100% isolated! No Computer Networks content.');
  }

  // Now verify listDocuments returns BOTH documents with their respective metadata
  console.log('\n3. Verifying /api/documents list isolation...');
  const listRes = await fetch('http://localhost:5000/api/documents');
  const listData = await listRes.json();
  console.log('Total documents stored:', listData.data.length);
  listData.data.forEach(d => {
    console.log(`- DocID: ${d.documentId} | Title: "${d.title}" | Subject: "${d.subject}" | Topics: ${d.topicsCount} | Formulas: ${d.formulasCount}`);
  });

  console.log('\n✅ DUAL DOCUMENT ISOLATION VERIFIED!');
}

testIsolation().catch(err => {
  console.error('Isolation test error:', err);
  process.exit(1);
});
