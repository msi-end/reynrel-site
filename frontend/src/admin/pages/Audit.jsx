import React, { useEffect, useState } from 'react';
import { api, apiError, fmtDate } from '../api';
import { Btn, Card, ErrorBox, Loading, PageHeader, Table, Td } from '../ui';

export default function Audit() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { setData(null); api.get('/admin/audit', { params: { page } }).then((r) => setData(r.data)).catch((e) => setError(apiError(e).message)); }, [page]);
  return (
    <>
      <PageHeader title="Activity log" text="Who changed what, and when. The most recent 5,000 actions are kept." />
      <ErrorBox>{error}</ErrorBox>
      <Card>
        {!data ? <Loading /> : (
          <>
            <Table head={['When', 'User', 'Action', 'Item', 'Details']}>
              {data.items.map((a) => (
                <tr key={a.id}>
                  <Td className="whitespace-nowrap text-slate-500">{fmtDate(a.at)}</Td>
                  <Td>{a.username || '—'}</Td>
                  <Td className="font-medium">{a.action}</Td>
                  <Td className="text-slate-600">{a.entity}</Td>
                  <Td className="text-slate-600"><span className="line-clamp-1 max-w-md">{a.summary}</span>{a.ip && <span className="block text-xs text-slate-400">{a.ip}</span>}</Td>
                </tr>
              ))}
            </Table>
            <div className="flex justify-end gap-2 border-t border-slate-100 p-3">
              <Btn size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Btn>
              <Btn size="sm" disabled={page * 50 >= data.total} onClick={() => setPage(page + 1)}>Older</Btn>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
