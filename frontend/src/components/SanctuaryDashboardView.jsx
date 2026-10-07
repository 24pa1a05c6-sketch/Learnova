import React from 'react';
import { 
  Play, 
  UploadCloud, 
  Clock, 
  BookOpen, 
  CheckCircle2, 
  ArrowRight, 
  FileText, 
  Sparkles, 
  Layers, 
  Sigma,
  HelpCircle,
  TrendingUp,
  Compass
} from 'lucide-react';

export const SanctuaryDashboardView = ({
  currentUser,
  currentDoc,
  allDocs = [],
  nodes = [],
  progress = {},
  onSelectDoc,
  onLaunchClassroom,
  onOpenUpload,
  onOpenSyllabus,
  onOpenDoubt
}) => {
  const studentName = currentUser?.name?.split(' ')[0] || 'Scholar';
  
  // Time-aware greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Active topic to continue
  const firstUnfinishedTopic = nodes.find(t => !progress?.completedTopics?.includes(t.topicId || t.id)) || nodes[0];
  const completedCount = progress?.completedTopics?.length || 0;
  const totalTopics = nodes.length || 6;
  const percentComplete = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  return (
    <div className="w-full space-y-12 animate-fade-in pb-16">
      
      {/* =========================================================================
          1. CINEMATIC FULL-VIEW HERO & TRANSLUCENT HUD (Reference 1 & Reference 2)
          ========================================================================= */}
      <section className="relative w-full rounded-3xl overflow-hidden border border-[rgba(247,245,240,0.08)] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] min-h-[520px] md:min-h-[580px] flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        
        {/* Background Photographic Layer with Natural Dawn Gradient */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-100"
          style={{ backgroundImage: `url('/images/study-sanctuary.jpg')` }}
        />

        {/* Cinematic Vignette & Ambient Darkness Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/60 to-transparent opacity-95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d]/90 via-[#090a0d]/50 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,168,128,0.15),transparent_60%)]" />

        {/* Top Floating Sanctuary Badge */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-xl border border-[rgba(247,245,240,0.1)] text-[#c5a880] text-xs font-mono tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c5a880] animate-soft-breathe" />
            <span>Private Learning Environment</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#9e9a90] bg-black/40 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-[rgba(247,245,240,0.08)]">
            <span>Library Access</span>
            <span className="text-[#c5a880]">·</span>
            <span>{allDocs.length} Study Curricula</span>
          </div>
        </div>

        {/* Core Hero Headline & Message (Section 5) */}
        <div className="relative z-10 max-w-3xl my-auto py-8 space-y-4">
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#c5a880] font-semibold">
            Learnova Digital Sanctuary
          </div>
          <h1 className="font-editorial-serif text-3xl sm:text-5xl lg:text-6xl text-[#f7f5f0] font-normal tracking-tight leading-[1.08]">
            YOUR MATERIAL.<br />
            <span className="italic text-[#c5a880]">YOUR TEACHER.</span><br />
            YOUR CLASSROOM.
          </h1>
          <p className="text-sm sm:text-base text-[#d8cfbe] max-w-xl font-light leading-relaxed pt-1">
            Turn your study notes, syllabi, and textbooks into an authentic teacher-led lecture experience that explains, illustrates on a live chalkboard, and answers your doubts live.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-4">
            {currentDoc && (
              <button
                onClick={() => onLaunchClassroom(nodes[0]?._id || nodes[0]?.id || nodes[0]?.topicId || 'topic-1')}
                className="btn-bronze px-6 py-3 rounded-full text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xl"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Enter Private Classroom</span>
              </button>
            )}

            <button
              onClick={onOpenUpload}
              className="btn-ghost-warm px-5 py-3 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer backdrop-blur-xl"
            >
              <UploadCloud className="w-4 h-4 text-[#c5a880]" />
              <span>Upload New Study Material</span>
            </button>

            {currentDoc && (
              <button
                onClick={onOpenSyllabus}
                className="text-xs font-medium text-[#c5a880] hover:text-[#f7f5f0] px-4 py-3 transition cursor-pointer flex items-center gap-1.5"
              >
                <span>Explore Full Syllabus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Ambient Anchor */}
        <div className="relative z-10 pt-4 border-t border-[rgba(247,245,240,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#9e9a90]">
          <span className="italic font-editorial-cormorant text-sm text-[#d8cfbe]">
            "Knowledge begins with stillness and deep focus."
          </span>
          <span className="font-mono text-[11px] text-[#6e6b63]">
            Syllabus Grounded · Verified Source Citations · No Mocks
          </span>
        </div>
      </section>


      {/* =========================================================================
          2. DASHBOARD FOCUS & CONTINUATION (Section 6 & Reference 1 Philosophy)
          ========================================================================= */}
      <section className="space-y-6">
        
        {/* Editorial Greeting Header */}
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 border-b border-[rgba(247,245,240,0.06)] pb-4">
          <div>
            <h2 className="font-editorial-serif text-2xl sm:text-3xl text-[#f7f5f0] tracking-tight">
              {greeting}, {studentName}.
            </h2>
            <p className="text-xs text-[#9e9a90] mt-1 font-light">
              Continue your structured academic progress for this term.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[#9e9a90]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#4e9f78]" />
              Active Session
            </span>
          </div>
        </div>

        {/* Active Study HUD Row */}
        {currentDoc ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Primary Ongoing Study Card (lg:col-span-8) */}
            <div className="lg:col-span-8 glass-environmental rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden group">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#c5a880] bg-[#c5a880]/10 px-3 py-1 rounded-full border border-[#c5a880]/20">
                    <span>{currentDoc.subject || 'Academic Curriculum'}</span>
                    <span>·</span>
                    <span>{currentDoc.unitTitle || 'Unit 01'}</span>
                  </div>
                  <h3 className="font-editorial-serif text-xl sm:text-2xl text-[#f7f5f0] font-normal tracking-tight">
                    {firstUnfinishedTopic?.title || currentDoc.title}
                  </h3>
                  <p className="text-xs text-[#9e9a90] max-w-xl font-light leading-relaxed">
                    {firstUnfinishedTopic?.shortDesc || currentDoc.summary || 'Exhaustive syllabus chapter with chalkboard derivation and neural lecture.'}
                  </p>
                </div>

                {/* Progress Metric Ring / Badge */}
                <div className="text-right shrink-0">
                  <div className="text-2xl sm:text-3xl font-editorial-serif text-[#f7f5f0]">
                    {percentComplete}%
                  </div>
                  <div className="text-[10px] font-mono text-[#4e9f78] uppercase tracking-wider">
                    {completedCount} / {totalTopics} Mastered
                  </div>
                </div>
              </div>

              {/* Progress Track */}
              <div className="space-y-2">
                <div className="w-full bg-[rgba(247,245,240,0.06)] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-[#c5a880] to-[#4e9f78] h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.max(5, percentComplete)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6e6b63]">
                  <span>Pacing: ~{firstUnfinishedTopic?.estimatedMinutes || 20} min lecture</span>
                  <span>Pages {firstUnfinishedTopic?.sourcePages?.join(', ') || '1-9'} of syllabus</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3 text-xs font-mono text-[#9e9a90]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#c5a880]" />
                    ~{firstUnfinishedTopic?.estimatedMinutes || 20} min
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#9e9a90]" />
                    Page-grounded
                  </span>
                </div>

                <button
                  onClick={() => onLaunchClassroom(firstUnfinishedTopic)}
                  className="btn-bronze px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>Continue Learning</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Today's Focus Overview (lg:col-span-4) - Inspired by Reference 1 */}
            <div className="lg:col-span-4 glass-sanctuary rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[rgba(247,245,240,0.06)] pb-3">
                  <span className="text-xs font-mono tracking-widest uppercase text-[#c5a880]">Today's Focus</span>
                  <span className="text-[11px] font-mono text-[#6e6b63]">Term Goals</span>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-black/20 border border-[rgba(247,245,240,0.04)]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#4e9f78]/10 border border-[#4e9f78]/20 flex items-center justify-center text-[#4e9f78]">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-[#f7f5f0]">25 min</div>
                        <div className="text-[10px] font-mono text-[#9e9a90]">Focused Learning</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#4e9f78]">Target Met</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-black/20 border border-[rgba(247,245,240,0.04)]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880]">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-[#f7f5f0]">{completedCount} Topics</div>
                        <div className="text-[10px] font-mono text-[#9e9a90]">Completed Today</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#9e9a90]">{totalTopics - completedCount} Left</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-black/20 border border-[rgba(247,245,240,0.04)]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#d8cfbe]">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-[#f7f5f0]">{progress?.doubtsAskedCount || 0} Doubts</div>
                        <div className="text-[10px] font-mono text-[#9e9a90]">Socratically Resolved</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#6e6b63]">Real-time</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenDoubt}
                className="w-full btn-ghost-warm py-2.5 rounded-full text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#c5a880]" />
                <span>Ask Nova a Course Question</span>
              </button>
            </div>

          </div>
        ) : (
          /* Empty Documents State (Quiet and Refined) */
          <div className="glass-sanctuary rounded-3xl p-12 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] mx-auto">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-editorial-serif text-xl text-[#f7f5f0]">Your Study Library is Empty</h3>
            <p className="text-xs text-[#9e9a90] font-light leading-relaxed">
              Upload a syllabus, lecture notes, or chapter PDF. Learnova will parse the exact text, extract formulas, and generate your interactive blackboard lecture.
            </p>
            <button
              onClick={onOpenUpload}
              className="btn-bronze px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Study Material</span>
            </button>
          </div>
        )}
      </section>


      {/* =========================================================================
          3. YOUR STUDY DOCUMENTS (Section 6 & Reference 2 Editorial Cards)
          ========================================================================= */}
      <section className="space-y-6 pt-4">
        <div className="flex items-baseline justify-between border-b border-[rgba(247,245,240,0.06)] pb-4">
          <div>
            <h3 className="font-editorial-serif text-xl sm:text-2xl text-[#f7f5f0] tracking-tight">
              Your Library &amp; Documents
            </h3>
            <p className="text-xs text-[#9e9a90] mt-0.5 font-light">
              Curricula grounded exclusively in your uploaded course materials.
            </p>
          </div>

          <button
            onClick={onOpenUpload}
            className="text-xs font-mono text-[#c5a880] hover:text-[#f7f5f0] transition cursor-pointer flex items-center gap-1.5"
          >
            <span>+ Add Document</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allDocs.map((doc, idx) => {
            const isCurrent = doc.id === currentDoc?.id;
            return (
              <div
                key={doc.id || idx}
                onClick={() => onSelectDoc(doc)}
                className={`group rounded-3xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-6 ${
                  isCurrent
                    ? 'glass-environmental border-[#c5a880]/30 bg-[#161922]'
                    : 'glass-sanctuary hover:border-[rgba(247,245,240,0.14)] hover:bg-[#151720]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#c5a880] uppercase tracking-wider">
                      Volume 0{idx + 1}
                    </span>
                    {isCurrent && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#c5a880]/15 text-[#c5a880] text-[10px] font-semibold border border-[#c5a880]/20">
                        Active Selection
                      </span>
                    )}
                  </div>

                  <h4 className="font-editorial-serif text-lg text-[#f7f5f0] group-hover:text-[#c5a880] transition-colors leading-snug">
                    {doc.title || doc.fileName}
                  </h4>

                  <p className="text-xs text-[#9e9a90] line-clamp-2 font-light leading-relaxed">
                    {doc.summary || 'Uploaded academic study document.'}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[rgba(247,245,240,0.06)]">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#6e6b63]">
                    <span>{doc.pagesProcessed} Pages</span>
                    <span>{doc.topicsCount || 6} Chapters</span>
                    <span>{doc.defsCount || 12} Definitions</span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-medium text-[#c5a880] group-hover:translate-x-0.5 transition-transform">
                    <span>Open Syllabus</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          4. RECENT LEARNING JOURNEY (Timeline presentation, not repetitive cards)
          ========================================================================= */}
      {nodes.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="border-b border-[rgba(247,245,240,0.06)] pb-4">
            <h3 className="font-editorial-serif text-xl sm:text-2xl text-[#f7f5f0] tracking-tight">
              Sequential Learning Path
            </h3>
            <p className="text-xs text-[#9e9a90] mt-0.5 font-light">
              Hierarchical concept dependency order derived from {currentDoc?.title || 'your syllabus'}.
            </p>
          </div>

          <div className="space-y-3">
            {nodes.slice(0, 5).map((topic, index) => {
              const isCompleted = progress?.completedTopics?.includes(topic.topicId || topic.id);
              const isNext = topic.topicId === firstUnfinishedTopic?.topicId || topic.id === firstUnfinishedTopic?.id;

              return (
                <div
                  key={topic.topicId || topic.id || index}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl transition-all gap-4 ${
                    isNext
                      ? 'glass-environmental border-[#c5a880]/30'
                      : 'glass-sanctuary hover:border-[rgba(247,245,240,0.1)]'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div 
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs shrink-0 ${
                        isCompleted 
                          ? 'bg-[#4e9f78]/15 text-[#4e9f78] border border-[#4e9f78]/30' 
                          : isNext
                          ? 'bg-[#c5a880]/15 text-[#c5a880] border border-[#c5a880]/30'
                          : 'bg-white/[0.03] text-[#6e6b63] border border-white/[0.06]'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4 text-[#4e9f78]" /> : `0${index + 1}`}
                    </div>

                    <div>
                      <div className="text-sm font-medium text-[#f7f5f0] flex items-center gap-2">
                        <span>{topic.title}</span>
                        {isNext && (
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#c5a880]/15 text-[#c5a880] border border-[#c5a880]/30">
                            Up Next
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-[#9e9a90] mt-0.5 flex items-center gap-2">
                        <span>~{topic.estimatedMinutes || 20} min</span>
                        <span>·</span>
                        <span>Pages {topic.sourcePages?.join(', ') || '1'}</span>
                        <span>·</span>
                        <span className="capitalize">{topic.difficulty || 'Core'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onLaunchClassroom(topic)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold self-end sm:self-center transition flex items-center gap-1.5 cursor-pointer ${
                      isNext
                        ? 'btn-bronze'
                        : 'btn-ghost-warm'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isCompleted ? 'Review Lesson' : 'Begin Lecture'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
};
