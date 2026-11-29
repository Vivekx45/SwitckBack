import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border-zinc-800 bg-zinc-900/90 text-zinc-300',
        accent: 'border-blue-500/25 bg-blue-500/10 text-blue-300',
        emerald: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
        amber: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

