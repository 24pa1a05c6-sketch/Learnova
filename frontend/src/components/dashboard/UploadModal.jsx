import React, { useState } from 'react';
import { UploadCloud, FileText, Sparkles, AlertCircle, Loader2, Globe, GraduationCap, Coins } from 'lucide-react';
import { uploadPDFDocument } from '../../services/api';

export const UploadModal = ({ isOpen, onClose, onDocumentUploaded }) => {
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState('college');
  const [language, setLanguage] = useState('en');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      if (dropped.type === 'application/pdf' || dropped.name.endsWith('.pdf')) {
        setFile(dropped);
        setError(null);
      } else {
        setError('Please select a valid PDF document.');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please attach a PDF document to begin deep academic analysis.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // 1. Upload & Extract Page-Aware PDF
      const docRes = await uploadPDFDocument(file);

      setIsUploading(false);
      onClose();
      // Pass uploaded document to trigger deep 11-stage analysis modal
      onDocumentUploaded(docRes, { level, language });
    } catch (err) {
      console.error('Upload Error:', err);
      setError(err.message || 'Failed to process document');
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/[0.08] rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shadow-inner">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base tracking-tight">Upload Study Material</h3>
              <p className="text-xs text-zinc-400">Deep structural extraction & multi-topic syllabus compilation</p>
            </div>
          </div>
          <button 
            disabled={isUploading}
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-2 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-center space-x-2.5 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Drag & Drop Area */}
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer flex flex-col items-center justify-center space-y-2 ${
            file 
              ? 'border-cyan-500/40 bg-cyan-950/20' 
              : 'border-white/[0.08] hover:border-zinc-700 bg-[#0c0d12]'
          }`}
        >
          <input 
            type="file" 
            accept=".pdf" 
            onChange={handleFileSelect}
            className="hidden"
            id="pdf-upload-input"
            disabled={isUploading}
          />
          <label htmlFor="pdf-upload-input" className="cursor-pointer w-full flex flex-col items-center">
            {file ? (
              <>
                <FileText className="w-10 h-10 text-cyan-400 mb-1" />
                <p className="text-sm font-semibold text-white truncate max-w-[280px]">{file.name}</p>
                <p className="text-xs font-mono text-zinc-400 mt-0.5">{(file.size / (1024 * 1024)).toFixed(2)} MB • PDF Document</p>
              </>
            ) : (
              <>
                <UploadCloud className="w-10 h-10 text-zinc-400 mb-1" />
                <p className="text-sm font-semibold text-zinc-200">Drag & drop your study PDF here, or <span className="text-cyan-400 hover:underline">browse</span></p>
                <p className="text-xs text-zinc-500 mt-1">Supports lecture notes, textbooks, and research papers (up to 30MB)</p>
              </>
            )}
          </label>
        </div>

        {/* Level & Language Selection Controls */}
        <div className="grid grid-cols-2 gap-4">
          
          {/* Learning Level */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              Target Learning Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              disabled={isUploading}
              className="w-full bg-[#0c0d12] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/50 font-mono"
            >
              <option value="beginner">Beginner (Intuition & Metaphors)</option>
              <option value="college">College (Rigorous Technical Depth)</option>
              <option value="advanced">Advanced (Deep Research & Edge Cases)</option>
            </select>
          </div>

          {/* Teaching Language */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              Teacher Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isUploading}
              className="w-full bg-[#0c0d12] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/50 font-mono"
            >
              <option value="en">English (Calm College Teacher Voice)</option>
              <option value="hi">Hindi (Natural Academic Hindi)</option>
              <option value="te">Telugu (Native Academic Telugu)</option>
            </select>
          </div>

        </div>

        {/* Cost Transparency Notice */}
        <div className="bg-[#0c0d12] border border-white/[0.08] rounded-xl p-3 flex items-center justify-between text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Coins className="w-3.5 h-3.5" />
            <span>Analysis Cost: ~8-12 Credits</span>
          </div>
          <span className="text-[11px] text-zinc-500">Requires Confirmation</span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2 border-t border-white/[0.08]">
          <button
            disabled={isUploading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={isUploading || !file}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-zinc-950 text-xs font-bold shadow-lg shadow-cyan-500/20 transition flex items-center gap-2 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-zinc-950" />
                <span>Study & Analyze Material</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
