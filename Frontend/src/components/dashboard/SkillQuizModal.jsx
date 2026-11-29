import { useEffect, useState } from 'react';
import { X, Loader2, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-800 bg-[#111114] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-50">5-Minute AI Skill Verification Quiz</h2>
            <p className="text-xs text-zinc-400">
              Calibrates your verified Readiness Score for {targetRole || 'your target role'}.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 text-xs text-zinc-400">
            <Loader2 className="mb-3 h-7 w-7 animate-spin text-blue-400" />
            Generating personalized questions with Gemini AI...
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Quiz Completed
              </p>
              <p className="mt-1 font-mono text-4xl font-bold text-zinc-50">{result.scorePercent}%</p>
              <p className="mt-1 text-xs text-zinc-300">
                You answered {result.correctCount} out of {result.total} correctly. Readiness Score &amp; Skill Radar updated!
              </p>
            </div>

            <div className="space-y-2.5">
              {result.feedback.map((f, idx) => (
                <div key={idx} className="rounded-lg border border-zinc-800 bg-[#09090b] p-4 text-xs">
                  <div className="flex items-start gap-2">
                    {f.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    )}
                    <div>
                      <p className="font-semibold text-zinc-100">Q{idx + 1}. {f.question}</p>
                      <p className="mt-1 text-zinc-400">{f.explanation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="accent" className="w-full" onClick={onClose}>
              Back to Dashboard
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, qIdx) => (
              <div key={q._id || qIdx} className="rounded-lg border border-zinc-800 bg-[#09090b] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    Question {qIdx + 1}/{questions.length}
                  </span>
                  <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                    {q.skillTag}
                  </span>
                </div>
                <p className="mb-3 text-sm font-medium text-zinc-100">{q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`flex w-full items-center rounded-lg border px-3.5 py-2 text-left text-xs transition cursor-pointer ${
                          selected
                            ? 'border-blue-500 bg-blue-500/15 text-zinc-50 font-medium'
                            : 'border-zinc-800 bg-[#111114] text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <Button
              variant="emerald"
              size="lg"
              className="w-full"
              disabled={submitting || Object.keys(answers).length < questions.length}
              onClick={handleSubmit}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Grading &amp; Updating Radar...
                </>
              ) : (
                'Submit & Verify My Skills'
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
