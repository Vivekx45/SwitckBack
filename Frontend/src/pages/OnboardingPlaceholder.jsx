import { LogOut, CheckCircle2, FileText, MessageSquareCode, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export default function OnboardingPlaceholder() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100">
      {/* Authenticated Top Bar */}
      <header className="border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo size="sm" />

          <div className="flex items-center gap-3">
            <Badge variant={user?.accountType === 'demo' ? 'emerald' : 'neutral'} className="font-mono">
              {user?.accountType === 'demo' ? `Demo: ${user?.demoId}` : user?.email}
            </Badge>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
                  Session Verified — Welcome, {user?.name}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Signed in via{' '}
                  <span className="font-mono text-zinc-200">
                    {user?.accountType === 'demo' ? `Demo ID (${user?.demoId})` : user?.email}
                  </span>
                </p>
              </div>
            </div>

            <Badge variant="accent" className="self-start font-mono sm:self-center">
              FEATURE 1 READY
            </Badge>
          </div>

          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-wider text-zinc-500">
              Next Up &mdash; Feature 2: Dual-Mode Smart Onboarding
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-zinc-800 bg-[#09090b] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <FileText className="h-4 w-4 text-blue-400" />
                  Structured Form Mode
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Quickly input your background, target role, and weekly study hours in a
                  focused multi-step form.
                </p>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-[#09090b] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <MessageSquareCode className="h-4 w-4 text-emerald-400" />
                  AI Chat Mode
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Have a guided conversation with Gemini to discover best-fit roles and calibrate
                  your starting baseline.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-6">
            <span className="text-xs text-zinc-500">
              Want to test another account or Demo ID?
            </span>
            <Button variant="secondary" size="sm" onClick={logout}>
              Sign Out &amp; Switch Account
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
