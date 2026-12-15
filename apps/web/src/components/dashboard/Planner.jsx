import { Compare } from './Settings';
import { JobDates } from './Jobs';
import { useState, useEffect } from 'react';
import { Action, Fields, TaskForm, Panel, useData } from './Tools';
import CalendarWidget from './CalendarWidget';
import api from '../../services/api';
export function Reminders({ refresh, navigate }) {
  const [version, bump] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => bump((n) => n + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  const { rows = [] } = useData('/reminders', refresh + '-' + version);
  if (!rows.length) return null;
  return (
    <Panel title="Due reminders">
      {rows.map((r) => (
        <div key={r._id} className="flex items-center justify-between gap-2">
          <button className="text-left" onClick={() => navigate(r.tab)}>
            {r.title} · {new Date(r.due).toLocaleString()}
          </button>
          <Action
            run={async () => {
              await api.patch('/reminders/' + r._id, {});
              bump((n) => n + 1);
            }}
          >
            Dismiss
          </Action>
        </div>
      ))}
    </Panel>
  );
}
export function Memory() {
  const [n, update] = useState(0);
  const data = useData('/mentor/memory', n);
  return (
    <details className="tools">
      <summary>Mentor context and memory</summary>
      <p>
        Includes your learning profile, gaps, tasks and recent results. Save only goals you want remembered.
      </p>
      <div className="max-h-32 overflow-auto text-xs">
        {data.error && <p role="alert">{data.error}</p>}
        {data.snapshot && (
          <p>
            Readiness · {data.snapshot.score ?? 'Pending'} · {data.snapshot.coverage}% coverage
          </p>
        )}
        {data.quizzes?.map((q) => (
          <p key={q._id}>
            Quiz ·{' '}
            {Object.entries(q.results || {})
              .map(([name, value]) => name + ' ' + value + '%')
              .join(', ')}
          </p>
        ))}
        {data.rounds?.map((r) => (
          <p key={r._id}>
            Interview · {r.overallScore}/100 · {r.finalSummary}
          </p>
        ))}
        {data.projects?.map((p) => (
          <p key={p._id}>
            {p.skill} · {p.score}/100
          </p>
        ))}
        {data.report && (
          <p>
            Resume · {data.report.score}/100 · {(data.report.missingKeywords || []).join(', ')}
          </p>
        )}
      </div>
      <Fields
        key={data.memory || 'empty'}
        initial={{ text: data.memory, scope: data.scope ? 'role' : 'all' }}
        fields={{
          text: ['Remembered goals', 'textarea'],
          scope: [
            'Use for',
            null,
            [
              { id: 'all', title: 'All careers' },
              { id: 'role', title: 'Current career' },
            ],
          ],
          days: ['Expire after days (optional, up to 365)', 'number'],
        }}
        submit={async (b) => {
          await api.put('/mentor/memory', b);
          update(n + 1);
        }}
      />
      <Action
        run={async () => {
          await api.delete('/mentor/memory');
          update(n + 1);
        }}
      >
        Clear memory
      </Action>
    </details>
  );
}
const day = (d) => new Date(d).toLocaleDateString('sv-SE');
export default function Planner({ role, tasks, setTasks, profile, refresh }) {
  const [compare, show] = useState(false);
  const [offset, move] = useState(0),
    [edit, open] = useState(null),
    [version, set] = useState(0),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const {
    summary,
    suggestions = [],
    snapshots = [],
    skills = [],
    reports = [],
    rounds = [],
    error,
  } = useData('/reports/weekly', refresh + '-' + version);
  const { weeks = [] } = useData('/reports/history', refresh + '-' + version);
  const start = new Date(now);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + 7 * offset);
  const dates = Array.from({ length: 7 }, (_, i) =>
    day(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)),
  );
  const planned = tasks
    .filter((t) => dates.includes(day(t.scheduledDate)))
    .reduce((n, t) => n + (t.minutes || 30), 0);
  const capacity = Math.floor((profile.weeklyHours * 60) / 7);
  const load = dates.map((date) => ({
    date,
    total: tasks.filter((t) => day(t.scheduledDate) === date).reduce((sum, t) => sum + (t.minutes || 30), 0),
  }));
  const moves = [];
  for (const t of [...tasks]
    .filter((t) => !t.pinned && !t.isCompleted && t.category !== 'milestone')
    .sort((a, b) => (b.minutes || 30) - (a.minutes || 30))) {
    const origin = load.find((d) => d.date === day(t.scheduledDate));
    const overdue = offset === 0 && day(t.scheduledDate) < day(now);
    if (!overdue && (!origin || origin.total <= capacity)) continue;
    const duration = t.minutes || 30;
    const target = load
      .filter((d) => d !== origin && d.date >= day(now) && d.total + duration <= capacity)
      .sort((a, b) => a.total - b.total)[0];
    if (!target) continue;
    target.total += duration;
    if (origin) origin.total -= duration;
    moves.push({ ...t, scheduledDate: target.date + 'T12:00', remindAt: null });
  }
  const decide = async (s, status) => {
    await api.patch('/learning/suggestions/' + s.key, { status, planVersion: s.planVersion });
    set((v) => v + 1);
  };
  const done = async (task) => {
    setTasks((prev) => [...prev.filter((t) => t._id !== task._id), task]);
    if (edit.key) await decide(edit, 'scheduled');
    open(null);
  };
  const item = (t) => (
    <div key={t._id}>
      <button onClick={() => open(t)}>
        {t.isCompleted ? '✓ ' : ''}
        {t.pinned ? 'Pinned · ' : ''}
        {t.title} · {t.minutes || 30} min
      </button>
    </div>
  );
  return (
    <>
      <Panel title="Your week" error={error}>
        <JobDates />
        <details>
          <summary>Weekly history</summary>
          {weeks.map((w) => (
            <p key={w._id}>
              {new Date(w.week * 86400000).toISOString().slice(0, 10)} · {w.role} · Plan{' '}
              {w.planVersion.slice(-6)} · {w.summary.completed} tasks · {w.summary.days} days
            </p>
          ))}
        </details>
        <p>
          {summary?.days || 0} productive days · {summary?.actions || 0} activities this week
        </p>
        <p>
          {summary?.completed || 0} tasks completed ·{' '}
          {summary?.delta == null
            ? 'No score change measured yet'
            : summary.delta + ' readiness points this week'}
        </p>
        {summary?.weaknesses?.length > 0 && <p>Skills for revision · {summary.weaknesses.join(', ')}</p>}
        <h3 className="font-semibold">Today</h3>
        {summary?.today?.map((t, i) => (
          <p key={i}>
            {t.title} · {t.minutes} min
          </p>
        ))}
        {tasks
          .filter((t) => !t.isCompleted && day(t.scheduledDate) < day(now))
          .map((t) => (
            <div key={t._id} className="bg-wash p-3">
              Due · {item(t)}
            </div>
          ))}
        <div className="flex flex-wrap gap-3">
          <Action run={() => move(offset - 1)}>Previous week</Action>
          <Action run={() => move(0)}>This week</Action>
          <Action run={() => move(offset + 1)}>Next week</Action>
          <Action run={() => open({})}>New task</Action>
        </div>
        <p>
          {planned} of {profile.weeklyHours * 60} planned minutes{' '}
          {planned > profile.weeklyHours * 60 ? ' · Over capacity. Choose a task to reschedule.' : ''}
        </p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          {dates.map((date) => (
            <div className="p-3 bg-wash rounded-xl" key={date}>
              <button className="text-pine" onClick={() => open({ scheduledDate: date + 'T12:00' })}>
                {date} +
              </button>
              {tasks.filter((t) => day(t.scheduledDate) === date).map(item)}
            </div>
          ))}
        </div>
        <details open={moves.length > 0}>
          <summary>Balance workload · {capacity} minutes per day</summary>
          <p>
            Pinned tasks and milestones stay in place. Review each move and choose a new reminder before
            saving.
          </p>
          {moves.length === 0 && <p>No flexible moves fit the current daily limits.</p>}
          {moves.map((t) => (
            <div key={t._id}>
              <Action run={() => open(t)}>
                Review moving {t.title} to {day(t.scheduledDate)}
              </Action>
            </div>
          ))}
        </details>
        {edit && (
          <div key={JSON.stringify(edit)}>
            <TaskForm task={edit} done={done} />
            <Action run={() => open(null)}>Cancel</Action>
          </div>
        )}
      </Panel>
      <div className="grid md:grid-cols-2 gap-4">
        <CalendarWidget tasks={tasks} />
        <Panel title="Revision queue">
          {suggestions.length > 0 && (
            <>
              <p>Next steps · {summary?.reviews.join(' · ')}</p>
              <Action run={() => show(true)}>Compare a roadmap using recent results</Action>
            </>
          )}
          {compare && <Compare goal={role} close={() => show(false)} />}
          {!suggestions.length && <p>Take a quiz to see upcoming reviews.</p>}
          {suggestions.map((s) => (
            <div key={s.key}>
              <strong>{s.title}</strong> · {s.rows[0].score}% · due {day(s.due)}
              <div>
                <Action
                  run={() => {
                    open({ ...s, scheduledDate: s.due });
                    window.scrollTo(0, 0);
                  }}
                >
                  Schedule
                </Action>{' '}
                <Action run={() => decide(s, 'dismissed')}>Dismiss</Action>
              </div>
            </div>
          ))}
        </Panel>
      </div>
      <Panel title="Progress over time">
        <p>Oldest to newest</p>
        {skills.map(([skill, rows]) => (
          <p key={skill}>
            {skill} ·{' '}
            {rows
              .map((x) => x.score + '%')
              .reverse()
              .join(' → ')}
          </p>
        ))}
        <p>Resume · {reports.map((x) => x.score).join(' → ') || 'Awaiting review'}</p>
        <p>Interview · {rounds.map((x) => x.overallScore).join(' → ') || 'Awaiting practice'}</p>
        {snapshots
          .slice()
          .reverse()
          .map((s) => (
            <div key={s._id}>
              {day(s.createdAt)} · Readiness {s.score ?? '—'} · {s.coverage}% coverage
              <progress max="100" value={s.score || 0} />
            </div>
          ))}
      </Panel>
    </>
  );
}
