import React, { useState } from 'react';
import { MathFormula } from './MathFormula';
import {
  Sigma,
  Copy,
  Check,
  Search,
  HelpCircle,
  Cpu,
  FileText,
  BookOpen
} from 'lucide-react';

export const FormulasDefinitionsView = ({
  formulas = [],
  definitions = [],
  onAskDoubtAboutTopic,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const filteredDefs = definitions.filter(
    (def) =>
      (def.term || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (def.definition || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-fade-in">
      
      {/* SECTION 1: Governing Formulas & Invariants */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880]">
              <Sigma className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight">
                Governing Equations &amp; Invariants
              </h2>
              <p className="text-xs text-[#8d897f]">
                Extracted directly from the source pages of your study document
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#c5a880] bg-white/[0.03] px-3.5 py-1 rounded-full border border-white/[0.06]">
            {formulas.length} Formulas
          </span>
        </div>

        {formulas.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#12141b] border border-white/[0.06] text-center text-[#8d897f] text-xs font-sans">
            No mathematical formulas were found in this document. Architectural models and structural invariants are detailed below.
          </div>
        ) : (
          <div className="space-y-4">
            {formulas.map((form, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#12141b] p-6 sm:p-7 border border-white/[0.07] hover:border-white/[0.12] transition relative group"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="text-base sm:text-lg font-serif text-[#f7f5f0] flex items-center gap-2">
                    <span className="text-xs font-mono text-[#c5a880]">{String(idx + 1).padStart(2, '0')}.</span>
                    <span>{form.name || form.title || `Formula ${idx + 1}`}</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    {form.pageNumber && (
                      <span className="text-[11px] font-mono text-[#8d897f] bg-white/[0.03] px-2.5 py-1 rounded-md border border-white/[0.06]">
                        Page {form.pageNumber}
                      </span>
                    )}
                    <button
                      onClick={() => handleCopy(`f-${idx}`, form.latex)}
                      className="p-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-[#8d897f] hover:text-[#f7f5f0] transition cursor-pointer"
                      title="Copy LaTeX formula"
                    >
                      {copiedId === `f-${idx}` ? <Check className="w-3.5 h-3.5 text-[#4e9f78]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* KaTeX Box */}
                <div className="p-6 rounded-2xl bg-[#090a0d] border border-white/[0.06] my-3 flex flex-col items-center justify-center text-center overflow-x-auto shadow-inner">
                  <MathFormula
                    latex={form.latex}
                    className="text-xl sm:text-2xl text-[#f7f5f0] font-serif py-2"
                  />
                </div>

                {/* Variables breakdown */}
                {form.variables && form.variables.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-1.5 text-xs font-mono">
                    {form.variables.map((v, vIdx) => (
                      <div key={vIdx} className="flex items-start gap-2.5 text-[#a8a49a]">
                        <span className="text-[#c5a880]">•</span>
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Academic Definitions */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight">
                Academic Definitions &amp; Terminology
              </h2>
              <p className="text-xs text-[#8d897f]">
                Essential vocabulary and formal statements grounded in the uploaded material
              </p>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8d897f] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search terminology..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#c5a880]/50 text-xs text-[#f7f5f0] placeholder-[#6b675e] focus:outline-none transition font-sans"
            />
          </div>
        </div>

        {/* Definitions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDefs.map((def, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#12141b] p-5 border border-white/[0.07] hover:border-white/[0.12] transition space-y-2.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="text-sm font-serif text-[#f7f5f0]">
                    {def.term}
                  </h3>
                  {def.pageNumber && (
                    <span className="text-[10px] font-mono text-[#8d897f] shrink-0">
                      Page {def.pageNumber}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#a8a49a] leading-relaxed font-sans">
                  {def.definition}
                </p>
              </div>
              <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                <button
                  onClick={() => onAskDoubtAboutTopic && onAskDoubtAboutTopic(`Explain ${def.term} in simple terms with an everyday analogy`)}
                  className="text-[11px] text-[#c5a880] hover:text-[#dedad2] flex items-center gap-1 font-medium transition cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Explain with Analogy</span>
                </button>
              </div>
            </div>
          ))}

          {filteredDefs.length === 0 && (
            <div className="col-span-2 p-8 rounded-2xl bg-[#12141b] border border-white/[0.06] text-center text-[#8d897f] text-xs">
              No definitions matching "{searchTerm}".
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
