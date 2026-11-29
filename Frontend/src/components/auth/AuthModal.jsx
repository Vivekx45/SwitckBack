import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'motion/react';
import {
  Mail,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { BrandLogo } from '../layout/BrandLogo';

const ACCOUNT_TABS = [
  { id: 'user', label: 'Sign in as User' },
  { id: 'demo', label: 'Demo Account' },
];

export default function AuthModal({ open = true, initialTab = 'user', onClose }) {
  const { saveSession } = useAuth();
  const [accountTab, setAccountTab] = useState(initialTab);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [demoId, setDemoId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setAccountTab(initialTab);
      setError('');
    }
  }, [open, initialTab]);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const payload = authMode === 'register' ? { name, email, password } : { email, password };
      const res = await api.post(endpoint, payload);
      saveSession(res.data.token, res.data.user);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/google', {
        credential: credentialResponse.credential,
      });
      saveSession(res.data.token, res.data.user);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Google Sign-In failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/demo', { demoId });
      saveSession(res.data.token, res.data.user);
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not start demo session.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Welcome to Switchback">
      {/* Header */}
      <div className="mb-5 pr-8">
        <BrandLogo size="sm" />
        <h2 className="mt-3 text-lg font-semibold tracking-tight text-zinc-100">
          {accountTab === 'demo'
            ? 'Launch a Demo Session'
            : authMode === 'register'
              ? 'Create your account'
              : 'Sign in to Switchback'}
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {accountTab === 'demo'
            ? 'Instant sandbox access with persistent progress via Demo ID.'
            : 'Continue with Google or your email credentials.'}
        </p>
      </div>

      {/* Account Type Switcher */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-zinc-800 bg-[#09090b] p-1">
        {ACCOUNT_TABS.map((tab) => {
          const active = accountTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setAccountTab(tab.id);
                setError('');
              }}
              className={`relative rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active ? 'text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="auth-account-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-md ${
                    tab.id === 'demo'
                      ? 'border border-emerald-500/30 bg-emerald-500/15'
                      : 'border border-zinc-700/80 bg-zinc-800'
                  }`}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-300"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {accountTab === 'user' ? (
        <div>
          {/* Google OAuth */}
          <div className="mb-4 flex justify-center overflow-hidden rounded-lg">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google Sign-In was cancelled or failed.')}
              theme="filled_black"
              shape="rectangular"
              size="large"
              width="380"
            />
          </div>

          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-zinc-800" />
            <span className="mx-3 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              or with email
            </span>
            <div className="flex-grow border-t border-zinc-800" />
          </div>

          <form onSubmit={handleUserSubmit} className="space-y-3">
            {authMode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="sr-only">
                  Full Name
                </label>
                <Input
                  id="auth-name"
                  type="text"
                  required
                  icon={User}
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="sr-only">
                Email Address
              </label>
              <Input
                id="auth-email"
                type="email"
                required
                icon={Mail}
                placeholder="Gmail / Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="sr-only">
                Password
              </label>
              <Input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                icon={Lock}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="mt-1 w-full"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {authMode === 'register' ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-zinc-400">
            {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-semibold text-zinc-100 hover:underline cursor-pointer"
            >
              {authMode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={handleDemoSubmit} className="space-y-4">
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-emerald-200/90">
            <strong className="font-semibold text-emerald-300">Fast-Track Demo Mode:</strong>{' '}
            Enter any unique Demo ID (e.g.,{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 font-mono text-[11px]">
              judge_alex
            </code>
            ) to explore onboarding and AI skill analysis without signup. Re-enter the same ID
            anytime to resume.
          </div>

          <div>
            <label htmlFor="auth-demo-id" className="sr-only">
              Unique Demo ID
            </label>
            <Input
              id="auth-demo-id"
              type="text"
              required
              minLength={3}
              icon={KeyRound}
              placeholder="Enter Unique Demo ID (e.g. alex_dev)"
              value={demoId}
              onChange={(e) => setDemoId(e.target.value)}
              className="focus:border-emerald-500/70 focus:ring-emerald-500/20"
            />
          </div>

          <Button
            type="submit"
            variant="emerald"
            size="md"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Launch Demo Session
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      )}
    </Dialog>
  );
}
