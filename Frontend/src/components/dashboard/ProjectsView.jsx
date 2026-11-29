import { useEffect, useState } from 'react';
import { FolderGit2, RefreshCw, Loader2, CheckCircle2, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';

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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 py-20 text-sm text-slate-400">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-cyan-400" />
        Curating practical portfolio projects with Gemini AI...
      </div>
    );
  }

  const diffBadge = (d) => {
    if (d === 'Beginner') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (d === 'Intermediate') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
  };

  const completedCount = projects.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <FolderGit2 className="h-4 w-4" /> Project Workshop &amp; Portfolio Tracker
          </div>
          <h2 className="mt-1 text-2xl font-bold text-white">Hands-On Portfolio Projects</h2>
          <p className="mt-1 text-xs text-slate-400">
            {completedCount} of {projects.length} projects completed for your portfolio
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-600/20 px-4 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-600/30 disabled:opacity-50 transition"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Generating...' : 'Refresh Recommendations'}
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((p) => {
          const isExpanded = expandedId === p._id;
          return (
            <div
              key={p._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${diffBadge(
                      p.difficulty
                    )}`}
                  >
                    {p.difficulty}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" /> {p.estimatedTime}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{p.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(p.techStack || []).map((t, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 text-[11px] text-indigo-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs text-emerald-300">
                  <strong>Outcome:</strong> {p.learningOutcome}
                </p>

                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : p._id)}
                  className="mt-3 flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline"
                >
                  {isExpanded ? (
                    <>
                      Hide Build Steps <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      View Step-by-Step Build Guide <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>

                {isExpanded && (
                  <ol className="mt-3 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs text-slate-300 list-decimal list-inside">
                    {(p.steps || []).map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Status & GitHub Link */}
              <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400">Status:</span>
                  <div className="flex gap-1.5">
                    {['recommended', 'in_progress', 'completed'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdate(p._id, { status: st })}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                          p.status === st
                            ? st === 'completed'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-indigo-600 text-white'
                            : 'border border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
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
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    Save Link
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
