import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import LeadForm from './LeadForm';
import { track } from '../analytics';

const DemoContext = createContext(null);

// Without a provider (pages outside the site layout) "Book a Demo" goes to the demo page.
export function useDemo() {
  const ctx = useContext(DemoContext);
  return ctx || {
    open: (interest) => { window.location.href = `/book-a-demo${interest ? `?product=${encodeURIComponent(interest)}` : ''}`; }
  };
}

export function DemoProvider({ children }) {
  const [state, setState] = useState(null); // { interest } when open
  const open = useCallback((interest = '') => {
    setState({ interest, key: Date.now() });
    track('demo_open', { interest });
  }, []);
  const close = useCallback(() => setState(null), []);
  return (
    <DemoContext.Provider value={{ open }}>
      {children}
      {state && <DemoDialog key={state.key} interest={state.interest} onClose={close} />}
    </DemoContext.Provider>
  );
}

function DemoDialog({ interest, onClose }) {
  const ref = useRef(null);
  const [done, setDone] = useState(false);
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
    <div className="fixed inset-0 z-[1100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="demo-title">
      <div className="absolute inset-0 bg-rv-night/60 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl outline-none sm:max-w-[560px] sm:rounded-2xl sm:p-8 animate-slide-down">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-rv-muted hover:bg-rv-soft hover:text-rv-ink" aria-label="Close">
          <X size={18} />
        </button>
        {!done && (
          <div className="mb-6 pr-8">
            <h2 id="demo-title" className="text-2xl font-semibold tracking-[-0.02em] text-rv-ink">Book a demo</h2>
            <p className="mt-1.5 text-[15px] text-rv-slate">See the software with your kind of work. We’ll call you to find a time that suits you.</p>
          </div>
        )}
        <LeadForm source="demo-modal" defaultInterest={interest} variant="demo" onDone={() => setDone(true)} />
      </div>
    </div>
  );
}
