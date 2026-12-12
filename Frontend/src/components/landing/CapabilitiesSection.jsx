import { Compass, Route, MessagesSquare } from 'lucide-react';

const tools = [
  [Compass, 'Career discovery', 'Explore roles that fit your interests and measure your skills against the ones they need.', 'bg-[#e3ebdc]'],
  [Route, 'Personal roadmaps', 'Turn your skill gaps into weekly milestones, daily practice, and portfolio projects.', 'bg-[#f1e6d6]'],
  [MessagesSquare, 'Interview practice', 'Rehearse with an AI interviewer, refine your resume, and get feedback on your answers.', 'bg-[#e3eae9]'],
];

export function CapabilitiesSection() {
  return <section id="capabilities" className="border-y border-line bg-[#f1f2e9] py-12 md:py-16">
    <div className="page-width"><p className="eyebrow">The platform</p><h2 className="display mt-3 text-4xl sm:text-5xl">Tools for the trail ahead.</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">{tools.map(([Icon, title, description, color]) => <article className="panel p-6 md:p-7" key={title}>
        <span className={`inline-grid size-11 place-items-center rounded-xl text-pine ${color}`}><Icon size={23} strokeWidth={1.5}/></span>
        <h3 className="mt-6 font-serif text-2xl tracking-tight">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      </article>)}</div></div>
  </section>;
}
