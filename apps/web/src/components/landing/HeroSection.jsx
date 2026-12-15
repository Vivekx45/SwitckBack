import { ArrowRight, Compass } from 'lucide-react';
import { Button } from '../ui/Button';
import { TrailMap } from './TrailMap';

export function HeroSection({ onOpenAuth }) {
  return <section className="page-width grid items-center gap-9 py-12 md:py-16 lg:grid-cols-[1fr_1.04fr] lg:gap-14 lg:py-20">
    <div><p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-clay"/>AI career field guide</p>
      <h1 className="display mt-5 text-[clamp(3.45rem,6.4vw,5.9rem)]">Find your<br/><em className="text-pine">career footing.</em></h1>
      <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">Discover where your skills can take you. Build a personal roadmap and practice for the role you want, one step at a time.</p>
      <div className="mt-8 flex flex-wrap gap-3"><Button size="lg" onClick={() => onOpenAuth('user')}>Build my path <ArrowRight size={16}/></Button>{import.meta.env.VITE_PUBLIC_HOST!=='true'&&<Button variant="secondary" size="lg" onClick={() => onOpenAuth('demo')}><Compass size={16}/> Explore demo</Button>}</div>
    </div><TrailMap/>
  </section>;
}
