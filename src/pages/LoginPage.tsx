import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { AtmosphericBackground } from '../components/layout/AtmosphericBackground';
import { useAuth } from '../hooks/useAuth';
import { getRememberSessionPreference } from '../services/supabase';

type AuthViewMode = 'signin' | 'forgot' | 'recovery';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const {
    user,
    loading,
    isRecoveryMode,
    isConfigured,
    signIn,
    sendPasswordReset,
    updatePassword,
    clearRecoveryMode,
  } = useAuth();

  const [mode, setMode] = useState<AuthViewMode>(() =>
    searchParams.get('mode') === 'recovery' ? 'recovery' : 'signin'
  );
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [rememberSession, setRememberSession] = useState<boolean>(() =>
    getRememberSessionPreference()
  );

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const redirectTarget =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  // Switch into password update view automatically if Supabase emits PASSWORD_RECOVERY
  useEffect(() => {
    if (isRecoveryMode) {
      setMode('recovery');
      setErrorMessage(null);
      setStatusMessage('Recovery key verified. Choose a new password for your archive.');
    }
  }, [isRecoveryMode]);

  // Redirect authenticated users away from login unless completing password recovery
  useEffect(() => {
    if (!loading && user && !isRecoveryMode && mode !== 'recovery') {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, loading, isRecoveryMode, mode, navigate, redirectTarget]);

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email, password, rememberSession);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    navigate(redirectTarget, { replace: true });
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!email.trim()) {
      setErrorMessage('Enter your account email to receive a reset link.');
      return;
    }

    setSubmitting(true);
    const { error } = await sendPasswordReset(email);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    setStatusMessage(
      'If that email belongs to your archive, a password reset link has been dispatched.'
    );
  };

  const handleUpdatePassword = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (password.length < 8) {
      setErrorMessage('Your new password should be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setStatusMessage('Password updated. Entering your sanctuary...');
    navigate('/dashboard', { replace: true });
  };

  const switchMode = (nextMode: AuthViewMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setStatusMessage(null);
    setPassword('');
    setConfirmPassword('');
    if (nextMode !== 'recovery') {
      clearRecoveryMode();
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden px-5 py-6 sm:px-10 sm:py-8">
      <AtmosphericBackground variant="sanctuary" />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#A99BFF]/20 bg-[#19152E]/55 px-4 py-2 font-mono text-xs tracking-[0.14em] text-[#F1E8D5]/80 backdrop-blur-md transition-colors hover:border-[#8DEBFF]/45 hover:text-[#F1E8D5]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#A99BFF]" />
          Return to Entrance
        </Link>

        <span className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-[#8DEBFF]/70 sm:inline">
          Gate // Private Access Only
        </span>
      </header>

      {/* Main Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center py-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="dream-panel w-full rounded-3xl p-7 sm:p-9"
        >
          {/* Header */}
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A99BFF]/30 bg-[#19152E]/80 shadow-[0_0_24px_rgba(169,155,255,0.18)]">
              {mode === 'signin' ? (
                <Lock className="h-5 w-5 text-[#A99BFF]" />
              ) : (
                <KeyRound className="h-5 w-5 text-[#8DEBFF]" />
              )}
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8DEBFF]/85">
              {mode === 'signin' && 'Archive Keycard'}
              {mode === 'forgot' && 'Memory Key Recovery'}
              {mode === 'recovery' && 'Reset Archive Key'}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#F1E8D5]">
              {mode === 'signin' && 'Unlock Little Archive'}
              {mode === 'forgot' && 'Reset Password'}
              {mode === 'recovery' && 'Choose a New Password'}
            </h1>
            <p className="mt-1.5 text-sm text-[#F1E8D5]/65">
              {mode === 'signin' &&
                'This is a private sanctuary. Sign in with your personal credentials.'}
              {mode === 'forgot' &&
                'Enter your email address and we will send a recovery link.'}
              {mode === 'recovery' &&
                'Enter a new password to secure your journal.'}
            </p>
          </div>

          {/* Supabase configuration warning (if .env not yet set) */}
          {!isConfigured && (
            <div className="mb-6 rounded-2xl border border-[#E9A7C8]/35 bg-[#E9A7C8]/10 p-4 text-xs leading-relaxed text-[#F1E8D5]/90">
              <div className="mb-1 flex items-center gap-2 font-mono uppercase tracking-[0.14em] text-[#E9A7C8]">
                <Sparkles className="h-3.5 w-3.5" />
                Supabase Setup Needed
              </div>
              <p>
                Copy <code className="rounded bg-[#0B1020]/70 px-1.5 py-0.5 font-mono text-[#8DEBFF]">.env.example</code>{' '}
                to <code className="rounded bg-[#0B1020]/70 px-1.5 py-0.5 font-mono text-[#8DEBFF]">.env</code> and add
                your <code className="font-mono text-[#A99BFF]">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-[#A99BFF]">VITE_SUPABASE_ANON_KEY</code>.
              </p>
            </div>
          )}

          {/* Feedback Banners */}
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#E9A7C8]/40 bg-[#E9A7C8]/10 px-4 py-3 text-sm text-[#F1E8D5]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E9A7C8]" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            {statusMessage && (
              <motion.div
                key="status"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#8DEBFF]/35 bg-[#8DEBFF]/10 px-4 py-3 text-sm text-[#F1E8D5]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8DEBFF]" />
                <span>{statusMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Forms */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#F1E8D5]/70"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/75" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dreamer@example.com"
                    className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-3 pl-10 pr-4 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#F1E8D5]/70"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/75" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-3 pl-10 pr-11 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#F1E8D5]/55 transition-colors hover:text-[#8DEBFF]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#F1E8D5]/75 select-none">
                  <input
                    type="checkbox"
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="h-4 w-4 rounded border-[#A99BFF]/35 bg-[#0B1020] accent-[#A99BFF]"
                  />
                  <span>Remember my session</span>
                </label>

                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="cursor-pointer font-mono text-[11px] text-[#A99BFF] transition-colors hover:text-[#8DEBFF]"
                >
                  Forgot password?
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={submitting || !isConfigured}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className="mt-2 w-full cursor-pointer rounded-xl border border-[#A99BFF]/45 bg-gradient-to-r from-[#A99BFF]/25 via-[#8DEBFF]/20 to-[#E9A7C8]/20 py-3.5 text-sm font-medium tracking-wide text-[#F1E8D5] shadow-[0_0_24px_rgba(169,155,255,0.18)] transition-all hover:border-[#8DEBFF]/60 hover:shadow-[0_0_28px_rgba(141,235,255,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Verifying Keycard...' : 'Enter Sanctuary'}
              </motion.button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#F1E8D5]/70"
                >
                  Account Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/75" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dreamer@example.com"
                    className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-3 pl-10 pr-4 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/20"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={submitting || !isConfigured}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className="w-full cursor-pointer rounded-xl border border-[#8DEBFF]/45 bg-[#8DEBFF]/15 py-3.5 text-sm font-medium tracking-wide text-[#F1E8D5] transition-all hover:bg-[#8DEBFF]/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Sending Reset Link...' : 'Send Recovery Link'}
              </motion.button>

              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full cursor-pointer py-1.5 text-center font-mono text-xs text-[#A99BFF] transition-colors hover:text-[#F1E8D5]"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'recovery' && (
            <form onSubmit={handleUpdatePassword} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#F1E8D5]/70"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/75" />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-3 pl-10 pr-11 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#F1E8D5]/55 transition-colors hover:text-[#8DEBFF]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#F1E8D5]/70"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99BFF]/75" />
                  <input
                    id="confirm-new-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-[#A99BFF]/20 bg-[#0B1020]/75 py-3 pl-10 pr-11 text-sm text-[#F1E8D5] placeholder:text-[#F1E8D5]/30 focus:border-[#8DEBFF]/60 focus:outline-none focus:ring-2 focus:ring-[#8DEBFF]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#F1E8D5]/55 transition-colors hover:text-[#8DEBFF]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={submitting || !isConfigured}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className="w-full cursor-pointer rounded-xl border border-[#A99BFF]/45 bg-[#A99BFF]/20 py-3.5 text-sm font-medium tracking-wide text-[#F1E8D5] transition-all hover:bg-[#A99BFF]/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Updating Password...' : 'Save New Password'}
              </motion.button>

              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full cursor-pointer py-1.5 text-center font-mono text-xs text-[#A99BFF] transition-colors hover:text-[#F1E8D5]"
              >
                Return to Sign In
              </button>
            </form>
          )}

          {/* Private Archive Note (no public sign-up) */}
          <div className="mt-7 border-t border-[#A99BFF]/15 pt-4 text-center">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#F1E8D5]/45">
              PRIVATE ARCHIVE · PUBLIC REGISTRATION DISABLED
            </p>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-5xl text-center font-mono text-[11px] tracking-[0.16em] text-[#F1E8D5]/40">
        LITTLE ARCHIVE · PROTECTED BY SUPABASE AUTH &amp; RLS
      </footer>
    </div>
  );
}
