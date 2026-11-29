import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Input = forwardRef(({ className, icon: Icon, rightElement, ...props }, ref) => {
  return (
    <div className="relative flex items-center">
      {Icon && (
        <Icon
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-500"
          aria-hidden="true"
        />
      )}
      <input
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-lg border border-zinc-800 bg-[#09090b] py-2 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors',
          'hover:border-zinc-700 focus:border-blue-500/70 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          Icon ? 'pl-10' : 'pl-3.5',
          rightElement ? 'pr-10' : 'pr-3.5',
          className
        )}
        {...props}
      />
      {rightElement && (
        <div className="absolute right-2.5 flex items-center">{rightElement}</div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export { Input };

