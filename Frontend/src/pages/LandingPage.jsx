import { useState } from 'react';
import {
  Compass,
  Target,
  Map,
  Briefcase,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import AuthModal from '../components/auth/AuthModal';

const FEATURES = [
  {
    icon: Compass,
    title: 'AI Career Discovery',
    desc: 'Unsure where to start? Gemini analyzes your background and today’s tech market trends to match your ideal roles.',
  },
  {
    icon: Target,
    title: 'Skill Assessment & Gaps',
    desc: 'Verify your real coding level with a 5-minute AI quiz and visualize exact skill gaps against industry benchmarks.',
  },
  {
    icon: Map,
    title: 'Personalized Roadmaps',
    desc: 'Dynamic week-by-week learning plans, daily tasks, and calendar milestones tailored to your available hours.',
  },
  {
    icon: Briefcase,
    title: 'Projects & Interview Prep',
    desc: 'Build portfolio-worthy projects, optimize your resume score, and practice role-specific AI mock interviews.',
  },
];

const STEPS = [
  { num: '01', title: 'Choose Your Entry Mode', desc: 'Sign in with Google, Gmail, or a Unique Demo ID. Onboard via a quick form or AI chat.' },
  { num: '02', title: 'See Where You Stand', desc: 'Get an instant Readiness Score, Skill Radar Chart, and verified skill breakdown.' },
  { num: '03', title: 'Execute & Get Hired', desc: 'Follow daily tasks, close skill gaps, build projects, and ace mock interviews.' },
];

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialTab, setInitialTab] = useState('user');

  const openAuth = (tab) => {
    setInitialTab(tab);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/20">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Switch<span className="text-indigo-400">back</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => openAuth('demo')}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
            >
              Try Demo ID
            </button>
            <button
              onClick={() => openAuth('user')}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
            >
              Sign In / Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 pt-20 pb-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/30 via-slate-950 to-slate-950" />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Career Companion &bull; From Zero to Hired
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl leading-tight">
            Turn Career Confusion Into a{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Clear, Actionable Path
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
            Switchback understands your background, evaluates your real skills, pinpoints exact
            gaps, and guides you daily from foundational learning all the way to mock interviews.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={() => openAuth('user')}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white hover:bg-indigo-500 transition shadow-xl shadow-indigo-600/30"
            >
              Start Your Career Journey
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => openAuth('demo')}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-7 py-3.5 text-base font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition"
            >
              Instant Evaluator Demo
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Google OAuth &amp; Demo ID
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Dual-Mode Onboarding
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Live Gemini AI Guidance
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Everything You Need to Become Industry-Ready
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Built to answer where you stand, where you want to go, and what to do next.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-indigo-500/40 transition"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/15 text-indigo-400 border border-indigo-500/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-800/80 bg-slate-900/30 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-white sm:text-3xl">
            How Switchback Works
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.num} className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
                <span className="text-xs font-extrabold tracking-widest text-indigo-400">
                  STEP {s.num}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        Switchback &bull; AI-Powered Career Development Platform
      </footer>

      {modalOpen && <AuthModal initialTab={initialTab} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
