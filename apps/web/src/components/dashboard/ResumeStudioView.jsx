import { Versions } from './Jobs';
import { useEffect, useState } from 'react';
import { FileText, Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function ResumeStudioView({ onScoreUpdated }) {
  const [rawText, setRawText] = useState('');
  const [report, setReport] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectIds, setProjectIds] = useState([]);
  const [parent, select] = useState('');
  const [draft, setDraft] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/resume/latest')
      .then((res) => {
        setProjects(res.data.projects || []);
        if (res.data.report) {
          setReport(res.data.report);
          setRawText(res.data.report.rawText || '');
        }
      })
      .catch(() => {});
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
      const res = await api.post('/resume/analyze', { rawText, versionId: parent });
      setReport(res.data.report);
      onScoreUpdated?.(res.data.report.score);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateDraft = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/resume/generate-draft', { projectIds });
      setDraft(res.data.generatedDraft);
      setRawText(res.data.generatedDraft);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to generate resume draft.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-6 panel p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
              <FileText className="h-3.5 w-3.5" /> AI Resume Studio
            </div>
            <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Analyze or Generate Resume</h2>
          </div>

          <Button variant="secondary" size="sm" onClick={handleGenerateDraft} disabled={generating}>
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-pine" />
            )}
            Auto-Generate from Profile
          </Button>
        </div>

        {projects.length > 0 && (
          <fieldset className="mb-4 space-y-2 text-sm">
            <legend>Include in generated draft</legend>
            {projects.map((p) => (
              <label className="block" key={p._id}>
                <input
                  type="checkbox"
                  checked={projectIds.includes(p._id)}
                  onChange={(e) =>
                    setProjectIds(
                      e.target.checked ? [...projectIds, p._id] : projectIds.filter((id) => id !== p._id),
                    )
                  }
                />{' '}
                {p.title} ({p.status === 'completed' ? 'Completed' : 'In progress'})
              </label>
            ))}
          </fieldset>
        )}
        {error && (
          <div className="mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-error">
            {error}
          </div>
        )}

        <form onSubmit={handleAnalyze} className="space-y-4">
          <textarea
            rows={12}
            placeholder="Paste your resume text here (or click Auto-Generate from Profile above)..."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper p-4 font-mono text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none leading-relaxed"
          />

          <Button type="submit" variant="accent" size="lg" className="w-full" disabled={analyzing}>
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Scoring Resume with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Analyze &amp; Update Resume Score
              </>
            )}
          </Button>
        </form>
        <Versions {...{ parent, select, rawText, setRawText, projectIds, setProjectIds }} />
      </div>

      <div className="lg:col-span-6 panel p-6">
        <h3 className="text-base font-bold text-ink">Estimated ATS score &amp; AI feedback</h3>

        {!report ? (
          <div className="mt-6 rounded-lg border border-line bg-paper p-10 text-center text-sm text-muted">
            Paste your resume or generate a draft on the left, then click{' '}
            <strong>Analyze &amp; Update Resume Score</strong> to get instant ATS feedback.
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            <div className="flex items-center justify-between rounded-lg border border-pine/30 bg-pine/10 p-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase text-pine">
                  Estimated ATS compatibility
                </p>
                <p className="font-mono text-3xl font-bold text-ink">{report.score} / 100</p>
              </div>
              <div className="h-2 w-36 overflow-hidden rounded-full bg-wash">
                <div className="h-full rounded-full bg-pine" style={{ width: `${report.score}%` }} />
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-pine">
                <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
              </p>
              <ul className="space-y-1 text-xs text-ink">
                {(report.strengths || []).map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase text-warning">
                Missing ATS Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(report.missingKeywords || []).map((k, i) => (
                  <span
                    key={i}
                    className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-warning"
                  >
                    + {k}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-pine">
                <AlertCircle className="h-3.5 w-3.5" /> Priority Improvements
              </p>
              <ul className="space-y-1.5 text-xs text-ink">
                {(report.improvements || []).map((imp, i) => (
                  <li key={i} className="rounded-lg border border-line bg-paper p-2.5">
                    {imp}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {draft && !report && (
          <p className="mt-3 text-xs text-pine">
            Draft generated! Click &ldquo;Analyze &amp; Update Resume Score&rdquo; to score it.
          </p>
        )}
      </div>
    </div>
  );
}
