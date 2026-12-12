// Customers and their product licences (Admin → Customers), mounted at /api/admin/customers.
// Stored in db.data.clients / db.data.subscriptions. Used to track renewal dates and send
// WhatsApp reminders; customers do not sign in anywhere.
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { requirePerm } from '../middleware/auth.js';
import { audit } from '../lib/audit.js';

const router = Router();
router.use(requirePerm('customers'));

const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max) => String(v ?? '').trim().slice(0, max);

function addMonths(date, months) {
  const d = new Date(`${date}T00:00:00Z`);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  if (d.getUTCDate() < day) d.setUTCDate(0); // 31 Jan + 1 month → 28/29 Feb
  return d.toISOString().slice(0, 10);
}

/** Days from today until the date (negative when it has passed). */
const daysUntil = (date) => Math.round((new Date(`${date}T00:00:00Z`) - new Date(`${today()}T00:00:00Z`)) / 86400000);

function licenceOut(l) {
  return { ...l, daysLeft: l.endDate ? daysUntil(l.endDate) : null };
}

function customerOut(c) {
  const licences = db.data.subscriptions.filter((s) => s.clientId === c.id).map(licenceOut)
    .sort((a, b) => String(a.endDate).localeCompare(String(b.endDate)));
  const next = licences.find((l) => l.endDate) || null;
  return {
    id: c.id, name: c.name, business: c.business || '', mobile: c.mobile || '', email: c.email || '', city: c.city || '',
    notes: c.notes || '', leadId: c.leadId || '', createdAt: c.createdAt, updatedAt: c.updatedAt || c.createdAt,
    licences, nextRenewal: next ? { id: next.id, productName: next.productName, endDate: next.endDate, daysLeft: next.daysLeft } : null
  };
}

function customerInput(body) {
  const data = {
    name: str(body.name, 120), business: str(body.business, 160), mobile: str(body.mobile, 30),
    email: str(body.email, 160).toLowerCase(), city: str(body.city, 80), notes: str(body.notes, 4000)
  };
  const errors = {};
  if (!data.name) errors.name = 'Enter the customer’s name.';
  if (data.mobile && data.mobile.replace(/\D/g, '').length < 10) errors.mobile = 'Enter a phone number with at least 10 digits.';
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  return { data, errors };
}

function licenceInput(body) {
  const product = db.data.products.find((p) => p.id === body.productId);
  const data = {
    productId: product ? product.id : '',
    productName: str(body.productName || product?.name, 120),
    amount: Math.max(0, Math.round(Number(body.amount) || 0)),
    startDate: str(body.startDate, 10), endDate: str(body.endDate, 10), notes: str(body.notes, 500)
  };
  const errors = {};
  if (!data.productName) errors.productId = 'Choose a product or type what was sold.';
  if (!DATE.test(data.startDate)) errors.startDate = 'Choose the start date.';
  if (!DATE.test(data.endDate)) errors.endDate = 'Choose the renewal date.';
  else if (DATE.test(data.startDate) && data.endDate < data.startDate) errors.endDate = 'The renewal date must be after the start date.';
  return { data, errors };
}

const fail = (res, errors) => res.status(400).json({ error: 'Please fix the highlighted fields.', errors });
const find = (id) => db.data.clients.find((c) => c.id === id);

router.get('/', (req, res) => {
  const list = db.data.clients.map(customerOut).sort((a, b) => {
    const x = a.nextRenewal?.endDate || '9999'; const y = b.nextRenewal?.endDate || '9999';
    return x.localeCompare(y) || a.name.localeCompare(b.name);
  });
  res.json(list);
});

/** Product names for the licence form (sales users cannot open Admin → Products). */
router.get('/products', (req, res) => {
  res.json(db.data.products.filter((p) => p.status !== 'archived').sort((a, b) => (a.order ?? 99) - (b.order ?? 99)).map((p) => ({ id: p.id, name: p.name })));
});

router.get('/:id', (req, res) => {
  const c = find(req.params.id);
  if (!c) return res.status(404).json({ error: 'Customer not found' });
  res.json(customerOut(c));
});

router.post('/', async (req, res) => {
  const { data, errors } = customerInput(req.body || {});
  if (Object.keys(errors).length) return fail(res, errors);
  const c = { id: nanoid(), ...data, createdAt: now(), updatedAt: now() };
  db.data.clients.push(c);
  audit(req, 'create', 'customers', c.id, c.name);
  await db.write();
  res.status(201).json(customerOut(c));
});

/** Create a customer from a lead (or return the one already created from it). */
router.post('/from-lead/:leadId', async (req, res) => {
  const lead = db.data.leads.find((l) => l.id === req.params.leadId);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const existing = db.data.clients.find((c) => c.leadId === lead.id);
  if (existing) return res.json(customerOut(existing));
  const c = {
    id: nanoid(), name: str(lead.name, 120) || 'Customer', business: str(lead.company, 160), mobile: str(lead.phone, 30),
    email: str(lead.email, 160).toLowerCase(), city: '', notes: lead.message ? `From enquiry: ${str(lead.message, 1000)}` : '',
    leadId: lead.id, createdAt: now(), updatedAt: now()
  };
  db.data.clients.push(c);
  audit(req, 'create', 'customers', c.id, `${c.name} (from lead)`);
  await db.write();
  res.status(201).json(customerOut(c));
});

router.put('/:id', async (req, res) => {
  const c = find(req.params.id);
  if (!c) return res.status(404).json({ error: 'Customer not found' });
  const { data, errors } = customerInput(req.body || {});
  if (Object.keys(errors).length) return fail(res, errors);
  Object.assign(c, data, { updatedAt: now() });
  audit(req, 'update', 'customers', c.id, c.name);
  await db.write();
  res.json(customerOut(c));
});

router.delete('/:id', async (req, res) => {
  const c = find(req.params.id);
  if (!c) return res.status(404).json({ error: 'Customer not found' });
  db.data.clients = db.data.clients.filter((x) => x.id !== c.id);
  db.data.subscriptions = db.data.subscriptions.filter((s) => s.clientId !== c.id);
  audit(req, 'delete', 'customers', c.id, c.name);
  await db.write();
  res.status(204).end();
});

// ---------- Licences ----------
const findLicence = (req) => db.data.subscriptions.find((s) => s.id === req.params.lid && s.clientId === req.params.id);

router.post('/:id/licences', async (req, res) => {
  const c = find(req.params.id);
  if (!c) return res.status(404).json({ error: 'Customer not found' });
  const { data, errors } = licenceInput(req.body || {});
  if (Object.keys(errors).length) return fail(res, errors);
  const l = { id: nanoid(), clientId: c.id, ...data, createdAt: now(), updatedAt: now() };
  db.data.subscriptions.push(l);
  c.updatedAt = now();
  audit(req, 'create', 'licences', l.id, `${c.name}: ${l.productName} until ${l.endDate}`);
  await db.write();
  res.status(201).json(customerOut(c));
});

router.put('/:id/licences/:lid', async (req, res) => {
  const c = find(req.params.id);
  const l = findLicence(req);
  if (!c || !l) return res.status(404).json({ error: 'Licence not found' });
  const { data, errors } = licenceInput(req.body || {});
  if (Object.keys(errors).length) return fail(res, errors);
  Object.assign(l, data, { updatedAt: now() });
  c.updatedAt = now();
  audit(req, 'update', 'licences', l.id, `${c.name}: ${l.productName} until ${l.endDate}`);
  await db.write();
  res.json(customerOut(c));
});

/** Record a renewal: moves the renewal date forward (default 12 months) from the current one. */
router.post('/:id/licences/:lid/renew', async (req, res) => {
  const c = find(req.params.id);
  const l = findLicence(req);
  if (!c || !l) return res.status(404).json({ error: 'Licence not found' });
  const months = Math.min(60, Math.max(1, Math.round(Number(req.body?.months) || 12)));
  const from = DATE.test(l.endDate || '') ? l.endDate : today();
  const previous = l.endDate;
  l.endDate = addMonths(from, months);
  if (req.body?.amount !== undefined) l.amount = Math.max(0, Math.round(Number(req.body.amount) || 0));
  (l.renewals ||= []).push({ at: now(), from: previous, to: l.endDate, months, amount: l.amount });
  l.updatedAt = now();
  c.updatedAt = now();
  audit(req, 'renew', 'licences', l.id, `${c.name}: ${l.productName} ${previous} → ${l.endDate}`);
  await db.write();
  res.json(customerOut(c));
});

router.delete('/:id/licences/:lid', async (req, res) => {
  const c = find(req.params.id);
  const l = findLicence(req);
  if (!c || !l) return res.status(404).json({ error: 'Licence not found' });
  db.data.subscriptions = db.data.subscriptions.filter((s) => s.id !== l.id);
  audit(req, 'delete', 'licences', l.id, `${c.name}: ${l.productName}`);
  await db.write();
  res.json(customerOut(c));
});

/** Renewal summary for the dashboard. */
export function renewalSummary() {
  const rows = db.data.subscriptions.filter((s) => DATE.test(s.endDate || '')).map((s) => {
    const c = db.data.clients.find((x) => x.id === s.clientId);
    return c ? { customerId: c.id, customer: c.name, business: c.business || '', mobile: c.mobile || '', licenceId: s.id, productName: s.productName, endDate: s.endDate, daysLeft: daysUntil(s.endDate) } : null;
  }).filter(Boolean).sort((a, b) => a.endDate.localeCompare(b.endDate));
  return {
    customers: db.data.clients.length,
    expired: rows.filter((r) => r.daysLeft < 0).length,
    due30: rows.filter((r) => r.daysLeft >= 0 && r.daysLeft <= 30).length,
    upcoming: rows.filter((r) => r.daysLeft <= 30).slice(0, 6)
  };
}

export default router;
