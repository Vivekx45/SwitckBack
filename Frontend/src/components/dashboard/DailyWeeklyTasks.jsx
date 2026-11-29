import { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, ListTodo } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

export default function DailyWeeklyTasks({ tasks, setTasks }) {
  const [filter, setFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('daily');
  const [adding, setAdding] = useState(false);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.category === filter);

  const handleToggle = async (id) => {
    try {
      const res = await api.patch(`/dashboard/tasks/${id}`);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
    } catch {}
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || adding) return;
    setAdding(true);
    try {
      const res = await api.post('/dashboard/tasks', { title: newTitle, category: newCategory });
      setTasks((prev) => [...prev, res.data.task]);
      setNewTitle('');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/dashboard/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {}
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
            <ListTodo className="h-4 w-4 text-blue-400" />
            Daily &amp; Weekly Program Tasks
          </h3>
          <p className="font-mono text-[11px] text-zinc-400">
            {completedCount}/{tasks.length} completed ({progressPct}%)
          </p>
        </div>

        <div className="flex gap-1 rounded-lg border border-zinc-800 bg-[#09090b] p-1">
          {['all', 'daily', 'weekly', 'milestone'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition cursor-pointer ${
                filter === tab ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Add a custom study task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-800 bg-[#09090b] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-[#09090b] px-2.5 py-2 text-xs text-zinc-200"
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
          <p className="py-6 text-center text-xs text-zinc-500">No tasks in this category yet.</p>
        ) : (
          filteredTasks.map((t) => (
            <div
              key={t._id}
              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5"
            >
              <button
                type="button"
                onClick={() => handleToggle(t._id)}
                className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
              >
                {t.isCompleted ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-zinc-500" />
                )}
                <span className={`text-xs font-medium ${t.isCompleted ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                  {t.title}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-400">
                  {t.category}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(t._id)}
                  className="text-zinc-600 hover:text-red-400 transition cursor-pointer"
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
