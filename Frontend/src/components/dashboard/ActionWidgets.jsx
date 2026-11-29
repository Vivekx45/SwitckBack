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
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {/* Today's Next Best Action */}
      <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-5 shadow-lg">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
          <Zap className="h-4 w-4" /> Today&apos;s Next Best Action
        </div>
        <p className="text-sm font-medium text-white leading-relaxed">
          {careerPlan?.nextBestAction ||
            'Complete your 5-Min AI Skill Verification Quiz to calibrate your readiness.'}
        </p>
        <button
          type="button"
          onClick={onOpenMentor}
          className="mt-4 text-xs font-semibold text-indigo-400 hover:underline"
        >
          Ask AI Mentor how to start &rarr;
        </button>
      </div>

      {/* Resume Score Widget */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <FileText className="h-4 w-4" /> Resume Score
            </span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
              ATS Check
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white">{resumeScore}</span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Analyze or auto-generate your ATS resume.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab?.('resume')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline"
        >
          Open Resume Studio <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mock Interview Widget */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Mic className="h-4 w-4" /> Mock Interview
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              {interviewsDone} Done
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-white">
            Role Prep: {careerPlan?.targetRole || 'Tech Role'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Practice Technical &amp; HR rounds with AI feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab?.('interview')}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
        >
          Start Mock Interview <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Industry Trend Pulse */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
          <TrendingUp className="h-4 w-4" /> 2026 Hiring Pulse
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300">
          <li>• AI API integration in Full Stack apps (+42% demand)</li>
          <li>• System Design &amp; Cloud basics for freshers</li>
          <li>• Live deployed GitHub repos beat certificates</li>
        </ul>
      </div>
    </div>
  );
}
