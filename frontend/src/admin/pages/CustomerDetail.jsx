import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, apiError, fmtDate, fmtDay } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pill, Table, Td, inputCls, useToast } from '../ui';
import { useSettings } from '../../site/lib/data';
import { money, reminderText, renewalState, whatsappUrl } from '../customers';
import { CustomerForm } from './Customers';

const today = () => new Date().toISOString().slice(0, 10);
const plusYear = (d) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCFullYear(x.getUTCFullYear() + 1); return x.toISOString().slice(0, 10); };
const Row = ({ label, children }) => <><dt className="text-slate-500">{label}</dt><dd className="break-words text-slate-900">{children || <span className="text-slate-400">—</span>}</dd></>;

function LicenceForm({ value, onChange, errors, products }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  const listed = products.some((p) => p.id === value.productId);
  const choice = listed ? value.productId : value.other || value.productName ? '__other' : '';
  const pick = (v) => {
    const p = products.find((x) => x.id === v);
    if (p) onChange({ ...value, productId: p.id, productName: p.name, other: false });
    else if (v === '__other') onChange({ ...value, productId: '', productName: listed ? '' : value.productName || '', other: true });
    else onChange({ ...value, productId: '', productName: '', other: false });
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Product" htmlFor="l-product" error={errors.productId} required className="sm:col-span-2">
        <select id="l-product" className={inputCls} value={choice} onChange={(e) => pick(e.target.value)}>
          <option value="">Choose a product…</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          <option value="__other">Other product or service…</option>
        </select>
      </Field>
      {choice === '__other' && (
        <Field label="Product or service name" htmlFor="l-name" className="sm:col-span-2">
          <input id="l-name" className={inputCls} value={value.productName || ''} onChange={(e) => set('productName', e.target.value)} placeholder="e.g. Custom inventory app" autoFocus />
        </Field>
      )}
      <Field label="Start date" htmlFor="l-start" error={errors.startDate} required>
        <input id="l-start" type="date" className={inputCls} value={value.startDate || ''} onChange={(e) => onChange({ ...value, startDate: e.target.value, endDate: value.endDate || (e.target.value ? plusYear(e.target.value) : '') })} />
      </Field>
      <Field label="Renewal date" htmlFor="l-end" error={errors.endDate} required help="When the licence or support plan must be renewed.">
        <input id="l-end" type="date" className={inputCls} value={value.endDate || ''} onChange={(e) => set('endDate', e.target.value)} />
      </Field>
      <Field label="Amount (₹)" htmlFor="l-amount" help="What the customer pays per renewal.">
        <input id="l-amount" type="number" min="0" step="1" inputMode="numeric" className={inputCls} value={value.amount ?? ''} onChange={(e) => set('amount', e.target.value)} />
      </Field>
      <Field label="Notes" htmlFor="l-notes">
        <input id="l-notes" className={inputCls} value={value.notes || ''} onChange={(e) => set('notes', e.target.value)} placeholder="Plan, users, devices…" />
      </Field>
    </div>
  );
}

export default function CustomerDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { can } = useAuth();
  const { toast, confirm } = useToast();
  const company = useSettings().company?.name;
  const [c, setC] = useState(null);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [licence, setLicence] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/admin/customers/${id}`).then((r) => setC(r.data)).catch((e) => setError(apiError(e).message));
    api.get('/admin/customers/products').then((r) => setProducts(r.data)).catch(() => {});
  }, [id]);
  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!c) return <Loading />;

  const run = async (fn, ok) => {
    setBusy(true); setErrors({});
    try { const r = await fn(); if (r?.data) setC(r.data); if (ok) toast(ok); setBusy(false); return true; } catch (e) {
      const x = apiError(e); setErrors(x.fields); if (!Object.keys(x.fields).length) toast(x.message, 'error'); setBusy(false); return false;
    }
  };
  const saveInfo = async (e) => { e.preventDefault(); if (await run(() => api.put(`/admin/customers/${id}`, editing), 'Customer updated')) setEditing(null); };
  const saveLicence = async (e) => {
    e.preventDefault();
    const body = { ...licence, amount: Number(licence.amount) || 0 };
    const ok = await run(() => (licence.id ? api.put(`/admin/customers/${id}/licences/${licence.id}`, body) : api.post(`/admin/customers/${id}/licences`, body)), licence.id ? 'Licence updated' : 'Licence added');
    if (ok) setLicence(null);
  };
  const renew = async (l) => {
    if (!(await confirm(`Record a 1-year renewal of ${l.productName}? The renewal date moves from ${fmtDay(l.endDate)} to ${fmtDay(plusYear(l.endDate))}.`, { danger: false, label: 'Renew for 1 year' }))) return;
    run(() => api.post(`/admin/customers/${id}/licences/${l.id}/renew`, { months: 12 }), 'Renewal recorded');
  };
  const removeLicence = async (l) => {
    if (!(await confirm(`Remove the ${l.productName} licence from this customer?`))) return;
    run(() => api.delete(`/admin/customers/${id}/licences/${l.id}`), 'Licence removed');
  };
  const removeCustomer = async () => {
    if (!(await confirm(`Delete ${c.business || c.name} and all their licence records? This cannot be undone.`))) return;
    try { await api.delete(`/admin/customers/${id}`); toast('Customer deleted'); nav('/admin/customers'); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const next = c.licences.find((l) => l.id === c.nextRenewal?.id);
  const wa = (l) => whatsappUrl(c.mobile, reminderText(c, l, company));

  return (
    <>
      <PageHeader back={{ to: '/admin/customers', label: 'Customers' }} title={c.business || c.name}
        text={<span className="flex flex-wrap items-center gap-2">{c.business && <span>{c.name}</span>}<Pill tone={renewalState(c.nextRenewal).tone}>{renewalState(c.nextRenewal).label}</Pill></span>}
        actions={<>
          {c.mobile && <Btn icon="Phone" onClick={() => { window.location.href = `tel:${c.mobile}`; }}>Call</Btn>}
          {c.mobile && <Btn icon="MessageCircle" onClick={() => window.open(wa(next), '_blank', 'noopener')}>{next ? 'Send reminder' : 'WhatsApp'}</Btn>}
          <Btn icon="Pencil" onClick={() => { setErrors({}); setEditing({ name: c.name, business: c.business, mobile: c.mobile, email: c.email, city: c.city, notes: c.notes }); }}>Edit</Btn>
        </>} />

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Products & licences" actions={<Btn size="sm" variant="primary" icon="Plus" onClick={() => { setErrors({}); setLicence({ productId: '', productName: '', startDate: today(), endDate: plusYear(today()), amount: '' }); }}>Add licence</Btn>}>
          {!c.licences.length ? (
            <Empty title="No licences recorded" text="Add the product this customer bought and its renewal date to get reminders on the dashboard." />
          ) : (
            <Table head={['Product', 'Renewal', 'Amount', '']}>
              {c.licences.map((l) => {
                const st = renewalState(l);
                return (
                  <tr key={l.id}>
                    <Td>
                      <p className="font-medium text-slate-900">{l.productName}</p>
                      <p className="text-xs text-slate-500">Since {fmtDay(l.startDate)}{l.notes ? ` · ${l.notes}` : ''}{l.renewals?.length ? ` · renewed ${l.renewals.length}×` : ''}</p>
                    </Td>
                    <Td><div className="flex flex-col items-start gap-1"><Pill tone={st.tone}>{st.label}</Pill><span className="text-xs text-slate-500">{fmtDay(l.endDate)}</span></div></Td>
                    <Td className="whitespace-nowrap">{l.amount ? money(l.amount) : '—'}</Td>
                    <Td className="whitespace-nowrap text-right">
                      <Btn size="sm" variant="ghost" icon="RefreshCw" onClick={() => renew(l)} disabled={busy}>Renew</Btn>
                      {c.mobile && <Btn size="sm" variant="ghost" icon="MessageCircle" onClick={() => window.open(wa(l), '_blank', 'noopener')} aria-label={`Send WhatsApp reminder for ${l.productName}`} />}
                      <Btn size="sm" variant="ghost" icon="Pencil" onClick={() => { setErrors({}); setLicence({ ...l }); }} aria-label={`Edit ${l.productName} licence`} />
                      <Btn size="sm" variant="danger-ghost" icon="Trash2" onClick={() => removeLicence(l)} aria-label={`Remove ${l.productName} licence`} />
                    </Td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Contact details">
            <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2.5 p-5 text-sm">
              <Row label="Contact">{c.name}</Row>
              <Row label="Business">{c.business}</Row>
              <Row label="Mobile">{c.mobile && <a className="text-rv-blue hover:underline" href={`tel:${c.mobile}`}>{c.mobile}</a>}</Row>
              <Row label="Email">{c.email && <a className="text-rv-blue hover:underline" href={`mailto:${c.email}`}>{c.email}</a>}</Row>
              <Row label="City">{c.city}</Row>
              <Row label="Customer since">{fmtDay(c.createdAt)}</Row>
              {c.leadId && can('leads') && <Row label="Enquiry"><Link className="text-rv-blue hover:underline" to={`/admin/leads/${c.leadId}`}>Open original lead</Link></Row>}
            </dl>
          </Card>
          <Card title="Notes">
            <p className="whitespace-pre-wrap p-5 text-sm text-slate-700">{c.notes || <span className="text-slate-400">No notes. Use Edit to add some.</span>}</p>
          </Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Updated {fmtDate(c.updatedAt)}</span>
            <Btn size="sm" variant="danger-ghost" icon="Trash2" onClick={removeCustomer}>Delete customer</Btn>
          </div>
        </div>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit customer"
        footer={<><Btn onClick={() => setEditing(null)}>Cancel</Btn><Btn variant="primary" type="submit" form="edit-customer" disabled={busy}>Save</Btn></>}>
        {editing && <form id="edit-customer" onSubmit={saveInfo} noValidate><CustomerForm value={editing} onChange={setEditing} errors={errors} /></form>}
      </Modal>
      <Modal open={!!licence} onClose={() => setLicence(null)} title={licence?.id ? 'Edit licence' : 'Add licence'}
        footer={<><Btn onClick={() => setLicence(null)}>Cancel</Btn><Btn variant="primary" type="submit" form="licence-form" disabled={busy}>{licence?.id ? 'Save' : 'Add licence'}</Btn></>}>
        {licence && <form id="licence-form" onSubmit={saveLicence} noValidate><LicenceForm value={licence} onChange={setLicence} errors={errors} products={products} /></form>}
      </Modal>
    </>
  );
}
