// Partner program: commission rules, wallets and the public program data.
//
// Commission per sale, most specific first:
//   amount typed by the admin on the sale → partner's own rate for the product →
//   the product's rate in Admin → Partners → Commission & rules.
// A sale earns commission once it is marked "Paid" (the customer has paid). Partners can
// request a withdrawal when their available balance reaches the minimum (₹5,000 by default).
import crypto from 'crypto';
import { db } from '../db/lowdb.js';
import { ValidationError } from './validate.js';

export const PARTNER_STATUSES = [['applied', 'New application'], ['active', 'Active'], ['paused', 'Paused'], ['rejected', 'Rejected']];
export const PARTNER_TYPES = [
  ['referral', 'Refer customers'],
  ['reseller', 'IT shop / reseller'],
  ['accountant', 'Accountant / tax consultant'],
  ['consultant', 'Business consultant'],
  ['agency', 'Agency / developer'],
  ['other', 'Other']
];
export const SALE_STATUSES = [['new', 'New referral'], ['demo', 'Demo / talking'], ['won', 'Paid — commission earned'], ['lost', 'Did not buy']];
export const PAYOUT_STATUSES = [['requested', 'Requested'], ['paid', 'Paid'], ['rejected', 'Rejected']];

export const PROGRAM_DEFAULTS = {
  minWithdrawal: 5000,
  payoutDays: 7,
  showPartners: true,
  headline: 'Earn money for every business you bring to Reyven.',
  subheadline: 'Know a shop, restaurant or salon that still bills by hand? Refer them. We give the demo, install the software and support them. You earn a commission on every sale.',
  rates: {},
  reviewed: false
};

const round = (n) => Math.round(Number(n) || 0);
export const money = (n) => `₹${round(n).toLocaleString('en-IN')}`;

export function program() {
  db.data.partnerProgram ||= structuredClone(PROGRAM_DEFAULTS);
  return { ...PROGRAM_DEFAULTS, ...db.data.partnerProgram };
}

/** Sale value used for % rates and for the calculator. */
const typicalPrice = (r) => round(r?.price);

/** Commission for one sale of `productId` by `partner` (sale amount optional). */
export function rateFor(partner, productId) {
  const base = program().rates[productId];
  const own = partner?.rates?.[productId];
  if (own && own.type && Number(own.value) > 0) return { type: own.type, value: Number(own.value), price: typicalPrice(base), custom: true };
  if (base && base.enabled !== false && Number(base.value) > 0) return { type: base.type || 'fixed', value: Number(base.value), price: typicalPrice(base), custom: false };
  return null;
}

export function commissionFor(rate, amount) {
  if (!rate) return 0;
  if (rate.type === 'percent') return round(((Number(amount) || rate.price || 0) * rate.value) / 100);
  return round(rate.value);
}

export const rateLabel = (rate) => (!rate ? 'Not set' : rate.type === 'percent' ? `${rate.value}% of the sale` : `${money(rate.value)} per sale`);

/** Balance of one partner. Requested and paid withdrawals are taken out of the available balance. */
export function wallet(partnerId) {
  const sales = db.data.partnerSales.filter((s) => s.partnerId === partnerId);
  const payouts = db.data.partnerPayouts.filter((p) => p.partnerId === partnerId);
  const earned = sales.filter((s) => s.status === 'won').reduce((a, s) => a + round(s.commission), 0);
  const paid = payouts.filter((p) => p.status === 'paid').reduce((a, p) => a + round(p.amount), 0);
  const requested = payouts.filter((p) => p.status === 'requested').reduce((a, p) => a + round(p.amount), 0);
  const available = earned - paid - requested;
  const min = program().minWithdrawal;
  return {
    earned, paid, requested, available, min,
    canWithdraw: available >= min && !payouts.some((p) => p.status === 'requested'),
    toMinimum: Math.max(0, min - available),
    sales: sales.length, won: sales.filter((s) => s.status === 'won').length,
    open: sales.filter((s) => s.status === 'new' || s.status === 'demo').length
  };
}

export function newCode() {
  const taken = new Set(db.data.partners.map((p) => p.code));
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const c = 'RV' + Array.from(crypto.randomBytes(5), (b) => alphabet[b % alphabet.length]).join('');
    if (!taken.has(c)) return c;
  }
}

export function tempPassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(10), (b) => alphabet[b % alphabet.length]).join('').replace(/(.{5})/, '$1-');
}

// ---------- input cleaning ----------
const clean = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim().replace(/\s+/g, ' ').slice(0, max) : '');
const text = (v, max) => (typeof v === 'string' ? v.trim().replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').slice(0, max) : '');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function indianMobile(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

/** Profile fields shared by the apply form, the admin and the partner portal. */
export function profileInput(b, { requireAll = true } = {}) {
  const errors = {};
  const out = {
    name: clean(b.name, 100), phone: indianMobile(b.phone), email: clean(b.email, 150).toLowerCase(),
    city: clean(b.city, 80), state: clean(b.state, 80), businessName: clean(b.businessName, 150),
    type: PARTNER_TYPES.some(([k]) => k === b.type) ? b.type : 'other', about: text(b.about, 1000)
  };
  if (out.name.length < 2) errors.name = 'Please enter your name.';
  if (!out.phone) errors.phone = 'Enter a valid 10-digit mobile number.';
  if (out.email && !EMAIL_RE.test(out.email)) errors.email = 'Enter a valid email address.';
  if (requireAll && out.city.length < 2) errors.city = 'Please enter your city.';
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return out;
}

export function payoutInput(b = {}) {
  const errors = {};
  const out = {
    method: b.method === 'bank' ? 'bank' : 'upi',
    upiId: clean(b.upiId, 80), accountName: clean(b.accountName, 100), accountNumber: clean(b.accountNumber, 20).replace(/\s/g, ''),
    ifsc: clean(b.ifsc, 11).toUpperCase(), pan: clean(b.pan, 10).toUpperCase()
  };
  if (out.method === 'upi' && out.upiId && !/^[\w.-]{2,}@[a-z][\w]{1,}$/i.test(out.upiId)) errors.upiId = 'Enter a UPI ID like name@bank.';
  if (out.accountNumber && !/^\d{9,18}$/.test(out.accountNumber)) errors.accountNumber = 'Account number should be 9–18 digits.';
  if (out.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(out.ifsc)) errors.ifsc = 'Enter an 11-character IFSC code.';
  if (out.pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(out.pan)) errors.pan = 'Enter a valid PAN, e.g. ABCDE1234F.';
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return out;
}

export const payoutReady = (p) => !!(p?.method === 'bank' ? p.accountNumber && p.ifsc && p.accountName : p?.upiId);

export function saleInput(b, { partner } = {}) {
  const errors = {};
  const product = db.data.products.find((p) => p.id === b.productId);
  const out = {
    customerName: clean(b.customerName, 100), customerPhone: indianMobile(b.customerPhone), businessName: clean(b.businessName, 150),
    city: clean(b.city, 80), productId: product?.id || '', productName: product?.name || '', note: text(b.note, 1000)
  };
  if (out.customerName.length < 2) errors.customerName = 'Enter the customer’s name.';
  if (!out.customerPhone) errors.customerPhone = 'Enter the customer’s 10-digit mobile number.';
  if (!product) errors.productId = 'Choose the product they need.';
  if (Object.keys(errors).length) throw new ValidationError(errors);
  if (partner && db.data.partnerSales.some((s) => s.customerPhone === out.customerPhone && s.status !== 'lost' && s.partnerId !== partner.id)) {
    throw new ValidationError({ customerPhone: 'Another partner has already referred this customer.' });
  }
  return out;
}

// ---------- shapes ----------
export function partnerSummary(p) {
  return {
    id: p.id, code: p.code, name: p.name, phone: p.phone, email: p.email || '', city: p.city || '', state: p.state || '',
    businessName: p.businessName || '', type: p.type, status: p.status, showOnSite: !!p.showOnSite, createdAt: p.createdAt,
    approvedAt: p.approvedAt || '', lastLoginAt: p.lastLoginAt || '', source: p.source || '', utm: p.utm || {}, wallet: wallet(p.id)
  };
}

/** What the partner sees about themselves. */
export function partnerSelf(p) {
  const pr = program();
  const products = db.data.products.filter((x) => x.status === 'published').map((x) => {
    const rate = rateFor(p, x.id);
    return rate ? { id: x.id, name: x.name, slug: x.slug, logo: x.logo || '', icon: x.icon || 'Boxes', tagline: x.tagline || '', rate, perSale: commissionFor(rate), label: rateLabel(rate) } : null;
  }).filter(Boolean);
  return {
    id: p.id, code: p.code, name: p.name, phone: p.phone, email: p.email || '', city: p.city || '', state: p.state || '',
    businessName: p.businessName || '', type: p.type, status: p.status, mustChangePassword: !!p.mustChangePassword,
    payout: p.payout || { method: 'upi' }, payoutReady: payoutReady(p.payout),
    wallet: wallet(p.id), minWithdrawal: pr.minWithdrawal, payoutDays: pr.payoutDays, products,
    sales: db.data.partnerSales.filter((s) => s.partnerId === p.id).slice().reverse().map((s) => ({
      id: s.id, customerName: s.customerName, businessName: s.businessName, city: s.city, productName: s.productName, status: s.status,
      commission: s.status === 'won' ? round(s.commission) : 0, createdAt: s.createdAt, wonAt: s.wonAt || ''
    })),
    payouts: db.data.partnerPayouts.filter((x) => x.partnerId === p.id).slice().reverse().map((x) => ({
      id: x.id, amount: x.amount, status: x.status, reference: x.status === 'paid' ? x.reference || '' : '', note: x.publicNote || '', requestedAt: x.requestedAt, paidAt: x.paidAt || ''
    }))
  };
}

/** Public data for the partner page: per-product commission and partners shown on the website. */
export function publicProgram() {
  const pr = program();
  const products = db.data.products.filter((x) => x.status === 'published').sort((a, b) => (a.order ?? 999) - (b.order ?? 999)).map((x) => {
    const rate = rateFor(null, x.id);
    if (!rate) return null;
    return { id: x.id, name: x.name, slug: x.slug, logo: x.logo || '', icon: x.icon || 'Boxes', tagline: x.tagline || '', type: rate.type, value: rate.value, price: rate.price, perSale: commissionFor(rate) };
  }).filter(Boolean);
  const partners = pr.showPartners ? db.data.partners.filter((p) => p.status === 'active' && p.showOnSite).map((p) => ({
    id: p.id, name: p.publicName || p.businessName || p.name, city: p.city || '', state: p.state || '', logo: p.logo || '', website: p.website || '',
    blurb: p.blurb || '', type: PARTNER_TYPES.find(([k]) => k === p.type)?.[1] || ''
  })) : [];
  return {
    minWithdrawal: pr.minWithdrawal, payoutDays: pr.payoutDays, headline: pr.headline, subheadline: pr.subheadline,
    products, partners, types: PARTNER_TYPES
  };
}
