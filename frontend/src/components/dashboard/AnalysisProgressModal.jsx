import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  BookOpen,
  FileText,
  Bookmark,
  GraduationCap,
  Layers,
  ExternalLink,
  PlayCircle,
  Terminal,
  Clock
} from 'lucide-react';
import { KaTeXComponent } from '../blackboard/KaTeXComponent';

const ANALYSIS_STAGES = [
  'Reading pages & validating geometry',
  'Understanding document structure & headings',
  'Identifying units of study',
  'Identifying core sequential topics',
  'Extracting granular subtopics',
  'Extracting formal definitions & terminology',
  'Finding formulas, equations & invariants',
  'Detecting worked examples & case studies',
  'Understanding structural diagrams & flows',
  'Building concept relationships & dependencies',
  'Preparing personalized teaching plan'
];

export const AnalysisProgressModal = ({
  isOpen,
  onClose,
  analysisData,
  isAnalyzing,
  onLaunchTopicLesson
}) => {
  const [activeTab, setActiveTab] = useState('syllabus'); // 'syllabus' | 'definitions' | 'graph' | 'exam'
  const [simulatedStageIdx, setSimulatedStageIdx] = useState(0);
  const [generatingTopicId, setGeneratingTopicId] = useState(null);

  // Progressive analysis animation when isAnalyzing is true
  useEffect(() => {
    if (isAnalyzing) {
      setSimulatedStageIdx(0);
      const interval = setInterval(() => {
        setSimulatedStageIdx(prev => {
          if (prev < ANALYSIS_STAGES.length - 1) return prev + 1;
          return prev;
        });
      }, 700);
      return () => clearInterval(interval);
    } else {
      setSimulatedStageIdx(ANALYSIS_STAGES.length);
    }
  }, [isAnalyzing]);

  if (!isOpen) return null;

  const topics = analysisData?.units?.[0]?.topics || [];
  const definitions = analysisData?.definitions || [];
  const formulas = analysisData?.formulas || [];
  const conceptGraph = analysisData?.conceptGraph || { nodes: [], edges: [] };
  const examTopics = topics.filter(t => t.examImportance === 'high');

  const handleStartTopic = async (topic) => {
    setGeneratingTopicId(topic.topicId);
    try {
      await onLaunchTopicLesson(topic);
    } finally {
      setGeneratingTopicId(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6 overflow-y-auto transition-all">
      <div className="bg-zinc-900 border border-white/[0.08] rounded-3xl max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative my-auto overflow-hidden">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-zinc-800/80 border border-white/[0.08] text-cyan-300 text-xs font-mono px-3 py-1 rounded-full mb-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Deep Academic Curriculum Pipeline</span>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              {analysisData?.subject || 'Analyzing Study Material...'}
            </h3>
            <p className="text-xs text-zinc-400 font-mono flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-zinc-200">{analysisData?.filename || 'Document'}</span>
              <span>•</span>
              <span>{analysisData?.pageCount || 1} Pages Extracted</span>
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={isAnalyzing}
            className="text-zinc-500 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition cursor-pointer disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* 11-STAGE HIGH-PRECISION BUILD TERMINAL VIEW */}
        {isAnalyzing ? (
          <div className="space-y-6 py-4">
            <div className="space-y-2 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-white/[0.08] flex items-center justify-center mx-auto text-cyan-400 mb-3 shadow-inner">
                <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
              </div>
              <h4 className="text-base font-bold text-white tracking-tight">Compiler Engine Active</h4>
              <p className="text-xs text-zinc-400">
                Extracting syntactic AST, formal definitions, math invariants, and generating optimal teaching graph.
              </p>
            </div>

            {/* High-Precision Terminal Container */}
            <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-5 max-w-xl mx-auto shadow-2xl space-y-3 font-mono">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5 text-[11px] text-zinc-400">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-zinc-300">learnova-ast-pipeline</span>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                  BUILDING {simulatedStageIdx + 1}/11
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {ANALYSIS_STAGES.map((stage, idx) => {
                  const isDone = idx < simulatedStageIdx;
                  const isCurrent = idx === simulatedStageIdx;
                  const stageNum = (idx + 1).toString().padStart(2, '0');

                  return (
                    <div key={idx} className="flex items-center justify-between text-[11px] transition-colors py-0.5">
                      <div className="flex items-center space-x-2.5 truncate mr-3">
                        <span className="text-zinc-600 select-none">[{stageNum}/11]</span>
                        <span className={isDone ? 'text-zinc-300' : isCurrent ? 'text-cyan-300 font-semibold' : 'text-zinc-600'}>
                          {stage}
                        </span>
                      </div>
                      
                      <div className="shrink-0 font-mono text-[10px]">
                        {isDone ? (
                          <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> DONE
                          </span>
                        ) : isCurrent ? (
                          <span className="text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" /> RUN
                          </span>
                        ) : (
                          <span className="text-zinc-600">WAIT</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ANALYSIS COMPLETED: KNOWLEDGE SUITE & TOPIC SYLLABUS */
          <div className="space-y-6">
            
            {/* Overview Banner */}
            <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <p className="text-xs md:text-sm text-zinc-300 leading-relaxed max-w-2xl font-normal">
                {analysisData?.documentOverview || 'Hierarchical analysis complete. Below is your structured syllabus. Select a topic to launch its visual digital blackboard classroom.'}
              </p>
              <div className="flex items-center space-x-3 text-xs font-mono text-cyan-400 bg-zinc-900 px-3 py-2 rounded-xl border border-white/[0.08] shrink-0">
                <span>{topics.length} Topics Ready</span>
                <span>•</span>
                <span>{definitions.length} Defs</span>
                <span>•</span>
                <span>{formulas.length} Formulas</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center space-x-1.5 border-b border-white/[0.08] overflow-x-auto pb-1 text-xs font-mono">
              <button
                onClick={() => setActiveTab('syllabus')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'syllabus'
                    ? 'bg-zinc-800 text-white font-semibold border border-white/[0.12] shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Topic Syllabus ({topics.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('definitions')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'definitions'
                    ? 'bg-zinc-800 text-white font-semibold border border-white/[0.12] shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-emerald-400" />
                <span>Formulas & Definitions ({definitions.length + formulas.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('graph')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'graph'
                    ? 'bg-zinc-800 text-white font-semibold border border-white/[0.12] shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Concept Map</span>
              </button>

              <button
                onClick={() => setActiveTab('exam')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'exam'
                    ? 'bg-zinc-800 text-white font-semibold border border-white/[0.12] shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                <span>Exam Insights ({examTopics.length})</span>
              </button>
            </div>

            {/* TAB 1: TOPIC SYLLABUS */}
            {activeTab === 'syllabus' && (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                {topics.map((topic, idx) => {
                  const isLaunching = generatingTopicId === topic.topicId;
                  return (
                    <div
                      key={topic.topicId || idx}
                      className="bg-[#0c0d12] border border-white/[0.08] hover:border-white/[0.16] rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition group"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-white/[0.08] px-2 py-0.5 rounded-md uppercase">
                            {topic.teachingStrategy || 'theory'}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            ~{topic.estimatedMinutes || 6} min teaching
                          </span>
                          <span className="text-[11px] font-mono text-cyan-400/80">
                            Pages: {topic.sourcePages?.join(', ') || '1'}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {topic.title}
                        </h4>

                        <div className="text-xs text-zinc-400 flex flex-wrap gap-2 pt-1 font-mono">
                          {(topic.subtopics || []).slice(0, 3).map((sub, sIdx) => (
                            <span key={sIdx} className="bg-zinc-900 border border-white/[0.06] px-2 py-0.5 rounded text-[11px]">
                              • {sub.title}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
                        <button
                          disabled={isLaunching}
                          onClick={() => handleStartTopic(topic)}
                          className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {isLaunching ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-950" />
                              <span>Preparing...</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-4 h-4 text-zinc-950" />
                              <span>Start Lesson</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: DEFINITIONS & FORMULAS */}
            {activeTab === 'definitions' && (
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                {/* Formulas */}
                <div className="space-y-2">
                  <h5 className="text-xs font-mono text-cyan-400 uppercase tracking-wider">Governing Mathematical Invariants & Formulas</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {formulas.map((form, idx) => (
                      <div key={idx} className="bg-[#0c0d12] border border-white/[0.08] rounded-xl p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-zinc-200">{form.name}</span>
                          <span className="font-mono text-[10px] text-cyan-400 bg-zinc-800 px-2 py-0.5 rounded border border-white/[0.06]">
                            Page {form.pageNumber}
                          </span>
                        </div>
                        <div className="py-1 text-center text-zinc-100 chalk-formula-glow text-sm overflow-x-auto">
                          <KaTeXComponent math={form.latex} />
                        </div>
                        {form.variables && (
                          <div className="text-[11px] text-zinc-400 font-mono space-y-0.5 pt-1 border-t border-white/[0.06]">
                            {form.variables.map((v, vIdx) => (
                              <div key={vIdx}>{v}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Definitions */}
                <div className="space-y-2 pt-2">
                  <h5 className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Extracted Academic Terminology & Definitions</h5>
                  <div className="space-y-2">
                    {definitions.map((def, idx) => (
                      <div key={idx} className="bg-[#0c0d12] border border-white/[0.08] rounded-xl p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-cyan-300">{def.term}</span>
                          <span className="font-mono text-[10px] text-zinc-500">Source: Page {def.pageNumber}</span>
                        </div>
                        <p className="text-zinc-300 leading-relaxed font-normal">{def.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CONCEPT MAP */}
            {activeTab === 'graph' && (
              <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-4 max-h-[380px] overflow-y-auto space-y-4">
                <div className="text-xs font-mono text-zinc-400 flex items-center justify-between">
                  <span>Hierarchical Concept Dependencies & Structure</span>
                  <span>{conceptGraph.nodes.length} Nodes • {conceptGraph.edges.length} Relationships</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {conceptGraph.nodes.map(node => (
                    <div key={node.id} className="bg-zinc-900 border border-white/[0.08] rounded-xl p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{node.label}</span>
                        <span className="font-mono text-[10px] bg-zinc-800 text-cyan-300 px-2 py-0.5 rounded border border-white/[0.06]">
                          {node.category}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500">
                        Dependencies: {conceptGraph.edges.filter(e => e.to === node.id).map(e => e.from).join(', ') || 'Root'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: EXAM INSIGHTS */}
            {activeTab === 'exam' && (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                {examTopics.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-500 font-mono">No specific exam warnings detected for this unit.</div>
                ) : (
                  examTopics.map((topic, idx) => (
                    <div key={idx} className="bg-[#0c0d12] border border-amber-500/30 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-amber-400" />
                          <span>{topic.title}</span>
                        </h4>
                        <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          High Exam Probability
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed font-normal">{topic.examNotes}</p>
                      
                      {topic.confusingConcepts && topic.confusingConcepts.length > 0 && (
                        <div className="bg-zinc-900 border border-white/[0.06] rounded-xl p-2.5 text-[11px] text-amber-200/90 font-mono">
                          <span className="font-semibold text-amber-300 mr-2">Common Pitfall:</span>
                          <span>{topic.confusingConcepts.join(' • ')}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
