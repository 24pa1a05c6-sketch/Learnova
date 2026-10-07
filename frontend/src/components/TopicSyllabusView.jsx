import React from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  BookOpen,
  FileText,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export const TopicSyllabusView = ({
  unitTitle = 'Unit I: Core Curriculum',
  topics = [],
  completedTopicIds = [],
  onSelectTopic,
  onLaunchClassroom,
  onAskDoubtAboutTopic
}) => {
  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Syllabus Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-[rgba(247,245,240,0.06)] pb-4">
        <div>
          <div className="text-[11px] font-mono tracking-widest uppercase text-[#c5a880]">
            Sequential Chapters
          </div>
          <h2 className="font-editorial-serif text-2xl sm:text-3xl text-[#f7f5f0] tracking-tight mt-0.5">
            {unitTitle}
          </h2>
          <p className="text-xs text-[#9e9a90] mt-1 font-light">
            {topics.length} Sequential Teaching Chapters extracted exclusively from your uploaded study material.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#d8cfbe] px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-[rgba(247,245,240,0.08)]">
            {completedTopicIds.length} / {topics.length} Chapters Mastered
          </span>
        </div>
      </div>

      {/* Topics List (Section 7 Philosophy) */}
      <div className="space-y-4">
        {topics.map((topic, index) => {
          const isCompleted = completedTopicIds.includes(topic.id || topic.topicId);
          const indexFormatted = index < 9 ? `0${index + 1}` : `${index + 1}`;

          return (
            <div
              key={topic.id || topic.topicId || index}
              className="group glass-sanctuary hover:border-[rgba(247,245,240,0.16)] rounded-3xl p-6 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              {/* Left Column: Folio Index, Title & Metadata */}
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-mono text-xs font-semibold shrink-0 transition-all ${
                    isCompleted
                      ? 'bg-[#4e9f78]/15 text-[#4e9f78] border border-[#4e9f78]/30'
                      : 'bg-[#c5a880]/10 text-[#c5a880] border border-[#c5a880]/20'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5 text-[#4e9f78]" /> : indexFormatted}
                </div>

                <div className="space-y-1 min-w-0">
                  <h3 className="font-editorial-serif text-lg sm:text-xl text-[#f7f5f0] group-hover:text-[#c5a880] transition-colors leading-snug">
                    {topic.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs font-mono text-[#9e9a90] flex-wrap">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#c5a880]" />
                      ~{topic.estimatedMinutes || 20} mins
                    </span>
                    <span>·</span>
                    <span className="capitalize text-[#d8cfbe]">
                      {topic.difficulty || 'Core Theory'}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-[#6e6b63]">
                      <FileText className="w-3.5 h-3.5 text-[#9e9a90]" />
                      Pages {topic.sourcePages?.join(', ') || '1'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Lecture & Knowledge Actions */}
              <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                <button
                  onClick={() => onSelectTopic(topic)}
                  className="btn-ghost-warm px-4 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  title="Inspect concepts, definitions, and formulas"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#c5a880]" />
                  <span>Inspect Notes</span>
                </button>

                <button
                  onClick={() => onLaunchClassroom(topic)}
                  className="btn-bronze px-5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md"
                  title="Launch Blackboard Classroom with Neural Teacher"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isCompleted ? 'Review Lecture' : 'Begin Lecture'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
