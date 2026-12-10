import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons';

export const cx = (...c) => c.filter(Boolean).join(' ');
export { Icon };

export function PageHeader({ title, text, actions, back }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">← {back.label}</Link>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-sm text-slate-500">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const BTN = {
  primary: 'bg-rv-blue text-white hover:bg-rv-blue-dark',
  secondary: 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  'danger-ghost': 'text-red-600 hover:bg-red-50',
  ghost: 'text-slate-700 hover:bg-slate-100'
};
export function Btn({ variant = 'secondary', size = 'md', to, className, children, icon, ...p }) {
  const cls = cx('inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50', size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm', BTN[variant], className);
  const inner = <>{icon && <Icon name={icon} size={15} />}{children}</>;
  if (to) return <Link to={to} className={cls} {...p}>{inner}</Link>;
  return <button type="button" className={cls} {...p}>{inner}</button>;
}

export function Card({ className, children, title, actions }) {
  return (
    <section className={cx('rounded-xl border border-slate-200 bg-white', className)}>
      {title && <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3"><h2 className="text-sm font-semibold text-slate-900">{title}</h2>{actions}</header>}
      {children}
    </section>
  );
}

const TONES = {
  gray: 'bg-slate-100 text-slate-700', green: 'bg-emerald-50 text-emerald-700', blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-800',
  red: 'bg-red-50 text-red-700', violet: 'bg-violet-50 text-violet-700'
};
export const Pill = ({ tone = 'gray', children }) => <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', TONES[tone])}>{children}</span>;
export const STATUS_TONE = {
  published: 'green', active: 'green', draft: 'gray', inactive: 'gray', archived: 'gray', review: 'amber', scheduled: 'blue',
  new: 'blue', contacted: 'violet', qualified: 'amber', 'follow-up': 'amber', converted: 'green', lost: 'red'
};

export const inputCls = 'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rv-blue focus:outline-none focus:ring-2 focus:ring-rv-blue/20 disabled:bg-slate-50';

export function Field({ label, help, error, children, htmlFor, required, className }) {
  return (
    <div className={className}>
      {label && <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-800">{label}{required && <span className="text-red-600"> *</span>}</label>}
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : help ? <p className="mt-1 text-xs text-slate-500">{help}</p> : null}
    </div>
  );
}

export function Spinner({ className }) {
  return <div className={cx('h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-rv-blue', className)} />;
}
export const Loading = () => <div className="flex justify-center py-16"><Spinner /></div>;
export function Empty({ title, text, action }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-medium text-slate-900">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export const ErrorBox = ({ children }) => (children ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{children}</div> : null);

export function Modal({ open, onClose, title, children, footer, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={cx('w-full rounded-xl bg-white shadow-2xl outline-none', wide ? 'max-w-5xl' : 'max-w-lg')}>
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><Icon name="X" size={18} /></button>
        </header>
        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

// ---------- Toasts & confirm ----------
const ToastCtx = createContext({ toast: () => {}, confirm: async () => false });
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ask, setAsk] = useState(null);
  const toast = useCallback((text, tone = 'ok') => {
    const id = Math.random();
    setItems((x) => [...x, { id, text, tone }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 4000);
  }, []);
  const confirm = useCallback((text, { danger = true, label = 'Delete' } = {}) => new Promise((resolve) => setAsk({ text, danger, label, resolve })), []);
  const close = (v) => { ask?.resolve(v); setAsk(null); };
  return (
    <ToastCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-lg', t.tone === 'error' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white')}>{t.text}</div>
        ))}
      </div>
      <Modal open={!!ask} onClose={() => close(false)} title="Please confirm"
        footer={<><Btn onClick={() => close(false)}>Cancel</Btn><Btn variant={ask?.danger ? 'danger' : 'primary'} onClick={() => close(true)}>{ask?.label}</Btn></>}>
        <p className="text-sm text-slate-700">{ask?.text}</p>
      </Modal>
    </ToastCtx.Provider>
  );
}

export function Table({ head, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
          <tr>{head.map((h, i) => <th key={i} className="whitespace-nowrap px-4 py-2.5 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ className, children, ...p }) => <td className={cx('px-4 py-3 align-middle', className)} {...p}>{children}</td>;
