import React, { useState, useEffect, useRef } from 'react';
import { DigitalBlackboard } from '../blackboard/DigitalBlackboard';
import { TeacherPanel } from './TeacherPanel';
import { askContextDoubt, generateLessonAudio, getLessonSegmentAudio } from '../../services/api';
import { 
  GraduationCap, 
  Globe, 
  RefreshCw, 
  ArrowLeft, 
  HelpCircle, 
  Send, 
  Loader2, 
  Sparkles, 
  MessageSquare, 
  Volume2, 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack,
  CheckCircle2
} from 'lucide-react';

import { playSound, stopSound, pauseSound, resumeSound, seekSound } from '../../services/soundPlayer';

export const ClassroomPlayer = ({ lessonData, onBackToDashboard }) => {
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [doubtModalOpen, setDoubtModalOpen] = useState(false);
  
  // Voice Profile & Gender Switcher
  const [currentGender, setCurrentGender] = useState(lessonData?.gender || 'male');
  const [isSwitchingVoice, setIsSwitchingVoice] = useState(false);

  // Doubt & Conversation History State
  const [doubtQuestion, setDoubtQuestion] = useState('');
  const [isAnsweringDoubt, setIsAnsweringDoubt] = useState(false);
  const [doubtHistory, setDoubtHistory] = useState([]);
  
  // Dynamic board actions injected via doubts
  const [dynamicBoardActions, setDynamicBoardActions] = useState([]);

  const segments = lessonData?.segments || [];
  const currentSegment = segments[currentSegmentIndex] || {};
  
  // Accurate dynamic duration state tracking actual loaded HTML5 audio duration
  const [segmentAudioDurationSec, setSegmentAudioDurationSec] = useState(
    currentSegment.actualDurationSeconds || 210
  );

  const scrubberRef = useRef(null);
  const isDraggingScrubber = useRef(false);

  const totalSec = Math.max(1, segmentAudioDurationSec || currentSegment.actualDurationSeconds || 210);
  const currentSec = Math.floor(currentTimeMs / 1000);
  const progressPercent = Math.min(100, Math.max(0, (currentSec / totalSec) * 100));

  const langKey = (lessonData?.language || 'en').toLowerCase();
  const maleTeacherName = langKey.includes('te') || langKey.includes('telugu')
    ? 'Prof. Mohan'
    : langKey.includes('hi') || langKey.includes('hindi')
    ? 'Prof. Madhur'
    : 'Prof. Christopher';

  const femaleTeacherName = langKey.includes('te') || langKey.includes('telugu')
    ? 'Prof. Shruti'
    : langKey.includes('hi') || langKey.includes('hindi')
    ? 'Prof. Swara'
    : 'Prof. Ava';

  const formatTime = (sec) => {
    const safe = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Unmount safeguard: Guarantee immediate audio termination when exiting ClassroomPlayer
  useEffect(() => {
    return () => {
      setIsPlaying(false);
      stopSound();
    };
  }, []);

  // Update duration whenever segment index changes
  useEffect(() => {
    if (currentSegment.actualDurationSeconds) {
      setSegmentAudioDurationSec(currentSegment.actualDurationSeconds);
    }
  }, [currentSegmentIndex, currentSegment.actualDurationSeconds]);

  // On-demand audio loader: streams or fetches audio for active segment if deferred
  useEffect(() => {
    const lessonId = lessonData?._id || lessonData?.id;
    if (lessonId && !currentSegment?.audioUrl) {
      let isMounted = true;
      getLessonSegmentAudio(lessonId, currentSegmentIndex, currentGender)
        .then(res => {
          if (isMounted && res && res.audioUrl) {
            currentSegment.audioUrl = res.audioUrl;
            if (res.durationSeconds) {
              currentSegment.actualDurationSeconds = res.durationSeconds;
              setSegmentAudioDurationSec(res.durationSeconds);
            }
          }
        })
        .catch(() => {});
      return () => { isMounted = false; };
    }
  }, [currentSegmentIndex, currentGender, lessonData, currentSegment?.audioUrl]);

  // Segment Audio Pre-Buffering: Pre-load Segment N+1 in background for seamless transitions
  useEffect(() => {
    if (isPlaying && currentSegmentIndex < segments.length - 1) {
      const nextSegment = segments[currentSegmentIndex + 1];
      if (nextSegment && nextSegment.audioUrl) {
        try {
          const preloader = new Audio();
          preloader.preload = 'auto';
          preloader.src = nextSegment.audioUrl.startsWith('http') 
            ? nextSegment.audioUrl 
            : `${window.location.origin}${nextSegment.audioUrl}`;
          preloader.load();
        } catch (_) {}
      }
    }
  }, [isPlaying, currentSegmentIndex, segments]);

  // Audio Playback Listener
  useEffect(() => {
    if (isPlaying) {
      const speechDuration = (currentSegment.narrationText?.split(/\s+/).length || 350) / 2.2;
      const targetSec = currentSegment.actualDurationSeconds || speechDuration;

      playSound({
        audioUrl: currentSegment.audioUrl,
        text: currentSegment.narrationText,
        language: langKey.includes('te') ? 'te' : langKey.includes('hi') ? 'hi' : 'en',
        onStart: () => {},
        onProgress: ({ currentTime, duration, percent }) => {
          if (duration && !isNaN(duration) && duration > 0) {
            setSegmentAudioDurationSec(Math.round(duration));
          }
          if (currentTime !== undefined) {
            setCurrentTimeMs(currentTime * 1000);
          } else {
            const estimatedMs = (percent / 100) * (targetSec * 1000);
            setCurrentTimeMs(estimatedMs);
          }
        },
        onEnd: () => {
          if (currentSegmentIndex < (segments.length - 1)) {
            setCurrentSegmentIndex(prev => prev + 1);
            setCurrentTimeMs(0);
          } else {
            setIsPlaying(false);
            setCurrentTimeMs(totalSec * 1000);
          }
        },
        onError: () => {
          console.warn('[ClassroomPlayer] Audio fallback handled');
        }
      });
    } else {
      pauseSound();
    }

    return () => {
      stopSound();
    };
  }, [isPlaying, currentSegmentIndex, currentSegment.audioUrl, currentSegment.narrationText, currentGender]);

  // Dynamic Blackboard actions synchronized with currentTimeMs
  // Exact timestamp reconstruction: visibleActions contains all actions with triggerTimeMs <= currentTimeMs
  const activeSegmentActions = (currentSegment.boardActions || []).filter(
    action => (action.triggerTimeMs || 0) <= currentTimeMs
  );

  const activeActions = [...activeSegmentActions, ...dynamicBoardActions];

  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSegmentSelect = (index) => {
    setDynamicBoardActions([]);
    setCurrentSegmentIndex(index);
    setCurrentTimeMs(0);
    stopSound();
    setIsPlaying(true);
  };

  // Variable timeline seeking handler
  const handleSeek = (e) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newPercent = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
    const targetSec = (newPercent / 100) * totalSec;
    
    // Jump HTML5 audio and immediately reconstruct chalkboard actions
    seekSound(targetSec);
    setCurrentTimeMs(targetSec * 1000);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDraggingScrubber.current) {
        handleSeek(e);
      }
    };
    const handleMouseUp = () => {
      isDraggingScrubber.current = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [totalSec]);

  // Immediate Voice Profile Switcher (< 500ms architectural fix)
  const handleGenderChange = async (newGender) => {
    if (newGender === currentGender) return;
    setIsSwitchingVoice(true);
    const targetGender = newGender;
    setCurrentGender(targetGender);

    const savedSec = Math.floor(currentTimeMs / 1000);
    const wasPlaying = isPlaying;

    // 1. Instantly pause current playback
    if (wasPlaying) {
      pauseSound();
    }

    try {
      const lessonId = lessonData._id || lessonData.id;
      if (lessonId) {
        // 2. Fetch or stream target voice for ONLY the current active segment
        const res = await getLessonSegmentAudio(lessonId, currentSegmentIndex, targetGender);
        if (res && res.audioUrl) {
          currentSegment.audioUrl = res.audioUrl;
          if (res.durationSeconds) {
            currentSegment.actualDurationSeconds = res.durationSeconds;
            setSegmentAudioDurationSec(res.durationSeconds);
          }
        }
      }
      
      // 3. Immediately resume playback from the exact same timestamp
      if (wasPlaying) {
        playSound({
          audioUrl: currentSegment.audioUrl,
          text: currentSegment.narrationText,
          language: langKey.includes('te') ? 'te' : langKey.includes('hi') ? 'hi' : 'en',
          startTime: savedSec,
          onProgress: ({ currentTime, duration, percent }) => {
            if (duration && !isNaN(duration) && duration > 0) {
              setSegmentAudioDurationSec(Math.round(duration));
            }
            if (currentTime !== undefined) {
              setCurrentTimeMs(currentTime * 1000);
            }
          },
          onEnd: () => {
            if (currentSegmentIndex < (segments.length - 1)) {
              setCurrentSegmentIndex(prev => prev + 1);
              setCurrentTimeMs(0);
            } else {
              setIsPlaying(false);
            }
          }
        });
      }

      // 4. Pre-buffer the next segment in the background asynchronously (DO NOT block UI)
      if (lessonId && currentSegmentIndex + 1 < segments.length) {
        getLessonSegmentAudio(lessonId, currentSegmentIndex + 1, targetGender)
          .then(nextRes => {
            if (nextRes && nextRes.audioUrl && segments[currentSegmentIndex + 1]) {
              segments[currentSegmentIndex + 1].audioUrl = nextRes.audioUrl;
            }
          })
          .catch(() => {});
      }
    } catch (err) {
      console.warn('[ClassroomPlayer] Voice profile switch error:', err.message);
    } finally {
      setIsSwitchingVoice(false);
    }
  };

  // Clean Classroom Pause for Doubt Resolution
  const handlePauseAndAskDoubt = () => {
    setIsPlaying(false);
    pauseSound();
    setDoubtModalOpen(true);
  };

  const handleSubmitDoubt = async () => {
    if (!doubtQuestion.trim()) return;

    setIsAnsweringDoubt(true);
    const qText = doubtQuestion;
    setDoubtQuestion('');

    try {
      const priorNarrations = (lessonData.segments || [])
        .slice(0, currentSegmentIndex)
        .map(s => s.narrationText);

      const result = await askContextDoubt({
        documentId: lessonData.documentId,
        topicTitle: lessonData.title,
        currentSegmentTitle: currentSegment.title,
        currentNarration: currentSegment.narrationText,
        previousNarrations: priorNarrations,
        activeBoardState: activeActions,
        sourcePages: currentSegment.sourceReferences?.sourcePages || [1],
        question: qText,
        conversationHistory: doubtHistory,
        learningLevel: lessonData.learningLevel,
        language: langKey.includes('te') ? 'te' : langKey.includes('hi') ? 'hi' : 'en',
        gender: currentGender,
        sessionId: `session_${lessonData.documentId}_${lessonData.topicId}`
      });

      const newHistoryItem = {
        question: qText,
        answerText: result.answerText,
        boardAction: result.boardAction,
        audioUrl: result.audioUrl,
        timestamp: new Date().toISOString()
      };

      setDoubtHistory(prev => [...prev, newHistoryItem]);

      // Illustrative Blackboard Action on Doubt: Immediately render on the chalkboard!
      if (result.boardAction) {
        setDynamicBoardActions(prev => [...prev, result.boardAction]);
      }

      // Play Dr. Nova's spoken answer audio
      if (result.answerText) {
        playSound({
          audioUrl: result.audioUrl,
          text: result.answerText,
          language: langKey.includes('te') ? 'te' : langKey.includes('hi') ? 'hi' : 'en'
        });
      }
    } catch (err) {
      console.error('Doubt error:', err);
    } finally {
      setIsAnsweringDoubt(false);
    }
  };

  // Resume lesson exactly from paused position without resetting board or restarting
  const handleResumeLesson = () => {
    stopSound();
    setDoubtModalOpen(false);
    setIsPlaying(true);
  };

  const handleResetLesson = () => {
    setDynamicBoardActions([]);
    setDoubtHistory([]);
    setCurrentSegmentIndex(0);
    setCurrentTimeMs(0);
    setIsPlaying(false);
    stopSound();
  };

  const handleLeaveClassroom = () => {
    setIsPlaying(false);
    stopSound();
    onBackToDashboard();
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f7f5f0] flex flex-col relative pb-28 selection:bg-[#c5a880]/20">
      
      {/* Ambient warm lighting glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-gradient-to-b from-[#c5a880]/[0.04] via-transparent to-transparent pointer-events-none -z-10" />

      {/* Header Bar (Academic Architectural Header) */}
      <header className="border-b border-white/[0.06] bg-[#0c0d12]/80 backdrop-blur-xl sticky top-0 z-20 px-6 py-3.5 flex items-center justify-between">
        {/* Left: Back Button, Folio Wordmark, and Topic Breadcrumb */}
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleLeaveClassroom}
            className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[#9b988f] hover:text-[#f7f5f0] border border-white/[0.06] hover:border-white/[0.12] transition cursor-pointer"
            title="Return to Syllabus"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="w-8 h-8 rounded-xl bg-[#14161d] border border-white/[0.08] flex items-center justify-center font-serif text-[#c5a880] text-sm shadow-inner">
            L
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="font-serif text-base tracking-tight text-[#f7f5f0]">{lessonData.title}</span>
            <span className="text-[#68655d] font-mono">/</span>
            <span className="font-sans text-xs text-[#c5a880] tracking-wide font-medium truncate max-w-[220px] md:max-w-md">
              {currentSegmentIndex + 1}. {currentSegment.title || 'Introduction'}
            </span>
          </div>
        </div>

        {/* Right: Academic Mode & Language + Reset Button */}
        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center space-x-3 text-xs font-sans text-[#a8a49a] bg-white/[0.02] px-3.5 py-1.5 rounded-xl border border-white/[0.06]">
            <div className="flex items-center space-x-1.5 text-[#a8a49a]">
              <GraduationCap className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>{lessonData.learningLevel || 'College Mode'}</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-white/20"></div>
            <div className="flex items-center space-x-1.5 text-[#a8a49a]">
              <Globe className="w-3.5 h-3.5 text-[#4e9f78]" />
              <span className="capitalize">{lessonData.language || 'English'}</span>
            </div>
          </div>

          <button 
            onClick={handleResetLesson}
            className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[#9b988f] hover:text-[#f7f5f0] border border-white/[0.06] hover:border-white/[0.12] transition cursor-pointer"
            title="Restart Lesson from Beginning"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Classroom Stage */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Dominant Digital Blackboard */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-[580px]">
          <DigitalBlackboard 
            activeActions={activeActions}
            doubtActions={dynamicBoardActions}
            topicTitle={currentSegment.title || lessonData.title}
            mainTopicTitle={lessonData.title}
            currentSegment={currentSegment}
            learningLevel={lessonData.learningLevel}
            currentTimeMs={currentTimeMs}
            sourcePages={currentSegment.sourceReferences?.sourcePages || [1, 9]}
          />
        </div>

        {/* Right Column: NOVA AI Teacher Sanctuary Companion */}
        <div className="lg:col-span-4 flex flex-col justify-start">
          <TeacherPanel 
            lesson={lessonData}
            currentSegmentIndex={currentSegmentIndex}
            isPlaying={isPlaying}
            currentTimeMs={currentTimeMs}
            durationSeconds={totalSec}
            currentGender={currentGender}
            onGenderChange={handleGenderChange}
            isSwitchingVoice={isSwitchingVoice}
            onPlayToggle={handlePlayToggle}
            onSegmentSelect={handleSegmentSelect}
          />
        </div>
      </main>

      {/* FLOATING CONTROLS: Natural Restrained Glass Lesson Controller */}
      <aside aria-label="Audio Playback Bar" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-[95vw]">
        <div className="backdrop-blur-2xl bg-[#111319]/90 border border-white/[0.08] rounded-full px-5 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.7)] flex items-center space-x-3 md:space-x-4">
          
          {/* Previous Segment */}
          <button
            disabled={currentSegmentIndex === 0}
            onClick={() => handleSegmentSelect(Math.max(0, currentSegmentIndex - 1))}
            className="p-1.5 text-[#9b988f] hover:text-[#f7f5f0] disabled:opacity-20 disabled:cursor-not-allowed transition cursor-pointer"
            title="Previous Segment"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause Toggle Button */}
          <button
            onClick={handlePlayToggle}
            className="w-9 h-9 rounded-full bg-[#f7f5f0] text-[#090a0d] hover:bg-[#c5a880] hover:text-[#090a0d] active:scale-95 transition flex items-center justify-center cursor-pointer shadow-md"
            title={isPlaying ? 'Pause Lesson' : 'Play Lesson'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          {/* Next Segment */}
          <button
            disabled={currentSegmentIndex === segments.length - 1}
            onClick={() => handleSegmentSelect(Math.min(segments.length - 1, currentSegmentIndex + 1))}
            className="p-1.5 text-[#9b988f] hover:text-[#f7f5f0] disabled:opacity-20 disabled:cursor-not-allowed transition cursor-pointer"
            title="Next Segment"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Interactive Bronze Scrubber Bar */}
          <div className="flex items-center space-x-2.5">
            <span className="text-[11px] font-mono tabular-nums text-[#8d897f] min-w-[34px] text-right">
              {formatTime(currentSec)}
            </span>
            <div 
              ref={scrubberRef}
              onClick={handleSeek}
              onMouseDown={(e) => {
                isDraggingScrubber.current = true;
                handleSeek(e);
              }}
              className="w-28 sm:w-44 md:w-56 h-4 flex items-center cursor-pointer group relative select-none"
              title="Click or scrub along the lesson timeline"
            >
              <div className="w-full bg-[#1b1e27] h-1.5 rounded-full overflow-hidden relative group-hover:h-2 transition-all">
                {/* Subtle base groove */}
                <div className="absolute inset-0 bg-white/[0.04] rounded-full" />
                {/* Progress fill */}
                <div 
                  className="bg-[#c5a880] h-full rounded-full transition-all duration-75 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {/* Playback Head Pin */}
              <div 
                className="absolute w-3 h-3 bg-[#f7f5f0] rounded-full border border-[#c5a880] -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow"
                style={{ left: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#8d897f] min-w-[34px]">
              {formatTime(totalSec)}
            </span>
          </div>

          {/* Segment Indicator */}
          <span className="text-[11px] font-mono text-[#8d897f] px-2 py-0.5 bg-white/[0.03] rounded-md border border-white/[0.06] hidden md:inline-block">
            {currentSegmentIndex + 1}/{segments.length}
          </span>

          {/* Thin Divider */}
          <div className="w-px h-4 bg-white/10" />

          {/* Ask a Doubt Button */}
          <button
            onClick={handlePauseAndAskDoubt}
            className="flex items-center space-x-2 bg-white/[0.04] hover:bg-[#c5a880]/15 border border-white/[0.08] hover:border-[#c5a880]/40 text-[#c5a880] px-3.5 py-1.5 rounded-full text-xs font-sans transition cursor-pointer group"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#c5a880] group-hover:scale-105 transition-transform" />
            <span className="whitespace-nowrap font-medium">Ask Doubt</span>
          </button>

        </div>
      </aside>

      {/* REFINED DOUBT INTERRUPTION LAYER: Natural pause in teaching */}
      {doubtModalOpen && (
        <div className="fixed inset-0 bg-[#090a0d]/85 backdrop-blur-xl z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-[#12141b] border border-white/[0.08] rounded-3xl p-7 max-w-xl w-full space-y-4 shadow-[0_25px_60px_rgba(0,0,0,0.8)] relative my-8">
            
            {/* Header: Quiet Pause State */}
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
              <div className="flex items-center space-x-3">
                <div className="px-2.5 py-1 rounded-full bg-[#c5a880]/15 border border-[#c5a880]/30 text-[10px] font-mono uppercase tracking-widest text-[#c5a880]">
                  Paused
                </div>
                <div>
                  <h3 className="font-serif text-lg text-[#f7f5f0] tracking-tight">Ask Nova about this concept</h3>
                  <p className="text-[11px] font-sans text-[#8d897f]">Your lesson is held at this exact moment</p>
                </div>
              </div>
              <button 
                onClick={handleResumeLesson}
                className="text-[#8d897f] hover:text-[#f7f5f0] text-sm p-1.5 rounded-xl hover:bg-white/[0.04] transition cursor-pointer"
                title="Resume lesson"
              >
                ✕
              </button>
            </div>
            
            {/* Context Notice */}
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[#8d897f] font-mono text-[11px]">
                <span>Topic:</span>
                <span className="text-[#f7f5f0] font-medium truncate max-w-[220px]">{currentSegment.title}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#4e9f78] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4e9f78]"></span>
                <span>Grounding: Notes Page {currentSegment.sourceReferences?.sourcePages?.join(', ') || '1'}</span>
              </div>
            </div>

            {/* Conversation History */}
            {doubtHistory.length > 0 && (
              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                {doubtHistory.map((item, idx) => (
                  <div key={idx} className="space-y-2 border-b border-white/[0.06] pb-3">
                    <div className="flex items-center space-x-2 text-xs text-[#a8a49a]">
                      <MessageSquare className="w-3.5 h-3.5 text-[#c5a880] shrink-0" />
                      <span>You: "{item.question}"</span>
                    </div>
                    <div className="bg-[#171922] border border-white/[0.06] rounded-2xl p-3.5 text-xs text-[#dedad2] space-y-2">
                      <div className="flex items-center justify-between text-[#c5a880] font-serif text-sm">
                        <span>Nova's Explanation</span>
                        {item.audioUrl && (
                          <span className="text-[10px] font-mono text-[#4e9f78] flex items-center gap-1 font-sans">
                            <Volume2 className="w-3 h-3" /> Voice Active
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed font-sans text-xs text-[#c9c5bc]">"{item.answerText}"</p>
                      
                      {item.boardAction && (
                        <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center gap-1.5 text-[10px] font-mono text-[#c5a880] bg-[#c5a880]/10 px-2.5 py-1.5 rounded-xl border border-[#c5a880]/20">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4e9f78] shrink-0" />
                          <span>Nova illustrated this explanation onto the blackboard</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Input & Context Queries */}
            <div className="space-y-2.5">
              <textarea 
                rows={2}
                value={doubtQuestion}
                onChange={(e) => setDoubtQuestion(e.target.value)}
                placeholder="Ask what you need clarified about this step..."
                className="w-full bg-[#181a23] border border-white/[0.08] rounded-2xl p-3.5 text-sm text-[#f7f5f0] focus:outline-none focus:border-[#c5a880]/50 placeholder:text-[#6a665d] transition resize-none font-sans"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDoubtQuestion("Explain this more simply using a real-world analogy.")}
                  className="text-[11px] font-sans text-[#a8a49a] bg-white/[0.03] border border-white/[0.06] hover:border-[#c5a880]/40 hover:text-[#f7f5f0] px-3 py-1 rounded-xl transition cursor-pointer"
                >
                  "Explain with an analogy"
                </button>
                <button
                  type="button"
                  onClick={() => setDoubtQuestion("Can you give me a concrete worked example of this?")}
                  className="text-[11px] font-sans text-[#a8a49a] bg-white/[0.03] border border-white/[0.06] hover:border-[#c5a880]/40 hover:text-[#f7f5f0] px-3 py-1 rounded-xl transition cursor-pointer"
                >
                  "Give a worked example"
                </button>
                <button
                  type="button"
                  onClick={() => setDoubtQuestion("Why is this step necessary in practice?")}
                  className="text-[11px] font-sans text-[#a8a49a] bg-white/[0.03] border border-white/[0.06] hover:border-[#c5a880]/40 hover:text-[#f7f5f0] px-3 py-1 rounded-xl transition cursor-pointer"
                >
                  "Why is this necessary?"
                </button>
              </div>
            </div>

            {/* Actions: Ask & Continue */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
              <button 
                onClick={handleResumeLesson}
                className="px-5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#c9c5bc] hover:text-[#f7f5f0] border border-white/[0.06] text-xs font-sans transition cursor-pointer flex items-center gap-1.5"
              >
                <span>Continue Lesson</span>
                <span>→</span>
              </button>

              <button 
                disabled={isAnsweringDoubt || !doubtQuestion.trim()}
                onClick={handleSubmitDoubt}
                className="px-6 py-2.5 rounded-xl bg-[#c5a880] hover:bg-[#d6ba94] text-[#090a0d] font-sans font-semibold text-xs shadow-md flex items-center gap-2 cursor-pointer transition active:scale-95 disabled:opacity-40"
              >
                {isAnsweringDoubt ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#090a0d]" />
                    <span>Nova is explaining...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-[#090a0d]" />
                    <span>Ask Nova</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
