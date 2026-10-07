import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  ArrowRight,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react';
import { loginUser, registerUser, forgotPasswordUser, resetPasswordUser } from '../services/api';

export const AuthModal = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  // Modes: 'login', 'signup', 'forgot', 'reset'
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [role, setRole] = useState('student');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const resetState = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleQuickLogin = async (asAdmin = false) => {
    setIsLoading(true);
    resetState();
    try {
      const emailToUse = asAdmin ? 'admin@learnova.edu' : 'student@learnova.edu';
      const passToUse = asAdmin ? 'admin123' : 'student123';
      const data = await loginUser(emailToUse, passToUse);
      onLoginSuccess(data.user);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check MongoDB Atlas connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    resetState();
    setIsLoading(true);
    try {
      const res = await forgotPasswordUser(email);
      setSuccessMsg(res.message || 'Password reset token generated.');
      if (res.data?.resetToken) {
        setResetToken(res.data.resetToken);
        setAuthMode('reset');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to request reset token');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    resetState();
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await resetPasswordUser(email, resetToken, newPassword);
      setSuccessMsg('Password reset successful! Please sign in with your new password.');
      setAuthMode('login');
      setPassword(newPassword);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetState();

    if (authMode === 'signup') {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.');
        return;
      }
    }

    setIsLoading(true);

    try {
      let data;
      if (authMode === 'signup') {
        data = await registerUser(name, email, password, role);
      } else {
        data = await loginUser(email, password);
      }
      onLoginSuccess(data.user);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      
      {/* Background ambient radial gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px]" />
      </div>

      {/* Floating Frosted Glass Card */}
      <div className="relative w-full max-w-md rounded-3xl bg-[#12141b] border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.85)] p-7 md:p-8 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        
        {/* Subtle top edge glow */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#c5a880]/30 to-transparent" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl text-[#8d897f] hover:text-[#f7f5f0] hover:bg-white/[0.04] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#181b24] border border-white/[0.08] flex items-center justify-center font-serif text-[#c5a880] text-base shadow-inner">
            L
          </div>
          <div>
            <h2 className="text-xl font-serif text-[#f7f5f0] tracking-tight flex items-center gap-2">
              Learnova
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#c5a880]/10 border border-[#c5a880]/25 text-[#c5a880] uppercase">
                Collegiate
              </span>
            </h2>
            <p className="text-xs text-[#8d897f]">
              {authMode === 'signup' && 'Create your university learning workspace'}
              {authMode === 'login' && 'Sign in to access your courseware & credits'}
              {authMode === 'forgot' && 'Reset your account security credentials'}
              {authMode === 'reset' && 'Create a new secure password'}
            </p>
          </div>
        </div>

        {/* Segmented Mode Switcher (Sign In vs Create Account) */}
        {(authMode === 'login' || authMode === 'signup') && (
          <div className="grid grid-cols-2 p-1 mb-5 rounded-2xl bg-[#090a0d] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => { resetState(); setAuthMode('login'); }}
              className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'login'
                  ? 'bg-[#c5a880] text-[#090a0d] shadow-md'
                  : 'text-[#8d897f] hover:text-[#f7f5f0]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { resetState(); setAuthMode('signup'); }}
              className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-[#c5a880] text-[#090a0d] shadow-md'
                  : 'text-[#8d897f] hover:text-[#f7f5f0]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Quick Demo Switcher (Login mode only) */}
        {authMode === 'login' && (
          <div className="mb-5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#8d897f] mb-2 flex items-center justify-between">
              <span>One-Click Collegiate Sign-In</span>
              <span className="text-[#4e9f78]">Verified</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin(true)}
                disabled={isLoading}
                className="p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-[#c5a880]/30 text-left transition group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[#c5a880] flex items-center gap-1.5 font-serif">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#c5a880]" />
                    Admin
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8d897f] group-hover:translate-x-0.5 transition" />
                </div>
                <p className="text-[10px] text-[#8d897f] font-mono truncate">admin@learnova.edu</p>
                <span className="text-[9px] text-[#4e9f78] font-mono mt-0.5 block">Unlimited Access</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin(false)}
                disabled={isLoading}
                className="p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] hover:border-[#c5a880]/30 text-left transition group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[#dedad2] flex items-center gap-1.5 font-serif">
                    <GraduationCap className="w-3.5 h-3.5 text-[#c5a880]" />
                    Student
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8d897f] group-hover:translate-x-0.5 transition" />
                </div>
                <p className="text-[10px] text-[#8d897f] font-mono truncate">student@learnova.edu</p>
                <span className="text-[9px] text-[#c5a880] font-mono mt-0.5 block">100 Free Credits</span>
              </button>
            </div>
          </div>
        )}

        {/* Success Banner */}
        {successMsg && (
          <div className="p-3 mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Banner with subtle red glow */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Core Form (Login / Signup) */}
        {(authMode === 'login' || authMode === 'signup') && (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authMode === 'signup' && (
              <div>
                <label className="text-[11px] font-mono text-zinc-400 block mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Prof. Christopher Vance"
                    className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-mono text-zinc-400 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="scholar@university.edu"
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-mono text-zinc-400">Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { resetState(); setAuthMode('forgot'); }}
                    className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 transition cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'signup' ? 'Min. 8 characters' : 'Enter password'}
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-11 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-zinc-500 hover:text-zinc-300 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authMode === 'signup' && (
                <p className={`text-[10px] font-mono mt-1 ${password.length >= 8 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {password.length >= 8 ? '✓ Password meets 8-character minimum' : '• Minimum 8 characters required'}
                </p>
              )}
            </div>

            {authMode === 'signup' && (
              <div className="pt-1">
                <label className="text-[11px] font-mono text-zinc-400 block mb-1">Account Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 px-3 rounded-xl border text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === 'student'
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                        : 'bg-zinc-950/60 border-white/[0.08] text-zinc-400'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    Student (100 cr)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`py-2 px-3 rounded-xl border text-xs font-mono font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === 'admin'
                        ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                        : 'bg-zinc-950/60 border-white/[0.08] text-zinc-400'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Instructor / Admin
                  </button>
                </div>
              </div>
            )}

            {/* Bronze CTA button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-bronze w-full mt-4 font-semibold rounded-2xl py-3 hover:scale-[1.01] active:scale-[0.99] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#090a0d]" />
                  <span>Connecting to Learnova...</span>
                </>
              ) : (
                <>
                  <span>{authMode === 'signup' ? 'Create Account & Claim 100 Credits' : 'Sign In to Classroom'}</span>
                  <ArrowRight className="w-4 h-4 text-[#090a0d]" />
                </>
              )}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {authMode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-3.5">
            <div>
              <label className="text-[11px] font-mono text-zinc-400 block mb-1">Registered Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="scholar@university.edu"
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-zinc-950 font-semibold rounded-2xl py-3 hover:scale-[1.01] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Request Password Reset Token</span>}
            </button>

            <button
              type="button"
              onClick={() => { resetState(); setAuthMode('login'); }}
              className="w-full py-2 text-xs font-mono text-zinc-400 hover:text-white transition"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {/* RESET PASSWORD FORM */}
        {authMode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div>
              <label className="text-[11px] font-mono text-zinc-400 block mb-1">Reset Token</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="rst_..."
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-zinc-400 block mb-1">New Password (Min 8 chars)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-3.5" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full bg-zinc-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-zinc-950 font-semibold rounded-2xl py-3 hover:scale-[1.01] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Update Password &amp; Sign In</span>}
            </button>

            <button
              type="button"
              onClick={() => { resetState(); setAuthMode('login'); }}
              className="w-full py-2 text-xs font-mono text-zinc-400 hover:text-white transition"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
