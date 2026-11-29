import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-zinc-100 text-zinc-950 hover:bg-white shadow-sm active:scale-[0.99]',
        accent:
          'bg-blue-600 text-white hover:bg-blue-500 shadow-sm active:scale-[0.99]',
        emerald:
          'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm active:scale-[0.99]',
        secondary:
          'border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800/80 hover:border-zinc-700',
        outline:
          'border border-zinc-800 bg-transparent text-zinc-300 hover:bg-zinc-900 hover:text-white hover:border-zinc-700',
        ghost:
          'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-6 text-sm font-semibold',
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

