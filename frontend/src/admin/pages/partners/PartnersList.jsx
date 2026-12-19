import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, apiError, fmtDay } from '../../api';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Table, Td, cx, inputCls, useToast } from '../../ui';
import { IN_PROGRESS, PARTNER_TONE, PasswordModal, StatusPill, inr, labelOf, usePartnerMeta, waLink } from './shared';

const APP_TABS = [['applied', '1. New applications'], ['approved', '2. Waiting for documents'], ['verifying', '3. Documents to check']];
const TABS = [['active', 'Active'], ['paused', 'Paused'], ['rejected', 'Rejected'], ['', 'All']];
const INTRO = {
  applied: 'People who applied from the website or your ads. Call them, then approve. Approving sends them an email.',
  approved: 'Approved applicants. After your call, send each one the verification link (Aadhaar, selfie, agreement).',
  verifying: 'Applicants who sent their documents and accepted the agreement. Check them and onboard the partner.'
};

export default function PartnersList() {
  const meta = usePartnerMeta();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [pw, setPw] = useState(null);

  const load = () => api.get('/admin/partners', { params: { status, q } }).then((r) => setData(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { setData(null); load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const approve = async (p) => {
    try {
      const r = await api.post(`/admin/partners/${p.id}/approve`);
      toast(r.data.emailed ? `${p.name} approved. Email sent.` : `${p.name} approved. Next: call them and send the verification link.`);
      load();
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const reject = async (p) => {
    try {
      const d = (await api.get(`/admin/partners/${p.id}`)).data;
      await api.put(`/admin/partners/${p.id}`, { ...d, status: 'rejected' });
      toast(`${p.name} rejected`);
      load();
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const applications = IN_PROGRESS.includes(status);

  return (
    <>
      <PageHeader title={applications ? 'Partner applications' : 'Partners'}
        text={applications ? INTRO[status] : 'Everyone in the partner program, with what they have earned and what is waiting to be paid.'}
        actions={<Btn variant="primary" icon="UserPlus" onClick={() => setAdding(true)}>Add partner</Btn>} />
      <ErrorBox>{error}</ErrorBox>
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist">
        {(applications ? APP_TABS : TABS).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={status === k} onClick={() => setParams(k ? { status: k } : {}, { replace: true })}
            className={cx('rounded-full px-3.5 py-1.5 text-sm', status === k ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900')}>
            {l}{k && data?.counts?.[k] ? <span className={cx('ml-1.5 text-xs', status === k ? 'text-white/70' : 'text-slate-400')}>{data.counts[k]}</span> : null}
          </button>
        ))}
      </div>
      <Card>
        <div className="border-b border-slate-100 p-3">
          <input className={inputCls} placeholder="Search name, mobile, city, business or partner code" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search partners" />
        </div>
        {!data ? <Loading /> : !data.items.length ? (
          <Empty title={applications ? 'Nothing here right now' : 'No partners here yet'} text={applications ? (status === 'applied' ? 'Applications from the partner page and your Facebook ads appear here.' : 'Applicants move here as they go through verification.') : 'Add a partner yourself, or onboard an application.'} />
        ) : (
          <Table head={applications ? ['Applicant', 'Mobile', 'City', 'Does now', 'Came from', status === 'applied' ? 'Applied' : status === 'approved' ? 'Link sent' : 'Documents sent', ''] : ['Partner', 'Mobile', 'City', 'Status', 'Sales', 'Earned', 'Balance', '']}>
            {data.items.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <Td><Link to={`/admin/partners/${p.id}`} className="font-medium text-slate-900 hover:text-rv-blue">{p.name}</Link><span className="block text-xs text-slate-500">{p.businessName || p.code}</span></Td>
                <Td className="whitespace-nowrap text-slate-600"><a href={`tel:+91${p.phone}`} className="hover:text-rv-blue">{p.phone}</a></Td>
                <Td className="text-slate-600">{p.city || '—'}</Td>
                {applications ? <>
                  <Td className="text-slate-600">{labelOf(meta?.occupations, p.occupation) || labelOf(meta?.types, p.type)}<span className="block max-w-[200px] truncate text-xs text-slate-500">{p.businessName || p.jobDetails}</span></Td>
                  <Td className="text-xs text-slate-500">{p.utm?.source ? `${p.utm.source}${p.utm.campaign ? ` · ${p.utm.campaign}` : ''}` : p.source}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{fmtDay(status === 'approved' ? p.verificationSentAt || p.approvedAt : status === 'verifying' ? p.verificationSubmittedAt : p.createdAt) || '—'}{status === 'approved' && !p.verificationSentAt && <span className="block text-xs text-amber-700">Link not sent yet</span>}</Td>
                  <Td className="whitespace-nowrap text-right">
                    <a href={waLink(p.phone, `Hi ${p.name}, thank you for applying to the Reyven Partner Program. When is a good time to talk?`)} target="_blank" rel="noreferrer" className="mr-1 inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">WhatsApp</a>
                    {status === 'applied' ? <>
                      <Btn size="sm" variant="primary" onClick={() => approve(p)}>Approve</Btn>
                      <Btn size="sm" variant="danger-ghost" onClick={() => reject(p)}>Reject</Btn>
                    </> : <Btn size="sm" variant={status === 'verifying' ? 'primary' : 'secondary'} onClick={() => navigate(`/admin/partners/${p.id}`)}>{status === 'verifying' ? 'Check documents' : 'Open'}</Btn>}
                  </Td>
                </> : <>
                  <Td><StatusPill list={meta?.statuses} value={p.status} tones={PARTNER_TONE} /></Td>
                  <Td className="text-slate-600">{p.wallet.won}<span className="text-xs text-slate-400"> paid · {p.wallet.open} open</span></Td>
                  <Td className="whitespace-nowrap font-medium">{inr(p.wallet.earned)}</Td>
                  <Td className="whitespace-nowrap">{inr(p.wallet.available)}{p.wallet.requested > 0 && <span className="block text-xs text-amber-700">{inr(p.wallet.requested)} requested</span>}</Td>
                  <Td className="text-right"><Btn size="sm" variant="ghost" onClick={() => navigate(`/admin/partners/${p.id}`)}>Open</Btn></Td>
                </>}
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {applications && <p className="mt-3 text-xs text-slate-500">Older partner inquiries sent before the new form are also in <Link className="text-rv-blue" to="/admin/partner-inquiries">Leads → Partner inquiries</Link>.</p>}
      {adding && <AddPartner meta={meta} onClose={() => setAdding(false)} onDone={(r) => { setAdding(false); setPw({ name: r.partner.name, phone: r.partner.phone, password: r.password }); load(); }} />}
      <PasswordModal data={pw} onClose={() => setPw(null)} />
    </>
  );
}

function AddPartner({ meta, onClose, onDone }) {
  const [v, setV] = useState({ name: '', phone: '', email: '', city: '', state: '', businessName: '', type: 'referral' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const save = async () => {
    setBusy(true);
    try { onDone((await api.post('/admin/partners', v)).data); } catch (e) { setErrors(apiError(e).fields); }
    setBusy(false);
  };
  return (
    <Modal open onClose={onClose} title="Add a partner"
      footer={<><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={busy} onClick={save}>Add and create password</Btn></>}>
      <p className="mb-4 text-sm text-slate-600">The partner is active straight away. You get a temporary password to send them.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" required error={errors.name}><input className={inputCls} value={v.name} onChange={set('name')} /></Field>
        <Field label="Mobile" required error={errors.phone}><input className={inputCls} inputMode="tel" value={v.phone} onChange={set('phone')} /></Field>
        <Field label="Business name" error={errors.businessName}><input className={inputCls} value={v.businessName} onChange={set('businessName')} /></Field>
        <Field label="Email" error={errors.email}><input className={inputCls} type="email" value={v.email} onChange={set('email')} /></Field>
        <Field label="City" error={errors.city}><input className={inputCls} value={v.city} onChange={set('city')} /></Field>
        <Field label="State"><input className={inputCls} value={v.state} onChange={set('state')} /></Field>
        <Field label="Works as" className="sm:col-span-2">
          <select className={inputCls} value={v.type} onChange={set('type')}>{(meta?.types || []).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </Field>
      </div>
    </Modal>
  );
}
