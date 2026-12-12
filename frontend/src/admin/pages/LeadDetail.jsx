import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LEAD_STATUSES, LEAD_TYPES } from '@shared/cms-schema.js';
import { api, apiError, fmtDate } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, ErrorBox, Field, Loading, PageHeader, Pill, STATUS_TONE, inputCls, useToast } from '../ui';

const Row = ({ label, children }) => (children ? <><dt className="text-slate-500">{label}</dt><dd className="break-words text-slate-900">{children}</dd></> : null);
const wa = (phone, country) => { let d = String(phone || '').replace(/\D/g, ''); if (country === 'IN' && d.length === 10) d = `91${d}`; return d ? `https://wa.me/${d}` : ''; };

export default function LeadDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, can } = useAuth();
  const { toast, confirm } = useToast();
  const [lead, setLead] = useState(null);
  const [team, setTeam] = useState([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.get(`/admin/leads/${id}`).then((r) => setLead(r.data)).catch((e) => setError(apiError(e).message));
    api.get('/admin/team').then((r) => setTeam(r.data)).catch(() => {});
  }, [id]);
  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!lead) return <Loading />;

  const update = async (patch) => {
    try { const r = await api.put(`/admin/leads/${id}`, patch); setLead(r.data); toast('Updated'); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    try { const r = await api.post(`/admin/leads/${id}/notes`, { text: note }); setLead(r.data); setNote(''); } catch (err) { toast(apiError(err).message, 'error'); }
  };
  const delNote = async (n) => {
    if (!(await confirm('Delete this note?'))) return;
    try { const r = await api.delete(`/admin/leads/${id}/notes/${n.id}`); setLead(r.data); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const remove = async () => {
    if (!(await confirm(`Permanently delete the lead from ${lead.name}? Do this only for spam or when the person asks for their data to be deleted.`))) return;
    try { await api.delete(`/admin/leads/${id}`); toast('Lead deleted'); nav('/admin/leads'); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const timeline = [
    ...(lead.notes || []).map((n) => ({ ...n, kind: 'note' })),
    ...(lead.history || []).map((h, i) => ({ id: `h${i}`, at: h.at, author: h.by, text: h.text, kind: 'history' }))
  ].sort((a, b) => new Date(b.at) - new Date(a.at));
  const whatsapp = wa(lead.phone, lead.country);
  const toCustomer = async () => {
    try { const r = await api.post(`/admin/customers/from-lead/${id}`); toast('Customer record ready'); nav(`/admin/customers/${r.data.id}`); } catch (e) { toast(apiError(e).message, 'error'); }
  };

  return (
    <>
      <PageHeader back={{ to: lead.type === 'partner' ? '/admin/partner-inquiries' : '/admin/leads', label: lead.type === 'partner' ? 'Partner inquiries' : 'Leads' }}
        title={lead.name} text={<span className="flex items-center gap-2"><Pill tone={STATUS_TONE[lead.status]}>{lead.status}</Pill>Received {fmtDate(lead.createdAt)}</span>}
        actions={<>
          {lead.phone && <Btn onClick={() => { window.location.href = `tel:${lead.phone}`; }}>Call</Btn>}
          {whatsapp && <Btn onClick={() => window.open(whatsapp, '_blank', 'noopener')}>WhatsApp</Btn>}
          {lead.email && <Btn onClick={() => { window.location.href = `mailto:${lead.email}`; }}>Email</Btn>}
          {can('customers') && lead.type !== 'partner' && <Btn icon="UserPlus" variant={lead.status === 'converted' ? 'primary' : 'secondary'} onClick={toCustomer} title="Add this person to Customers to track licences and renewals">Create customer</Btn>}
          {can('*') && <Btn variant="danger-ghost" icon="Trash2" onClick={remove}>Delete</Btn>}
        </>} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card title="Enquiry">
            <dl className="grid grid-cols-[130px_1fr] gap-x-4 gap-y-2 p-5 text-sm">
              <Row label="Business">{lead.company}</Row>
              <Row label="Phone">{lead.phone}{lead.country && lead.country !== 'IN' ? ` (${lead.country})` : ''}</Row>
              <Row label="Email">{lead.email}</Row>
              <Row label="Country">{lead.country}</Row>
              <Row label="City">{lead.city}</Row>
              <Row label="Interested in">{lead.service}</Row>
              <Row label="Business type">{lead.businessType}</Row>
            </dl>
            {lead.message && <p className="whitespace-pre-line border-t border-slate-100 p-5 text-sm text-slate-800">{lead.message}</p>}
          </Card>
          <Card title="Notes & activity">
            <form onSubmit={addNote} className="space-y-2 border-b border-slate-100 p-5">
              <label htmlFor="note" className="sr-only">Add a note</label>
              <textarea id="note" className={inputCls} rows={3} placeholder="Call summary, next step, requirement details…" value={note} onChange={(e) => setNote(e.target.value)} />
              <Btn type="submit" variant="primary" size="sm" disabled={!note.trim()}>Add note</Btn>
            </form>
            {timeline.length ? (
              <ul className="divide-y divide-slate-100">
                {timeline.map((t) => (
                  <li key={t.id} className="px-5 py-3 text-sm">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{t.author} · {fmtDate(t.at)}</span>
                      {t.kind === 'note' && (t.author === user.username || can('*')) && <button type="button" className="text-red-600 hover:underline" onClick={() => delNote(t)}>Delete</button>}
                    </div>
                    <p className={t.kind === 'note' ? 'mt-1 whitespace-pre-line text-slate-800' : 'mt-1 italic text-slate-500'}>{t.text}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="p-5 text-sm text-slate-500">No notes yet.</p>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Pipeline">
            <div className="space-y-4 p-5">
              <Field label="Status" htmlFor="ls">
                <select id="ls" className={inputCls} value={lead.status} onChange={(e) => update({ status: e.target.value })}>
                  {LEAD_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </Field>
              <Field label="Type" htmlFor="lt">
                <select id="lt" className={inputCls} value={lead.type || 'general'} onChange={(e) => update({ type: e.target.value })}>
                  {LEAD_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </Field>
              <Field label="Assigned to" htmlFor="la">
                <select id="la" className={inputCls} value={lead.assignedTo || ''} onChange={(e) => update({ assignedTo: e.target.value })}>
                  <option value="">Unassigned</option>
                  {team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
            </div>
          </Card>
          <Card title="Source & consent">
            <dl className="grid grid-cols-[110px_1fr] gap-x-4 gap-y-2 p-5 text-sm">
              <Row label="Form">{lead.source}</Row>
              <Row label="Form page">{lead.page}</Row>
              <Row label="Landing page">{lead.landingPage}</Row>
              <Row label="Referrer">{lead.referrer}</Row>
              {Object.entries(lead.utm || {}).map(([k, v]) => <Row key={k} label={`UTM ${k}`}>{v}</Row>)}
              <Row label="Consent">{lead.consent ? `Yes${lead.consentVersion ? `, text version ${lead.consentVersion}` : ''}${lead.consentAt ? ` · ${fmtDate(lead.consentAt)}` : ''}` : 'Not recorded (older lead)'}</Row>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
