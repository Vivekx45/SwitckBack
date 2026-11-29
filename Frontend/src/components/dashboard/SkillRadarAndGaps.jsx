import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export default function SkillRadarAndGaps({ careerPlan }) {
  const radarData = careerPlan?.radarData || [];
  const strengths = careerPlan?.strengths || [];
  const gaps = careerPlan?.skillGaps || [];

  const priorityBadge = (p) => {
    if (p === 'High') return 'bg-red-500/15 text-red-300 border-red-500/30';
    if (p === 'Medium') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-slate-700/40 text-slate-300 border-slate-600';
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Radar Chart */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <h3 className="text-base font-bold text-white">Skill Radar vs. Industry Benchmark</h3>
        <p className="text-xs text-slate-400">
          Visualizing your current level against {careerPlan?.targetRole || 'target'} expectations.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="domain" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="You"
                dataKey="current"
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.45}
              />
              <Radar
                name="Benchmark"
                dataKey="benchmark"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.15}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Strengths */}
        <div className="mt-4 border-t border-slate-800 pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="h-4 w-4" /> Top Strengths
          </p>
          <ul className="space-y-1.5">
            {strengths.map((s, idx) => (
              <li key={idx} className="text-xs text-slate-300">
                • {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Priority Skill Gaps */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              AI-Identified Skill Gaps
            </h3>
            <p className="text-xs text-slate-400">
              Prioritized list of what to close first for {careerPlan?.targetRole || 'your goal'}.
            </p>
          </div>
          <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
            {gaps.length} Gaps Found
          </span>
        </div>

        <div className="space-y-3">
          {gaps.map((g, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-950 p-4 hover:border-slate-700 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-white">{g.skill}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${priorityBadge(
                      g.priority
                    )}`}
                  >
                    {g.priority} Priority
                  </span>
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400">
                    {g.difficulty}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{g.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
