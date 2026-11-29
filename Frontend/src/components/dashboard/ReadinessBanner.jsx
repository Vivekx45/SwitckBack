import { Flame, Sparkles, Award, Target, Compass } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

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
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <Badge variant="accent" className="font-mono">
              <Target className="h-3 w-3" /> {careerPlan?.targetRole || 'Exploring'}
            </Badge>
            <Badge variant="neutral" className="font-mono text-amber-300 border-amber-500/30 bg-amber-500/10">
              <Flame className="h-3 w-3" /> {streak} Day Streak
            </Badge>
            {recentQuiz && (
              <Badge variant="emerald" className="font-mono">
                <Award className="h-3 w-3" /> Quiz: {recentQuiz.scorePercent}%
              </Badge>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Welcome back, {user?.name || 'Student'}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Your real-time career standing, skill gaps, and daily execution plan.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-lg border border-zinc-800 bg-[#09090b] px-5 py-3.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Career Readiness
            </p>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold text-zinc-50">{score}%</span>
              <span className="font-mono text-xs text-zinc-500">/ 100</span>
            </div>
            <div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="accent" size="md" onClick={onStartQuiz}>
              <Sparkles className="h-4 w-4" />
              Verify My Skills (5-Min Quiz)
            </Button>
            <Button variant="secondary" size="sm" onClick={onToggleDiscovery}>
              <Compass className="h-3.5 w-3.5 text-blue-400" />
              Explore / Switch Career Paths
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
