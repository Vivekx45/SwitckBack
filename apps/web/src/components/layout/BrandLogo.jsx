import { MountainSnow } from 'lucide-react';
import { cn } from '../../lib/utils';

export function BrandLogo({ className, showWordmark = true, size = 'md' }) {
  return <span className={cn('inline-flex items-center gap-2 text-ink', className)}>
    <MountainSnow aria-hidden="true" className="size-8 text-pine" strokeWidth={1.7} />
    {showWordmark && <span className={cn('font-serif font-medium tracking-tight', size === 'sm' ? 'text-2xl' : 'text-[1.75rem]')}>SwitchBack</span>}
  </span>;
}
