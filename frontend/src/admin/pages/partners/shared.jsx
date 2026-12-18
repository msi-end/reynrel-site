import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { Btn, Modal, Pill, useToast } from '../../ui';

export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

export const PARTNER_TONE = { applied: 'blue', active: 'green', paused: 'amber', rejected: 'red' };
export const SALE_TONE = { new: 'blue', demo: 'violet', won: 'green', lost: 'gray' };
export const PAYOUT_TONE = { requested: 'amber', paid: 'green', rejected: 'red' };

let metaCache = null;
/** Statuses, partner types and products (loaded once). */
export function usePartnerMeta() {
  const [meta, setMeta] = useState(metaCache);
  useEffect(() => {
    if (metaCache) return;
    api.get('/admin/partners/meta').then((r) => { metaCache = r.data; setMeta(r.data); }).catch(() => {});
  }, []);
  return meta;
}
export const labelOf = (list, k) => (list || []).find(([x]) => x === k)?.[1] || k;

export function StatusPill({ list, value, tones }) {
  return <Pill tone={tones[value]}>{labelOf(list, value)}</Pill>;
}

export const waLink = (phone, text) => `https://wa.me/91${String(phone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`;

/** Shows a new temporary password once, with a ready-made WhatsApp message. */
export function PasswordModal({ data, onClose }) {
  const { toast } = useToast();
  if (!data) return null;
  const portal = `${window.location.origin}/partner`;
  const message = `Hi ${data.name}, welcome to the Reyven Partner Program!\n\nSign in to your partner dashboard: ${portal}\nMobile: ${data.phone}\nTemporary password: ${data.password}\n\nYou will be asked to set your own password the first time you sign in.`;
  return (
    <Modal open onClose={onClose} title="Partner sign-in details"
      footer={<><Btn onClick={() => { navigator.clipboard?.writeText(message); toast('Message copied'); }} icon="Copy">Copy message</Btn><Btn variant="primary" icon="MessageCircle" onClick={() => window.open(waLink(data.phone, message), '_blank', 'noopener')}>Send on WhatsApp</Btn></>}>
      <p className="text-sm text-slate-600">Send these details to <b>{data.name}</b>. The password is shown only now. If it gets lost, use “Reset password” on the partner’s page.</p>
      <dl className="mt-4 grid grid-cols-[130px_1fr] gap-y-2 rounded-lg bg-slate-50 p-4 text-sm">
        <dt className="text-slate-500">Sign-in page</dt><dd className="break-all font-medium">{portal}</dd>
        <dt className="text-slate-500">Mobile</dt><dd className="font-medium">{data.phone}</dd>
        <dt className="text-slate-500">Temporary password</dt><dd className="font-mono text-base font-semibold tracking-wide">{data.password}</dd>
      </dl>
    </Modal>
  );
}

export function MiniStat({ label, value, hint, tone }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tracking-tight ${tone === 'green' ? 'text-emerald-700' : tone === 'amber' ? 'text-amber-700' : 'text-slate-900'}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
