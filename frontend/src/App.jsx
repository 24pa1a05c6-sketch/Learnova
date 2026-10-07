import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DocumentHeader } from './components/DocumentHeader';
import { CreditLedgerModal } from './components/CreditLedgerModal';
import { TopicSyllabusView } from './components/TopicSyllabusView';
import { TopicDetailView } from './components/TopicDetailView';
import { FormulasDefinitionsView } from './components/FormulasDefinitionsView';
import { ConceptMapView } from './components/ConceptMapView';
import { DoubtAssistantDrawer } from './components/DoubtAssistantDrawer';
import { AuthModal } from './components/AuthModal';
import { UploadModal } from './components/UploadModal';
import { AuthoritativeSourcesView } from './components/AuthoritativeSourcesView';
import { ClassroomPlayer } from './components/classroom/ClassroomPlayer';
import { AdminPortalView } from './components/AdminPortalView';
import { AuthPage } from './components/auth/AuthPage';
import { SanctuaryDashboardView } from './components/SanctuaryDashboardView';
import {
  getCreditBalance,
  listDocuments,
  getDocumentAnalysis,
  generateTopicLesson,
  askContextDoubt,
  getMe,
  setAuthToken,
  purgeAuthSession,
  resetTestData,
  deleteDocument,
  getDocumentProgress,
  updateDocumentProgress
} from './services/api';
import { Loader2, Sparkles, BookOpen, Clock, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { getFallbackUnit1Curriculum } from './data/fallbackCurriculum';

export default function App() {
  // Main view switcher: 'workspace' | 'classroom' | 'admin' | 'auth'
  const [viewMode, setViewMode] = useState('workspace');
  const [activeLesson, setActiveLesson] = useState(null);
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [lessonErrorToast, setLessonErrorToast] = useState(null);

  // Authentication State (Fetched strictly from verified JWT on mount)
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Documents & Active Document State
  const [documents, setDocuments] = useState([]);
  const [currentDoc, setCurrentDoc] = useState(null);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);

  // Document Analysis Data (Strictly isolated by documentId)
  const [analysis, setAnalysis] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [formulas, setFormulas] = useState([]);
  const [definitions, setDefinitions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [progress, setProgress] = useState({ completedTopics: [], currentTopicId: null, timeLearnedSeconds: 0, doubtsAskedCount: 0 });

  // Credits & Transactions (Live MongoDB balance)
  const [credits, setCredits] = useState(0);
  const [transactions, setTransactions] = useState([]);

  // Active navigation tab: 'dashboard' | 'syllabus' | 'topic-detail' | 'formulas' | 'concept-map' | 'progress'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modals & Drawers
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDoubtOpen, setIsDoubtOpen] = useState(false);
  const [currentDoubtPrompt, setCurrentDoubtPrompt] = useState('');
  const [doubts, setDoubts] = useState([]);

  // 1. Initial boot: verify JWT, fetch live credit balance from MongoDB, and list documents
  useEffect(() => {
    const initApp = async () => {
      if (typeof window !== 'undefined' && (window.location.pathname === '/login' || window.location.pathname === '/signup')) {
        setViewMode('auth');
      }

      try {
        const me = await getMe();
        if (me && (me._id || me.id)) {
          setCurrentUser(me);
          setCredits(me.role === 'admin' ? 999999 : (me.credits ?? 100));
        } else {
          setCurrentUser(null);
          setCredits(0);
        }
      } catch (err) {
        console.log('[App] No verified session found');
        setCurrentUser(null);
        setCredits(0);
      }

      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        setViewMode('admin');
      }

      await loadDocuments();
    };

    initApp();
  }, []);

  // Fetch document list and automatically load active document's analysis
  const loadDocuments = async (selectDocId = null) => {
    setIsLoadingDocs(true);
    try {
      const docs = await listDocuments();
      if (docs && docs.length > 0) {
        const mappedDocs = docs.map(d => ({
          id: d._id || d.id,
          title: d.title || d.filename.replace(/\.[^/.]+$/, ''),
          fileName: d.filename,
          pagesProcessed: d.pages?.length || d.numPages || 1,
          extractedDate: 'Recent',
          summary: d.summary || 'Uploaded study document.',
          subject: d.subject || 'Academic Curriculum',
          topicsCount: d.topicsCount || 0,
          defsCount: d.defsCount || 0,
          formulasCount: d.formulasCount || 0
        }));

        setDocuments(mappedDocs);

        // Select either requested docId or saved docId or the first document
        const savedDocId = typeof window !== 'undefined' ? localStorage.getItem('learnova_selected_doc_id') : null;
        const targetDoc = selectDocId
          ? mappedDocs.find(d => d.id === selectDocId) || mappedDocs[0]
          : (savedDocId && mappedDocs.find(d => d.id === savedDocId)) || mappedDocs[0];

        if (targetDoc) {
          await selectDocument(targetDoc);
        }
      } else {
        setDocuments([]);
        setCurrentDoc(null);
        setAnalysis(null);
        setNodes([]);
        setFormulas([]);
        setDefinitions([]);
      }
    } catch (err) {
      console.error('[App] Failed to load documents:', err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  // Strictly select a document and load its UNIQUE analysis
  const selectDocument = async (doc) => {
    setCurrentDoc(doc);
    setSelectedTopic(null);
    if (typeof window !== 'undefined' && doc?.id) {
      localStorage.setItem('learnova_selected_doc_id', doc.id);
    }

    try {
      const analysisData = await getDocumentAnalysis(doc.id);
      if (analysisData && analysisData.analysis) {
        const a = analysisData.analysis;
        setAnalysis(a);
        
        // Map sequential topics
        const docTopics = (a.units || []).flatMap(u => u.topics || []);
        setNodes(docTopics);
        setFormulas(a.formulas || []);
        setDefinitions(a.definitions || []);

        // Update currentDoc with analyzed counts
        setCurrentDoc(prev => ({
          ...prev,
          title: a.title || a.unitTitle || prev.title,
          subject: a.subject || prev.subject,
          topicsCount: docTopics.length,
          defsCount: (a.definitions || []).length,
          formulasCount: (a.formulas || []).length
        }));

        // Load progress
        try {
          const userId = currentUser?._id || 'user_default';
          const prog = await getDocumentProgress(doc.id, userId);
          if (prog) setProgress(prog);
        } catch (e) {}
      }
    } catch (err) {
      console.warn(`[App] No existing analysis for "${doc.id}", please trigger analysis:`, err.message);
      setAnalysis(null);
      setNodes([]);
      setFormulas([]);
      setDefinitions([]);
    }
  };

  // Switch active document
  const handleSelectDoc = (doc) => {
    selectDocument(doc);
    setActiveTab('syllabus');
  };

  // Delete a document
  const handleDeleteCurrentDoc = async () => {
    if (!currentDoc) return;
    if (!window.confirm(`Are you sure you want to delete "${currentDoc.fileName}" and all associated data?`)) return;

    try {
      await deleteDocument(currentDoc.id);
      await loadDocuments();
    } catch (err) {
      alert(`Error deleting document: ${err.message}`);
    }
  };

  // Handle uploaded document
  const handleDocumentUploaded = async (newDoc, cost) => {
    await loadDocuments(newDoc.id);
    setActiveTab('syllabus');
  };

  // Launch Classroom Blackboard Player with 12-second AbortController & Timeout Guard
  const handleStartLesson = async (topicOrId) => {
    // 1. Resolve active document (fallback to first available if currentDoc is still loading)
    const docToUse = currentDoc || (documents.length > 0 ? documents[0] : null);
    if (!docToUse) {
      alert('Please upload or select a document first.');
      return;
    }

    // 2. Resolve topic ID directly from string or topic object, defaulting to Topic 1
    let topicId;
    if (typeof topicOrId === 'string' && topicOrId.trim()) {
      topicId = topicOrId.trim();
    } else if (topicOrId && typeof topicOrId === 'object') {
      topicId = topicOrId.topicId || topicOrId.id || topicOrId._id;
    }
    if (!topicId || topicId === 'undefined' || topicId === 'null') {
      topicId = nodes[0]?._id || nodes[0]?.id || nodes[0]?.topicId || 'topic-1';
    }

    // 3. Clear existing toast, close doubt drawer, and enter loading state
    setLessonErrorToast(null);
    setIsGeneratingLesson(true);
    setIsDoubtOpen(false);

    const effectiveUserId = currentUser?._id || 'user_default';
    const isUserAdmin = currentUser?.role === 'admin';

    // 4. Setup 12-second AbortController timeout guard
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(new Error('Lesson preparation timed out after 12 seconds'));
    }, 12000);

    try {
      const response = await generateTopicLesson({
        documentId: docToUse.id,
        topicId: topicId,
        level: 'college',
        language: selectedLanguage,
        userId: effectiveUserId,
        skipCreditDeduction: isUserAdmin,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response && response.data) {
        setActiveLesson(response.data);
        setViewMode('classroom');

        // Update progress asynchronously
        try {
          await updateDocumentProgress(docToUse.id, {
            currentTopicId: topicId,
            userId: effectiveUserId
          });
        } catch (e) {}
      } else {
        throw new Error('Lesson preparation returned empty payload');
      }
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn('[Classroom Launch Timeout / Error]:', err);
      // Immediately clear the loading spinner modal
      setIsGeneratingLesson(false);

      // Display frosted error toast with 1-click cached curriculum fallback
      setLessonErrorToast({
        message: 'Lesson preparation timed out. Click to load cached curriculum.',
        topicId: topicId,
        docId: docToUse.id
      });
    } finally {
      setIsGeneratingLesson(false);
    }
  };

  // Alias for backward compatibility
  const handleLaunchClassroom = handleStartLesson;

  // 1-Click fallback handler to load verified pre-generated curriculum for Unit 1
  const handleLoadCachedCurriculum = (fallbackTopicId) => {
    setLessonErrorToast(null);
    setIsGeneratingLesson(false);
    const fallbackLesson = getFallbackUnit1Curriculum(fallbackTopicId || 'topic-1');
    setActiveLesson(fallbackLesson);
    setViewMode('classroom');
  };

  // Open Full Topic Knowledge Page
  const handleSelectTopicForDetail = (topic) => {
    setSelectedTopic(topic);
    setActiveTab('topic-detail');
  };

  // Reset test data (admin only)
  const handleResetTestData = async () => {
    if (!window.confirm('Reset all test documents, analyses, and cached lessons?')) return;
    try {
      await resetTestData();
      await loadDocuments();
      alert('Test data reset successfully. You can now upload a fresh document.');
    } catch (err) {
      alert(`Reset failed: ${err.message}`);
    }
  };

  // User sends a doubt
  const handleSendDoubt = async (text) => {
    if (!currentDoc) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase(),
    };
    setDoubts(prev => [...prev, userMsg]);

    try {
      const result = await askContextDoubt({
        documentId: currentDoc.id,
        topicTitle: selectedTopic?.title || currentDoc.title,
        currentSegmentTitle: 'General Inquiry',
        currentNarration: currentDoc.summary,
        previousNarrations: [],
        activeBoardState: [],
        sourcePages: selectedTopic?.sourcePages || [1],
        question: text,
        conversationHistory: doubts,
        learningLevel: 'college',
        language: selectedLanguage,
        userId: currentUser?._id || 'user_default',
        sessionId: `session_${currentDoc.id}`
      });

      if (result && result.answerText) {
        const aiMsg = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: result.answerText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase(),
        };
        setDoubts(prev => [...prev, aiMsg]);
      }
    } catch (err) {
      const errMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `Error resolving doubt: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase(),
      };
      setDoubts(prev => [...prev, errMsg]);
    }
  };

  // If in Admin mode, show the full Admin Portal
  if (viewMode === 'admin') {
    return (
      <AdminPortalView
        onBackToWorkspace={() => setViewMode('workspace')}
      />
    );
  }

  // If in Auth mode, show standalone full-screen editorial AuthPage
  if (viewMode === 'auth') {
    return (
      <AuthPage
        initialMode={typeof window !== 'undefined' && window.location.pathname === '/signup' ? 'signup' : 'login'}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCredits(user?.role === 'admin' ? 999999 : (user?.credits ?? 100));
          setViewMode('workspace');
          loadDocuments();
        }}
        onBackToWorkspace={() => setViewMode('workspace')}
      />
    );
  }

  // If in Classroom mode, show interactive blackboard player
  if (viewMode === 'classroom' && activeLesson) {
    return (
      <ClassroomPlayer
        lessonData={activeLesson}
        onBackToDashboard={() => setViewMode('workspace')}
      />
    );
  }

  const handleLogout = () => {
    purgeAuthSession();
    setCurrentUser(null);
    setCredits(0);
    setViewMode('auth');
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f7f5f0] font-sans selection:bg-[#c5a880]/20 selection:text-[#f7f5f0] relative">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        credits={credits}
        currentUser={currentUser}
        language={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        onOpenAuth={() => setViewMode('auth')}
        onOpenLedger={() => setIsLedgerOpen(true)}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenDoubt={() => {
          setCurrentDoubtPrompt('');
          setIsDoubtOpen(true);
        }}
        onOpenClassroom={() => handleStartLesson(nodes[0]?._id || nodes[0]?.id || 'topic-1')}
        onResetTestData={handleResetTestData}
        onOpenAdmin={() => setViewMode('admin')}
        onLogout={handleLogout}
      />

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 relative z-10">
        
        {/* Loading overlay when generating a lesson */}
        {isGeneratingLesson && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090a0d]/80 backdrop-blur-md animate-in fade-in">
            <div className="p-8 rounded-3xl bg-[#12141b] border border-white/[0.08] text-center space-y-4 max-w-sm shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/20 text-[#c5a880] mx-auto flex items-center justify-center animate-spin">
                <Loader2 className="w-6 h-6 text-[#c5a880]" />
              </div>
              <h3 className="text-base font-serif font-light text-[#f7f5f0] tracking-tight">Preparing Your Lesson</h3>
              <p className="text-xs text-[#a8a49a] leading-relaxed">
                Synthesizing step-by-step pedagogical segments, neural voice narration, and synchronized blackboard chalk notes...
              </p>
            </div>
          </div>
        )}

        {/* Frosted Error Toast with 1-Click Fallback to Cached Curriculum */}
        {lessonErrorToast && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[calc(100%-2rem)] bg-[#171922]/95 backdrop-blur-2xl border border-[#c5a880]/30 shadow-[0_20px_60px_rgba(0,0,0,0.85)] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#c5a880]/15 border border-[#c5a880]/30 text-[#c5a880] flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#f7f5f0]">
                  {lessonErrorToast.message}
                </p>
                <p className="text-[11px] text-[#a8a49a]">
                  Instant access to verified classroom notes, diagrams & syllabus.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                onClick={() => handleLoadCachedCurriculum(lessonErrorToast.topicId)}
                className="btn-bronze px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:shadow-bronze flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                <span>Load Cached</span>
              </button>
              <button
                onClick={() => setLessonErrorToast(null)}
                className="p-1.5 text-[#a8a49a] hover:text-[#f7f5f0] transition cursor-pointer"
                aria-label="Dismiss toast"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: CALM CINEMATIC DASHBOARD SANCTUARY (Reference 1 & Reference 2) */}
        {activeTab === 'dashboard' && (
          <SanctuaryDashboardView
            currentUser={currentUser}
            currentDoc={currentDoc}
            allDocs={documents}
            nodes={nodes}
            progress={progress}
            onSelectDoc={handleSelectDoc}
            onLaunchClassroom={handleLaunchClassroom}
            onOpenUpload={() => setIsUploadOpen(true)}
            onOpenSyllabus={() => setActiveTab('syllabus')}
            onOpenDoubt={(prompt) => {
              setCurrentDoubtPrompt(prompt || '');
              setIsDoubtOpen(true);
            }}
          />
        )}

        {/* Empty State when outside dashboard and no document */}
        {activeTab !== 'dashboard' && !currentDoc && !isLoadingDocs && (
          <div className="py-20 text-center space-y-5 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-[#c5a880]/10 border border-[#c5a880]/20 text-[#c5a880] mx-auto flex items-center justify-center shadow-inner">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight">No Study Material Selected</h2>
              <p className="text-xs text-[#a8a49a] leading-relaxed">
                Upload your course syllabus, unit notes, or textbook PDF to enter your private digital learning classroom.
              </p>
            </div>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="btn-bronze px-6 py-3 rounded-2xl text-xs font-semibold shadow-lg transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 fill-current" />
              <span>Upload Study Material</span>
            </button>
          </div>
        )}

        {/* Active Document Header (Shown for sub-tabs like syllabus, formulas, concept-map) */}
        {activeTab !== 'dashboard' && currentDoc && (
          <DocumentHeader
            currentDoc={currentDoc}
            allDocs={documents}
            onSelectDoc={handleSelectDoc}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onDeleteDoc={handleDeleteCurrentDoc}
            onPlayAudio={() => nodes.length > 0 && handleLaunchClassroom(nodes[0])}
            onOpenDoubt={() => {
              setCurrentDoubtPrompt('');
              setIsDoubtOpen(true);
            }}
          />
        )}

        {/* Tab Viewport for sub-tabs */}
        {activeTab !== 'dashboard' && currentDoc && (
          <div className="mt-5">
            
            {/* TAB: Topic Syllabus */}
            {activeTab === 'syllabus' && (
              <TopicSyllabusView
                unitTitle={analysis?.unitTitle || currentDoc.title}
                topics={nodes}
                completedTopicIds={progress?.completedTopics || []}
                onSelectTopic={handleSelectTopicForDetail}
                onLaunchClassroom={handleLaunchClassroom}
                onAskDoubtAboutTopic={(prompt) => {
                  setCurrentDoubtPrompt(prompt);
                  setIsDoubtOpen(true);
                }}
              />
            )}

            {/* TAB: Full Topic Detail Knowledge Page (Requirement 6) */}
            {activeTab === 'topic-detail' && selectedTopic && (
              <TopicDetailView
                topic={selectedTopic}
                unitTitle={analysis?.unitTitle || currentDoc.title}
                allDefinitions={definitions}
                allFormulas={formulas}
                externalSources={analysis?.externalSources || []}
                onBack={() => setActiveTab('syllabus')}
                onStartLesson={handleLaunchClassroom}
                onAskDoubt={(prompt) => {
                  setCurrentDoubtPrompt(prompt);
                  setIsDoubtOpen(true);
                }}
              />
            )}

            {/* TAB: Formulas & Definitions */}
            {activeTab === 'formulas' && (
              <FormulasDefinitionsView
                formulas={formulas}
                definitions={definitions}
                onAskDoubtAboutTopic={(prompt) => {
                  setCurrentDoubtPrompt(prompt);
                  setIsDoubtOpen(true);
                }}
              />
            )}

            {/* TAB: Concept Map */}
            {activeTab === 'concept-map' && (
              <ConceptMapView
                nodes={nodes.map(t => ({
                  id: t.topicId || t.id,
                  title: t.title,
                  type: 'topic',
                  shortDesc: t.shortDesc || t.overview,
                  estMinutes: t.estimatedMinutes || 20,
                  dependencies: t.prerequisites || []
                }))}
                onSelectTopicForLesson={(node) => {
                  const target = nodes.find(t => (t.topicId || t.id) === node.id);
                  if (target) handleSelectTopicForDetail(target);
                }}
                onAskDoubtAboutTopic={(prompt) => {
                  setCurrentDoubtPrompt(prompt);
                  setIsDoubtOpen(true);
                }}
              />
            )}

            {/* TAB: Authoritative External Sources (Requirement 16) */}
            {activeTab === 'sources' && (
              <AuthoritativeSourcesView
                documentTitle={currentDoc?.title}
                topics={nodes}
                externalSources={analysis?.externalSources || []}
              />
            )}

            {/* TAB: Progress Tracking (Requirement 21) */}
            {activeTab === 'progress' && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div className="pb-3 border-b border-white/[0.08]">
                  <h2 className="text-2xl font-serif text-[#f7f5f0] tracking-tight">Learning Progress &amp; Mastery</h2>
                  <p className="text-xs text-[#a8a49a] mt-0.5">
                    Track your journey through {currentDoc.title}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-6 rounded-2xl bg-[#13151b] border border-white/[0.08] space-y-2">
                    <p className="text-xs font-mono uppercase text-[#8d897f]">Chapters Completed</p>
                    <p className="text-3xl font-serif text-[#4e9f78]">
                      {progress.completedTopics?.length || 0} / {nodes.length}
                    </p>
                  </div>
                  <div className="p-6 rounded-2xl bg-[#13151b] border border-white/[0.08] space-y-2">
                    <p className="text-xs font-mono uppercase text-[#8d897f]">Estimated Study Time</p>
                    <p className="text-3xl font-serif text-[#c5a880]">
                      {nodes.reduce((acc, t) => acc + (t.estimatedMinutes || 20), 0)} mins
                    </p>
                  </div>
                  <div className="p-6 rounded-2xl bg-[#13151b] border border-white/[0.08] space-y-2">
                    <p className="text-xs font-mono uppercase text-[#8d897f]">Doubts Clarified</p>
                    <p className="text-3xl font-serif text-[#f7f5f0]">
                      {doubts.filter(d => d.sender === 'user').length}
                    </p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#13151b] border border-white/[0.08] space-y-3">
                  <h3 className="text-sm font-serif text-[#f7f5f0]">Sequential Syllabus Completion</h3>
                  <div className="space-y-2">
                    {nodes.map((t, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between">
                        <span className="text-xs text-[#dedad2]">{t.title}</span>
                        <span className="text-xs font-mono text-[#8d897f]">Pages {t.sourcePages?.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCredits(user.role === 'admin' ? 999999 : user.credits);
        }}
      />

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onDocumentUploaded={handleDocumentUploaded}
        credits={credits}
        userRole={currentUser?.role}
      />

      {/* Credit Ledger Modal */}
      <CreditLedgerModal
        isOpen={isLedgerOpen}
        onClose={() => setIsLedgerOpen(false)}
        credits={credits}
        transactions={transactions}
        onAddCredits={(amt) => setCredits(prev => prev + amt)}
      />

      {/* Ask Doubt Drawer */}
      <DoubtAssistantDrawer
        isOpen={isDoubtOpen}
        onClose={() => setIsDoubtOpen(false)}
        doubts={doubts}
        onSendDoubt={handleSendDoubt}
        initialPrompt={currentDoubtPrompt}
        credits={credits}
      />

    </div>
  );
}
