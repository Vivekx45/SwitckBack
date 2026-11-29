import { motion } from 'motion/react';
import { ArrowRight, Terminal } from 'lucide-react';
import { Button } from '../ui/Button';

const STEPS = [
  {
    num: '01',
    title: 'Choose Your Entry Mode',
    desc: 'Sign in with Google, Gmail, or a Unique Demo ID. Onboard via a quick structured form or conversational AI chat.',
  },
  {
    num: '02',
    title: 'See Where You Stand',
    desc: 'Receive an instant Readiness Score, Skill Radar breakdown, and verified benchmark against your target role.',
  },
  {
    num: '03',
    title: 'Execute & Get Hired',
    desc: 'Follow daily calibrated tasks, close skill gaps, ship portfolio projects, and practice AI mock interviews.',
  },
];

export function WorkflowSection({ onOpenAuth }) {
  return (
    <>
      {/* How It Works */}
      <section
        id="workflow"
        className="border-t border-zinc-800/80 bg-[#0c0c0f] px-4 py-20 sm:px-6 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-400">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Three deliberate steps from baseline to offer.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="relative rounded-xl border border-zinc-800 bg-[#09090b] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-widest text-blue-400">
                    STEP {step.num}
                  </span>
                  <span className="h-px flex-1 ml-4 bg-zinc-800" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-zinc-100">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Focused Demo / Action Callout */}
      <section id="demo" className="border-t border-zinc-800/80 bg-[#09090b] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-zinc-800 bg-[#111114] p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-400">
                <Terminal className="h-3.5 w-3.5" />
                INSTANT SANDBOX ACCESS
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                Ready to evaluate Switchback in seconds?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Create a persistent Demo ID like{' '}
                <code className="rounded border border-zinc-800 bg-[#09090b] px-1.5 py-0.5 font-mono text-xs text-zinc-200">
                  judge_alex
                </code>{' '}
                to test onboarding and AI analysis without personal signup, or sign in with Google.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button
                variant="emerald"
                size="lg"
                onClick={() => onOpenAuth('demo')}
              >
                Launch Demo Session
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={() => onOpenAuth('user')}
              >
                Sign In / Sign Up
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

