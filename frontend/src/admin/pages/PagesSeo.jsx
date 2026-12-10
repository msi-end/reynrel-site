import React, { useEffect, useState } from 'react';
import { PAGE_SEO_SCHEMA } from '@shared/cms-schema.js';
import { api, apiError } from '../api';
import { Fields } from '../FormBuilder';
import { Btn, Card, ErrorBox, Icon, Loading, Modal, PageHeader, Pill, Table, Td, useToast } from '../ui';

// SEO overrides for the fixed website pages (home, about, contact…). Products, services and
// articles have their own SEO tab in their editors.
export default function PagesSeo() {
  const [pages, setPages] = useState(null);
  const [edit, setEdit] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const { toast } = useToast();
  const load = () => api.get('/admin/pages').then((r) => setPages(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { load(); }, []);
  const save = async () => {
    try {
      const { key, path, label, ...data } = edit;
      await api.put(`/admin/pages/${key}`, data);
      toast('Saved'); setEdit(null); load();
    } catch (e) { const x = apiError(e); setErrors(x.fields); }
  };
  return (
    <>
      <PageHeader title="Pages" text="Search titles and descriptions for the fixed pages of the website. Leave a field empty to use the built-in default." />
      <ErrorBox>{error}</ErrorBox>
      <Card>
        {!pages ? <Loading /> : (
          <Table head={['Page', 'SEO title', 'Description', '']}>
            {pages.map((p) => (
              <tr key={p.key} className="hover:bg-slate-50">
                <Td><span className="font-medium">{p.label}</span><span className="block font-mono text-xs text-slate-400">{p.path}</span></Td>
                <Td className="text-slate-600">{p.title || <span className="text-slate-400">Default</span>}{p.noindex && <> <Pill tone="amber">noindex</Pill></>}</Td>
                <Td className="text-slate-600"><span className="line-clamp-2 max-w-md">{p.description || <span className="text-slate-400">Default</span>}</span></Td>
                <Td className="whitespace-nowrap text-right">
                  <a href={p.path} target="_blank" rel="noreferrer" className="inline-flex rounded p-1.5 text-slate-400 hover:bg-slate-100" aria-label="View"><Icon name="ExternalLink" size={15} /></a>
                  <Btn size="sm" variant="ghost" icon="Pencil" onClick={() => { setErrors({}); setEdit({ ...p }); }}>Edit</Btn>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? `SEO — ${edit.label}` : ''} footer={<><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" onClick={save}>Save</Btn></>}>
        {edit && <Fields fields={PAGE_SEO_SCHEMA.fields} value={edit} onChange={setEdit} errors={errors} />}
      </Modal>
    </>
  );
}
