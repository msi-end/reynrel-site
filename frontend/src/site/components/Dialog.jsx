import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** Accessible modal: focus trap, Escape to close, scroll lock, bottom sheet on phones. */
export default function Dialog({ onClose, labelledBy, children, maxWidth = 'sm:max-w-[560px]' }) {
  const ref = useRef(null);
  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = ref.current?.querySelector('input,select,textarea');
    if (first && !window.matchMedia('(pointer: coarse)').matches) first.focus();
    else ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll('a[href],button,input,select,textarea')].filter((n) => !n.disabled && n.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[1100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="absolute inset-0 bg-rv-night/60 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl outline-none sm:rounded-2xl sm:p-8 animate-slide-down ${maxWidth}`}>
        <button type="button" onClick={onClose} className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-rv-muted hover:bg-rv-soft hover:text-rv-ink" aria-label="Close">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}
