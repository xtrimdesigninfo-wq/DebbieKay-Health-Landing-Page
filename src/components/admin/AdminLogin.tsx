import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface AdminLoginProps {
  externalError?: string | null;
}

export function AdminLogin({ externalError }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState<string | null>(null);

  const displayedError = error || externalError;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSent(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
      }
    } catch {
      setError('Unable to reach authentication service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSent(null);

    if (!email.trim()) {
      setError('Enter your admin email address to receive a password reset link.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin`,
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setResetSent('If an account exists for that email, a password reset link has been sent.');
      }
    } catch {
      setError('Unable to send password reset email right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF4FF] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to live class page</span>
          </Link>
        </div>

        <div className="rounded-2xl bg-white border border-blue-100 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A]">
                {mode === 'login' ? 'Admin Sign In' : 'Reset Password'}
              </h1>
              <p className="text-sm text-[#475569]">debbiekay.health Live Class Dashboard</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-[#EEF4FF] border border-blue-200 p-3.5 text-xs sm:text-sm text-[#0F172A]"
            >
              Supabase environment variables are not connected in this preview. Configure{' '}
              <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> to enable admin
              sign-in.
            </div>
          )}

          {displayedError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-sm text-red-800"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{displayedError}</span>
            </div>
          )}

          {resetSent && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-sm text-emerald-800"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{resetSent}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full min-h-[48px] pl-3.5 pr-12 rounded-xl border border-slate-300 text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1D4ED8] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setResetSent(null);
                    setMode('reset');
                  }}
                  className="text-sm font-medium text-[#1D4ED8] hover:underline py-1 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-base transition-colors cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordReset} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Admin email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-base transition-colors cursor-pointer"
              >
                {loading ? 'Sending link...' : 'Send reset link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setResetSent(null);
                  setMode('login');
                }}
                className="w-full min-h-[44px] text-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                Back to sign in
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
