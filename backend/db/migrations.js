// Schema migrations for db.json. Each step runs once, in order; a backup of db.json is taken
// before the first pending step. See docs/MIGRATION.md.
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { backupDb } from '../lib/backup.js';
import { comparePassword } from '../utils/password.js';
import { DEFAULT_SETTINGS, SEED_REDIRECTS } from './seed/settings.js';
import { SEED_SERVICES } from './seed/services.js';
import { SEED_CATEGORIES, SEED_POSTS } from './seed/blog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const now = () => new Date().toISOString();
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Deep merge: values in `over` win, missing keys come from `base`. Arrays are replaced. */
export function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? structuredClone(base) : over;
  const out = { ...structuredClone(base) };
  for (const [k, v] of Object.entries(over)) out[k] = isObj(v) && isObj(base[k]) ? deepMerge(base[k], v) : v;
  return out;
}

const steps = [
  {
    version: 2,
    name: 'Reyven Technologies CMS: products, services, blog, settings, roles',
    run(d) {
      const t = now();
      // Settings: old flat contact fields move into settings.contact / settings.social.
      const old = d.settings || {};
      const settings = deepMerge(DEFAULT_SETTINGS, isObj(old.company) ? old : {});
      for (const k of ['address', 'email', 'phone', 'whatsappNumber', 'businessHours']) if (old[k]) settings.contact[k] = old[k];
      if (isObj(old.socialLinks)) for (const k of ['linkedin', 'instagram', 'facebook', 'youtube']) if (old.socialLinks[k]) settings.social[k] = old.socialLinks[k];
      d.settings = settings;

      // Products: the previous catalogue is kept but archived; the new catalogue is added.
      const seedProducts = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'products.json'), 'utf8'));
      for (const p of d.products) {
        if (p.legacy || p.sections) continue;
        let slug = p.slug || String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (seedProducts.some((s) => s.slug === slug)) slug = `${slug}-legacy`;
        Object.assign(p, { slug, status: 'archived', legacy: true, shortDescription: p.shortDescription || p.description || '', destination: { type: 'cms' } });
      }
      for (const s of seedProducts) {
        if (d.products.some((p) => p.slug === s.slug)) continue;
        d.products.push({ id: nanoid(), ...s, createdAt: t, updatedAt: t, publishedAt: t });
      }

      // Services: old entries (with placeholder USD prices) are deactivated, new ones added.
      for (const s of d.services) {
        if (s.legacy !== undefined || s.slug) continue;
        Object.assign(s, { name: s.title || s.name, slug: `legacy-${nanoid(6).toLowerCase()}`, summary: s.description || '', status: 'inactive', legacy: true });
      }
      for (const s of SEED_SERVICES) if (!d.services.some((x) => x.slug === s.slug)) d.services.push({ id: nanoid(), ...s, createdAt: t, updatedAt: t });

      // Android apps: seeded examples had invented ratings and download counts. Hide them.
      for (const a of d.androidApps || []) {
        if (a.enabled !== undefined) continue;
        Object.assign(a, { enabled: false, legacy: true, fullDescription: a.description || '', shortDescription: String(a.description || '').slice(0, 80) });
        delete a.rating; delete a.downloads;
      }

      // Leads: richer statuses, notes, assignment, lead type.
      for (const l of d.leads) {
        if (l.status === 'closed') { l.status = 'converted'; (l.notes ||= []).push({ id: nanoid(8), text: 'Status migrated from "closed".', author: 'system', at: t }); }
        l.notes ||= [];
        l.assignedTo ||= '';
        l.type ||= /partner/.test(l.source || '') ? 'partner' : /demo|product/.test(l.source || '') ? 'product' : 'general';
        l.company ||= '';
      }

      // Users: every existing account becomes an administrator.
      for (const a of d.admins) {
        a.role ||= 'admin';
        if (a.active === undefined) a.active = true;
        a.tokenVersion ||= 0;
        a.name ||= a.username;
        if (a.mustChangePassword === undefined) a.mustChangePassword = comparePassword('admin123', a.passwordHash);
      }

      if (!d.categories.length) d.categories = SEED_CATEGORIES.map((c) => ({ id: nanoid(), ...c, createdAt: t, updatedAt: t }));
      const catId = (slug) => d.categories.find((c) => c.slug === slug)?.id;
      for (const p of SEED_POSTS) {
        if (d.posts.some((x) => x.slug === p.slug)) continue;
        d.posts.push({ id: nanoid(), ...p, categories: p.categories.map(catId).filter(Boolean), createdAt: t, updatedAt: t });
      }
      for (const r of SEED_REDIRECTS) if (!d.redirects.some((x) => x.from === r.from)) d.redirects.push({ id: nanoid(), ...r, hits: 0, createdAt: t, updatedAt: t });
    }
  },
  {
    version: 3,
    name: 'DocGen moves to Other products (after Construction Management)',
    run(d) {
      // Only touch DocGen if its placement was never changed in the admin.
      const p = (d.products || []).find((x) => x.slug === 'docgen');
      if (!p || (p.tier && p.tier !== 'standard')) return;
      p.tier = 'other';
      if (p.order === 3) p.order = 11;
      p.updatedAt = now();
    }
  },
  {
    version: 4,
    name: 'Customers module replaces the client portal; Android apps and renewal requests removed',
    run(d) {
      // Customers no longer sign in: drop password hashes and fold custom fields into notes.
      for (const c of d.clients || []) {
        delete c.passwordHash;
        const extra = (c.customFields || []).filter((f) => f && f.label).map((f) => `${f.label}: ${f.value || ''}`);
        if (extra.length) c.notes = [c.notes, ...extra].filter(Boolean).join('\n');
        delete c.customFields;
        c.updatedAt ||= c.createdAt || now();
      }
      // Old subscription fields → licence fields used by Admin → Customers.
      for (const s of d.subscriptions || []) {
        if (s.productName === undefined) s.productName = s.itemName || '';
        if (s.productId === undefined) s.productId = s.itemType === 'product' && s.itemId ? s.itemId : '';
        if (s.amount === undefined) s.amount = Number(s.planAmount) || 0;
        if (s.startDate === undefined) s.startDate = String(s.planStartDate || '').slice(0, 10);
        if (s.endDate === undefined) s.endDate = String(s.planEndDate || '').slice(0, 10);
        for (const k of ['itemType', 'itemId', 'itemName', 'planAmount', 'planStartDate', 'planEndDate', 'status']) delete s[k];
      }
      // The pre-migration backup keeps these if they are ever needed.
      delete d.renewalRequests;
      delete d.androidApps;
      if (Array.isArray(d.redirects) && !d.redirects.some((r) => r.from === '/android-apps')) {
        d.redirects.push({ id: nanoid(), from: '/android-apps', to: '/services/android-app-development', code: '301', enabled: true, note: 'Removed Android apps page', hits: 0, createdAt: now(), updatedAt: now() });
      }
    }
  }
];

export async function runMigrations(db, { fresh } = {}) {
  const d = db.data;
  const pending = steps.filter((s) => s.version > (d.schemaVersion || 0));
  if (!pending.length) return;
  if (!fresh) {
    const file = backupDb(`pre-v${pending[0].version}`);
    if (file) console.log(`Backed up db.json to backups/${file}`);
  }
  for (const s of pending) {
    s.run(d);
    d.schemaVersion = s.version;
    console.log(`Migrated database to v${s.version}: ${s.name}`);
  }
}
