import { createContext, useContext, useEffect } from 'react';

const SITE_NAME = 'Reyven Technologies';
const SITE_URL = 'https://reynrel.in';
const DEFAULT_IMAGE = `${SITE_URL}/assets/brand/og-image.png`;

// During build-time prerendering the page's metadata is collected here instead of being
// written to document.head (see src/site/entry-server.jsx).
export const SeoContext = createContext(null);

export function buildSeo({ title, description, path = '/', jsonLd, image, noindex, fullTitle }) {
  const t = fullTitle || (title ? `${title} | ${SITE_NAME}` : SITE_NAME);
  return {
    title: t,
    description,
    url: `${SITE_URL}${path === '/' ? '/' : path.replace(/\/$/, '')}`,
    image: image ? `${SITE_URL}${image}` : DEFAULT_IMAGE,
    jsonLd: jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [],
    noindex: !!noindex
  };
}

function setMetaTag(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

// Plain DOM API instead of react-helmet: react-helmet v6 relies on legacy
// lifecycle methods that don't reliably flush to document.head under React 18.
const Seo = (props) => {
  const ssr = useContext(SeoContext);
  const s = buildSeo(props);
  if (ssr) Object.assign(ssr, s);

  const key = JSON.stringify(s);
  useEffect(() => {
    document.title = s.title;
    if (s.description) setMetaTag('name', 'description', s.description);
    setMetaTag('name', 'robots', s.noindex ? 'noindex, nofollow' : 'index, follow');
    setCanonical(s.url);
    setMetaTag('property', 'og:title', s.title);
    if (s.description) setMetaTag('property', 'og:description', s.description);
    setMetaTag('property', 'og:url', s.url);
    setMetaTag('property', 'og:image', s.image);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', s.title);
    if (s.description) setMetaTag('name', 'twitter:description', s.description);
    document.querySelectorAll('script[data-seo-jsonld]').forEach((n) => n.remove());
    for (const obj of s.jsonLd) {
      const tag = document.createElement('script');
      tag.type = 'application/ld+json';
      tag.dataset.seoJsonld = '';
      tag.textContent = JSON.stringify(obj);
      document.head.appendChild(tag);
    }
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
};

export default Seo;
