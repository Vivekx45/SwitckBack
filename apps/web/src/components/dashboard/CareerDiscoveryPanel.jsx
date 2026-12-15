import { Compare } from './Settings';
import { useState } from 'react';
import { Compass, TrendingUp, Send, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export default function CareerDiscoveryPanel({ careerPlan, goal, onRoleLocked }) {
  const [compare, setCompare] = useState('');
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [asking, setAsking] = useState(false);
  const [lockingRole, setLockingRole] = useState('');

  const handleLockRole = async (roleTitle) => {
    if (!careerPlan.isFallback) return setCompare(roleTitle);
    setError('');
    setLockingRole(roleTitle);
    try {
      const res = await api.post('/dashboard/select-role', { targetRole: roleTitle });
      onRoleLocked(res.data.profile, res.data.careerPlan);
    } catch (err) {
      setError(err.friendlyMessage || 'Please retry later.');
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

  const careers = careerPlan?.isFallback ? [] : careerPlan?.recommendedCareers || [];

  return (
    <div className="panel p-6">
      {compare && <Compare goal={compare} close={() => setCompare('')} />}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-pine" />
          <h2 className="text-base font-bold text-ink">Career discovery and estimated market trends</h2>
        </div>
        {careerPlan?.isFallback ? (
          <Button disabled={Boolean(lockingRole)} onClick={() => handleLockRole(goal || 'undecided')}>
            Retry career assessment
          </Button>
        ) : (
          <Badge variant="accent" className="font-mono">
            AI ESTIMATES
          </Badge>
        )}
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {careers.map((c) => {
          const isCurrent = careerPlan?.targetRole?.toLowerCase() === c.title?.toLowerCase();
          return (
            <div
              key={c.title}
              className={`flex flex-col justify-between rounded-lg border p-4 transition ${
                isCurrent ? 'border-pine/50 bg-pine/5' : 'border-line bg-paper hover:border-line'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-ink">{c.title}</span>
                  <span className="rounded border border-pine/30 bg-pine/10 px-2 py-0.5 font-mono text-[11px] font-bold text-pine">
                    {c.matchScore}%
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-muted">
                  <span>{c.salaryRange}</span>
                  <span className="inline-flex items-center gap-1 text-pine">
                    <TrendingUp className="h-3 w-3" /> {c.demand}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted leading-relaxed">{c.reason}</p>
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
                    <CheckCircle2 className="h-3.5 w-3.5 text-pine" /> Active Target Role
                  </>
                ) : (
                  'Select This Career'
                )}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-lg border border-line bg-paper p-4">
        <p className="mb-2 text-xs font-medium text-ink">
          Still deciding? Ask AI anything about 2026 tech trends or compare these paths:
        </p>
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. Should I pick AI/ML or Full Stack for faster internships in 2026?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
          />
          <Button type="submit" variant="accent" size="sm" disabled={asking || !question.trim()}>
            {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Ask AI
          </Button>
        </form>

        {aiAnswer && (
          <div className="mt-3 rounded-lg border border-pine/20 bg-pine/5 p-3 text-xs text-ink leading-relaxed">
            {aiAnswer.answer}
          </div>
        )}
      </div>
    </div>
  );
}
