import 'dotenv/config';
import './lib/asyncErrors.js';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db, initDb } from './db/lowdb.js';

import adminAuthRoutes from './routes/adminAuth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import publicRoutes from './routes/public.routes.js';
import clientsRoutes from './routes/clients.routes.js';
import renewalsRoutes from './routes/renewals.routes.js';
import clientAuthRoutes from './routes/clientAuth.routes.js';
import clientRoutes from './routes/client.routes.js';
import leadsRoutes from './routes/leads.routes.js';
import { renderPage, renderHtmlProduct, ssrAvailable, FRONTEND_DIST } from './lib/ssr.js';
import { customHtmlFile } from './lib/customPages.js';
import { sitemapXml, robotsTxt } from './lib/sitemap.js';
import { scheduleDailyBackup } from './lib/backup.js';
import { publicSettings } from './lib/publicData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
// Real client IPs behind nginx on the same machine (used by rate limits).
app.set('trust proxy', process.env.TRUST_PROXY || 'loopback');

process.on('unhandledRejection', (err) => console.error('Unhandled rejection (server stays up):', err));

// Security headers for every response.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

const corsOrigin = process.env.CORS_ORIGIN || '';
if (corsOrigin) app.use('/api', cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(',') }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));

// Uploaded files: images and PDFs only (checked on upload), served with long cache.
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '1y', immutable: true, index: false,
  setHeaders: (res) => res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox")
}));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/public', publicRoutes);
app.get('/api/settings', (req, res) => res.json(publicSettings())); // used by older pages
app.use('/api/leads', leadsRoutes);
app.use('/api/admin', adminAuthRoutes);
app.use('/api/admin/clients', clientsRoutes);
app.use('/api/admin/renewals', renewalsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/client', clientAuthRoutes);
app.use('/api/client', clientRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---- SEO files
app.get('/sitemap.xml', (req, res) => res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(sitemapXml()));
app.get('/robots.txt', (req, res) => res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(robotsTxt()));

// ---- Redirects managed in Admin → Redirects (old URLs → new pages)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const p = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;
  const r = db.data.redirects.find((x) => x.enabled !== false && x.from === p);
  if (r) {
    r.hits = (r.hits || 0) + 1;
    const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    return res.redirect(Number(r.code) === 302 ? 302 : 301, r.to + (r.to.includes('?') ? '' : qs));
  }
  next();
});
app.get(/^\/product-intro(\/.*)?$/, (req, res) => res.redirect(301, '/products/billing-software'));

app.get(/\/index\.html$/, (req, res) => res.redirect(301, req.path.replace(/index\.html$/, '') || '/'));

// ---- Built assets (hashed file names: cache for a year)
app.use('/assets', express.static(path.join(FRONTEND_DIST, 'assets'), { maxAge: '1y', immutable: true, index: false, fallthrough: true }));

// ---- Products with their own destination: external URL or custom HTML page
app.get(/^\/products\/([a-z0-9-]+)\/?$/, async (req, res, next) => {
  const p = db.data.products.find((x) => x.slug === req.params[0] && x.status === 'published');
  const d = p?.destination || {};
  if (d.type === 'external' && d.url) return res.redirect(302, d.url);
  if (d.type === 'html') {
    if (req.path.endsWith('/')) return res.redirect(301, req.path.slice(0, -1));
    const file = customHtmlFile(d.page);
    if (!file) return next();
    res.set('Cache-Control', 'no-cache');
    return res.type('html').send(await renderHtmlProduct(file, p));
  }
  next();
});

// ---- Other static files (favicon, images, custom product assets). index.html is never served
// from here: pages are server-rendered below.
app.use(express.static(FRONTEND_DIST, { index: false, redirect: false, maxAge: '1h' }));

// Routes that exist only in the browser app (admin, client portal, ad landing pages).
const SPA_ONLY = /^\/(admin|client)(\/|$)/;
const shellHtml = () => path.join(FRONTEND_DIST, 'index.html');

app.get(/^(?!\/api\/).*/, async (req, res, next) => {
  if (!fs.existsSync(shellHtml())) return res.status(503).send('Website build not found. Run npm run build in frontend/.');
  if (SPA_ONLY.test(req.path) || !ssrAvailable()) {
    res.set('Cache-Control', 'no-cache');
    return res.status(SPA_ONLY.test(req.path) ? 200 : 404).sendFile(shellHtml());
  }
  if (req.path.length > 1 && req.path.endsWith('/')) {
    return res.redirect(301, req.path.replace(/\/+$/, '') + (req.originalUrl.slice(req.path.length) || ''));
  }
  try {
    const out = await renderPage(req.path);
    if (!out) return next();
    if (out.redirect) return res.redirect(out.status, out.redirect);
    res.set('Cache-Control', 'no-cache');
    res.status(out.status).type('html').send(out.html);
  } catch (err) {
    console.error('SSR failed for', req.path, err);
    res.set('Cache-Control', 'no-cache');
    res.status(200).sendFile(shellHtml()); // the browser app still renders the page
  }
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.status === 400 || err.errors) return res.status(400).json({ error: err.message, errors: err.errors });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'File is larger than 5 MB.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  console.error(err);
  res.status(err.status && err.status < 500 ? err.status : 500).json({ error: err.status && err.status < 500 ? err.message : 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
initDb().then(() => {
  scheduleDailyBackup();
  app.listen(PORT, () => console.log(`Reyven Technologies backend listening on http://localhost:${PORT}`));
});
