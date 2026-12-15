import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarWidget({ tasks }) {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const [offset, move] = useState(0);
  const date = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const year = date.getFullYear(),
    month = date.getMonth();
  const monthName = date.toLocaleString('default', { month: 'long' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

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
    <div className="panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
          <CalendarIcon className="h-4 w-4 text-pine" />
          Study Calendar
        </h3>
        <span className="font-mono text-sm text-muted">
          <button
            aria-label="Previous month"
            onClick={() => {
              move(offset - 1);
              setSelectedDay(1);
            }}
          >
            ‹{' '}
          </button>{' '}
          {monthName} {year}{' '}
          <button
            aria-label="Next month"
            onClick={() => {
              move(offset + 1);
              setSelectedDay(1);
            }}
          >
            {' '}
            ›
          </button>
        </span>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-semibold text-muted">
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
          const isToday = !offset && day === today.getDate();
          const isSelected = day === selectedDay;

          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`relative flex h-8 items-center justify-center rounded-lg font-mono text-xs transition cursor-pointer ${
                isSelected
                  ? 'bg-pine text-on-accent'
                  : isToday
                    ? 'border border-pine/50 text-pine'
                    : 'text-ink hover:bg-wash'
              }`}
            >
              {day}
              {hasTasks && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-pine" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-line/80 pt-3">
        <p className="mb-1.5 font-mono text-[11px] text-muted">
          Scheduled for {monthName} {selectedDay}:
        </p>
        {selectedTasks.length > 0 ? (
          <ul className="space-y-1">
            {selectedTasks.map((t) => (
              <li key={t._id} className="truncate text-xs text-ink">
                • {t.title}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No tasks scheduled on this date.</p>
        )}
      </div>
    </div>
  );
}
