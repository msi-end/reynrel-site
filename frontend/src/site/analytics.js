// Conversion tracking hooks. Nothing is sent unless a tag manager / pixel is installed on the
// page: events go to window.dataLayer (Google Tag Manager), gtag (GA4) and fbq (Meta Pixel).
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

export function utmParams() {
  if (typeof window === 'undefined') return {};
  const q = new URLSearchParams(window.location.search);
  return Object.fromEntries(['source', 'medium', 'campaign'].map((k) => [k, q.get(`utm_${k}`) || '']).filter(([, v]) => v));
}
