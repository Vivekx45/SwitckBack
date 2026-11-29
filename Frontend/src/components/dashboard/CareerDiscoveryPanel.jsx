import { useState } from 'react';
import { Compass, TrendingUp, Send, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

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
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-blue-400" />
          <h2 className="text-base font-bold text-zinc-50">
            AI Career Discovery &amp; 2026 Market Trends
          </h2>
        </div>
        <Badge variant="accent" className="font-mono">TAILORED MATCHES</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {careers.map((c) => {
          const isCurrent = careerPlan?.targetRole?.toLowerCase() === c.title?.toLowerCase();
          return (
            <div
              key={c.title}
              className={`flex flex-col justify-between rounded-lg border p-4 transition ${
                isCurrent
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-zinc-800 bg-[#09090b] hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-100">{c.title}</span>
                  <span className="rounded border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-400">
                    {c.matchScore}%
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                  <span>{c.salaryRange}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <TrendingUp className="h-3 w-3" /> {c.demand}
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{c.reason}</p>
              </div>

              <Button
                variant={isCurrent ? 'secondary' : 'accent'}
                size="sm"
                className="mt-4 w-full"
                disabled={Boolean(lockingRole) || isCurrent}
                onClick={() => handleLockRole(c.title)}
              >
                {lockingRole === c.title ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : isCurrent ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Active Target Role
                  </>
                ) : (
                  'Select This Career'
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-lg border border-zinc-800 bg-[#09090b] p-4">
        <p className="mb-2 text-xs font-medium text-zinc-300">
          Still deciding? Ask AI anything about 2026 tech trends or compare these paths:
        </p>
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. Should I pick AI/ML or Full Stack for faster internships in 2026?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-800 bg-[#111114] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
          />
          <Button type="submit" variant="accent" size="sm" disabled={asking || !question.trim()}>
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Ask AI
          </Button>
        </form>

        {aiAnswer && (
          <div className="mt-3 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-zinc-200 leading-relaxed">
            {aiAnswer.answer}
          </div>
        )}
      </div>
    </div>
  );
}
