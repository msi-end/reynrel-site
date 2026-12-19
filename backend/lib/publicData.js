// Public (published) content, shaped for the website. Used by the /api/public routes and by
// server-side rendering, so crawlers and visitors see exactly the same data.
import { customPage } from './customPages.js';
import { db } from '../db/lowdb.js';
import { renderMarkdown, headings, readingMinutes } from './markdown.js';
import { publicAgreement, publicProgram } from './partners.js';

const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name || a.title).localeCompare(String(b.name || b.title));

export function publicSettings() {
  const s = db.data.settings || {};
  const seo = s.seo || {};
  return {
    company: s.company, contact: s.contact, social: s.social, branding: s.branding, header: s.header, footer: s.footer,
    popup: s.popup, pages: s.pages || {}, trust: s.trust, partner: s.partner, consent: s.consent,
    seo: {
      siteUrl: (seo.siteUrl || '').replace(/\/+$/, ''), titleTemplate: seo.titleTemplate, defaultTitle: seo.defaultTitle,
      defaultDescription: seo.defaultDescription, defaultOgImage: seo.defaultOgImage, gaMeasurementId: seo.gaMeasurementId, metaPixelId: seo.metaPixelId || '',
      serviceAreas: seo.serviceAreas || [], sameAs: seo.sameAs || [], allowIndexing: seo.allowIndexing !== false
    }
  };
}

// ---------- Products ----------
export const isPublished = (p) => p.status === 'published';
export function productHref(p) {
  const d = p.destination || {};
  if (d.type === 'external' && d.url) return d.url;
  return `/products/${p.slug}`;
}

export function productSummary(p) {
  const d = p.destination || {};
  return {
    id: p.id, name: p.name, slug: p.slug, tagline: p.tagline || '', shortDescription: p.shortDescription || '', category: p.category || '',
    tier: p.tier || 'standard', icon: p.icon || 'Boxes', logo: p.logo || '', thumbnail: p.thumbnail || '', visual: p.visual || '',
    benefits: (p.benefits || []).slice(0, 4), features: (p.features || []).slice(0, 6), useCases: (p.useCases || []).map((u) => ({ title: u.title })),
    industries: (p.industries || []).slice(0, 6).map((u) => ({ icon: u.icon || '', title: u.title })), order: p.order ?? 999,
    href: productHref(p), external: d.type === 'external' && !!d.url, newTab: !!d.newTab, hard: d.type === 'html',
    cta: p.cta || {}
  };
}

export const listProducts = () => db.data.products.filter(isPublished).sort(byOrder).map(productSummary);

export function getProduct(slug) {
  const p = db.data.products.find((x) => x.slug === slug && isPublished(x));
  if (!p) return null;
  const { createdAt, legacy, updatedBy, ...rest } = p; // eslint-disable-line no-unused-vars
  // A custom page's manifest colour applies when no colour is set in the admin.
  const d = p.destination || {};
  const manifestColor = ['react', 'html'].includes(d.type) ? customPage(d.page)?.primaryColor : '';
  return {
    ...rest,
    shell: { ...(p.shell || {}), primary: p.shell?.primary || manifestColor || '' },
    href: productHref(p),
    fullDescriptionHtml: renderMarkdown(p.fullDescription),
    sections: (p.sections || []).filter((s) => s.enabled !== false).map((s) => (s.type === 'intro' ? { ...s, bodyHtml: renderMarkdown(s.body || p.fullDescription) } : s))
  };
}

// ---------- Services ----------
const isActive = (s) => s.status === 'active' && !s.legacy;
export function serviceSummary(s) {
  return { id: s.id, name: s.name, slug: s.slug, summary: s.summary || '', icon: s.icon || 'Briefcase', image: s.image || '', order: s.order ?? 999, href: s.destinationUrl || `/services/${s.slug}`, external: /^https?:/.test(s.destinationUrl || '') };
}
export const listServices = () => db.data.services.filter(isActive).sort(byOrder).map(serviceSummary);
export function getService(slug) {
  const s = db.data.services.find((x) => x.slug === slug && isActive(x));
  if (!s) return null;
  return { ...serviceSummary(s), description: s.description || '', descriptionHtml: renderMarkdown(s.description), features: s.features || [], delivery: s.delivery || {}, faqs: s.faqs || [], cta: s.cta || {}, seo: s.seo || {}, updatedAt: s.updatedAt };
}

// ---------- Blog ----------
export function isLive(p, at = Date.now()) {
  if (p.status === 'published') return true;
  return p.status === 'scheduled' && p.publishAt && new Date(p.publishAt).getTime() <= at;
}
const catRef = (id) => { const c = db.data.categories.find((x) => x.id === id); return c ? { name: c.name, slug: c.slug } : null; };
export function postSummary(p) {
  return {
    id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt || '', coverImage: p.coverImage || '', coverAlt: p.coverAlt || '',
    categories: (p.categories || []).map(catRef).filter(Boolean), tags: p.tags || [],
    publishedAt: p.publishAt || p.publishedAt || p.createdAt, updatedAt: p.updatedAt, readingMinutes: readingMinutes(p.content),
    author: { name: p.author?.name || '' }
  };
}
const livePosts = () => db.data.posts.filter((p) => isLive(p)).sort((a, b) => new Date(b.publishAt || b.publishedAt || b.createdAt) - new Date(a.publishAt || a.publishedAt || a.createdAt));

export function listPosts({ category, tag, limit } = {}) {
  let posts = livePosts();
  if (category) {
    const c = db.data.categories.find((x) => x.slug === category);
    if (!c) return null;
    posts = posts.filter((p) => (p.categories || []).includes(c.id));
  }
  if (tag) posts = posts.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === tag.toLowerCase()));
  posts = posts.map(postSummary);
  return limit ? posts.slice(0, limit) : posts;
}

export function getPost(slug) {
  const p = db.data.posts.find((x) => x.slug === slug && isLive(x));
  if (!p) return null;
  const related = livePosts().filter((x) => x.id !== p.id && (x.categories || []).some((c) => (p.categories || []).includes(c))).slice(0, 3).map(postSummary);
  return {
    ...postSummary(p), contentHtml: renderMarkdown(p.content), toc: headings(p.content).filter((h) => h.level <= 3),
    author: p.author || {}, references: p.references || [], faqs: p.faqs || [], seo: p.seo || {}, related
  };
}

export function listCategories() {
  const live = livePosts();
  return db.data.categories.slice().sort(byOrder).map((c) => ({ name: c.name, slug: c.slug, description: c.description || '', count: live.filter((p) => (p.categories || []).includes(c.id)).length }));
}

export function getCategory(slug) {
  const c = db.data.categories.find((x) => x.slug === slug);
  if (!c) return null;
  return { category: { name: c.name, slug: c.slug, description: c.description || '' }, posts: listPosts({ category: slug }) };
}

// ---------- Android apps ----------
export const listApps = () => db.data.androidApps.filter((a) => a.enabled && !a.legacy).sort(byOrder).map((a) => ({
  id: a.id, name: a.name, shortDescription: a.shortDescription || '', fullDescriptionHtml: renderMarkdown(a.fullDescription), icon: a.icon || '',
  featureGraphic: a.featureGraphic || '', screenshots: a.screenshots || [], playStoreUrl: a.playStoreUrl || '', category: a.category || '', version: a.version || '', product: a.product || ''
}));

// ---------- Everything the header, footer and popup need ----------
export function siteData() {
  return { settings: publicSettings(), products: listProducts(), services: listServices(), latestPosts: listPosts({ limit: 3 }), categories: listCategories().filter((c) => c.count > 0) };
}

/** Resolve a public API path (as used by the website) to data, or null when not found. */
export function resolvePublic(rawPath) {
  const [p, qs = ''] = String(rawPath).split('?');
  const q = Object.fromEntries(new URLSearchParams(qs));
  const parts = p.replace(/^\/+|\/+$/g, '').split('/');
  const [a, b] = parts;
  if (parts.length > 2) return null;
  switch (a) {
    case 'site': return b ? null : siteData();
    case 'products': return b ? getProduct(b) : listProducts();
    case 'services': return b ? getService(b) : listServices();
    case 'posts': return b ? getPost(b) : listPosts({ category: q.category, tag: q.tag, limit: Number(q.limit) || undefined });
    case 'categories': return b ? getCategory(b) : listCategories();
    case 'apps': return b ? null : listApps();
    case 'partner-program': return b || db.data.settings?.partner?.enabled === false ? null : publicProgram();
    case 'partner-terms': return b || db.data.settings?.partner?.enabled === false ? null : publicAgreement();
    default: return null;
  }
}
