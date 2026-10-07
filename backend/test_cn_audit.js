const fs = require('fs');
const { extractTextFromPDF } = require('./src/services/pdfService');
const { analyzeDocument } = require('./src/services/analysisService');

async function test() {
  const buf = fs.readFileSync('C:\\Users\\jaswa\\Downloads\\Computer Networks Unit-1.pdf');
  const extracted = await extractTextFromPDF(buf, 'Computer Networks Unit-1.pdf');
  
  const analysis = await analyzeDocument({
    documentId: 'doc_test_cn1',
    pages: extracted.pages,
    chunks: extracted.chunks,
    filename: 'Computer Networks Unit-1.pdf',
    title: extracted.title,
    rawText: extracted.text
  }, { level: 'college', language: 'en' });

  console.log('Subject:', analysis.subject);
  console.log('Unit Title:', analysis.unitTitle);
  console.log('Topics count:', analysis.topics.length);
  analysis.topics.forEach((t, i) => {
    console.log(`Topic ${i+1}: ${t.title} (Pages ${t.sourcePages.join(', ')})`);
    console.log('   Subtopics:', (t.subtopics || []).map(s => s.title));
  });
  console.log('Definitions count:', analysis.definitions.length);
  analysis.definitions.slice(0, 5).forEach(d => console.log('  Def:', d.term, '->', d.definition.slice(0, 60)));
  console.log('Formulas count:', analysis.formulas.length);
  analysis.formulas.forEach(f => console.log('  Formula:', f.name, '->', f.latex));

  const jsonStr = JSON.stringify(analysis).toLowerCase();
  const forbidden = ['avl', 'hessian', 'lagrange', 'gradient descent', 'balance factor'];
  const found = forbidden.filter(w => jsonStr.includes(w));
  console.log('\nForbidden words found:', found);
}
test().catch(e => console.error(e));
