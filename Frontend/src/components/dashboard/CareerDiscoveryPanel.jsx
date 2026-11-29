import { useState } from 'react';
import { Compass, TrendingUp, Send, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

export default function CareerDiscoveryPanel({ careerPlan, onRoleLocked }) {
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [asking, setAsking] = useState(false);
  const [lockingRole, setLockingRole] = useState('');

  const handleLockRole = async (roleTitle) => {
    setLockingRole(roleTitle);
    try {
      const res = await api.post('/dashboard/select-role', { targetRole: roleTitle });
      onRoleLocked(res.data.profile, res.data.careerPlan);
    } finally {
      setLockingRole('');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true);
    try {
      const res = await api.post('/dashboard/career-ask', { question });
      setAiAnswer(res.data);
      setQuestion('');
    } finally {
      setAsking(false);
    }
  };

  const careers = careerPlan?.recommendedCareers || [];

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-6 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">
            AI Career Discovery &amp; 2026 Market Trends
          </h2>
        </div>
        <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
          Tailored to Your Profile
        </span>
      </div>

      {/* Recommended Career Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {careers.map((c) => {
          const isCurrent =
            careerPlan?.targetRole?.toLowerCase() === c.title?.toLowerCase();
          return (
            <div
              key={c.title}
              className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                isCurrent
                  ? 'border-emerald-500/60 bg-emerald-500/10'
                  : 'border-slate-800 bg-slate-950 hover:border-cyan-500/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{c.title}</span>
                  <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-xs font-bold text-indigo-300">
                    {c.matchScore}% Match
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                  <span>{c.salaryRange}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <TrendingUp className="h-3 w-3" /> {c.demand}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{c.reason}</p>
              </div>

              <button
                type="button"
                disabled={Boolean(lockingRole) || isCurrent}
                onClick={() => handleLockRole(c.title)}
                className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  isCurrent
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-cyan-600 text-white hover:bg-cyan-500'
                }`}
              >
                {lockingRole === c.title ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isCurrent ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Active Target Role
                  </>
                ) : (
                  'Select This Career'
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive AI Career Q&A */}
      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
        <p className="mb-2 text-xs font-semibold text-slate-300">
          Still deciding? Ask AI anything about today&apos;s tech trends or compare these paths:
        </p>
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. Should I pick AI/ML or Full Stack for faster internships in 2026?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Ask AI
          </button>
        </form>

        {aiAnswer && (
          <div className="mt-3 rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3 text-xs text-slate-200 leading-relaxed">
            {aiAnswer.answer}
          </div>
        )}
      </div>
    </div>
  );
}
