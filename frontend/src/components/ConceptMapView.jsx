import React, { useState } from 'react';
import {
  Layers,
  Network,
  ChevronRight,
  Filter,
  X,
  Code
} from 'lucide-react';

export const ConceptMapView = ({
  nodes = [],
  onSelectTopicForLesson,
  onAskDoubtAboutTopic,
}) => {
  const [filterType, setFilterType] = useState('all');
  const [selectedNode, setSelectedNode] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  const filteredNodes = nodes.filter((n) => {
    if (filterType === 'all') return true;
    return n.type === filterType;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight">
            Concept Dependencies &amp; Knowledge Graph
          </h2>
          <p className="text-xs text-[#8d897f] mt-0.5 font-sans">
            Interactive structural topology showing prerequisite pathways across this curriculum
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono text-[#a8a49a] px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
            {nodes.length} Nodes · {Math.round(nodes.length * 1.2)} Connections
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center p-0.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'grid'
                  ? 'bg-[#c5a880] text-[#090a0d]'
                  : 'text-[#8d897f] hover:text-[#f7f5f0]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              onClick={() => setViewMode('visual')}
              className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'visual'
                  ? 'bg-[#c5a880] text-[#090a0d]'
                  : 'text-[#8d897f] hover:text-[#f7f5f0]'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Graph</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-slate-400 font-mono flex items-center gap-1">
          <Filter className="w-3 h-3 text-slate-500" /> Filter:
        </span>
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filterType === 'all'
              ? 'bg-white/[0.1] text-white border border-white/[0.14]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All ({nodes.length})
        </button>
        <button
          onClick={() => setFilterType('topic')}
          className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filterType === 'topic'
              ? 'bg-white/[0.1] text-white border border-white/[0.14]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Major Topics ({nodes.filter(n => n.type === 'topic').length})
        </button>
        <button
          onClick={() => setFilterType('subtopic')}
          className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filterType === 'subtopic'
              ? 'bg-white/[0.1] text-white border border-white/[0.14]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Subtopics ({nodes.filter(n => n.type === 'subtopic').length})
        </button>
      </div>

      {/* VIEW MODE 1: Grid matching warm obsidian cards */}
      {viewMode === 'grid' && (
        <div className="max-h-[580px] overflow-y-auto pr-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNodes.map((node) => {
            return (
              <div
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className="rounded-2xl p-5 bg-[#12141b] hover:bg-[#181a23] border border-white/[0.07] hover:border-white/[0.14] transition-all cursor-pointer group relative overflow-hidden flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <h3 className="text-sm sm:text-base font-serif text-[#f7f5f0] group-hover:text-white transition-colors">
                      {node.title}
                    </h3>

                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/[0.03] text-[#c5a880] border border-white/[0.06] shrink-0 font-medium">
                      {node.type}
                    </span>
                  </div>

                  <p className="text-xs text-[#a8a49a] line-clamp-2 leading-relaxed font-sans mb-3">
                    {node.shortDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-[#8d897f] font-mono text-[11px] truncate max-w-[240px]">
                    <span className="text-[#68655d]">Dependencies:</span>
                    <span className="truncate text-[#c9c5bc]">
                      {node.dependencies ? node.dependencies.join(', ') : 'None'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-mono text-[#4e9f78] font-semibold">
                      {node.masteryScore || 85}%
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8d897f] group-hover:translate-x-0.5 group-hover:text-[#f7f5f0] transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW MODE 2: Visual Flow Representation */}
      {viewMode === 'visual' && (
        <div className="p-6 rounded-2xl glass-panel border border-white/[0.08] relative overflow-hidden">
          <div className="text-xs font-mono text-slate-400 mb-4 flex items-center justify-between">
            <span>Dependency Pipeline: Foundational BSTs → Balance Invariants → Rotations → Complex Deletion</span>
            <span className="text-slate-300 font-medium">Topology Active</span>
          </div>

          <div className="space-y-6">
            {/* Tier 1 */}
            <div className="border border-white/[0.08] rounded-xl p-4 bg-white/[0.02]">
              <span className="text-[11px] font-mono uppercase text-slate-400 tracking-wider">
                Layer 01 · Foundations
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                {nodes.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => setSelectedNode(n)}
                    className="p-3 rounded-lg bg-black/40 border border-white/[0.08] hover:border-white/[0.2] cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-white truncate">{n.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{n.type} · {n.estMinutes || 6}m</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Connecting Line */}
            <div className="flex justify-center -my-2">
              <div className="w-0.5 h-6 bg-white/[0.15]" />
            </div>

            {/* Tier 2 */}
            <div className="border border-white/[0.08] rounded-xl p-4 bg-white/[0.02]">
              <span className="text-[11px] font-mono uppercase text-slate-400 tracking-wider">
                Layer 02 · Unbalance Identification &amp; Rotations
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
                {nodes.slice(4, 12).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => setSelectedNode(n)}
                    className="p-3 rounded-lg bg-black/40 border border-white/[0.08] hover:border-white/[0.2] cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-white truncate">{n.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{n.type}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Connecting Line */}
            <div className="flex justify-center -my-2">
              <div className="w-0.5 h-6 bg-white/[0.15]" />
            </div>

            {/* Tier 3 */}
            <div className="border border-white/[0.08] rounded-xl p-4 bg-white/[0.02]">
              <span className="text-[11px] font-mono uppercase text-slate-400 tracking-wider">
                Layer 03 · Advanced Dynamics, Proofs &amp; Trade-offs
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
                {nodes.slice(12, 16).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => setSelectedNode(n)}
                    className="p-3 rounded-lg bg-black/40 border border-white/[0.08] hover:border-white/[0.2] cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-white truncate">{n.title}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{n.type}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Node Inspector Modal */}
      {selectedNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#070a12]/80 backdrop-blur-sm"
            onClick={() => setSelectedNode(null)}
          />

          <div className="relative w-full max-w-2xl rounded-2xl glass-panel-elevated p-6 z-10 border border-white/[0.1] shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/[0.06] text-slate-300 border border-white/[0.08]">
                    {selectedNode.type}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Est. Study: {selectedNode.estMinutes || 8} mins
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-1.5">
                  {selectedNode.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedNode(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 space-y-4 max-h-80 overflow-y-auto pr-2">
              <div className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                {selectedNode.fullLessonText}
              </div>

              {selectedNode.codeSnippet && (
                <div className="rounded-xl bg-[#080c14] p-4 border border-white/[0.08] font-mono text-xs text-slate-300 overflow-x-auto">
                  <div className="flex items-center gap-1.5 text-slate-500 text-[10px] uppercase tracking-wider mb-2">
                    <Code className="w-3.5 h-3.5" />
                    <span>C++ Node Implementation</span>
                  </div>
                  <pre>{selectedNode.codeSnippet}</pre>
                </div>
              )}

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-xs font-mono text-slate-400">
                <span className="text-slate-200 font-bold">Prerequisites / Dependencies: </span>
                {selectedNode.dependencies ? selectedNode.dependencies.join(', ') : 'None'}
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  onAskDoubtAboutTopic(`Explain ${selectedNode.title} with a diagram`);
                  setSelectedNode(null);
                }}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-[#a8a49a] transition-colors cursor-pointer"
              >
                Ask Doubt (1 cr)
              </button>

              <button
                onClick={() => {
                  onSelectTopicForLesson(selectedNode);
                  setSelectedNode(null);
                }}
                className="btn-bronze px-5 py-2 rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
              >
                Open Full Interactive Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
