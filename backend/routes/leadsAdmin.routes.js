// Lead management (mounted at /api/admin/leads). Sales users can view, update, add notes and
// export; deleting a lead needs an administrator.
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { requirePerm, requireAdmin } from '../middleware/auth.js';
import { LEAD_STATUSES, LEAD_TYPES } from '../../shared/cms-schema.js';
import { ValidationError } from '../lib/validate.js';
import { audit } from '../lib/audit.js';

const router = Router();
const STATUS = new Set(LEAD_STATUSES.map(([k]) => k));
const TYPES = new Set(LEAD_TYPES.map(([k]) => k));

function filtered(q) {
  const text = String(q.q || '').trim().toLowerCase();
  const from = q.from ? new Date(q.from).getTime() : 0;
  const to = q.to ? new Date(q.to).getTime() + 864e5 - 1 : Infinity;
  return db.data.leads.filter((l) => {
    const t = new Date(l.createdAt).getTime();
    if (t < from || t > to) return false;
    if (q.status && l.status !== q.status) return false;
    if (q.type && l.type !== q.type) return false;
    if (q.source && l.source !== q.source) return false;
    if (q.landing && !(l.landingPage || '').startsWith(q.landing) && !(l.page || '').startsWith(q.landing)) return false;
    if (q.assignedTo && l.assignedTo !== (q.assignedTo === 'me' ? q._me : q.assignedTo)) return false;
    if (text && ![l.name, l.email, l.phone, l.company, l.message, l.service, l.city].some((v) => String(v || '').toLowerCase().includes(text))) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

router.get('/', requirePerm('leads'), (req, res) => {
  const all = filtered({ ...req.query, _me: req.admin.id });
  const page = Math.max(1, Number(req.query.page) || 1);
  const size = Math.min(200, Math.max(10, Number(req.query.size) || 50));
  const facets = {
    sources: [...new Set(db.data.leads.map((l) => l.source).filter(Boolean))].sort(),
    pages: [...new Set(db.data.leads.map((l) => l.landingPage || l.page).filter(Boolean))].sort().slice(0, 200)
  };
  res.json({ total: all.length, page, size, items: all.slice((page - 1) * size, page * size), facets });
});

const CSV_COLS = [['id', 'Lead ID'], ['createdAt', 'Submitted'], ['type', 'Type'], ['status', 'Status'], ['name', 'Name'], ['company', 'Business'], ['email', 'Email'], ['phone', 'Phone'], ['country', 'Country'],
  ['service', 'Interest'], ['productId', 'Product ID'], ['message', 'Message'], ['source', 'Source'], ['landingPage', 'Landing page'], ['page', 'Form page'], ['referrer', 'Referrer'],
  ['utm.source', 'UTM source'], ['utm.medium', 'UTM medium'], ['utm.campaign', 'UTM campaign'], ['consent', 'Consent'], ['assignedName', 'Assigned to']];
// Cells starting with = + - @ are prefixed so spreadsheet apps do not run them as formulas.
const cell = (v) => {
  let s = v === undefined || v === null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
router.get('/export.csv', requirePerm('leads.export'), (req, res) => {
  const names = Object.fromEntries(db.data.admins.map((a) => [a.id, a.name || a.username]));
  const rows = filtered({ ...req.query, _me: req.admin.id }).map((l) => CSV_COLS.map(([k]) => {
    if (k === 'assignedName') return cell(names[l.assignedTo] || '');
    if (k === 'consent') return cell(l.consent ? `yes (${l.consentVersion || ''})` : 'no');
    return cell(k.includes('.') ? k.split('.').reduce((o, p) => o?.[p], l) : l[k]);
  }).join(','));
  audit(req, 'export', 'leads', '', `${rows.length} leads`);
  db.write();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send('﻿' + [CSV_COLS.map(([, h]) => h).join(','), ...rows].join('\r\n'));
});

router.get('/:id', requirePerm('leads'), (req, res) => {
  const lead = db.data.leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(lead);
});

router.put('/:id', requirePerm('leads'), async (req, res) => {
  const lead = db.data.leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const b = req.body || {};
  const changes = [];
  if (b.status !== undefined) {
    if (!STATUS.has(b.status)) throw new ValidationError({ status: 'Invalid status' });
    if (b.status !== lead.status) changes.push(`status ${lead.status} → ${b.status}`);
    lead.status = b.status;
  }
  if (b.type !== undefined) {
    if (!TYPES.has(b.type)) throw new ValidationError({ type: 'Invalid type' });
    lead.type = b.type;
  }
  if (b.assignedTo !== undefined) {
    if (b.assignedTo && !db.data.admins.some((a) => a.id === b.assignedTo)) throw new ValidationError({ assignedTo: 'Unknown team member' });
    if (b.assignedTo !== lead.assignedTo) changes.push('assigned');
    lead.assignedTo = b.assignedTo || '';
  }
  lead.updatedAt = new Date().toISOString();
  if (changes.length) (lead.history ||= []).push({ at: lead.updatedAt, by: req.admin.username, text: changes.join(', ') });
  audit(req, 'update', 'leads', lead.id, changes.join(', '));
  await db.write();
  res.json(lead);
});

router.post('/:id/notes', requirePerm('leads'), async (req, res) => {
  const lead = db.data.leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const text = String(req.body?.text || '').trim().slice(0, 2000);
  if (!text) throw new ValidationError({ text: 'Write a note first.' });
  (lead.notes ||= []).push({ id: nanoid(8), text, author: req.admin.username, at: new Date().toISOString() });
  lead.updatedAt = new Date().toISOString();
  await db.write();
  res.status(201).json(lead);
});

router.delete('/:id/notes/:noteId', requirePerm('leads'), async (req, res) => {
  const lead = db.data.leads.find((l) => l.id === req.params.id);
  const note = lead?.notes?.find((n) => n.id === req.params.noteId);
  if (!note) return res.status(404).json({ error: 'Not found' });
  if (note.author !== req.admin.username && req.admin.role !== 'admin') return res.status(403).json({ error: 'Only the author or an administrator can delete this note.' });
  lead.notes = lead.notes.filter((n) => n !== note);
  await db.write();
  res.json(lead);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const idx = db.data.leads.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const [l] = db.data.leads.splice(idx, 1);
  audit(req, 'delete', 'leads', l.id, l.name);
  await db.write();
  res.status(204).end();
});

export default router;
