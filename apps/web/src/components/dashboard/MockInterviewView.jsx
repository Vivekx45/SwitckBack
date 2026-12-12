import { useEffect, useState } from 'react';
import { Mic, Send, Loader2, Award, Play, Bot, User } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function MockInterviewView({ onInterviewFinished }) {
  const [interviewType, setInterviewType] = useState('Mixed');
  const [session, setSession] = useState(null);
  const [history, setHistory] = useState([]);
  const [answer, setAnswer] = useState('');
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/interview/history')
      .then((res) => setHistory(res.data.sessions || []))
      .catch(() => {});
  }, []);

  const handleStart = async () => {
    setStarting(true);
    setError('');
    try {
      const res = await api.post('/interview/start', { interviewType });
      setSession(res.data.session);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to start mock interview.');
    } finally {
      setStarting(false);
    }
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!answer.trim() || !session || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await api.post('/interview/respond', { sessionId: session._id, answer });
      setSession(res.data.session);
      setAnswer('');

      if (res.data.session.status === 'completed') {
        setHistory((prev) => [res.data.session, ...prev]);
        onInterviewFinished?.(res.data.session.overallScore);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to evaluate answer. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-8 panel p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
              <Mic className="h-3.5 w-3.5" /> AI Mock Interview Suite
            </div>
            <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">
              Practice Role-Specific Interviews with Live Feedback
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Interview style"
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
            >
              <option value="Mixed">Mixed (Tech + HR)</option>
              <option value="Technical">Technical Only</option>
              <option value="Behavioral">Behavioral / HR</option>
            </select>

            <Button variant="emerald" size="sm" onClick={handleStart} disabled={starting}>
              {starting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              {session ? 'New Session' : 'Start Interview'}
            </Button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-error">
            {error}
          </div>
        )}

        {!session ? (
          <div className="rounded-lg border border-line bg-paper p-10 text-center">
            <Mic className="mx-auto mb-3 h-9 w-9 text-pine" />
            <h3 className="text-base font-semibold text-ink">Ready to Practice?</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Select your interview style above and click <strong>Start Interview</strong>. Gemini
              will ask 5 progressive questions, evaluate each answer, and give you a final hiring
              readiness score.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-muted">
              <span>Target: <strong className="text-ink">{session.targetRole}</strong> ({session.interviewType})</span>
              <span>Q {session.questionCount}/{session.maxQuestions}</span>
            </div>

            <div className="mb-4 h-80 space-y-3 overflow-y-auto rounded-lg border border-line bg-paper p-4">
              {session.messages.map((m, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className={`flex items-start gap-2.5 ${m.role === 'candidate' ? 'justify-end' : ''}`}>
                    {m.role === 'interviewer' && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-pine/30 bg-pine/10 text-pine">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === 'candidate'
                          ? 'bg-pine text-on-accent'
                          : 'border border-line bg-panel text-ink'
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.role === 'candidate' && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-ink">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>

                  {m.feedback && (
                    <div className="ml-auto max-w-[82%] rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-warning">
                      <strong>AI Feedback ({m.questionScore}/100):</strong> {m.feedback}
                    </div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-pine" />
                  Evaluating your answer...
                </div>
              )}
            </div>

            {session.status === 'completed' ? (
              <div className="rounded-lg border border-pine/30 bg-pine/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-pine">
                    <Award className="h-4 w-4" /> Interview Completed!
                  </span>
                  <span className="font-serif text-3xl tracking-tight text-ink">
                    {session.overallScore} / 100
                  </span>
                </div>
                <p className="mt-2 text-xs text-ink leading-relaxed">{session.finalSummary}</p>
              </div>
            ) : (
              <form onSubmit={handleRespond} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your interview answer clearly..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3.5 py-2.5 text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
                />
                <Button type="submit" variant="emerald" size="md" disabled={sending || !answer.trim()}>
                  <Send className="h-3.5 w-3.5" /> Submit
                </Button>
              </form>
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-4 panel p-5">
        <h3 className="mb-3 text-base font-semibold text-ink">Recent Mock Sessions</h3>
        {history.length === 0 ? (
          <p className="text-sm text-muted">No mock interviews completed yet.</p>
        ) : (
          <div className="space-y-2.5">
            {history.map((h) => (
              <div key={h._id} className="rounded-lg border border-line bg-paper p-3.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-ink">
                  <span>{h.targetRole}</span>
                  <span className="font-mono text-pine">
                    {h.overallScore !== null ? `${h.overallScore}/100` : h.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  {h.interviewType} &bull; {new Date(h.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
