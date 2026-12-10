import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initDb } from './db/lowdb.js';

import adminAuthRoutes from './routes/adminAuth.routes.js';
import productsRoutes from './routes/products.routes.js';
import servicesRoutes from './routes/services.routes.js';
import androidAppsRoutes from './routes/androidApps.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import clientsRoutes from './routes/clients.routes.js';
import renewalsRoutes from './routes/renewals.routes.js';
import clientAuthRoutes from './routes/clientAuth.routes.js';
import clientRoutes from './routes/client.routes.js';
import leadsRoutes from './routes/leads.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
// Real client IPs behind nginx on the same machine (used by the lead form rate limit).
app.set('trust proxy', process.env.TRUST_PROXY || 'loopback');

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection (server stays up):', err);
});

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(compression());
app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(',') }));
app.use(express.json());
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    maxAge: '1y',
    immutable: true,
  })
);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/admin', adminAuthRoutes);
app.use('/api/admin/clients', clientsRoutes);
app.use('/api/admin/renewals', renewalsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/android-apps', androidAppsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/client', clientAuthRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/leads', leadsRoutes);

const frontendDist = path.join(__dirname, '../frontend/dist');

// ---- Old URLs → new pages (301, permanent) ----
const LEGACY_REDIRECTS = {
  '/homepage': '/',
  '/services': '/custom-development',
  '/why-choose-us': '/about',
  '/client-success': '/about',
  '/contact-us': '/contact',
  '/products/billing-os': '/products/billing-software',
  '/products/inventory-management': '/products/billing-software'
};
app.get(/^\/product-intro(\/.*)?$/, (req, res) => res.redirect(301, '/products/billing-software'));
app.get(Object.keys(LEGACY_REDIRECTS), (req, res) => {
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  res.redirect(301, LEGACY_REDIRECTS[req.path.replace(/\/$/, '')] + qs);
});

// ---- Prerendered public pages (frontend/scripts/prerender.mjs) ----
// /path and /path/ serve dist/__pages/path/index.html; trailing slashes 301 to the canonical URL.
const pagesDir = path.join(frontendDist, '__pages');
app.get(/^\/(?!api\/|__pages\/)[a-z0-9\-/]*$/, (req, res, next) => {
  if (req.path.length > 1 && req.path.endsWith('/')) {
    const clean = req.path.replace(/\/+$/, '');
    if (fs.existsSync(path.join(pagesDir, clean, 'index.html'))) return res.redirect(301, clean + (req.originalUrl.slice(req.path.length) || ''));
    return next();
  }
  const file = path.join(pagesDir, req.path === '/' ? '' : req.path, 'index.html');
  if (!file.startsWith(pagesDir) || !fs.existsSync(file)) return next();
  res.set('Cache-Control', 'no-cache');
  res.sendFile(file);
});
app.use('/__pages', (req, res) => res.status(404).end());

app.use(express.static(frontendDist, { redirect: false }));
// Routes that exist only in the browser app; anything else that reaches here is a 404
// (the app still renders its own "page not found" screen).
const SPA_ROUTES = /^\/(admin|client|lp)(\/|$)|^\/(android-apps|roi-calculator)\/?$/;
app.get(/^(?!\/api).*/, (req, res) => {
  res.status(SPA_ROUTES.test(req.path) ? 200 : 404).sendFile(path.join(frontendDist, 'index.html'));
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 4000;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Reynrel backend listening on http://localhost:${PORT}`);
  });
});
