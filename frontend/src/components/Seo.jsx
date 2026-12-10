import { createContext, useContext, useEffect } from 'react';
import { SiteContext, EMPTY_SITE } from '../site/lib/data';

// During server rendering the page's metadata is collected here instead of being written to
// document.head (see src/site/entry-server.jsx and backend/lib/ssr.js).
export const SeoContext = createContext(null);

const abs = (base, u) => (!u ? '' : /^https?:\/\//.test(u) ? u : `${base}${u.startsWith('/') ? '' : '/'}${u}`);

export function buildSeo(props, settings) {
  const s = settings?.seo || {};
  const override = props.page ? settings?.pages?.[props.page] || {} : {};
  const base = (s.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/+$/, '');
  const company = settings?.company?.name || 'Reyven Technologies';
  const rawTitle = override.title || props.title;
  const title = props.fullTitle && !override.title ? props.fullTitle
    : rawTitle ? (s.titleTemplate || `%s | ${company}`).replace('%s', rawTitle) : s.defaultTitle || company;
  const path = props.path || '/';
  return {
    title,
    description: override.description || props.description || s.defaultDescription || '',
    url: props.canonical ? abs(base, props.canonical) : `${base}${path === '/' ? '/' : path.replace(/\/$/, '')}`,
    image: abs(base, override.ogImage || props.image || s.defaultOgImage || '/assets/brand/og-image.png'),
    keywords: props.keywords || '',
    type: props.type || 'website',
    publishedTime: props.publishedTime || '',
    modifiedTime: props.modifiedTime || '',
    jsonLd: props.jsonLd ? (Array.isArray(props.jsonLd) ? props.jsonLd.filter(Boolean) : [props.jsonLd]) : [],
    noindex: !!(props.noindex || override.noindex)
  };
}

function setMeta(attr, key, content) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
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

const Seo = (props) => {
  const ssr = useContext(SeoContext);
  const site = useContext(SiteContext) || EMPTY_SITE;
  const s = buildSeo(props, site.settings);
  if (ssr) Object.assign(ssr, s);

  const key = JSON.stringify(s);
  useEffect(() => {
    const indexable = site.settings?.seo?.allowIndexing !== false && !s.noindex;
    document.title = s.title;
    setMeta('name', 'description', s.description);
    setMeta('name', 'robots', indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow');
    setCanonical(s.url);
    setMeta('name', 'keywords', s.keywords);
    setMeta('property', 'og:title', s.title);
    setMeta('property', 'og:description', s.description);
    setMeta('property', 'og:url', s.url);
    setMeta('property', 'og:image', s.image);
    setMeta('property', 'og:type', s.type === 'article' ? 'article' : 'website');
    setMeta('property', 'article:published_time', s.publishedTime);
    setMeta('property', 'article:modified_time', s.modifiedTime);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', s.title);
    setMeta('name', 'twitter:description', s.description);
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
