import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import LeadPopup from './LeadPopup';
import { ConsultProvider } from './ConsultModal';
import { useSettings, whatsappLink } from '../lib/data';
import { track } from '../analytics';

// CSS variables for a product's own colours (Admin → Products → Header & footer).
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (hex, to, w) => { const a = rgb(hex); const b = rgb(to); return a.map((v, i) => Math.round(v * (1 - w) + b[i] * w)).join(' '); };
export function paletteStyle({ primary, accent } = {}) {
  const st = {};
  if (/^#[0-9a-f]{6}$/i.test(primary || '')) Object.assign(st, { '--rv-blue': rgb(primary).join(' '), '--rv-blue-dark': mix(primary, '#000000', 0.18), '--rv-blue-soft': mix(primary, '#ffffff', 0.92) });
  if (/^#[0-9a-f]{6}$/i.test(accent || '')) Object.assign(st, { '--rv-violet': rgb(accent).join(' '), '--rv-violet-soft': mix(accent, '#ffffff', 0.93) });
  return Object.keys(st).length ? st : undefined;
}

export function WhatsAppFloat({ raised }) {
  const href = whatsappLink(useSettings());
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" onClick={() => track('whatsapp_click', { from: 'float' })}
      className={`fixed ${raised ? 'bottom-[92px] md:bottom-5' : 'bottom-5'} right-5 z-[900] flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_24px_-8px_rgba(37,211,102,.7)] transition-transform hover:scale-105`}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 1 1 8.37 4.63m8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" /></svg>
    </a>
  );
}

/**
 * Website frame: header, footer, consultation dialog, WhatsApp button and the global popup.
 * Product pages pass `shell` to hide the header/footer or apply their own theme and colours.
 */
export default function SiteShell({ shell = {}, children }) {
  const { pathname } = useLocation();
  const overrides = { theme: shell.headerTheme, logo: shell.logo, logoAlt: shell.logoAlt, nav: shell.nav };
  // The partner page has a fixed "Apply now" bar on phones: leave room for it below the footer.
  const stickyBar = pathname === '/partners';
  return (
    <ConsultProvider>
      <div className={`rv-site flex min-h-screen flex-col bg-white font-sans${stickyBar ? ' pb-[76px] md:pb-0' : ''}`} style={paletteStyle(shell)}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow">Skip to content</a>
        {shell.header !== false && <Header pathname={pathname} overrides={overrides} />}
        <main id="main" className="flex-1">{children || <Outlet />}</main>
        {shell.footer !== false && <Footer theme={shell.footerTheme} />}
        <WhatsAppFloat raised={stickyBar} />
        <LeadPopup pathname={pathname} />
      </div>
    </ConsultProvider>
  );
}
