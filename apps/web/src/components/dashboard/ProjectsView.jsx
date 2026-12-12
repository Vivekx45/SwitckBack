import { useEffect, useState } from 'react';
import { FolderGit2, RefreshCw, Loader2, CheckCircle2, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function ProjectsView() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [githubInputs, setGithubInputs] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/projects')
      .then((res) => setProjects(res.data.projects || []))
      .catch((err) => setError(err.friendlyMessage || 'Failed to load projects.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      const res = await api.post('/projects/generate');
      setProjects(res.data.projects || []);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to refresh projects.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleUpdate = async (id, payload) => {
    try {
      const res = await api.patch(`/projects/${id}`, payload);
      setProjects((prev) => prev.map((p) => (p._id === id ? res.data.project : p)));
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to update project.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center panel py-20 text-sm text-muted">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-pine" />
        Curating practical portfolio projects with Gemini AI...
      </div>
    );
  }

  const diffBadge = (d) => {
    if (d === 'Beginner') return 'bg-pine/10 text-pine border-pine/30';
    if (d === 'Intermediate') return 'bg-amber-500/10 text-warning border-amber-500/30';
    return 'bg-pine/10 text-pine border-pine/30';
  };

  const completedCount = projects.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-error">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 panel p-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
            <FolderGit2 className="h-3.5 w-3.5" /> Project Workshop &amp; Portfolio Tracker
          </div>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Hands-On Portfolio Projects</h2>
          <p className="mt-1 font-mono text-sm text-muted">
            {completedCount}/{projects.length} projects completed for your portfolio
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Generating...' : 'Refresh Recommendations'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.length === 0 && !error && <p className="panel p-5 text-muted">Refresh recommendations to find projects for your profile.</p>}
        {projects.map((p) => {
          const isExpanded = expandedId === p._id;
          return (
            <div
              key={p._id}
              className="flex flex-col justify-between panel p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${diffBadge(p.difficulty)}`}>
                    {p.difficulty}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px] text-muted">
                    <Clock className="h-3 w-3" /> {p.estimatedTime}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-ink">{p.title}</h3>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">{p.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(p.techStack || []).map((t, i) => (
                    <span
                      key={i}
                      className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[11px] text-pine"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs text-pine">
                  <strong>Outcome:</strong> {p.learningOutcome}
                </p>

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : p._id)}
                  className="mt-3 flex items-center gap-1 text-xs font-medium text-pine hover:underline cursor-pointer"
                >
                  {isExpanded ? (
                    <>Hide Build Steps <ChevronUp className="h-3.5 w-3.5" /></>
                  ) : (
                    <>View Step-by-Step Build Guide <ChevronDown className="h-3.5 w-3.5" /></>
                  )}
                </button>

                {isExpanded && (
                  <ol className="mt-3 list-inside list-decimal space-y-1.5 rounded-lg border border-line bg-paper p-3.5 text-xs text-ink">
                    {(p.steps || []).map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="mt-5 space-y-3 border-t border-line/80 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted">Status:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['recommended', 'in_progress', 'completed'].map((st) => (
                      <button
                        key={st}
                        aria-pressed={p.status === st}
                        type="button"
                        onClick={() => handleUpdate(p._id, { status: st })}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition cursor-pointer ${
                          p.status === st
                            ? 'bg-pine text-on-accent'
                            : 'border border-line bg-paper text-muted hover:text-ink'
                        }`}
                      >
                        {st === 'completed' && <CheckCircle2 className="mr-1 inline h-3 w-3" />}
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdate(p._id, { githubUrl: githubInputs[p._id] ?? p.githubUrl });
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="url"
                    placeholder="Paste GitHub repo URL..."
                    value={githubInputs[p._id] ?? p.githubUrl ?? ''}
                    onChange={(e) =>
                      setGithubInputs((prev) => ({ ...prev, [p._id]: e.target.value }))
                    }
                    className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs text-ink placeholder:text-muted"
                  />
                  <Button type="submit" variant="secondary" size="sm">Save Link</Button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
