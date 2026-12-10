import React, { useEffect, useRef, useState } from 'react';
import { api, apiError, fmtDay } from './api';
import { Btn, Empty, ErrorBox, Icon, Loading, Modal, cx, inputCls, useToast } from './ui';

const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/** Media library grid. With onPick it works as a picker; otherwise it manages files. */
export function MediaLibrary({ onPick }) {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(null);
  const input = useRef(null);
  const { toast, confirm } = useToast();
  const load = () => api.get('/admin/media').then((r) => setItems(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { load(); }, []);

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true); setError('');
    const fd = new FormData();
    [...files].slice(0, 10).forEach((f) => fd.append('files', f));
    try {
      const r = await api.post('/admin/media', fd);
      setItems((x) => [...r.data.reverse(), ...(x || [])]);
      toast(`${r.data.length} file(s) uploaded`);
    } catch (e) { setError(apiError(e).message); }
    setBusy(false);
    if (input.current) input.current.value = '';
  };
  const saveAlt = async (m, alt) => {
    const r = await api.put(`/admin/media/${m.id}`, { alt });
    setItems((x) => x.map((i) => (i.id === m.id ? r.data : i)));
    setSel(r.data);
    toast('Alt text saved');
  };
  const remove = async (m) => {
    if (!(await confirm(`Delete ${m.originalName}? Pages that use this file will show a broken image.`))) return;
    await api.delete(`/admin/media/${m.id}`);
    setItems((x) => x.filter((i) => i.id !== m.id));
    setSel(null);
  };
  const shown = (items || []).filter((m) => !q || `${m.originalName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input className={cx(inputCls, 'max-w-xs')} placeholder="Search files" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search files" />
        <input ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf" className="hidden" onChange={(e) => upload(e.target.files)} />
        <Btn variant="primary" icon="Upload" onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</Btn>
        <p className="text-xs text-slate-500">PNG, JPG, WebP, GIF, AVIF or PDF, up to 5 MB each. SVG is not accepted for security.</p>
      </div>
      <ErrorBox>{error}</ErrorBox>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}
        className="mt-3 grid min-h-[160px] gap-3 [grid-template-columns:repeat(auto-fill,minmax(130px,1fr))]">
        {!items ? <div className="col-span-full"><Loading /></div> : !shown.length ? <div className="col-span-full"><Empty title="No files yet" text="Upload or drag files here." /></div> : shown.map((m) => (
          <button key={m.id} type="button" onClick={() => (onPick ? onPick(m) : setSel(m))}
            className={cx('group overflow-hidden rounded-lg border bg-white text-left hover:border-rv-blue', sel?.id === m.id ? 'border-rv-blue ring-2 ring-rv-blue/20' : 'border-slate-200')}>
            <div className="flex aspect-square items-center justify-center bg-slate-50">
              {m.mime === 'application/pdf' ? <Icon name="FileText" size={32} className="text-slate-400" /> : <img src={m.url} alt={m.alt || ''} loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <p className="truncate px-2 py-1.5 text-xs text-slate-600">{m.originalName}</p>
          </button>
        ))}
      </div>
      {!onPick && sel && <MediaDetail m={sel} onClose={() => setSel(null)} onSave={saveAlt} onDelete={remove} />}
    </div>
  );
}

function MediaDetail({ m, onClose, onSave, onDelete }) {
  const [alt, setAlt] = useState(m.alt || '');
  useEffect(() => setAlt(m.alt || ''), [m]);
  const { toast } = useToast();
  return (
    <Modal open onClose={onClose} title={m.originalName}
      footer={<><Btn variant="danger-ghost" icon="Trash2" onClick={() => onDelete(m)}>Delete</Btn><Btn variant="primary" onClick={() => onSave(m, alt)}>Save</Btn></>}>
      {m.mime !== 'application/pdf' && <img src={m.url} alt={m.alt || ''} className="mb-4 max-h-72 w-full rounded-lg bg-slate-50 object-contain" />}
      <dl className="mb-4 grid grid-cols-[110px_1fr] gap-y-1 text-sm">
        <dt className="text-slate-500">URL</dt><dd className="flex items-center gap-2 break-all font-mono text-xs">{m.url}<Btn size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(m.url); toast('URL copied'); }}><Icon name="Copy" size={13} /></Btn></dd>
        <dt className="text-slate-500">Size</dt><dd>{kb(m.size)}{m.width ? ` · ${m.width}×${m.height}` : ''}</dd>
        <dt className="text-slate-500">Uploaded</dt><dd>{fmtDay(m.createdAt)} by {m.uploadedBy}</dd>
      </dl>
      <label htmlFor="media-alt" className="mb-1 block text-sm font-medium">Alt text</label>
      <input id="media-alt" className={inputCls} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image for screen readers and search engines" />
    </Modal>
  );
}

export default function MediaPicker({ open, onClose, onPick }) {
  return <Modal open={open} onClose={onClose} title="Choose from the media library" wide><MediaLibrary onPick={onPick} /></Modal>;
}
