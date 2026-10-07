import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  X,
  Sparkles,
  Coins,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Terminal
} from 'lucide-react';
import { uploadPDFDocument, analyzeDocument } from '../services/api';

const ANALYSIS_STEPS = [
  'Reading pages & validating document geometry',
  'Analyzing document structure & heading hierarchy',
  'Identifying units & core sequential chapters',
  'Detecting topics and subtopics from text',
  'Extracting formal academic definitions',
  'Extracting governing formulas & invariants',
  'Identifying worked examples & case studies',
  'Synthesizing concept relationship graph',
  'Compiling personalized pedagogical teaching plan'
];

export const UploadModal = ({
  isOpen,
  onClose,
  onDocumentUploaded,
  credits = 100,
  userRole = 'student'
}) => {
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const estimatedCost = userRole === 'admin' ? 0 : 15;

  const handleFileChange = (e) => {
    setErrorMsg('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setErrorMsg('Please select a valid PDF document.');
        return;
      }
      setSelectedFile(file);
      setFileName(file.name);
    }
  };

  const handleProcessUpload = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select a PDF file first.');
      return;
    }

    if (userRole !== 'admin' && credits < estimatedCost) {
      setErrorMsg(`Insufficient credits. You need ${estimatedCost} credits to analyze this document.`);
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');
    setCurrentStepIndex(0);

    // Progressive step indicator
    const stepInterval = setInterval(() => {
      setCurrentStepIndex(prev => {
        if (prev < ANALYSIS_STEPS.length - 2) return prev + 1;
        return prev;
      });
    }, 1800);

    try {
      // 1. Upload PDF
      setCurrentStepIndex(0);
      const uploadedDoc = await uploadPDFDocument(selectedFile);

      // 2. Trigger Deep Analysis (The uploaded PDF is the absolute ground truth)
      setCurrentStepIndex(2);
      const analysisResult = await analyzeDocument(uploadedDoc.documentId, {
        level: 'college',
        language: 'en',
        skipCreditDeduction: userRole === 'admin',
        force: true
      });

      clearInterval(stepInterval);
      setCurrentStepIndex(ANALYSIS_STEPS.length - 1);

      const newDoc = {
        id: uploadedDoc.documentId,
        title: analysisResult.title || analysisResult.unitTitle || fileName.replace(/\.[^/.]+$/, ''),
        fileName: selectedFile.name,
        pagesProcessed: uploadedDoc.pageCount || analysisResult.pageCount || 1,
        extractedDate: 'Today',
        topicsCount: analysisResult.topics?.length || 5,
        defsCount: analysisResult.definitions?.length || 0,
        formulasCount: analysisResult.formulas?.length || 0,
        summary: analysisResult.documentOverview || 'Deep academic analysis completed based exclusively on the uploaded study material.',
        subject: analysisResult.subject || 'Academic Study Material',
        analysis: analysisResult
      };

      setTimeout(() => {
        setIsProcessing(false);
        onDocumentUploaded(newDoc, estimatedCost);
        onClose();
      }, 800);

    } catch (err) {
      clearInterval(stepInterval);
      setIsProcessing(false);
      console.error('[Upload Error]:', err);
      setErrorMsg(err.message || 'Failed to analyze the uploaded PDF. Please ensure the document is clear and readable.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#12141b] border border-white/[0.08] p-6 shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden">
        
        {/* Subtle ambient warm glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#c5a880]/[0.06] rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] shadow-inner">
              <UploadCloud className="w-5 h-5 text-[#c5a880]" />
            </div>
            <div>
              <h2 className="text-base font-serif text-[#f7f5f0] tracking-tight">Upload Study Document</h2>
              <p className="text-xs text-[#8d897f]">Ground your AI teacher exclusively on your syllabus PDF</p>
            </div>
          </div>
          {!isProcessing && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#8d897f] hover:text-[#f7f5f0] hover:bg-white/[0.04] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="py-5 space-y-4 relative z-10">
          
          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Analysis Notice</p>
                <p className="mt-0.5 text-rose-300/90">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Processing State with Step Progression */}
          {isProcessing ? (
            <div className="py-5 px-4 rounded-2xl bg-[#090a0d] border border-white/[0.06] space-y-4 font-mono">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                <div className="flex items-center gap-2 text-xs text-[#c5a880] font-semibold">
                  <Terminal className="w-4 h-4 text-[#c5a880]" />
                  <span>learnova-analysis-pipeline</span>
                </div>
                <span className="text-[10px] text-[#8d897f] font-mono">
                  [{String(currentStepIndex + 1).padStart(2, '0')}/{String(ANALYSIS_STEPS.length).padStart(2, '0')}]
                </span>
              </div>

              {/* Progress Steps Checklist */}
              <div className="space-y-1.5 pt-1">
                {ANALYSIS_STEPS.map((step, idx) => {
                  const isDone = idx < currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${
                        isDone
                          ? 'text-[#4e9f78]'
                          : isCurrent
                          ? 'text-[#c5a880] font-semibold'
                          : 'text-[#504d46]'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4e9f78] shrink-0" />
                      ) : isCurrent ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#c5a880] shrink-0 animate-spin" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-white/10 shrink-0" />
                      )}
                      <span className="truncate">{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* File Selector Area */
            <div>
              <label
                htmlFor="pdf-upload"
                className={`flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition cursor-pointer text-center group ${
                  selectedFile
                    ? 'border-[#c5a880]/50 bg-[#c5a880]/[0.05]'
                    : 'border-white/[0.08] hover:border-[#c5a880]/40 bg-[#090a0d]'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#c5a880]/10 border border-[#c5a880]/20 flex items-center justify-center text-[#c5a880] group-hover:scale-105 transition duration-200 mb-3 shadow-inner">
                  {selectedFile ? <FileText className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
                </div>
                <span className="text-sm font-semibold text-[#f7f5f0]">
                  {fileName ? fileName : 'Choose your study PDF or textbook'}
                </span>
                <span className="text-xs text-[#8d897f] mt-1">
                  Supports course notes, syllabus units, or academic slides (up to 30MB)
                </span>
                <input
                  id="pdf-upload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {/* Resource Cost Indicator */}
              <div className="mt-4 p-3.5 rounded-xl bg-[#090a0d] border border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#a8a49a]">
                  <Coins className="w-4 h-4 text-[#c5a880]" />
                  <span>Estimated Analysis Cost</span>
                </div>
                <div className="text-xs font-mono font-bold text-[#f7f5f0]">
                  {userRole === 'admin' ? (
                    <span className="text-[#4e9f78] font-semibold">0 credits (Admin Exempt)</span>
                  ) : (
                    <span className="text-[#c5a880]">{estimatedCost} Credits</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {!isProcessing && (
          <div className="pt-4 border-t border-white/[0.06] flex items-center justify-end gap-3 relative z-10">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8d897f] hover:text-[#f7f5f0] hover:bg-white/[0.04] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleProcessUpload}
              disabled={!selectedFile}
              className="btn-bronze px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg transition flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-4 h-4 fill-current" />
              <span>Deep Analyze Document</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
