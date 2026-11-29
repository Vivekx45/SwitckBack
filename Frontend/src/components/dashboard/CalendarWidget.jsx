import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarWidget({ tasks }) {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const year = today.getFullYear();
  const month = today.getMonth();
  const monthName = today.toLocaleString('default', { month: 'long' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

  // Map day-of-month -> tasks
  const tasksByDay = {};
  (tasks || []).forEach((t) => {
    const d = new Date(t.scheduledDate);
    if (d.getMonth() === month && d.getFullYear() === year) {
      const dayNum = d.getDate();
      tasksByDay[dayNum] = tasksByDay[dayNum] || [];
      tasksByDay[dayNum].push(t);
    }
  });

  const selectedTasks = tasksByDay[selectedDay] || [];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-bold text-white">
          <CalendarIcon className="h-4 w-4 text-cyan-400" />
          Study Calendar
        </h3>
        <span className="text-xs font-semibold text-slate-400">
          {monthName} {year}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500 mb-1.5">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const hasTasks = Boolean(tasksByDay[day]?.length);
          const isToday = day === today.getDate();
          const isSelected = day === selectedDay;

          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`relative flex h-8 items-center justify-center rounded-lg font-medium transition ${
                isSelected
                  ? 'bg-indigo-600 text-white'
                  : isToday
                  ? 'border border-cyan-500/50 text-cyan-300'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {day}
              {hasTasks && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-slate-800 pt-3">
        <p className="mb-1.5 text-xs font-semibold text-slate-400">
          Scheduled for {monthName} {selectedDay}:
        </p>
        {selectedTasks.length > 0 ? (
          <ul className="space-y-1">
            {selectedTasks.map((t) => (
              <li key={t._id} className="text-xs text-slate-200 truncate">
                • {t.title}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">No tasks scheduled on this date.</p>
        )}
      </div>
    </div>
  );
}
