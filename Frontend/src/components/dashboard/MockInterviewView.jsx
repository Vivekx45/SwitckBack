import { useEffect, useState } from 'react';
import { Mic, Send, Loader2, Award, Play, Bot, User } from 'lucide-react';
import api from '../../services/api';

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
      const res = await api.post('/interview/respond', {
        sessionId: session._id,
        answer,
      });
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
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Interview Arena */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Mic className="h-4 w-4" /> AI Mock Interview Suite
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Practice Role-Specific Interviews with Live Feedback
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="Mixed">Mixed (Tech + HR)</option>
              <option value="Technical">Technical Only</option>
              <option value="Behavioral">Behavioral / HR</option>
            </select>

            <button
              type="button"
              onClick={handleStart}
              disabled={starting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition"
            >
              {starting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              {session ? 'New Session' : 'Start Interview'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {!session ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-10 text-center">
            <Mic className="mx-auto mb-3 h-10 w-10 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Ready to Practice?</h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
              Select your interview style above and click <strong>Start Interview</strong>. Gemini
              will ask 5 progressive questions, evaluate each answer, and give you a final hiring
              readiness score.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>Target: <strong className="text-white">{session.targetRole}</strong> ({session.interviewType})</span>
              <span>Question {session.questionCount} of {session.maxQuestions}</span>
            </div>

            <div className="mb-4 h-80 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4">
              {session.messages.map((m, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className={`flex items-start gap-2.5 ${m.role === 'candidate' ? 'justify-end' : ''}`}>
                    {m.role === 'interviewer' && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === 'candidate'
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-800 bg-slate-900 text-slate-200'
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.role === 'candidate' && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  {m.feedback && (
                    <div className="ml-auto max-w-[82%] rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                      <strong>AI Feedback ({m.questionScore}/100):</strong> {m.feedback}
                    </div>
                  )}
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                  Evaluating your answer...
                </div>
              )}
            </div>

            {session.status === 'completed' ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <Award className="h-5 w-5" /> Interview Completed!
                  </span>
                  <span className="text-xl font-extrabold text-white">
                    {session.overallScore} / 100
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-200 leading-relaxed">{session.finalSummary}</p>
              </div>
            ) : (
              <form onSubmit={handleRespond} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your interview answer clearly..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !answer.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Submit
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* History */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <h3 className="mb-3 text-base font-bold text-white">Recent Mock Sessions</h3>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">No mock interviews completed yet.</p>
        ) : (
          <div className="space-y-2.5">
            {history.map((h) => (
              <div
                key={h._id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between font-semibold text-white">
                  <span>{h.targetRole}</span>
                  <span className="text-emerald-400">
                    {h.overallScore !== null ? `${h.overallScore}/100` : h.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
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
