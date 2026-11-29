import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Terminal,
  Sparkles,
  Check,
  Clock,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

const PREVIEW_TABS = [
  { id: 'readiness', label: 'Readiness & Gaps' },
  { id: 'roadmap', label: 'Daily Roadmap' },
];

const SKILL_BENCHMARKS = [
  { name: 'React & State Architecture', current: 84, target: 85, status: 'Ready' },
  { name: 'Node.js & REST APIs', current: 76, target: 80, status: 'Close' },
  { name: 'System Design & Caching', current: 48, target: 75, status: 'Focus' },
];

const ROADMAP_TASKS = [
  { time: '45m', title: 'Implement Redis rate-limiter middleware', done: true },
  { time: '30m', title: 'Complete 5-min TypeScript generics quiz', done: true },
  { time: '60m', title: 'Mock Interview: API pagination & indexing', done: false },
];

export function HeroSection({ onOpenAuth }) {
  const [activePreview, setActivePreview] = useState('readiness');

  return (
    <section className="relative overflow-hidden border-b border-zinc-800/80 bg-[#09090b]">
      {/* Subtle architectural dot grid */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-55 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_40%,transparent_100%)]" />

      <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <Badge variant="accent" className="mb-6 font-mono text-[11px] tracking-wide">
              <Sparkles className="h-3 w-3" />
              GEMINI AI CAREER ENGINE &bull; ZERO TO HIRED
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Turn career uncertainty into a{' '}
              <span className="text-zinc-400">calibrated, daily path.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Switchback evaluates your real coding level, pinpoints exact skill gaps against
              industry benchmarks, and structures your weekly learning through mock interviews.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onOpenAuth('user')}
                className="group"
              >
                Start Your Career Journey
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onOpenAuth('demo')}
              >
                <Terminal className="h-4 w-4 text-emerald-400" />
                Instant Evaluator Demo
              </Button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-zinc-800/80 pt-6 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Google OAuth &amp; Demo ID
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Dual-Mode Onboarding
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Live Gemini AI Guidance
              </span>
            </div>
          </motion.div>

          {/* Right: Interactive Product Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl shadow-black/50">
              {/* Window Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/90 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="ml-2 font-mono text-[11px] text-zinc-500">
                    switchback.app/workspace
                  </span>
                </div>
                <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-400">
                  LIVE PREVIEW
                </span>
              </div>

              {/* Interactive Switcher */}
              <div className="border-b border-zinc-800/80 px-4 py-2.5">
                <div className="inline-flex rounded-lg border border-zinc-800 bg-[#09090b] p-0.5">
                  {PREVIEW_TABS.map((tab) => {
                    const active = activePreview === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreview(tab.id)}
                        className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-preview-tab"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-md bg-zinc-800"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-5">
                {activePreview === 'readiness' ? (
                  <div>
                    <div className="flex items-baseline justify-between">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          Target Role
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-zinc-100">
                          Full-Stack Engineer
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          Readiness
                        </p>
                        <p className="mt-0.5 font-mono text-2xl font-bold text-zinc-100">
                          74<span className="text-sm font-normal text-zinc-500">/100</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      {SKILL_BENCHMARKS.map((skill) => (
                        <div key={skill.name}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="font-medium text-zinc-300">{skill.name}</span>
                            <span className="font-mono text-zinc-400">
                              {skill.current}%{' '}
                              <span className="text-zinc-600">/ {skill.target}%</span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                skill.status === 'Focus'
                                  ? 'bg-amber-400'
                                  : skill.status === 'Close'
                                    ? 'bg-blue-500'
                                    : 'bg-emerald-400'
                              }`}
                              style={{ width: `${skill.current}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          Week 03 &bull; Tuesday
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-zinc-100">
                          Backend Reliability Sprint
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400">
                        <Clock className="h-3.5 w-3.5" />
                        2h 15m
                      </span>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      {ROADMAP_TASKS.map((task) => (
                        <div
                          key={task.title}
                          className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/90 bg-[#09090b] px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                task.done
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                                  : 'border-zinc-700 bg-zinc-900'
                              }`}
                            >
                              {task.done && <Check className="h-2.5 w-2.5" />}
                            </span>
                            <span
                              className={`truncate text-xs font-medium ${
                                task.done ? 'text-zinc-500 line-through' : 'text-zinc-200'
                              }`}
                            >
                              {task.title}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                            {task.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-zinc-800/80 pt-3.5 text-[11px] text-zinc-500">
                  <span>Calibrated via 5-min AI assessment</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('demo')}
                    className="font-medium text-zinc-200 hover:text-white transition-colors cursor-pointer"
                  >
                    Try with Demo ID &rarr;
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

