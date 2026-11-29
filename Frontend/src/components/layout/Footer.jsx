import { BrandLogo } from './BrandLogo';

export function Footer({ onOpenAuth }) {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090b]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo size="sm" />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              AI-powered career development that benchmarks your real skills, maps exact gaps,
              and structures daily execution from first commit to mock interview.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a href="#capabilities" className="hover:text-zinc-100 transition-colors">
                    Career Discovery
                  </a>
                </li>
                <li>
                  <a href="#capabilities" className="hover:text-zinc-100 transition-colors">
                    Skill Assessment
                  </a>
                </li>
                <li>
                  <a href="#capabilities" className="hover:text-zinc-100 transition-colors">
                    Roadmaps &amp; Prep
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Workflow
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a href="#workflow" className="hover:text-zinc-100 transition-colors">
                    Dual-Mode Onboarding
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-zinc-100 transition-colors">
                    Readiness Score
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-zinc-100 transition-colors">
                    AI Mock Interviews
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Access
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('user')}
                    className="hover:text-zinc-100 transition-colors cursor-pointer"
                  >
                    Sign In / Register
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('demo')}
                    className="hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    Instant Demo ID
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Switchback. AI-Powered Career Development Platform.</p>
          <p className="font-mono text-[11px] text-zinc-500">
            Built with Gemini AI &bull; Google OAuth &bull; Demo ID Ready
          </p>
        </div>
      </div>
    </footer>
  );
}

