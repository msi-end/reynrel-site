import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiError, fmtDate } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, Empty, ErrorBox, Loading, PageHeader, Pill, STATUS_TONE, Table, Td } from '../ui';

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

function MiniLink({ label, value, to }) {
  const inner = <><p className="text-xs text-slate-500">{label}</p><p className="mt-0.5 text-lg font-semibold text-slate-900">{value}</p></>;
  return to ? <Link to={to} className="rounded-lg bg-slate-50 px-3 py-2.5 hover:bg-slate-100">{inner}</Link> : <div className="rounded-lg bg-slate-50 px-3 py-2.5">{inner}</div>;
}

export default function Dashboard() {
  const { user, can } = useAuth();
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [ps, setPs] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(apiError(e).message)); }, []);
  useEffect(() => { if (can('partners')) api.get('/admin/partners/summary').then((r) => setPs(r.data)).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
          <Stat label="Partner applications" value={ps ? ps.applications : '…'} to="/admin/partners?status=applied" hint="Waiting for a call" />
        </> : <>
          <Stat label="Published products" value={d.products.published} to="/admin/products" />
          <Stat label="Active services" value={d.services.active} to="/admin/services" />
          <Stat label="Published articles" value={d.posts.published} to="/admin/posts" />
          <Stat label="Articles in draft or review" value={d.posts.drafts} to="/admin/posts" />
        </>}
      </div>
      {ps && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Partner program</h2>
            <div className="flex gap-3 text-sm"><Link to="/admin/partners" className="text-rv-blue">Partners</Link>{can('*') && <Link to="/admin/partner-program" className="text-rv-blue">Commission & rules</Link>}</div>
          </div>
          {!ps.reviewed && can('*') && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Commission amounts are still the starting numbers. <Link to="/admin/partner-program" className="font-semibold underline">Check and save them</Link> before running partner ads.</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <MiniLink label="New applications" value={ps.verifications ? `${ps.applications} · ${ps.verifications} to check` : ps.applications} to={ps.verifications && !ps.applications ? '/admin/partners?status=verifying' : '/admin/partners?status=applied'} />
            <MiniLink label="Active partners" value={ps.active} to="/admin/partners?status=active" />
            <MiniLink label="New referrals" value={ps.newReferrals} to="/admin/partner-sales" />
            <MiniLink label="Payouts waiting" value={ps.payoutRequests ? `${ps.payoutRequests} · ₹${ps.payoutRequestedAmount.toLocaleString('en-IN')}` : 0} to={can('*') ? '/admin/partner-payouts' : undefined} />
            <MiniLink label="Commission earned / paid" value={`₹${ps.commissionEarned.toLocaleString('en-IN')} / ₹${ps.paidOut.toLocaleString('en-IN')}`} />
          </div>
        </div>
      )}
      {!d.analyticsConnected && can('*') && (
        <p className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          Visitor analytics are not connected. Add your Google Analytics 4 ID in <Link to="/admin/settings/seo" className="font-medium text-rv-blue">SEO settings</Link> — it loads only for visitors who accept analytics cookies.
        </p>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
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
