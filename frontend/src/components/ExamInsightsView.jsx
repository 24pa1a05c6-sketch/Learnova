import React, { useState } from 'react';
import {
  GraduationCap,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Award
} from 'lucide-react';

export const ExamInsightsView = ({
  insights = [],
  onAskDoubtAboutQuestion,
}) => {
  const [expandedId, setExpandedId] = useState(insights[0]?.id || '');

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? '' : id);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            University &amp; Competitive Exam Forecast
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            High-yield questions, proof architectures, and common exam examiner traps
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-300 px-3 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            {insights.length} Critical Exam Patterns
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {insights.map((item) => {
          const isExpanded = expandedId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-2xl glass-panel border transition-colors overflow-hidden ${
                isExpanded ? 'border-white/[0.18]' : 'border-white/[0.08] hover:border-white/[0.14]'
              }`}
            >
              <div
                onClick={() => toggleExpand(item.id)}
                className="p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 cursor-pointer select-none"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.1] text-amber-400 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-slate-400">
                        {item.topic}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-medium uppercase ${
                          item.frequency === 'Very High'
                            ? 'bg-rose-500/10 text-rose-300 border border-rose-500/25'
                            : 'bg-amber-500/10 text-amber-300 border border-amber-500/25'
                        }`}
                      >
                        {item.frequency} Frequency
                      </span>
                      <span className="text-[10px] font-mono text-slate-300 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08]">
                        {item.format}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-100 mt-1.5 leading-snug">
                      {item.question}
                    </h3>
                  </div>
                </div>

                <div className="p-1 text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-white/[0.06] bg-black/20 space-y-4">
                  {/* Model Solution */}
                  <div className="p-4 rounded-xl bg-[#090d16] border border-white/[0.07]">
                    <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Model Proof / Answer Framework
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                      {item.answerSummary}
                    </p>
                  </div>

                  {/* Common Pitfalls & Traps */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
                    <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      Frequent Examiner Deductions &amp; Traps
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {(item.commonPitfalls || []).map((pitfall, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">•</span>
                          <span>{pitfall}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Ask Tutor Action */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => onAskDoubtAboutQuestion(`Help me write a full university exam solution for: ${item.question}`)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Step-by-step viva rehearsal with AI (1 cr)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
