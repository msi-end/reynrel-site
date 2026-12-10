import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiError, fmtDay } from '../api';
import { COLLECTIONS } from '../collections';
import { Btn, Card, Empty, ErrorBox, Icon, Loading, PageHeader, Pill, STATUS_TONE, Table, Td, cx, inputCls, useToast } from '../ui';

const DEST = { cms: 'CMS page', react: 'Custom React', html: 'Custom HTML', external: 'External URL' };
function cellValue(key, x) {
  const v = x[key];
  if (key === 'destination') return DEST[v?.type || 'cms'];
  if (key === 'tier') return { primary: 'Primary', standard: 'Standard', other: 'Other products' }[v] || '—';
  if (typeof v === 'boolean') return v ? <Pill tone="green">Yes</Pill> : <Pill>No</Pill>;
  if (key === 'publishAt') return v ? fmtDay(v) : '—';
  if (v === undefined || v === '') return '—';
  return <span className="line-clamp-1 max-w-[320px]">{String(v)}</span>;
}

export default function CollectionList({ ckey }) {
  const c = COLLECTIONS[ckey];
  const nav = useNavigate();
  const { toast, confirm } = useToast();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [showLegacy, setShowLegacy] = useState(false);
  const [dirtyOrder, setDirtyOrder] = useState(false);

  const load = () => api.get(`/admin/${ckey}`).then((r) => { setItems(r.data); setDirtyOrder(false); }).catch((e) => setError(apiError(e).message));
  useEffect(() => { setItems(null); setQ(''); setStatus(''); load(); }, [ckey]); // eslint-disable-line react-hooks/exhaustive-deps

  const statuses = useMemo(() => [...new Set((items || []).map((x) => x.status).filter(Boolean))], [items]);
  const legacyCount = (items || []).filter((x) => x.legacy).length;
  const sorted = useMemo(() => (items || []).slice().sort((a, b) => (c.reorder ? (a.order ?? 999) - (b.order ?? 999) : new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))), [items, c.reorder]);
  const shown = sorted.filter((x) => (showLegacy || !x.legacy) && (!status || x.status === status) && (!q || JSON.stringify([x[c.titleKey], x.slug, x.to]).toLowerCase().includes(q.toLowerCase())));
  const canReorder = c.reorder && !q && !status;

  const moveItem = (id, d) => {
    const list = sorted.filter((x) => showLegacy || !x.legacy);
    const i = list.findIndex((x) => x.id === id);
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    setItems(list.map((x, k) => ({ ...x, order: k + 1 })).concat(showLegacy ? [] : items.filter((x) => x.legacy)));
    setDirtyOrder(true);
  };
  const saveOrder = async () => {
    try { await api.post(`/admin/${ckey}/reorder`, { ids: sorted.filter((x) => !x.legacy).map((x) => x.id) }); toast('Order saved'); load(); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const duplicate = async (x) => {
    try { const r = await api.post(`/admin/${ckey}/${x.id}/duplicate`); toast('Duplicated as a draft'); nav(`/admin/${ckey}/${r.data.id}`); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const remove = async (x) => {
    if (!(await confirm(`Delete “${x[c.titleKey]}”? This cannot be undone (a daily backup is kept).`))) return;
    try { await api.delete(`/admin/${ckey}/${x.id}`); toast('Deleted'); load(); } catch (e) { toast(apiError(e).message, 'error'); }
  };

  return (
    <>
      <PageHeader title={c.label} text={c.text} actions={<>
        {dirtyOrder && <Btn variant="primary" icon="Check" onClick={saveOrder}>Save order</Btn>}
        <Btn variant={dirtyOrder ? 'secondary' : 'primary'} icon="Plus" to={`/admin/${ckey}/new`}>New {c.single}</Btn>
      </>} />
      <ErrorBox>{error}</ErrorBox>
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <input className={cx(inputCls, 'max-w-xs')} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
          {statuses.length > 1 && (
            <select className={cx(inputCls, 'max-w-[180px]')} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          {legacyCount > 0 && (
            <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={showLegacy} onChange={(e) => setShowLegacy(e.target.checked)} className="rounded border-slate-300" />
              Show {legacyCount} archived from the old website
            </label>
          )}
        </div>
        {!items ? <Loading /> : !shown.length ? <Empty title={`No ${c.label.toLowerCase()} found`} action={<Btn icon="Plus" to={`/admin/${ckey}/new`}>New {c.single}</Btn>} /> : (
          <Table head={[...(canReorder ? [''] : []), c.titleKey === 'from' ? 'From' : 'Name', ...('status' in (items[0] || {}) ? ['Status'] : []), ...c.columns.map(([, l]) => l), 'Updated', '']}>
            {shown.map((x, i) => (
              <tr key={x.id} className={cx('hover:bg-slate-50', x.legacy && 'opacity-60')}>
                {canReorder && (
                  <Td className="w-16 whitespace-nowrap">
                    <button type="button" className="rounded p-0.5 text-slate-400 hover:bg-slate-200 disabled:opacity-30" onClick={() => moveItem(x.id, -1)} disabled={!i} aria-label="Move up"><Icon name="ChevronUp" size={15} /></button>
                    <button type="button" className="rounded p-0.5 text-slate-400 hover:bg-slate-200 disabled:opacity-30" onClick={() => moveItem(x.id, 1)} disabled={i === shown.length - 1} aria-label="Move down"><Icon name="ChevronDown" size={15} /></button>
                  </Td>
                )}
                <Td>
                  <Link to={`/admin/${ckey}/${x.id}`} className="font-medium text-slate-900 hover:text-rv-blue">{x[c.titleKey] || '(untitled)'}</Link>
                  {x.slug && <span className="block font-mono text-xs text-slate-400">{x.slug}</span>}
                  {x.legacy && <span className="block text-xs text-slate-400">Archived from the old website</span>}
                </Td>
                {'status' in (items[0] || {}) && <Td><Pill tone={STATUS_TONE[x.status]}>{x.status || '—'}</Pill></Td>}
                {c.columns.map(([k]) => <Td key={k} className="text-slate-600">{cellValue(k, x)}</Td>)}
                <Td className="whitespace-nowrap text-slate-500">{fmtDay(x.updatedAt || x.createdAt)}</Td>
                <Td className="whitespace-nowrap text-right">
                  {c.preview && <a href={c.preview(x)} target="_blank" rel="noreferrer" className="inline-flex rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="View on website" aria-label="View on website"><Icon name="ExternalLink" size={15} /></a>}
                  {ckey !== 'redirects' && <button type="button" className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" onClick={() => duplicate(x)} title="Duplicate" aria-label="Duplicate"><Icon name="Copy" size={15} /></button>}
                  <button type="button" className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => remove(x)} title="Delete" aria-label="Delete"><Icon name="Trash2" size={15} /></button>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {canReorder && <p className="mt-2 text-xs text-slate-500">Use the arrows to change the order on the website, then save.</p>}
    </>
  );
}
