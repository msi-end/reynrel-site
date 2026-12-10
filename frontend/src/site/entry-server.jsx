// Server renderer for the public website, loaded by backend/lib/ssr.js.
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { SeoContext } from '../components/Seo';
import { SiteProvider, SsrContext } from './lib/data';
import AppRoutes from '../AppRoutes';
import Header from './components/Header';
import Footer from './components/Footer';
import { preloadAllCustomPages } from '../products/registry';

/** Called once by the backend after importing this bundle: loads custom React product pages. */
export const prepare = () => preloadAllCustomPages();

/**
 * @param url      request path
 * @param site     site-wide data (settings, products, services, latest posts)
 * @param resolve  (apiPath) => data | null — published content, read synchronously
 */
export function render(url, { site, resolve }) {
  const seo = {};
  const ssr = { resolve, status: 200, redirect: null };
  const html = renderToString(
    <SsrContext.Provider value={ssr}>
      <SiteProvider site={site}>
        <SeoContext.Provider value={seo}>
          <StaticRouter location={url}>
            <AppRoutes />
          </StaticRouter>
        </SeoContext.Provider>
      </SiteProvider>
    </SsrContext.Provider>
  );
  return { html, seo, status: ssr.status, redirect: ssr.redirect };
}

/** Shared header and footer for custom HTML product pages (hydrated by src/site/chrome.jsx). */
export function renderChrome({ site, product }) {
  const shell = product?.shell || {};
  const overrides = { theme: shell.headerTheme, logo: shell.logo, nav: shell.nav };
  const wrap = (el) => renderToString(<SiteProvider site={site}>{el}</SiteProvider>);
  return {
    header: wrap(<div className="rv-site font-sans"><Header pathname={`/products/${product.slug}`} overrides={overrides} /></div>),
    footer: wrap(<div className="rv-site font-sans"><Footer theme={shell.footerTheme} /></div>)
  };
}
