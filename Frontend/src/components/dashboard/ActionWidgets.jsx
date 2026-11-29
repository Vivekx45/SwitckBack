import { FileText, Mic, Zap, TrendingUp, ArrowRight } from 'lucide-react';

export default function ActionWidgets({
  careerPlan,
  activityLog,
  onOpenMentor,
  onNavigateTab,
}) {
  const resumeScore = activityLog?.resumeScore || 45;
  const interviewsDone = activityLog?.mockInterviewsCompleted || 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="flex flex-col justify-between rounded-xl border border-blue-500/30 bg-[#111114] p-5">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-400">
            <Zap className="h-3.5 w-3.5" /> Next Best Action
          </div>
          <p className="text-xs font-medium text-zinc-100 leading-relaxed">
            {careerPlan?.nextBestAction ||
              'Complete your 5-Min AI Skill Verification Quiz to calibrate your readiness.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMentor}
          className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline cursor-pointer"
        >
          Ask AI Mentor how to start <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
              <FileText className="h-3.5 w-3.5 text-blue-400" /> Resume Score
            </span>
            <span className="rounded border border-zinc-800 bg-[#09090b] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
              ATS
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-zinc-50">{resumeScore}</span>
            <span className="font-mono text-xs text-zinc-500">/ 100</span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">Analyze or auto-generate your ATS resume.</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab?.('resume')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline cursor-pointer"
        >
          Open Resume Studio <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
              <Mic className="h-3.5 w-3.5 text-emerald-400" /> Mock Interview
            </span>
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              {interviewsDone} Done
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-zinc-100">
            {careerPlan?.targetRole || 'Tech Role'}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Practice Technical &amp; HR rounds with AI feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab?.('interview')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline cursor-pointer"
        >
          Start Mock Interview <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
        <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
          <TrendingUp className="h-3.5 w-3.5" /> 2026 Hiring Pulse
        </div>
        <ul className="space-y-1.5 text-xs text-zinc-400">
          <li>• AI API integration in Full Stack apps (+42% demand)</li>
          <li>• System Design &amp; Cloud basics for freshers</li>
          <li>• Live deployed GitHub repos beat certificates</li>
        </ul>
      </div>
    </div>
  );
}
