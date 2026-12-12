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
    if (p === 'High') return 'bg-red-500/10 text-error border-red-500/30';
    if (p === 'Medium') return 'bg-amber-500/10 text-warning border-amber-500/30';
    return 'bg-wash text-ink border-line';
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-5 panel p-5">
        <h3 className="text-base font-semibold text-ink">Skill Radar vs. Industry Benchmark</h3>
        <p className="text-sm text-muted">
          Current level vs. {careerPlan?.targetRole || 'target'} expectations.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
              <PolarGrid stroke="var(--color-line)" />
              <PolarAngleAxis dataKey="domain" tick={{ fill: 'var(--color-muted)', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="You" dataKey="current" stroke="var(--color-pine)" fill="var(--color-pine)" fillOpacity={0.4} />
              <Radar name="Benchmark" dataKey="benchmark" stroke="var(--color-clay)" fill="var(--color-clay)" fillOpacity={0.15} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-panel)',
                  borderColor: 'var(--color-line)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {radarData.length > 0 && <details className="mt-3 text-sm">
          <summary className="text-pine">View benchmark values</summary>
          <table className="mt-2 w-full text-left">
            <caption className="sr-only">Your skill scores and role benchmarks out of 100</caption>
            <thead><tr><th>Skill</th><th>You</th><th>Benchmark</th></tr></thead>
            <tbody>{radarData.map((row, index) => <tr key={index} className="border-t border-line">
              <th scope="row" className="py-2 font-normal">{row.domain}</th><td>{row.current}</td><td>{row.benchmark}</td>
            </tr>)}</tbody>
          </table>
        </details>}
        <div className="mt-4 border-t border-line/80 pt-4">
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-pine">
            <ShieldCheck className="h-3.5 w-3.5" /> Top Strengths
          </p>
          <ul className="space-y-1.5">
            {strengths.map((s, idx) => (
              <li key={idx} className="text-xs text-ink">• {s}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="lg:col-span-7 panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
              <AlertTriangle className="h-4 w-4 text-warning" />
              AI-Identified Skill Gaps
            </h3>
            <p className="text-sm text-muted">
              Prioritized gaps to close for {careerPlan?.targetRole || 'your goal'}.
            </p>
          </div>
          <span className="rounded border border-line bg-paper px-2.5 py-1 font-mono text-[11px] text-ink">
            {gaps.length} GAPS
          </span>
        </div>

        <div className="space-y-2.5">
          {gaps.map((g, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-line bg-paper p-4 hover:border-line transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-semibold text-ink">{g.skill}</span>
                <div className="flex items-center gap-2">
                  <span className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${priorityBadge(g.priority)}`}>
                    {g.priority}
                  </span>
                  <span className="rounded border border-line bg-panel px-2 py-0.5 font-mono text-[11px] text-muted">
                    {g.difficulty}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-sm text-muted leading-relaxed">{g.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
