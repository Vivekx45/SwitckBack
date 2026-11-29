import { useEffect, useState } from 'react';
import { Map, RefreshCw, ExternalLink, CheckSquare, Square, Loader2, Flag } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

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
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-[#111114] py-20 text-xs text-zinc-400">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-blue-400" />
        Building your personalized week-by-week roadmap with Gemini AI...
      </div>
    );
  }

  const allTopics = (roadmap?.weeks || []).flatMap((w) => w.topics || []);
  const doneTopics = allTopics.filter((t) => t.isCompleted).length;
  const pct = allTopics.length ? Math.round((doneTopics / allTopics.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111114] p-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-400">
            <Map className="h-3.5 w-3.5" /> Personalized Learning Roadmap
          </div>
          <h2 className="mt-1 text-xl font-bold text-zinc-50">
            {roadmap?.targetRole} <span className="font-mono text-sm font-normal text-zinc-400">({roadmap?.weeklyHours || 10} hrs/wk)</span>
          </h2>
          <p className="mt-1 font-mono text-xs text-zinc-400">
            {doneTopics}/{allTopics.length} topics completed ({pct}%)
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleRegenerate} disabled={regenerating}>
          <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
          {regenerating ? 'Regenerating...' : 'Regenerate with AI'}
        </Button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="space-y-4">
        {(roadmap?.weeks || []).map((week, wIdx) => (
          <div key={wIdx} className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-400">
                    {week.weekLabel}
                  </span>
                  <span className="rounded border border-zinc-800 bg-[#09090b] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                    {week.phase}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-zinc-100">{week.focus}</h3>
              </div>

              {week.milestone && (
                <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
                  <Flag className="h-3.5 w-3.5 shrink-0" />
                  <span>Milestone: {week.milestone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              {(week.topics || []).map((topic, tIdx) => (
                <div
                  key={tIdx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(wIdx, tIdx)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    {topic.isCompleted ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-zinc-500" />
                    )}
                    <span className={`text-xs font-medium ${topic.isCompleted ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                      {topic.title}
                    </span>
                  </button>

                  {topic.resourceName && (
                    <a
                      href={topic.resourceUrl && topic.resourceUrl !== '#' ? topic.resourceUrl : undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-[#111114] px-2.5 py-1 text-[11px] text-blue-400 hover:border-blue-500/50 transition"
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
