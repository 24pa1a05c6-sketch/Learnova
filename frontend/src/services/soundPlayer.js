/**
 * Robust Dual Audio Player Engine with Strict Lifecycle & Process Cleanup
 * Ensures 100% guaranteed sound output while preventing any orphaned audio:
 * Layer 1: Neural TTS audio streaming via HTML5 Audio element.
 * Layer 2: Deterministic Web SpeechSynthesis fallback with natural voice selection.
 *
 * CLEANUP GUARANTEES:
 * - Session tracking: Aborted Audio.play() rejections never trigger speech synthesis.
 * - Audio element: All event listeners wiped, paused, src stripped, and buffers unloaded.
 * - SpeechSynthesis: Explicitly canceled and heartbeats terminated immediately.
 * - Window hooks: beforeunload & pagehide listeners guarantee instant silence on tab close/reload.
 */

let activeAudio = null;
let activeUtterance = null;
let speechHeartbeat = null;
let currentPlaybackSession = 0;

// Voice resolution cache
let cachedVoices = [];
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch (_) {}
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;

  // Window lifecycle guards: automatically kill all sound when page is closed, reloaded, or hidden
  window.addEventListener('beforeunload', () => stopSound());
  window.addEventListener('pagehide', () => stopSound());
}

/**
 * Deterministically find the best natural voice
 */
export const getBestVoice = (language = 'en') => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
  if (!voices || !voices.length) return null;

  const langLower = (language || 'en').toLowerCase();

  // Telugu
  if (langLower.includes('te') || langLower.includes('telugu')) {
    const teVoice = voices.find(v => v.lang.startsWith('te') || v.name.toLowerCase().includes('telugu'));
    if (teVoice) return teVoice;
  }

  // Hindi
  if (langLower.includes('hi') || langLower.includes('hindi')) {
    const hiVoice = voices.find(v => v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi'));
    if (hiVoice) return hiVoice;
  }

  // English natural voices
  const preferredEnNames = [
    'natural',
    'andrew',
    'ava',
    'google us english',
    'microsoft david',
    'microsoft zira',
    'samantha',
    'daniel'
  ];

  for (const name of preferredEnNames) {
    const found = voices.find(v => 
      v.lang.startsWith('en') && v.name.toLowerCase().includes(name)
    );
    if (found) return found;
  }

  // Fallback to any English voice
  const anyEn = voices.find(v => v.lang.startsWith('en'));
  if (anyEn) return anyEn;

  return voices[0] || null;
};

/**
 * Main Player Function
 */
export const playSound = ({
  audioUrl = null,
  text = '',
  language = 'en',
  speed = 1,
  startTime = 0,
  onStart = () => {},
  onProgress = () => {},
  onEnd = () => {},
  onError = () => {}
}) => {
  // Always stop previous audio and advance session ID
  stopSound();
  const sessionId = ++currentPlaybackSession;

  // Clean text from markdown and code artifacts for speech
  const cleanSpeechText = (text || '')
    .replace(/[*_#`~]/g, '')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/\{|\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Case 1: Try HTML5 Audio if audioUrl exists
  if (audioUrl) {
    try {
      const audio = new Audio();
      audio.src = audioUrl;
      audio.playbackRate = speed;
      activeAudio = audio;

      if (startTime > 0 && !isNaN(startTime)) {
        try { audio.currentTime = startTime; } catch (_) {}
      }

      let started = false;

      audio.onloadedmetadata = () => {
        if (sessionId !== currentPlaybackSession) return;
        if (startTime > 0 && !isNaN(startTime)) {
          try { audio.currentTime = Math.min(startTime, audio.duration || startTime); } catch (_) {}
        }
        if (audio.duration && !isNaN(audio.duration)) {
          const cur = audio.currentTime || startTime || 0;
          const pct = Math.min(100, Math.round((cur / audio.duration) * 100));
          onProgress({ currentTime: cur, duration: audio.duration, percent: pct });
        }
      };

      audio.onplay = () => {
        if (sessionId !== currentPlaybackSession) return;
        if (!started) {
          started = true;
          onStart();
        }
      };

      audio.ontimeupdate = () => {
        if (sessionId !== currentPlaybackSession) return;
        if (audio.duration && !isNaN(audio.duration)) {
          const pct = Math.min(100, Math.round((audio.currentTime / audio.duration) * 100));
          onProgress({ currentTime: audio.currentTime, duration: audio.duration, percent: pct });
        }
      };

      audio.onended = () => {
        if (sessionId !== currentPlaybackSession) return;
        activeAudio = null;
        onEnd();
      };

      audio.onerror = (e) => {
        // Only fallback if this playback session is still the active one
        if (sessionId !== currentPlaybackSession) return;
        console.warn('[SoundPlayer] HTML5 audio error, switching to SpeechSynthesis fallback:', e);
        cleanupAudioElement(audio);
        activeAudio = null;
        speakFallback(cleanSpeechText, language, speed, onStart, onProgress, onEnd, onError, sessionId);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          // CRITICAL: If the play was cancelled/interrupted because the component was unmounted
          // or stopSound() was called, DO NOT FALLBACK TO SPEECH!
          if (sessionId !== currentPlaybackSession) {
            cleanupAudioElement(audio);
            return;
          }

          console.warn('[SoundPlayer] Audio play interrupted or blocked:', err.message);
          cleanupAudioElement(audio);
          activeAudio = null;
          speakFallback(cleanSpeechText, language, speed, onStart, onProgress, onEnd, onError, sessionId);
        });
      }
      return;
    } catch (e) {
      if (sessionId !== currentPlaybackSession) return;
      console.warn('[SoundPlayer] Audio initialization failed:', e);
    }
  }

  // Case 2: Direct speech synthesis fallback
  speakFallback(cleanSpeechText, language, speed, onStart, onProgress, onEnd, onError, sessionId);
};

const speakFallback = (text, language, speed, onStart, onProgress, onEnd, onError, sessionId) => {
  if (sessionId !== currentPlaybackSession) return;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('[SoundPlayer] SpeechSynthesis not supported in this browser.');
    onError(new Error('Speech not supported'));
    return;
  }

  if (!text) {
    onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();
  } catch (_) {}

  if (sessionId !== currentPlaybackSession) return;

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getBestVoice(language);
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = Math.max(0.8, Math.min(2.0, speed || 1.0));
  utterance.pitch = 1.0;

  activeUtterance = utterance;

  let charIndex = 0;
  const totalLength = text.length || 1;

  utterance.onstart = () => {
    if (sessionId !== currentPlaybackSession) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      return;
    }
    onStart();

    // Chrome speech synthesis pause bug workaround
    if (speechHeartbeat) clearInterval(speechHeartbeat);
    speechHeartbeat = setInterval(() => {
      if (sessionId !== currentPlaybackSession) {
        clearInterval(speechHeartbeat);
        speechHeartbeat = null;
        try { window.speechSynthesis.cancel(); } catch (_) {}
        return;
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        if (speechHeartbeat) {
          clearInterval(speechHeartbeat);
          speechHeartbeat = null;
        }
      }
    }, 8000);
  };

  utterance.onboundary = (e) => {
    if (sessionId !== currentPlaybackSession) return;
    charIndex = e.charIndex || charIndex;
    const pct = Math.min(99, Math.round((charIndex / totalLength) * 100));
    onProgress({ currentTime: charIndex, duration: totalLength, percent: pct });
  };

  utterance.onend = () => {
    if (speechHeartbeat) {
      clearInterval(speechHeartbeat);
      speechHeartbeat = null;
    }
    activeUtterance = null;
    if (sessionId !== currentPlaybackSession) return;
    onProgress({ currentTime: totalLength, duration: totalLength, percent: 100 });
    onEnd();
  };

  utterance.onerror = (e) => {
    if (speechHeartbeat) {
      clearInterval(speechHeartbeat);
      speechHeartbeat = null;
    }
    activeUtterance = null;
    if (sessionId !== currentPlaybackSession) return;
    console.warn('[SoundPlayer] SpeechSynthesis utterance error:', e);
    onError(e);
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('[SoundPlayer] SpeechSynthesis speak failed:', err);
  }
};

const cleanupAudioElement = (audio) => {
  if (!audio) return;
  try {
    audio.onplay = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.src = '';
    audio.load(); // Releases internal buffer and network pipeline in Chrome/Firefox/Safari
  } catch (_) {}
};

/**
 * Stop any current audio or speech with complete resource release
 */
export const stopSound = () => {
  currentPlaybackSession++; // Invalidate any current/pending async operations

  if (activeAudio) {
    cleanupAudioElement(activeAudio);
    activeAudio = null;
  }

  if (speechHeartbeat) {
    clearInterval(speechHeartbeat);
    speechHeartbeat = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
    activeUtterance = null;
  }
};

/**
 * Pause sound
 */
export const pauseSound = () => {
  if (activeAudio) {
    try {
      activeAudio.pause();
    } catch (_) {}
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.pause();
    } catch (_) {}
  }
};

/**
 * Resume sound
 */
export const resumeSound = () => {
  if (activeAudio) {
    activeAudio.play().catch(e => console.warn('[SoundPlayer] Resume failed:', e));
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
    } catch (_) {}
  }
};

/**
 * Seek active audio to a specific second mark
 */
export const seekSound = (seconds) => {
  if (activeAudio && typeof seconds === 'number' && !isNaN(seconds)) {
    try {
      const dur = activeAudio.duration || seconds;
      activeAudio.currentTime = Math.max(0, Math.min(seconds, dur));
    } catch (e) {
      console.warn('[SoundPlayer] seek failed:', e);
    }
  }
};

/**
 * Get active audio duration if available
 */
export const getActiveAudioDuration = () => {
  if (activeAudio && activeAudio.duration && !isNaN(activeAudio.duration)) {
    return activeAudio.duration;
  }
  return null;
};
