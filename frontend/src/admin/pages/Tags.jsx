import React, { useEffect, useState } from 'react';
import { api, apiError } from '../api';
import { Btn, Card, Empty, Loading, PageHeader, Table, Td, inputCls, useToast } from '../ui';

export default function Tags() {
  const [tags, setTags] = useState(null);
  const [edit, setEdit] = useState(null);
  const { toast, confirm } = useToast();
  const load = () => api.get('/admin/tags').then((r) => setTags(r.data));
  useEffect(() => { load(); }, []);
  const rename = async (from, to) => {
    try { await api.put('/admin/tags', { from, to }); toast(to ? 'Tag renamed' : 'Tag removed'); setEdit(null); load(); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  return (
    <>
      <PageHeader title="Tags" text="Tags are added on each article. Rename a tag here to change it everywhere — renaming to an existing tag merges them." />
      <Card>
        {!tags ? <Loading /> : !tags.length ? <Empty title="No tags yet" /> : (
          <Table head={['Tag', 'Articles', '']}>
            {tags.map((t) => (
              <tr key={t.name}>
                <Td>{edit?.from === t.name ? (
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); rename(t.name, edit.to.trim()); }}>
                    <input className={inputCls} value={edit.to} onChange={(e) => setEdit({ ...edit, to: e.target.value })} aria-label="New tag name" autoFocus />
                    <Btn type="submit" variant="primary" size="sm">Save</Btn><Btn size="sm" onClick={() => setEdit(null)}>Cancel</Btn>
                  </form>
                ) : <span className="font-medium">{t.name}</span>}</Td>
                <Td>{t.count}</Td>
                <Td className="text-right">
                  <Btn size="sm" variant="ghost" icon="Pencil" onClick={() => setEdit({ from: t.name, to: t.name })}>Rename</Btn>
                  <Btn size="sm" variant="danger-ghost" onClick={async () => { if (await confirm(`Remove the tag “${t.name}” from ${t.count} article(s)?`, { label: 'Remove' })) rename(t.name, ''); }}>Remove</Btn>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
