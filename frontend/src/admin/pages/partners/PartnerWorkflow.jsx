// Application → verification → onboarding, on a partner's page in the admin.
import React, { useEffect, useState } from 'react';
import { api, apiError, fmtDate, fmtDay } from '../../api';
import { Btn, Card, Field, Icon, Modal, Pill, cx, inputCls, useToast } from '../../ui';
import { EMAIL_LABEL, EMAIL_TONE, LinkModal, labelOf } from './shared';

const STAGES = [
  ['applied', 'Applied'], ['approved', 'Approved'], ['link', 'Verification link sent'], ['verifying', 'Documents received'], ['active', 'Onboarded']
];

function stageIndex(p) {
  if (p.status === 'active' || p.status === 'paused') return 4;
  if (p.status === 'verifying') return 3;
  if (p.status === 'approved') return p.verification?.sentAt ? 2 : 1;
  return 0;
}

function Tracker({ p }) {
  const at = stageIndex(p);
  const rejected = p.status === 'rejected';
  return (
    <ol className="grid grid-cols-5 gap-1 px-5 pt-5" aria-label="Application progress">
      {STAGES.map(([k, l], i) => {
        const done = !rejected && i < at;
        const now = !rejected && i === at;
        return (
          <li key={k} className="min-w-0">
            <div className={cx('h-1.5 rounded-full', done || (now && i === 4) ? 'bg-emerald-500' : now ? 'bg-rv-blue' : 'bg-slate-200')} />
            <p className={cx('mt-2 truncate text-xs', now ? 'font-semibold text-slate-900' : done ? 'text-emerald-700' : 'text-slate-400')} title={l}>{l}</p>
          </li>
        );
      })}
    </ol>
  );
}

function DocThumb({ partnerId, doc }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let u = '';
    let alive = true;
    api.get(`/admin/partners/${partnerId}/documents/${doc.id}`, { responseType: 'blob' })
      .then((r) => { u = URL.createObjectURL(r.data); if (alive) setUrl(u); })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [partnerId, doc.id]);
  const pdf = doc.mime === 'application/pdf';
  return (
    <a href={url || undefined} target="_blank" rel="noreferrer" className="group block rounded-xl border border-slate-200 bg-white p-2 hover:border-rv-blue">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-slate-100">
        {failed ? <span className="text-xs text-red-600">Could not load</span>
          : !url ? <span className="text-xs text-slate-400">Loading…</span>
            : pdf ? <span className="flex flex-col items-center text-slate-500"><Icon name="FileText" size={28} /><span className="mt-1 text-xs">PDF · open</span></span>
              : <img src={url} alt={doc.label} className="h-full w-full object-cover" />}
      </div>
      <p className="mt-1.5 text-xs font-medium text-slate-800">{doc.label}</p>
      <p className="text-[11px] text-slate-500">{Math.round(doc.size / 1024)} KB · click to open</p>
    </a>
  );
}

function NoteModal({ title, text, label, onClose, onSubmit }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Modal open onClose={onClose} title={title}
      footer={<><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={busy} onClick={async () => { setBusy(true); await onSubmit(note); setBusy(false); }}>{label}</Btn></>}>
      <p className="mb-3 text-sm text-slate-600">{text}</p>
      <Field label="Note for the applicant (optional)" help="Shown on the verification page and in the email.">
        <textarea rows={3} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. The Aadhaar photo is blurred. Please take it again in good light." />
      </Field>
    </Modal>
  );
}

function EmailView({ id, onClose }) {
  const [x, setX] = useState(null);
  useEffect(() => { api.get(`/admin/partners/emails/${id}`).then((r) => setX(r.data)).catch(() => setX(false)); }, [id]);
  return (
    <Modal open onClose={onClose} title={x?.subject || 'Email'} wide>
      {x === null ? <p className="text-sm text-slate-500">Loading…</p> : !x ? <p className="text-sm text-red-600">Could not load this email.</p> : <>
        <p className="mb-3 text-xs text-slate-500">To {x.to} · {fmtDate(x.createdAt)} · <Pill tone={EMAIL_TONE[x.status]}>{EMAIL_LABEL[x.status] || x.status}</Pill>{x.error && x.status === 'failed' ? ` · ${x.error}` : ''}</p>
        <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 font-sans text-sm text-slate-700">{x.text}</pre>
      </>}
    </Modal>
  );
}

export function EmailsCard({ emails }) {
  const [open, setOpen] = useState(null);
  if (!emails?.length) return null;
  return (
    <Card title="Emails to this partner">
      <ul className="divide-y divide-slate-100">
        {emails.map((e) => (
          <li key={e.id}><button type="button" onClick={() => setOpen(e.id)} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50">
            <span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-900">{e.label}</span><span className="text-xs text-slate-500">{fmtDate(e.createdAt)}</span></span>
            <Pill tone={EMAIL_TONE[e.status]}>{e.status === 'not-sent' ? 'Not sent' : EMAIL_LABEL[e.status] || e.status}</Pill>
          </button></li>
        ))}
      </ul>
      {emails.some((e) => e.status === 'not-sent') && <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">“Not sent” means email is not set up yet. See docs/ADMIN-GUIDE.md (Partner program → Email). Use WhatsApp until then.</p>}
      {open && <EmailView id={open} onClose={() => setOpen(null)} />}
    </Card>
  );
}

/** The application and the next action, at the top of a partner's page. */
export default function Workflow({ p, meta, reload, onOnboarded }) {
  const { toast, confirm } = useToast();
  const [linkData, setLinkData] = useState(null);
  const [asking, setAsking] = useState(null);
  const v = p.verification || {};

  const approve = async () => {
    try { const r = await api.post(`/admin/partners/${p.id}/approve`); toast(r.data.emailed ? 'Approved. The applicant got an email.' : 'Approved'); reload(); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const sendLink = async (note) => {
    try {
      const r = await api.post(`/admin/partners/${p.id}/verification-link`, { note });
      setAsking(null);
      setLinkData({ name: p.name, phone: p.phone, email: p.email, link: r.data.link, emailed: r.data.emailed });
      reload();
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const onboard = async (skipVerification) => {
    const q = skipVerification
      ? `Make ${p.name} an active partner without the verification documents and agreement? Use this only for people you know.`
      : `Documents checked? ${p.name} becomes an active partner and gets a welcome email.`;
    if (!(await confirm(q, { danger: !!skipVerification, label: skipVerification ? 'Onboard without verification' : 'Onboard partner' }))) return;
    try {
      const r = await api.post(`/admin/partners/${p.id}/onboard`, { skipVerification: !!skipVerification });
      onOnboarded({ name: p.name, phone: p.phone, password: r.data.password, setupLink: r.data.setupLink, emailed: r.data.emailed });
      reload();
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const resendWelcome = async () => {
    try {
      const r = await api.post(`/admin/partners/${p.id}/welcome-email`);
      onOnboarded({ name: p.name, phone: p.phone, setupLink: r.data.setupLink, emailed: r.data.emailed, password: '' });
      reload();
    } catch (e) { toast(apiError(e).message, 'error'); }
  };

  const details = [
    ['Email', p.email || '—'],
    ['Address', [p.address, p.city, p.state, p.pin].filter(Boolean).join(', ') || '—'],
    ['Does now', [labelOf(meta?.occupations, p.occupation), p.businessName, p.jobDetails].filter(Boolean).join(' · ') || '—'],
    ['Came from', p.utm?.source ? `${p.utm.source} / ${p.utm.medium || '-'} / ${p.utm.campaign || '-'}` : p.source || '—'],
    ['Applied', `${fmtDate(p.createdAt)}${p.reapplied ? ` · applied ${p.reapplied + 1} times` : ''}${p.termsVersion ? ` · accepted terms v${p.termsVersion}` : ''}`]
  ];

  let action = null;
  if (p.status === 'applied') {
    action = (
      <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
        <p><b>Step 1: review the application.</b> Call {p.name.split(' ')[0]} on <a className="font-semibold underline" href={`tel:+91${p.phone}`}>{p.phone}</a> if you need to. Approving sends an approval email.</p>
        <div className="mt-3 flex flex-wrap gap-2"><Btn variant="primary" icon="Check" onClick={approve}>Approve application</Btn><Btn variant="ghost" onClick={() => onboard(true)}>Onboard without verification</Btn></div>
      </div>
    );
  } else if (p.status === 'approved') {
    action = (
      <div className="rounded-xl bg-violet-50 p-4 text-sm text-violet-900">
        {v.sentAt
          ? <p><b>Waiting for documents.</b> Verification link sent {fmtDate(v.sentAt)}; it works until {fmtDay(v.expiresAt)}.{v.note ? ` Your note: “${v.note}”` : ''}</p>
          : <p><b>Step 2: call {p.name.split(' ')[0]}</b> on <a className="font-semibold underline" href={`tel:+91${p.phone}`}>{p.phone}</a> to explain the program, then send the verification link (Aadhaar, selfie, agreement).</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn variant="primary" icon="Send" onClick={() => setAsking('send')}>{v.sentAt ? 'Send a new link' : 'Send verification link'}</Btn>
          <Btn variant="ghost" onClick={() => onboard(true)}>Onboard without verification</Btn>
        </div>
      </div>
    );
  } else if (p.status === 'verifying') {
    action = (
      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        <p><b>Step 3: check the documents below.</b> If the photos match the applicant and are readable, onboard the partner. If not, ask them to send them again.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn variant="primary" icon="Check" onClick={() => onboard(false)}>Documents OK: onboard partner</Btn>
          <Btn onClick={() => setAsking('resubmit')}>Ask to send again</Btn>
        </div>
      </div>
    );
  } else if (p.status === 'active') {
    action = (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
        <p><b>Active partner</b>{p.onboardedAt ? ` since ${fmtDay(p.onboardedAt)}` : p.approvedAt ? ` since ${fmtDay(p.approvedAt)}` : ''}.{v.skipped ? ' Onboarded without verification.' : ''}{p.passwordLinkExpiresAt && !p.lastLoginAt ? ` Set-password link valid until ${fmtDay(p.passwordLinkExpiresAt)}.` : ''}</p>
        <Btn size="sm" icon="Mail" onClick={resendWelcome}>Send welcome link again</Btn>
      </div>
    );
  }

  return (
    <>
      <Card title="Application & verification">
        <Tracker p={p} />
        <div className="grid gap-5 p-5 lg:grid-cols-[1fr_1.1fr]">
          <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-sm">
            {details.map(([k, val]) => <React.Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="break-words text-slate-900">{val}</dd></React.Fragment>)}
          </dl>
          <div>{action}</div>
        </div>
        {(v.documents?.length > 0 || v.agreement) && (
          <div className="border-t border-slate-100 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Verification</h3>
              {v.submittedAt && <p className="text-xs text-slate-500">Sent {fmtDate(v.submittedAt)}{v.reviewedAt ? ` · checked by ${v.reviewedBy} on ${fmtDay(v.reviewedAt)}` : ''}</p>}
            </div>
            {v.documents?.length > 0 && <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{v.documents.map((d) => <DocThumb key={d.id} partnerId={p.id} doc={d} />)}</div>}
            <dl className="mt-4 grid gap-x-3 gap-y-1.5 text-sm sm:grid-cols-[150px_1fr]">
              <dt className="text-slate-500">PAN</dt><dd>{v.panNumber || <span className="text-slate-400">Not given</span>}</dd>
              {v.agreement && <>
                <dt className="text-slate-500">Agreement</dt>
                <dd>Version {v.agreement.version}, accepted {fmtDate(v.agreement.acceptedAt)}, signed as “<i>{v.agreement.signature}</i>”<span className="block text-xs text-slate-500">IP {v.agreement.ip || '—'} · {String(v.agreement.userAgent || '').slice(0, 90)}</span></dd>
              </>}
            </dl>
          </div>
        )}
        {v.history?.length > 0 && (
          <ul className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {v.history.map((h) => <li key={h.at}>{fmtDate(h.at)}: {h.by} {h.action}{h.note ? ` — “${h.note}”` : ''}</li>)}
          </ul>
        )}
      </Card>
      {asking && (
        <NoteModal
          title={asking === 'resubmit' ? 'Ask to send the documents again' : 'Send verification link'}
          text={asking === 'resubmit' ? 'The applicant gets a new link to upload their documents and accept the agreement again. Their current documents are replaced when they send new ones.' : `${p.name} gets a personal link (valid 14 days) to upload their Aadhaar, a selfie and optionally PAN, and to accept the partnership agreement.`}
          label={asking === 'resubmit' ? 'Send new link' : 'Create and send link'}
          onClose={() => setAsking(null)} onSubmit={sendLink} />
      )}
      <LinkModal data={linkData} onClose={() => setLinkData(null)} />
    </>
  );
}
