import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border-line bg-wash/90 text-ink',
        accent: 'border-pine/25 bg-pine/10 text-pine',
        emerald: 'border-pine/25 bg-pine/10 text-pine',
        amber: 'border-amber-500/25 bg-amber-500/10 text-amber-800',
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

