import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  FileText,
  Activity,
  Headphones,
  Coins,
  RefreshCw,
  Trash2,
  PlusCircle,
  Play,
  Volume2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  Database,
  Server,
  Layers,
  ArrowLeft
} from 'lucide-react';
import {
  getAdminStats,
  listAdminUsers,
  adjustUserCredits,
  listDocuments,
  getDocumentAnalysis,
  resetTestData,
  deleteDocument,
  askContextDoubt,
  getHealth
} from '../services/api';
import { playSound, stopSound } from '../services/soundPlayer';

export const AdminPortalView = ({ onBackToWorkspace }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [inspectedAnalysis, setInspectedAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Credit adjustment state
  const [selectedUserForCredit, setSelectedUserForCredit] = useState(null);
  const [creditAmount, setCreditAmount] = useState(50);
  const [creditReason, setCreditReason] = useState('Admin grant');

  // Testing tools state
  const [ttsTestText, setTtsTestText] = useState('Welcome to the Learnova AI Classroom. Today we analyze the physical and logical architecture of computer networks.');
  const [ttsLanguage, setTtsLanguage] = useState('en');
  const [isTestingTts, setIsTestingTts] = useState(false);
  const [ttsAudioUrl, setTtsAudioUrl] = useState(null);

  // Doubt test state
  const [doubtQuestion, setDoubtQuestion] = useState('Why is ring topology vulnerable to a single cable break?');
  const [doubtResult, setDoubtResult] = useState(null);
  const [isTestingDoubt, setIsTestingDoubt] = useState(false);

  useEffect(() => {
    loadAdminData();
    return () => {
      stopSound();
    };
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsData, usersData, docsData, health] = await Promise.all([
        getAdminStats(),
        listAdminUsers(),
        listDocuments(),
        getHealth().catch(() => null)
      ]);
      setStats(statsData);
      setUsers(usersData || []);
      setDocuments(docsData || []);
      setHealthData(health);
      if (docsData && docsData.length > 0 && !selectedDocId) {
        handleInspectDocument(docsData[0]._id || docsData[0].id);
      }
    } catch (err) {
      console.error('[Admin] Error loading admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInspectDocument = async (docId) => {
    setSelectedDocId(docId);
    try {
      const data = await getDocumentAnalysis(docId);
      setInspectedAnalysis(data?.analysis || null);
    } catch (err) {
      setInspectedAnalysis(null);
    }
  };

  const handleGrantCredits = async () => {
    if (!selectedUserForCredit) return;
    try {
      await adjustUserCredits(selectedUserForCredit._id, creditAmount, creditReason);
      alert(`Successfully added ${creditAmount} credits to ${selectedUserForCredit.name}!`);
      setSelectedUserForCredit(null);
      await loadAdminData();
    } catch (err) {
      alert(`Error adjusting credits: ${err.message}`);
    }
  };

  const handleDeleteDoc = async (docId, title) => {
    if (!window.confirm(`Delete document "${title}" and all associated lessons and analyses?`)) return;
    try {
      await deleteDocument(docId);
      await loadAdminData();
    } catch (err) {
      alert(`Failed to delete document: ${err.message}`);
    }
  };

  const handleTestTTS = async () => {
    setIsTestingTts(true);
    setTtsAudioUrl(null);
    stopSound();
    try {
      const res = await fetch('/api/audio/test-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsTestText, language: ttsLanguage })
      });
      const data = await res.json();
      if (data.success && data.data.audioUrl) {
        setTtsAudioUrl(data.data.audioUrl);
        playSound({
          audioUrl: data.data.audioUrl,
          text: ttsTestText,
          language: ttsLanguage
        });
      } else {
        // Fallback browser speech
        playSound({
          text: ttsTestText,
          language: ttsLanguage
        });
      }
    } catch (err) {
      console.warn('TTS Test error:', err);
      playSound({ text: ttsTestText, language: ttsLanguage });
    } finally {
      setIsTestingTts(false);
    }
  };

  const handleTestDoubt = async () => {
    setIsTestingDoubt(true);
    setDoubtResult(null);
    try {
      const result = await askContextDoubt({
        documentId: selectedDocId || 'doc_test',
        topicTitle: 'Ring Topology & Token Ring Networks',
        currentSegmentTitle: 'Ring Topology Architecture',
        currentNarration: 'In a unidirectional ring topology, data circulates in one direction until it reaches the destination node.',
        previousNarrations: [],
        activeBoardState: [],
        sourcePages: [10, 11],
        question: doubtQuestion,
        conversationHistory: [],
        learningLevel: 'college',
        language: ttsLanguage,
        sessionId: 'admin_test_session'
      });
      setDoubtResult(result);
    } catch (err) {
      alert(`Doubt test error: ${err.message}`);
    } finally {
      setIsTestingDoubt(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100 font-sans pb-16">
      
      {/* Top Admin Header */}
      <header className="border-b border-white/[0.08] bg-[#090d18]/90 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                stopSound();
                onBackToWorkspace();
              }}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Classroom</span>
            </button>
            <div className="h-5 w-px bg-white/[0.1]"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white flex items-center gap-2">
                  Learnova Admin Portal
                  <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                    Control Center
                  </span>
                </h1>
                <p className="text-[11px] text-slate-400">Zero-credit testing, document inspector &amp; system health</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadAdminData}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-400 hover:text-white transition"
              title="Refresh Admin Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <div className="text-xs font-mono px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ENGINE: ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Admin Nav Tabs */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
          {[
            { id: 'overview', label: 'Overview & Health', icon: Activity },
            { id: 'users', label: 'Users & Credits', icon: Users },
            { id: 'documents', label: 'Documents & Analysis', icon: FileText },
            { id: 'testing', label: 'Diagnostic Testing Tools', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-mono uppercase">Total Users</span>
                  <Users className="w-4 h-4 text-indigo-400" />
                </div>
                <p className="text-2xl font-extrabold text-white">{stats?.data?.totalUsers || users.length}</p>
                <p className="text-[11px] text-slate-400">Active student &amp; admin accounts</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-mono uppercase">Uploaded Documents</span>
                  <FileText className="w-4 h-4 text-cyan-400" />
                </div>
                <p className="text-2xl font-extrabold text-white">{stats?.data?.totalDocuments || documents.length}</p>
                <p className="text-[11px] text-slate-400">Parsed study materials &amp; notes</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-mono uppercase">Neural Audio Clips</span>
                  <Headphones className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-extrabold text-white">{stats?.data?.ttsAudioCount || 0}</p>
                <p className="text-[11px] text-slate-400">Cached MP3 files in audio cache</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-mono uppercase">Credit Transactions</span>
                  <Coins className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-extrabold text-white">{stats?.data?.totalTransactions || 0}</p>
                <p className="text-[11px] text-slate-400">Authoritative server ledger records</p>
              </div>
            </div>

            {/* System Health Card */}
            <div className="p-6 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-indigo-400" />
                  <span>Engine System Architecture &amp; Health</span>
                </h3>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                  Uptime: {stats?.data?.systemHealth?.uptime || 0}s
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                  <p className="text-slate-400 font-mono flex items-center justify-between">
                    <span>Backend Server</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  </p>
                  <p className="text-emerald-400 font-bold text-sm uppercase">
                    {healthData?.backend || 'Online'}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">Port 5000 (Node.js)</p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                  <p className="text-slate-400 font-mono flex items-center justify-between">
                    <span>Database Status</span>
                    <span className={`w-2 h-2 rounded-full ${healthData?.database?.connected ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                  </p>
                  <p className={`font-bold text-sm ${healthData?.database?.connected ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {healthData?.database?.connected ? 'MongoDB: CONNECTED' : 'MongoDB: DISCONNECTED'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-300">
                    Persistence: <span className={healthData?.database?.connected ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                      {healthData?.database?.persistenceMode || (healthData?.database?.connected ? 'MongoDB' : 'DEVELOPMENT FALLBACK')}
                    </span>
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                  <p className="text-slate-400 font-mono flex items-center justify-between">
                    <span>Gemini API (LLM)</span>
                    <span className={`w-2 h-2 rounded-full ${healthData?.gemini?.available ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                  </p>
                  <p className={`font-bold text-sm ${healthData?.gemini?.available ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {healthData?.gemini?.available ? 'Gemini: CONNECTED' : (healthData?.gemini?.configured ? 'Gemini: ERROR' : 'Gemini: UNCONFIGURED')}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {healthData?.gemini?.configured ? 'Key configured' : 'GEMINI_API_KEY missing'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                  <p className="text-slate-400 font-mono flex items-center justify-between">
                    <span>TTS Audio Engine</span>
                    <span className={`w-2 h-2 rounded-full ${healthData?.tts?.available ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                  </p>
                  <p className="text-emerald-400 font-bold text-sm">
                    {healthData?.tts?.available ? 'TTS: OPERATIONAL' : 'TTS: ERROR'}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Provider: {healthData?.tts?.provider || 'edgeneural'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                  <p className="text-slate-400 font-mono flex items-center justify-between">
                    <span>JWT Authentication</span>
                    <span className={`w-2 h-2 rounded-full ${healthData?.authentication?.jwtConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                  </p>
                  <p className={`font-bold text-sm ${healthData?.authentication?.jwtConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {healthData?.authentication?.jwtConfigured ? 'JWT: CONFIGURED' : 'JWT: MISSING IN .ENV'}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {healthData?.authentication?.jwtConfigured ? 'Production key active' : 'Dev fallback secret active'}
                  </p>
                </div>
              </div>
            </div>

            {/* Reset Data Warning Card */}
            <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-rose-300">Purge Stale Test Data</h4>
                <p className="text-xs text-rose-300/80">Resets all cached lessons, PDF analyses, and transactions to test fresh uploads.</p>
              </div>
              <button
                onClick={async () => {
                  if (window.confirm('Reset all documents and cached lessons?')) {
                    await resetTestData();
                    await loadAdminData();
                    alert('Data reset successfully.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Database</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: USERS & CREDITS */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>User Accounts ({users.length})</span>
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-slate-400 font-mono">
                      <th className="pb-3 px-3">Name</th>
                      <th className="pb-3 px-3">Email</th>
                      <th className="pb-3 px-3">Role</th>
                      <th className="pb-3 px-3">Credit Balance</th>
                      <th className="pb-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {users.map(u => (
                      <tr key={u._id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-3 font-semibold text-white">{u.name}</td>
                        <td className="py-3 px-3 text-slate-300 font-mono">{u.email}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                            u.role === 'admin' 
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          }`}>
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-amber-400">
                          {u.role === 'admin' ? 'Unlimited (Exempt)' : `${u.credits} cr`}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => setSelectedUserForCredit(u)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 text-[11px] font-semibold transition inline-flex items-center gap-1"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Adjust Credits</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Credit Adjustment Modal */}
            {selectedUserForCredit && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#0b101d] border border-white/[0.15] rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
                  <h3 className="text-base font-bold text-white">Adjust Credits: {selectedUserForCredit.name}</h3>
                  <p className="text-xs text-slate-400">Current balance: <span className="font-mono text-amber-400 font-bold">{selectedUserForCredit.credits} cr</span></p>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-mono">Credits to Add / Subtract</label>
                    <input
                      type="number"
                      value={creditAmount}
                      onChange={(e) => setCreditAmount(Number(e.target.value))}
                      className="w-full bg-[#070b14] border border-white/[0.1] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-mono">Reason / Note</label>
                    <input
                      type="text"
                      value={creditReason}
                      onChange={(e) => setCreditReason(e.target.value)}
                      className="w-full bg-[#070b14] border border-white/[0.1] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setSelectedUserForCredit(null)}
                      className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleGrantCredits}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30"
                    >
                      Confirm Adjustment
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DOCUMENTS & ANALYSIS INSPECTION */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Documents List */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Parsed Documents ({documents.length})</span>
                </h3>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {documents.map(d => {
                    const id = d._id || d.id;
                    const isSelected = selectedDocId === id;
                    return (
                      <div
                        key={id}
                        onClick={() => handleInspectDocument(id)}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-indigo-600/20 border-indigo-500/50'
                            : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white truncate max-w-[220px]">{d.title || d.filename}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{d.pages?.length || d.numPages || 1} pages • {d.subject || 'Engineering'}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDoc(id, d.title || d.filename);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Deep Analysis Inspector */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>Analysis Inspector: {inspectedAnalysis?.unitTitle || 'Selected Document'}</span>
                  </h3>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md">
                    {inspectedAnalysis?.topics?.length || 0} Topics
                  </span>
                </div>

                {inspectedAnalysis ? (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1 text-xs">
                    <div>
                      <p className="text-[11px] font-mono text-slate-400 uppercase">Document Overview</p>
                      <p className="text-slate-300 mt-1 italic">{inspectedAnalysis.documentOverview}</p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-mono text-slate-400 uppercase">Topics &amp; Subtopics</p>
                      {(inspectedAnalysis.topics || []).map((t, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] space-y-1">
                          <div className="flex items-center justify-between font-bold text-white">
                            <span>{t.title}</span>
                            <span className="font-mono text-[10px] text-indigo-400">Pages {t.sourcePages?.join(', ')}</span>
                          </div>
                          <p className="text-slate-400 text-[11px]">{t.shortDesc || t.overview}</p>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {(t.subtopics || []).map((st, sIdx) => (
                              <span key={sIdx} className="text-[10px] bg-white/[0.04] text-slate-300 px-2 py-0.5 rounded">
                                {st.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {inspectedAnalysis.definitions?.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-mono text-slate-400 uppercase">Extracted Definitions ({inspectedAnalysis.definitions.length})</p>
                        <div className="space-y-1 max-h-[160px] overflow-y-auto">
                          {inspectedAnalysis.definitions.map((d, idx) => (
                            <div key={idx} className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.03]">
                              <span className="font-bold text-indigo-300">{d.term}:</span> <span className="text-slate-300">{d.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic py-10 text-center">Select a document on the left to inspect its deep analysis.</p>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: DIAGNOSTIC TESTING TOOLS */}
        {activeTab === 'testing' && (
          <div className="space-y-6">
            
            {/* Tool 1: Real-time Neural TTS Synthesis Test */}
            <div className="p-6 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-emerald-400" />
                  <span>Neural TTS Speech Synthesis Test Bench</span>
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                  Zero Credit Cost
                </span>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 font-mono">Language</label>
                    <select
                      value={ttsLanguage}
                      onChange={(e) => setTtsLanguage(e.target.value)}
                      className="w-full bg-[#070b14] border border-white/[0.1] rounded-xl px-3 py-2 text-xs text-white mt-1"
                    >
                      <option value="en">English (Christopher / Andrew Neural)</option>
                      <option value="hi">हिंदी (Madhur / Swara Neural)</option>
                      <option value="te">తెలుగు (Mohan / Shruti Neural)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-mono">Teacher Lecture Narration Text</label>
                  <textarea
                    rows={3}
                    value={ttsTestText}
                    onChange={(e) => setTtsTestText(e.target.value)}
                    className="w-full bg-[#070b14] border border-white/[0.1] rounded-xl p-3 text-xs text-slate-200 mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    {ttsAudioUrl && (
                      <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Audio Ready: {ttsAudioUrl}</span>
                      </span>
                    )}
                  </div>
                  <button
                    disabled={isTestingTts || !ttsTestText.trim()}
                    onClick={handleTestTTS}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                  >
                    {isTestingTts ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>{isTestingTts ? 'Synthesizing Audio...' : 'Generate & Play Audio'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tool 2: Context-Aware Doubt Engine Test */}
            <div className="p-6 rounded-2xl bg-[#0b101d] border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  <span>Context-Aware Doubt Solver Diagnostic Test</span>
                </h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 font-mono">Simulated Student Doubt Question</label>
                  <input
                    type="text"
                    value={doubtQuestion}
                    onChange={(e) => setDoubtQuestion(e.target.value)}
                    className="w-full bg-[#070b14] border border-white/[0.1] rounded-xl px-3 py-2 text-xs text-slate-200 mt-1"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    disabled={isTestingDoubt || !doubtQuestion.trim()}
                    onClick={handleTestDoubt}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-2"
                  >
                    {isTestingDoubt ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{isTestingDoubt ? 'Solving Doubt...' : 'Test Doubt Resolution'}</span>
                  </button>
                </div>

                {doubtResult && (
                  <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/40 space-y-2 mt-3 animate-in fade-in">
                    <p className="text-xs font-bold text-indigo-300">Dr. Nova Spoken Explanation:</p>
                    <p className="text-xs text-slate-200 leading-relaxed italic">"{doubtResult.answerText}"</p>
                    {doubtResult.boardAction && (
                      <div className="pt-2 border-t border-white/[0.06]">
                        <p className="text-[11px] font-mono text-cyan-400">Dynamic Blackboard Action:</p>
                        <p className="text-xs font-mono text-slate-300 mt-1 bg-black/40 p-2 rounded-lg">
                          Type: {doubtResult.boardAction.type} | Content: {JSON.stringify(doubtResult.boardAction.content)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </main>

    </div>
  );
};
