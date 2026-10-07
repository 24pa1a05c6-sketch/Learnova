import React, { useState } from 'react';
import {
  Coins,
  UploadCloud,
  Globe,
  ShieldCheck,
  User,
  ChevronDown,
  Compass,
  BookOpen,
  Sigma,
  GitBranch,
  TrendingUp,
  LogOut,
  Sparkles
} from 'lucide-react';

export const Navbar = ({
  activeTab,
  setActiveTab,
  credits = 100,
  currentUser,
  language = 'en',
  onSelectLanguage,
  onOpenAuth,
  onOpenLedger,
  onOpenUpload,
  onOpenDoubt,
  onOpenClassroom,
  onResetTestData,
  onOpenAdmin,
  onLogout
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const isAdmin = currentUser?.role === 'admin';

  const languages = [
    { code: 'en', label: 'English', voice: 'Andrew Neural' },
    { code: 'hi', label: 'हिंदी (Hindi)', voice: 'Madhur Neural' },
    { code: 'te', label: 'తెలుగు (Telugu)', voice: 'Mohan Neural' }
  ];

  const currentLangLabel = languages.find(l => l.code === language)?.label || 'English';

  return (
    <header className="sticky top-0 z-40 w-full glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Monogram & Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 group cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-[#c5a880]/15 border border-[#c5a880]/30 flex items-center justify-center text-[#c5a880] shadow-sm group-hover:scale-105 transition-transform">
              <span className="font-editorial-serif text-base font-semibold">L</span>
            </div>
            <div>
              <span className="font-editorial-serif text-lg font-normal tracking-tight text-[#f7f5f0] block leading-none">
                Learnova
              </span>
              <span className="text-[9px] font-mono tracking-widest uppercase text-[#9e9a90] block mt-0.5">
                Private Classroom
              </span>
            </div>
          </button>
        </div>

        {/* Navigation Tabs (Calm, Restrained, Editorial) */}
        <nav className="hidden lg:flex items-center gap-1 text-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium ${
              activeTab === 'dashboard'
                ? 'text-[#f7f5f0] bg-[rgba(247,245,240,0.08)] border border-[rgba(247,245,240,0.12)]'
                : 'text-[#9e9a90] hover:text-[#f7f5f0] hover:bg-white/[0.03]'
            }`}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab('syllabus')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium ${
              activeTab === 'syllabus' || activeTab === 'topic-detail'
                ? 'text-[#f7f5f0] bg-[rgba(247,245,240,0.08)] border border-[rgba(247,245,240,0.12)]'
                : 'text-[#9e9a90] hover:text-[#f7f5f0] hover:bg-white/[0.03]'
            }`}
          >
            Syllabus
          </button>

          <button
            onClick={() => setActiveTab('formulas')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium ${
              activeTab === 'formulas'
                ? 'text-[#f7f5f0] bg-[rgba(247,245,240,0.08)] border border-[rgba(247,245,240,0.12)]'
                : 'text-[#9e9a90] hover:text-[#f7f5f0] hover:bg-white/[0.03]'
            }`}
          >
            Formulas &amp; Definitions
          </button>

          <button
            onClick={() => setActiveTab('concept-map')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium ${
              activeTab === 'concept-map'
                ? 'text-[#f7f5f0] bg-[rgba(247,245,240,0.08)] border border-[rgba(247,245,240,0.12)]'
                : 'text-[#9e9a90] hover:text-[#f7f5f0] hover:bg-white/[0.03]'
            }`}
          >
            Concept Map
          </button>

          <button
            onClick={() => setActiveTab('progress')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer font-medium ${
              activeTab === 'progress'
                ? 'text-[#f7f5f0] bg-[rgba(247,245,240,0.08)] border border-[rgba(247,245,240,0.12)]'
                : 'text-[#9e9a90] hover:text-[#f7f5f0] hover:bg-white/[0.03]'
            }`}
          >
            Progress
          </button>

          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="px-3 py-1.5 rounded-full text-[#c5a880] hover:text-white bg-[#c5a880]/10 hover:bg-[#c5a880]/20 border border-[#c5a880]/25 transition cursor-pointer flex items-center gap-1.5 font-mono text-[11px]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#c5a880]" />
              <span>Admin Portal</span>
            </button>
          )}
        </nav>

        {/* Right Actions Block */}
        <div className="flex items-center gap-2.5">
          
          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-white/[0.06] border border-[rgba(247,245,240,0.08)] text-xs font-mono text-[#d8cfbe] transition cursor-pointer"
              title="Select Teaching Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#c5a880]" />
              <span className="uppercase text-[11px]">{language}</span>
              <ChevronDown className="w-3 h-3 text-[#9e9a90]" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl glass-modal p-1.5 z-50 animate-fade-in shadow-2xl">
                <div className="text-[10px] font-mono text-[#9e9a90] uppercase tracking-wider px-2.5 py-1.5">
                  Teaching Voice
                </div>
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      onSelectLanguage(l.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition cursor-pointer ${
                      language === l.code
                        ? 'bg-[#c5a880] text-[#090a0d] font-semibold'
                        : 'text-[#d8cfbe] hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{l.label}</span>
                    <span className="text-[10px] font-mono opacity-70">{l.code.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Credits Ledger Trigger */}
          <button
            onClick={onOpenLedger}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#c5a880]/10 hover:bg-[#c5a880]/18 border border-[#c5a880]/25 text-xs text-[#c5a880] transition cursor-pointer font-mono"
            title="Inspect Student Credit Ledger & Transactions"
          >
            <Coins className="w-3.5 h-3.5 text-[#c5a880]" />
            <span className="font-semibold">{isAdmin ? '∞' : credits}</span>
            <span className="text-[10px] text-[#c5a880]/70 hidden sm:inline">cr</span>
          </button>

          {/* Upload Button */}
          <button
            onClick={onOpenUpload}
            className="btn-bronze px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md"
            title="Upload PDF Syllabus or Course Material"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload Material</span>
          </button>

          {/* User Account / Sign In */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-[rgba(247,245,240,0.12)] flex items-center justify-center text-[#f7f5f0] text-xs font-medium cursor-pointer transition"
                title={currentUser.name}
              >
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl glass-modal p-2 z-50 animate-fade-in shadow-2xl space-y-1">
                  <div className="px-3 py-2 border-b border-[rgba(247,245,240,0.06)]">
                    <p className="text-xs font-semibold text-[#f7f5f0] truncate">{currentUser.name}</p>
                    <p className="text-[11px] font-mono text-[#9e9a90] truncate">{currentUser.email}</p>
                    <p className="text-[10px] font-mono text-[#c5a880] uppercase tracking-wider mt-0.5 capitalize">
                      {currentUser.role} Account
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      onOpenLedger();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#d8cfbe] hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer transition"
                  >
                    <Coins className="w-3.5 h-3.5 text-[#c5a880]" />
                    <span>Credit Ledger Audit</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn-ghost-warm px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            >
              Sign In
            </button>
          )}

        </div>

      </div>
    </header>
  );
};
