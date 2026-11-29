import { useEffect, useState } from 'react';
import { X, Loader2, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import api from '../../services/api';

export default function SkillQuizModal({ isOpen, onClose, onQuizComplete }) {
  const [loading, setLoading] = useState(true);
  const [quizId, setQuizId] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setResult(null);
    setAnswers({});
    setError('');

    api
      .post('/quiz/generate')
      .then((res) => {
        setQuizId(res.data.quizId);
        setTargetRole(res.data.targetRole);
        setQuestions(res.data.questions || []);
      })
      .catch((err) => setError(err.friendlyMessage || 'Could not load quiz questions.'))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const answerArray = questions.map((_, idx) =>
        typeof answers[idx] === 'number' ? answers[idx] : -1
      );
      const res = await api.post('/quiz/submit', { quizId, answers: answerArray });
      setResult(res.data);
      if (res.data.careerPlan) {
        onQuizComplete(res.data.careerPlan, res.data.scorePercent);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to grade quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-400" />
          <div>
            <h2 className="text-lg font-bold text-white">5-Minute AI Skill Verification Quiz</h2>
            <p className="text-xs text-slate-400">
              Calibrates your verified Readiness Score for {targetRole || 'your target role'}.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 text-sm text-slate-400">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-400" />
            Generating personalized questions with Gemini AI...
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Quiz Completed
              </p>
              <p className="mt-1 text-4xl font-extrabold text-white">{result.scorePercent}%</p>
              <p className="mt-1 text-xs text-slate-300">
                You answered {result.correctCount} out of {result.total} correctly. Your Readiness
                Score &amp; Skill Radar have been updated!
              </p>
            </div>

            <div className="space-y-3">
              {result.feedback.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs"
                >
                  <div className="flex items-start gap-2">
                    {f.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-white">
                        Q{idx + 1}. {f.question}
                      </p>
                      <p className="mt-1 text-slate-400">{f.explanation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {questions.map((q, qIdx) => (
              <div key={q._id || qIdx} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400">Question {qIdx + 1} of {questions.length}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                    {q.skillTag}
                  </span>
                </div>
                <p className="mb-3 text-sm font-semibold text-white">{q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`flex w-full items-center rounded-lg border px-3.5 py-2 text-left text-xs transition ${
                          selected
                            ? 'border-indigo-500 bg-indigo-600/20 text-white font-semibold'
                            : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              type="button"
              disabled={submitting || Object.keys(answers).length < questions.length}
              onClick={handleSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Grading &amp; Updating Radar...
                </>
              ) : (
                'Submit & Verify My Skills'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
