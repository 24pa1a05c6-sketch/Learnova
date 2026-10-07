import React, { useEffect, useState } from 'react';
import { Coins, Sparkles, ArrowDownRight, ArrowUpRight, Clock, ShieldCheck, RefreshCw } from 'lucide-react';
import { getCreditBalance } from '../../services/api';

export const CreditLedgerModal = ({ isOpen, onClose }) => {
  const [creditData, setCreditData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCredits = async () => {
    setLoading(true);
    try {
      const data = await getCreditBalance('user_default');
      setCreditData(data);
    } catch (err) {
      console.error('Failed to load credit ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchCredits();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const transactions = creditData?.transactions || [];
  const currentCredits = creditData?.currentCredits ?? 100;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all">
      <div className="bg-zinc-900 border border-white/[0.08] rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center text-amber-400 shadow-inner">
              <Coins className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Credit Ledger & Audit Trail
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Verified
                </span>
              </h3>
              <p className="text-xs text-zinc-400">Authoritative balance & immutable deduction ledger</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Current Balance & Transparent Cost Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-xs font-mono text-zinc-400">Available Balance</span>
            <div className="text-3xl font-extrabold text-white tracking-tight my-1">
              {currentCredits} <span className="text-sm font-normal text-amber-400">credits</span>
            </div>
            <span className="text-[11px] text-zinc-500">Non-expiring • Real-time sync</span>
          </div>

          <div className="md:col-span-2 bg-[#0c0d12] border border-white/[0.08] rounded-2xl p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Transparent Cost Matrix</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-zinc-400 font-mono text-[11px]">
              <div>• PDF Deep Analysis: <span className="text-zinc-200">5-15 cr</span></div>
              <div>• Topic Lesson: <span className="text-zinc-200">8 cr</span></div>
              <div>• Neural Voice TTS: <span className="text-zinc-200">4 cr</span></div>
              <div>• Web Grounding: <span className="text-zinc-200">2 cr</span></div>
              <div>• Doubt Resolution: <span className="text-zinc-200">1 cr</span></div>
              <div>• Cached Lessons: <span className="text-emerald-400 font-semibold">0 cr (Free)</span></div>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 px-1">
            <span>Transaction Ledger ({transactions.length})</span>
            <button 
              onClick={fetchCredits}
              className="hover:text-white flex items-center gap-1 transition cursor-pointer text-[11px]"
            >
              <RefreshCw className="w-3 h-3" /> Refresh
            </button>
          </div>

          <div className="bg-[#0c0d12] border border-white/[0.08] rounded-2xl max-h-[220px] overflow-y-auto divide-y divide-white/[0.04] custom-scrollbar">
            {loading ? (
              <div className="p-8 text-center text-xs text-zinc-500 font-mono">Loading transactions...</div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 font-mono">No transactions recorded yet.</div>
            ) : (
              transactions.map((tx) => {
                const isDeduction = tx.credits < 0;
                return (
                  <div key={tx.transactionId} className="p-3 px-4 flex items-center justify-between text-xs hover:bg-zinc-800/30 transition">
                    <div className="space-y-0.5">
                      <div className="font-medium text-zinc-200 flex items-center gap-2">
                        {isDeduction ? (
                          <ArrowDownRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                        <span>{tx.operation}</span>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span>•</span>
                        <span>Ref: {tx.referenceId?.slice(0, 16)}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-mono font-semibold ${isDeduction ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {isDeduction ? tx.credits : `+${tx.credits}`} cr
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500">
                        Bal: {tx.balanceAfter} cr
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
          <p className="text-[11px] text-zinc-500">
            * Cached lessons are recorded locally and never re-deduct credits upon repeated review.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
