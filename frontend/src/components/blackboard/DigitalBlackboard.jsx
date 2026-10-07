import React from 'react';
import { KaTeXComponent } from './KaTeXComponent';
import { 
  Sparkles, 
  Terminal, 
  Activity, 
  Bookmark, 
  Code2, 
  Columns, 
  Network, 
  Layers, 
  ArrowDownUp, 
  CheckCircle2, 
  Cpu,
  Share2,
  Server,
  ArrowRight,
  Clock
} from 'lucide-react';

export const DigitalBlackboard = ({ 
  activeActions = [], 
  doubtActions = [],
  topicTitle = '', 
  mainTopicTitle = '',
  currentSegment = {},
  learningLevel = 'College',
  currentTimeMs = 0,
  sourcePages = [1, 9]
}) => {
  // If a CLEAR_SECTION action exists in the active actions, only show actions after the latest CLEAR_SECTION
  const clearIndex = activeActions.map(a => a.type).lastIndexOf('CLEAR_SECTION');
  const visibleActions = clearIndex !== -1 ? activeActions.slice(clearIndex + 1) : activeActions;

  // Separate doubt resolution actions (passed via prop or flagged)
  const doubtActionItems = doubtActions.length > 0 
    ? doubtActions 
    : visibleActions.filter(a => a.isDoubtResolution);

  const regularActions = visibleActions.filter(a => !a.isDoubtResolution);

  // Group actions by category
  const titleAction = regularActions.find(a => a.type === 'WRITE_TITLE');
  const textActions = regularActions.filter(a => a.type === 'WRITE_TEXT' || a.type === 'WRITE_BULLET');
  const formulaActions = regularActions.filter(a => a.type === 'SHOW_FORMULA');
  const diagramActions = regularActions.filter(a => a.type === 'DRAW_DIAGRAM' || a.type === 'DRAW_FLOW');
  const exampleActions = regularActions.filter(a => a.type === 'SHOW_EXAMPLE');
  const comparisonActions = regularActions.filter(a => a.type === 'SHOW_COMPARISON');
  const stepActions = regularActions.filter(a => a.type === 'SHOW_STEP');
  const highlightActions = regularActions.filter(a => a.type === 'HIGHLIGHT' || a.type === 'UNDERLINE');

  // Progressive reveal indicators for long-form lecture timing
  const allSegmentActions = currentSegment?.boardActions || [];
  const upcomingActions = allSegmentActions.filter(a => (a.triggerTimeMs || 0) > currentTimeMs);
  const nextUpcoming = upcomingActions[0];

  const hasFutureDiagram = allSegmentActions.some(
    a => (a.type === 'DRAW_DIAGRAM' || a.type === 'DRAW_FLOW') && (a.triggerTimeMs || 0) > currentTimeMs
  );
  const nextDiagramAction = allSegmentActions.find(
    a => (a.type === 'DRAW_DIAGRAM' || a.type === 'DRAW_FLOW') && (a.triggerTimeMs || 0) > currentTimeMs
  );

  const hasFutureFormula = allSegmentActions.some(
    a => a.type === 'SHOW_FORMULA' && (a.triggerTimeMs || 0) > currentTimeMs
  );
  const nextFormulaAction = allSegmentActions.find(
    a => a.type === 'SHOW_FORMULA' && (a.triggerTimeMs || 0) > currentTimeMs
  );

  // Collect all text bullet strings
  const allBullets = textActions.flatMap(a => a.content?.bullets || (a.content?.text ? [a.content.text] : []));

  const pageStr = Array.isArray(sourcePages) ? sourcePages.join('-') : sourcePages || '1-9';

  return (
    <div className="relative w-full h-full min-h-[620px] blackboard-sanctuary rounded-3xl border border-[rgba(247,245,240,0.08)] p-6 md:p-8 flex flex-col justify-between overflow-hidden select-none">
      
      {/* 1. Academic Status Bar */}
      <div className="flex items-center justify-between border-b border-[rgba(247,245,240,0.06)] pb-3.5 mb-4">
        <div className="flex items-center space-x-2.5">
          <span className="w-2 h-2 rounded-full bg-[#c5a880] animate-soft-breathe" />
          <span className="text-[11px] font-mono tracking-widest text-[#c5a880] uppercase flex items-center gap-1.5 font-medium">
            <span>CLASSROOM CHALKBOARD</span>
            <span className="text-[#6e6b63]">·</span>
            <span>PAGE {pageStr} GROUNDED</span>
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono text-[#9e9a90] bg-black/40 px-3 py-1 rounded-full border border-[rgba(247,245,240,0.06)] uppercase tracking-wider">
            {learningLevel || 'College'} Lecture Mode
          </span>
          <span className="text-[10px] font-mono text-[#4e9f78] bg-[#4e9f78]/10 px-3 py-1 rounded-full border border-[#4e9f78]/20 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4e9f78]" />
            Dynamic Chalk Vector
          </span>
        </div>
      </div>

      {/* 2. Main Chalkboard Canvas */}
      <div className="flex-1 flex flex-col justify-start space-y-5 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* INTERACTIVE DOUBT ILLUSTRATION: Prominent Socratic Resolution */}
        {doubtActionItems.length > 0 && (
          <div className="my-2 bg-[#14161d]/90 border border-[#c5a880]/40 rounded-3xl p-5 space-y-3.5 shadow-2xl relative overflow-hidden transition-all duration-500 animate-in fade-in">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#c5a880] via-[#4e9f78] to-[#c5a880]" />
            
            <div className="flex items-center justify-between pb-2 border-b border-[rgba(247,245,240,0.06)]">
              <div className="flex items-center gap-2 text-[#c5a880] font-mono text-xs uppercase tracking-wider font-medium">
                <Sparkles className="w-4 h-4 text-[#c5a880]" />
                <span>Dr. Nova Chalkboard Resolution · Live Socratic Explanation</span>
              </div>
              <span className="text-[10px] font-mono text-[#d8cfbe] bg-white/[0.04] border border-[rgba(247,245,240,0.08)] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Board Trace
              </span>
            </div>

            {doubtActionItems.map((doubt, dIdx) => (
              <div key={dIdx} className="space-y-3">
                {doubt.question && (
                  <div className="text-xs text-[#d8cfbe] font-medium">
                    <span className="text-[#c5a880] font-mono uppercase tracking-wider text-[11px] mr-2">Student Question:</span>
                    <span className="italic font-editorial-cormorant text-sm text-[#f7f5f0]">"{doubt.question}"</span>
                  </div>
                )}
                {doubt.type === 'SHOW_FORMULA' && doubt.content?.latex && (
                  <div className="py-4 px-6 rounded-2xl bg-black/40 border border-[#c5a880]/30 text-center text-lg md:text-xl text-[#f3efe6]">
                    <KaTeXComponent math={doubt.content.latex} />
                  </div>
                )}
                {doubt.type === 'SHOW_STEP' && (
                  <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10 text-xs md:text-sm text-[#d8cfbe]">
                    <span className="font-semibold text-[#c5a880] mr-2">{doubt.content?.title || 'Proof Step'}:</span>
                    <span>{doubt.content?.description || doubt.content?.text}</span>
                  </div>
                )}
                {(doubt.type === 'DRAW_DIAGRAM' || doubt.type === 'DRAW_FLOW') && (
                  <DiagramRouter action={doubt} />
                )}
                {doubt.content?.text && doubt.type !== 'SHOW_FORMULA' && doubt.type !== 'SHOW_STEP' && (
                  <p className="text-xs md:text-sm text-[#d8cfbe] leading-relaxed font-sans bg-black/30 p-3.5 rounded-2xl border border-[rgba(247,245,240,0.06)]">
                    {doubt.content.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* HERO CHALKBOARD TITLE: Large, Authoritative Heading with Progressive Warm Chalk Underline */}
        <div className="space-y-2 py-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-medium text-[#c5a880] uppercase tracking-widest flex items-center gap-1.5">
              <span>Pedagogical Stage &amp; Core Architecture</span>
            </span>
            <span className="text-[10px] font-mono text-[#9e9a90] bg-black/40 px-2.5 py-0.5 rounded-full border border-[rgba(247,245,240,0.06)] uppercase tracking-wider">
              {learningLevel || 'College'} Lecture
            </span>
          </div>

          <h1 className="font-editorial-serif text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-[#f3efe6] leading-tight">
            {titleAction?.content?.text || currentSegment.title || topicTitle}
          </h1>

          {/* SVG Animated Warm Chalk Underline */}
          <div className="w-full max-w-sm pt-1 pb-1">
            <svg className="w-full h-3 overflow-visible" viewBox="0 0 280 12" fill="none">
              <path
                d="M 2 6 Q 70 2, 140 7 T 276 5"
                stroke="#c5a880"
                strokeWidth="2"
                strokeLinecap="round"
                className="chalk-draw-line"
                style={{ opacity: 0.85 }}
              />
            </svg>
          </div>

          {currentSegment.narrationText && (
            <p className="text-xs sm:text-sm text-[#9e9a90] font-light leading-relaxed pt-1 max-w-4xl">
              {currentSegment.narrationText.slice(0, 240)}...
            </p>
          )}
        </div>

        {/* STEP-BY-STEP PROGRESSIVE REVEAL INDICATOR (When actions are pending in long lecture) */}
        {nextUpcoming && (
          <div className="py-2.5 px-4 rounded-2xl bg-zinc-950/60 border border-cyan-500/20 text-xs font-mono text-zinc-400 flex items-center justify-between animate-pulse">
            <span className="flex items-center gap-2 text-cyan-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Next Board Reveal: {nextUpcoming.content?.text?.slice(0, 45) || nextUpcoming.type.replace('_', ' ')}...</span>
            </span>
            <span className="text-[10px] text-zinc-400 font-mono bg-zinc-900 px-2 py-0.5 rounded-md border border-white/[0.08]">
              at {Math.floor((nextUpcoming.triggerTimeMs || 0) / 60000)}:{String(Math.floor(((nextUpcoming.triggerTimeMs || 0) % 60000) / 1000)).padStart(2, '0')}
            </span>
          </div>
        )}

        {/* STEP-BY-STEP PROGRESSIVE CHALKBOARD BULLETS & INVARIANTS */}
        {allBullets.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[#9e9a90] flex items-center justify-between pb-1">
              <span className="flex items-center gap-1.5 text-[#c5a880]">
                <Bookmark className="w-3.5 h-3.5 text-[#c5a880]" />
                <span>Core Concepts &amp; Architectural Invariants</span>
              </span>
              <span className="text-[10px] font-mono text-[#6e6b63] uppercase">{allBullets.length} points active</span>
            </div>

            <div className="space-y-2.5">
              {allBullets.map((bullet, bIdx) => (
                <div 
                  key={bIdx} 
                  className="p-4 rounded-2xl bg-black/30 border border-[rgba(247,245,240,0.06)] hover:border-[rgba(247,245,240,0.12)] transition-all flex items-start gap-3.5 shadow-sm animate-in fade-in duration-300"
                >
                  <div className="w-6 h-6 rounded-lg bg-[#c5a880]/10 border border-[#c5a880]/20 text-[#c5a880] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ✦
                  </div>
                  <div className="flex-1">
                    <p className="text-sm md:text-[15px] text-[#f3efe6] leading-relaxed font-sans font-normal">
                      {bullet.split(/(\\(?:[a-zA-Z]+|[^\w\s]))/g).map((part, pIdx) => {
                        if (part.includes('_') || part.includes('∑') || part.includes('^')) {
                          return <code key={pIdx} className="text-[#c5a880] bg-black/60 px-2 py-0.5 rounded font-mono text-xs mx-0.5 border border-white/[0.08]">{part}</code>;
                        }
                        return part;
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ARCHITECTURAL SVG DIAGRAM: Elegant Vector Diagrams with Clean Chalk Strokes */}
        {diagramActions.length > 0 ? (
          diagramActions.map((action, idx) => (
            <div key={action.id || idx} className="animate-in fade-in duration-500">
              <DiagramRouter action={action} highlightActions={highlightActions} />
            </div>
          ))
        ) : hasFutureDiagram ? (
          <div className="my-2 py-4 px-5 rounded-2xl bg-black/40 border border-[rgba(247,245,240,0.06)] text-xs font-mono text-[#9e9a90] flex items-center justify-between transition-all">
            <span className="flex items-center gap-2">
              <Network className="w-4 h-4 text-[#c5a880]" />
              <span>Architectural Vector Topology / Stack Diagram</span>
            </span>
            <span className="text-[10px] text-[#c5a880] font-mono tracking-wider bg-[#c5a880]/10 px-3 py-1 rounded-full border border-[#c5a880]/20">
              Drawing on board at {Math.floor((nextDiagramAction?.triggerTimeMs || 45000) / 60000)}:{String(Math.floor(((nextDiagramAction?.triggerTimeMs || 45000) % 60000) / 1000)).padStart(2, '0')}
            </span>
          </div>
        ) : (
          /* Foundational Transmission Pipeline Diagram */
          <TransmissionPipelineView />
        )}

        {/* MATHEMATICAL EQUATIONS: Star of the Board (Crisp KaTeX Chalk Display) */}
        {formulaActions.length > 0 ? (
          formulaActions.map((action, idx) => (
            <div 
              key={action.id || idx} 
              className="my-3 p-6 sm:p-8 rounded-3xl bg-black/50 border border-[#c5a880]/30 shadow-2xl relative overflow-hidden transition-all duration-500 animate-in fade-in"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[rgba(247,245,240,0.06)]">
                <div className="flex items-center gap-2 text-[#c5a880] font-mono text-xs uppercase tracking-wider font-semibold">
                  <Activity className="w-4 h-4 text-[#c5a880]" />
                  <span>{action.content?.label || 'Governing Mathematical Invariant / Law'}</span>
                </div>
                <span className="text-[10px] font-mono text-[#c5a880] bg-[#c5a880]/10 px-2.5 py-0.5 rounded-full border border-[#c5a880]/20 uppercase tracking-wider">
                  Core Invariant
                </span>
              </div>

              {/* Prominent KaTeX Equation */}
              <div className="py-4 px-2 text-center text-xl sm:text-2xl md:text-3xl text-[#f3efe6] overflow-x-auto">
                <KaTeXComponent math={action.content?.latex || action.content?.formula || 'C = B \\cdot \\log_2\\left(1 + \\frac{S}{N}\\right)'} />
              </div>

              {/* Variable Annotations Underneath */}
              <div className="mt-5 pt-4 border-t border-[rgba(247,245,240,0.06)] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono text-[#d8cfbe]">
                <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06]">
                  <span className="text-[#c5a880] font-bold">C:</span> Channel Capacity (bits/sec)
                </div>
                <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06]">
                  <span className="text-[#4e9f78] font-bold">B:</span> Transmission Bandwidth (Hz)
                </div>
                <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06]">
                  <span className="text-[#d8cfbe] font-bold">SNR:</span> Signal-to-Noise Ratio (S/N)
                </div>
              </div>
            </div>
          ))
        ) : hasFutureFormula ? (
          <div className="my-2 py-4 px-5 rounded-2xl bg-black/40 border border-[rgba(247,245,240,0.06)] text-xs font-mono text-[#9e9a90] flex items-center justify-between transition-all">
            <span className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#c5a880]" />
              <span>Governing Mathematical Invariant / Proof</span>
            </span>
            <span className="text-[10px] text-[#c5a880] font-mono tracking-wider bg-[#c5a880]/10 px-3 py-1 rounded-full border border-[#c5a880]/20">
              Deriving formula at {Math.floor((nextFormulaAction?.triggerTimeMs || 90000) / 60000)}:{String(Math.floor(((nextFormulaAction?.triggerTimeMs || 90000) % 60000) / 1000)).padStart(2, '0')}
            </span>
          </div>
        ) : (
          /* Default Foundational Invariant Card */
          <div className="my-2 p-6 sm:p-7 rounded-3xl bg-zinc-950/90 border border-cyan-500/30 shadow-[0_0_32px_rgba(6,182,212,0.12)]">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider font-semibold">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Foundational Physical Law • Information Theory</span>
              </div>
              <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                Shannon-Hartley Bound
              </span>
            </div>
            <div className="py-3 text-center text-xl sm:text-2xl text-white chalk-formula-glow overflow-x-auto">
              <KaTeXComponent math="C = B \cdot \log_2\left(1 + \frac{S}{N}\right)" />
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2 rounded-xl bg-zinc-900/50 border border-white/[0.05]">
                <span className="text-cyan-400 font-bold">C:</span> Theoretical Capacity (bps)
              </div>
              <div className="p-2 rounded-xl bg-zinc-900/50 border border-white/[0.05]">
                <span className="text-amber-400 font-bold">B:</span> Channel Bandwidth (Hz)
              </div>
              <div className="p-2 rounded-xl bg-zinc-900/50 border border-white/[0.05]">
                <span className="text-indigo-400 font-bold">S/N:</span> Signal-to-Noise Power
              </div>
            </div>
          </div>
        )}

        {/* SHOW_STEP Actions */}
        {stepActions.map((action, idx) => (
          <div key={action.id || idx} className="backdrop-blur-2xl bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 flex items-start space-x-3 text-xs md:text-sm hover:border-white/[0.16] transition-all">
            <div className="w-6 h-6 rounded-lg bg-zinc-950/80 border border-white/10 text-cyan-300 flex items-center justify-center font-mono font-bold shrink-0">
              {idx + 1}
            </div>
            <div>
              <span className="font-semibold text-white mr-2">{action.content?.title || `Step ${idx + 1}`}:</span>
              <span className="text-zinc-300 font-normal">{action.content?.description || action.content?.text}</span>
            </div>
          </div>
        ))}

        {/* SHOW_EXAMPLE Actions (Code / Wireshark Traces) */}
        {exampleActions.map((action, idx) => (
          <div key={action.id || idx} className="my-2 backdrop-blur-2xl bg-zinc-900/50 border border-emerald-500/25 hover:border-emerald-500/40 rounded-3xl p-5 space-y-2.5 transition-all">
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
              <Code2 className="w-4 h-4" />
              <span>{action.content?.title || 'Packet Dissection Trace / Wireshark Dump'}</span>
            </div>
            <pre className="text-xs font-mono text-zinc-200 bg-[#08090d]/95 p-4 rounded-2xl overflow-x-auto leading-relaxed border border-white/[0.07]">
              {action.content?.code || action.content?.text}
            </pre>
          </div>
        ))}

        {/* SHOW_COMPARISON Actions */}
        {comparisonActions.map((action, idx) => (
          <div key={action.id || idx} className="my-2 backdrop-blur-2xl bg-zinc-900/50 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 space-y-3 transition-all">
            <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
              <Columns className="w-4 h-4 text-cyan-400" />
              <span>{action.content?.title || 'Comparative Architectural Synthesis'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-zinc-950/80 p-4 rounded-2xl border border-white/[0.06] space-y-1.5">
                <span className="font-semibold text-cyan-300 font-mono text-[11px] uppercase tracking-wide">{action.content?.leftTitle || 'Theoretical Model'}</span>
                <p className="text-zinc-300 font-normal leading-relaxed">{action.content?.leftText}</p>
              </div>
              <div className="bg-zinc-950/80 p-4 rounded-2xl border border-white/[0.06] space-y-1.5">
                <span className="font-semibold text-purple-300 font-mono text-[11px] uppercase tracking-wide">{action.content?.rightTitle || 'Production Reality'}</span>
                <p className="text-zinc-300 font-normal leading-relaxed">{action.content?.rightText}</p>
              </div>
            </div>
          </div>
        ))}

        {/* LIVE CHALK CALLOUTS (Left-accented Amber Ribbon) */}
        {highlightActions.map((action, idx) => (
          <div 
            key={action.id || idx} 
            className="my-3 border-l-4 border-amber-400 bg-amber-500/[0.07] rounded-r-2xl px-5 py-4 flex items-start space-x-3.5 text-zinc-200 text-xs md:text-sm shadow-[0_0_24px_rgba(245,158,11,0.12)] transition-all duration-300"
          >
            <Bookmark className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <span className="font-bold text-amber-300 mr-2 font-mono text-xs uppercase tracking-wider">⟦ Exam Invariant &amp; Traps ⟧:</span>
              <span className="text-[#f4f4f5] leading-relaxed font-sans">{action.content?.note || action.content?.target}</span>
            </div>
          </div>
        ))}

      </div>

      {/* 3. Refined Academic Footer Bar */}
      <div className="mt-3.5 pt-3.5 border-t border-white/[0.07] flex items-center justify-between text-[11px] font-mono text-zinc-400 tracking-wider uppercase">
        <div className="flex items-center gap-2">
          <span>Topic:</span>
          <span className="text-[#f4f4f5] font-sans normal-case tracking-normal font-semibold truncate max-w-xs">{mainTopicTitle || topicTitle}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">Active Visuals: <span className="text-cyan-400 font-bold">{visibleActions.length + (doubtActionItems.length > 0 ? 1 : 0)}</span></span>
          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Timeline Synced
          </span>
        </div>
      </div>
    </div>
  );
};

// ==================== DIAGRAM ROUTER & RENDERERS ====================

const DiagramRouter = ({ action, highlightActions = [] }) => {
  if (!action || (!action.content && !action.data)) {
    return <TransmissionPipelineView />;
  }
  const content = action.content || action.data || {};
  const dType = (content.diagramType || action.diagramType || '').toUpperCase();

  if (dType === 'TOPOLOGY' || content.topologyType) {
    return <NetworkTopologyView content={content} highlightActions={highlightActions} />;
  }

  if (dType === 'STACK' || dType === 'OSI_STACK') {
    return <ProtocolStackView content={content} />;
  }

  if (dType === 'SEQUENCE' || dType === 'PACKET_FLOW') {
    return <PacketFlowSequenceView content={content} />;
  }

  if (dType === 'PIPELINE' || dType === 'TRANSMISSION') {
    return <TransmissionPipelineView />;
  }

  // Default: Flowchart View
  return <FlowchartView content={content} highlightActions={highlightActions} />;
};

/**
 * 1. Network Topology Visualizer (Star, Mesh, Bus)
 */
const NetworkTopologyView = ({ content = {}, highlightActions = [] }) => {
  const topologyType = (content.topologyType || 'star').toLowerCase();
  const title = content.title || `${topologyType.toUpperCase()} Network Topology Architecture`;

  if (topologyType === 'bus') {
    return (
      <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
        <div className="text-xs font-mono text-zinc-400 mb-2 flex items-center justify-between pb-2 border-b border-white/[0.06]">
          <div className="flex items-center gap-1.5 text-cyan-400 font-mono uppercase tracking-wider text-[11px]">
            <Share2 className="w-3.5 h-3.5" />
            <span>Bus Topology • Shared Backbone Architecture</span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Terminated Trunk Line</span>
        </div>
        <div className="w-full h-44 overflow-x-auto">
          <svg className="w-full h-full min-w-[550px]" viewBox="0 0 600 160">
            {/* Bus Trunk Backbone Line with active packet flow */}
            <line x1="60" y1="70" x2="540" y2="70" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="70" x2="540" y2="70" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 6" className="animate-packet-flow" />
            {/* Terminators */}
            <rect x="44" y="58" width="16" height="24" rx="4" fill="#f43f5e" />
            <text x="52" y="74" fill="#fff" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">50Ω</text>
            <rect x="540" y="58" width="16" height="24" rx="4" fill="#f43f5e" />
            <text x="548" y="74" fill="#fff" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">50Ω</text>

            {/* Tap lines and Nodes (Frosted Pills) */}
            {[
              { x: 120, label: 'Host A (10.0.0.1)', y: 125 },
              { x: 240, label: 'Host B (10.0.0.2)', y: 125 },
              { x: 360, label: 'Server (10.0.0.10)', y: 125 },
              { x: 480, label: 'Host C (10.0.0.3)', y: 125 }
            ].map((node, i) => (
              <g key={i}>
                <line x1={node.x} y1="70" x2={node.x} y2="105" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx={node.x} cy="70" r="4" fill="#06b6d4" />
                <rect x={node.x - 55} y="105" width="110" height="34" rx="12" fill="#090a0f" fillOpacity="0.85" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1.2" />
                <text x={node.x} y="126" fill="#f4f4f5" fontSize="10" fontWeight="600" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  }

  // Star Topology (Default with defensive coordinate normalization)
  const fallbackPerimeter = [
    { id: 'n1', label: 'Client 1 (192.168.1.10)', x: 120, y: 50 },
    { id: 'n2', label: 'Client 2 (192.168.1.11)', x: 500, y: 50 },
    { id: 'n3', label: 'Database Server', x: 120, y: 155 },
    { id: 'n4', label: 'Client 3 (192.168.1.12)', x: 500, y: 155 }
  ];

  const rawPerimeter = Array.isArray(content.nodes) && content.nodes.length > 0 ? content.nodes : fallbackPerimeter;
  const perimeterNodes = rawPerimeter.map((node, idx) => {
    const defaultCoords = fallbackPerimeter[idx % fallbackPerimeter.length];
    const nx = Number(node?.x);
    const ny = Number(node?.y);
    return {
      id: node?.id || `n${idx + 1}`,
      label: node?.label || `Node ${idx + 1}`,
      x: !isNaN(nx) && nx > 0 ? nx : defaultCoords.x,
      y: !isNaN(ny) && ny > 0 ? ny : defaultCoords.y
    };
  });

  const centerLabel = content.centerLabel || 'Core Switch / Router';

  return (
    <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
      <div className="text-xs font-mono text-zinc-400 mb-2 flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-1.5 text-cyan-400 font-mono uppercase tracking-wider text-[11px]">
          <Network className="w-3.5 h-3.5" />
          <span>{title}</span>
        </div>
        <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Isolated Collision Domains</span>
      </div>

      <div className="w-full h-52 overflow-x-auto">
        <svg className="w-full h-full min-w-[620px]" viewBox="0 0 620 200">
          <defs>
            <filter id="glowCenter" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#06b6d4" floodOpacity="0.4" />
            </filter>
            <linearGradient id="linkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Links to Center: Active Animated Packet Flow along Bezier Paths */}
          {perimeterNodes.map((node, i) => (
            <g key={i}>
              <path 
                d={`M ${node.x} ${node.y} C ${(node.x + 310) / 2} ${node.y}, ${(node.x + 310) / 2} 100, 310 100`}
                fill="none" 
                stroke="url(#linkGrad)" 
                strokeWidth="2" 
                strokeDasharray="6 6"
                className="animate-packet-flow"
              />
              {/* Traveling Packet Indicator */}
              <circle cx={(node.x + 310) / 2} cy={(node.y + 100) / 2} r="3" fill="#38bdf8" />
            </g>
          ))}

          {/* Center Switch Node (Frosted Dark Pill with Cyan Accent) */}
          <g transform="translate(230, 75)" filter="url(#glowCenter)">
            <rect width="160" height="50" rx="16" fill="#090a0f" fillOpacity="0.9" stroke="#06b6d4" strokeWidth="1.75" />
            <circle cx="25" cy="25" r="10" fill="#06b6d4" opacity="0.25" />
            <Cpu className="w-4 h-4 text-cyan-400" x="17" y="17" />
            <text x="92" y="27" fill="#f4f4f5" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
              {centerLabel}
            </text>
            <text x="92" y="40" fill="#06b6d4" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
              Gbe Switch Fabric
            </text>
          </g>

          {/* Perimeter Node Badges (Semi-transparent Frosted Pills) */}
          {perimeterNodes.map((node, i) => (
            <g key={node.id || i} transform={`translate(${node.x - 70}, ${node.y - 20})`}>
              <rect width="140" height="40" rx="14" fill="#090a0f" fillOpacity="0.85" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="1.2" />
              <text x="70" y="22" fill="#f4f4f5" fontSize="10" fontWeight="600" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
                {node.label}
              </text>
              <text x="70" y="33" fill="#a1a1aa" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                Ethernet Link
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

/**
 * 2. 7-Layer OSI / TCP-IP Protocol Stack Visualizer
 */
const ProtocolStackView = ({ content }) => {
  const defaultLayers = [
    { num: 7, name: 'Application', proto: 'HTTP/3, DNS, TLS 1.3, SSH', color: '#a855f7', pdu: 'User Data' },
    { num: 6, name: 'Presentation', proto: 'MIME, TLS Encryption, JSON/ASCII', color: '#818cf8', pdu: 'Formatted Data' },
    { num: 5, name: 'Session', proto: 'Sockets, RPC, Session Checkpoints', color: '#60a5fa', pdu: 'Dialog Units' },
    { num: 4, name: 'Transport', proto: 'TCP (Reliable) / UDP, Port Addressing', color: '#06b6d4', pdu: 'Segments / Datagrams' },
    { num: 3, name: 'Network', proto: 'IPv4 / IPv6, ICMP, Routing Tables', color: '#10b981', pdu: 'IP Packets' },
    { num: 2, name: 'Data Link', proto: 'Ethernet 802.3, MAC Addr, CRC-32', color: '#f59e0b', pdu: 'Frames' },
    { num: 1, name: 'Physical', proto: 'Voltage Signals, RJ45, 10GbE Fiber', color: '#f43f5e', pdu: 'Raw Bits' }
  ];

  const layers = content.layers && content.layers.length > 0 ? content.layers : defaultLayers;

  return (
    <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
      <div className="text-xs font-mono text-zinc-400 mb-3 flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-1.5 text-cyan-400 font-mono uppercase tracking-wider text-[11px]">
          <Layers className="w-3.5 h-3.5" />
          <span>7-Layer OSI &amp; TCP/IP Architectural Model</span>
        </div>
        <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">PDU Encapsulation Stack</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Layer Rows */}
        <div className="md:col-span-8 space-y-1.5">
          {layers.map((l, i) => (
            <div 
              key={i}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-zinc-950/80 border border-white/10 transition-all hover:bg-zinc-800/30 hover:border-white/[0.18] shadow-sm"
              style={{ borderLeftColor: l.color, borderLeftWidth: '3.5px' }}
            >
              <div className="flex items-center space-x-2.5">
                <span 
                  className="w-5 h-5 rounded-md flex items-center justify-center font-mono text-[10px] font-bold text-black"
                  style={{ backgroundColor: l.color }}
                >
                  {l.num}
                </span>
                <span className="font-semibold text-xs text-[#f4f4f5] tracking-wide">{l.name}</span>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-mono text-zinc-300">{l.proto}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Encapsulation Flow Card */}
        <div className="md:col-span-4 bg-zinc-950/80 border border-white/10 rounded-2xl p-3.5 flex flex-col justify-between text-xs font-mono">
          <div>
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold mb-2 pb-1 border-b border-white/[0.06] uppercase tracking-wider text-[11px]">
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>Packet Header Flow</span>
            </div>
            <div className="space-y-1.5 text-[10px] text-zinc-300">
              <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/25">
                <span className="text-purple-300 font-bold">L7:</span> Payload Data
              </div>
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                <span className="text-cyan-300 font-bold">L4:</span> [TCP Hdr] + Data
              </div>
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <span className="text-emerald-300 font-bold">L3:</span> [IP Hdr] + [TCP] + Data
              </div>
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25">
                <span className="text-amber-300 font-bold">L2:</span> [Eth Hdr] + [IP] + Data + [CRC]
              </div>
            </div>
          </div>
          <p className="text-[9px] text-zinc-500 mt-2 italic">
            Recursive encapsulation descends layers; decapsulation ascends layers.
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. Client-Server Packet Sequence Flow (3-Way Handshake / Sliding Window)
 */
const PacketFlowSequenceView = ({ content = {} }) => {
  const defaultSteps = [
    { from: 'Client (192.168.1.10)', to: 'Server (10.0.0.1)', packet: 'SYN', seq: '100', ack: '-', flag: 'SYN Sent', color: '#06b6d4' },
    { from: 'Server (10.0.0.1)', to: 'Client (192.168.1.10)', packet: 'SYN-ACK', seq: '300', ack: '101', flag: 'SYN-ACK', color: '#a855f7' },
    { from: 'Client (192.168.1.10)', to: 'Server (10.0.0.1)', packet: 'ACK', seq: '101', ack: '301', flag: 'ESTABLISHED', color: '#10b981' },
    { from: 'Client (192.168.1.10)', to: 'Server (10.0.0.1)', packet: 'HTTP/3 GET /', seq: '101', ack: '301', flag: 'DATA (TLS 1.3)', color: '#38bdf8' }
  ];

  const rawSteps = Array.isArray(content.steps) && content.steps.length > 0 ? content.steps : defaultSteps;
  const steps = rawSteps.map(st => ({
    from: st?.from || 'Client (192.168.1.10)',
    to: st?.to || 'Server (10.0.0.1)',
    packet: st?.packet || 'DATA',
    seq: st?.seq ?? '1',
    ack: st?.ack ?? '1',
    flag: st?.flag || 'ACTIVE',
    color: st?.color || '#06b6d4'
  }));

  return (
    <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
      <div className="text-xs font-mono text-zinc-400 mb-3 flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-1.5 text-cyan-400 font-mono uppercase tracking-wider text-[11px]">
          <Activity className="w-3.5 h-3.5" />
          <span>Client-Server Packet Sequence Flow • 3-Way Handshake</span>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">Zero Packet Loss Verified</span>
      </div>

      <div className="w-full h-48 overflow-x-auto">
        <svg className="w-full h-full min-w-[580px]" viewBox="0 0 580 180">
          {/* Lifelines */}
          <line x1="120" y1="20" x2="120" y2="165" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="460" y1="20" x2="460" y2="165" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Node Headers */}
          <rect x="50" y="8" width="140" height="26" rx="8" fill="#090a0f" stroke="#06b6d4" strokeWidth="1.2" />
          <text x="120" y="25" fill="#f4f4f5" fontSize="10" fontWeight="600" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
            Client [192.168.1.10]
          </text>

          <rect x="390" y="8" width="140" height="26" rx="8" fill="#090a0f" stroke="#10b981" strokeWidth="1.2" />
          <text x="460" y="25" fill="#f4f4f5" fontSize="10" fontWeight="600" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
            Server [10.0.0.1:443]
          </text>

          {/* Sequence Arrows with animated dashed packet lines */}
          {steps.map((st, i) => {
            const yPos = 52 + i * 28;
            const isClientToServer = String(st.from || '').includes('Client');
            const x1 = isClientToServer ? 120 : 460;
            const x2 = isClientToServer ? 460 : 120;

            return (
              <g key={i}>
                <line 
                  x1={x1} 
                  y1={yPos} 
                  x2={x2} 
                  y2={yPos + 8} 
                  stroke={st.color} 
                  strokeWidth="2" 
                  strokeDasharray="6 6"
                  className="animate-packet-flow"
                />
                <circle cx={x2} cy={yPos + 8} r="3.5" fill={st.color} />
                <rect 
                  x="220" 
                  y={yPos - 8} 
                  width="140" 
                  height="18" 
                  rx="6" 
                  fill="#090a0f" 
                  stroke={st.color} 
                  strokeWidth="0.8" 
                  opacity="0.9"
                />
                <text 
                  x="290" 
                  y={yPos + 5} 
                  fill="#f4f4f5" 
                  fontSize="9" 
                  fontFamily="JetBrains Mono, monospace" 
                  textAnchor="middle"
                >
                  {st.packet} (seq={st.seq}, ack={st.ack})
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/**
 * 4. Flowchart View (Generic Directed Graph)
 */
const FlowchartView = ({ content = {}, highlightActions = [] }) => {
  const defaultNodes = [
    { id: '1', label: 'Host A (Transmit)', x: 100, y: 70, color: '#06b6d4' },
    { id: '2', label: 'Switch / Router', x: 300, y: 70, color: '#a855f7' },
    { id: '3', label: 'Host B (Receive)', x: 500, y: 70, color: '#10b981' }
  ];

  const rawNodes = Array.isArray(content.nodes) && content.nodes.length > 0 ? content.nodes : defaultNodes;
  const nodes = rawNodes.map((node, idx) => {
    const fallbackCoords = defaultNodes[idx % defaultNodes.length] || { x: 100 + idx * 180, y: 70 };
    const nx = Number(node?.x);
    const ny = Number(node?.y);
    return {
      id: String(node?.id || (idx + 1)),
      label: node?.label || `Node ${idx + 1}`,
      color: node?.color || '#06b6d4',
      x: !isNaN(nx) && nx > 0 ? nx : fallbackCoords.x,
      y: !isNaN(ny) && ny > 0 ? ny : fallbackCoords.y
    };
  });

  const defaultArrows = [
    { from: '1', to: '2', label: 'Packet Ingress' },
    { from: '2', to: '3', label: 'L3 Forwarding' }
  ];

  const rawArrows = Array.isArray(content.arrows) && content.arrows.length > 0 ? content.arrows : defaultArrows;
  const arrows = rawArrows.map(arr => ({
    from: String(arr?.from || '1'),
    to: String(arr?.to || '2'),
    label: arr?.label || ''
  }));

  return (
    <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
      <div className="w-full h-44 overflow-x-auto">
        <svg className="w-full h-full min-w-[580px]" viewBox="0 0 600 150">
          <defs>
            <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
              <polygon points="0 0, 6 2, 0 4" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Render Connection Arrows with animated flow */}
          {arrows.map((arr, i) => {
            const src = nodes.find(n => n.id === arr.from) || nodes[0] || { x: 100, y: 70 };
            const dst = nodes.find(n => n.id === arr.to) || nodes[nodes.length - 1] || { x: 500, y: 70 };
            const x1 = (src.x ?? 100) + 65;
            const y1 = src.y ?? 70;
            const x2 = (dst.x ?? 500) - 65;
            const y2 = dst.y ?? 70;
            const midX = (x1 + x2) / 2;

            return (
              <g key={i}>
                <line 
                  x1={x1} 
                  y1={y1} 
                  x2={x2} 
                  y2={y2} 
                  stroke="#38bdf8" 
                  strokeWidth="2" 
                  strokeDasharray="6 6"
                  className="animate-packet-flow"
                  markerEnd="url(#arrowhead)" 
                />
                {arr.label && (
                  <text 
                    x={midX} 
                    y={(y1 + y2) / 2 - 8} 
                    fill="#a1a1aa" 
                    fontSize="10" 
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    {arr.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Render Nodes as Frosted Pills */}
          {nodes.map((node) => {
            const isHighlighted = highlightActions.some(h => 
              h.content?.target === node.id || h.content?.target === node.label
            );
            
            return (
              <g key={node.id} transform={`translate(${node.x - 72}, ${node.y - 23})`}>
                <rect 
                  width="144" 
                  height="46" 
                  rx="23" 
                  fill="#090a0f" 
                  fillOpacity="0.85" 
                  stroke={isHighlighted ? "#f59e0b" : (node.color || "#06b6d4")} 
                  strokeWidth={isHighlighted ? "2" : "1.2"}
                  className={isHighlighted ? "animate-pulse-glow" : ""}
                />
                <text 
                  x="72" 
                  y="27" 
                  fill="#f4f4f5" 
                  fontSize="12" 
                  fontWeight="600" 
                  textAnchor="middle" 
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/**
 * 5. Architectural Transmission Pipeline Vector Diagram
 */
const TransmissionPipelineView = () => {
  return (
    <div className="my-3 backdrop-blur-2xl bg-zinc-900/40 border border-white/[0.08] hover:border-white/[0.16] rounded-3xl p-5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all">
      <div className="text-xs font-mono text-zinc-400 mb-3 flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-1.5 text-cyan-400 font-mono uppercase tracking-wider text-[11px]">
          <Network className="w-3.5 h-3.5" />
          <span>Architectural Vector Pipeline • Transmission &amp; Switching Backbone</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] uppercase tracking-wider">
            HTTP/3 QUIC
          </span>
          <span className="px-2 py-0.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 font-mono text-[10px] uppercase tracking-wider">
            TCP/IP L3-L4
          </span>
          <span className="px-2 py-0.5 rounded-full bg-rose-950/60 border border-rose-500/30 text-rose-300 font-mono text-[10px] uppercase tracking-wider">
            50Ω Bus
          </span>
        </div>
      </div>

      <div className="w-full h-52 overflow-x-auto">
        <svg className="w-full h-full min-w-[680px]" viewBox="0 0 680 180">
          <defs>
            <filter id="pipeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#06b6d4" floodOpacity="0.4" />
            </filter>
            <linearGradient id="transmissionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.9" />
            </linearGradient>
            <marker id="pipeArrow" markerWidth="7" markerHeight="5" refX="6" refY="2.5" orient="auto">
              <polygon points="0 0, 7 2.5, 0 5" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Main Vector Transmission Path with animated packet flow */}
          <path
            d="M 120 90 C 220 30, 260 150, 360 90 S 480 30, 560 90"
            fill="none"
            stroke="url(#transmissionGrad)"
            strokeWidth="3.5"
            strokeDasharray="6 6"
            className="animate-packet-flow"
            filter="url(#pipeGlow)"
          />

          {/* Interactive Node 1: Originating Client */}
          <g transform="translate(60, 68)">
            <rect width="120" height="44" rx="14" fill="#090a0f" fillOpacity="0.88" stroke="#06b6d4" strokeWidth="1.5" />
            <Server className="w-3.5 h-3.5 text-cyan-400" x="12" y="15" />
            <text x="68" y="23" fill="#f4f4f5" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
              Host A (Sender)
            </text>
            <text x="68" y="34" fill="#38bdf8" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
              192.168.1.10:443
            </text>
          </g>

          {/* Interactive Node 2: Core Layer 3 Switch Fabric */}
          <g transform="translate(300, 68)">
            <rect width="120" height="44" rx="14" fill="#090a0f" fillOpacity="0.88" stroke="#a855f7" strokeWidth="1.5" />
            <Cpu className="w-3.5 h-3.5 text-purple-400" x="12" y="15" />
            <text x="68" y="23" fill="#f4f4f5" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
              Routing Backbone
            </text>
            <text x="68" y="34" fill="#c084fc" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
              100 Gbps Clos Non-block
            </text>
          </g>

          {/* Interactive Node 3: Target Server Endpoint */}
          <g transform="translate(500, 68)">
            <rect width="120" height="44" rx="14" fill="#090a0f" fillOpacity="0.88" stroke="#10b981" strokeWidth="1.5" />
            <Server className="w-3.5 h-3.5 text-emerald-400" x="12" y="15" />
            <text x="68" y="23" fill="#f4f4f5" fontSize="10" fontWeight="700" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif">
              Host B (Receiver)
            </text>
            <text x="68" y="34" fill="#34d399" fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
              10.0.0.1:443
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
