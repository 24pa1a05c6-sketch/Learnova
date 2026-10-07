const fs = require('fs');
const { extractTextFromPDF } = require('./src/services/pdfService');

function testDynamicExtractor(pages, filename, documentTitle) {
  const combinedText = pages.map(p => p.text).join('\n');

  // 1. Determine Subject from Term Frequency dynamically
  let subject = 'Engineering & Computer Science';
  const termCounts = {
    'Computer Networks & Data Communications': (combinedText.match(/\b(network|protocol|topology|layer|packet|router|switch|lan|man|wan|transmission|cable|osi|multiplexing)\b/gi) || []).length,
    'Operating Systems & System Architecture': (combinedText.match(/\b(operating system|process|thread|deadlock|semaphore|paging|virtual memory|scheduler)\b/gi) || []).length,
    'Data Structures & Algorithms': (combinedText.match(/\b(data structure|algorithm|binary tree|avl|linked list|stack|queue|graph|sorting|rotation)\b/gi) || []).length,
    'Database Management Systems': (combinedText.match(/\b(database|sql|relation|normalization|transaction|acid|query|schema)\b/gi) || []).length,
    'Artificial Intelligence & Machine Learning': (combinedText.match(/\b(machine learning|neural network|gradient|dataset|training|model|classification)\b/gi) || []).length,
  };

  let maxTerm = '';
  let maxCount = 5;
  for (const [sub, count] of Object.entries(termCounts)) {
    if (count > maxCount) {
      maxCount = count;
      maxTerm = sub;
    }
  }
  if (maxTerm) subject = maxTerm;

  // 2. Unit Title
  let unitTitle = '';
  for (let i = 0; i < Math.min(3, pages.length); i++) {
    const pageText = pages[i].text;
    const unitMatch = pageText.match(/(?:Unit|Chapter)[-\s]*([0-9IVXLCDM]+)[\s:\-]*(.*?)(?:\n|$)/i);
    if (unitMatch) {
      const uNum = unitMatch[1];
      const uDesc = unitMatch[2].trim().replace(/[:]+$/, '');
      unitTitle = `Unit ${uNum}${uDesc ? ': ' + uDesc : ''}`;
      break;
    }
  }
  if (!unitTitle) {
    unitTitle = (filename ? filename.replace(/\.[^/.]+$/, '').trim() : '') || 'Unit 1: Core Curriculum';
  }

  // 3. Extract Section Candidates with rigorous filtering
  const isBadHeading = (str) => {
    const s = str.trim();
    const l = s.toLowerCase();
    if (s.length < 4 || s.length > 55) return true;
    if (!/^[A-Z]/.test(s)) return true;
    if (/\b(are|is|of|to|in|the|and|with|for|or|that|as|by|from|into|on)$/i.test(s)) return true;
    if (l.startsWith('advantages') || l.startsWith('disadvantages') || l.startsWith('features of') || 
        l.startsWith('characteristics') || l.startsWith('functions of') || l.startsWith('following are') || 
        l.startsWith('causes of') || l.startsWith('examples of') || l.startsWith('types of') ||
        l.startsWith('diagrammatic') || l.startsWith('basic elements') || l.startsWith('lists of') ||
        l.includes('divided into') || l.includes('consists of') || l.includes('can be formed') ||
        l.includes('responsible for') || l.includes('popular') || l.includes('easily') ||
        l.includes('page ') || l.startsWith('unit-') || l.startsWith('chapter-')) {
      return true;
    }
    return false;
  };

  const sectionCandidates = [];
  pages.forEach(page => {
    const lines = page.text.split('\n').map(l => l.trim()).filter(l => l.length > 3 && l.length < 80);
    for (let l of lines) {
      const clean = l.replace(/[:]+$/, '').replace(/^[0-9\.\)\s•\-o\*\+]+/, '').trim();
      if (isBadHeading(clean)) continue;

      // Must look like a real section heading
      const words = clean.split(/\s+/);
      const isHeader = (l.endsWith(':') && words.length <= 6) || 
                       /^[0-9]+[\.\)]\s+[A-Z]/.test(l) || 
                       /^[A-Z\s\-_/]{4,50}$/.test(l) ||
                       clean.toLowerCase().startsWith('what is') ||
                       clean.toLowerCase().includes('model') ||
                       clean.toLowerCase().includes('topology') ||
                       clean.toLowerCase().includes('network') ||
                       clean.toLowerCase().includes('media') ||
                       clean.toLowerCase().includes('multiplexing') ||
                       clean.toLowerCase().includes('protocol') ||
                       clean.toLowerCase().includes('layer');

      if (isHeader) {
        let displayTitle = clean.replace(/^what is\s+/i, '').replace(/^concept of\s+/i, '').trim();
        displayTitle = displayTitle.charAt(0).toUpperCase() + displayTitle.slice(1);
        if (!sectionCandidates.some(s => s.title.toLowerCase() === displayTitle.toLowerCase())) {
          // Score heading quality
          let score = 10;
          if (displayTitle.toLowerCase().includes('model') || displayTitle.toLowerCase().includes('topology') || 
              displayTitle.toLowerCase().includes('network') || displayTitle.toLowerCase().includes('media') || 
              displayTitle.toLowerCase().includes('protocol') || displayTitle.toLowerCase().includes('layer') ||
              displayTitle.toLowerCase().includes('multiplexing')) {
            score += 15;
          }
          if (words.length >= 2 && words.length <= 5) score += 10;
          if (l.endsWith(':')) score += 5;

          sectionCandidates.push({
            title: displayTitle,
            pageNumber: page.pageNumber,
            score
          });
        }
      }
    }
  });

  // Sort candidates by page number then score
  sectionCandidates.sort((a, b) => a.pageNumber - b.pageNumber || b.score - a.score);

  // Divide into 5-6 core topics
  const targetTopics = Math.min(6, Math.max(3, Math.ceil(pages.length / 8)));
  const pagesPerTopic = Math.max(1, Math.ceil(pages.length / targetTopics));
  const topics = [];

  for (let t = 0; t < targetTopics; t++) {
    const startPage = t * pagesPerTopic + 1;
    const endPage = Math.min(pages.length, (t + 1) * pagesPerTopic);
    if (startPage > pages.length) break;

    const topicPages = [];
    for (let p = startPage; p <= endPage; p++) topicPages.push(p);

    const sliceCandidates = sectionCandidates.filter(h => h.pageNumber >= startPage && h.pageNumber <= endPage);
    // Sort by score to get the best major title for this slice
    sliceCandidates.sort((a, b) => b.score - a.score);

    let topicTitle = sliceCandidates[0]?.title;
    if (!topicTitle) {
      const firstPageObj = pages.find(p => p.pageNumber === startPage);
      const firstLine = firstPageObj?.lines?.[0] || `Section ${t + 1}`;
      topicTitle = firstLine.replace(/[:]+$/, '').trim();
    }

    const subtopics = sliceCandidates.slice(0, 5).map((sc, sIdx) => ({
      subtopicId: `sub-${t + 1}-${sIdx + 1}`,
      title: sc.title,
      sourcePages: [sc.pageNumber],
      keyConcepts: [sc.title]
    }));

    if (subtopics.length === 0) {
      subtopics.push({
        subtopicId: `sub-${t + 1}-1`,
        title: topicTitle,
        sourcePages: [startPage],
        keyConcepts: [topicTitle]
      });
    }

    topics.push({
      topicId: `topic-${t + 1}`,
      title: `${t + 1}. ${topicTitle}`,
      shortDesc: `Curriculum exploration covering pages ${startPage} to ${endPage} of your uploaded notes.`,
      overview: `This topic explores ${topicTitle} based directly on pages ${startPage} through ${endPage} of your study material. It covers theoretical principles, operational mechanisms, and design considerations required for college examinations.`,
      whatYouWillLearn: [
        `Understand core principles and governing architecture of ${topicTitle}`,
        `Analyze functional interactions and operational rules on pages ${startPage}-${endPage}`,
        `Prepare for university examination questions and technical problem solving`
      ],
      teachingStrategy: t === 0 ? 'theory' : (t % 2 === 0 ? 'architecture' : 'process'),
      estimatedMinutes: Math.min(35, Math.max(15, topicPages.length * 3 + subtopics.length * 2)),
      difficulty: t === 0 ? 'Foundational' : (t < 3 ? 'Intermediate' : 'Advanced'),
      sourcePages: topicPages,
      prerequisites: t === 0 ? ['Foundational computer literacy'] : [`Mastery of Topic ${t}`],
      importantConcepts: subtopics.map(st => st.title).slice(0, 5),
      subtopics,
      applications: [`Practical engineering implementation of ${topicTitle}`],
      commonMisconceptions: [`Confusing theoretical specifications with hardware constraints in ${topicTitle}`]
    });
  }

  return {
    subject,
    unitTitle,
    topics
  };
}

async function run() {
  const buf = fs.readFileSync('C:\\Users\\jaswa\\Downloads\\Computer Networks Unit-1.pdf');
  const extracted = await extractTextFromPDF(buf, 'Computer Networks Unit-1.pdf');
  const res = testDynamicExtractor(extracted.pages, 'Computer Networks Unit-1.pdf', extracted.title);
  console.log('Subject:', res.subject);
  console.log('Unit Title:', res.unitTitle);
  console.log('Topics Count:', res.topics.length);
  res.topics.forEach(t => {
    console.log(`\n- ${t.title} (Pages ${t.sourcePages[0]}-${t.sourcePages[t.sourcePages.length - 1]})`);
    console.log('  Subtopics:', t.subtopics.map(s => s.title));
  });
}
run();
