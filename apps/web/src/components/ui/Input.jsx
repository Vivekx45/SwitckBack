import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const Input = forwardRef(({ className, icon: Icon, rightElement, ...props }, ref) => {
  return (
    <div className="relative flex items-center">
      {Icon && (
        <Icon
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
          aria-hidden="true"
        />
      )}
      <input
        ref={ref}
        className={cn(
          'flex h-10 w-full rounded-lg border border-line bg-paper py-2 text-sm text-ink placeholder:text-muted transition-colors',
          'hover:border-line focus:border-pine/70 focus:outline-none focus:ring-2 focus:ring-pine/20',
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

