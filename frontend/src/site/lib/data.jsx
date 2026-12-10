// Website data. On the server, pages read published content synchronously (see backend
// lib/ssr.js); the result is embedded in the page as window.__RV_DATA__ so the browser starts
// with the same data and does not fetch it again. Later navigations fetch /api/public/*.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { publicApi } from '../../lib/apiClient';

export const SiteContext = createContext(null);
// Server only: { resolve(path), status, redirect }
export const SsrContext = createContext(null);

export const EMPTY_SITE = {
  settings: {
    company: { name: 'Reyven Technologies' }, contact: {}, social: {}, branding: { logo: '/assets/brand/reyven-mark.png', showWordmark: true, colors: {} },
    header: { items: [], cta: { enabled: true, label: 'Book a Consultation' } }, footer: { columns: {}, legalLinks: [] }, popup: { enabled: false },
    seo: { siteUrl: '', titleTemplate: '%s | Reyven Technologies' }, pages: {}, trust: {}, partner: {}, consent: {}
  },
  products: [], services: [], latestPosts: [], categories: []
};

const cache = new Map();
let initialSite = null;

/** Called once in the browser before the first render. */
export function seedFromWindow() {
  if (typeof window === 'undefined' || !window.__RV_DATA__) return false;
  const d = window.__RV_DATA__;
  initialSite = d.site;
  for (const [k, v] of Object.entries(d.resources || {})) cache.set(k, v);
  return true;
}

export function SiteProvider({ site, children }) {
  const [value, setValue] = useState(site || initialSite || EMPTY_SITE);
  useEffect(() => {
    if (site || initialSite) return;
    // Development without server rendering: load the same data from the API.
    publicApi.get('/public/site').then((r) => setValue(r.data)).catch(() => {});
  }, [site]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext) || EMPTY_SITE;
export const useSettings = () => useSite().settings;

/**
 * Data for one public API path, e.g. useResource('/products/billing-software').
 * Returns { data, loading, error }. data === null means "not found".
 */
export function useResource(path) {
  const ssr = useContext(SsrContext);
  if (ssr) {
    const data = path ? ssr.resolve(path) : null;
    return { data: data ?? null, loading: false, error: null };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useClientResource(path);
}

function useClientResource(path) {
  const [state, setState] = useState(() => (cache.has(path) ? { data: cache.get(path), loading: false, error: null } : { data: undefined, loading: !!path, error: null }));
  useEffect(() => {
    if (!path) return undefined;
    if (cache.has(path)) { setState({ data: cache.get(path), loading: false, error: null }); return undefined; }
    let alive = true;
    setState({ data: undefined, loading: true, error: null });
    publicApi.get(`/public${path}`)
      .then((r) => { cache.set(path, r.data); if (alive) setState({ data: r.data, loading: false, error: null }); })
      .catch((e) => {
        if (!alive) return;
        if (e?.response?.status === 404) { cache.set(path, null); setState({ data: null, loading: false, error: null }); }
        else setState({ data: undefined, loading: false, error: e });
      });
    return () => { alive = false; };
  }, [path]);
  return state;
}

/** Sets the HTTP status of a server-rendered page (e.g. 404). */
export function HttpStatus({ code }) {
  const ssr = useContext(SsrContext);
  if (ssr) ssr.status = code;
  return null;
}

/** Redirect that works during server rendering (real HTTP redirect) and in the browser. */
export function Redirect({ to, status = 301 }) {
  const ssr = useContext(SsrContext);
  if (ssr) { ssr.redirect = to; ssr.status = status; return null; }
  return <ClientRedirect to={to} />;
}
function ClientRedirect({ to }) {
  useEffect(() => { window.location.replace(to); }, [to]);
  return null;
}

export const isExternal = (href) => /^https?:\/\//i.test(href || '');
export const whatsappLink = (settings, text = 'Hi, I would like to know more about your software.') => {
  const n = String(settings?.contact?.whatsappNumber || '').replace(/\D/g, '');
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : '';
};

/** Admin → Website Pages overrides for a core page. */
export const usePageMeta = (key) => useSettings().pages?.[key] || {};

const IST = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });
export const formatDate = (d) => { try { return IST.format(new Date(d)); } catch { return ''; } };
