const { GoogleGenAI } = require('@google/genai');

/**
 * Dedicated Gemini Service
 * Manages all LLM interactions: Document analysis, Curriculum planning,
 * Concept extraction, Lesson generation, Narration, Context-aware Doubts, and Health Check.
 * 
 * STRICT RULES:
 * - API Key exists ONLY server-side (process.env.GEMINI_API_KEY).
 * - Never expose GEMINI_API_KEY to React/browser code.
 * - Full schema validation on structured JSON outputs.
 * - Meaningful server-side logging without leaking secrets.
 * - Never returns hardcoded demo lessons on failure.
 */
class GeminiService {
  constructor() {
    this.primaryModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  }

  isConfigured() {
    const apiKey = process.env.GEMINI_API_KEY;
    return Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'your_gemini_api_key_here');
  }

  getClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!this.isConfigured()) {
      throw new Error('Gemini API is not configured: GEMINI_API_KEY is missing or invalid in backend environment.');
    }
    return new GoogleGenAI({ apiKey });
  }

  /**
   * Health Check: Validates that the Gemini API is reachable and accepting requests
   */
  async checkHealth() {
    if (!this.isConfigured()) {
      return { status: 'unconfigured', message: 'GEMINI_API_KEY not set in backend/.env' };
    }

    try {
      const ai = this.getClient();
      const response = await ai.models.generateContent({
        model: this.primaryModel,
        contents: 'Respond with "PONG" only.',
        config: { maxOutputTokens: 100 }
      });
      const text = response.text ? response.text.trim() : '';
      if (text) {
        return { status: 'ok', model: this.primaryModel };
      }
      return { status: 'degraded', message: 'No text returned from Gemini' };
    } catch (err) {
      console.error('[GeminiService Health Error]:', err.message);
      return { status: 'error', error: err.message };
    }
  }

  /**
   * Deep PDF Curriculum Analysis
   * Extracts academic subject, unit, 4-8 sequential topics, subtopics, definitions, and formulas.
   */
  async analyzeDocumentCurriculum({ sampleText, level = 'college', language = 'en' }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Calling ${this.primaryModel} for deep curriculum analysis (${sampleText.length} chars)...`);

    const prompt = `You are Learnova's lead university professor and curriculum architect.
Analyze the following textbook or lecture note pages extracted directly from an uploaded student PDF:
"""
${sampleText.slice(0, 32000)}
"""

TARGET AUDIENCE: ${level} Level
TEACHING LANGUAGE: ${language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English'}

CRITICAL INSTRUCTIONS:
1. THE UPLOADED PDF IS THE ABSOLUTE AND ONLY SOURCE OF TRUTH.
2. DO NOT invent topics from other subjects. Extract ONLY topics that genuinely exist in this document text.
3. Identify the real academic subject, the unit/chapter, 4 to 8 sequential topics, subtopics for each topic, formal definitions with page numbers, and equations/invariants with page numbers.
4. Each topic must contain rich pedagogical details: overview, whatYouWillLearn, prerequisites, keyConcepts, applications, and commonMisconceptions.

Return ONLY a valid JSON object matching this schema:
{
  "subject": "e.g. Computer Networks / Operating Systems",
  "unitTitle": "e.g. Unit-1: Introduction to Computer Networks",
  "documentOverview": "Thorough 2-3 sentence academic overview of what this document covers.",
  "units": [
    {
      "unitNumber": 1,
      "title": "Unit Title from Document",
      "topics": [
        {
          "topicId": "topic-1",
          "title": "1. [Specific Topic Title from PDF]",
          "shortDesc": "Clear 1-sentence description.",
          "overview": "Detailed 2-paragraph overview explaining intuition, technical scope, and significance.",
          "whatYouWillLearn": ["Core learning outcome 1", "Core learning outcome 2", "Core learning outcome 3"],
          "teachingStrategy": "theory | process | algorithm | architecture | protocol",
          "estimatedMinutes": 20,
          "difficulty": "Foundational | Intermediate | Advanced",
          "sourcePages": [1, 2, 3],
          "prerequisites": ["Prerequisite concept"],
          "importantConcepts": ["Key concept 1", "Key concept 2"],
          "subtopics": [
            {
              "subtopicId": "sub-1-1",
              "title": "Subtopic Name from PDF",
              "sourcePages": [1],
              "keyConcepts": ["Term A", "Term B"]
            }
          ],
          "applications": ["Practical engineering application"],
          "commonMisconceptions": ["Common student confusion point"]
        }
      ]
    }
  ],
  "definitions": [
    { "term": "Term Name", "definition": "Academic definition found in PDF", "pageNumber": 1 }
  ],
  "formulas": [
    { "name": "Equation or Invariant Name", "latex": "LaTeX code", "variables": ["var1: description"], "pageNumber": 1 }
  ],
  "examples": [
    { "title": "Example Title from PDF", "description": "Description of worked example or case study", "pageNumber": 1 }
  ]
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'DocumentAnalysis');
    if (!parsed.units || !Array.isArray(parsed.units) || parsed.units.length === 0) {
      throw new Error('Gemini response missing valid "units" array');
    }
    return parsed;
  }

  /**
   * Concept Graph & Knowledge Map Generation
   */
  async generateConceptGraph({ subject, topics = [], definitions = [], sampleText = '' }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Calling ${this.primaryModel} for Concept Graph extraction on "${subject}"...`);

    const prompt = `You are a cognitive learning scientist at Learnova.
Extract a hierarchical concept dependency graph for the subject "${subject}" based strictly on these topics and definitions:
Topics: ${JSON.stringify(topics.map(t => ({ id: t.topicId, title: t.title })))}
Definitions: ${JSON.stringify(definitions.slice(0, 15).map(d => ({ term: d.term })))}

Document Context Excerpt:
"""
${sampleText.slice(0, 10000)}
"""

Return ONLY a valid JSON object matching this schema:
{
  "nodes": [
    { "id": "concept_1", "label": "Concept Name", "category": "core | prerequisite | advanced", "importance": 0.9 }
  ],
  "edges": [
    { "from": "concept_1", "to": "concept_2", "relationship": "prerequisite_of | relates_to | component_of" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'ConceptGraph');
    if (!parsed.nodes || !Array.isArray(parsed.nodes)) {
      throw new Error('Gemini response missing "nodes" in concept graph');
    }
    return parsed;
  }

  /**
   * Personalized Teaching Plan Generation
   */
  async generateTeachingPlan({ subject, unitTitle, topics = [], level = 'college', language = 'en' }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Calling ${this.primaryModel} for Teaching Plan on "${unitTitle}"...`);

    const prompt = `You are a Master Professor designing an optimal syllabus teaching plan.
Subject: ${subject}
Unit: ${unitTitle}
Target Level: ${level}
Language: ${language}
Topics to cover: ${JSON.stringify(topics.map(t => ({ id: t.topicId, title: t.title, strategy: t.teachingStrategy })))}

Generate an ordered, pedagogical teaching plan with clear milestones and study guidance.
Return JSON:
{
  "curriculumGoal": "Main academic objective of this unit.",
  "recommendedHours": 4.5,
  "milestones": [
    {
      "order": 1,
      "topicId": "topic-1",
      "milestoneTitle": "Title",
      "learningObjective": "What the student will master.",
      "suggestedPractice": "Practical exercise or thought experiment."
    }
  ],
  "examTips": ["Key examination insight 1", "Key examination insight 2"]
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'TeachingPlan');
    if (!parsed.milestones || !Array.isArray(parsed.milestones)) {
      throw new Error('Gemini response missing "milestones" in teaching plan');
    }
    return parsed;
  }

  /**
   * Pedagogical Topic Lesson Generation
   */
  async generateLessonContent({ topicTitle, subject, level = 'college', language = 'en', pageContext }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Calling ${this.primaryModel} for lesson generation on "${topicTitle}"...`);

    const langInstruction = language === 'te' 
      ? 'CRITICAL LANGUAGE RULE: The student selected Telugu. You MUST generate the spoken narrationText in natural, conversational academic Telugu using native Telugu script (e.g. "ఈ రోజు మనం..."). DO NOT generate English text for Telugu lessons!'
      : language === 'hi'
      ? 'CRITICAL LANGUAGE RULE: The student selected Hindi. You MUST generate the spoken narrationText in natural, conversational academic Hindi using Devanagari script. DO NOT generate English text for Hindi lessons!'
      : 'Generate natural, engaging, collegiate English lecture narration.';

    const prompt = `You are Learnova's Master University Professor delivering an exhaustive, rigorous 15 to 30 minute long-form academic lecture.
Topic: "${topicTitle}"
Subject: ${subject || 'Academic Curriculum'}
Academic Level: ${level} (University / Graduate Rigor)
Teaching Language: ${language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English'}
${langInstruction}

PDF SOURCE CONTEXT (ABSOLUTE GROUND TRUTH):
"""
${pageContext.slice(0, 20000)}
"""

PEDAGOGICAL TEACHING REQUIREMENTS:
1. LONG-FORM UNIVERSITY LECTURE ARCHITECTURE (8 to 10 Segments):
   Generate exactly 8 to 10 comprehensive pedagogical modules covering the topic in deep mechanical detail:
   - Module 1: Comprehensive Motivation, Historical Context & Problem Intuition (3-4 mins)
   - Module 2: Formal Architectural Taxonomy & Terminology (3 mins)
   - Module 3: Deep Component Breakdown & Physical Layer Mechanics (3-4 mins)
   - Module 4: Protocol Stack & Encapsulation Deep-Dive (4 mins)
   - Module 5: Governing Mathematical Models & Bandwidth/Latency Invariants (3-4 mins)
   - Module 6: Step-by-Step Practical Packet Trace / Concrete Case Walkthrough (4 mins)
   - Module 7: Real-World Industry Implementations (TCP/IP vs OSI in Linux/AWS) (3 mins)
   - Module 8: Edge Cases, Protocol Failures, Security Implications & Exam Traps (3 mins)

2. SUSTAINED PROFESSORIAL NARRATION SCRIPT (NO SUMMARIES, NO SHORT CUTS):
   - Each module's "narrationText" MUST be a sustained, professorial spoken script of 350 to 500 words (translating to ~3 to 4 minutes of spoken narration per segment).
   - Teach like a senior MIT/Stanford professor: explain the *why*, unpack intermediate steps, contrast competing design decisions, and bridge physical hardware to software abstractions.
   - Absolutely DO NOT generate "brief", "concise", or "summary" narrations. Every concept must be thoroughly unpacked with academic nuance and conversational clarity.
   - DO NOT include markdown asterisks (**bold**), stage directions, or audio tags inside narrationText.

3. MULTI-TIMESTAMP PROGRESSIVE BOARD ACTIONS:
   With 3- to 4-minute spoken segments, the blackboard MUST progressively reveal visual elements synchronized throughout the narration:
   - 00:00 (400-1000ms): Draw primary module title and structural canvas (WRITE_TITLE, WRITE_TEXT).
   - 00:45 (45000ms): Animate initial data flow, node connections, or architectural layout (DRAW_DIAGRAM).
   - 01:30 (90000ms): Reveal formal definitions, theorems, or governing mathematical formulas (SHOW_FORMULA).
   - 02:15 (135000ms): Highlight critical packet headers, framing rules, or code walk-throughs (SHOW_EXAMPLE, HIGHLIGHT).
   - 03:00 (180000ms): Illustrate comparative synthesis, protocol tradeoffs, or edge cases (SHOW_COMPARISON, WRITE_BULLET).

   Supported action types:
   - WRITE_TITLE: { text: string }
   - WRITE_TEXT: { bullets: string[] }
   - WRITE_BULLET: { text: string }
   - SHOW_FORMULA: { latex: string, label: string }
   - DRAW_DIAGRAM: { diagramType: 'TOPOLOGY' | 'STACK' | 'FLOWCHART', topologyType?: 'STAR' | 'BUS' | 'RING', centerLabel?: string, nodes?: Array<{ id: string, label: string, x?: number, y?: number }>, layers?: Array<{ num: number, name: string, proto: string, color: string }> }
   - SHOW_EXAMPLE: { title: string, code: string }
   - SHOW_COMPARISON: { title: string, leftTitle: string, rightTitle: string, points: Array<{ left: string, right: string }> }
   - HIGHLIGHT: { target: string, note: string }
   - CLEAR_SECTION: {}

Return valid JSON with key "segments":
{
  "segments": [
    {
      "title": "Module 1: Comprehensive Motivation & Historical Context",
      "strategy": "theory | process | algorithm | architecture | protocol",
      "narrationText": "Sustained spoken script of 350-500 words...",
      "boardActions": [
        { "type": "WRITE_TITLE", "triggerTimeMs": 500, "content": { "text": "Historical Motivation & Problem Intuition" } },
        { "type": "WRITE_TEXT", "triggerTimeMs": 15000, "content": { "bullets": ["Point A", "Point B"] } },
        { "type": "DRAW_DIAGRAM", "triggerTimeMs": 45000, "content": { "diagramType": "TOPOLOGY", "topologyType": "STAR", "centerLabel": "Central Hub", "nodes": [{ "id": "1", "label": "Client Host" }] } },
        { "type": "SHOW_FORMULA", "triggerTimeMs": 90000, "content": { "latex": "C = B \\log_2(1 + S/N)", "label": "Shannon Capacity" } },
        { "type": "SHOW_EXAMPLE", "triggerTimeMs": 135000, "content": { "title": "Real-World Packet Flow", "code": "GET / HTTP/1.1\\r\\nHost: example.com" } },
        { "type": "SHOW_COMPARISON", "triggerTimeMs": 180000, "content": { "title": "Design Trade-Offs", "leftTitle": "Point-to-Point", "rightTitle": "Broadcast Bus", "points": [{ "left": "Dedicated bandwidth", "right": "Shared medium with collisions" }] } }
      ]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'LessonContent');
    if (!parsed.segments || !Array.isArray(parsed.segments) || parsed.segments.length === 0) {
      throw new Error('Gemini response missing valid "segments" array');
    }
    return parsed.segments;
  }

  /**
   * Teacher Narration Generation Only
   */
  async generateTeacherNarration({ segmentTitle, blackboardPoints = [], topicTitle, subject, language = 'en' }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Calling ${this.primaryModel} for narration on "${segmentTitle}"...`);

    const prompt = `You are Dr. Nova, a passionate university lecturer.
Speak directly to a student about this classroom blackboard section:
Subject: ${subject}
Topic: ${topicTitle}
Section: ${segmentTitle}
Visual elements on board: ${JSON.stringify(blackboardPoints)}
Language: ${language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English'}

Provide an engaging, conversational spoken teacher narration (120-200 words) that guides the student's eyes across the blackboard elements.
Return JSON:
{
  "narrationText": "Spoken teacher lecture text..."
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'Narration');
    return parsed.narrationText;
  }

  /**
   * Context-Aware Doubt Resolution
   */
  async answerDoubt({
    documentSummary,
    currentTopic,
    currentSegmentTitle,
    currentNarration,
    activeBoardState = [],
    sourcePages = [],
    question,
    conversationHistory = [],
    language = 'en',
    learningLevel = 'college'
  }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Answering doubt for topic "${currentTopic}" at "${currentSegmentTitle}": "${question}" (lang: ${language})...`);

    const historyContext = (conversationHistory || [])
      .map(h => `Student: "${h.question}"\nTeacher: "${h.answerText}"`)
      .join('\n---\n');

    const langInstruction = (language === 'te' || language === 'Telugu')
      ? 'CRITICAL LANGUAGE RULE: The student requested Telugu. You MUST generate spoken answerText in natural, conversational academic Telugu using native Telugu script (e.g., "మీ సందేహం చాలా ఆసక్తికరంగా ఉంది..."). DO NOT generate English text for Telugu queries!'
      : (language === 'hi' || language === 'Hindi')
      ? 'CRITICAL LANGUAGE RULE: The student requested Hindi. You MUST generate spoken answerText in natural, conversational academic Hindi using Devanagari script. DO NOT generate English text for Hindi queries!'
      : 'Generate natural, encouraging collegiate professor speech in conversational English.';

    const prompt = `You are Dr. Nova, Learnova's collegiate AI university professor answering a student's doubt live during a lecture.
Teaching Language: ${language === 'te' ? 'Telugu' : language === 'hi' ? 'Hindi' : 'English'}
Learning Level: ${learningLevel}
${langInstruction}

CURRENT CLASSROOM STATE (GROUND TRUTH):
- Topic: ${currentTopic}
- Current Segment: ${currentSegmentTitle}
- Current Narration Spoken: "${currentNarration}"
- Source Material Pages: ${sourcePages.join(', ')}
- Document Context: "${documentSummary}"

PREVIOUS DOUBT CONVERSATION HISTORY:
${historyContext || 'None (First question in this session)'}

STUDENT QUESTION:
"${question}"

REQUIREMENTS:
1. Provide a direct, collegiate 2-4 sentence spoken answer specifically clarifying the student's question.
2. DO NOT include markdown asterisks (**bold**), quotes, or stage directions inside answerText. Keep it pure spoken conversational text.
3. Every doubt response MUST generate an illustrative blackboard action that visually clarifies the answer on the chalkboard:
   - Type A (Mathematical or Invariant): { "type": "SHOW_FORMULA", "triggerTimeMs": 0, "content": { "latex": "...", "label": "..." } }
   - Type B (Architectural or Network Visual): { "type": "DRAW_DIAGRAM", "triggerTimeMs": 0, "content": { "diagramType": "TOPOLOGY" | "STACK" | "FLOWCHART" | "SEQUENCE", ... } }
   - Type C (Step-by-step or Structured): { "type": "WRITE_TEXT", "triggerTimeMs": 0, "content": { "bullets": ["...", "..."] } }

Return ONLY JSON:
{
  "answerText": "Spoken teacher answer...",
  "boardAction": {
    "type": "DRAW_DIAGRAM",
    "triggerTimeMs": 0,
    "content": {
      "diagramType": "FLOWCHART",
      "nodes": [
        { "id": "d_1", "label": "Source", "x": 140, "y": 120, "color": "#06b6d4" },
        { "id": "d_2", "label": "Validation", "x": 380, "y": 120, "color": "#a855f7" },
        { "id": "d_3", "label": "Target", "x": 620, "y": 120, "color": "#10b981" }
      ],
      "arrows": [
        { "from": "d_1", "to": "d_2", "label": "query" },
        { "from": "d_2", "to": "d_3", "label": "verified delivery" }
      ]
    }
  }
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = this.parseAndValidateJSON(response.text, 'DoubtAnswer');
    if (!parsed.answerText) {
      throw new Error('Gemini response missing "answerText"');
    }
    // Strip any residual markdown asterisks or formatting from spoken text
    parsed.answerText = parsed.answerText.replace(/\*\*/g, '').replace(/\*/g, '').trim();
    return parsed;
  }

  /**
   * Supplementary Research Grounding
   */
  async researchGrounding({ topicTitle, subject, query }) {
    const ai = this.getClient();
    console.log(`[GeminiService] Grounding research for "${topicTitle}": "${query}"...`);

    const prompt = `As an academic research assistant, provide supplementary technical grounding for topic "${topicTitle}" in "${subject}".
Research focus: ${query}

Return JSON:
{
  "summary": "1-paragraph technical summary.",
  "academicReferences": [
    { "title": "Reference Name", "author": "Author or Institution", "year": "2024", "summary": "Core insight" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: this.primaryModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    return this.parseAndValidateJSON(response.text, 'ResearchGrounding');
  }

  /**
   * Validates and parses JSON from Gemini responses
   */
  parseAndValidateJSON(rawText, contextName = 'Schema') {
    if (!rawText) {
      throw new Error(`Empty response received from Gemini for ${contextName}`);
    }

    try {
      let clean = rawText.trim();
      if (clean.startsWith('```json')) {
        clean = clean.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (clean.startsWith('```')) {
        clean = clean.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      return JSON.parse(clean);
    } catch (err) {
      console.error(`[GeminiService JSON Parse Error] in ${contextName}:`, err.message);
      throw new Error(`Failed to parse structured JSON from Gemini for ${contextName}: ${err.message}`);
    }
  }
}

const geminiServiceInstance = new GeminiService();

module.exports = {
  GeminiService,
  geminiService: geminiServiceInstance
};
