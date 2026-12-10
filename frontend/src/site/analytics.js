// Conversion tracking hooks and visit attribution. Events go to window.dataLayer (Google Tag
// Manager), gtag (GA4, only after cookie consent) and fbq (Meta Pixel) when present.
export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
    if (typeof window.gtag === 'function') window.gtag('event', event, params);
    if (typeof window.fbq === 'function' && event === 'generate_lead') window.fbq('track', 'Lead', params);
  } catch {
    /* analytics must never break the page */
  }
}

const KEY = 'rv_attr';

/** First page, external referrer and UTM tags of this visit (kept for the browser session only). */
export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    const q = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries(['source', 'medium', 'campaign', 'term', 'content'].map((k) => [k, q.get(`utm_${k}`) || '']).filter(([, v]) => v));
    const prev = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (prev && !Object.keys(utm).length) return;
    let referrer = '';
    try { const r = new URL(document.referrer); if (r.host !== window.location.host) referrer = r.origin + r.pathname; } catch { /* none */ }
    sessionStorage.setItem(KEY, JSON.stringify({ landingPage: window.location.pathname, referrer: referrer || prev?.referrer || '', utm: Object.keys(utm).length ? utm : prev?.utm || {} }));
  } catch { /* storage blocked */ }
}

export function attribution() {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

export const utmParams = () => attribution().utm || {};
