const { generateTopicLesson } = require('../services/lessonService');
const { getLessonById } = require('../models/Lesson');
const { estimateCost } = require('../services/creditService');
const store = require('../models/store');

const estimateLessonCostHandler = async (req, res) => {
  try {
    const { topicTitle, includeTTS = true, includeResearch = true } = req.body;
    const estimate = estimateCost('lesson_generation', { topicTitle, includeTTS, includeResearch });
    return res.json({ success: true, data: estimate });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const generateLessonHandler = async (req, res) => {
  try {
    const {
      documentId,
      topicId,
      level = 'college',
      language = 'en',
      gender = 'male',
      skipCreditDeduction = false
    } = req.body || {};
    const effectiveUserId = req.user?._id || req.body?.userId || 'user_admin';
    const isAdmin = req.user?.role === 'admin' || effectiveUserId === 'user_admin';
    const shouldSkipCredit = skipCreditDeduction || isAdmin;

    // Resolve documentId: fallback to active or first document in store
    let resolvedDocId = documentId;
    if (!resolvedDocId || resolvedDocId === 'undefined' || resolvedDocId === 'null') {
      const allDocs = store.getAllDocumentRecords();
      resolvedDocId = allDocs[0]?._id || allDocs[0]?.id;
    }

    if (!resolvedDocId) {
      return res.status(400).json({ success: false, error: 'No active study document found. Please upload material first.' });
    }

    // If topicId not specified, default to Topic 1 from analysis or knowledge map
    let resolvedTopicId = topicId;
    if (!resolvedTopicId || resolvedTopicId === 'undefined' || resolvedTopicId === 'null') {
      const an = store.getAnalysisByDocumentId(resolvedDocId);
      const kmap = store.getKnowledgeMapByDocumentId(resolvedDocId);
      resolvedTopicId = an?.units?.[0]?.topics?.[0]?.topicId ||
                        an?.units?.[0]?.topics?.[0]?.id ||
                        kmap?.units?.[0]?.topics?.[0]?.topicId ||
                        kmap?.units?.[0]?.topics?.[0]?.id ||
                        'topic-1';
    }

    console.log(`[Lesson Controller] Request to generate lesson: doc="${resolvedDocId}", topic="${resolvedTopicId}", level="${level}", lang="${language}", gender="${gender}", user="${effectiveUserId}", isAdmin=${isAdmin}`);

    const result = await generateTopicLesson({
      documentId: resolvedDocId,
      topicId: resolvedTopicId,
      level,
      language,
      gender,
      userId: effectiveUserId,
      skipCreditDeduction: shouldSkipCredit
    });

    return res.status(result.isCached ? 200 : 201).json({
      success: true,
      data: result.lesson,
      meta: {
        isCached: result.isCached,
        creditsUsed: result.creditsUsed
      }
    });
  } catch (error) {
    console.error('[Lesson Generation Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getLessonHandler = async (req, res) => {
  try {
    const lesson = await getLessonById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }
    return res.json({ success: true, data: lesson });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const { voiceService } = require('../services/ttsService');

const generateLessonAudioHandler = async (req, res) => {
  try {
    const lessonId = req.params.lessonId || req.params.id;
    const lesson = await getLessonById(lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }

    const { segmentIndex, provider, gender = 'male' } = req.body || {};
    const segmentsToSynthesize = (segmentIndex !== undefined && lesson.segments?.[segmentIndex])
      ? [lesson.segments[segmentIndex]]
      : (lesson.segments || []);

    const audioResults = [];
    for (const seg of segmentsToSynthesize) {
      if (seg.narrationText) {
        const audio = await voiceService.synthesizeSpeech({
          text: seg.narrationText,
          language: lesson.language || 'en',
          gender,
          segmentId: seg.segmentId,
          provider
        });
        seg.audioUrl = audio.audioUrl;
        seg.actualDurationSeconds = audio.durationSeconds;
        audioResults.push({
          segmentId: seg.segmentId,
          audioUrl: audio.audioUrl,
          durationSeconds: audio.durationSeconds,
          provider: audio.provider,
          gender
        });
      }
    }

    store.saveLessonRecord(lesson);

    return res.json({
      success: true,
      data: {
        lessonId,
        audioResults
      }
    });
  } catch (error) {
    console.error('[Lesson Audio Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getLessonSegmentAudioHandler = async (req, res) => {
  try {
    const lessonId = req.params.id;
    const segmentIndex = parseInt(req.params.index, 10);
    const voicePersona = (req.query.voice || req.query.gender || req.body?.voice || req.body?.gender || 'male').toLowerCase().trim();

    if (isNaN(segmentIndex) || segmentIndex < 0) {
      return res.status(400).json({ success: false, error: 'Invalid segment index' });
    }

    const lesson = await getLessonById(lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, error: 'Lesson not found' });
    }

    const segments = lesson.segments || [];
    if (!segments[segmentIndex]) {
      return res.status(404).json({ success: false, error: `Segment ${segmentIndex} not found in lesson` });
    }

    const targetSeg = segments[segmentIndex];
    const language = (lesson.language || 'en').toLowerCase().trim();
    // CacheKey format: ${lessonId}_seg_${segmentIndex}_${voicePersona}_${language}
    const cacheKey = `${lessonId}_seg_${segmentIndex}_${voicePersona}_${language}`;

    const audio = await voiceService.synthesizeSpeech({
      text: targetSeg.narrationText,
      language,
      gender: voicePersona,
      segmentId: cacheKey
    });

    targetSeg.audioUrl = audio.audioUrl;
    targetSeg.actualDurationSeconds = audio.durationSeconds;
    store.saveLessonRecord(lesson);

    // Asynchronously pre-buffer the next segment in the background
    const nextIndex = segmentIndex + 1;
    if (nextIndex < segments.length && segments[nextIndex]?.narrationText) {
      const nextSeg = segments[nextIndex];
      const nextCacheKey = `${lessonId}_seg_${nextIndex}_${voicePersona}_${language}`;
      setImmediate(async () => {
        try {
          await voiceService.synthesizeSpeech({
            text: nextSeg.narrationText,
            language,
            gender: voicePersona,
            segmentId: nextCacheKey
          });
          console.log(`[Background Audio Prefetch] Pre-buffered segment ${nextIndex} for ${voicePersona}`);
        } catch (e) {
          console.warn(`[Background Audio Prefetch Note] Next segment prefetch: ${e.message}`);
        }
      });
    }

    return res.json({
      success: true,
      data: {
        lessonId,
        segmentIndex,
        voice: voicePersona,
        gender: voicePersona,
        audioUrl: audio.audioUrl,
        durationSeconds: audio.durationSeconds,
        cached: Boolean(audio.cached),
        format: audio.format || 'audio/mpeg'
      }
    });
  } catch (error) {
    console.error('[Lesson Segment Audio Controller Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  estimateLessonCostHandler,
  generateLessonHandler,
  getLessonHandler,
  generateLessonAudioHandler,
  getLessonSegmentAudioHandler
};
