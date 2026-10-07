import React, { useState } from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Eye, 
  EyeOff, 
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { loginUser, registerUser } from '../../services/api';

export const AuthPage = ({
  initialMode = 'login',
  onLoginSuccess = () => {},
  onBackToWorkspace = () => {}
}) => {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('student');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isPasswordTooShort = password.length > 0 && password.length < 8;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (mode === 'signup' && (!name || name.trim().length < 2)) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      if (mode === 'login') {
        const data = await loginUser(email.trim(), password);
        setSuccessMsg('Successfully authenticated. Loading workspace...');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 350);
      } else {
        const data = await registerUser(name.trim(), email.trim(), password, role);
        setSuccessMsg('Account created with 100 free credits! Loading workspace...');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 400);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async (roleType) => {
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);
    const demoEmail = roleType === 'admin' ? 'admin@learnova.edu' : 'student@learnova.edu';
    const demoPass = roleType === 'admin' ? 'admin123' : 'student123';

    try {
      const data = await loginUser(demoEmail, demoPass);
      setSuccessMsg(`Welcome, ${data.user.name}!`);
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 300);
    } catch (err) {
      setErrorMsg(err.message || 'Demo login failed. Please ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen bg-[#08090d] text-[#f4f4f5] font-sans flex flex-col justify-between items-center px-4 py-8 relative overflow-hidden select-none"
      style={{
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(6, 182, 212, 0.08), transparent 70%)'
      }}
    >
      {/* Subtle Ambient Radial Lighting Blobs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Brand Bar */}
      <header className="w-full max-w-5xl flex items-center justify-between z-10">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onBackToWorkspace}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <GraduationCap className="w-5 h-5 text-zinc-950 font-bold" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white">Learnova</span>
              <span className="text-[10px] font-mono uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.2 rounded font-bold">AI</span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400">Pedagogical Classroom &amp; Study Engine</p>
          </div>
        </div>

        <button
          onClick={onBackToWorkspace}
          className="text-xs font-mono text-zinc-400 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-zinc-900 border border-transparent hover:border-white/[0.08] transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Workspace</span>
        </button>
      </header>

      {/* Main Frosted Auth Card */}
      <main className="w-full flex items-center justify-center my-6 z-10">
        <div className="backdrop-blur-3xl bg-zinc-900/50 border border-white/[0.08] shadow-2xl rounded-3xl p-8 sm:p-10 max-w-md w-full relative space-y-6">
          
          {/* Subtle Top Gradient Ribbon */}
          <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

          {/* Heading */}
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {mode === 'login' ? 'Welcome Back to Class' : 'Create Your Study Account'}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {mode === 'login' 
                ? 'Sign in to access your course notes, neural voice lessons, and blackboard traces.'
                : 'Join Learnova to turn any PDF into an authentic step-by-step personalized lecture.'}
            </p>
          </div>

          {/* Tab Switcher: [ Sign In | Create Account ] */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-950/80 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'login'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setErrorMsg(''); }}
              className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>Create Account</span>
            </button>
          </div>

          {/* Error & Success Badges */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name (Sign Up only) */}
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Chen"
                  className="w-full px-4 py-3 rounded-2xl bg-zinc-950/80 border border-white/10 focus:border-cyan-400 focus:outline-none text-[#f4f4f5] text-xs transition placeholder:text-zinc-600 font-sans"
                />
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>Academic Email</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full px-4 py-3 rounded-2xl bg-zinc-950/80 border border-white/10 focus:border-cyan-400 focus:outline-none text-[#f4f4f5] text-xs transition placeholder:text-zinc-600 font-sans"
              />
            </div>

            {/* Password with Eye Toggle */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Password</span>
                </label>
                {isPasswordTooShort && (
                  <span className="text-[10px] font-mono text-amber-400">At least 8 chars needed</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full px-4 py-3 pr-11 rounded-2xl bg-zinc-950/80 border ${
                    isPasswordTooShort ? 'border-amber-400/60' : 'border-white/10'
                  } focus:border-cyan-400 focus:outline-none text-[#f4f4f5] text-xs transition placeholder:text-zinc-600 font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1 cursor-pointer transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Role Switcher (Sign Up only) */}
            {mode === 'signup' && (
              <div className="space-y-1.5 pt-1">
                <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === 'student'
                        ? 'border-cyan-400/60 bg-cyan-500/10 text-cyan-300'
                        : 'border-white/[0.08] bg-zinc-950/60 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Student (100 Cr)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === 'admin'
                        ? 'border-indigo-400/60 bg-indigo-500/10 text-indigo-300'
                        : 'border-white/[0.08] bg-zinc-950/60 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Instructor (Full)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-xs tracking-wide shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Free Student Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Evaluation Accounts */}
          <div className="pt-4 border-t border-white/[0.06] space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-zinc-400">
              <span>Quick Evaluator Access:</span>
              <span className="text-cyan-400 font-bold">1-Click Sign In</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                disabled={isLoading}
                className="py-2 px-3 rounded-xl bg-zinc-950/80 hover:bg-zinc-800 border border-white/[0.08] hover:border-cyan-500/30 text-xs font-medium text-zinc-300 hover:text-white transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Student Demo</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                disabled={isLoading}
                className="py-2 px-3 rounded-xl bg-zinc-950/80 hover:bg-zinc-800 border border-white/[0.08] hover:border-indigo-500/30 text-xs font-medium text-zinc-300 hover:text-white transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Admin Demo</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs font-mono text-zinc-400 space-y-1 z-10">
        <p>Learnova • Strictly Isolated Per-User Credit Ledger &amp; Grounded Pedagogical Synthesis</p>
      </footer>
    </div>
  );
};
