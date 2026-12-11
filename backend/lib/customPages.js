// Custom product pages created with `npm run create:product` live in frontend/src/products/<folder>/
// with a manifest.json. The admin panel can only select pages that exist there — nothing is
// uploaded or executed from the admin panel.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PRODUCTS_SRC = path.join(__dirname, '../../frontend/src/products');
export const PRODUCTS_DIST = path.join(__dirname, '../../frontend/dist/products');
const DEV = () => process.env.RV_DEV === '1'; // `npm run dev`: pages are read from the source folder

let cache = null;
let cachedAt = 0;
export function listCustomPages() {
  if (cache && Date.now() - cachedAt < 5000) return cache;
  const out = [];
  if (fs.existsSync(PRODUCTS_SRC)) {
    for (const dir of fs.readdirSync(PRODUCTS_SRC, { withFileTypes: true })) {
      if (!dir.isDirectory() || !/^[a-z0-9-]+$/.test(dir.name)) continue;
      const mf = path.join(PRODUCTS_SRC, dir.name, 'manifest.json');
      if (!fs.existsSync(mf)) continue;
      try {
        const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
        const type = m.type === 'html' ? 'html' : 'react';
        const built = type === 'html' ? (DEV() || fs.existsSync(path.join(PRODUCTS_DIST, dir.name, 'index.html'))) : true;
        out.push({ page: dir.name, name: m.name || dir.name, type, primaryColor: /^#[0-9a-f]{6}$/i.test(m.primaryColor || '') ? m.primaryColor : '', built });
      } catch { /* ignore malformed manifest */ }
    }
  }
  cache = out;
  cachedAt = Date.now();
  return out;
}

export const customPage = (page) => listCustomPages().find((p) => p.page === page);

export function customHtmlFile(page) {
  if (!/^[a-z0-9-]+$/.test(page || '')) return null;
  const built = path.join(PRODUCTS_DIST, page, 'index.html');
  if (!DEV() && fs.existsSync(built)) return built;
  const src = path.join(PRODUCTS_SRC, page, 'index.html');
  return fs.existsSync(src) ? src : null;
}
