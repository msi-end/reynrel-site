import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, apiError, fmtDay } from '../api';
import { Btn, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pill, Table, Td, cx, inputCls, useToast } from '../ui';
import { useSettings } from '../../site/lib/data';
import { reminderText, renewalState, whatsappUrl } from '../customers';

const FILTERS = [['', 'All'], ['due', 'Due in 30 days'], ['expired', 'Expired'], ['active', 'Active'], ['none', 'No licence']];

export function CustomerForm({ value, onChange, errors = {} }) {
  const f = (k, label, props = {}) => (
    <Field label={label} htmlFor={`c-${k}`} error={errors[k]} required={props.required}>
      <input id={`c-${k}`} className={inputCls} value={value[k] || ''} onChange={(e) => onChange({ ...value, [k]: e.target.value })} {...props} />
    </Field>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {f('name', 'Contact name', { required: true, autoFocus: true })}
      {f('business', 'Business name')}
      {f('mobile', 'Mobile / WhatsApp', { inputMode: 'tel' })}
      {f('email', 'Email', { type: 'email' })}
      {f('city', 'City')}
      <Field label="Notes" htmlFor="c-notes" error={errors.notes} className="sm:col-span-2">
        <textarea id="c-notes" rows={3} className={inputCls} value={value.notes || ''} onChange={(e) => onChange({ ...value, notes: e.target.value })} />
      </Field>
    </div>
  );
}

export default function Customers() {
  const nav = useNavigate();
  const { toast } = useToast();
  const company = useSettings().company?.name;
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(null);
  const [errors, setErrors] = useState({});
  const filter = params.get('filter') || '';

  useEffect(() => { api.get('/admin/customers').then((r) => setList(r.data)).catch((e) => setError(apiError(e).message)); }, []);

  const counts = useMemo(() => (list || []).reduce((a, c) => { const k = renewalState(c.nextRenewal).key; a[k] = (a[k] || 0) + 1; return a; }, {}), [list]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (list || []).filter((c) => (!filter || renewalState(c.nextRenewal).key === filter)
      && (!s || [c.name, c.business, c.mobile, c.email, c.city, ...c.licences.map((l) => l.productName)].some((v) => String(v || '').toLowerCase().includes(s))));
  }, [list, q, filter]);

  const create = async (e) => {
    e.preventDefault();
    try { const r = await api.post('/admin/customers', adding); toast('Customer added'); nav(`/admin/customers/${r.data.id}`); } catch (err) { setErrors(apiError(err).fields); if (!Object.keys(apiError(err).fields).length) toast(apiError(err).message, 'error'); }
  };

  if (error) return <ErrorBox>{error}</ErrorBox>;
  return (
    <>
      <PageHeader title="Customers" text="Businesses using your products, their licences and renewal dates. Send renewal reminders on WhatsApp in one click."
        actions={<Btn variant="primary" icon="Plus" onClick={() => { setErrors({}); setAdding({}); }}>Add customer</Btn>} />
      {!list ? <Loading /> : (
        <Card>
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by renewal">
              {FILTERS.map(([k, label]) => (
                <button key={k} type="button" onClick={() => setParams(k ? { filter: k } : {})} aria-pressed={filter === k}
                  className={cx('rounded-full px-3 py-1 text-sm', filter === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>
                  {label}{k ? ` (${counts[k] || 0})` : ` (${list.length})`}
                </button>
              ))}
            </div>
            <input type="search" className={cx(inputCls, 'md:max-w-xs')} placeholder="Search name, phone, product…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
          </div>
          {!list.length ? (
            <Empty title="No customers yet" text="Add a customer when a deal closes, or open a converted lead and choose “Create customer”." action={<Btn variant="primary" icon="Plus" onClick={() => { setErrors({}); setAdding({}); }}>Add customer</Btn>} />
          ) : !shown.length ? <Empty title="No customers match" text="Try another filter or search." /> : (
            <Table head={['Customer', 'Products', 'Next renewal', '']}>
              {shown.map((c) => {
                const st = renewalState(c.nextRenewal);
                const next = c.licences.find((l) => l.id === c.nextRenewal?.id);
                const wa = whatsappUrl(c.mobile, reminderText(c, next, company));
                return (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <Td>
                      <Link to={`/admin/customers/${c.id}`} className="font-medium text-slate-900 hover:text-rv-blue">{c.business || c.name}</Link>
                      <p className="text-xs text-slate-500">{[c.business ? c.name : '', c.mobile, c.city].filter(Boolean).join(' · ') || '—'}</p>
                    </Td>
                    <Td className="text-slate-600">{c.licences.length ? [...new Set(c.licences.map((l) => l.productName))].join(', ') : <span className="text-slate-400">—</span>}</Td>
                    <Td>
                      <div className="flex flex-col items-start gap-1">
                        <Pill tone={st.tone}>{st.label}</Pill>
                        {c.nextRenewal && <span className="text-xs text-slate-500">{fmtDay(c.nextRenewal.endDate)}</span>}
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-right">
                      {wa && <Btn size="sm" variant="ghost" icon="MessageCircle" onClick={() => window.open(wa, '_blank', 'noopener')} title="Open WhatsApp with a reminder message">Remind</Btn>}
                      <Btn size="sm" variant="ghost" to={`/admin/customers/${c.id}`}>Open</Btn>
                    </Td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Card>
      )}
      <Modal open={!!adding} onClose={() => setAdding(null)} title="Add customer"
        footer={<><Btn onClick={() => setAdding(null)}>Cancel</Btn><Btn variant="primary" type="submit" form="add-customer">Add customer</Btn></>}>
        {adding && <form id="add-customer" onSubmit={create} noValidate><CustomerForm value={adding} onChange={setAdding} errors={errors} /></form>}
      </Modal>
    </>
  );
}
