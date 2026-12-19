// Partner program API (mounted at /api/partner): the public application form, partner
// sign-in and the partner portal (wallet, referrals, withdrawals, payout details).
import { Router } from 'express';
import multer from 'multer';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { rateLimiter } from '../lib/rateLimit.js';
import { requirePartner } from '../middleware/auth.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { ValidationError } from '../lib/validate.js';
import {
  applicationInput, findByLink, linkExpired, newCode, occupationLabel, partnerSelf, payoutInput, payoutReady, profileInput, program,
  publicAgreement, saleInput, tokenHash, wallet, money
} from '../lib/partners.js';
import { DOC_KINDS, DOC_MAX_BYTES, docPath, saveDoc } from '../lib/partnerDocs.js';
import { adminEmail, sendEmail } from '../lib/mailer.js';
import { siteUrl } from '../lib/ssr.js';
import fs from 'fs';

const router = Router();
const now = () => new Date().toISOString();
const applyLimit = rateLimiter({ windowMs: 10 * 60 * 1000, max: 6 });
const loginByIp = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
const loginById = rateLimiter({ windowMs: 15 * 60 * 1000, max: 8 });
const verifyLimit = rateLimiter({ windowMs: 60 * 60 * 1000, max: 12 });
const linkLimit = rateLimiter({ windowMs: 15 * 60 * 1000, max: 60 });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: DOC_MAX_BYTES, files: 4, fields: 10, fieldSize: 2000 } });
const docFields = upload.fields(Object.keys(DOC_KINDS).map((name) => ({ name, maxCount: 1 })));
const DUMMY_HASH = hashPassword('not-a-real-password');
const clean = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const path = (v) => { const s = clean(v, 300); return /^\/[^\s]*$/.test(s) ? s : ''; };
const token = (p) => signToken({ role: 'partner', id: p.id, v: p.tokenVersion || 0 });

// ---------- Apply (public) ----------
router.post('/apply', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot
  if (typeof b.elapsedMs === 'number' && b.elapsedMs < 2500) return res.status(201).json({ ok: true });
  if (applyLimit(req.ip)) return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
  const data = applicationInput(b);
  if (b.consent !== true) throw new ValidationError({ consent: 'Please accept the partner program terms to apply.' });

  const existing = db.data.partners.find((p) => p.phone === data.phone);
  if (existing) {
    // Applying twice is common from ads: keep one record, fill in what was missing, note that they came back.
    for (const [k, v] of Object.entries(data)) if (v && !existing[k]) existing[k] = v;
    existing.reapplied = (existing.reapplied || 0) + 1;
    existing.updatedAt = now();
    await db.write();
    return res.status(200).json({ ok: true, existing: true, status: existing.status });
  }
  const utm = b.utm && typeof b.utm === 'object'
    ? Object.fromEntries(['source', 'medium', 'campaign', 'term', 'content'].map((k) => [k, clean(b.utm[k], 100)]).filter(([, v]) => v))
    : {};
  const partner = {
    id: nanoid(), code: newCode(), ...data, type: 'referral', status: 'applied', showOnSite: false, rates: {}, payout: { method: 'upi' },
    source: clean(b.source, 80) || 'partner-page', utm, landingPage: path(b.landingPage), referrer: clean(b.referrer, 300),
    consentAt: now(), consentVersion: clean(b.consentVersion, 20), termsVersion: program().agreementVersion || 1,
    notes: [], tokenVersion: 0, createdAt: now()
  };
  db.data.partners.push(partner);
  sendEmail('partner-application-received', partner.email, { name: partner.name }, { partnerId: partner.id });
  sendEmail('admin-partner-application', adminEmail(), {
    name: partner.name, phone: partner.phone, email: partner.email, city: partner.city,
    occupation: [occupationLabel(partner.occupation), partner.businessName, partner.jobDetails].filter(Boolean).join(' · '),
    link: `${siteUrl()}/admin/partners/${partner.id}`
  });
  await db.write();
  res.status(201).json({ ok: true });
});

// ---------- Verification form (link sent after an application is approved) ----------
function verificationState(p) {
  if (p.status === 'approved') return linkExpired(p, 'verification') ? 'expired' : 'open';
  if (p.status === 'verifying') return 'submitted';
  if (p.status === 'active') return 'done';
  return 'closed';
}

router.get('/verify/:token', (req, res) => {
  if (linkLimit(req.ip)) return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  const p = findByLink('verification', req.params.token);
  if (!p) return res.status(404).json({ error: 'This verification link is not valid. Please use the latest link we sent you, or contact us.' });
  res.set('Cache-Control', 'no-store');
  res.json({
    name: p.name, phone: p.phone.replace(/^(\d{2})\d{5}/, '$1•••••'), state: verificationState(p), note: p.verification?.note || '',
    expiresAt: p.verification?.expiresAt || '', agreement: publicAgreement(),
    documents: Object.entries(DOC_KINDS).map(([k, d]) => ({ kind: k, label: d.label, required: d.required, pdf: d.pdf }))
  });
});

router.post('/verify/:token', (req, res, next) => {
  if (verifyLimit(req.ip)) return res.status(429).json({ error: 'Too many attempts. Please try again in an hour.' });
  docFields(req, res, (err) => {
    if (!err) return next();
    const big = err.code === 'LIMIT_FILE_SIZE';
    res.status(400).json({ error: big ? 'A file is larger than 8 MB. Please upload a smaller photo.' : 'The upload could not be read. Please try again.', errors: big && err.field ? { [err.field]: 'This file is larger than 8 MB.' } : undefined });
  });
}, async (req, res) => {
  const p = findByLink('verification', req.params.token);
  if (!p) return res.status(404).json({ error: 'This verification link is not valid.' });
  const state = verificationState(p);
  if (state === 'submitted' || state === 'done') return res.status(409).json({ error: 'We already have your documents.' });
  if (state !== 'open') return res.status(410).json({ error: 'This link has expired. Please contact us for a new one.' });
  const b = req.body || {};
  const files = req.files || {};
  const errors = {};
  for (const [k, d] of Object.entries(DOC_KINDS)) if (d.required && !files[k]?.[0]) errors[k] = k === 'selfie' ? 'Add a photo of yourself.' : `Add your ${d.label.toLowerCase()}.`;
  const panNumber = clean(b.panNumber, 10).toUpperCase();
  if (panNumber && !/^[A-Z]{5}\d{4}[A-Z]$/.test(panNumber)) errors.panNumber = 'Enter a valid PAN, e.g. ABCDE1234F, or leave it empty.';
  const signature = clean(b.signature, 100);
  if (signature.length < 2) errors.signature = 'Type your full name to sign.';
  if (b.agree !== 'true' && b.agree !== true) errors.agree = 'Please accept the partnership agreement.';
  if (Object.keys(errors).length) throw new ValidationError(errors);

  const saved = [];
  try {
    for (const k of Object.keys(DOC_KINDS)) if (files[k]?.[0]) saved.push(saveDoc(p.id, k, files[k][0]));
  } catch (err) {
    for (const d of saved) { const f = docPath(p.id, d); if (f) fs.rmSync(f, { force: true }); }
    if (err.field) throw new ValidationError({ [err.field]: err.message });
    throw err;
  }
  // A resubmission replaces the earlier files.
  for (const d of p.verification?.documents || []) { const f = docPath(p.id, d); if (f) fs.rmSync(f, { force: true }); }
  const pr = program();
  const agreement = pr.agreement || '';
  p.verification = {
    ...p.verification, documents: saved, panNumber, submittedAt: now(),
    agreement: {
      version: pr.agreementVersion || 1, acceptedAt: now(), signature, ip: req.ip || '', userAgent: clean(req.get('user-agent'), 300),
      textHash: tokenHash(agreement), text: agreement
    }
  };
  if (panNumber) p.payout = { ...(p.payout || { method: 'upi' }), pan: panNumber };
  p.status = 'verifying';
  p.updatedAt = now();
  sendEmail('partner-verification-received', p.email, { name: p.name }, { partnerId: p.id });
  sendEmail('admin-partner-verification', adminEmail(), { name: p.name, link: `${siteUrl()}/admin/partners/${p.id}` });
  await db.write();
  res.status(201).json({ ok: true });
});

// ---------- Set your password (link in the welcome email) ----------
router.get('/set-password/:token', (req, res) => {
  if (linkLimit(req.ip)) return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  const p = findByLink('passwordSetup', req.params.token);
  if (!p || p.status !== 'active') return res.status(404).json({ error: 'This link is not valid. Sign in with your mobile number, or ask us for a new link.' });
  if (linkExpired(p, 'passwordSetup')) return res.status(410).json({ error: 'This link has expired. Ask us for a new one.' });
  res.set('Cache-Control', 'no-store');
  res.json({ name: p.name, phone: p.phone });
});

router.post('/set-password', async (req, res) => {
  if (linkLimit(req.ip)) return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  const p = findByLink('passwordSetup', req.body?.token);
  if (!p || p.status !== 'active') return res.status(404).json({ error: 'This link is not valid. Sign in with your mobile number, or ask us for a new link.' });
  if (linkExpired(p, 'passwordSetup')) return res.status(410).json({ error: 'This link has expired. Ask us for a new one.' });
  const pw = String(req.body?.password || '');
  if (pw.length < 8) throw new ValidationError({ password: 'Use at least 8 characters.' });
  p.passwordHash = hashPassword(pw);
  p.mustChangePassword = false;
  p.tokenVersion = (p.tokenVersion || 0) + 1;
  delete p.passwordSetup;
  p.lastLoginAt = now();
  await db.write();
  res.json({ token: token(p), partner: partnerSelf(p) });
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
  if (['applied', 'approved', 'verifying'].includes(p.status)) return res.status(403).json({ error: 'Your application is still in progress. We will contact you when your account is ready.' });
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
