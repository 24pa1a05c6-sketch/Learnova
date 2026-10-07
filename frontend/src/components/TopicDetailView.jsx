import React from 'react';
import {
  ArrowLeft,
  Play,
  Clock,
  GraduationCap,
  FileText,
  BookOpen,
  Sparkles,
  HelpCircle,
  Layers,
  CheckCircle2,
  Cpu,
  Lightbulb,
  ExternalLink
} from 'lucide-react';
import { KaTeXComponent } from './blackboard/KaTeXComponent';

export const TopicDetailView = ({
  topic,
  unitTitle,
  allDefinitions = [],
  allFormulas = [],
  externalSources = [],
  onBack,
  onStartLesson,
  onAskDoubt
}) => {
  if (!topic) return null;

  // Filter definitions for this topic
  const topicDefs = allDefinitions.filter(d => 
    (topic.sourcePages || []).includes(d.pageNumber) ||
    topic.title.toLowerCase().includes(d.term.toLowerCase())
  );

  // Filter formulas for this topic
  const topicFormulas = allFormulas.filter(f => 
    (topic.sourcePages || []).includes(f.pageNumber)
  );

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-[rgba(247,245,240,0.06)] pb-4">
        <div className="flex items-center gap-3.5">
          <button
            onClick={onBack}
            className="p-2.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-[#9e9a90] hover:text-[#f7f5f0] border border-[rgba(247,245,240,0.08)] transition cursor-pointer"
            title="Back to Syllabus"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#c5a880]">
              <span>{unitTitle || 'Unit Curriculum'}</span>
              <span className="text-[#6e6b63]">·</span>
              <span>Pages {topic.sourcePages?.join(', ') || '1'}</span>
            </div>
            <h1 className="font-editorial-serif text-2xl sm:text-3xl lg:text-4xl text-[#f7f5f0] tracking-tight font-normal">
              {topic.title}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onAskDoubt(`Explain the core intuition of ${topic.title}`)}
            className="btn-ghost-warm px-4 py-2.5 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#c5a880]" />
            <span>Ask Nova a Doubt</span>
          </button>

          <button
            onClick={() => onStartLesson(topic)}
            className="btn-bronze px-6 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Begin Lecture</span>
          </button>
        </div>
      </div>

      {/* Metadata Overview Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-sanctuary flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider">Teaching Time</p>
            <p className="text-sm font-semibold text-[#f7f5f0]">~{topic.estimatedMinutes || 20} mins</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-sanctuary flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#d8cfbe]">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider">Rigour</p>
            <p className="text-sm font-semibold text-[#f7f5f0] capitalize">{topic.difficulty || 'Core Theory'}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-sanctuary flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-[#4e9f78]/10 border border-[#4e9f78]/20 flex items-center justify-center text-[#4e9f78]">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider">Subsections</p>
            <p className="text-sm font-semibold text-[#f7f5f0]">{topic.subtopics?.length || 3} Segments</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-sanctuary flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#c5a880]">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider">Source Grounding</p>
            <p className="text-sm font-semibold text-[#f7f5f0]">Pages {topic.sourcePages?.join(', ') || '1'}</p>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Main Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Overview */}
          <div className="p-6 sm:p-7 rounded-3xl glass-sanctuary space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880] tracking-widest uppercase font-semibold">
              <BookOpen className="w-4 h-4 text-[#c5a880]" />
              <span>Chapter Overview</span>
            </div>
            <p className="text-sm text-[#d8cfbe] leading-relaxed font-light">
              {topic.overview || topic.shortDesc}
            </p>
          </div>

          {/* Section: Learning Milestones */}
          <div className="p-6 sm:p-7 rounded-3xl glass-sanctuary space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#4e9f78] tracking-widest uppercase font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#4e9f78]" />
              <span>Pedagogical Milestones</span>
            </div>
            <div className="space-y-2.5">
              {(topic.whatYouWillLearn || [
                `Master the foundational architectural model and principles`,
                `Analyze the step-by-step structural mechanisms and state transitions`,
                `Understand practical implementation and boundary conditions`
              ]).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-[#d8cfbe] font-light">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4e9f78] mt-1.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Subtopics Breakdown */}
          <div className="p-6 sm:p-7 rounded-3xl glass-sanctuary space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880] tracking-widest uppercase font-semibold">
              <Layers className="w-4 h-4 text-[#c5a880]" />
              <span>Subtopics &amp; Conceptual Modules</span>
            </div>
            <div className="space-y-3">
              {(topic.subtopics || []).map((sub, idx) => (
                <div key={sub.subtopicId || idx} className="p-4 rounded-2xl bg-black/20 border border-[rgba(247,245,240,0.04)] flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-semibold text-[#f7f5f0]">
                      {idx + 1}. {sub.title}
                    </h4>
                    {sub.keyConcepts && sub.keyConcepts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {sub.keyConcepts.map((kc, kIdx) => (
                          <span key={kIdx} className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.04] text-[#9e9a90] border border-[rgba(247,245,240,0.06)]">
                            {kc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-[#6e6b63] shrink-0">
                    Page {sub.sourcePages?.[0] || topic.sourcePages?.[0] || 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Governing Formulas */}
          {topicFormulas.length > 0 && (
            <div className="p-6 sm:p-7 rounded-3xl glass-sanctuary space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880] tracking-widest uppercase font-semibold">
                <Cpu className="w-4 h-4 text-[#c5a880]" />
                <span>Governing Mathematical Invariants</span>
              </div>
              <div className="space-y-3.5">
                {topicFormulas.map((f, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-black/30 border border-[rgba(247,245,240,0.06)] space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-[#f7f5f0]">
                      <span>{f.name}</span>
                      <span className="text-[10px] font-mono text-[#9e9a90]">Page {f.pageNumber}</span>
                    </div>
                    <div className="py-2.5 px-3 rounded-xl bg-black/40 overflow-x-auto text-[#f3efe6]">
                      <KaTeXComponent math={f.latex} block={true} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Col: Definitions & Examination Importance */}
        <div className="space-y-6">
          
          {/* Key Definitions */}
          <div className="p-6 rounded-3xl glass-sanctuary space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-[#c5a880] tracking-widest uppercase font-semibold">
              <span>Core Definitions ({topicDefs.length})</span>
            </div>
            <div className="space-y-3">
              {topicDefs.map((d, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-black/20 border border-[rgba(247,245,240,0.04)] space-y-1">
                  <p className="text-xs font-semibold text-[#f7f5f0]">{d.term}</p>
                  <p className="text-[11px] text-[#9e9a90] font-light leading-relaxed">{d.definition}</p>
                </div>
              ))}
              {topicDefs.length === 0 && (
                <p className="text-xs text-[#6e6b63] font-light italic">
                  Definitions dynamically illuminated during chalkboard lecture.
                </p>
              )}
            </div>
          </div>

          {/* Examination Focus */}
          <div className="p-6 rounded-3xl glass-sanctuary space-y-3">
            <div className="text-xs font-mono text-[#c5a880] tracking-widest uppercase font-semibold">
              Examination Focus
            </div>
            <p className="text-xs text-[#d8cfbe] leading-relaxed font-light">
              {topic.examNotes || 'Master theoretical invariant definitions, standard protocol layers, and worked comparative analysis.'}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
