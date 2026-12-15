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
  const score = careerPlan?.readinessScore ?? null;
  const streak = activityLog?.streakDays ?? 0;

  return (
    <div className="rounded-2xl border border-line bg-wash p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <Badge variant="accent" className="font-mono">
              <Target className="h-3 w-3" /> {careerPlan?.targetRole || 'Exploring'}
            </Badge>
            <Badge variant="neutral" className="font-mono text-warning border-amber-500/30 bg-amber-500/10">
              <Flame className="h-3 w-3" /> {streak} day streak
            </Badge>
            {recentQuiz && (
              <Badge variant="emerald" className="font-mono">
                <Award className="h-3 w-3" /> Quiz: {recentQuiz.scorePercent}%
              </Badge>
            )}
          </div>

          <h1 className="display text-4xl sm:text-5xl">Welcome back, {user?.name || 'Student'}</h1>
          <p className="mt-1 text-sm text-muted">Your skills, priorities, and next steps in one place.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-lg border border-line bg-paper px-5 py-3.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
              Career Readiness
            </p>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold text-ink">{score ?? 'N/A'}</span>
              <span className="font-mono text-sm text-muted">/ 100</span>
            </div>
            <div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-wash">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pine to-clay transition-all duration-500"
                style={{ width: `${score ?? 0}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {careerPlan?.isFallback && (
              <p className="text-xs">Assessments paused. Retry in career discovery.</p>
            )}
            <Button variant="accent" size="md" disabled={careerPlan?.isFallback} onClick={onStartQuiz}>
              <Sparkles className="h-4 w-4" />
              Take the skill quiz
            </Button>
            <Button variant="secondary" size="sm" onClick={onToggleDiscovery}>
              <Compass className="h-3.5 w-3.5 text-pine" />
              Explore career paths
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
