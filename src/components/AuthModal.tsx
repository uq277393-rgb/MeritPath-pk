import React, { useState } from 'react';
import { CheckCircle2, Mail, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type AuthTab = 'login' | 'signup' | 'forgot';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendResetPassword,
    needsEmailVerification,
    firebaseUser,
    resendVerification,
    refreshAuthUser,
    logout,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Enable Email/Password). You can use Continue with Google immediately.';
    }
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
      return 'Incorrect email or password. Please verify your credentials or reset your password.';
    }
    if (raw.includes('auth/user-not-found')) {
      return 'No account found for this email. Switch to Create Account to register.';
    }
    if (raw.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Please Sign In instead.';
    }
    if (raw.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters long.';
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Google sign-in popup was closed before completing authentication.';
    }
    return raw;
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      if (tab === 'login') {
        await loginWithEmail(email, password);
        setInfoMsg('Signed in! If your email is not yet verified, check your inbox to enable cloud sync.');
      } else if (tab === 'signup') {
        await registerWithEmail(name, email, password);
        setInfoMsg('Account created! A verification email has been sent. Verify your email to sync your private student profile.');
      } else {
        await sendResetPassword(email);
        setInfoMsg('Password reset email sent! Check your inbox and spam folder.');
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const ok = await refreshAuthUser();
      if (!ok) {
        setInfoMsg('Email is still unverified. Click the link in your inbox, then check again.');
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Student Account Authentication"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md overflow-hidden">
        <div className="bg-[#0A192F] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Student Portal Access</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Sync your private profile, 5,000 MCQs packs & exam progress
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {needsEmailVerification && firebaseUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Mail className="w-4 h-4" />
                  Verify Your Email Address
                </div>
                <p className="text-xs leading-relaxed">
                  We sent a verification link to <strong>{firebaseUser.email}</strong>. Please confirm it to activate cloud sync for your private profile and MCQ pack progress.
                </p>
              </div>
              {infoMsg && <p className="text-xs text-emerald-700 font-medium">{infoMsg}</p>}
              {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCheckVerification}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  I Have Verified My Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    await resendVerification();
                    setInfoMsg('Verification email resent.');
                  }}
                  className="w-full py-2 px-4 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
                >
                  Resend Verification Link
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="w-full py-2 px-4 text-xs text-slate-500 hover:text-slate-800"
                >
                  Sign out and use another account
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Google Sign-In */}
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-500">or use email</span>
                </div>
              </div>

              {/* Segmented Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    tab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    tab === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('forgot');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    tab === 'forgot' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Reset Password
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {tab === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Hamza Tariq"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                {tab !== 'forgot' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                )}

                {errorMsg && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {errorMsg}
                  </div>
                )}

                {infoMsg && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0A192F] hover:bg-[#112645] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Processing...'
                    : tab === 'login'
                    ? 'Sign In with Email'
                    : tab === 'signup'
                    ? 'Create Student Account'
                    : 'Send Password Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
