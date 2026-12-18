// Public lead capture: POST /api/leads. Used by the global popup, contact, consultation,
// product demo, service and partner forms.
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { rateLimiter } from '../lib/rateLimit.js';
import { LEAD_TYPES } from '../../shared/cms-schema.js';

const router = Router();
const tooMany = rateLimiter({ windowMs: 10 * 60 * 1000, max: 8 });
const WINDOW_MS = 10 * 60 * 1000;
const TYPES = new Set(LEAD_TYPES.map(([k]) => k));

const clean = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const text = (v, max) => (typeof v === 'string' ? v.trim().replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').slice(0, max) : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const path = (v) => { const s = clean(v, 300); return /^\/[^\s]*$/.test(s) ? s : ''; };

router.post('/', async (req, res) => {
  const b = req.body || {};
  // Honeypot: real visitors never see this field. Pretend success.
  if (b.website) return res.status(201).json({ ok: true });
  // Submissions faster than 2 seconds after the form appeared are bots.
  if (typeof b.elapsedMs === 'number' && b.elapsedMs < 2000) return res.status(201).json({ ok: true });
  if (tooMany(req.ip)) return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });

  const errors = {};
  const country = (clean(b.country, 2) || 'IN').toUpperCase();
  const name = clean(b.name, 100);
  let phone = String(b.phone || '').replace(/[^\d]/g, '');
  if (country === 'IN') {
    if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
    else if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);
    if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a valid 10-digit mobile number.';
  } else if (phone.length < 6 || phone.length > 15) errors.phone = 'Enter a valid phone number with area code.';
  const email = clean(b.email, 150).toLowerCase();
  if (name.length < 2) errors.name = 'Please enter your name.';
  if (email && !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
  if (b.requireEmail && !email) errors.email = 'Please enter your email.';
  if (b.consent !== true) errors.consent = 'Please confirm that we may contact you.';
  if (Object.keys(errors).length) return res.status(400).json({ error: Object.values(errors)[0], errors, field: Object.keys(errors)[0] });

  const source = clean(b.source, 80) || 'unknown';
  const type = TYPES.has(b.type) ? b.type : 'general';
  const productId = clean(b.productId, 40);
  const product = productId ? db.data.products.find((p) => p.id === productId) : null;
  const utm = b.utm && typeof b.utm === 'object'
    ? Object.fromEntries(['source', 'medium', 'campaign', 'term', 'content'].map((k) => [k, clean(b.utm[k], 100)]).filter(([, v]) => v))
    : {};
  const fields = {
    name, email, phone, country, type, source,
    company: clean(b.company, 150),
    service: clean(b.service, 150) || product?.name || '',
    productId: product?.id || '',
    message: text(b.message, 2000),
    businessType: clean(b.businessType, 80),
    city: clean(b.city, 80),
    page: path(b.page),
    landingPage: path(b.landingPage),
    referrer: clean(b.referrer, 300),
    utm,
    consent: true,
    consentVersion: clean(b.consentVersion, 20),
    consentAt: new Date().toISOString()
  };

  // Double submit within 10 minutes: update the existing lead instead of adding another.
  const recent = db.data.leads.find((l) => l.phone === phone && l.source === source && Date.now() - new Date(l.createdAt).getTime() < WINDOW_MS);
  if (recent) {
    Object.assign(recent, Object.fromEntries(Object.entries(fields).filter(([, v]) => v && !(typeof v === 'object' && !Object.keys(v).length))), { updatedAt: new Date().toISOString() });
    await db.write();
    return res.status(201).json({ ok: true, id: recent.id });
  }

  const lead = { id: nanoid(), ...fields, status: 'new', notes: [], assignedTo: '', createdAt: new Date().toISOString() };
  // Came through a partner's link: credit the partner (Admin → Referrals & sales).
  const ref = clean(b.ref, 10).toUpperCase();
  const partner = ref ? db.data.partners.find((p) => p.code === ref && p.status === 'active') : null;
  if (partner) {
    lead.partnerId = partner.id;
    lead.partnerName = partner.name;
    if (!db.data.partnerSales.some((s) => s.customerPhone === phone && s.status !== 'lost')) {
      db.data.partnerSales.push({
        id: nanoid(), partnerId: partner.id, customerName: name, customerPhone: phone, businessName: fields.company, city: fields.city,
        productId: product?.id || '', productName: product?.name || 'Not chosen yet', note: fields.message ? `Enquiry: ${fields.message.slice(0, 300)}` : '',
        status: 'new', amount: 0, commission: 0, addedBy: 'link', leadId: lead.id, createdAt: lead.createdAt
      });
    }
  }
  db.data.leads.push(lead);
  await db.write();
  res.status(201).json({ ok: true, id: lead.id });
});

export default router;
