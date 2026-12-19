import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CONSENT_KEY, initAnalytics } from '../../lib/analytics';

// Analytics loads only after "Accept". Not shown in the admin or client panels.
export default function CookieConsentBanner() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try { if (!localStorage.getItem(CONSENT_KEY)) setVisible(true); } catch { /* storage blocked */ }
  }, []);

  const choose = (value) => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch { /* ignore */ }
    setVisible(false);
    if (value === 'accepted') initAnalytics();
  };

  if (!visible || /^\/(admin|client|partner)(\/|$)/.test(pathname)) return null;

  return (
    <div className={`rv-site fixed inset-x-0 ${pathname === '/partners' ? 'bottom-[76px] md:bottom-0' : 'bottom-0'} z-[960] p-3 sm:p-5`} role="region" aria-label="Cookie consent">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-white/10 bg-rv-navy p-5 text-white shadow-2xl sm:flex-row sm:items-center">
        <p className="flex-1 text-sm leading-relaxed text-white/80">
          We use essential cookies to run this site and, with your permission, analytics cookies to understand how it is used.{' '}
          <Link to="/cookie-policy" className="font-medium text-white underline underline-offset-2">Cookie policy</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => choose('declined')} className="rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">Decline</button>
          <button type="button" onClick={() => choose('accepted')} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-rv-navy hover:bg-white/90">Accept</button>
        </div>
      </div>
    </div>
  );
}
