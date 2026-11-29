import { Flame, Sparkles, Award, Target, Compass } from 'lucide-react';

export default function ReadinessBanner({
  user,
  careerPlan,
  activityLog,
  recentQuiz,
  onStartQuiz,
  onToggleDiscovery,
}) {
  const score = careerPlan?.readinessScore ?? 0;
  const streak = activityLog?.streakDays ?? 1;

  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 p-6 shadow-xl">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Target className="h-3.5 w-3.5" />
              Target Role: {careerPlan?.targetRole || 'Exploring'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" /> {streak} Day Streak
            </span>
            {recentQuiz && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Award className="h-3.5 w-3.5" /> Last Quiz: {recentQuiz.scorePercent}%
              </span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Welcome back, {user?.name || 'Student'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Here is your real-time career standing, skill gaps, and daily execution plan.
          </p>
        </div>

        {/* Readiness Gauge + Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/80 px-5 py-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Career Readiness
              </p>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">{score}%</span>
                <span className="text-xs text-slate-500">/ 100%</span>
              </div>
              <div className="mt-2 h-2 w-36 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onStartQuiz}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
            >
              <Sparkles className="h-4 w-4" />
              Verify My Skills (5-Min Quiz)
            </button>
            <button
              type="button"
              onClick={onToggleDiscovery}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
            >
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              Explore / Switch Career Paths
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
