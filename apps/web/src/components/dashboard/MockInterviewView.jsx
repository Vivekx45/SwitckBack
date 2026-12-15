import { useEffect, useState } from 'react';
import { useData } from './Tools';
import { Mic, Send, Loader2, Award, Play, Bot, User } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function MockInterviewView({ onInterviewFinished }) {
  const [interviewType, setInterviewType] = useState('Mixed');
  const { jobs = [] } = useData('/jobs');
  const { versions = [] } = useData('/resumes/versions');
  const [job, choose] = useState(''),
    [version, select] = useState(''),
    [voice, say] = useState('');
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  function dictate() {
    const mic = new Speech();
    mic.onresult = (e) => setAnswer((old) => old + ' ' + e.results[0][0].transcript);
    mic.onerror = () => say('Could not transcribe. Please type instead.');
    mic.onend = () =>
      say((previous) => (previous === 'Listening…' ? 'Review the transcript before submitting.' : previous));
    say('Listening…');
    mic.start();
  }
  const { reviews = [] } = useData('/portfolio');
  const [includeGaps, toggleGaps] = useState(true);
  const [reviewId, pick] = useState('');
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
      const res = await api.post('/interview/start', { interviewType, reviewId, version, job, includeGaps });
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

          <div className="tools w-full">
            <details>
              <summary>Interview sources · optional</summary>
              <p>
                Selected resume text, job details and project file names are sent to Gemini with your skill
                gaps.
              </p>
              <select aria-label="Resume version" value={version} onChange={(e) => select(e.target.value)}>
                <option value="">No resume</option>
                {versions.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.title}
                  </option>
                ))}
              </select>
              <select aria-label="Job" value={job} onChange={(e) => choose(e.target.value)}>
                <option value="">No job</option>
                {jobs.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.title} · {v.employer}
                  </option>
                ))}
              </select>
              <p>{versions.find((v) => v._id === version)?.text}</p>
              <label>
                <input type="checkbox" checked={includeGaps} onChange={(e) => toggleGaps(e.target.checked)} />{' '}
                Include career plan skill gaps
              </label>
              {jobs
                .filter((j) => j._id === job && j.sourceDate)
                .map((j) => (
                  <p key={j._id}>
                    Generated practice for {j.employer} based on the listing dated {j.sourceDate.slice(0, 10)}{' '}
                    · {j.source}
                  </p>
                ))}
              {jobs
                .find((v) => v._id === job)
                ?.practice?.map((q) => (
                  <p key={q}>Practice · {q}</p>
                ))}
              <p>{jobs.find((v) => v._id === job)?.description}</p>
            </details>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="bg-paper text-sm max-w-40"
              aria-label="Project review"
              value={reviewId}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="">No project</option>
              {reviews.map((r) => (
                <option value={r._id} key={r._id}>
                  {r.title} · {r.commit.slice(0, 8)}
                </option>
              ))}
            </select>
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
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-error"
          >
            {error}
          </div>
        )}

        {!session ? (
          <div className="rounded-lg border border-line bg-paper p-10 text-center">
            <Mic className="mx-auto mb-3 h-9 w-9 text-pine" />
            <h3 className="text-base font-semibold text-ink">Ready to Practice?</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">
              Select your interview style above and click <strong>Start Interview</strong>. Gemini will ask 5
              progressive questions, evaluate each answer, and give you an interview practice score.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-muted">
              <span>
                Target: <strong className="text-ink">{session.targetRole}</strong> ({session.interviewType})
              </span>
              <span>
                Q {session.questionCount}/{session.maxQuestions}
              </span>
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
                <p>Communication · {session.communicationScore ?? 'Pending'}</p>
                {Object.entries(session.rubric || {}).map(([k, v]) => (
                  <p key={k}>
                    {k} · {v}
                  </p>
                ))}
              </div>
            ) : (
              <form onSubmit={handleRespond} className="flex flex-wrap gap-2">
                {Speech && (
                  <div className="w-full text-xs">
                    <Button type="button" variant="secondary" onClick={dictate}>
                      Dictate answer
                    </Button>{' '}
                    Your browser may use an online speech service. Switchback saves only submitted text.{' '}
                    {voice}
                  </div>
                )}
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
                  <button
                    className="underline mr-2"
                    onClick={() => {
                      setSession(h);
                      setAnswer('');
                    }}
                  >
                    Open session
                  </button>
                  {h.interviewType} &bull; {new Date(h.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
            {history.length >= 10 && (
              <Button
                variant="secondary"
                onClick={async () => {
                  const r = await api.get('/interview/history?cursor=' + history.at(-1)._id);
                  setHistory([...history, ...r.data.sessions]);
                }}
              >
                Load older
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
