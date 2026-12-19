// /sitemap.xml and /robots.txt from published content.
import { db } from '../db/lowdb.js';
import { isLive } from './publicData.js';
import { siteUrl } from './ssr.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));

export function sitemapXml() {
  const base = siteUrl();
  const s = db.data.settings;
  const pages = s.pages || {};
  const urls = [];
  const add = (p, lastmod, priority, key) => { if (key && pages[key]?.noindex) return; urls.push({ loc: base + p, lastmod: day(lastmod), priority }); };
  add('/', null, '1.0', 'home');
  add('/products', null, '0.9', 'products');
  for (const p of db.data.products) {
    if (p.status !== 'published' || p.seo?.noindex || p.seo?.canonical || p.destination?.type === 'external') continue;
    add(`/products/${p.slug}`, p.updatedAt, p.tier === 'primary' ? '0.9' : '0.8');
  }
  add('/services', null, '0.8', 'services');
  for (const sv of db.data.services) if (sv.status === 'active' && !sv.legacy && !sv.seo?.noindex && !sv.destinationUrl) add(`/services/${sv.slug}`, sv.updatedAt, '0.7');
  const live = db.data.posts.filter((p) => isLive(p));
  if (live.length) {
    add('/insights', live[0]?.updatedAt, '0.7', 'insights');
    for (const p of live) if (!p.seo?.noindex && !p.seo?.canonical) add(`/insights/${p.slug}`, p.updatedAt, '0.6');
    for (const c of db.data.categories) if (live.some((p) => (p.categories || []).includes(c.id))) add(`/insights/category/${c.slug}`, null, '0.4');
  }
  add('/about', null, '0.6', 'about');
  add('/contact', null, '0.6', 'contact');
  add('/book-a-consultation', null, '0.5', 'consultation');
  add('/faqs', null, '0.5', 'faqs');
  if (s.partner?.enabled !== false) add('/partners', null, '0.5', 'partners');
  if (db.data.androidApps.some((a) => a.enabled && !a.legacy)) add('/android-apps', null, '0.4', 'apps');
  for (const [p, key] of [['/privacy-policy', 'privacy'], ['/terms-of-service', 'terms'], ['/cookie-policy'], ['/refund-cancellation']]) add(p, null, '0.2', key);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
}

export function robotsTxt() {
  const allow = db.data.settings?.seo?.allowIndexing !== false;
  if (!allow) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /client\nDisallow: /partner/\nDisallow: /partner$\nDisallow: /partners/verify/\nDisallow: /api/\n\nSitemap: ${siteUrl()}/sitemap.xml\n`;
}
