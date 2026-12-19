// Admin API for the partner program (mounted at /api/admin/partners).
// Staff with the "partners" permission review applications, add partners and record sales.
// Payouts and commission rules are for administrators only.
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { DEFAULT_AGREEMENT } from '../lib/partnerAgreement.js';
import { DOC_KINDS, deleteDocs, docPath } from '../lib/partnerDocs.js';
import { emailConfigured, sendEmail, TEMPLATES } from '../lib/mailer.js';
import { siteUrl } from '../lib/ssr.js';
import { db } from '../db/lowdb.js';
import { requirePerm, requireAdmin } from '../middleware/auth.js';
import { audit } from '../lib/audit.js';
import { contentChanged } from '../lib/content.js';
import { ValidationError, safeUrl } from '../lib/validate.js';
import { hashPassword } from '../utils/password.js';
import {
  PARTNER_STATUSES, PARTNER_TYPES, SALE_STATUSES, PAYOUT_STATUSES, PROGRAM_DEFAULTS, OCCUPATIONS, STATES,
  commissionFor, estimatePerSale, issueLink, longDate, newCode, partnerSummary, payoutInput, payoutReady, profileInput, program, rateFor, rateLabel,
  saleInput, tempPassword, wallet, money
} from '../lib/partners.js';

const router = Router();
const can = requirePerm('partners');
const now = () => new Date().toISOString();
const round = (n) => Math.round(Number(n) || 0);
const clean = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().replace(/\s+/g, ' ').slice(0, max) : '');
const findPartner = (id) => db.data.partners.find((p) => p.id === id);
const nameOf = (id) => findPartner(id)?.name || 'Deleted partner';
const productsList = () => db.data.products.filter((p) => p.status === 'published').map((p) => ({ id: p.id, name: p.name, slug: p.slug, logo: p.logo || '', icon: p.icon || 'Boxes' }));

function saleView(s) {
  return { ...s, partnerName: nameOf(s.partnerId), partnerCode: findPartner(s.partnerId)?.code || '' };
}
function payoutView(x) {
  const p = findPartner(x.partnerId);
  return { ...x, partnerName: p?.name || 'Deleted partner', partnerPhone: p?.phone || '', partnerCode: p?.code || '' };
}

function setPassword(p) {
  const pw = tempPassword();
  p.passwordHash = hashPassword(pw);
  p.mustChangePassword = true;
  p.tokenVersion = (p.tokenVersion || 0) + 1;
  return pw;
}

// ---------- Overview & badges ----------
router.get('/summary', requirePerm('dashboard'), (req, res) => {
  const pr = program();
  const won = db.data.partnerSales.filter((s) => s.status === 'won');
  res.json({
    applications: db.data.partners.filter((p) => p.status === 'applied').length,
    verifications: db.data.partners.filter((p) => p.status === 'verifying').length,
    awaitingDocuments: db.data.partners.filter((p) => p.status === 'approved').length,
    active: db.data.partners.filter((p) => p.status === 'active').length,
    newReferrals: db.data.partnerSales.filter((s) => s.status === 'new').length,
    payoutRequests: db.data.partnerPayouts.filter((p) => p.status === 'requested').length,
    payoutRequestedAmount: db.data.partnerPayouts.filter((p) => p.status === 'requested').reduce((a, p) => a + round(p.amount), 0),
    commissionEarned: won.reduce((a, s) => a + round(s.commission), 0),
    paidOut: db.data.partnerPayouts.filter((p) => p.status === 'paid').reduce((a, p) => a + round(p.amount), 0),
    salesValue: won.reduce((a, s) => a + round(s.amount), 0),
    reviewed: !!pr.reviewed
  });
});

router.get('/meta', can, (req, res) => res.json({
  statuses: PARTNER_STATUSES, types: PARTNER_TYPES, occupations: OCCUPATIONS, states: STATES, saleStatuses: SALE_STATUSES, payoutStatuses: PAYOUT_STATUSES,
  products: productsList(), minWithdrawal: program().minWithdrawal, emailConfigured: emailConfigured()
}));

// ---------- Commission & rules (administrators) ----------
router.get('/program', requireAdmin, (req, res) => {
  res.json({
    program: program(), partner: db.data.settings.partner || {}, estimate: estimatePerSale(), emailConfigured: emailConfigured(), defaultAgreement: DEFAULT_AGREEMENT,
    products: db.data.products.map((p) => ({ id: p.id, name: p.name, slug: p.slug, status: p.status, logo: p.logo || '', icon: p.icon || 'Boxes' }))
  });
});
router.put('/program', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const errors = {};
  const min = round(b.minWithdrawal);
  if (min < 100 || min > 1000000) errors.minWithdrawal = 'Enter an amount between ₹100 and ₹10,00,000.';
  const rates = {};
  for (const p of db.data.products) {
    const r = b.rates?.[p.id];
    if (!r) continue;
    const type = r.type === 'percent' ? 'percent' : 'fixed';
    const value = Math.max(0, Number(r.value) || 0);
    if (type === 'percent' && value > 100) errors[`rates.${p.id}.value`] = `${p.name}: a percentage cannot be over 100.`;
    rates[p.id] = { enabled: r.enabled !== false, type, value: type === 'percent' ? Math.round(value * 10) / 10 : round(value), price: Math.max(0, round(r.price)) };
    if (rates[p.id].enabled && !(value > 0)) errors[`rates.${p.id}.value`] = `${p.name}: enter the commission, or untick the product.`;
    if (type === 'percent' && value > 0 && !rates[p.id].price) errors[`rates.${p.id}.price`] = `${p.name}: enter the usual sale price so partners can see what ${value}% means.`;
  }
  const notifyEmail = clean(b.notifyEmail, 150).toLowerCase();
  if (notifyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(notifyEmail)) errors.notifyEmail = 'Enter a valid email address, or leave it empty.';
  const estimate = Math.max(0, round(b.estimatePerSale));
  if (estimate > 1000000) errors.estimatePerSale = 'Enter a smaller amount.';
  const agreement = typeof b.agreement === 'string' ? b.agreement.replace(/\r\n/g, '\n').trim().slice(0, 30000) : program().agreement;
  if (agreement.length < 200) errors.agreement = 'The agreement looks too short. Use “Restore the default text” to start again.';
  if (Object.keys(errors).length) throw new ValidationError(errors);
  const before = program();
  const agreementChanged = agreement !== (before.agreement || '').trim();
  db.data.partnerProgram = {
    ...before, rates, minWithdrawal: min, estimatePerSale: estimate, notifyEmail, agreement,
    agreementVersion: agreementChanged ? (before.agreementVersion || 1) + 1 : before.agreementVersion || 1,
    agreementUpdatedAt: agreementChanged ? now() : before.agreementUpdatedAt || '',
    payoutDays: Math.min(60, Math.max(1, round(b.payoutDays) || PROGRAM_DEFAULTS.payoutDays)),
    showPartners: b.showPartners !== false,
    headline: clean(b.headline, 120) || PROGRAM_DEFAULTS.headline,
    subheadline: clean(b.subheadline, 400) || PROGRAM_DEFAULTS.subheadline,
    reviewed: true
  };
  db.data.settings.partner = { ...(db.data.settings.partner || {}), enabled: b.enabled !== false };
  audit(req, 'update', 'partner-program', '', `Minimum ${money(min)}; ${Object.values(rates).filter((r) => r.enabled && r.value).length} products with commission`);
  await db.write();
  contentChanged();
  res.json({ program: program(), partner: db.data.settings.partner, estimate: estimatePerSale() });
});

// ---------- Emails (log of everything the partner program sent or would have sent) ----------
router.get('/emails', can, (req, res) => {
  const items = (db.data.emailLog || []).slice(-300).reverse().map(({ text, ...x }) => ({ ...x, partnerName: x.partnerId ? nameOf(x.partnerId) : '' })); // eslint-disable-line no-unused-vars
  res.json({ items, configured: emailConfigured(), templates: Object.entries(TEMPLATES).map(([k, t]) => [k, t.label]) });
});
router.get('/emails/:id', can, (req, res) => {
  const x = (db.data.emailLog || []).find((e) => e.id === req.params.id);
  if (!x) return res.status(404).json({ error: 'Not found' });
  res.json(x);
});

// ---------- Sales / referrals ----------
router.get('/sales', can, (req, res) => {
  let items = db.data.partnerSales.slice().reverse();
  if (req.query.status) items = items.filter((s) => s.status === req.query.status);
  if (req.query.partnerId) items = items.filter((s) => s.partnerId === req.query.partnerId);
  const q = String(req.query.q || '').toLowerCase().trim();
  if (q) items = items.filter((s) => [s.customerName, s.customerPhone, s.businessName, s.city, nameOf(s.partnerId)].some((v) => String(v || '').toLowerCase().includes(q)));
  res.json(items.slice(0, 500).map(saleView));
});

router.post('/sales', can, async (req, res) => {
  const p = findPartner(req.body?.partnerId);
  if (!p) throw new ValidationError({ partnerId: 'Choose the partner.' });
  const d = saleInput(req.body || {});
  const sale = { id: nanoid(), partnerId: p.id, ...d, status: 'new', amount: 0, commission: 0, addedBy: req.admin.username, createdAt: now() };
  db.data.partnerSales.push(sale);
  applySaleUpdate(sale, req.body || {});
  audit(req, 'create', 'partner-sales', sale.id, `${sale.customerName} for ${p.name}`);
  await db.write();
  res.status(201).json(saleView(sale));
});

function applySaleUpdate(sale, b) {
  const partner = findPartner(sale.partnerId);
  // Check everything before changing the record, so a refused update leaves it as it was.
  const status = b.status && SALE_STATUSES.some(([k]) => k === b.status) ? b.status : sale.status;
  const product = !sale.productId && b.productId ? db.data.products.find((x) => x.id === b.productId) : null;
  if (status === 'won' && !sale.productId && !product) throw new ValidationError({ productId: 'Choose the product the customer bought.' });
  sale.status = status;
  if (product) { sale.productId = product.id; sale.productName = product.name; }
  if (b.amount !== undefined) sale.amount = Math.max(0, round(b.amount));
  if (b.adminNote !== undefined) sale.adminNote = String(b.adminNote || '').slice(0, 1000);
  if (sale.status === 'won') {
    // The rate is fixed when the sale is first marked Paid; later rate changes do not alter it.
    if (!sale.wonAt || !sale.rateSnapshot) {
      sale.rateSnapshot = rateFor(partner, sale.productId);
      sale.rate = sale.rateSnapshot ? rateLabel(sale.rateSnapshot) : 'Not set';
      sale.wonAt ||= now();
    }
    const manual = b.commission !== undefined && b.commission !== '' && b.commission !== null;
    if (b.commission === null) sale.commissionManual = false; // field cleared: back to the partner's rate
    if (manual) { sale.commission = Math.max(0, round(b.commission)); sale.commissionManual = true; }
    else if (!sale.commissionManual) sale.commission = commissionFor(sale.rateSnapshot, sale.amount);
  } else {
    sale.commission = 0;
    sale.wonAt = '';
    sale.rateSnapshot = null;
    sale.commissionManual = false;
  }
  sale.updatedAt = now();
}

router.put('/sales/:id', can, async (req, res) => {
  const sale = db.data.partnerSales.find((s) => s.id === req.params.id);
  if (!sale) return res.status(404).json({ error: 'Not found' });
  const before = sale.status;
  applySaleUpdate(sale, req.body || {});
  audit(req, 'update', 'partner-sales', sale.id, `${sale.customerName}: ${before} → ${sale.status}${sale.status === 'won' ? ` (${money(sale.commission)})` : ''}`);
  await db.write();
  res.json(saleView(sale));
});

router.delete('/sales/:id', can, async (req, res) => {
  const i = db.data.partnerSales.findIndex((s) => s.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Not found' });
  const [s] = db.data.partnerSales.splice(i, 1);
  audit(req, 'delete', 'partner-sales', s.id, s.customerName);
  await db.write();
  res.status(204).end();
});

// ---------- Payouts (administrators) ----------
router.get('/payouts', requireAdmin, (req, res) => {
  let items = db.data.partnerPayouts.slice().reverse();
  if (req.query.status) items = items.filter((x) => x.status === req.query.status);
  res.json(items.slice(0, 500).map(payoutView));
});

// Record a payment made outside a request (e.g. paid by cash or bank transfer).
router.post('/payouts', requireAdmin, async (req, res) => {
  const p = findPartner(req.body?.partnerId);
  if (!p) throw new ValidationError({ partnerId: 'Choose the partner.' });
  const amount = round(req.body?.amount);
  const w = wallet(p.id);
  if (amount <= 0) throw new ValidationError({ amount: 'Enter the amount paid.' });
  if (amount > w.available) throw new ValidationError({ amount: `${p.name} has only ${money(w.available)} available.` });
  const x = { id: nanoid(), partnerId: p.id, amount, status: 'paid', payoutTo: { ...(p.payout || {}) }, reference: clean(req.body?.reference, 80), publicNote: clean(req.body?.note, 300), requestedAt: now(), paidAt: now(), requestedBy: req.admin.username, paidBy: req.admin.username };
  db.data.partnerPayouts.push(x);
  audit(req, 'create', 'partner-payouts', x.id, `${money(amount)} paid to ${p.name}`);
  await db.write();
  res.status(201).json(payoutView(x));
});

router.put('/payouts/:id', requireAdmin, async (req, res) => {
  const x = db.data.partnerPayouts.find((y) => y.id === req.params.id);
  if (!x) return res.status(404).json({ error: 'Not found' });
  const status = req.body?.status;
  if (!PAYOUT_STATUSES.some(([k]) => k === status)) throw new ValidationError({ status: 'Choose a status.' });
  if (status === 'paid' && !clean(req.body?.reference, 80)) throw new ValidationError({ reference: 'Enter the UPI or bank reference (UTR) so the partner can match the payment.' });
  x.status = status;
  x.reference = clean(req.body?.reference, 80) || x.reference || '';
  x.publicNote = clean(req.body?.note, 300);
  if (status === 'paid') { x.paidAt = now(); x.paidBy = req.admin.username; } else x.paidAt = '';
  audit(req, 'update', 'partner-payouts', x.id, `${money(x.amount)} to ${nameOf(x.partnerId)}: ${status}`);
  await db.write();
  res.json(payoutView(x));
});

// ---------- Partners ----------
router.get('/', can, (req, res) => {
  let items = db.data.partners.slice().reverse();
  if (req.query.status) items = items.filter((p) => p.status === req.query.status);
  const q = String(req.query.q || '').toLowerCase().trim();
  if (q) items = items.filter((p) => [p.name, p.phone, p.email, p.city, p.businessName, p.code].some((v) => String(v || '').toLowerCase().includes(q)));
  const counts = Object.fromEntries(PARTNER_STATUSES.map(([k]) => [k, db.data.partners.filter((p) => p.status === k).length]));
  res.json({ items: items.map(partnerSummary), counts });
});

router.post('/', can, async (req, res) => {
  const d = profileInput(req.body || {}, { requireAll: false });
  if (db.data.partners.some((p) => p.phone === d.phone)) throw new ValidationError({ phone: 'A partner with this mobile number already exists.' });
  const p = { id: nanoid(), code: newCode(), ...d, status: 'active', showOnSite: false, rates: {}, payout: { method: 'upi' }, source: 'added-by-admin', utm: {}, notes: [], tokenVersion: 0, createdAt: now(), approvedAt: now(), approvedBy: req.admin.username };
  const password = setPassword(p);
  db.data.partners.push(p);
  audit(req, 'create', 'partners', p.id, `${p.name} (${p.code})`);
  await db.write();
  res.status(201).json({ partner: partnerSummary(p), password });
});

router.get('/:id', can, (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const { passwordHash, tokenVersion, verification, passwordSetup, ...rest } = p; // eslint-disable-line no-unused-vars
  const v = verification || {};
  const rates = productsList().map((x) => {
    const base = rateFor(null, x.id);
    const own = p.rates?.[x.id] || null;
    return { ...x, base: base ? { ...base, label: rateLabel(base), perSale: commissionFor(base) } : null, own };
  });
  res.json({
    ...rest, hasPassword: !!passwordHash, wallet: wallet(p.id), payoutReady: payoutReady(p.payout), rates,
    verification: {
      sentAt: v.sentAt || '', expiresAt: v.expiresAt || '', note: v.note || '', submittedAt: v.submittedAt || '', panNumber: v.panNumber || '',
      reviewedAt: v.reviewedAt || '', reviewedBy: v.reviewedBy || '', history: v.history || [],
      documents: (v.documents || []).map((d) => ({ id: d.id, kind: d.kind, label: DOC_KINDS[d.kind]?.label || d.kind, mime: d.mime, size: d.size, uploadedAt: d.uploadedAt })),
      agreement: v.agreement ? { version: v.agreement.version, acceptedAt: v.agreement.acceptedAt, signature: v.agreement.signature, ip: v.agreement.ip, userAgent: v.agreement.userAgent } : null
    },
    passwordLinkExpiresAt: passwordSetup?.expiresAt || '',
    emails: (db.data.emailLog || []).filter((e) => e.partnerId === p.id).slice().reverse().map(({ text, ...x }) => x), // eslint-disable-line no-unused-vars
    sales: db.data.partnerSales.filter((s) => s.partnerId === p.id).slice().reverse(),
    payouts: db.data.partnerPayouts.filter((x) => x.partnerId === p.id).slice().reverse()
  });
});

router.put('/:id', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  const d = profileInput(b, { requireAll: false });
  if (db.data.partners.some((x) => x.id !== p.id && x.phone === d.phone)) throw new ValidationError({ phone: 'Another partner has this mobile number.' });
  const website = safeUrl(b.website || '');
  if (website === null || (website && !/^https?:\/\//.test(website))) throw new ValidationError({ website: 'Enter the full website address, starting with https://' });
  const logo = safeUrl(b.logo || '');
  if (logo === null) throw new ValidationError({ logo: 'Choose an image from the media library.' });
  const occupation = OCCUPATIONS.some(([k]) => k === b.occupation) ? b.occupation : p.occupation || '';
  Object.assign(p, d, {
    address: clean(b.address, 300), pin: String(b.pin || '').replace(/\D/g, '').slice(0, 6), occupation, jobDetails: clean(b.jobDetails, 200),
    showOnSite: !!b.showOnSite, publicName: clean(b.publicName, 100), blurb: clean(b.blurb, 200), website: website || '', logo: logo || '',
    adminNote: String(b.adminNote || '').slice(0, 2000), updatedAt: now()
  });
  if (b.payout) p.payout = payoutInput(b.payout);
  if (b.rates && typeof b.rates === 'object') {
    p.rates = {};
    for (const x of db.data.products) {
      const r = b.rates[x.id];
      if (!r || !(Number(r.value) > 0)) continue;
      const type = r.type === 'percent' ? 'percent' : 'fixed';
      const value = Number(r.value);
      if (type === 'percent' && value > 100) throw new ValidationError({ [`rates.${x.id}`]: `${x.name}: a percentage cannot be over 100.` });
      p.rates[x.id] = { type, value: type === 'percent' ? Math.round(value * 10) / 10 : round(value) };
    }
  }
  let password;
  if (b.status && PARTNER_STATUSES.some(([k]) => k === b.status) && b.status !== p.status) {
    if (b.status !== 'active') p.tokenVersion = (p.tokenVersion || 0) + 1; // signs them out
    p.status = b.status;
    if (p.status === 'active' && !p.passwordHash) { password = setPassword(p); p.approvedAt = now(); p.approvedBy = req.admin.username; }
  }
  audit(req, 'update', 'partners', p.id, `${p.name} (${p.status})`);
  await db.write();
  contentChanged();
  res.json({ ...partnerSummary(p), password });
});

// ---------- Application → verification → onboarding ----------
const link = (path, token) => `${siteUrl()}${path}/${token}`;
// True when the email is really being sent (not only logged because email is not set up).
const queued = (e) => !!e && e.status !== 'not-sent';

// 1. Approve an application. The applicant gets an email; staff call them next.
router.post('/:id/approve', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (!['applied', 'rejected'].includes(p.status)) throw new ValidationError({ status: 'Only new or rejected applications can be approved.' });
  p.status = 'approved';
  p.approvedAt = now();
  p.approvedBy = req.admin.username;
  const email = sendEmail('partner-application-approved', p.email, { name: p.name }, { partnerId: p.id });
  audit(req, 'approve', 'partners', p.id, p.name);
  await db.write();
  res.json({ partner: partnerSummary(p), emailed: queued(email) });
});

// 2. Send (or send again) the verification link. Also used to ask for documents again.
router.post('/:id/verification-link', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (!['approved', 'verifying'].includes(p.status)) throw new ValidationError({ status: 'Approve the application first.' });
  const note = clean(req.body?.note, 500);
  if (p.status === 'verifying') {
    p.verification.history = [...(p.verification.history || []), { at: now(), by: req.admin.username, action: 'asked to resubmit', note }];
    p.verification.submittedAt = '';
    p.status = 'approved';
  }
  const { token, expiresAt } = issueLink(p, 'verification', 14);
  Object.assign(p.verification, { sentAt: now(), sentBy: req.admin.username, note });
  const url = link('/partners/verify', token);
  const email = sendEmail('partner-verification-request', p.email, { name: p.name, link: url, note, expires: longDate(expiresAt) }, { partnerId: p.id });
  audit(req, 'verification_link', 'partners', p.id, p.name);
  await db.write();
  res.json({ link: url, expiresAt, emailed: queued(email), partner: partnerSummary(p) });
});

// Image or PDF the partner uploaded. Staff only, never cached.
router.get('/:id/documents/:docId', can, (req, res) => {
  const p = findPartner(req.params.id);
  const d = p?.verification?.documents?.find((x) => x.id === req.params.docId);
  const file = d && docPath(p.id, d);
  if (!file) return res.status(404).json({ error: 'Not found' });
  res.set({ 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox", 'Content-Disposition': 'inline' });
  res.type(d.mime).sendFile(file);
});

function welcome(p) {
  const { token, expiresAt } = issueLink(p, 'passwordSetup', 7);
  const url = link('/partner/set-password', token);
  const email = sendEmail('partner-onboarded', p.email, { name: p.name, code: p.code, link: url, expires: longDate(expiresAt) }, { partnerId: p.id });
  return { url, emailed: queued(email) };
}

// 3. Documents checked: the partner becomes active. They get a welcome email with a link to set
// their password, and staff also get a temporary password to send on WhatsApp.
router.post('/:id/onboard', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (p.status !== 'verifying' && !(req.body?.skipVerification && ['applied', 'approved'].includes(p.status))) {
    throw new ValidationError({ status: 'The partner has not sent their documents yet.' });
  }
  p.verification ||= {};
  p.verification.reviewedAt = now();
  p.verification.reviewedBy = req.admin.username;
  if (req.body?.skipVerification) p.verification.skipped = true;
  p.status = 'active';
  p.approvedAt ||= now();
  p.approvedBy ||= req.admin.username;
  p.onboardedAt = now();
  const password = setPassword(p);
  const w = welcome(p);
  audit(req, 'onboard', 'partners', p.id, `${p.name}${req.body?.skipVerification ? ' (without verification)' : ''}`);
  await db.write();
  contentChanged();
  res.json({ partner: partnerSummary(p), password, setupLink: w.url, emailed: w.emailed });
});

// Send the welcome email again with a new set-password link (e.g. after email was set up).
router.post('/:id/welcome-email', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (p.status !== 'active') throw new ValidationError({ status: 'Only active partners can sign in.' });
  const w = welcome(p);
  audit(req, 'welcome_email', 'partners', p.id, p.name);
  await db.write();
  res.json({ setupLink: w.url, emailed: w.emailed });
});

router.post('/:id/reset-password', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const password = setPassword(p);
  audit(req, 'reset_password', 'partners', p.id, p.name);
  await db.write();
  res.json({ password });
});

router.delete('/:id', can, async (req, res) => {
  const p = findPartner(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const w = wallet(p.id);
  if (w.earned > 0 || db.data.partnerPayouts.some((x) => x.partnerId === p.id)) {
    throw new ValidationError({ id: 'This partner has earned commission. Pause the account instead of deleting it, so the records stay.' });
  }
  db.data.partners = db.data.partners.filter((x) => x.id !== p.id);
  deleteDocs(p.id);
  db.data.partnerSales = db.data.partnerSales.filter((s) => s.partnerId !== p.id);
  audit(req, 'delete', 'partners', p.id, p.name);
  await db.write();
  contentChanged();
  res.status(204).end();
});

export default router;
