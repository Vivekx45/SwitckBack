import { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, ListTodo } from 'lucide-react';
import api from '../../services/api';

export default function DailyWeeklyTasks({ tasks, setTasks }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'daily' | 'weekly' | 'milestone'
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('daily');
  const [adding, setAdding] = useState(false);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks =
    filter === 'all' ? tasks : tasks.filter((t) => t.category === filter);

  const handleToggle = async (id) => {
    const res = await api.patch(`/dashboard/tasks/${id}`);
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data.task : t)));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || adding) return;
    setAdding(true);
    try {
      const res = await api.post('/dashboard/tasks', {
        title: newTitle,
        category: newCategory,
      });
      setTasks((prev) => [...prev, res.data.task]);
      setNewTitle('');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/dashboard/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <ListTodo className="h-4 w-4 text-indigo-400" />
            Daily &amp; Weekly Program Tasks
          </h3>
          <p className="text-xs text-slate-400">
            {completedCount} of {tasks.length} tasks completed ({progressPct}%)
          </p>
        </div>

        <div className="flex gap-1 rounded-lg bg-slate-950 p-1 border border-slate-800">
          {['all', 'daily', 'weekly', 'milestone'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Program Progress Bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Add Task */}
      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Add a custom study task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="milestone">Milestone</option>
        </select>
        <button
          type="submit"
          disabled={adding || !newTitle.trim()}
          className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </form>

      {/* Task List */}
      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">No tasks in this category yet.</p>
        ) : (
          filteredTasks.map((t) => (
            <div
              key={t._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5"
            >
              <button
                type="button"
                onClick={() => handleToggle(t._id)}
                className="flex flex-1 items-center gap-2.5 text-left"
              >
                {t.isCompleted ? (
                  <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-slate-500" />
                )}
                <span
                  className={`text-xs font-medium ${
                    t.isCompleted ? 'line-through text-slate-500' : 'text-slate-200'
                  }`}
                >
                  {t.title}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-400">
                  {t.category}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(t._id)}
                  className="text-slate-600 hover:text-red-400 transition"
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
