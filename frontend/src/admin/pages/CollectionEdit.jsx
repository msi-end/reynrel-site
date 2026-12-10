import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, apiError, fmtDate } from '../api';
import { COLLECTIONS } from '../collections';
import { SchemaForm, clearRefCache } from '../FormBuilder';
import { Btn, ErrorBox, Icon, Loading, PageHeader, Pill, STATUS_TONE, useToast } from '../ui';
import CustomPagesHelp from './CustomPagesHelp';

export default function CollectionEdit({ ckey }) {
  const c = COLLECTIONS[ckey];
  const { id } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate();
  const { toast } = useToast();
  const [value, setValue] = useState(null);
  const [saved, setSaved] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const top = useRef(null);

  useEffect(() => {
    setErrors({}); setError('');
    if (isNew) { const b = c.blank(); setValue(b); setSaved(JSON.stringify(b)); return; }
    setValue(null);
    api.get(`/admin/${ckey}/${id}`).then((r) => { setValue(r.data); setSaved(JSON.stringify(r.data)); }).catch((e) => setError(apiError(e).message));
  }, [ckey, id]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = value && JSON.stringify(value) !== saved;
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const save = async (e) => {
    e?.preventDefault();
    setBusy(true); setErrors({}); setError('');
    try {
      const r = isNew ? await api.post(`/admin/${ckey}`, value) : await api.put(`/admin/${ckey}/${id}`, value);
      setValue(r.data); setSaved(JSON.stringify(r.data));
      clearRefCache(ckey);
      toast('Saved');
      if (isNew) nav(`/admin/${ckey}/${r.data.id}`, { replace: true });
    } catch (err) {
      const { message, fields } = apiError(err);
      setErrors(fields); setError(message);
      top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setBusy(false);
  };

  if (error && !value) return <ErrorBox>{error}</ErrorBox>;
  if (!value) return <Loading />;
  const title = value[c.titleKey] || `New ${c.single}`;
  const preview = !isNew && c.preview?.(value);
  const extraTabs = ckey === 'products' ? { 'Custom pages': <CustomPagesHelp current={value.destination?.page} /> } : {};

  return (
    <form onSubmit={save} noValidate>
      <div ref={top} className="scroll-mt-20" />
      <PageHeader back={{ to: `/admin/${ckey}`, label: c.label }} title={title}
        text={!isNew && <span className="flex flex-wrap items-center gap-2">{value.status && <Pill tone={STATUS_TONE[value.status]}>{value.status}</Pill>}Last saved {fmtDate(value.updatedAt)}{value.updatedBy ? ` by ${value.updatedBy}` : ''}{value.legacy && <Pill>Archived from the old website</Pill>}</span>}
        actions={<>
          {preview && <Btn onClick={() => window.open(preview, '_blank', 'noopener')} icon="ExternalLink">View</Btn>}
          <Btn type="submit" variant="primary" disabled={busy || (!dirty && !isNew)}>{busy ? 'Saving…' : dirty || isNew ? 'Save' : 'Saved'}</Btn>
        </>} />
      {error && <div className="mb-4"><ErrorBox>{error}</ErrorBox></div>}
      {ckey === 'posts' && !value.factChecked && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <Icon name="AlertTriangle" size={16} className="mt-0.5 shrink-0" />
          Before publishing: check every fact, figure and legal or tax statement against a primary source (e.g. the GST portal or CBIC), add those sources under References, and remove the “editorial draft” note.
        </p>
      )}
      <div className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <SchemaForm schema={c.schema} value={value} onChange={setValue} errors={errors} isNew={isNew} extraTabs={extraTabs} />
      </div>
      <div className="sticky bottom-0 -mx-4 mt-6 flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        {dirty && <span className="text-sm text-slate-500">Unsaved changes</span>}
        <Btn type="submit" variant="primary" disabled={busy || (!dirty && !isNew)}>{busy ? 'Saving…' : 'Save'}</Btn>
      </div>
    </form>
  );
}
