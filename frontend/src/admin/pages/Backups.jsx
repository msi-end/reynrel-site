import React, { useEffect, useState } from 'react';
import { api, apiError, fmtDate } from '../api';
import { Btn, Card, Empty, ErrorBox, Loading, PageHeader, Table, Td, useToast } from '../ui';

export default function Backups() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const { toast } = useToast();
  const load = () => api.get('/admin/backups').then((r) => setList(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { load(); }, []);
  const create = async () => { try { await api.post('/admin/backups'); toast('Backup created'); load(); } catch (e) { toast(apiError(e).message, 'error'); } };
  const download = async (name) => {
    try {
      const r = await api.get(`/admin/backups/${name}`, { responseType: 'blob' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(r.data); a.download = name; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast(apiError(e).message, 'error'); }
  };
  return (
    <>
      <PageHeader title="Backups" text="The database is backed up daily, before upgrades and on demand. The latest 30 are kept on the server — download one regularly and store it somewhere else. Backups contain lead data: keep them private."
        actions={<Btn variant="primary" onClick={create}>Back up now</Btn>} />
      <ErrorBox>{error}</ErrorBox>
      <Card>
        {!list ? <Loading /> : !list.length ? <Empty title="No backups yet" /> : (
          <Table head={['File', 'Created', 'Size', '']}>
            {list.map((b) => (
              <tr key={b.name}>
                <Td className="font-mono text-xs">{b.name}</Td>
                <Td className="text-slate-600">{fmtDate(b.createdAt)}</Td>
                <Td className="text-slate-600">{Math.round(b.size / 1024)} KB</Td>
                <Td className="text-right"><Btn size="sm" icon="Download" onClick={() => download(b.name)}>Download</Btn></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
