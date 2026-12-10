// Makes the shared header/footer interactive on custom HTML product pages. The backend renders
// them into the page (backend/lib/ssr.js → renderHtmlProduct) and sets window.__RV_CHROME__.
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import '../styles/tailwind.css';
import '../styles/index.css';
import { SiteProvider } from './lib/data';
import Header from './components/Header';
import Footer from './components/Footer';
import LeadPopup from './components/LeadPopup';
import { captureAttribution } from './analytics';

const data = window.__RV_CHROME__;
if (data) {
  captureAttribution();
  const shell = data.product?.shell || {};
  const path = window.location.pathname;
  const h = document.getElementById('rv-chrome-header');
  const f = document.getElementById('rv-chrome-footer');
  if (h) hydrateRoot(h, <SiteProvider site={data.site}><div className="rv-site font-sans"><Header pathname={path} overrides={{ theme: shell.headerTheme, logo: shell.logo, nav: shell.nav }} /></div></SiteProvider>);
  if (f) hydrateRoot(f, <SiteProvider site={data.site}><div className="rv-site font-sans"><Footer theme={shell.footerTheme} /></div></SiteProvider>);
  const p = document.createElement('div');
  document.body.appendChild(p);
  import('react-dom/client').then(({ createRoot }) => createRoot(p).render(<SiteProvider site={data.site}><div className="rv-site"><LeadPopup pathname={path} /></div></SiteProvider>));
}
