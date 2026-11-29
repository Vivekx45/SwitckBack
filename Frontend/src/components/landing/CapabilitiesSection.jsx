import { motion } from 'motion/react';
import { Compass, Target, Map, Briefcase } from 'lucide-react';

const ROLE_MATCHES = [
  { role: 'Backend Engineer', match: '92%', tag: 'Strongest Fit' },
  { role: 'Platform Engineer', match: '86%', tag: 'High Demand' },
  { role: 'Full-Stack Developer', match: '81%', tag: '2 Gaps' },
];

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-widest text-blue-400">
          Capabilities
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          Everything required to become industry-ready.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Built to answer three concrete questions: where you stand today, where you want to go,
          and what to ship next.
        </p>
      </div>

      {/* Asymmetric 12-col bento grid */}
      <div className="mt-12 grid gap-4 lg:grid-cols-12">
        {/* Card 1: AI Career Discovery (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700 lg:col-span-7"
        >
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-blue-400">
              <Compass className="h-4 w-4" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-100">AI Career Discovery</h3>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-400">
              Unsure where to start? Gemini analyzes your background and current tech market
              demand to surface roles aligned with your strengths.
            </p>
          </div>

          <div className="mt-6 space-y-2">
            {ROLE_MATCHES.map((item) => (
              <div
                key={item.role}
                className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-[#09090b] px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-zinc-200">{item.role}</span>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500">{item.tag}</span>
                  <span className="font-mono font-semibold text-emerald-400">{item.match}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Card 2: Skill Assessment & Gaps (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700 lg:col-span-5"
        >
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-emerald-400">
              <Target className="h-4 w-4" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-100">
              Skill Assessment &amp; Gaps
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Verify your real coding level with a 5-minute AI quiz and visualize exact skill gaps
              against industry benchmarks.
            </p>
          </div>

          <div className="mt-6 rounded-lg border border-zinc-800/80 bg-[#09090b] p-4 font-mono text-xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span>ASSESSMENT_SUMMARY</span>
              <span className="text-emerald-400">VERIFIED</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-800/80 pt-3">
              <div>
                <div className="text-[10px] text-zinc-500">CORE</div>
                <div className="mt-0.5 text-sm font-semibold text-zinc-100">84%</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">SYSTEMS</div>
                <div className="mt-0.5 text-sm font-semibold text-amber-400">48%</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">GAPS</div>
                <div className="mt-0.5 text-sm font-semibold text-zinc-100">3 items</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Card 3: Personalized Roadmaps (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700 lg:col-span-5"
        >
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200">
              <Map className="h-4 w-4" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-100">Personalized Roadmaps</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Dynamic week-by-week learning plans, daily tasks, and calendar milestones tailored to
              your available weekly hours.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-lg border border-zinc-800/80 bg-[#09090b] px-4 py-3 text-xs">
            <span className="text-zinc-400">Weekly Cadence</span>
            <span className="font-mono text-zinc-200">8 hrs/wk &bull; 6 Milestones</span>
          </div>
        </motion.div>

        {/* Card 4: Projects & Interview Prep (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700 lg:col-span-7"
        >
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-amber-400">
              <Briefcase className="h-4 w-4" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-100">
              Projects &amp; Interview Prep
            </h3>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-400">
              Build portfolio-worthy projects, optimize your resume score, and practice
              role-specific AI mock interviews before applying.
            </p>
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-lg border border-zinc-800/80 bg-[#09090b] px-3.5 py-3 text-xs">
              <div className="font-mono text-[10px] uppercase text-zinc-500">Portfolio</div>
              <div className="mt-1 font-medium text-zinc-200">
                Guided capstone specs &amp; resume scoring
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-[#09090b] px-3.5 py-3 text-xs">
              <div className="font-mono text-[10px] uppercase text-zinc-500">Mock Interviews</div>
              <div className="mt-1 font-medium text-zinc-200">
                Role-calibrated technical &amp; behavioral Q&amp;A
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

