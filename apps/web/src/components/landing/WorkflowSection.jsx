import { useState } from 'react';
import { ArrowUpRight, Check, Clock } from 'lucide-react';
import { Button } from '../ui/Button';

const steps = [
  ['Set your starting point', 'Share your experience in a guided form or a conversation with your AI counselor.'],
  ['See where you stand', 'Compare your skills with role benchmarks and uncover what to work on next.'],
  ['Follow your roadmap', 'Work through daily tasks, build projects, and track your readiness as you go.'],
];

export function WorkflowSection({ onOpenAuth }) {
  const [roadmap, setRoadmap] = useState(false);
  return <section id="workflow" className="page-width grid gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-20">
    <div><p className="eyebrow">How it works</p><h2 className="display mt-3 text-4xl sm:text-5xl">From here to hired.</h2>
      <ol className="mt-7 space-y-5">{steps.map(([title, body], i) => <li key={title} className="flex gap-4"><span className="font-mono text-xs text-clay pt-1">0{i + 1}</span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{body}</p></div></li>)}</ol>
    </div>
    <div id="demo" className="panel self-center p-6 sm:p-8"><p className="eyebrow">Workspace preview</p><h3 className="mt-2 font-serif text-3xl">Full-stack engineer</h3>
      <div className="my-5 flex flex-wrap gap-2">{['Readiness & gaps','Daily roadmap'].map((label, i) => <Button key={label} aria-pressed={roadmap === Boolean(i)} size="sm" variant={roadmap === Boolean(i) ? 'primary' : 'secondary'} onClick={() => setRoadmap(Boolean(i))}>{label}</Button>)}</div>
      {roadmap ? <ul className="space-y-3">{['Build rate-limiter middleware','Practice TypeScript generics','Rehearse API pagination questions'].map((label,i) => <li key={label} className="flex items-center gap-3 text-sm">{i < 2 ? <Check size={16}/> : <Clock size={16}/>} {label}</li>)}</ul> : <div className="space-y-3">{[['React architecture',84,85],['Node.js APIs',76,80],['System design',48,75]].map(([label,value,target]) => <div key={label}><div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="text-muted">{value}% / {target}%</span></div><progress aria-label={label} value={value} max="100" className="block h-1.5 w-full accent-pine"/></div>)}</div>}
      {import.meta.env.VITE_PUBLIC_HOST!=='true'&&<button onClick={() => onOpenAuth('demo')} className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-pine">Open demo workspace <ArrowUpRight size={15}/></button>}
    </div>
  </section>;
}
