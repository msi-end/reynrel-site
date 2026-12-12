import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiError, fmtDate } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, Empty, ErrorBox, Loading, PageHeader, Pill, STATUS_TONE, Table, Td } from '../ui';
import { renewalState } from '../customers';

function Stat({ label, value, to, hint }) {
  const inner = (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

export default function Dashboard() {
  const { user, can } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(apiError(e).message)); }, []);
  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!d) return <Loading />;
  return (
    <>
      <PageHeader title={`Hello, ${user.name}`} text="What needs attention on the website today."
        actions={can('posts') && <Btn to="/admin/posts/new" icon="Plus">New article</Btn>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {can('leads') ? <>
          <Stat label="New leads" value={d.leads.new} to="/admin/leads?status=new" hint="Not contacted yet" />
          <Stat label="Leads in the last 30 days" value={d.leads.last30} to="/admin/leads" />
          <Stat label="Converted" value={d.leads.converted} hint={`of ${d.leads.total} total`} />
          <Stat label="Partner inquiries" value={d.leads.partners} to="/admin/partner-inquiries" />
        </> : <>
          <Stat label="Published products" value={d.products.published} to="/admin/products" />
          <Stat label="Active services" value={d.services.active} to="/admin/services" />
          <Stat label="Published articles" value={d.posts.published} to="/admin/posts" />
          <Stat label="Articles in draft or review" value={d.posts.drafts} to="/admin/posts" />
        </>}
      </div>
      {!d.analyticsConnected && can('*') && (
        <p className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          Visitor analytics are not connected. Add your Google Analytics 4 ID in <Link to="/admin/settings/seo" className="font-medium text-rv-blue">SEO settings</Link> — it loads only for visitors who accept analytics cookies.
        </p>
      )}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {can('leads') && (
          <Card title="Latest leads" actions={<Link to="/admin/leads" className="text-sm text-rv-blue">View all</Link>}>
            {d.recentLeads.length ? (
              <Table head={['Name', 'Type', 'Status', 'Received']}>
                {d.recentLeads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <Td><Link to={`/admin/leads/${l.id}`} className="font-medium text-slate-900 hover:text-rv-blue">{l.name}</Link>{l.company && <span className="block text-xs text-slate-500">{l.company}</span>}</Td>
                    <Td className="capitalize text-slate-600">{l.type || 'general'}</Td>
                    <Td><Pill tone={STATUS_TONE[l.status]}>{l.status}</Pill></Td>
                    <Td className="whitespace-nowrap text-slate-500">{fmtDate(l.createdAt)}</Td>
                  </tr>
                ))}
              </Table>
            ) : <Empty title="No leads yet" text="Enquiries from website forms and the popup appear here." />}
          </Card>
        )}
        <div className="space-y-6">
          {d.renewals && (
            <Card title="Renewals" actions={<Link to="/admin/customers?filter=due" className="text-sm text-rv-blue">All customers</Link>}>
              {!d.renewals.customers ? (
                <p className="px-5 py-4 text-sm text-slate-500">Add customers and their licence dates in <Link to="/admin/customers" className="font-medium text-rv-blue">Customers</Link> to see renewals due here.</p>
              ) : !d.renewals.upcoming.length ? (
                <p className="px-5 py-4 text-sm text-slate-500">No renewals due in the next 30 days.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {d.renewals.upcoming.map((r) => (
                    <li key={r.licenceId} className="flex items-center justify-between gap-3 px-5 py-2.5">
                      <Link to={`/admin/customers/${r.customerId}`} className="min-w-0">
                        <span className="block truncate font-medium text-slate-800 hover:text-rv-blue">{r.business || r.customer}</span>
                        <span className="block truncate text-xs text-slate-500">{r.productName}</span>
                      </Link>
                      <Pill tone={renewalState(r).tone}>{renewalState(r).label}</Pill>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
          {can('leads') && d.leads.bySource.length > 0 && (
            <Card title="Leads by source">
              <ul className="divide-y divide-slate-100 text-sm">
                {d.leads.bySource.map(([s, n]) => (
                  <li key={s} className="flex justify-between px-5 py-2"><span className="truncate text-slate-700">{s}</span><span className="font-medium">{n}</span></li>
                ))}
              </ul>
            </Card>
          )}
          {can('posts') && (
            <Card title="Recently edited articles" actions={<Link to="/admin/posts" className="text-sm text-rv-blue">All articles</Link>}>
              <ul className="divide-y divide-slate-100 text-sm">
                {d.posts.recent.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <Link to={`/admin/posts/${p.id}`} className="truncate text-slate-800 hover:text-rv-blue">{p.title}</Link>
                    <Pill tone={STATUS_TONE[p.status]}>{p.status}</Pill>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
