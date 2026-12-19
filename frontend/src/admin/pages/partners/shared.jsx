import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { Btn, Modal, Pill, useToast } from '../../ui';

export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

export const PARTNER_TONE = { applied: 'blue', approved: 'violet', verifying: 'amber', active: 'green', paused: 'gray', rejected: 'red' };
export const EMAIL_TONE = { sent: 'green', sending: 'blue', 'not-sent': 'gray', failed: 'red' };
export const EMAIL_LABEL = { sent: 'Sent', sending: 'Sending', 'not-sent': 'Not sent (email not set up)', failed: 'Failed' };
/** Statuses that are still an application (shown under Applications). */
export const IN_PROGRESS = ['applied', 'approved', 'verifying'];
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
  const message = data.setupLink
    ? `Hi ${data.name}, welcome to the Reyven Partner Program!\n\nSet your password and open your partner dashboard here:\n${data.setupLink}\n\nAfter that, sign in at ${portal} with your mobile number ${data.phone}.`
    : `Hi ${data.name}, welcome to the Reyven Partner Program!\n\nSign in to your partner dashboard: ${portal}\nMobile: ${data.phone}\nTemporary password: ${data.password}\n\nYou will be asked to set your own password the first time you sign in.`;
  return (
    <Modal open onClose={onClose} title={data.setupLink ? `${data.name} is now a partner` : 'Partner sign-in details'}
      footer={<><Btn onClick={() => { navigator.clipboard?.writeText(message); toast('Message copied'); }} icon="Copy">Copy message</Btn><Btn variant="primary" icon="MessageCircle" onClick={() => window.open(waLink(data.phone, message), '_blank', 'noopener')}>Send on WhatsApp</Btn></>}>
      {data.setupLink && <p className={`mb-3 rounded-lg px-3 py-2 text-sm ${data.emailed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{data.emailed ? 'The welcome email with a “Set your password” link is on its way.' : 'Email is not set up, so no welcome email was sent. Send the message below on WhatsApp.'}</p>}
      <p className="text-sm text-slate-600">{data.setupLink ? <>The WhatsApp message contains a link where <b>{data.name}</b> sets their own password (valid 7 days). If it does not work, they can sign in with the temporary password below.</> : <>Send these details to <b>{data.name}</b>. The password is shown only now. If it gets lost, use “Reset password” on the partner’s page.</>}</p>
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

/** A link to send to the partner (verification form), with copy and WhatsApp buttons. */
export function LinkModal({ data, onClose }) {
  const { toast } = useToast();
  if (!data) return null;
  const message = `Hi ${data.name}, your application to the Reyven Partner Program is approved.\n\nPlease complete your verification here (about 3 minutes):\n${data.link}\n\nYou will need your Aadhaar card and a selfie. PAN card is optional.`;
  return (
    <Modal open onClose={onClose} title="Verification link"
      footer={<><Btn onClick={() => { navigator.clipboard?.writeText(message); toast('Message copied'); }} icon="Copy">Copy message</Btn><Btn variant="primary" icon="MessageCircle" onClick={() => window.open(waLink(data.phone, message), '_blank', 'noopener')}>Send on WhatsApp</Btn></>}>
      <p className={`mb-3 rounded-lg px-3 py-2 text-sm ${data.emailed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{data.emailed ? `The link was emailed to ${data.email}.` : 'Email is not set up (or there is no email address), so nothing was emailed. Send the link on WhatsApp.'}</p>
      <p className="text-sm text-slate-600">The link is personal and works for 14 days. Sending a new link makes the old one stop working.</p>
      <code className="mt-3 block break-all rounded-lg bg-slate-50 p-3 text-xs">{data.link}</code>
    </Modal>
  );
}
