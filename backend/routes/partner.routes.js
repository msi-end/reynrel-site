// Partner program API (mounted at /api/partner): the public application form, partner
// sign-in and the partner portal (wallet, referrals, withdrawals, payout details).
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { rateLimiter } from '../lib/rateLimit.js';
import { requirePartner } from '../middleware/auth.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { ValidationError } from '../lib/validate.js';
import {
  newCode, partnerSelf, payoutInput, payoutReady, profileInput, program, saleInput, wallet, money
} from '../lib/partners.js';

const router = Router();
const now = () => new Date().toISOString();
const applyLimit = rateLimiter({ windowMs: 10 * 60 * 1000, max: 6 });
const loginByIp = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
const loginById = rateLimiter({ windowMs: 15 * 60 * 1000, max: 8 });
const DUMMY_HASH = hashPassword('not-a-real-password');
const clean = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const path = (v) => { const s = clean(v, 300); return /^\/[^\s]*$/.test(s) ? s : ''; };
const token = (p) => signToken({ role: 'partner', id: p.id, v: p.tokenVersion || 0 });

// ---------- Apply (public) ----------
router.post('/apply', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot
  if (typeof b.elapsedMs === 'number' && b.elapsedMs < 2000) return res.status(201).json({ ok: true });
  if (applyLimit(req.ip)) return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
  const data = profileInput(b);
  if (b.consent !== true) throw new ValidationError({ consent: 'Please confirm that we may contact you.' });

  const existing = db.data.partners.find((p) => p.phone === data.phone);
  if (existing) {
    // Applying twice is common from ads: keep one record, note that they came back.
    existing.reapplied = (existing.reapplied || 0) + 1;
    existing.updatedAt = now();
    await db.write();
    return res.status(200).json({ ok: true, existing: true, status: existing.status });
  }
  const utm = b.utm && typeof b.utm === 'object'
    ? Object.fromEntries(['source', 'medium', 'campaign', 'term', 'content'].map((k) => [k, clean(b.utm[k], 100)]).filter(([, v]) => v))
    : {};
  const partner = {
    id: nanoid(), code: newCode(), ...data, status: 'applied', showOnSite: false, rates: {}, payout: { method: 'upi' },
    source: clean(b.source, 80) || 'partner-page', utm, landingPage: path(b.landingPage), referrer: clean(b.referrer, 300),
    consentAt: now(), consentVersion: clean(b.consentVersion, 20), notes: [], tokenVersion: 0, createdAt: now()
  };
  db.data.partners.push(partner);
  await db.write();
  res.status(201).json({ ok: true });
});

// ---------- Sign in ----------
router.post('/login', async (req, res) => {
  const id = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!id || !password) return res.status(400).json({ error: 'Enter your mobile number and password.' });
  if (loginByIp(req.ip) || loginById(id)) return res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' });
  const digits = id.replace(/\D/g, '').slice(-10);
  const p = db.data.partners.find((x) => (digits.length === 10 && x.phone === digits) || (x.email && x.email === id) || String(x.code || '').toLowerCase() === id);
  const ok = comparePassword(password, p?.passwordHash || DUMMY_HASH);
  if (!p || !p.passwordHash || !ok) return res.status(401).json({ error: 'Wrong mobile number or password.' });
  if (p.status === 'applied') return res.status(403).json({ error: 'Your application is still being reviewed. We will call you soon.' });
  if (p.status !== 'active') return res.status(403).json({ error: 'Your partner account is not active. Please contact us.' });
  p.lastLoginAt = now();
  await db.write();
  res.json({ token: token(p), partner: partnerSelf(p) });
});

// ---------- Portal (signed-in partner) ----------
router.use(requirePartner);

router.get('/me', (req, res) => res.json(partnerSelf(req.partner)));

router.put('/me', async (req, res) => {
  const p = req.partner;
  const d = profileInput({ ...req.body, name: p.name, phone: p.phone }, { requireAll: false });
  Object.assign(p, { email: d.email, city: d.city, state: d.state, businessName: d.businessName, updatedAt: now() });
  await db.write();
  res.json(partnerSelf(p));
});

router.put('/me/payout', async (req, res) => {
  req.partner.payout = payoutInput(req.body);
  req.partner.updatedAt = now();
  await db.write();
  res.json(partnerSelf(req.partner));
});

router.put('/me/password', async (req, res) => {
  const p = req.partner;
  const { currentPassword, newPassword } = req.body || {};
  if (!comparePassword(String(currentPassword || ''), p.passwordHash)) throw new ValidationError({ currentPassword: 'Current password is incorrect.' });
  if (String(newPassword || '').length < 8) throw new ValidationError({ newPassword: 'Use at least 8 characters.' });
  p.passwordHash = hashPassword(String(newPassword));
  p.mustChangePassword = false;
  p.tokenVersion = (p.tokenVersion || 0) + 1;
  await db.write();
  res.json({ token: token(p), partner: partnerSelf(p) });
});

router.post('/referrals', async (req, res) => {
  const p = req.partner;
  const d = saleInput(req.body || {}, { partner: p });
  if (db.data.partnerSales.some((s) => s.partnerId === p.id && s.customerPhone === d.customerPhone && s.productId === d.productId && s.status !== 'lost')) {
    throw new ValidationError({ customerPhone: 'You have already referred this customer for this product.' });
  }
  db.data.partnerSales.push({ id: nanoid(), partnerId: p.id, ...d, status: 'new', amount: 0, commission: 0, addedBy: 'partner', createdAt: now() });
  await db.write();
  res.status(201).json(partnerSelf(p));
});

router.post('/withdrawals', async (req, res) => {
  const p = req.partner;
  const w = wallet(p.id);
  if (!payoutReady(p.payout)) throw new ValidationError({ payout: 'Add your UPI ID or bank account first.' });
  if (w.requested > 0) throw new ValidationError({ amount: 'You already have a withdrawal being processed.' });
  if (w.available < w.min) throw new ValidationError({ amount: `You can withdraw once your balance reaches ${money(w.min)}. You need ${money(w.toMinimum)} more.` });
  const amount = req.body?.amount ? Math.round(Number(req.body.amount)) : w.available;
  if (!Number.isFinite(amount) || amount < w.min || amount > w.available) throw new ValidationError({ amount: `Enter an amount between ${money(w.min)} and ${money(w.available)}.` });
  const pr = program();
  db.data.partnerPayouts.push({
    id: nanoid(), partnerId: p.id, amount, status: 'requested', payoutTo: { ...p.payout }, requestedAt: now(), requestedBy: 'partner', expectedDays: pr.payoutDays
  });
  await db.write();
  res.status(201).json(partnerSelf(p));
});

export default router;
