import React, { useState } from 'react';
import { 
  FileText, 
  ExternalLink, 
  ShieldCheck, 
  Volume2,
  CheckCircle2,
  User,
  Sparkles
} from 'lucide-react';

export const TeacherPanel = ({
  lesson,
  currentSegmentIndex,
  isPlaying,
  currentTimeMs,
  durationSeconds,
  currentGender = 'male',
  onGenderChange = () => {},
  isSwitchingVoice = false,
  onPlayToggle,
  onSegmentSelect
}) => {
  const [activeSideTab, setActiveSideTab] = useState('transcript'); // 'transcript' | 'sources'

  const currentSegment = lesson?.segments?.[currentSegmentIndex] || {};
  const segments = lesson?.segments || [];
  const externalSources = lesson?.externalSources || [];

  const sourcePages = currentSegment.sourceReferences?.sourcePages || [1];
  const langKey = (lesson?.language || 'en').toLowerCase();

  const maleName = langKey.includes('te') || langKey.includes('telugu')
    ? 'Prof. Mohan'
    : langKey.includes('hi') || langKey.includes('hindi')
    ? 'Prof. Madhur'
    : 'Prof. Christopher';

  const femaleName = langKey.includes('te') || langKey.includes('telugu')
    ? 'Prof. Shruti'
    : langKey.includes('hi') || langKey.includes('hindi')
    ? 'Prof. Swara'
    : 'Prof. Ava';

  const activeTeacherName = currentGender === 'female' ? femaleName : maleName;

  // Extract clean narration excerpt
  const spokenExcerpt = currentSegment.narrationText 
    ? `"${currentSegment.narrationText.slice(0, 180)}..."`
    : '"Let us examine the foundational principles on the chalkboard."';

  return (
    <div className="w-full flex flex-col space-y-4">
      
      {/* 1. Dedicated AI Teacher Card (Section 10) */}
      <div className="glass-sanctuary rounded-3xl p-6 space-y-5 border border-[rgba(247,245,240,0.08)]">
        
        {/* Header: Teacher Identity & Calm Status */}
        <div className="flex items-center justify-between border-b border-[rgba(247,245,240,0.06)] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#c5a880]/15 border border-[#c5a880]/30 flex items-center justify-center text-[#c5a880] shadow-sm">
              <span className="font-editorial-serif text-sm font-semibold">N</span>
            </div>
            <div>
              <h3 className="font-editorial-serif text-base text-[#f7f5f0] tracking-tight font-normal">
                NOVA
              </h3>
              <p className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider">
                Your AI Teacher · {activeTeacherName}
              </p>
            </div>
          </div>

          {/* Calm Status Indicator (Quiet, not loud neon) */}
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
              isPlaying ? 'bg-[#4e9f78] animate-soft-breathe' : 'bg-[#9e9a90]'
            }`} />
            <span className="text-[11px] font-mono text-[#d8cfbe]">
              {isPlaying ? 'Teaching' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Live Spoken Statement Highlight */}
        <div className="p-4 rounded-2xl bg-black/30 border border-[rgba(247,245,240,0.04)] space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#c5a880] block">
            Current Explanation
          </span>
          <p className="text-xs text-[#f3efe6] font-editorial-cormorant text-sm italic leading-relaxed">
            {spokenExcerpt}
          </p>
        </div>

        {/* Source Grounding Pill (Section 10) */}
        <div className="flex items-center justify-between text-xs font-mono text-[#9e9a90] pt-1">
          <span className="text-[10px] uppercase tracking-wider text-[#6e6b63]">Source Reference:</span>
          <span className="text-[#c5a880] text-[11px] truncate max-w-[200px]">
            {lesson?.documentTitle || 'Study Document.pdf'} · Page {sourcePages.join(', ')}
          </span>
        </div>

        {/* Quiet Voice Persona Switcher */}
        <div className="pt-2 border-t border-[rgba(247,245,240,0.06)] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#9e9a90]">Teacher Persona:</span>
          <div className="inline-flex rounded-full bg-black/40 p-0.5 border border-[rgba(247,245,240,0.08)]">
            <button
              onClick={() => onGenderChange('male')}
              disabled={isSwitchingVoice}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition cursor-pointer ${
                currentGender === 'male'
                  ? 'bg-[#c5a880] text-[#090a0d] font-semibold'
                  : 'text-[#9e9a90] hover:text-[#f7f5f0]'
              }`}
            >
              Male
            </button>
            <button
              onClick={() => onGenderChange('female')}
              disabled={isSwitchingVoice}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition cursor-pointer ${
                currentGender === 'female'
                  ? 'bg-[#c5a880] text-[#090a0d] font-semibold'
                  : 'text-[#9e9a90] hover:text-[#f7f5f0]'
              }`}
            >
              Female
            </button>
          </div>
        </div>

      </div>

      {/* 2. Live Lecture Transcript & Outline */}
      <div className="glass-sanctuary rounded-3xl p-6 space-y-4 border border-[rgba(247,245,240,0.08)]">
        
        {/* Tab Switcher: Transcript / Outline */}
        <div className="flex items-center justify-between border-b border-[rgba(247,245,240,0.06)] pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSideTab('transcript')}
              className={`text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                activeSideTab === 'transcript'
                  ? 'text-[#c5a880] font-semibold'
                  : 'text-[#6e6b63] hover:text-[#9e9a90]'
              }`}
            >
              Live Transcript
            </button>
            <span className="text-[#6e6b63] text-xs">/</span>
            <button
              onClick={() => setActiveSideTab('outline')}
              className={`text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                activeSideTab === 'outline'
                  ? 'text-[#c5a880] font-semibold'
                  : 'text-[#6e6b63] hover:text-[#9e9a90]'
              }`}
            >
              Lesson Modules ({segments.length})
            </button>
          </div>
        </div>

        {/* Content Body */}
        {activeSideTab === 'transcript' ? (
          <div className="max-h-64 overflow-y-auto space-y-3 pr-1 text-xs text-[#d8cfbe] font-light leading-relaxed">
            <p className="whitespace-pre-wrap">
              {currentSegment.narrationText || 'Classroom transcription streaming synchronized with chalkboard drawing.'}
            </p>
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {segments.map((seg, idx) => {
              const isCurrent = idx === currentSegmentIndex;
              return (
                <button
                  key={idx}
                  onClick={() => onSegmentSelect(idx)}
                  className={`w-full text-left p-3 rounded-2xl text-xs transition cursor-pointer flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-[#c5a880]/15 text-[#f7f5f0] border border-[#c5a880]/30'
                      : 'text-[#9e9a90] hover:bg-white/[0.03] hover:text-[#d8cfbe]'
                  }`}
                >
                  <span className="truncate">
                    0{idx + 1}. {seg.title}
                  </span>
                  <span className="text-[10px] font-mono text-[#6e6b63] shrink-0">
                    {Math.round((seg.actualDurationSeconds || 210) / 60)}m
                  </span>
                </button>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};
