import { useEffect, useState } from 'react';
import EmailCode from './EmailCode';
import { Recovery } from '../dashboard/Settings';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'motion/react';
import { Mail, Lock, User, KeyRound, ArrowRight, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { BrandLogo } from '../layout/BrandLogo';

const ACCOUNT_TABS = [
  { id: 'user', label: 'Personal account' },
  { id: 'demo', label: 'Demo account' },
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
  const [challenge, promptCode] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      promptCode(null);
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
      if (authMode === 'register') {
        promptCode({ ...res.data, payload });
        return;
      }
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

  if (challenge)
    return (
      <Dialog open={open} onClose={onClose} title="Verify email">
        <EmailCode
          initial={challenge}
          email={challenge.payload.email}
          endpoint="/auth/register/verify"
          resend={() => api.post('/auth/register', challenge.payload)}
          back={() => promptCode(null)}
          done={(data) => {
            saveSession(data.token, data.user);
            promptCode(null);
            setPassword('');
            onClose?.();
          }}
        />
      </Dialog>
    );
  return (
    <Dialog open={open} onClose={onClose} title="Welcome to Switchback">
      {/* Header */}
      <div className="mb-5 pr-8">
        <BrandLogo size="sm" />
        <h2 className="mt-6 display text-4xl text-ink">
          {accountTab === 'demo'
            ? 'Explore the demo'
            : authMode === 'register'
              ? 'Create your account'
              : 'Welcome back'}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {accountTab === 'demo'
            ? 'Use your demo ID to save and revisit your progress.'
            : 'Access your personal career workspace.'}
        </p>
      </div>

      {/* Account Type Switcher */}
      {import.meta.env.VITE_PUBLIC_HOST !== 'true' && (
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-line bg-paper p-1">
          {ACCOUNT_TABS.map((tab) => {
            const active = accountTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAccountTab(tab.id);
                  setError('');
                }}
                className={`relative rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="auth-account-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-md ${
                      tab.id === 'demo' ? 'border border-pine/30 bg-pine/15' : 'border border-line/80 bg-wash'
                    }`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-error"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {accountTab === 'user' ? (
        <div>
          {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <>
              <div className="mb-4 flex justify-center overflow-hidden rounded-lg">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google Sign-In was cancelled or failed.')}
                  theme="outline"
                  shape="rectangular"
                  size="large"
                />
              </div>

              <div className="relative my-4 flex items-center">
                <div className="flex-grow border-t border-line" />
                <span className="mx-3 font-mono text-[11px] uppercase tracking-wider text-muted">
                  or with email
                </span>
                <div className="flex-grow border-t border-line" />
              </div>
            </>
          )}
          <form onSubmit={handleUserSubmit} className="space-y-3">
            {authMode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block mb-1.5 text-xs font-semibold text-ink">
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
              <label htmlFor="auth-email" className="block mb-1.5 text-xs font-semibold text-ink">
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
              <label htmlFor="auth-password" className="block mb-1.5 text-xs font-semibold text-ink">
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
                    className="text-muted hover:text-ink transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />
            </div>

            <Button type="submit" variant="primary" size="md" disabled={submitting} className="mt-1 w-full">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {authMode === 'register' ? 'Send verification code' : 'Sign In'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
          {authMode === 'login' && <Recovery />}

          <p className="mt-4 text-center text-sm text-muted">
            {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-semibold text-ink hover:underline cursor-pointer"
            >
              {authMode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={handleDemoSubmit} className="space-y-4">
          <div className="rounded-lg border border-pine/25 bg-pine/10 p-3.5 text-xs leading-relaxed text-pine/90">
            <strong className="font-semibold text-pine">Fast-Track Demo Mode:</strong> Enter any unique Demo
            ID (e.g., <code className="rounded bg-wash px-1 py-0.5 font-mono text-[11px]">judge_alex</code>)
            to explore onboarding and AI skill analysis without signup. Re-enter the same ID anytime to
            resume.
          </div>

          <div>
            <label htmlFor="auth-demo-id" className="block mb-1.5 text-xs font-semibold text-ink">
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
              className="focus:border-pine/70 focus:ring-pine/20"
            />
          </div>

          <Button type="submit" variant="emerald" size="md" disabled={submitting} className="w-full">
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
