// Writes static HTML for every public page after `vite build`, so search engines and visitors
// get the full page (content, title, description, canonical, Open Graph, JSON-LD) before
// JavaScript runs. React then takes over in the browser.
//
// Output: dist/__pages/<path>/index.html (served by the backend before the SPA fallback)
//         dist/sitemap.xml
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const SITE_URL = (process.env.SITE_URL || 'https://reynrel.in').replace(/\/$/, '');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headFor(seo) {
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    seo.description && `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${seo.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${esc(seo.url)}" />`,
    `<meta property="og:site_name" content="Reyven Technologies" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    seo.description && `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${esc(seo.url)}" />`,
    `<meta property="og:image" content="${esc(seo.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    seo.description && `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    ...(seo.jsonLd || []).map((o) => `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
  ];
  return tags.filter(Boolean).join('\n    ');
}

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// The shell's default <title>/<meta> are replaced by each page's own.
const shell = template
  .replace(/<title>[\s\S]*?<\/title>\s*/, '')
  .replace(/<meta name="description"[^>]*>\s*/, '')
  .replace(/<meta property="og:[^"]+"[^>]*>\s*/g, '')
  .replace(/<meta name="twitter:[^"]+"[^>]*>\s*/g, '');

const { render, PRERENDER_PATHS } = await import(pathToFileURL(ssrEntry).href);
const outRoot = path.join(dist, '__pages');
fs.rmSync(outRoot, { recursive: true, force: true });

for (const url of PRERENDER_PATHS) {
  const { html, seo } = render(url);
  if (!seo.title) throw new Error(`No <Seo> on ${url}`);
  const page = shell
    .replace('</head>', `    ${headFor(seo)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  const dir = path.join(outRoot, url === '/' ? '' : url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
}

const today = new Date().toISOString().slice(0, 10);
const priority = (u) => (u === '/' ? '1.0' : u.startsWith('/products') ? '0.9' : /policy|terms|refund/.test(u) ? '0.3' : '0.8');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PRERENDER_PATHS.map((u) => `  <url><loc>${SITE_URL}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod><priority>${priority(u)}</priority></url>`).join('\n')}
</urlset>
`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`[prerender] ${PRERENDER_PATHS.length} pages + sitemap.xml`);
