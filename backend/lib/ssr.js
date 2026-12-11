// Server-side rendering of the public website. The React app is built twice (`npm run build`
// in frontend/): a browser bundle in dist/ and a server bundle in dist-ssr/. Each request for
// a public page is rendered here with the current published content, so pages and products
// added in the admin panel are complete HTML for search engines without a rebuild.
import { customPage } from './customPages.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { siteData, resolvePublic } from './publicData.js';
import { onContentChange } from './content.js';
import { db } from '../db/lowdb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const FRONTEND_DIST = path.join(__dirname, '../../frontend/dist');
const SSR_ENTRY = path.join(__dirname, '../../frontend/dist-ssr/entry-server.js');
const MANIFEST = path.join(FRONTEND_DIST, '.vite/manifest.json');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

let mod = null;
let shell = null;
let shellMtime = 0;

// The server bundle is imported once (no cache-busting query: custom page chunks import it by its
// plain URL and must share its React contexts). Restart the backend after a new frontend build.
let loading = null;

// Development mode: pages are rendered from the source files through Vite (see devServer.js).
let dev = null;
const prepared = new WeakSet();
export const useDevServer = (vite) => { dev = vite; };
export const fixStack = (err) => { if (dev && err instanceof Error) dev.ssrFixStacktrace(err); };

async function load() {
  if (dev) {
    const m = await dev.ssrLoadModule('/src/site/entry-server.jsx');
    if (!prepared.has(m)) { await m.prepare?.(); prepared.add(m); }
    return m;
  }
  if (mod) return mod;
  if (!fs.existsSync(SSR_ENTRY)) return null;
  loading ||= (async () => {
    const m = await import(pathToFileURL(SSR_ENTRY).href);
    await m.prepare?.();
    mod = m;
    return m;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

const stripHead = (html) => html
      .replace(/<title>[\s\S]*?<\/title>\s*/, '')
      .replace(/<meta name="description"[^>]*>\s*/, '')
      .replace(/<meta name="robots"[^>]*>\s*/, '')
      .replace(/<link rel="canonical"[^>]*>\s*/, '')
      .replace(/<meta property="og:[^"]+"[^>]*>\s*/g, '')
      .replace(/<meta name="twitter:[^"]+"[^>]*>\s*/g, '');

// Development: stylesheets as <link>s so server-rendered pages are styled before scripts run.
const DEV_CSS = '<link rel="stylesheet" href="/src/styles/tailwind.css" />\n    <link rel="stylesheet" href="/src/styles/index.css" />\n  </head>';

async function template(url) {
  if (dev) {
    const raw = fs.readFileSync(path.join(dev.config.root, 'index.html'), 'utf8');
    return dev.transformIndexHtml(url, stripHead(raw).replace('</head>', DEV_CSS));
  }
  const file = path.join(FRONTEND_DIST, 'index.html');
  const m = fs.statSync(file).mtimeMs;
  if (!shell || m !== shellMtime) {
    shell = stripHead(fs.readFileSync(file, 'utf8'));
    shellMtime = m;
  }
  return shell;
}

/** The browser-only app shell (admin panel, client portal, fallback when rendering fails). */
export async function appShell(url) {
  if (dev) return dev.transformIndexHtml(url, fs.readFileSync(path.join(dev.config.root, 'index.html'), 'utf8'));
  const file = path.join(FRONTEND_DIST, 'index.html');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

export const ssrAvailable = () => !!dev || (fs.existsSync(SSR_ENTRY) && fs.existsSync(path.join(FRONTEND_DIST, 'index.html')));

// ---- Colours from Admin → Theme & branding, as CSS variables used by Tailwind's rv-* colours.
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (hex, to, w) => { const a = rgb(hex); const b = rgb(to); return a.map((v, i) => Math.round(v * (1 - w) + b[i] * w)); };
export function paletteCss(colors = {}) {
  const out = [];
  if (/^#[0-9a-f]{6}$/i.test(colors.primary || '')) out.push(`--rv-blue:${rgb(colors.primary).join(' ')}`, `--rv-blue-dark:${mix(colors.primary, '#000000', 0.18).join(' ')}`, `--rv-blue-soft:${mix(colors.primary, '#ffffff', 0.92).join(' ')}`);
  if (/^#[0-9a-f]{6}$/i.test(colors.accent || '')) out.push(`--rv-violet:${rgb(colors.accent).join(' ')}`, `--rv-violet-soft:${mix(colors.accent, '#ffffff', 0.93).join(' ')}`);
  if (/^#[0-9a-f]{6}$/i.test(colors.navy || '')) out.push(`--rv-night:${mix(colors.navy, '#000000', 0.25).join(' ')}`, `--rv-navy:${rgb(colors.navy).join(' ')}`);
  return out.join(';');
}

function headFor(seo, settings) {
  const s = settings.seo || {};
  const indexable = s.allowIndexing !== false && !seo.noindex;
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    seo.description && `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'}" />`,
    seo.url && `<link rel="canonical" href="${esc(seo.url)}" />`,
    seo.keywords && `<meta name="keywords" content="${esc(seo.keywords)}" />`,
    `<meta property="og:site_name" content="${esc(settings.company?.name || 'Reyven Technologies')}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${seo.type === 'article' ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    seo.description && `<meta property="og:description" content="${esc(seo.description)}" />`,
    seo.url && `<meta property="og:url" content="${esc(seo.url)}" />`,
    seo.image && `<meta property="og:image" content="${esc(seo.image)}" />`,
    seo.publishedTime && `<meta property="article:published_time" content="${esc(seo.publishedTime)}" />`,
    seo.modifiedTime && `<meta property="article:modified_time" content="${esc(seo.modifiedTime)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    seo.description && `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    s.googleVerification && `<meta name="google-site-verification" content="${esc(s.googleVerification)}" />`,
    s.bingVerification && `<meta name="msvalidate.01" content="${esc(s.bingVerification)}" />`,
    ...(seo.jsonLd || []).map((o) => `<script type="application/ld+json" data-seo-jsonld>${json(o)}</script>`)
  ];
  const css = paletteCss(settings.branding?.colors);
  if (css) tags.push(`<style id="rv-theme">:root{${css}}</style>`);
  return tags.filter(Boolean).join('\n    ');
}

// ---- Page cache (cleared whenever content changes in the admin panel)
const cache = new Map();
onContentChange(() => cache.clear());
setInterval(() => cache.clear(), 60 * 1000).unref(); // scheduled articles go live within a minute

/**
 * Render a public URL. Returns { status, html } or { status, redirect }.
 */
export async function renderPage(url) {
  const hit = !dev && cache.get(url);
  if (hit) return hit;
  const m = await load();
  if (!m) return null;
  const site = siteData();
  const resources = {};
  const resolve = (p) => {
    if (!(p in resources)) resources[p] = resolvePublic(p);
    return resources[p];
  };
  const r = m.render(url, { site, resolve });
  if (r.redirect) return { status: r.status || 302, redirect: r.redirect };
  const data = { site, resources, v: 1 };
  const html = (await template(url))
    .replace('</head>', `    ${headFor(r.seo || {}, site.settings)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${r.html}</div><script>window.__RV_DATA__=${json(data)}</script>`);
  const out = { status: r.status || 200, html };
  if (dev) return out;
  if (cache.size > 300) cache.clear();
  cache.set(url, out);
  return out;
}

// ---- Shared header/footer for custom HTML product pages
function chromeAssets() {
  if (dev) return { js: '/src/site/chrome.jsx', css: ['/src/styles/tailwind.css', '/src/styles/index.css'] };
  if (!fs.existsSync(MANIFEST)) return { js: '', css: [] };
  const man = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const entry = man['src/site/chrome.jsx'];
  // Stylesheets can sit in shared chunks, so collect them through each chunk's static imports.
  const css = new Set();
  const seen = new Set();
  const walk = (key) => {
    const c = man[key];
    if (!c || seen.has(key)) return;
    seen.add(key);
    (c.css || []).forEach((f) => css.add(f));
    (c.imports || []).forEach(walk);
  };
  walk('index.html');
  walk('src/site/chrome.jsx');
  return { js: entry ? `/${entry.file}` : '', css: [...css].map((c) => `/${c}`) };
}

/**
 * Serve a custom HTML product page, adding the global header/footer where the product asks
 * for them. Markers in the page: <!-- rv:header --> and <!-- rv:footer -->.
 */
export async function renderHtmlProduct(file, product) {
  let html = fs.readFileSync(file, 'utf8');
  const site = siteData();
  const settings = site.settings;
  const shellCfg = { ...(product.shell || {}) };
  if (!shellCfg.primary) shellCfg.primary = customPage(product.destination?.page)?.primaryColor || '';
  const wantHeader = shellCfg.header !== false;
  const wantFooter = shellCfg.footer !== false;

  // SEO from Admin → Products → SEO replaces the page's own title/description/canonical.
  const base = siteUrl();
  const abs = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : `${base}${u.startsWith('/') ? '' : '/'}${u}`);
  const seoIn = product.seo || {};
  const tpl = settings.seo?.titleTemplate || `%s | ${settings.company?.name || 'Reyven Technologies'}`;
  const sch = product.schema || {};
  const seo = {
    title: tpl.replace('%s', seoIn.title || product.name),
    description: seoIn.description || product.shortDescription || '',
    url: seoIn.canonical || `${base}/products/${product.slug}`,
    image: abs(seoIn.ogImage || product.banner || settings.seo?.defaultOgImage || '/assets/brand/og-image.png'),
    keywords: seoIn.keywords || '',
    noindex: !!seoIn.noindex,
    jsonLd: sch.type === 'none' ? [] : [{
      '@context': 'https://schema.org', '@type': sch.type || 'SoftwareApplication', name: product.name, description: product.shortDescription || undefined,
      url: `${base}/products/${product.slug}`, ...(sch.type !== 'Product' ? { applicationCategory: sch.applicationCategory || 'BusinessApplication', operatingSystem: sch.operatingSystem || undefined } : {}),
      brand: { '@type': 'Organization', name: settings.company?.name }
    }]
  };
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta\s+name=["']description["'][^>]*>/i, '').replace(/<link\s+rel=["']canonical["'][^>]*>/i, '');
  const headTags = [headFor(seo, settings)];

  const m = (wantHeader || wantFooter) ? await load() : null;
  if (m?.renderChrome) {
    const chromeProduct = { id: product.id, name: product.name, slug: product.slug, shell: shellCfg };
    const { header, footer } = m.renderChrome({ site, product: chromeProduct });
    const assets = chromeAssets();
    const css = paletteCss({ ...settings.branding?.colors, ...(shellCfg.primary ? { primary: shellCfg.primary } : {}), ...(shellCfg.accent ? { accent: shellCfg.accent } : {}) });
    headTags.push(
      ...assets.css.map((c) => `<link rel="stylesheet" href="${c}">`),
      css && `<style id="rv-product-theme">:root{${css}}</style>`,
      `<script>window.__RV_CHROME__=${json({ site, product: chromeProduct })}</script>`,
      assets.js && `<script type="module" src="${assets.js}"></script>`
    );
    if (wantHeader) html = html.includes('<!-- rv:header -->') ? html.replace('<!-- rv:header -->', `<div id="rv-chrome-header">${header}</div>`) : html.replace(/<body([^>]*)>/, `<body$1><div id="rv-chrome-header">${header}</div>`);
    if (wantFooter) html = html.includes('<!-- rv:footer -->') ? html.replace('<!-- rv:footer -->', `<div id="rv-chrome-footer">${footer}</div>`) : html.replace('</body>', `<div id="rv-chrome-footer">${footer}</div></body>`);
  }
  html = html.replace('<!-- rv:header -->', '').replace('<!-- rv:footer -->', '');
  html = html.replace('</head>', `    ${headTags.filter(Boolean).join('\n    ')}\n</head>`);
  return dev ? dev.transformIndexHtml(`/products/${product.slug}`, html) : html;
}

export const siteUrl = () => (db.data.settings?.seo?.siteUrl || process.env.SITE_URL || 'https://reynrel.in').replace(/\/+$/, '');
