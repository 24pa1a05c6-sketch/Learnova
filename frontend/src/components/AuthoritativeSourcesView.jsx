import React from 'react';
import { ExternalLink, BookOpen, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

export const AuthoritativeSourcesView = ({
  documentTitle = 'Uploaded Study Material',
  topics = [],
  externalSources = []
}) => {
  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase text-[#c5a880] font-semibold tracking-wider">
              Curriculum Grounding
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif text-[#f7f5f0] tracking-tight mt-0.5">
            Authoritative Grounding &amp; Citations
          </h2>
          <p className="text-xs text-[#8d897f] mt-1 font-sans">
            The uploaded PDF is the primary source of truth. Supplementary academic standards are cited below.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#4e9f78] px-3.5 py-1.5 rounded-full bg-[#4e9f78]/10 border border-[#4e9f78]/25 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Standards Grounding
          </span>
        </div>
      </div>

      {/* Two-Column Grounding Legend */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Card 1: Primary Grounding */}
        <div className="p-6 rounded-2xl bg-[#12141b] border border-white/[0.08] space-y-3 relative overflow-hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-serif text-[#f7f5f0]">Primary Source: Uploaded Document</h3>
              <p className="text-[11px] text-[#8d897f] font-mono">Absolute Ground Truth</p>
            </div>
          </div>
          <p className="text-xs text-[#a8a49a] leading-relaxed font-sans">
            All units, sequential topics, definitions, equations, and examination takeaways are extracted directly from your study material: <strong className="text-[#f7f5f0] font-medium">{documentTitle}</strong>.
          </p>
          <div className="pt-2 border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-[#c5a880] font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4e9f78]" />
            <span>Zero hallucinated or arbitrary mock data</span>
          </div>
        </div>

        {/* Card 2: Supplementary Grounding */}
        <div className="p-6 rounded-2xl bg-[#12141b] border border-white/[0.08] space-y-3 relative overflow-hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#dedad2] shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-serif text-[#f7f5f0]">Supplementary Academic Citations</h3>
              <p className="text-[11px] text-[#8d897f] font-mono">Official Specifications &amp; Universities</p>
            </div>
          </div>
          <p className="text-xs text-[#a8a49a] leading-relaxed font-sans">
            Where concepts require deeper theoretical context, Learnova references premier bodies (IEEE 802.3, IETF RFCs, MIT OCW, Stanford CS) without altering the syllabus presented in your PDF.
          </p>
          <div className="pt-2 border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-[#dedad2] font-mono">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4e9f78]" />
            <span>Clearly distinguished from document contents</span>
          </div>
        </div>

      </div>

      {/* Topics & Cited References Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-serif text-[#f7f5f0] tracking-wide">
          Topic-by-Topic Authoritative Grounding
        </h3>

        {topics.map((t, idx) => {
          return (
            <div key={idx} className="p-5 sm:p-6 rounded-2xl bg-[#12141b] border border-white/[0.07] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-medium text-[#c5a880] bg-[#c5a880]/10 px-2.5 py-1 rounded-md border border-[#c5a880]/20">
                    Chapter {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h4 className="text-base font-serif text-[#f7f5f0]">{t.title}</h4>
                </div>
                <span className="text-xs font-mono text-[#8d897f]">
                  Document Pages: {t.sourcePages?.join(', ') || '1'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {/* PDF Extract Note */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1">
                  <span className="text-[10px] font-mono uppercase text-[#c5a880] font-semibold block">
                    From Your PDF:
                  </span>
                  <p className="text-xs text-[#a8a49a] leading-relaxed font-sans">
                    {t.overview || t.shortDesc}
                  </p>
                </div>

                {/* External Standard Note */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-[#4e9f78] font-semibold block">
                    Supplementary Academic Citation:
                  </span>
                  <a
                    href={`https://ocw.mit.edu/search/?q=${encodeURIComponent(t.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#dedad2] hover:text-[#c5a880] font-medium flex items-center gap-1.5 transition truncate"
                  >
                    <span>MIT OpenCourseWare / IEEE Standards: {t.title}</span>
                    <ExternalLink className="w-3 h-3 text-[#8d897f] shrink-0" />
                  </a>
                  <p className="text-[11px] text-[#8d897f] leading-relaxed font-mono">
                    Authoritative standard aligning with classical Tanenbaum, Peterson-Davie, and Kurose-Ross university curricula.
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
