import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LEAD_STATUSES, LEAD_TYPES } from '@shared/cms-schema.js';
import { api, apiError, fmtDate } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, Empty, ErrorBox, Loading, PageHeader, Pill, STATUS_TONE, Table, Td, cx, inputCls, useToast } from '../ui';

const TYPE_LABEL = Object.fromEntries(LEAD_TYPES);
const FILTERS = ['q', 'status', 'type', 'source', 'assignedTo', 'from', 'to', 'landing'];

export default function Leads({ partner }) {
  const { can } = useAuth();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [team, setTeam] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState(params.get('q') || '');
  const query = Object.fromEntries([...FILTERS, 'page'].map((k) => [k, params.get(k) || '']).filter(([, v]) => v));
  if (partner) query.type = 'partner';
  const key = JSON.stringify(query);

  useEffect(() => { api.get('/admin/team').then((r) => setTeam(r.data)).catch(() => {}); }, []);
  useEffect(() => {
    setData(null);
    api.get('/admin/leads', { params: query }).then((r) => setData(r.data)).catch((e) => setError(apiError(e).message));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(() => { if (q !== (params.get('q') || '')) set('q', q); }, 350); return () => clearTimeout(t); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  function set(k, v) {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v); else p.delete(k);
    p.delete('page');
    setParams(p, { replace: true });
  }
  const names = Object.fromEntries(team.map((t) => [t.id, t.name]));
  const exportCsv = async () => {
    try {
      const r = await api.get('/admin/leads/export.csv', { params: query, responseType: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(r.data);
      a.download = `${partner ? 'partner-inquiries' : 'leads'}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const quickStatus = async (lead, status) => {
    try {
      const r = await api.put(`/admin/leads/${lead.id}`, { status });
      setData((d) => ({ ...d, items: d.items.map((x) => (x.id === lead.id ? r.data : x)) }));
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const anyFilter = FILTERS.some((k) => params.get(k));

  return (
    <>
      <PageHeader title={partner ? 'Partner inquiries' : 'Leads'}
        text={partner ? 'People who asked to join the partner program.' : 'Every enquiry from website forms, the popup and landing pages.'}
        actions={can('leads.export') && <Btn icon="Download" onClick={exportCsv}>Export CSV</Btn>} />
      <ErrorBox>{error}</ErrorBox>
      <Card>
        <div className="grid gap-2 border-b border-slate-100 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <input className={inputCls} placeholder="Search name, email, phone, business, message" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
          <select className={inputCls} value={params.get('status') || ''} onChange={(e) => set('status', e.target.value)} aria-label="Status">
            <option value="">All statuses</option>{LEAD_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          {!partner ? (
            <select className={inputCls} value={params.get('type') || ''} onChange={(e) => set('type', e.target.value)} aria-label="Type">
              <option value="">All types</option>{LEAD_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          ) : <span className="hidden lg:block" />}
          <select className={inputCls} value={params.get('source') || ''} onChange={(e) => set('source', e.target.value)} aria-label="Source">
            <option value="">All sources</option>{(data?.facets.sources || []).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className={inputCls} value={params.get('assignedTo') || ''} onChange={(e) => set('assignedTo', e.target.value)} aria-label="Assigned to">
            <option value="">Anyone</option><option value="me">Assigned to me</option>{team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <div className="flex items-center gap-2 text-sm text-slate-500 lg:col-span-2">
            <label htmlFor="lf">From</label><input id="lf" type="date" className={inputCls} value={params.get('from') || ''} onChange={(e) => set('from', e.target.value)} />
            <label htmlFor="lt">to</label><input id="lt" type="date" className={inputCls} value={params.get('to') || ''} onChange={(e) => set('to', e.target.value)} />
          </div>
          {anyFilter && <Btn variant="ghost" onClick={() => { setQ(''); setParams(new URLSearchParams(), { replace: true }); }}>Clear filters</Btn>}
        </div>
        {!data ? <Loading /> : !data.items.length ? <Empty title="No leads match" text={anyFilter ? 'Try clearing the filters.' : 'New enquiries will appear here.'} /> : (
          <>
            <Table head={['Name', 'Contact', 'Interest', 'Status', 'Source', 'Assigned', 'Received']}>
              {data.items.map((l) => (
                <tr key={l.id} className={cx('hover:bg-slate-50', l.status === 'new' && 'bg-blue-50/30')}>
                  <Td><Link to={`/admin/leads/${l.id}`} className="font-medium text-slate-900 hover:text-rv-blue">{l.name}</Link>{l.company && <span className="block text-xs text-slate-500">{l.company}</span>}</Td>
                  <Td className="text-slate-600"><span className="block whitespace-nowrap">{l.phone}</span><span className="block text-xs">{l.email}</span></Td>
                  <Td className="text-slate-600"><span className="line-clamp-1 max-w-[180px]">{l.service || '—'}</span><span className="block text-xs text-slate-400">{TYPE_LABEL[l.type] || 'General enquiry'}</span></Td>
                  <Td>
                    <select aria-label={`Status of ${l.name}`} value={l.status} onChange={(e) => quickStatus(l, e.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs">
                      {LEAD_STATUSES.map(([k, lab]) => <option key={k} value={k}>{lab}</option>)}
                    </select>
                  </Td>
                  <Td className="text-xs text-slate-500"><span className="block">{l.source || '—'}</span>{l.utm?.source && <span className="block">utm: {l.utm.source}/{l.utm.medium || '-'}</span>}</Td>
                  <Td className="text-slate-600">{names[l.assignedTo] || '—'}</Td>
                  <Td className="whitespace-nowrap text-slate-500">{fmtDate(l.createdAt)}</Td>
                </tr>
              ))}
            </Table>
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
              <span>{data.total} lead{data.total === 1 ? '' : 's'}</span>
              {data.total > data.size && (
                <div className="flex gap-2">
                  <Btn size="sm" disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Previous</Btn>
                  <span className="px-2 py-1">Page {data.page} of {Math.ceil(data.total / data.size)}</span>
                  <Btn size="sm" disabled={data.page * data.size >= data.total} onClick={() => setPage(data.page + 1)}>Next</Btn>
                </div>
              )}
            </div>
          </>
        )}
      </Card>
      <p className="mt-3 text-xs text-slate-500">Status colours: {LEAD_STATUSES.map(([k, l]) => <Pill key={k} tone={STATUS_TONE[k]}>{l}</Pill>).reduce((a, b) => [a, ' ', b])}</p>
    </>
  );
  function setPage(n) { const p = new URLSearchParams(params); p.set('page', String(n)); setParams(p, { replace: true }); }
}
