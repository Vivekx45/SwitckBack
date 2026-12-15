import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Button } from '../ui/Button';
export function useData(path, refresh = 0) {
  const [data, set] = useState({});
  useEffect(() => {
    let valid = true;
    if (path)
      api
        .get(path)
        .then((r) => {
          if (valid) set(r.data);
        })
        .catch((e) => {
          if (valid) set({ error: e.friendlyMessage });
        });
    return () => {
      valid = false;
    };
  }, [path, refresh]);
  return data;
}
export function Panel({ title, children, error }) {
  return (
    <section className="panel p-5 space-y-4 tools">
      {title && <h2 className="font-serif text-2xl">{title}</h2>}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      {children}
    </section>
  );
}
export function Action({ run, children, disabled, variant = 'secondary' }) {
  const [busy, setBusy] = useState(false),
    [msg, set] = useState('');
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      <Button
        variant={variant}
        disabled={disabled || busy}
        type="button"
        onClick={async () => {
          setBusy(true);
          set('');
          try {
            const r = await run();
            set(r?.data?.message || '');
          } catch (e) {
            set(e.friendlyMessage || e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Working…' : children}
      </Button>
      {msg && <span role="status">{msg}</span>}
    </span>
  );
}
export function Fields({ fields, submit, label = 'Save', initial = {}, children }) {
  const [draft, set] = useState(initial);
  return (
    <div className="space-y-3">
      {Object.entries(fields).map(([key, spec]) => {
        const [title, type = 'text', list] = Array.isArray(spec) ? spec : [spec];
        const attrs = { value: draft[key] ?? '', onChange: (e) => set({ ...draft, [key]: e.target.value }) };
        return (
          <label key={key} className="block text-sm">
            {title}
            {list ? (
              <select {...attrs}>
                <option value="">Choose…</option>
                {list.map((x) => (
                  <option key={x.id ?? x} value={x.id ?? x}>
                    {x.title ?? x}
                  </option>
                ))}
              </select>
            ) : type === 'textarea' ? (
              <textarea rows={4} {...attrs} />
            ) : (
              <input type={type} {...attrs} />
            )}
          </label>
        );
      })}
      {typeof children === 'function' ? children(draft, set) : children}
      <Action variant="primary" run={() => submit(draft)}>
        {label}
      </Action>
    </div>
  );
}
export function TaskForm({ task = {}, done }) {
  const date = new Date(task.scheduledDate || Date.now());
  return (
    <Fields
      fields={{
        title: 'Task',
        placement: ['Scheduling', null, ['Flexible', 'Pinned']],
        date: ['Study date', 'date'],
        category: ['Category', null, ['daily', 'weekly', 'milestone']],
        priority: ['Priority', null, ['High', 'Medium', 'Low']],
        minutes: ['Minutes', 'number'],
        reminder: ['Optional reminder', 'datetime-local'],
      }}
      initial={{
        title: task.title,
        placement: task.pinned ? 'Pinned' : 'Flexible',
        priority: task.priority || 'Medium',
        category: task.category || 'daily',
        minutes: task.minutes || 30,
        reminder: task.remindAt
          ? new Date(new Date(task.remindAt).getTime() - new Date(task.remindAt).getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 16)
          : '',
        date: date.toLocaleDateString('sv-SE'),
      }}
      label={task._id ? 'Update task' : 'Add task'}
      submit={async (d) => {
        const body = {
          ...d,
          topicId: task.topicId,
          pinned: d.placement === 'Pinned',
          planVersion: task.planVersion,
          scheduledDate: new Date(d.date + 'T12:00:00').toISOString(),
          remindAt: d.reminder ? new Date(d.reminder).toISOString() : null,
        };
        const r = task._id
          ? await api.put('/dashboard/tasks/' + task._id, body)
          : await api.post('/dashboard/tasks', body);
        await done(r.data.task);
      }}
    />
  );
}
