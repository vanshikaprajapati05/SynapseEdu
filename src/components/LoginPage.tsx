import React, { useState } from 'react';
import { 
  Sparkles, 
  GraduationCap, 
  School, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  KeyRound,
  BookOpen
} from 'lucide-react';
import { AuthUser, UserRole } from '../types/auth';
import { 
  signInWithEmail, 
  signUpWithEmail, 
  formatAuthError 
} from '../services/authService';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  // Mode: 'signin' or 'signup'
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('teacher');
  const [courseCode, setCourseCode] = useState('CS 201');
  const [courseTitle, setCourseTitle] = useState('Data Structures & Algorithms');
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Quick fill helper for presentation testing
  const handleQuickFill = (role: UserRole) => {
    setError(null);
    if (role === 'teacher') {
      setEmail('prof.rajeshkothari@gmail.com');
      setPassword('teacher@2026');
      setName('Prof. Rajesh Kothari');
      setSelectedRole('teacher');
    } else {
      setEmail('aravsharma89@gmail.com');
      setPassword('student@2026');
      setName('Aarav Sharma');
      setSelectedRole('student');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!cleanPassword) {
      setError('Please enter your password.');
      return;
    }

    if (cleanPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (authMode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setIsLoading(true);

    try {
      if (authMode === 'signup') {
        const user = await signUpWithEmail(
          cleanEmail,
          cleanPassword,
          name.trim(),
          selectedRole,
          courseCode,
          courseTitle
        );
        setSuccessNotice('Account created successfully! Redirecting...');
        setTimeout(() => onLogin(user), 400);
      } else {
        // Sign in
        try {
          const user = await signInWithEmail(cleanEmail, cleanPassword);
          onLogin(user);
        } catch (signInErr: unknown) {
          const errorCode = (signInErr as { code?: string })?.code;
          // If demo accounts are attempted before sign up, auto-register them seamlessly
          if (
            (errorCode === 'auth/user-not-found' || errorCode === 'auth/invalid-credential') &&
            (cleanEmail.includes('prof.rajeshkothari') || cleanEmail.includes('aravsharma89'))
          ) {
            const autoRole: UserRole = cleanEmail.includes('prof') ? 'teacher' : 'student';
            const autoName = cleanEmail.includes('prof') ? 'Prof. Rajesh Kothari' : 'Aarav Sharma';
            const user = await signUpWithEmail(
              cleanEmail,
              cleanPassword,
              autoName,
              autoRole,
              'CS 201',
              'Data Structures & Algorithms'
            );
            onLogin(user);
            return;
          }
          throw signInErr;
        }
      }
    } catch (err: unknown) {
      console.error('Auth error:', err);
      setError(formatAuthError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-cyan-600/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md z-10 space-y-6">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-indigo-400 font-medium shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>AI-Driven Learning Analytics & Classroom Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Synapse<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Edu</span>
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Secure cloud portal for university faculty and students with real-time computer vision telemetry
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#0E1526] border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 space-y-5 backdrop-blur-xl">
          
          {/* Sign In vs Sign Up Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800/80">
            <button
              type="button"
              onClick={() => { setAuthMode('signin'); setError(null); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setError(null); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* If Sign Up: Full Name */}
            {authMode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prof. Rajesh Kothari or Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={authMode === 'signup'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                placeholder="name@university.edu or user@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Password</span>
                </label>
                {authMode === 'signup' && (
                  <span className="text-[10px] text-slate-500">Min 6 characters</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* If Sign Up: Role Selection */}
            {authMode === 'signup' && (
              <div className="space-y-2 pt-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Select Your Account Role:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('teacher')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedRole === 'teacher'
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <School className="w-4 h-4 text-indigo-400 mb-1" />
                    <div className="text-xs font-bold text-white">Faculty / Teacher</div>
                    <div className="text-[10px] text-slate-400">Classroom Analytics</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('student')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedRole === 'student'
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 text-cyan-400 mb-1" />
                    <div className="text-xs font-bold text-white">Student</div>
                    <div className="text-[10px] text-slate-400">Learning Portal & AI</div>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <span>Authenticating with Firebase...</span>
              ) : authMode === 'signup' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account & Enter</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>
          </form>

          {/* Quick-Fill Demo Shortcuts */}
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-slate-300">
                <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                Quick-Fill Demo Credentials:
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('teacher')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[11px] text-slate-300 hover:text-white text-left cursor-pointer transition-colors"
              >
                <div className="font-semibold text-white">Teacher Demo</div>
                <div className="text-[10px] text-slate-500 font-mono truncate">prof.rajeshkothari...</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('student')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[11px] text-slate-300 hover:text-white text-left cursor-pointer transition-colors"
              >
                <div className="font-semibold text-white">Student Demo</div>
                <div className="text-[10px] text-slate-500 font-mono truncate">aravsharma89...</div>
              </button>
            </div>
          </div>

        </div>

        {/* Security & Cloud Badge */}
        <div className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Secured via Google Firebase Authentication & Cloud Firestore</span>
        </div>

      </div>
    </div>
  );
};
