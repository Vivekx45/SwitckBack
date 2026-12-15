import { Compare } from './Settings';
import { TaskForm } from './Tools';
import { useEffect, useState } from 'react';
import { Map, RefreshCw, ExternalLink, CheckSquare, Square, Loader2, Flag } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function RoadmapView({ role, tasks, setTasks }) {
  const [compare, show] = useState(false),
    [adding, add] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/roadmap')
      .then((res) => setRoadmap(res.data.roadmap))
      .catch((err) => setError(err.friendlyMessage || 'Failed to load roadmap.'))
      .finally(() => setLoading(false));
  }, []);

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
      <div className="flex flex-col items-center justify-center panel py-20 text-sm text-muted">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-pine" />
        Building your personalized week-by-week roadmap with Gemini AI...
      </div>
    );
  }

  const allTopics = (roadmap?.weeks || []).flatMap((w) => w.topics || []);
  const doneTopics = allTopics.filter((t) => t.isCompleted).length;
  const pct = allTopics.length ? Math.round((doneTopics / allTopics.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {compare && <Compare goal={role} close={() => show(false)} />}
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-error">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 panel p-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
            <Map className="h-3.5 w-3.5" />{' '}
            {roadmap?.sample ? 'Sample learning roadmap' : 'Personalized learning roadmap'}
          </div>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">
            {roadmap?.targetRole || 'Your learning plan'}{' '}
            <span className="font-mono text-sm font-normal text-muted">
              ({roadmap?.weeklyHours || 10} hrs/wk)
            </span>
          </h2>
          <p className="mt-1 font-mono text-sm text-muted">
            {doneTopics}/{allTopics.length} topics completed ({pct}%)
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={() => show(true)}>
          <RefreshCw className="h-3.5 w-3.5" />
          Compare a new plan
        </Button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-wash">
        <div
          className="h-full rounded-full bg-pine transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="space-y-4">
        {!roadmap?.weeks?.length && !error && (
          <p className="panel p-5 text-muted">Generate your roadmap to see your weekly milestones.</p>
        )}
        {(roadmap?.weeks || []).map((week, wIdx) => (
          <div key={wIdx} className="panel p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-pine/30 bg-pine/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-pine">
                    {week.weekLabel}
                  </span>
                  <span className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-[11px] text-ink">
                    {week.phase}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-ink">{week.focus}</h3>
              </div>

              {week.milestone && (
                <div className="flex items-center gap-1.5 rounded-lg border border-pine/30 bg-pine/10 px-3 py-1.5 text-xs text-pine">
                  <Flag className="h-3.5 w-3.5 shrink-0" />
                  <span>Milestone: {week.milestone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              {(week.topics || []).map((topic, tIdx) => (
                <div
                  key={tIdx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-paper px-4 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(wIdx, tIdx)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    {topic.isCompleted ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-pine" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-muted" />
                    )}
                    <span
                      className={`text-xs font-medium ${topic.isCompleted ? 'line-through text-muted' : 'text-ink'}`}
                    >
                      {topic.title}
                    </span>
                  </button>

                  {tasks.some((t) => t.topicId === topic._id) ? (
                    <span>Scheduled</span>
                  ) : (
                    <Button variant="secondary" onClick={() => add(adding === topic._id ? '' : topic._id)}>
                      Add to tasks
                    </Button>
                  )}
                  {adding === topic._id && (
                    <TaskForm
                      task={{ topicId: topic._id, title: topic.title }}
                      done={(task) => {
                        setTasks((p) => [...p, task]);
                        add('');
                      }}
                    />
                  )}
                  {topic.resourceName && (
                    <a
                      href={/^https?:\/\//i.test(topic.resourceUrl) ? topic.resourceUrl : undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2.5 py-1 text-[11px] text-pine hover:border-pine/50 transition"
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
