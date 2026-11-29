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
    if (p === 'High') return 'bg-red-500/10 text-red-400 border-red-500/30';
    if (p === 'Medium') return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
    return 'bg-zinc-800 text-zinc-300 border-zinc-700';
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-5 rounded-xl border border-zinc-800 bg-[#111114] p-5">
        <h3 className="text-sm font-semibold text-zinc-50">Skill Radar vs. Industry Benchmark</h3>
        <p className="text-xs text-zinc-400">
          Current level vs. {careerPlan?.targetRole || 'target'} expectations.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="#27272a" />
              <PolarAngleAxis dataKey="domain" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="You" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
              <Radar name="Benchmark" dataKey="benchmark" stroke="#10b981" fill="#10b981" fillOpacity={0.15} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#09090b',
                  borderColor: '#27272a',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 border-t border-zinc-800/80 pt-4">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Top Strengths
          </p>
          <ul className="space-y-1.5">
            {strengths.map((s, idx) => (
              <li key={idx} className="text-xs text-zinc-300">• {s}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-[#111114] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-50">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              AI-Identified Skill Gaps
            </h3>
            <p className="text-xs text-zinc-400">
              Prioritized gaps to close for {careerPlan?.targetRole || 'your goal'}.
            </p>
          </div>
          <span className="rounded border border-zinc-800 bg-[#09090b] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
            {gaps.length} GAPS
          </span>
        </div>

        <div className="space-y-2.5">
          {gaps.map((g, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-zinc-800 bg-[#09090b] p-4 hover:border-zinc-700 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-100">{g.skill}</span>
                <div className="flex items-center gap-2">
                  <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${priorityBadge(g.priority)}`}>
                    {g.priority}
                  </span>
                  <span className="rounded border border-zinc-800 bg-[#111114] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                    {g.difficulty}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{g.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
