import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Dialog({ open = true, onClose, title, children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;
  return <dialog ref={ref} aria-label={title} onCancel={event => {event.preventDefault(); onClose?.();}}
    onClick={event => {
      if (event.target !== ref.current) return;
      const box = ref.current.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose?.();
    }}
    className={cn('panel fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-6 text-ink shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-sm sm:p-8', className)}>
    <button type="button" onClick={onClose} aria-label="Close dialog" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full text-muted hover:bg-wash"><X size={18}/></button>
    {children}
  </dialog>;
}
