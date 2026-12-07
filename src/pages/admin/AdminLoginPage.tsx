import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { PageMeta } from '../../components/common/PageMeta';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const {
    user,
    authReady,
    isAdmin,
    verificationPending,
    authError,
    clearAuthError,
    signInWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationAndProfile,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [authReady, isAdmin, navigate]);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();

    if (!email.trim()) {
      setLocalError('Please enter your administrator email address.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(email, password, rememberMe);
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Unable to sign in.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Unable to sign in with Google.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();

    if (!email.trim()) {
      setLocalError('Please enter your administrator email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setStatusMessage(
        'Password reset link sent. Check your inbox (and spam folder) to update your password.',
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Unable to send password reset email.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setLocalError(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setStatusMessage(
        'Verification email sent. Open the link in your inbox, then click "I Verified My Email".',
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Unable to resend verification email.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    setLocalError(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      await refreshVerificationAndProfile();
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Email is not verified yet. Please check your inbox and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeError = localError || authError;

  return (
    <>
      <PageMeta
        title="Admin Login | Prith Infotech – Sale and Service"
        description="Authorized administrator portal for Prith Infotech – Sale and Service."
      />

      <div className="min-h-screen bg-navy-hero flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-5xl flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Website</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B99FF]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Authorized Admin Access Only</span>
          </span>
        </div>

        <main className="my-8 mx-auto w-full max-w-md">
          <div className="rounded-2xl bg-white border border-[#DCE7F8] shadow-2xl overflow-hidden blue-glow-frame">
            <div className="bg-[#061A3A] px-6 py-6 text-center border-b border-white/10">
              <div className="flex justify-center mb-3">
                <BrandLogo variant="dark-bg" />
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                {verificationPending
                  ? 'Verify Administrator Email'
                  : mode === 'reset'
                    ? 'Reset Admin Password'
                    : 'Prith Infotech Admin Panel'}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-blue-100/80">
                {verificationPending
                  ? 'Email verification is required before activating admin permissions.'
                  : mode === 'reset'
                    ? 'Enter your authorized admin email to receive a reset link.'
                    : 'Sign in with your authorized administrator credentials.'}
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              {activeError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#F20D20]/30 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-[#F20D20]"
                >
                  {activeError}
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-[#087BFF]/35 bg-[#F4F8FF] px-4 py-3 text-xs sm:text-sm font-medium text-[#061A3A] flex items-start gap-2.5"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-[#087BFF] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{statusMessage}</span>
                </div>
              )}

              {verificationPending && user ? (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Signed in as{' '}
                    <span className="font-semibold text-[#061A3A]">
                      {user.email}
                    </span>
                    . Please verify your email address to activate your admin
                    session, or sign in with Google if your Google email matches.
                  </p>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCheckVerified}
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white btn-blue-glow cursor-pointer disabled:opacity-70"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>I Verified My Email</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResendVerification}
                      disabled={submitting}
                      className="w-full rounded-full border border-[#DCE7F8] bg-[#F4F8FF] px-5 py-2.5 text-sm font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer disabled:opacity-70"
                    >
                      Resend Verification Email
                    </button>

                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#F20D20] py-1 cursor-pointer"
                    >
                      Sign Out &amp; Switch Account
                    </button>
                  </div>
                </div>
              ) : mode === 'reset' ? (
                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Admin Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#087BFF]"
                        aria-hidden="true"
                      />
                      <input
                        id="reset-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@example.com"
                        className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-4 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-red-gradient cursor-pointer disabled:opacity-70"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Send Password Reset Link</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setLocalError(null);
                      setStatusMessage(null);
                    }}
                    className="w-full text-center text-xs font-semibold text-[#087BFF] hover:underline cursor-pointer"
                  >
                    Back to Admin Login
                  </button>
                </form>
              ) : (
                <>
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="admin-login-email"
                        className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                      >
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#087BFF]"
                          aria-hidden="true"
                        />
                        <input
                          id="admin-login-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter admin email"
                          className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-4 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="admin-login-password"
                          className="block text-sm font-semibold text-[#061A3A]"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setMode('reset');
                            setLocalError(null);
                            setStatusMessage(null);
                          }}
                          className="text-xs font-semibold text-[#087BFF] hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#087BFF]"
                          aria-hidden="true"
                        />
                        <input
                          id="admin-login-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter admin password"
                          className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-10 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#061A3A] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-[#DCE7F8] text-[#087BFF] focus:ring-[#087BFF]"
                      />
                      <span>Keep me signed in on this device</span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-red-gradient cursor-pointer disabled:opacity-70"
                    >
                      {submitting && (
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                      )}
                      <span>Sign In to Admin Panel</span>
                    </button>
                  </form>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-[#DCE7F8]" />
                    <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Or
                    </span>
                    <div className="flex-grow border-t border-[#DCE7F8]" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-[#DCE7F8] bg-[#F4F8FF]/70 hover:bg-[#F4F8FF] hover:border-[#087BFF]/50 px-5 py-2.5 text-sm font-semibold text-[#061A3A] transition-colors cursor-pointer disabled:opacity-70"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Sign In with Google</span>
                  </button>
                </>
              )}

              <p className="pt-2 text-center text-[11px] text-slate-500">
                Public registration is disabled. New admins must be added by a
                Super Admin.
              </p>
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-blue-200/70">
          Prith Infotech – Sale and Service &middot; Secure Admin Portal
        </footer>
      </div>
    </>
  );
}
