// Custom React product pages. Every folder here with an index.jsx and a manifest.json
// (created by `npm run create:product`) is picked up automatically at build time; select it in
// Admin → Products → Destination → "Custom React page".
//
// Pages load on demand in the browser. During server rendering and before the first render in
// the browser the page is loaded ahead of time (preloadCustomPage), so it hydrates without a
// loading state.
const modules = import.meta.glob('./*/index.jsx');
const loaded = new Map();

const key = (page) => `./${page}/index.jsx`;
export const hasCustomPage = (page) => !!modules[key(page)];
export const customPageNames = () => Object.keys(modules).map((k) => k.split('/')[1]);

export async function preloadCustomPage(page) {
  if (!page || !hasCustomPage(page) || loaded.has(page)) return loaded.get(page);
  const mod = await modules[key(page)]();
  loaded.set(page, mod.default);
  return mod.default;
}

export async function preloadAllCustomPages() {
  await Promise.all(customPageNames().map(preloadCustomPage));
}

export const loadedCustomPage = (page) => loaded.get(page);
