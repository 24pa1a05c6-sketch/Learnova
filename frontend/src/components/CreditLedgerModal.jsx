import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Coins,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Sparkles
} from 'lucide-react';

export const CreditLedgerModal = ({
  isOpen,
  onClose,
  credits = 22,
  transactions = [],
  onAddCredits = () => {},
  onRefresh = () => {},
}) => {
  const [filter, setFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showTopUpOptions, setShowTopUpOptions] = useState(false);

  if (!isOpen) return null;

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    onRefresh();
    setTimeout(() => setIsRefreshing(false), 400);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      {/* Matte backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Premium Obsidian Glass Window */}
      <div className="relative w-full max-w-3xl rounded-3xl bg-[#12141b] border border-white/[0.08] p-6 sm:p-8 z-10 shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3.5">
            {/* Bronze coin badge icon */}
            <div className="w-11 h-11 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/25 flex items-center justify-center text-[#c5a880] shrink-0 shadow-inner">
              <Coins className="w-5 h-5 text-[#c5a880]" />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight">
                  Learnova Credit Ledger
                </h2>
                {/* Server Verified Pill */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#4e9f78]/10 border border-[#4e9f78]/25 text-[#4e9f78] text-[11px] font-mono">
                  <ShieldCheck className="w-3 h-3 text-[#4e9f78]" />
                  <span>Server Verified</span>
                </div>
              </div>
              <p className="text-xs text-[#8d897f] mt-0.5 font-sans">
                Authoritative balance &amp; transaction audit trail
              </p>
            </div>
          </div>

          {/* Close X */}
          <button
            onClick={onClose}
            aria-label="Close credit ledger"
            className="p-2 text-[#8d897f] hover:text-[#f7f5f0] rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Cards: Balance & Cost Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 my-5">
          {/* Card 1: Available Credits */}
          <div className="md:col-span-5 rounded-2xl bg-[#090a0d] p-5 border border-white/[0.06] relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#c5a880] tracking-wider uppercase font-mono">
                <span>Available Credits</span>
                <Coins className="w-4 h-4 text-[#c5a880]/80" />
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-serif tabular-nums tracking-tight text-[#f7f5f0]">
                  {credits}
                </span>
                <span className="text-[#c5a880] font-sans text-sm">credits</span>
              </div>

              <p className="mt-2 text-xs text-[#8d897f]">
                Permanent allocation · Replenishes on top-up
              </p>
            </div>

            {/* Quick Top-Up CTA */}
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
              <button
                onClick={() => setShowTopUpOptions(!showTopUpOptions)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c5a880] hover:text-[#dedad2] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showTopUpOptions ? 'Hide Packs' : 'Recharge Credits'}</span>
              </button>
              <span className="text-[11px] text-[#6b675e] font-mono">Instant balance</span>
            </div>

            {/* Top-up options drawer */}
            {showTopUpOptions && (
              <div className="mt-3 pt-2 grid grid-cols-3 gap-2 animate-in fade-in duration-150">
                <button
                  onClick={() => {
                    onAddCredits(20, 'Quick Top-up: +20 Credits');
                    setShowTopUpOptions(false);
                  }}
                  className="py-2 px-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-[11px] font-semibold text-[#c5a880] text-center transition-colors cursor-pointer"
                >
                  +20 cr <span className="block text-[9px] text-[#8d897f] font-mono font-normal">$1.99</span>
                </button>
                <button
                  onClick={() => {
                    onAddCredits(50, 'Standard Pack: +50 Credits');
                    setShowTopUpOptions(false);
                  }}
                  className="py-2 px-1.5 rounded-xl bg-[#c5a880]/15 hover:bg-[#c5a880]/25 border border-[#c5a880]/30 text-[11px] font-semibold text-[#f7f5f0] text-center transition-colors cursor-pointer"
                >
                  +50 cr <span className="block text-[9px] text-[#c5a880] font-mono font-normal">$4.49</span>
                </button>
                <button
                  onClick={() => {
                    onAddCredits(120, 'Power Scholar: +120 Credits');
                    setShowTopUpOptions(false);
                  }}
                  className="py-2 px-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-[11px] font-semibold text-[#f7f5f0] text-center transition-colors cursor-pointer"
                >
                  +120 cr <span className="block text-[9px] text-[#dedad2] font-mono font-normal">$8.99</span>
                </button>
              </div>
            )}
          </div>

          {/* Card 2: Transparent Cost Matrix */}
          <div className="md:col-span-7 rounded-2xl bg-[#090a0d] p-5 border border-white/[0.06] relative">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#c5a880] tracking-wide uppercase font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Transparent Cost Allocation</span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-[#a8a49a] py-0.5">
                <span className="flex items-center gap-2 text-[#8d897f]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#524e47]" />
                  PDF Deep Analysis:
                </span>
                <span className="font-semibold text-[#f7f5f0]">5-15 cr</span>
              </div>

              <div className="flex items-center justify-between text-zinc-300 py-0.5">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  Topic Lesson:
                </span>
                <span className="font-semibold text-zinc-200">8 cr</span>
              </div>

              <div className="flex items-center justify-between text-zinc-300 py-0.5">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  Neural Voice TTS:
                </span>
                <span className="font-semibold text-zinc-200">4 cr</span>
              </div>

              <div className="flex items-center justify-between text-zinc-300 py-0.5">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  Web Grounding:
                </span>
                <span className="font-semibold text-zinc-200">2 cr</span>
              </div>

              <div className="flex items-center justify-between text-zinc-300 py-0.5">
                <span className="flex items-center gap-2 text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  Doubt Resolution:
                </span>
                <span className="font-semibold text-zinc-200">1 cr</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="flex items-center gap-2 text-emerald-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Cached Lessons:
                </span>
                <span className="font-bold text-emerald-400">0 cr (Free)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction History Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-mono font-semibold text-zinc-300 uppercase tracking-wider">
              Transaction History ({transactions.length})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter buttons */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-800/80 border border-white/[0.06] text-xs font-mono">
              <button
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  filter === 'all' ? 'bg-zinc-700 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('lesson')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  filter === 'lesson' ? 'bg-zinc-700 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Lessons
              </button>
              <button
                onClick={() => setFilter('doubt')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  filter === 'doubt' ? 'bg-zinc-700 text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Doubts
              </button>
            </div>

            {/* Refresh button */}
            <button
              onClick={handleRefreshClick}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-zinc-300 hover:text-white rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 border border-white/[0.08] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Transaction List */}
        <div className="max-h-64 overflow-y-auto pr-1 space-y-1.5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] p-2 divide-y divide-white/[0.04] custom-scrollbar">
          {filteredTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 font-mono">
              No transactions in this category.
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const isPositive = tx.cost > 0;
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-800/40 transition-colors group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        isPositive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-zinc-200 group-hover:text-white truncate max-w-sm sm:max-w-md">
                        {tx.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500 font-mono">
                        <span>{tx.timestamp}</span>
                        <span aria-hidden="true">·</span>
                        <span>Ref: {tx.refId}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-3">
                    <span
                      className={`font-mono text-xs sm:text-sm font-bold ${
                        isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isPositive ? `+${tx.cost}` : `${tx.cost}`} cr
                    </span>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      Bal: {tx.balanceAfter} cr
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p className="text-zinc-500 text-[11px]">
            * Cached lessons are stored locally and never re-charge credits upon review.
          </p>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold transition-colors cursor-pointer self-end sm:self-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
