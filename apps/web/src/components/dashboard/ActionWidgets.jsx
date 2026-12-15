import { FileText, Mic, Zap, Map, ArrowRight } from 'lucide-react';

export default function ActionWidgets({ careerPlan, activityLog, onOpenMentor, onNavigateTab }) {
  const resumeScore = activityLog?.resumeScore ?? '—';
  const interviewsDone = activityLog?.mockInterviewsCompleted || 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="flex flex-col justify-between rounded-xl border border-pine/30 bg-panel p-5">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
            <Zap className="h-3.5 w-3.5" /> Next Best Action
          </div>
          <p className="text-xs font-medium text-ink leading-relaxed">
            {careerPlan?.nextBestAction ||
              'Complete your 5-Min AI Skill Verification Quiz to calibrate your readiness.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMentor}
          className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline cursor-pointer"
        >
          Ask AI Mentor how to start <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col justify-between panel p-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
              <FileText className="h-3.5 w-3.5 text-pine" /> Resume Score
            </span>
            <span className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[11px] text-muted">
              AI estimate
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-ink">{resumeScore}</span>
            <span className="font-mono text-sm text-muted">/ 100</span>
          </div>
          <p className="mt-1.5 text-sm text-muted">Analyze or auto-generate your ATS resume.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab?.('resume')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline cursor-pointer"
        >
          Open Resume Studio <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col justify-between panel p-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
              <Mic className="h-3.5 w-3.5 text-pine" /> Mock Interview
            </span>
            <span className="rounded border border-pine/30 bg-pine/10 px-2 py-0.5 font-mono text-[11px] text-pine">
              {interviewsDone} Done
            </span>
          </div>
          <p className="mt-1 text-base font-semibold text-ink">{careerPlan?.targetRole || 'Tech Role'}</p>
          <p className="mt-1 text-sm text-muted">Practice Technical &amp; HR rounds with AI feedback.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab?.('interview')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline cursor-pointer"
        >
          Start Mock Interview <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="panel p-5">
        <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-warning">
          <Map className="size-4" /> Learning roadmap
        </div>
        <p className="text-sm leading-relaxed text-muted">
          Review this week’s milestones and mark your practice tasks complete.
        </p>
        <button
          type="button"
          className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline"
          onClick={() => onNavigateTab('roadmap')}
        >
          View roadmap <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
