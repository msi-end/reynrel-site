// Admin API (mounted at /api/admin). Every route checks the signed-in user's role.
import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { requirePerm, requireAdmin } from '../middleware/auth.js';
import { cmsRouter } from './cms.routes.js';
import {
  PRODUCT_SCHEMA, SERVICE_SCHEMA, POST_SCHEMA, CATEGORY_SCHEMA, APP_SCHEMA, REDIRECT_SCHEMA,
  SETTINGS_SCHEMAS, PAGE_SEO_SCHEMA, ROLES, LEAD_STATUSES, can
} from '../../shared/cms-schema.js';
import { validate, ValidationError } from '../lib/validate.js';
import { audit } from '../lib/audit.js';
import { contentChanged } from '../lib/content.js';
import { listCustomPages, customPage } from '../lib/customPages.js';
import { saveMedia, deleteMediaFile, MAX_BYTES } from '../lib/media.js';
import { backupDb, listBackups, BACKUP_DIR } from '../lib/backup.js';
import { hashPassword } from '../utils/password.js';
import { CORE_PAGES } from '../db/seed/settings.js';
import leadsAdmin from './leadsAdmin.routes.js';

const router = Router();
const now = () => new Date().toISOString();

// ---------- Products ----------
router.get('/custom-pages', requirePerm('products'), (req, res) => res.json(listCustomPages()));

router.use('/products', cmsRouter({
  collection: 'products', schema: PRODUCT_SCHEMA, perm: 'products',
  defaults: { status: 'draft', tier: 'standard', destination: { type: 'cms' }, shell: { header: true, footer: true } },
  beforeSave(data, prev) {
    const d = data.destination || {};
    d.type ||= 'cms';
    if (d.type === 'external' && !/^https?:\/\//.test(d.url || '')) throw new ValidationError({ 'destination.url': 'Enter the full external URL, starting with https://' });
    if (d.type === 'react' || d.type === 'html') {
      const page = customPage(d.page);
      if (!page) throw new ValidationError({ 'destination.page': 'Choose a custom page that exists in frontend/src/products (create one with npm run create:product).' });
      if (page.type !== d.type) throw new ValidationError({ 'destination.page': `That folder contains a ${page.type.toUpperCase()} page.` });
    }
    data.destination = d;
    if (data.status === 'published' && prev?.status !== 'published') data.publishedAt = now();
  }
}));

// ---------- Services, categories, apps, redirects ----------
router.use('/services', cmsRouter({ collection: 'services', schema: SERVICE_SCHEMA, perm: 'services', defaults: { status: 'inactive' } }));
router.use('/categories', cmsRouter({
  collection: 'categories', schema: CATEGORY_SCHEMA, perm: 'categories',
  afterDelete(c) { for (const p of db.data.posts) p.categories = (p.categories || []).filter((id) => id !== c.id); }
}));
router.use('/apps', cmsRouter({ collection: 'androidApps', schema: APP_SCHEMA, perm: 'apps', unique: [] }));
router.use('/redirects', cmsRouter({
  collection: 'redirects', schema: REDIRECT_SCHEMA, perm: 'redirects', unique: ['from'], titleKey: 'from', defaults: { code: '301', enabled: true },
  beforeSave(data) {
    data.from = '/' + String(data.from).replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+/, '').replace(/\/+$/, '');
    if (!/^\/[\w\-./~%]*$/.test(data.from)) throw new ValidationError({ from: 'Use a path such as /old-page' });
    if (/^\/(api|admin|uploads|assets)(\/|$)/.test(data.from)) throw new ValidationError({ from: 'This path cannot be redirected.' });
    if (data.to.replace(/\/$/, '') === data.from) throw new ValidationError({ to: 'A page cannot redirect to itself.' });
  }
}));

// ---------- Blog ----------
router.use('/posts', cmsRouter({
  collection: 'posts', schema: POST_SCHEMA, perm: 'posts', titleKey: 'title', defaults: { status: 'draft' },
  beforeSave(data, prev) {
    if (['published', 'scheduled'].includes(data.status) && !data.factChecked) {
      throw new ValidationError({ factChecked: 'Fact-check the article and tick "Fact-checked and approved" before publishing.' });
    }
    if (data.status === 'scheduled' && !data.publishAt) throw new ValidationError({ publishAt: 'Choose when the article should go live.' });
    if (data.status === 'published' && prev?.status !== 'published') data.publishedAt = now();
    const cats = new Set(db.data.categories.map((c) => c.id));
    data.categories = (data.categories || []).filter((id) => cats.has(id));
  }
}));

// Tags are stored on articles; this lists them with counts and renames/merges or removes them.
router.get('/tags', requirePerm('categories'), (req, res) => {
  const counts = {};
  for (const p of db.data.posts) for (const t of p.tags || []) counts[t] = (counts[t] || 0) + 1;
  res.json(Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));
});
router.put('/tags', requirePerm('categories'), async (req, res) => {
  const from = String(req.body?.from || '').trim();
  const to = String(req.body?.to || '').trim().slice(0, 40);
  if (!from) throw new ValidationError({ from: 'Tag required' });
  for (const p of db.data.posts) {
    if (!(p.tags || []).includes(from)) continue;
    p.tags = [...new Set(p.tags.map((t) => (t === from ? to : t)).filter(Boolean))];
  }
  audit(req, to ? 'rename' : 'delete', 'tags', '', to ? `${from} → ${to}` : from);
  await db.write();
  contentChanged();
  res.json({ ok: true });
});

// ---------- Media library ----------
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 10 } });
router.get('/media', requirePerm('media'), (req, res) => res.json(db.data.media.slice().reverse()));
router.post('/media', requirePerm('media'), upload.array('files', 10), async (req, res) => {
  const saved = [];
  for (const f of req.files || []) {
    const m = saveMedia(f.buffer, f.originalname);
    const item = { ...m, alt: '', uploadedBy: req.admin.username, createdAt: now() };
    db.data.media.push(item);
    saved.push(item);
    audit(req, 'upload', 'media', item.id, item.originalName);
  }
  await db.write();
  res.status(201).json(saved);
});
router.put('/media/:id', requirePerm('media'), async (req, res) => {
  const m = db.data.media.find((x) => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  m.alt = String(req.body?.alt || '').trim().slice(0, 200);
  await db.write();
  res.json(m);
});
router.delete('/media/:id', requirePerm('media'), async (req, res) => {
  const idx = db.data.media.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const [m] = db.data.media.splice(idx, 1);
  deleteMediaFile(m.url);
  audit(req, 'delete', 'media', m.id, m.originalName);
  await db.write();
  res.status(204).end();
});

// ---------- Leads & partner inquiries ----------
router.use('/leads', leadsAdmin);

// ---------- Settings ----------
router.get('/settings', requirePerm('dashboard'), (req, res) => res.json(db.data.settings));
router.put('/settings/:section', requireAdmin, async (req, res) => {
  const schema = SETTINGS_SCHEMAS[req.params.section];
  if (!schema) return res.status(404).json({ error: 'Unknown settings section' });
  const data = validate(schema, req.body);
  if (req.params.section === 'header') data.items = (data.items || []).map((i) => ({ ...i, id: i.id || nanoid(6) }));
  if (req.params.section === 'seo' && data.siteUrl && !/^https?:\/\//.test(data.siteUrl)) throw new ValidationError({ siteUrl: 'Enter the full address, e.g. https://reyven.in' });
  db.data.settings[req.params.section] = data;
  audit(req, 'update', 'settings', req.params.section, schema.label);
  await db.write();
  contentChanged();
  res.json(db.data.settings);
});

// Website pages: SEO overrides for core pages (editors may change these).
router.get('/pages', requirePerm('pages'), (req, res) => res.json(CORE_PAGES.map(([key, p, label]) => ({ key, path: p, label, ...(db.data.settings.pages?.[key] || {}) }))));
router.put('/pages/:key', requirePerm('pages'), async (req, res) => {
  if (!CORE_PAGES.some(([k]) => k === req.params.key)) return res.status(404).json({ error: 'Unknown page' });
  db.data.settings.pages ||= {};
  db.data.settings.pages[req.params.key] = validate(PAGE_SEO_SCHEMA, req.body);
  audit(req, 'update', 'pages', req.params.key);
  await db.write();
  contentChanged();
  res.json(db.data.settings.pages[req.params.key]);
});

// ---------- Users ----------
const publicUser = (u) => ({ id: u.id, username: u.username, name: u.name || '', email: u.email || '', role: u.role, active: u.active !== false, mustChangePassword: !!u.mustChangePassword, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt || '' });
const userInput = (b, creating) => {
  const errors = {};
  const out = {
    username: String(b.username || '').trim().toLowerCase().slice(0, 40), name: String(b.name || '').trim().slice(0, 80),
    email: String(b.email || '').trim().toLowerCase().slice(0, 150), role: String(b.role || ''), active: b.active !== false
  };
  if (creating && !/^[a-z0-9._-]{3,40}$/.test(out.username)) errors.username = 'Use 3–40 letters, numbers, dots, dashes or underscores.';
  if (!ROLES[out.role]) errors.role = 'Choose a role.';
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(out.email)) errors.email = 'Enter a valid email.';
  if (b.password !== undefined && b.password !== '' && String(b.password).length < 10) errors.password = 'Use at least 10 characters.';
  if (creating && !b.password) errors.password = 'Set a password.';
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return out;
};
const otherActiveAdmins = (id) => db.data.admins.filter((a) => a.id !== id && a.role === 'admin' && a.active !== false).length;

router.get('/users', requireAdmin, (req, res) => res.json(db.data.admins.map(publicUser)));
router.post('/users', requireAdmin, async (req, res) => {
  const u = userInput(req.body || {}, true);
  if (db.data.admins.some((a) => a.username === u.username)) throw new ValidationError({ username: 'This username is taken.' });
  const user = { id: nanoid(), ...u, passwordHash: hashPassword(String(req.body.password)), tokenVersion: 0, mustChangePassword: true, createdAt: now() };
  db.data.admins.push(user);
  audit(req, 'create', 'users', user.id, `${user.username} (${user.role})`);
  await db.write();
  res.status(201).json(publicUser(user));
});
router.put('/users/:id', requireAdmin, async (req, res) => {
  const user = db.data.admins.find((a) => a.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const u = userInput({ ...req.body, username: user.username }, false);
  const demoting = user.role === 'admin' && (u.role !== 'admin' || !u.active);
  if (demoting && !otherActiveAdmins(user.id)) throw new ValidationError({ role: 'At least one active administrator is required.' });
  const roleChanged = u.role !== user.role || u.active !== (user.active !== false);
  Object.assign(user, { name: u.name, email: u.email, role: u.role, active: u.active, updatedAt: now() });
  if (req.body.password) { user.passwordHash = hashPassword(String(req.body.password)); user.mustChangePassword = true; }
  if (roleChanged || req.body.password) user.tokenVersion = (user.tokenVersion || 0) + 1; // signs the user out
  audit(req, 'update', 'users', user.id, `${user.username} (${user.role}${user.active ? '' : ', inactive'})`);
  await db.write();
  res.json(publicUser(user));
});
router.delete('/users/:id', requireAdmin, async (req, res) => {
  const user = db.data.admins.find((a) => a.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  if (user.id === req.admin.id) throw new ValidationError({ id: 'You cannot delete your own account.' });
  if (user.role === 'admin' && !otherActiveAdmins(user.id)) throw new ValidationError({ id: 'At least one active administrator is required.' });
  db.data.admins = db.data.admins.filter((a) => a.id !== user.id);
  for (const l of db.data.leads) if (l.assignedTo === user.id) l.assignedTo = '';
  audit(req, 'delete', 'users', user.id, user.username);
  await db.write();
  res.status(204).end();
});
// Names for lead assignment (available to sales users too).
router.get('/team', requirePerm('leads'), (req, res) => res.json(db.data.admins.filter((a) => a.active !== false).map((a) => ({ id: a.id, name: a.name || a.username, role: a.role }))));

// Counts shown next to menu items (only what the signed-in user may open).
router.get('/badges', requirePerm('dashboard'), (req, res) => {
  const r = (perm) => can(req.admin.role, perm);
  res.json({
    leads: r('leads') ? db.data.leads.filter((l) => l.status === 'new').length : 0,
    applications: r('partners') ? db.data.partners.filter((p) => p.status === 'applied' || p.status === 'verifying').length : 0,
    referrals: r('partners') ? db.data.partnerSales.filter((s) => s.status === 'new').length : 0,
    payouts: r('*') ? db.data.partnerPayouts.filter((p) => p.status === 'requested').length : 0
  });
});

// ---------- Dashboard ----------
router.get('/dashboard', requirePerm('dashboard'), (req, res) => {
  const leads = db.data.leads;
  const since = Date.now() - 30 * 864e5;
  const count = (fn) => leads.filter(fn).length;
  res.json({
    leads: {
      total: leads.length, new: count((l) => l.status === 'new'), converted: count((l) => l.status === 'converted'),
      last30: count((l) => new Date(l.createdAt).getTime() > since), partners: count((l) => l.type === 'partner'),
      bySource: Object.entries(leads.reduce((a, l) => ((a[l.source || 'unknown'] = (a[l.source || 'unknown'] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 8)
    },
    recentLeads: leads.slice(-8).reverse().map((l) => ({ id: l.id, name: l.name, company: l.company, type: l.type, status: l.status, source: l.source, createdAt: l.createdAt })),
    products: { published: db.data.products.filter((p) => p.status === 'published').length, draft: db.data.products.filter((p) => p.status === 'draft').length },
    services: { active: db.data.services.filter((s) => s.status === 'active' && !s.legacy).length },
    posts: {
      published: db.data.posts.filter((p) => p.status === 'published').length, drafts: db.data.posts.filter((p) => ['draft', 'review'].includes(p.status)).length,
      recent: db.data.posts.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5).map((p) => ({ id: p.id, title: p.title, status: p.status, updatedAt: p.updatedAt }))
    },
    analyticsConnected: !!db.data.settings.seo?.gaMeasurementId,
    statuses: LEAD_STATUSES
  });
});

// ---------- Audit log & backups (administrators) ----------
router.get('/audit', requireAdmin, (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const all = db.data.auditLogs.slice().reverse();
  res.json({ total: all.length, items: all.slice((page - 1) * 50, page * 50) });
});
router.get('/backups', requireAdmin, (req, res) => res.json(listBackups()));
router.post('/backups', requireAdmin, async (req, res) => {
  await db.write();
  const name = backupDb('manual');
  audit(req, 'create', 'backups', '', name);
  await db.write();
  res.status(201).json({ name });
});
router.get('/backups/:name', requireAdmin, (req, res) => {
  const name = req.params.name;
  if (!/^db-[\w-]+\.json$/.test(name)) return res.status(400).json({ error: 'Invalid name' });
  const file = path.join(BACKUP_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Not found' });
  audit(req, 'download', 'backups', '', name);
  res.download(file);
});

export default router;
