import React, { useState, useEffect } from 'react';
import { Sparkles, Plus, BookOpen, Clock, FileText, Coins, Layers } from 'lucide-react';
import { UploadModal } from './UploadModal';
import { AnalysisProgressModal } from './AnalysisProgressModal';
import { CreditLedgerModal } from './CreditLedgerModal';
import { listDocuments, getDocumentAnalysis, analyzeDocument, generateTopicLesson, getCreditBalance } from '../../services/api';

export const Dashboard = ({ onSelectLesson }) => {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  
  const [userCredits, setUserCredits] = useState(100);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedLevel, setSelectedLevel] = useState('college');
  
  const [documents, setDocuments] = useState([]);
  const [activeAnalysisData, setActiveAnalysisData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Fetch initial credits and documents list
  const loadInitialData = async () => {
    try {
      const creditRes = await getCreditBalance('user_default');
      if (creditRes?.currentCredits !== undefined) {
        setUserCredits(creditRes.currentCredits);
      }
    } catch (e) {
      console.warn('Credits load error:', e.message);
    }

    try {
      const docs = await listDocuments();
      if (Array.isArray(docs)) {
        setDocuments(docs);
      }
    } catch (e) {
      console.warn('Documents load error:', e.message);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Called when a PDF file is uploaded
  const handleDocumentUploaded = async (docRes, options) => {
    setIsAnalyzing(true);
    setAnalysisModalOpen(true);
    setSelectedLevel(options.level || 'college');
    setSelectedLanguage(options.language || 'en');

    try {
      const analyzeRes = await analyzeDocument(docRes.documentId, {
        level: options.level || 'college',
        language: options.language || 'en',
        userId: 'user_default'
      });

      setActiveAnalysisData(analyzeRes.analysis);
      // Refresh credits balance
      loadInitialData();
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Called when user clicks an existing document from the dashboard
  const handleInspectDocument = async (doc) => {
    setIsAnalyzing(true);
    setAnalysisModalOpen(true);

    try {
      const res = await getDocumentAnalysis(doc._id);
      setActiveAnalysisData(res.analysis);
    } catch (err) {
      // If not yet analyzed, trigger analysis
      const res = await analyzeDocument(doc._id, {
        level: selectedLevel,
        language: selectedLanguage,
        userId: 'user_default'
      });
      setActiveAnalysisData(res.analysis);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Called when user clicks "Start Lesson" on a specific topic from the syllabus
  const handleLaunchTopicLesson = async (topic) => {
    const documentId = activeAnalysisData?.documentId;
    if (!documentId) return;

    try {
      const result = await generateTopicLesson({
        documentId,
        topicId: topic.topicId,
        level: selectedLevel,
        language: selectedLanguage,
        userId: 'user_default'
      });

      setAnalysisModalOpen(false);
      onSelectLesson(result.data);
      // Refresh credits after topic generation
      loadInitialData();
    } catch (err) {
      alert(`Could not launch lesson: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-200">
      
      {/* Top Header Bar */}
      <header className="border-b border-white/[0.08] bg-zinc-950/80 backdrop-blur-xl px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center font-black text-zinc-950 text-base shadow-lg shadow-cyan-500/20">
            L
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Learnova
              <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                AI Engine
              </span>
            </h1>
          </div>
        </div>

        {/* Right Header Navigation */}
        <div className="flex items-center space-x-3">
          {/* Credit Balance Button */}
          <button
            onClick={() => setLedgerModalOpen(true)}
            className="flex items-center space-x-2 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-mono transition group cursor-pointer"
            title="View Credit Ledger & Pricing"
          >
            <Coins className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
            <span className="text-amber-300 font-bold">{userCredits} Credits</span>
          </button>

          {/* Upload Study PDF Button */}
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold shadow-lg shadow-cyan-500/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-zinc-950" />
            <span>Upload Study PDF</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-white/[0.08] rounded-3xl p-8 relative overflow-hidden shadow-2xl">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <div className="inline-flex items-center space-x-2 bg-zinc-800/80 border border-white/[0.08] text-cyan-400 text-xs font-mono px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Full Document Grounding & Digital Classroom</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Study material analyzed deeply, taught concept-by-concept like a college professor.
            </h2>
            
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload textbook chapters, lecture notes, or code specifications. Learnova reads every page, builds a structured knowledge map, extracts formulas, and teaches each topic with real neural voice narration and synchronized blackboard flow.
            </p>

            <div className="pt-2 flex items-center space-x-4">
              <button
                onClick={() => setUploadModalOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-sm shadow-xl shadow-cyan-500/20 transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-zinc-950" />
                <span>Upload New Study PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Study Materials & Document Hub */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2 tracking-tight">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Study Materials & Document Curriculums</span>
            </h3>
            <span className="text-xs font-mono text-zinc-500">{documents.length} Documents Analyzed</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {documents.length === 0 ? (
              <div className="col-span-2 bg-[#0c0d12] border border-white/[0.08] rounded-3xl p-12 text-center space-y-4">
                <FileText className="w-10 h-10 text-zinc-600 mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">No Study Material Uploaded Yet</h4>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Upload any college textbook chapter, lecture slide notes, or research paper in PDF format to initiate the deep analysis pipeline.
                  </p>
                </div>
                <button
                  onClick={() => setUploadModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold transition inline-flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-zinc-950" />
                  <span>Upload Study PDF</span>
                </button>
              </div>
            ) : (
              documents.map((doc) => (
                <div 
                  key={doc._id}
                  className="bg-zinc-900/80 hover:bg-zinc-900 border border-white/[0.08] hover:border-zinc-700 rounded-3xl p-6 shadow-xl transition-all group flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-mono bg-[#0c0d12] text-zinc-300 px-3 py-1 rounded-lg border border-white/[0.06]">
                        {doc.title || doc.filename}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {doc.filename}
                    </h4>

                    <div className="flex items-center space-x-3 text-xs text-zinc-400 font-mono">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-zinc-500" />
                        {doc.numPages || 1} Pages Extracted
                      </span>
                      <span>•</span>
                      <span>PDF Document</span>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {doc.summary || 'Study material uploaded and ready for topic-by-topic instruction.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-xs text-cyan-400 font-mono font-medium">Knowledge Map Compiled</span>
                    <button
                      onClick={() => handleInspectDocument(doc)}
                      className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/[0.08] text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Inspect Syllabus & Topics</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>

      {/* Upload Modal */}
      <UploadModal 
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onDocumentUploaded={handleDocumentUploaded}
      />

      {/* 11-Stage Deep Analysis & Syllabus Explorer Modal */}
      <AnalysisProgressModal
        isOpen={analysisModalOpen}
        onClose={() => setAnalysisModalOpen(false)}
        analysisData={activeAnalysisData}
        isAnalyzing={isAnalyzing}
        onLaunchTopicLesson={handleLaunchTopicLesson}
      />

      {/* Credit Ledger Modal */}
      <CreditLedgerModal
        isOpen={ledgerModalOpen}
        onClose={() => setLedgerModalOpen(false)}
      />

    </div>
  );
};
