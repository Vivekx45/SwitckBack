import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-tight transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-clay text-on-accent hover:bg-clay-hover',
        accent: 'bg-pine text-on-accent hover:bg-ink',
        emerald: 'bg-pine text-on-accent hover:bg-ink',
        secondary: 'border border-line bg-panel text-ink hover:bg-wash',
        outline: 'border border-line text-ink hover:bg-wash',
        ghost: 'text-ink hover:bg-wash',
      },
      size: {
        sm: 'min-h-9 px-4 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'min-h-12 px-6 text-sm font-semibold',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

const Button = forwardRef(({ className, variant, size, type = 'button', ...props }, ref) => {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
});

Button.displayName = 'Button';

export { Button, buttonVariants };

