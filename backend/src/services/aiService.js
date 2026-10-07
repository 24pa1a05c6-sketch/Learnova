const { geminiService } = require('./geminiService');

/**
 * Consolidated AI Service Helper (Legacy Delegation Wrapper)
 * Delegates directly to the primary geminiService (Gemini 3.8 Flash).
 * Preserves dynamic PDF section extraction as reliable zero-contamination fallbacks.
 */

/**
 * Extract distinct topics directly from PDF document text
 */
const extractTopics = async (documentText, level = 'college', language = 'en') => {
  if (geminiService.isConfigured() && documentText) {
    try {
      console.log(`[AI Service] Delegating topic extraction to GeminiService on ${documentText.length} chars...`);
      const analysis = await geminiService.analyzeDocumentCurriculum({
        sampleText: documentText,
        level,
        language
      });

      const extractedTopics = (analysis.units || []).flatMap(u => u.topics || []);
      if (extractedTopics.length > 0) {
        console.log(`[AI Service] GeminiService extracted ${extractedTopics.length} distinct PDF topics.`);
        return extractedTopics.map((t, idx) => ({
          topicId: t.topicId || `topic-${idx + 1}`,
          title: t.title,
          summary: t.shortDesc || t.overview || 'Detailed topic from uploaded document.',
          keyConcepts: t.importantConcepts || t.subtopics?.map(s => s.title) || []
        }));
      }
      }
    } catch (err) {
      console.warn('[AI Service Warning] Gemini topic extraction failed:', err.message);
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`Real Gemini topic extraction failed and DEVELOPMENT_FALLBACK_ENABLED=false: ${err.message}`);
      }
    }
  } else {
    if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
      throw new Error('Real Gemini API is not configured or unavailable, and DEVELOPMENT_FALLBACK_ENABLED=false');
    }
    console.log('[AI Service] Gemini not configured or empty text. Using dynamic PDF Section Extractor fallback.');
  }

  return generatePDFDynamicTopics(documentText, level, language);
};

/**
 * Generate a comprehensive structured lesson from PDF text for a specific topic
 */
const generateStructuredLesson = async (documentText, topicTitle, level = 'college', language = 'en') => {
  const topicContext = extractRelevantPDFContext(documentText, topicTitle);

  if (geminiService.isConfigured() && topicContext) {
    try {
      console.log(`[AI Service] Delegating structured lesson generation for "${topicTitle}" to GeminiService...`);
      const rawSegments = await geminiService.generateLessonContent({
        topicTitle,
        subject: 'PDF Study Curriculum',
        level,
        language,
        pageContext: topicContext
      });

      if (rawSegments && Array.isArray(rawSegments) && rawSegments.length > 0) {
        const segments = rawSegments.map((seg, idx) => {
          const wordCount = seg.narrationText ? seg.narrationText.trim().split(/\s+/).length : 40;
          const calculatedDuration = Math.max(20, Math.ceil(wordCount / 2.3));
          return {
            segmentId: seg.segmentId || `seg-${idx + 1}`,
            topicId: seg.topicId || 'topic-1',
            title: seg.title,
            narrationText: seg.narrationText,
            durationSeconds: seg.durationSeconds && seg.durationSeconds > 15 ? seg.durationSeconds : calculatedDuration,
            boardActions: seg.boardActions || []
          };
        });

        console.log(`[AI Service] GeminiService generated ${segments.length} structured lesson segments.`);
        return {
          title: topicTitle,
          subject: 'PDF Study Curriculum',
          segments
        };
      }
    } catch (err) {
      console.warn('[AI Service Warning] Gemini lesson generation failed:', err.message);
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`Real Gemini lesson generation failed and DEVELOPMENT_FALLBACK_ENABLED=false: ${err.message}`);
      }
    }
  } else {
    if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
      throw new Error('Real Gemini API is not configured or unavailable, and DEVELOPMENT_FALLBACK_ENABLED=false');
    }
  }

  return generatePDFDynamicLesson(documentText, topicTitle, level, language);
};

/**
 * Context-aware doubt solver supporting conversation history & follow-up questions
 */
const answerDoubt = async ({
  documentSummary,
  currentTopic,
  currentNarration,
  activeBoardState = [],
  question,
  doubtHistory = [],
  language = 'en'
}) => {
  const isSimplerRequest = question.toLowerCase().includes('simply') ||
                           question.toLowerCase().includes('easier') ||
                           question.toLowerCase().includes('simple terms') ||
                           question.toLowerCase().includes('in plain english');

  if (geminiService.isConfigured()) {
    try {
      console.log(`[AI Doubt Service] Delegating doubt resolution to GeminiService for "${currentTopic}": "${question}"...`);
      const result = await geminiService.answerDoubt({
        documentSummary: documentSummary || '',
        currentTopic: currentTopic || 'Core Concept',
        currentSegmentTitle: 'Current Section',
        currentNarration: currentNarration || '',
        activeBoardState,
        sourcePages: [1],
        question,
        conversationHistory: doubtHistory,
        language
      });

      return result;
    } catch (err) {
      console.warn('[AI Doubt Service Warning] Gemini call failed:', err.message);
      if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
        throw new Error(`Real Gemini doubt resolution failed and DEVELOPMENT_FALLBACK_ENABLED=false: ${err.message}`);
      }
    }
  } else {
    if (process.env.DEVELOPMENT_FALLBACK_ENABLED === 'false') {
      throw new Error('Real Gemini API is not configured or unavailable, and DEVELOPMENT_FALLBACK_ENABLED=false');
    }
  }

  return generatePDFDynamicDoubtAnswer(question, currentTopic, currentNarration, documentSummary, doubtHistory, isSimplerRequest);
};

// ==================== HELPER DYNAMIC PDF TEXT PARSING ENGINE ====================

function extractRelevantPDFContext(documentText, topicTitle) {
  if (!documentText) return '';

  const lowerTitle = topicTitle.toLowerCase().replace(/^\d+\.\s*/, '');
  const paragraphs = documentText.split(/\n\s*\n/).filter(p => p.trim().length > 20);

  const matchingIndex = paragraphs.findIndex(p => p.toLowerCase().includes(lowerTitle));
  if (matchingIndex !== -1) {
    const start = Math.max(0, matchingIndex - 1);
    const end = Math.min(paragraphs.length, matchingIndex + 4);
    return paragraphs.slice(start, end).join('\n\n');
  }

  return documentText.slice(0, 10000);
}

function generatePDFDynamicTopics(documentText, level, language) {
  const paragraphs = (documentText || '').split(/\n\s*\n/).filter(p => p.trim().length > 30);
  const lines = (documentText || '').split('\n').map(l => l.trim()).filter(l => l.length > 5 && l.length < 80);

  const headings = lines.filter(l => !l.endsWith('.') && !l.endsWith(':') && /[A-Z]/.test(l[0]));

  const title1 = headings[0] || '1. Foundational Principles & Definitions';
  const title2 = headings[1] || '2. System Mechanisms & Equations';
  const title3 = headings[2] || '3. Applications & Practical Case Studies';

  return [
    {
      topicId: 'pdf-topic-1',
      title: title1.startsWith('1') ? title1 : `1. ${title1}`,
      summary: paragraphs[0] ? paragraphs[0].slice(0, 140) + '...' : 'Core principles extracted from PDF.',
      keyConcepts: ['Foundational Definitions', 'Primary Architecture']
    },
    {
      topicId: 'pdf-topic-2',
      title: title2.startsWith('2') ? title2 : `2. ${title2}`,
      summary: paragraphs[1] ? paragraphs[1].slice(0, 140) + '...' : 'Analytical framework and mechanisms.',
      keyConcepts: ['Mechanisms', 'Formulas & Rules']
    },
    {
      topicId: 'pdf-topic-3',
      title: title3.startsWith('3') ? title3 : `3. ${title3}`,
      summary: paragraphs[2] ? paragraphs[2].slice(0, 140) + '...' : 'Practical implementations.',
      keyConcepts: ['Case Study', 'Summary']
    }
  ];
}

function generatePDFDynamicLesson(documentText, topicTitle, level, language) {
  const isHinglish = language === 'hinglish';
  const topicContext = extractRelevantPDFContext(documentText, topicTitle);

  const sentences = topicContext
    .split(/(?<=[.?!])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 20);

  const s1 = sentences[0] || "This topic introduces core principles from your study material.";
  const s2 = sentences[1] || "Analyzing the system structure reveals key dependencies and execution rules.";
  const s3 = sentences[2] || "Applying these concepts allows us to evaluate performance and solve practical problems.";
  const s4 = sentences[3] || "Understanding boundary conditions ensures robust implementation.";

  const words = topicContext.match(/\b[A-Za-z]{5,}\b/g) || ['System', 'Process', 'Analysis', 'Optimization'];
  const t1 = words[0] || 'Concept A';
  const t2 = words[1] || 'Process B';
  const t3 = words[2] || 'Output C';

  // Segment 1 Narration (Detailed, non-18s)
  const narration1 = isHinglish
    ? `Welcome to Learnova! Aaj hum detail mein padhenge: ${topicTitle}. Uploaded PDF ke according: ${s1} ${s2} Dekhiye, yeh concept hume batata hai ki ${t1} kis tarah ${t2} ko influence karta hai.`
    : `Welcome to Learnova! Today we are conducting a deep dive into ${topicTitle}. According to your uploaded PDF document: ${s1} ${s2} Notice how ${t1} directly governs the behavior of ${t2}.`;

  // Segment 2 Narration
  const narration2 = isHinglish
    ? `Ab hum iske core mathematical and structural mechanisms ko analyze karte hain. PDF text batata hai ki: ${s3} ${s4} Is equation aur flow diagram ko dekhiye.`
    : `Now let's examine the core structural and operational mechanisms. Your study material specifies: ${s3} ${s4} Let's break down this formulation step-by-step on the digital blackboard.`;

  // Segment 3 Narration
  const narration3 = isHinglish
    ? `Finally, is topic ka practical real-world application dekhte hain. Document ke according: ${s4} ${s1} Isse humara complete implementation cycle establish hota hai.`
    : `Finally, let's explore the practical application and case study for this topic. According to your document: ${s4} ${s1} This completes the end-to-end framework for ${topicTitle}.`;

  const dur1 = Math.max(30, Math.ceil(narration1.split(/\s+/).length / 2.3));
  const dur2 = Math.max(35, Math.ceil(narration2.split(/\s+/).length / 2.3));
  const dur3 = Math.max(28, Math.ceil(narration3.split(/\s+/).length / 2.3));

  return {
    title: topicTitle,
    subject: `PDF Study Material Analysis`,
    segments: [
      {
        segmentId: 'pdf-seg-1',
        topicId: 'pdf-topic-1',
        title: `1. Intuition & Definition of ${topicTitle}`,
        narrationText: narration1,
        durationSeconds: dur1,
        boardActions: [
          {
            type: 'WRITE_TITLE',
            triggerTimeMs: 400,
            content: { text: topicTitle }
          },
          {
            type: 'WRITE_TEXT',
            triggerTimeMs: 3000,
            content: {
              bullets: [
                `Primary Concept: ${t1}`,
                `PDF Excerpt: ${s1.slice(0, 70)}...`,
                `Governing Element: ${t2}`
              ]
            }
          },
          {
            type: 'SHOW_FORMULA',
            triggerTimeMs: 12000,
            content: {
              latex: `\\text{Model: } ${t1} \\rightarrow ${t2}`,
              label: 'PDF System Relation'
            }
          },
          {
            type: 'HIGHLIGHT',
            triggerTimeMs: 20000,
            content: {
              target: `Primary Concept: ${t1}`,
              note: `Foundational term extracted from PDF`
            }
          }
        ]
      },
      {
        segmentId: 'pdf-seg-2',
        topicId: 'pdf-topic-2',
        title: `2. Structural Mechanism & Flow`,
        narrationText: narration2,
        durationSeconds: dur2,
        boardActions: [
          {
            type: 'CLEAR_BOARD',
            triggerTimeMs: 200,
            content: {}
          },
          {
            type: 'WRITE_TITLE',
            triggerTimeMs: 500,
            content: { text: `Mechanism of ${t2}` }
          },
          {
            type: 'WRITE_TEXT',
            triggerTimeMs: 4000,
            content: {
              bullets: [
                `Rule 1: ${s3.slice(0, 65)}...`,
                `Rule 2: ${s4.slice(0, 65)}...`
              ]
            }
          },
          {
            type: 'DRAW_DIAGRAM',
            triggerTimeMs: 14000,
            content: {
              diagramType: 'FLOWCHART',
              nodes: [
                { id: 'n1', label: t1, x: 90, y: 140, color: '#38bdf8' },
                { id: 'n2', label: t2, x: 340, y: 140, color: '#a855f7' },
                { id: 'n3', label: t3, x: 600, y: 140, color: '#34d399' }
              ],
              arrows: [
                { from: 'n1', to: 'n2', label: 'evaluates' },
                { from: 'n2', to: 'n3', label: 'yields' }
              ]
            }
          },
          {
            type: 'SHOW_FORMULA',
            triggerTimeMs: 24000,
            content: {
              latex: `f(${t1}) = \\sum_{k=1}^{n} (${t2}_k \\cdot \\text{weight}_k)`,
              label: 'Derived Operational Equation'
            }
          }
        ]
      },
      {
        segmentId: 'pdf-seg-3',
        topicId: 'pdf-topic-3',
        title: `3. Case Study & Applications`,
        narrationText: narration3,
        durationSeconds: dur3,
        boardActions: [
          {
            type: 'CLEAR_BOARD',
            triggerTimeMs: 200,
            content: {}
          },
          {
            type: 'WRITE_TITLE',
            triggerTimeMs: 500,
            content: { text: `Applications & Case Study` }
          },
          {
            type: 'WRITE_TEXT',
            triggerTimeMs: 3500,
            content: {
              bullets: [
                `Practical Insight: ${s4.slice(0, 75)}...`,
                `System Synthesis: Connects ${t1} and ${t3}`
              ]
            }
          },
          {
            type: 'HIGHLIGHT',
            triggerTimeMs: 15000,
            content: {
              target: `Practical Insight: ${s4.slice(0, 75)}...`,
              note: `Key conclusion from uploaded document`
            }
          }
        ]
      }
    ]
  };
}

function generatePDFDynamicDoubtAnswer(question, currentTopic, currentNarration, documentSummary, doubtHistory, isSimplerRequest) {
  const q = question.toLowerCase();

  let answerText = "";
  let latexFormula = "\\text{Context Explanation}";

  if (isSimplerRequest) {
    answerText = `Let's break this down simply! Imagine ${currentTopic} like a simple real-world workflow: one component collects input, another processes it according to rules, and the final component outputs the result. That's all this concept is doing!`;
    latexFormula = "\\text{Simple Intuition: Input } \\rightarrow \\text{ Process } \\rightarrow \\text{ Result}";
  } else if (q.includes('why') || q.includes('how')) {
    answerText = `Great question regarding ${currentTopic}! In your study material, this works because ${currentNarration.slice(0, 100)}... This ensures consistent behavior and prevents errors.`;
    latexFormula = `\\text{Explanation for: } ${question.slice(0, 35)}...`;
  } else {
    answerText = `Regarding ${currentTopic}: ${currentNarration.slice(0, 120)}... This is a fundamental concept in your uploaded document.`;
    latexFormula = `\\text{Key Concept: } ${currentTopic}`;
  }

  return {
    answerText,
    boardAction: {
      type: 'SHOW_FORMULA',
      triggerTimeMs: 0,
      content: {
        latex: latexFormula,
        label: isSimplerRequest ? 'Simplified Intuition' : 'Doubt Visualizer'
      }
    }
  };
}

module.exports = {
  extractTopics,
  generateStructuredLesson,
  answerDoubt
};
