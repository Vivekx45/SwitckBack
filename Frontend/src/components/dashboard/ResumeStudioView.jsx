import { useEffect, useState } from 'react';
import { FileText, Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function ResumeStudioView({ onScoreUpdated }) {
  const [rawText, setRawText] = useState('');
  const [report, setReport] = useState(null);
  const [draft, setDraft] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/resume/latest').then((res) => {
      if (res.data.report) {
        setReport(res.data.report);
        setRawText(res.data.report.rawText || '');
      }
    });
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    if (rawText.trim().length < 30) {
      setError('Please paste at least 30 characters of your resume text.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await api.post('/resume/analyze', { rawText });
      setReport(res.data.report);
      onScoreUpdated?.(res.data.report.score);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateDraft = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/resume/generate-draft');
      setDraft(res.data.generatedDraft);
      setRawText(res.data.generatedDraft);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Input / Draft Generator */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <FileText className="h-4 w-4" /> AI Resume Studio
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">Analyze or Generate Resume</h2>
          </div>

          <button
            type="button"
            onClick={handleGenerateDraft}
            disabled={generating}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-600/20 px-3.5 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30 disabled:opacity-50"
          >
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Auto-Generate from Profile
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleAnalyze} className="space-y-4">
          <textarea
            rows={12}
            placeholder="Paste your resume text here (or click Auto-Generate from Profile above)..."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none leading-relaxed"
          />

          <button
            type="submit"
            disabled={analyzing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50 transition"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Scoring Resume with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Analyze &amp; Update Resume Score
              </>
            )}
          </button>
        </form>
      </div>

      {/* Analysis Report */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <h3 className="text-lg font-bold text-white">ATS Score &amp; AI Feedback</h3>

        {!report ? (
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-10 text-center text-xs text-slate-400">
            Paste your resume or generate a draft on the left, then click{' '}
            <strong>Analyze &amp; Update Resume Score</strong> to get instant ATS feedback.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-cyan-300">ATS Compatibility Score</p>
                <p className="text-3xl font-extrabold text-white">{report.score} / 100</p>
              </div>
              <div className="h-2.5 w-36 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                  style={{ width: `${report.score}%` }}
                />
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Strengths
              </p>
              <ul className="space-y-1 text-xs text-slate-300">
                {(report.strengths || []).map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase text-amber-400">
                Missing ATS Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(report.missingKeywords || []).map((k, i) => (
                  <span
                    key={i}
                    className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-200"
                  >
                    + {k}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-400">
                <AlertCircle className="h-4 w-4" /> Priority Improvements
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(report.improvements || []).map((imp, i) => (
                  <li key={i} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                    {imp}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {draft && !report && (
          <p className="mt-3 text-xs text-emerald-400">
            Draft generated! Click &ldquo;Analyze &amp; Update Resume Score&rdquo; to score it.
          </p>
        )}
      </div>
    </div>
  );
}
