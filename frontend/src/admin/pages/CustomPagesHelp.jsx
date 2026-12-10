import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Loading, Pill, Table, Td } from '../ui';

// Lists the custom product pages found in frontend/src/products and explains how to add one.
export default function CustomPagesHelp({ current }) {
  const [pages, setPages] = useState(null);
  useEffect(() => { api.get('/admin/custom-pages').then((r) => setPages(r.data)).catch(() => setPages([])); }, []);
  return (
    <div className="space-y-5 text-sm text-slate-700">
      <p>
        A product page can be built from the fields in this form (<b>CMS page</b>), or be a custom page written by a developer.
        Custom pages live in <code className="rounded bg-slate-100 px-1">frontend/src/products/&lt;folder&gt;</code> and are added to the
        website with the next build and deploy. To use one, set <b>Destination → Page type</b> to React or HTML and enter the folder name.
      </p>
      {!pages ? <Loading /> : pages.length ? (
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <Table head={['Folder', 'Type', 'Name', 'Built']}>
            {pages.map((p) => (
              <tr key={p.page}>
                <Td className="font-mono">{p.page}{p.page === current && <Pill tone="blue">in use</Pill>}</Td>
                <Td className="uppercase">{p.type}</Td>
                <Td>{p.name}</Td>
                <Td>{p.built ? <Pill tone="green">Yes</Pill> : <Pill tone="amber">Not yet — run npm run build</Pill>}</Td>
              </tr>
            ))}
          </Table>
        </div>
      ) : <p className="rounded-lg bg-slate-50 px-4 py-3 text-slate-600">No custom pages yet.</p>}
      <div className="rounded-lg bg-slate-900 px-4 py-3 font-mono text-[13px] text-slate-100">
        cd frontend<br />npm run create:product
      </div>
      <p className="text-slate-500">
        The generator asks for a folder name and React or HTML, creates the folder with a starter page, and prints the next steps.
        For security, the admin panel never uploads or runs code: custom pages always go through your normal code review and deployment.
      </p>
    </div>
  );
}
