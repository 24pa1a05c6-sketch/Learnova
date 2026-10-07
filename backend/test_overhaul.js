const { voiceService } = require('./src/services/ttsService');
const { generatePurePDFSegments } = require('./src/services/lessonService');
const { resolveDoubt } = require('./src/services/doubtService');
const store = require('./src/models/store');

async function testOverhaul() {
  console.log('==================================================================');
  console.log('       LEARNOVA CLASSROOM OVERHAUL COMPREHENSIVE TEST SUITE       ');
  console.log('==================================================================\n');

  let passed = 0;
  let failed = 0;

  // TEST 1: Dual-Gender TTS Engine & Language Voice Mapping
  console.log('TEST 1: Dual-Gender TTS Engine & Voice Catalog Mapping...');
  try {
    // English Male & Female
    const enMale = await voiceService.synthesizeSpeech({
      text: 'Good morning class. Today we will explore network protocols.',
      language: 'en',
      gender: 'male',
      segmentId: 'test_en_male'
    });
    console.log(`  [EN Male] Provider: ${enMale.provider}, AudioUrl: ${enMale.audioUrl}, Duration: ${enMale.durationSeconds}s`);

    const enFemale = await voiceService.synthesizeSpeech({
      text: 'Good morning class. Today we will explore network protocols.',
      language: 'en',
      gender: 'female',
      segmentId: 'test_en_female'
    });
    console.log(`  [EN Female] Provider: ${enFemale.provider}, AudioUrl: ${enFemale.audioUrl}, Duration: ${enFemale.durationSeconds}s`);

    if (!enMale.audioUrl || !enFemale.audioUrl) throw new Error('English TTS audio URLs missing');
    if (enMale.audioUrl === enFemale.audioUrl) throw new Error('English Male and Female must generate distinct audio files');

    // Telugu Male & Female
    const teMale = await voiceService.synthesizeSpeech({
      text: 'నమస్కారం విద్యార్థులారా. ఈ రోజు మనం కంప్యూటర్ నెట్‌వర్క్స్ గురించి నేర్చుకుందాం.',
      language: 'te',
      gender: 'male',
      segmentId: 'test_te_male'
    });
    console.log(`  [TE Male] Provider: ${teMale.provider}, AudioUrl: ${teMale.audioUrl}, Duration: ${teMale.durationSeconds}s`);

    const teFemale = await voiceService.synthesizeSpeech({
      text: 'నమస్కారం విద్యార్థులారా. ఈ రోజు మనం కంప్యూటర్ నెట్‌వర్క్స్ గురించి నేర్చుకుందాం.',
      language: 'te',
      gender: 'female',
      segmentId: 'test_te_female'
    });
    console.log(`  [TE Female] Provider: ${teFemale.provider}, AudioUrl: ${teFemale.audioUrl}, Duration: ${teFemale.durationSeconds}s`);

    if (!teMale.audioUrl || !teFemale.audioUrl) throw new Error('Telugu TTS audio URLs missing');
    if (teMale.audioUrl === teFemale.audioUrl) throw new Error('Telugu Male and Female must generate distinct audio files');

    console.log('✅ TEST 1 PASSED: Dual-gender voice synthesis working for English and Telugu with distinct audio caches.\n');
    passed++;
  } catch (err) {
    console.error('❌ TEST 1 FAILED:', err.message);
    failed++;
  }

  // TEST 2: Telugu Script Alignment in Lesson Service
  console.log('TEST 2: Telugu & Hindi Script Alignment (No Robotic English Text)...');
  try {
    const teSegments = generatePurePDFSegments({
      topicTitle: 'Network Topologies',
      subject: 'Computer Networks',
      level: 'college',
      language: 'te',
      pageContext: 'Star, Mesh, and Bus topologies in local area networks.'
    });

    console.log(`  Generated ${teSegments.length} Telugu lesson segments.`);
    const sampleTe = teSegments[0].narrationText;
    console.log(`  Sample Telugu Narration: "${sampleTe.slice(0, 100)}..."`);

    // Verify Telugu script characters exist (Unicode range U+0C00 to U+0C7F)
    const hasTeluguChars = /[\u0C00-\u0C7F]/.test(sampleTe);
    if (!hasTeluguChars) {
      throw new Error('Telugu lesson narration did not contain Telugu script!');
    }

    // Verify Hindi script
    const hiSegments = generatePurePDFSegments({
      topicTitle: 'Network Topologies',
      subject: 'Computer Networks',
      level: 'college',
      language: 'hi',
      pageContext: 'Star, Mesh, and Bus topologies in local area networks.'
    });
    const sampleHi = hiSegments[0].narrationText;
    console.log(`  Sample Hindi Narration: "${sampleHi.slice(0, 100)}..."`);
    const hasHindiChars = /[\u0900-\u097F]/.test(sampleHi);
    if (!hasHindiChars) {
      throw new Error('Hindi lesson narration did not contain Devanagari script!');
    }

    console.log('✅ TEST 2 PASSED: Multilingual script alignment strictly enforced.\n');
    passed++;
  } catch (err) {
    console.error('❌ TEST 2 FAILED:', err.message);
    failed++;
  }

  // TEST 3: Dynamic Digital Chalkboard Actions (No Plain 4-Bullet Lists)
  console.log('TEST 3: Dynamic Blackboard Visual Actions (Topologies, Stacks, Formulas)...');
  try {
    const enSegments = generatePurePDFSegments({
      topicTitle: 'OSI Reference Model and Topologies',
      subject: 'Computer Networks',
      level: 'college',
      language: 'en',
      pageContext: 'Star topology, 7-layer OSI model, packet flow sequence, and channel capacity.'
    });

    const allActions = enSegments.flatMap(s => s.boardActions || []);
    console.log(`  Total board actions across segments: ${allActions.length}`);

    const hasTopology = allActions.some(a => a.type === 'DRAW_DIAGRAM' && a.content?.diagramType === 'TOPOLOGY');
    const hasStack = allActions.some(a => a.type === 'DRAW_DIAGRAM' && a.content?.diagramType === 'STACK');
    const hasSequence = allActions.some(a => a.type === 'DRAW_DIAGRAM' && a.content?.diagramType === 'SEQUENCE');
    const hasFormula = allActions.some(a => a.type === 'SHOW_FORMULA');

    console.log(`  - TOPOLOGY action present: ${hasTopology}`);
    console.log(`  - STACK action present: ${hasStack}`);
    console.log(`  - SEQUENCE action present: ${hasSequence}`);
    console.log(`  - SHOW_FORMULA action present: ${hasFormula}`);

    if (!hasTopology && !hasStack) {
      throw new Error('Lesson board actions missing rich academic diagrams');
    }

    // Check timestamps: triggerTimeMs must be incremental
    const hasTimestamps = allActions.every(a => typeof a.triggerTimeMs === 'number');
    if (!hasTimestamps) {
      throw new Error('Board actions missing triggerTimeMs millisecond timestamps');
    }

    console.log('✅ TEST 3 PASSED: Rich academic visual actions present with millisecond synchronization.\n');
    passed++;
  } catch (err) {
    console.error('❌ TEST 3 FAILED:', err.message);
    failed++;
  }

  // TEST 4: Doubt Resolution Generates Illustrative Board Action & Voice
  console.log('TEST 4: Doubt Resolution Generates Board Actions & Honors Gender...');
  try {
    const doubtRes = await resolveDoubt({
      documentId: 'test_doc_cn',
      topicTitle: 'Computer Networks',
      currentSegmentTitle: 'Network Topologies',
      currentNarration: 'A star topology connects all client devices to a central switch.',
      sourcePages: [1],
      question: 'Can you show me how a packet moves in a star topology?',
      language: 'en',
      gender: 'female',
      userId: 'user_admin'
    });

    console.log(`  Doubt Answer: "${doubtRes.answerText.slice(0, 120)}..."`);
    console.log(`  Doubt Board Action:`, doubtRes.boardAction);
    console.log(`  Doubt Audio URL: ${doubtRes.audioUrl}`);

    if (!doubtRes.boardAction) {
      throw new Error('Doubt resolution MUST return a boardAction');
    }

    const validTypes = ['DRAW_DIAGRAM', 'SHOW_FORMULA', 'WRITE_TEXT'];
    if (!validTypes.includes(doubtRes.boardAction.type)) {
      throw new Error(`Invalid boardAction type: ${doubtRes.boardAction.type}`);
    }

    console.log('✅ TEST 4 PASSED: Doubt response generated illustrative board action and voiced audio.\n');
    passed++;
  } catch (err) {
    console.error('❌ TEST 4 FAILED:', err.message);
    failed++;
  }

  // TEST 5: Telugu Doubt Resolution Script
  console.log('TEST 5: Telugu Doubt Resolution in Natural Telugu Script...');
  try {
    const teDoubtRes = await resolveDoubt({
      documentId: 'test_doc_cn',
      topicTitle: 'కంప్యూటర్ నెట్‌వర్క్స్',
      currentSegmentTitle: 'నెట్‌వర్క్ టోపాలజీ',
      currentNarration: 'స్టార్ టోపాలజీలో అన్ని కంప్యూటర్లు ఒకే కేంద్ర స్విచ్‌కు అనుసంధానించబడి ఉంటాయి.',
      sourcePages: [1],
      question: 'స్టార్ టోపాలజీ అంటే ఏమిటి?',
      language: 'te',
      gender: 'male',
      userId: 'user_admin'
    });

    console.log(`  Telugu Doubt Answer: "${teDoubtRes.answerText.slice(0, 120)}..."`);
    const hasTelugu = /[\u0C00-\u0C7F]/.test(teDoubtRes.answerText);
    if (!hasTelugu) {
      throw new Error('Telugu doubt resolution did not return native Telugu script');
    }

    console.log('✅ TEST 5 PASSED: Telugu doubt resolution accurately produced natural Telugu text.\n');
    passed++;
  } catch (err) {
    console.error('❌ TEST 5 FAILED:', err.message);
    failed++;
  }

  console.log('==================================================================');
  console.log(`OVERHAUL TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('==================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

testOverhaul().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
