// Google Analytics 4. The measurement ID comes from Admin → SEO (or VITE_GA_MEASUREMENT_ID).
// Nothing loads until the visitor accepts analytics cookies in the cookie banner.
const ENV_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
export const CONSENT_KEY = 'rv_cookie_consent';
let initialized = false;

function gaId() {
  if (typeof window === 'undefined') return '';
  return window.__RV_DATA__?.site?.settings?.seo?.gaMeasurementId || window.__RV_GA_ID__ || ENV_ID || '';
}
function consented() {
  try { return localStorage.getItem(CONSENT_KEY) === 'accepted'; } catch { return false; }
}

// Meta (Facebook) Pixel from Admin → SEO & tracking, for ad conversions. Also only after consent.
let pixelLoaded = false;
function initPixel() {
  const id = typeof window !== 'undefined' ? String(window.__RV_DATA__?.site?.settings?.seo?.metaPixelId || '') : '';
  if (pixelLoaded || !/^\d{5,20}$/.test(id) || !consented()) return;
  pixelLoaded = true;
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!window._fbq) window._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

export function initAnalytics() {
  initPixel();
  const id = gaId();
  if (!id || initialized || !consented() || !/^G-[A-Z0-9]+$/i.test(id)) return;
  initialized = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false, anonymize_ip: true });
  trackPageview(window.location.pathname);
}

export function trackPageview(path) {
  if (typeof window === 'undefined') return;
  if (pixelLoaded && typeof window.fbq === 'function' && trackPageview.last && trackPageview.last !== path) window.fbq('track', 'PageView');
  trackPageview.last = path;
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', { page_path: path });
}

export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}
