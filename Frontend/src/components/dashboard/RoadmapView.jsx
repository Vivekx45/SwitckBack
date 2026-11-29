import { useEffect, useState } from 'react';
import { Map, RefreshCw, ExternalLink, CheckSquare, Square, Loader2, Flag } from 'lucide-react';
import api from '../../services/api';

export default function RoadmapView() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/roadmap')
      .then((res) => setRoadmap(res.data.roadmap))
      .catch((err) => setError(err.friendlyMessage || 'Failed to load roadmap.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    setError('');
    try {
      const res = await api.post('/roadmap/generate');
      setRoadmap(res.data.roadmap);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to regenerate roadmap.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleToggle = async (wIdx, tIdx) => {
    try {
      const res = await api.patch(`/roadmap/toggle/${wIdx}/${tIdx}`);
      setRoadmap(res.data.roadmap);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to update topic.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 py-20 text-sm text-slate-400">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-indigo-400" />
        Building your personalized week-by-week roadmap with Gemini AI...
      </div>
    );
  }

  const allTopics = (roadmap?.weeks || []).flatMap((w) => w.topics || []);
  const doneTopics = allTopics.filter((t) => t.isCompleted).length;
  const pct = allTopics.length ? Math.round((doneTopics / allTopics.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
            <Map className="h-4 w-4" /> Personalized Learning Roadmap
          </div>
          <h2 className="mt-1 text-2xl font-bold text-white">
            {roadmap?.targetRole} ({roadmap?.weeklyHours || 10} hrs/week)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {doneTopics} of {allTopics.length} topics completed ({pct}%)
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegenerate}
          disabled={regenerating}
          className="flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-600/20 px-4 py-2.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30 disabled:opacity-50 transition"
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
          {regenerating ? 'Regenerating...' : 'Regenerate with AI'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Week Blocks */}
      <div className="space-y-4">
        {(roadmap?.weeks || []).map((week, wIdx) => (
          <div
            key={wIdx}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-500/20 px-2.5 py-0.5 text-xs font-bold text-indigo-300">
                    {week.weekLabel}
                  </span>
                  <span className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                    {week.phase}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{week.focus}</h3>
              </div>

              {week.milestone && (
                <div className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
                  <Flag className="h-3.5 w-3.5 shrink-0" />
                  <span>Milestone: {week.milestone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {(week.topics || []).map((topic, tIdx) => (
                <div
                  key={tIdx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(wIdx, tIdx)}
                    className="flex items-center gap-3 text-left"
                  >
                    {topic.isCompleted ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        topic.isCompleted ? 'line-through text-slate-500' : 'text-slate-200'
                      }`}
                    >
                      {topic.title}
                    </span>
                  </button>

                  {topic.resourceName && (
                    <a
                      href={topic.resourceUrl && topic.resourceUrl !== '#' ? topic.resourceUrl : undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-cyan-300 hover:border-cyan-500/50 transition"
                    >
                      {topic.resourceName}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
