import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import api from '../../services/api';

export default function EmailCode({ initial, email, resend, endpoint, done, back, newPassword = false }) {
  const [challenge, setChallenge] = useState(initial);
  const [started, start] = useState(Date.now);
  const [now, tick] = useState(Date.now);
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [password, setPassword] = useState('');
  const [pending, busy] = useState(false);
  const [error, warn] = useState('');
  const refs = useRef([]);
  useEffect(() => {
    refs.current[0]?.focus();
    const timer = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  const elapsed = Math.floor((now - started) / 1000);
  const wait = Math.max(0, challenge.resendAfter - elapsed);
  const left = Math.max(0, challenge.expiresIn - elapsed);
  function fill(i, text) {
    const incoming = text.replace(/\D/g, '').slice(0, 6);
    if (!incoming && text) return;
    const next = [...digits];
    if (incoming.length === 6) i = 0;
    next.splice(i, incoming.length || 1, ...(incoming || ['']));
    setDigits(next.slice(0, 6));
    warn('');
    refs.current[Math.min(5, i + incoming.length)]?.focus();
  }
  async function run(send) {
    if (pending) return;
    busy(true);
    warn('');
    try {
      if (send) {
        const { data } = await resend();
        setChallenge(data);
        const time = Date.now();
        start(time);
        tick(time);
      } else {
        const { data } = await api.post(endpoint, {
          challenge: challenge.challenge,
          code: digits.join(''),
          ...(newPassword && { password }),
        });
        done(data);
        return;
      }
    } catch (e) {
      warn(e.friendlyMessage || 'Verification failed. Please try again.');
    } finally {
      busy(false);
    }
    setDigits(Array(6).fill(''));
    refs.current[0]?.focus();
  }
  return (
    <form
      className="space-y-4 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(false);
      }}
    >
      <h2 className="font-serif text-3xl">Check your email</h2>
      <p className="text-sm text-muted">
        Enter the six-digit code for <strong className="break-all text-ink">{email}</strong>. Use the most
        recent code.
      </p>
      <div role="group" aria-label="Verification code" className="grid grid-cols-6 gap-2">
        {digits.map((value, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={value}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={'Digit ' + (i + 1)}
            className="min-w-0 rounded-lg border border-line bg-paper text-center text-xl font-mono py-3"
            onFocus={(e) => e.target.select()}
            onPaste={(e) => {
              e.preventDefault();
              fill(i, e.clipboardData.getData('text'));
            }}
            onChange={(e) => fill(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !value && i) {
                e.preventDefault();
                fill(i - 1, '');
              }
              if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus();
              if (e.key === 'ArrowRight') refs.current[i + 1]?.focus();
            }}
          />
        ))}
      </div>
      <p className="text-xs text-muted">
        {left
          ? 'Expires in ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
          : 'Code expired. Request a new code.'}
      </p>
      {newPassword && (
        <label className="block text-sm">
          New password
          <input
            required
            type="password"
            minLength={8}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending || !left || digits.join('').length !== 6}>
        {pending ? 'Please wait…' : newPassword ? 'Verify and set password' : 'Verify email'}
      </Button>
      <div className="flex justify-between gap-3 text-sm text-pine">
        <button type="button" disabled={pending} onClick={back}>
          Go back
        </button>
        <button type="button" disabled={pending || wait > 0} onClick={() => run(true)}>
          {wait ? 'Resend in ' + wait + 's' : 'Resend code'}
        </button>
      </div>
    </form>
  );
}
