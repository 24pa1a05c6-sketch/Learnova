import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Bot,
  User,
  Coins,
  Lightbulb,
  Volume2
} from 'lucide-react';
import { playSound, stopSound } from '../services/soundPlayer';

export const DoubtAssistantDrawer = ({
  isOpen,
  onClose,
  messages = [],
  onSendDoubt,
  credits = 22,
  initialPrompt = '',
}) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  // Unmount safeguard: Stop any audio when drawer unmounts
  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  const handleClose = () => {
    stopSound();
    onClose();
  };

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || credits < 1) return;
    onSendDoubt(input.trim());
    setInput('');
  };

  const quickPrompts = [
    'Can you explain this more simply with an everyday analogy?',
    'Could you walk me through a concrete practical example?',
    'What is the most common misconception students have about this?',
    'How is this concept typically tested in university examinations?'
  ];

  const handleSpeakAnswer = (text) => {
    playSound({
      text,
      language: 'en',
      speed: 1
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Glass Slide Drawer */}
      <div className="relative w-full max-w-lg h-full bg-[#12141b] border-l border-white/[0.08] p-5 sm:p-6 z-10 flex flex-col justify-between shadow-[0_25px_60px_rgba(0,0,0,0.85)] animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] shadow-inner">
              <Bot className="w-5 h-5 text-[#c5a880]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-serif text-[#f7f5f0] tracking-tight">
                  Nova Doubt Tutor
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#c5a880]/15 border border-[#c5a880]/30 text-[#c5a880]">
                  1 cr / doubt
                </span>
              </div>
              <p className="text-xs text-[#8d897f]">
                Socratic clarification grounded in your course notes
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 text-[#8d897f] hover:text-[#f7f5f0] rounded-lg hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="py-3 border-b border-white/[0.06] overflow-x-auto flex items-center gap-2 text-xs">
          <span className="text-[#8d897f] text-[11px] font-mono shrink-0 flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-[#c5a880]" /> Suggested:
          </span>
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => onSendDoubt(q)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-[#dedad2] text-[11px] truncate max-w-[220px] transition-colors shrink-0 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 custom-scrollbar">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-[#c5a880]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#c5a880]/15 border border-[#c5a880]/30 text-[#f7f5f0] rounded-tr-xs'
                      : 'bg-[#090a0d] border border-white/[0.06] text-[#dedad2] rounded-tl-xs whitespace-pre-line'
                  }`}
                >
                  <p>{msg.text}</p>

                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/[0.05] text-[10px] text-[#8d897f] font-mono">
                    <div className="flex items-center gap-2">
                      <span>{msg.timestamp}</span>
                      {!isUser && (
                        <button
                          onClick={() => handleSpeakAnswer(msg.text)}
                          className="text-[#8d897f] hover:text-[#f7f5f0] transition-colors cursor-pointer flex items-center gap-1"
                          title="Speak answer aloud"
                        >
                          <Volume2 className="w-3 h-3 text-[#8d897f] hover:text-[#c5a880]" />
                          <span>Listen</span>
                        </button>
                      )}
                    </div>
                    {msg.cost && (
                      <span className="text-[#c5a880] font-medium">
                        -{msg.cost} cr deducted
                      </span>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#c5a880] shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-white/[0.06]">
          <form onSubmit={handleSubmit} className="relative">
            <input
              type="text"
              placeholder={
                credits >= 1
                  ? 'Ask any conceptual or formula doubt... (1 cr)'
                  : 'Insufficient credits (recharge in ledger)'
              }
              disabled={credits < 1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full pl-4 pr-12 py-3 rounded-xl bg-[#090a0d] border border-white/[0.08] focus:border-[#c5a880]/50 focus:outline-none text-xs sm:text-sm text-[#f7f5f0] placeholder:text-[#68655d] font-sans"
            />
            <button
              type="submit"
              disabled={!input.trim() || credits < 1}
              className="btn-bronze absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#090a0d] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-2 flex items-center justify-between text-[11px] text-[#8d897f]">
            <span className="flex items-center gap-1">
              <Coins className="w-3 h-3 text-[#c5a880]" />
              <span>Available balance: <strong className="text-[#c5a880] font-mono">{credits} cr</strong></span>
            </span>
            <span className="font-mono text-[#68655d]">Cached queries: 0 cr</span>
          </div>
        </div>
      </div>
    </div>
  );
};
