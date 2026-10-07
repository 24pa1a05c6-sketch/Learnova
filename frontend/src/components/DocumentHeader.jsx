import React, { useState } from 'react';
import {
  FileText,
  ChevronDown,
  Play,
  HelpCircle,
  BookOpen,
  Trash2,
  Clock,
  Layers,
  Sigma,
  ArrowRight
} from 'lucide-react';

export const DocumentHeader = ({
  currentDoc,
  allDocs = [],
  onSelectDoc,
  activeTab,
  setActiveTab,
  onPlayAudio,
  onOpenDoubt,
  onDeleteDoc
}) => {
  const [docDropdownOpen, setDocDropdownOpen] = useState(false);

  if (!currentDoc) return null;

  return (
    <div className="w-full mb-8 space-y-6">
      
      {/* Editorial Folio Heading Block (Section 7) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[rgba(247,245,240,0.08)] pb-6">
        
        <div className="space-y-3 max-w-3xl">
          {/* Unit & Subject Breadcrumb Badge */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#c5a880] font-semibold bg-[#c5a880]/10 border border-[#c5a880]/20 px-3 py-1 rounded-full">
              {currentDoc.subject || 'Core Academic Curriculum'}
            </span>
            <span className="text-[#6e6b63] font-mono text-xs">/</span>
            <span className="text-[11px] font-mono tracking-widest uppercase text-[#9e9a90]">
              {currentDoc.unitTitle || 'Unit I · Foundations'}
            </span>
          </div>

          {/* Large Editorial Serif Document Title */}
          <div className="flex items-center gap-3 relative">
            <h1 className="font-editorial-serif text-3xl sm:text-4xl lg:text-5xl text-[#f7f5f0] font-normal tracking-tight leading-tight">
              {currentDoc.title || currentDoc.fileName}
            </h1>

            {/* Document Switcher Dropdown */}
            <div className="relative shrink-0">
              <button
                onClick={() => setDocDropdownOpen(!docDropdownOpen)}
                className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-[rgba(247,245,240,0.1)] text-[#9e9a90] hover:text-[#f7f5f0] transition cursor-pointer"
                title="Switch Study Material"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {docDropdownOpen && (
                <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-3xl glass-modal p-2 z-50 animate-fade-in shadow-2xl">
                  <div className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider px-3 py-2 border-b border-[rgba(247,245,240,0.06)]">
                    Your Study Documents ({allDocs.length})
                  </div>
                  <div className="max-h-80 overflow-y-auto space-y-1 py-1.5">
                    {allDocs.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          onSelectDoc(doc);
                          setDocDropdownOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-2xl text-xs transition flex items-start gap-3 cursor-pointer ${
                          doc.id === currentDoc?.id
                            ? 'bg-[#c5a880]/15 text-[#f7f5f0] border border-[#c5a880]/30'
                            : 'text-[#d8cfbe] hover:bg-white/[0.04]'
                        }`}
                      >
                        <FileText className="w-4 h-4 text-[#c5a880] mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium truncate">{doc.title}</p>
                          <p className="text-[10px] text-[#9e9a90] font-mono mt-0.5">
                            {doc.pagesProcessed} pages · {doc.topicsCount || 6} chapters
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Delete Document Button */}
            {onDeleteDoc && (
              <button
                onClick={onDeleteDoc}
                title="Delete this study document"
                className="p-2 rounded-xl bg-white/[0.02] hover:bg-rose-500/10 border border-transparent hover:border-rose-500/25 text-[#6e6b63] hover:text-rose-400 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Academic Overview Sentence */}
          <p className="text-xs sm:text-sm text-[#9e9a90] font-light max-w-2xl leading-relaxed">
            {currentDoc.summary || 'Exhaustive syllabus curriculum extracted strictly from uploaded document text.'}
          </p>

          {/* Quantitative Academic Metadata Pills */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono text-[#d8cfbe]">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-[rgba(247,245,240,0.06)]">
              <BookOpen className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>{currentDoc.topicsCount || 6} Topics</span>
            </span>

            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-[rgba(247,245,240,0.06)]">
              <Layers className="w-3.5 h-3.5 text-[#9e9a90]" />
              <span>{currentDoc.defsCount || 12} Definitions</span>
            </span>

            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-[rgba(247,245,240,0.06)]">
              <Sigma className="w-3.5 h-3.5 text-[#9e9a90]" />
              <span>{currentDoc.formulasCount || 6} Formulas</span>
            </span>

            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-[rgba(247,245,240,0.06)]">
              <FileText className="w-3.5 h-3.5 text-[#9e9a90]" />
              <span>{currentDoc.pagesProcessed} Pages</span>
            </span>
          </div>
        </div>

        {/* Primary Lecture Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onPlayAudio}
            className="btn-bronze px-6 py-3 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start Private Lecture</span>
          </button>

          <button
            onClick={onOpenDoubt}
            className="btn-ghost-warm px-5 py-3 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#c5a880]" />
            <span>Ask Nova a Doubt</span>
          </button>
        </div>

      </div>

    </div>
  );
};
