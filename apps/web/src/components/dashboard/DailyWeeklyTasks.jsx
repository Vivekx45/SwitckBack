import { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, ListTodo } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function DailyWeeklyTasks({ tasks, setTasks }) {
  const [filter, setFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('daily');
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState('');
  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.category === filter);

  const handleToggle = async (id) => {
    setError('');
    try {
      const res = await api.patch(`/dashboard/tasks/${id}`);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update the task. Please try again.');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || adding) return;
    setAdding(true);
    setError('');
    try {
      const res = await api.post('/dashboard/tasks', { title: newTitle, category: newCategory });
      setTasks((prev) => [...prev, res.data.task]);
      setNewTitle('');
    } catch (err) {
      setError(err.friendlyMessage || 'Could not add the task. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.delete(`/dashboard/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not update the task. Please try again.');
    }
  };

  return (
    <div className="panel p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
            <ListTodo className="h-4 w-4 text-pine" />
            Daily &amp; Weekly Program Tasks
          </h3>
          <p className="font-mono text-[11px] text-muted">
            {completedCount}/{tasks.length} completed ({progressPct}%)
          </p>
        </div>

        <div className="flex gap-1 rounded-lg border border-line bg-paper p-1">
          {['all', 'daily', 'weekly', 'milestone'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition cursor-pointer ${
                filter === tab ? 'bg-pine text-on-accent' : 'text-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-wash">
        <div
          className="h-full rounded-full bg-pine transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {error && (
        <p role="alert" className="mb-3 text-sm text-error">
          {error}
        </p>
      )}
      <form onSubmit={handleAdd} className="mb-4 flex flex-wrap gap-2">
        <input
          type="text"
          placeholder="Add a custom study task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-pine focus:outline-none"
        />
        <select
          aria-label="Task category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="rounded-lg border border-line bg-paper px-2.5 py-2 text-xs text-ink"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="milestone">Milestone</option>
        </select>
        <Button type="submit" variant="accent" size="sm" disabled={adding || !newTitle.trim()}>
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </form>

      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No tasks in this category yet.</p>
        ) : (
          filteredTasks.map((t) => (
            <div
              key={t._id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-paper px-3.5 py-2.5"
            >
              <button
                type="button"
                aria-pressed={t.isCompleted}
                onClick={() => handleToggle(t._id)}
                className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
              >
                {t.isCompleted ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-pine" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-muted" />
                )}
                <span
                  className={`text-xs font-medium ${t.isCompleted ? 'line-through text-muted' : 'text-ink'}`}
                >
                  {t.title}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span className="rounded border border-line bg-panel px-2 py-0.5 font-mono text-[11px] uppercase text-muted">
                  {t.topicId && 'Roadmap · '}
                  {t.category}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(t._id)}
                  className="text-muted hover:text-error transition cursor-pointer"
                  aria-label="Delete task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
