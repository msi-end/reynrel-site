import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, apiError, fmtDate, fmtDay } from '../../api';
import { useAuth } from '../../auth';
import MediaPicker from '../../MediaPicker';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Table, Td, cx, inputCls, useToast } from '../../ui';
import { IN_PROGRESS, MiniStat, PARTNER_TONE, PAYOUT_TONE, PasswordModal, SALE_TONE, StatusPill, inr, labelOf, usePartnerMeta, waLink } from './shared';
import Workflow, { EmailsCard } from './PartnerWorkflow';
import { SaleModal } from './PartnerSales';
import { PayoutModal, PayoutTo } from './PartnerPayouts';

export default function PartnerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const meta = usePartnerMeta();
  const { toast, confirm } = useToast();
  const [p, setP] = useState(null);
  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [pw, setPw] = useState(null);
  const [sale, setSale] = useState(null);
  const [payout, setPayout] = useState(null);
  const [recording, setRecording] = useState(false);
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/admin/partners/${id}`).then((r) => {
    setP(r.data);
    const rates = Object.fromEntries(r.data.rates.map((x) => [x.id, x.own ? { ...x.own } : { type: x.base?.type || 'fixed', value: '' }]));
    setV({ ...r.data, payout: { method: 'upi', ...(r.data.payout || {}) }, rates });
  }).catch((e) => setError(apiError(e).message));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!p || !v) return <Loading />;
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setPay = (k) => (e) => setV((x) => ({ ...x, payout: { ...x.payout, [k]: e.target.value } }));
  const setRate = (pid, k) => (e) => setV((x) => ({ ...x, rates: { ...x.rates, [pid]: { ...x.rates[pid], [k]: e.target.value } } }));

  const save = async (extra = {}) => {
    setBusy(true); setErrors({});
    try {
      const r = await api.put(`/admin/partners/${id}`, { ...v, ...extra });
      if (r.data.password) setPw({ name: v.name, phone: v.phone, password: r.data.password });
      toast('Saved');
      await load();
    } catch (e) { setErrors(apiError(e).fields); toast(apiError(e).message, 'error'); }
    setBusy(false);
  };
  const reset = async () => {
    if (!(await confirm(`Create a new password for ${p.name}? Their current password stops working.`, { danger: false, label: 'Create new password' }))) return;
    try { const r = await api.post(`/admin/partners/${id}/reset-password`); setPw({ name: p.name, phone: p.phone, password: r.data.password }); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const remove = async () => {
    if (!(await confirm(`Delete ${p.name} and their referrals? This cannot be undone.`))) return;
    try { await api.delete(`/admin/partners/${id}`); navigate('/admin/partners'); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const w = p.wallet;
  const applying = IN_PROGRESS.includes(p.status) || p.status === 'rejected';
  const showWorkflow = applying || !!p.verification?.submittedAt || !!p.onboardedAt;
  const pct = Math.min(100, Math.round((Math.max(0, w.available) / w.min) * 100));

  return (
    <>
      <PageHeader back={{ to: IN_PROGRESS.includes(p.status) ? `/admin/partners?status=${p.status}` : '/admin/partners', label: IN_PROGRESS.includes(p.status) ? 'Applications' : 'Partners' }}
        title={<span className="flex flex-wrap items-center gap-3">{p.name}<StatusPill list={meta?.statuses} value={p.status} tones={PARTNER_TONE} /></span>}
        text={`Partner code ${p.code} · ${labelOf(meta?.types, p.type)} · joined ${fmtDay(p.createdAt)}${p.lastLoginAt ? ` · last signed in ${fmtDate(p.lastLoginAt)}` : ''}`}
        actions={<>
          <Btn icon="MessageCircle" onClick={() => window.open(waLink(p.phone, `Hi ${p.name}, `), '_blank', 'noopener')}>WhatsApp</Btn>
          {applying ? <>
            {p.status !== 'rejected' && <Btn variant="danger-ghost" onClick={() => save({ status: 'rejected' })}>Reject</Btn>}
          </> : <>
            {p.status === 'active' && <Btn icon="KeyRound" onClick={reset}>Reset password</Btn>}
            {p.status === 'active' ? <Btn onClick={() => save({ status: 'paused' })}>Pause</Btn> : <Btn variant="primary" onClick={() => save({ status: 'active' })}>Make active</Btn>}
          </>}
        </>} />

      {showWorkflow && <div className="mb-6"><Workflow p={p} meta={meta} reload={load} onOnboarded={setPw} /></div>}

      {!applying && <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="Total earned" value={inr(w.earned)} hint={`${w.won} paid sale${w.won === 1 ? '' : 's'} · ${w.open} open`} />
        <MiniStat label="Balance" value={inr(w.available)} tone={w.available >= w.min ? 'green' : undefined} hint={w.available >= w.min ? 'Can withdraw' : `${inr(w.toMinimum)} to the ${inr(w.min)} minimum`} />
        <MiniStat label="Waiting to be paid" value={inr(w.requested)} tone={w.requested ? 'amber' : undefined} />
        <MiniStat label="Paid out" value={inr(w.paid)} />
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>
      </>}

      <div className={cx('grid gap-6 xl:grid-cols-[1.2fr_1fr]', !applying && 'mt-6')}>
        <div className="space-y-6">
          {applying ? <EmailsCard emails={p.emails} /> : <>
          <Card title="Referrals & sales" actions={p.status === 'active' && <Btn size="sm" icon="Plus" onClick={() => setSale('new')}>Add</Btn>}>
            {!p.sales.length ? <Empty title="No referrals yet" text="Referrals the partner adds in their dashboard appear here." /> : (
              <Table head={['Customer', 'Product', 'Stage', 'Commission', '']}>
                {p.sales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <Td><span className="font-medium">{s.customerName}</span><span className="block text-xs text-slate-500">{[s.businessName, s.customerPhone, fmtDay(s.createdAt)].filter(Boolean).join(' · ')}</span></Td>
                    <Td className="text-slate-600">{s.productName}</Td>
                    <Td><StatusPill list={meta?.saleStatuses} value={s.status} tones={SALE_TONE} /></Td>
                    <Td className="whitespace-nowrap font-medium">{s.status === 'won' ? inr(s.commission) : '—'}</Td>
                    <Td className="text-right"><Btn size="sm" onClick={() => setSale(s)}>Update</Btn></Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>

          {can('*') && (
            <Card title="Payouts" actions={w.available > 0 && <Btn size="sm" icon="Plus" onClick={() => setRecording(true)}>Record a payment</Btn>}>
              {!p.payouts.length ? <Empty title="No payouts yet" text={`The partner can request a withdrawal from ${inr(w.min)}.`} /> : (
                <Table head={['Amount', 'Status', 'Date', '']}>
                  {p.payouts.map((x) => (
                    <tr key={x.id}>
                      <Td className="font-semibold">{inr(x.amount)}</Td>
                      <Td><StatusPill list={meta?.payoutStatuses} value={x.status} tones={PAYOUT_TONE} />{x.reference && <span className="block text-xs text-slate-500">Ref {x.reference}</span>}</Td>
                      <Td className="whitespace-nowrap text-slate-500">{fmtDay(x.paidAt || x.requestedAt)}</Td>
                      <Td className="text-right"><Btn size="sm" variant={x.status === 'requested' ? 'primary' : 'secondary'} onClick={() => setPayout({ ...x, partnerName: p.name })}>{x.status === 'requested' ? 'Mark paid' : 'Edit'}</Btn></Td>
                    </tr>
                  ))}
                </Table>
              )}
            </Card>
          )}

          <Card title="Commission for this partner">
            <p className="px-5 pt-4 text-sm text-slate-500">Leave a product empty to use the standard rate. A special rate applies to sales marked Paid from now on.</p>
            <div className="divide-y divide-slate-100">
              {p.rates.map((x) => (
                <div key={x.id} className="grid items-center gap-3 px-5 py-3 sm:grid-cols-[1fr_130px_120px]">
                  <div><p className="font-medium text-slate-900">{x.name}</p><p className="text-xs text-slate-500">Standard: {x.base ? x.base.label : 'no commission set'}</p></div>
                  <select aria-label={`${x.name} commission type`} className={inputCls} value={v.rates[x.id]?.type || 'fixed'} onChange={setRate(x.id, 'type')}>
                    <option value="fixed">₹ per sale</option><option value="percent">% of sale</option>
                  </select>
                  <input aria-label={`${x.name} special commission`} className={inputCls} type="number" min="0" placeholder="Standard" value={v.rates[x.id]?.value ?? ''} onChange={setRate(x.id, 'value')} />
                  {errors[`rates.${x.id}`] && <p className="text-xs text-red-600 sm:col-span-3">{errors[`rates.${x.id}`]}</p>}
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 px-5 py-3 text-right"><Btn variant="primary" disabled={busy} onClick={() => save()}>Save commission</Btn></div>
          </Card>
          <EmailsCard emails={p.emails} />
          </>}
        </div>

        <div className="space-y-6">
          <Card title="Profile">
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              <Field label="Name" required error={errors.name}><input className={inputCls} value={v.name} onChange={set('name')} /></Field>
              <Field label="Mobile" required error={errors.phone}><input className={inputCls} value={v.phone} onChange={set('phone')} /></Field>
              <Field label="Email" error={errors.email}><input className={inputCls} value={v.email || ''} onChange={set('email')} /></Field>
              <Field label="Business name"><input className={inputCls} value={v.businessName || ''} onChange={set('businessName')} /></Field>
              <Field label="Address" className="sm:col-span-2"><input className={inputCls} value={v.address || ''} onChange={set('address')} /></Field>
              <Field label="City"><input className={inputCls} value={v.city || ''} onChange={set('city')} /></Field>
              <Field label="State"><input className={inputCls} list="rv-states" value={v.state || ''} onChange={set('state')} /><datalist id="rv-states">{(meta?.states || []).map((x) => <option key={x} value={x} />)}</datalist></Field>
              <Field label="PIN code"><input className={inputCls} inputMode="numeric" maxLength={6} value={v.pin || ''} onChange={set('pin')} /></Field>
              <Field label="Does now"><select className={inputCls} value={v.occupation || ''} onChange={set('occupation')}><option value="">—</option>{(meta?.occupations || []).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
              {v.occupation === 'job' && <Field label="Job details" className="sm:col-span-2"><input className={inputCls} value={v.jobDetails || ''} onChange={set('jobDetails')} /></Field>}
              <Field label="Works as (partner type)" className="sm:col-span-2"><select className={inputCls} value={v.type} onChange={set('type')}>{(meta?.types || []).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
              {v.about && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600 sm:col-span-2"><b>About them:</b> {v.about}</p>}
              <Field label="Internal notes" className="sm:col-span-2" help="Only staff see this."><textarea rows={3} className={inputCls} value={v.adminNote || ''} onChange={set('adminNote')} /></Field>
            </div>
          </Card>

          <Card title="Payout details">
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              <Field label="Pay by" className="sm:col-span-2">
                <div className="grid grid-cols-2 gap-1.5">
                  {[['upi', 'UPI'], ['bank', 'Bank transfer']].map(([k, l]) => <button key={k} type="button" onClick={() => setV((x) => ({ ...x, payout: { ...x.payout, method: k } }))} className={cx('rounded-lg border px-2 py-2 text-sm font-medium', v.payout.method === k ? 'border-rv-blue bg-blue-50 text-rv-blue' : 'border-slate-200 text-slate-600')}>{l}</button>)}
                </div>
              </Field>
              {v.payout.method === 'upi' ? (
                <Field label="UPI ID" error={errors.upiId} className="sm:col-span-2"><input className={inputCls} value={v.payout.upiId || ''} onChange={setPay('upiId')} placeholder="name@okaxis" /></Field>
              ) : <>
                <Field label="Account holder name" className="sm:col-span-2"><input className={inputCls} value={v.payout.accountName || ''} onChange={setPay('accountName')} /></Field>
                <Field label="Account number" error={errors.accountNumber}><input className={inputCls} value={v.payout.accountNumber || ''} onChange={setPay('accountNumber')} /></Field>
                <Field label="IFSC" error={errors.ifsc}><input className={inputCls} value={v.payout.ifsc || ''} onChange={setPay('ifsc')} /></Field>
              </>}
              <Field label="PAN (for tax records)" error={errors.pan}><input className={inputCls} value={v.payout.pan || ''} onChange={setPay('pan')} /></Field>
            </div>
          </Card>

          {!applying && (
          <Card title="Show on the website">
              <div className="grid gap-3 p-5">
                <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5" checked={!!v.showOnSite} onChange={set('showOnSite')} disabled={p.status !== 'active'} />
                  <span>List this partner under “Our partners” on the partner page{p.status !== 'active' && <span className="block text-xs text-slate-500">Only active partners can be listed.</span>}<span className="block text-xs text-slate-500">Ask the partner first. Their phone number and email are never shown.</span></span></label>
                {v.showOnSite && <>
                  <Field label="Name shown" help="Usually their business name."><input className={inputCls} value={v.publicName || ''} onChange={set('publicName')} placeholder={v.businessName || v.name} /></Field>
                  <Field label="One line about them"><input className={inputCls} value={v.blurb || ''} onChange={set('blurb')} maxLength={200} placeholder="Computer sales and service, Tezpur" /></Field>
                  <Field label="Website" error={errors.website}><input className={inputCls} value={v.website || ''} onChange={set('website')} placeholder="https://" /></Field>
                  <Field label="Logo" error={errors.logo}>
                    <div className="flex items-center gap-3">
                      {v.logo && <img src={v.logo} alt="" className="h-12 w-12 rounded-lg border border-slate-200 object-contain" />}
                      {can('media') ? <Btn size="sm" onClick={() => setPicker(true)}>{v.logo ? 'Change' : 'Choose logo'}</Btn> : <input className={inputCls} value={v.logo || ''} onChange={set('logo')} placeholder="/uploads/…" />}
                      {v.logo && <Btn size="sm" variant="ghost" onClick={() => setV((x) => ({ ...x, logo: '' }))}>Remove</Btn>}
                    </div>
                  </Field>
                </>}
              </div>
            </Card>
          )}
          <div className="flex items-center justify-between">
            <Btn variant="danger-ghost" icon="Trash2" onClick={remove}>Delete partner</Btn>
            <Btn variant="primary" disabled={busy} onClick={() => save()}>Save changes</Btn>
          </div>
        </div>
      </div>

      {sale && <SaleModal sale={sale === 'new' ? null : sale} partnerId={p.id} onClose={() => setSale(null)} onSaved={() => { setSale(null); load(); }} />}
      {payout && <PayoutModal payout={payout} onClose={() => setPayout(null)} onSaved={() => { setPayout(null); load(); }} />}
      {recording && <RecordPayment partner={p} onClose={() => setRecording(false)} onSaved={() => { setRecording(false); load(); }} />}
      <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={(m) => { setV((x) => ({ ...x, logo: m.url })); setPicker(false); }} />
      <PasswordModal data={pw} onClose={() => setPw(null)} />
    </>
  );
}

function RecordPayment({ partner, onClose, onSaved }) {
  const { toast } = useToast();
  const [v, setV] = useState({ amount: partner.wallet.available, reference: '', note: '' });
  const [errors, setErrors] = useState({});
  const save = async () => {
    try { await api.post('/admin/partners/payouts', { partnerId: partner.id, ...v }); toast('Payment recorded'); onSaved(); } catch (e) { setErrors(apiError(e).fields); }
  };
  return (
    <Modal open onClose={onClose} title={`Record a payment to ${partner.name}`} footer={<><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={save}>Record payment</Btn></>}>
      <p className="mb-3 text-sm text-slate-600">For money you already sent without a request. Balance: <b>{inr(partner.wallet.available)}</b>. Pay to: <PayoutTo to={partner.payout} /></p>
      <div className="grid gap-3">
        <Field label="Amount (₹)" error={errors.amount}><input className={inputCls} type="number" value={v.amount} onChange={(e) => setV((x) => ({ ...x, amount: e.target.value }))} /></Field>
        <Field label="Reference (UTR)"><input className={inputCls} value={v.reference} onChange={(e) => setV((x) => ({ ...x, reference: e.target.value }))} /></Field>
        <Field label="Note for the partner"><input className={inputCls} value={v.note} onChange={(e) => setV((x) => ({ ...x, note: e.target.value }))} /></Field>
      </div>
    </Modal>
  );
}
