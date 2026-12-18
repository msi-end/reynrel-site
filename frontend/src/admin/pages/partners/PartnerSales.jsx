import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiError, fmtDay } from '../../api';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Table, Td, cx, inputCls, useToast } from '../../ui';
import { SALE_TONE, StatusPill, inr, usePartnerMeta } from './shared';

/** Add or update a referral. When it is marked Paid, commission is worked out from the partner's rate. */
export function SaleModal({ sale, partnerId, partners, onClose, onSaved }) {
  const meta = usePartnerMeta();
  const { toast, confirm } = useToast();
  const creating = !sale;
  const [v, setV] = useState(() => ({
    partnerId: sale?.partnerId || partnerId || '', customerName: sale?.customerName || '', customerPhone: sale?.customerPhone || '',
    businessName: sale?.businessName || '', city: sale?.city || '', productId: sale?.productId || '', status: sale?.status || 'new',
    amount: sale?.amount || '', commission: sale?.commissionManual ? sale.commission : '', adminNote: sale?.adminNote || '', note: sale?.note || ''
  }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const save = async () => {
    setBusy(true); setErrors({});
    try {
      const body = { ...v, commission: v.commission === '' ? null : v.commission };
      const r = creating ? await api.post('/admin/partners/sales', body) : await api.put(`/admin/partners/sales/${sale.id}`, body);
      toast(r.data.status === 'won' ? `Saved. ${inr(r.data.commission)} added to the partner’s balance.` : 'Saved');
      onSaved(r.data);
    } catch (e) { setErrors(apiError(e).fields); toast(apiError(e).message, 'error'); }
    setBusy(false);
  };
  const remove = async () => {
    if (!(await confirm(`Delete the referral for ${sale.customerName}? Any commission from it is removed from the partner’s balance.`))) return;
    try { await api.delete(`/admin/partners/sales/${sale.id}`); onSaved(null); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  return (
    <Modal open onClose={onClose} title={creating ? 'Add a referral or sale' : `Referral: ${sale.customerName}`}
      footer={<>{!creating && <Btn variant="danger-ghost" icon="Trash2" onClick={remove} className="mr-auto">Delete</Btn>}<Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" disabled={busy} onClick={save}>Save</Btn></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        {creating && !partnerId && (
          <Field label="Partner" required error={errors.partnerId} className="sm:col-span-2">
            <select className={inputCls} value={v.partnerId} onChange={set('partnerId')}>
              <option value="">Choose…</option>{(partners || []).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>)}
            </select>
          </Field>
        )}
        <Field label="Customer name" required error={errors.customerName}><input className={inputCls} value={v.customerName} onChange={set('customerName')} disabled={!creating} /></Field>
        <Field label="Customer mobile" required error={errors.customerPhone}><input className={inputCls} inputMode="tel" value={v.customerPhone} onChange={set('customerPhone')} disabled={!creating} /></Field>
        {creating && <>
          <Field label="Business name"><input className={inputCls} value={v.businessName} onChange={set('businessName')} /></Field>
          <Field label="City"><input className={inputCls} value={v.city} onChange={set('city')} /></Field>
        </>}
        <Field label="Product" required error={errors.productId} className="sm:col-span-2">
          <select className={inputCls} value={v.productId} onChange={set('productId')} disabled={!creating && !!sale.productId}>
            <option value="">Choose…</option>{(meta?.products || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        {sale?.addedBy === 'link' && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900 sm:col-span-2">This customer sent an enquiry from the partner’s link. The enquiry is also in Leads.</p>}
        {sale?.note && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600 sm:col-span-2"><b>Partner’s note:</b> {sale.note}</p>}
        <Field label="Stage" className="sm:col-span-2">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(meta?.saleStatuses || []).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setV((x) => ({ ...x, status: k }))}
                className={cx('rounded-lg border px-2 py-2 text-xs font-medium', v.status === k ? 'border-rv-blue bg-blue-50 text-rv-blue' : 'border-slate-200 text-slate-600 hover:bg-slate-50')}>{l}</button>
            ))}
          </div>
        </Field>
        {v.status === 'won' && <>
          <Field label="Amount the customer paid (₹, without GST)" help="Used for % commission."><input className={inputCls} type="number" min="0" value={v.amount} onChange={set('amount')} /></Field>
          <Field label="Commission (₹)" help="Leave empty to use the partner’s rate.">
            <input className={inputCls} type="number" min="0" value={v.commission} onChange={set('commission')} placeholder={sale?.status === 'won' && !sale.commissionManual ? String(sale.commission) : 'Automatic'} />
          </Field>
        </>}
        <Field label="Internal note (partner does not see this)" className="sm:col-span-2"><textarea rows={2} className={inputCls} value={v.adminNote} onChange={set('adminNote')} /></Field>
      </div>
    </Modal>
  );
}

const FILTERS = [['', 'All'], ['new', 'New'], ['demo', 'Demo / talking'], ['won', 'Paid'], ['lost', 'Did not buy']];

export default function PartnerSales() {
  const meta = usePartnerMeta();
  const [status, setStatus] = useState('new');
  const [q, setQ] = useState('');
  const [items, setItems] = useState(null);
  const [partners, setPartners] = useState([]);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(null);
  const load = () => api.get('/admin/partners/sales', { params: { status, q } }).then((r) => setItems(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { setItems(null); load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api.get('/admin/partners', { params: { status: 'active' } }).then((r) => setPartners(r.data.items)).catch(() => {}); }, []);

  return (
    <>
      <PageHeader title="Referrals & sales" text="Businesses that partners referred. Move each one along; mark it Paid when the customer pays and the commission goes to the partner’s balance."
        actions={<Btn variant="primary" icon="Plus" onClick={() => setEdit('new')}>Add referral</Btn>} />
      <ErrorBox>{error}</ErrorBox>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map(([k, l]) => <button key={k} type="button" onClick={() => setStatus(k)} className={cx('rounded-full px-3.5 py-1.5 text-sm', status === k ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{l}</button>)}
      </div>
      <Card>
        <div className="border-b border-slate-100 p-3"><input className={inputCls} placeholder="Search customer, mobile, business, city or partner" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search referrals" /></div>
        {!items ? <Loading /> : !items.length ? <Empty title="Nothing here" text="When partners refer a business from their dashboard, it appears here." /> : (
          <Table head={['Customer', 'Product', 'Partner', 'Stage', 'Commission', 'Added', '']}>
            {items.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <Td><span className="font-medium text-slate-900">{s.customerName}</span><span className="block text-xs text-slate-500">{[s.businessName, s.city, s.customerPhone].filter(Boolean).join(' · ')}</span></Td>
                <Td className="text-slate-600">{s.productName}</Td>
                <Td><Link to={`/admin/partners/${s.partnerId}`} className="text-slate-700 hover:text-rv-blue">{s.partnerName}</Link></Td>
                <Td><StatusPill list={meta?.saleStatuses} value={s.status} tones={SALE_TONE} /></Td>
                <Td className="whitespace-nowrap font-medium">{s.status === 'won' ? inr(s.commission) : '—'}</Td>
                <Td className="whitespace-nowrap text-slate-500">{fmtDay(s.createdAt)}</Td>
                <Td className="text-right"><Btn size="sm" onClick={() => setEdit(s)}>Update</Btn></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {edit && <SaleModal sale={edit === 'new' ? null : edit} partners={partners} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
    </>
  );
}
