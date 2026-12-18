import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '../lib/data';
import LeadForm from './LeadForm';
import Dialog from './Dialog';
import { track } from '../analytics';

// Global enquiry popup (Admin → Lead popup). Not tied to any product. Shown after N seconds of
// active browsing (time on a visible tab, counted across pages), on desktop exit intent, or on
// mobile after scrolling part of a page — never while a form is being filled or another dialog
// is open, and at most once every N days. Only a timestamp is stored in the browser.
const STORE = 'rv_popup_until';
const ACTIVE = 'rv_popup_active';
const MIN_SECONDS = 15;

const read = (k, store = 'localStorage') => { try { return window[store].getItem(k); } catch { return null; } };
const write = (k, v, store = 'localStorage') => { try { window[store].setItem(k, v); } catch { /* blocked */ } };

let activeSeconds = 0;
let lastFormActivity = 0;

export default function LeadPopup({ pathname }) {
  const cfg = useSettings().popup || {};
  const [open, setOpen] = useState(false);
  const shown = useRef(false);

  const excluded = /^\/(admin|client|partner)(\/|$)/.test(pathname || '') || (cfg.excludePaths || []).some((p) => p && (pathname || '').startsWith(p));

  useEffect(() => {
    if (!cfg.enabled || excluded || shown.current) return undefined;
    if (Number(read(STORE)) > Date.now()) return undefined;
    activeSeconds = Math.max(activeSeconds, Number(read(ACTIVE, 'sessionStorage')) || 0);
    const delay = Math.max(MIN_SECONDS, Number(cfg.delaySeconds) || 60);
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const busy = () => Date.now() - lastFormActivity < 30000 || !!document.querySelector('[role="dialog"]') || document.getElementById('mobile-menu')?.getAttribute('aria-hidden') === 'false';
    const show = (reason) => {
      if (shown.current || busy() || activeSeconds < MIN_SECONDS) return;
      if (Number(read(STORE)) > Date.now()) return;
      shown.current = true;
      setOpen(true);
      track('popup_shown', { reason });
    };
    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      activeSeconds += 1;
      if (activeSeconds % 5 === 0) write(ACTIVE, String(activeSeconds), 'sessionStorage');
      if (activeSeconds >= delay) show('time');
    }, 1000);
    const onForm = (e) => { if (e.target.closest?.('form')) lastFormActivity = Date.now(); };
    const onExit = (e) => { if (!coarse && cfg.exitIntent && e.clientY <= 0 && !e.relatedTarget) show('exit'); };
    const onScroll = () => {
      const pct = Number(cfg.mobileScrollPercent) || 0;
      if (!coarse || !pct) return;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && (window.scrollY / h) * 100 >= pct) show('scroll');
    };
    document.addEventListener('focusin', onForm);
    document.addEventListener('input', onForm);
    document.addEventListener('mouseout', onExit);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearInterval(tick);
      document.removeEventListener('focusin', onForm);
      document.removeEventListener('input', onForm);
      document.removeEventListener('mouseout', onExit);
      window.removeEventListener('scroll', onScroll);
    };
  }, [cfg.enabled, cfg.delaySeconds, cfg.exitIntent, cfg.mobileScrollPercent, excluded]);

  if (!open) return null;
  const days = Math.max(1, Number(cfg.frequencyDays) || 7);
  const close = () => { write(STORE, String(Date.now() + days * 864e5)); setOpen(false); track('popup_dismissed'); };
  const done = () => write(STORE, String(Date.now() + 180 * 864e5));
  const fl = cfg.fields || {};
  return (
    <Dialog onClose={close} labelledBy="popup-title">
      <div className="mb-5 pr-8">
        <h2 id="popup-title" className="text-2xl font-semibold tracking-[-0.02em] text-rv-ink">{cfg.title || 'Let’s talk about growing your business.'}</h2>
        {cfg.description && <p className="mt-1.5 text-[15px] text-rv-slate">{cfg.description}</p>}
      </div>
      <LeadForm
        source="global-popup" type="general" dense
        fields={{ company: fl.businessName ? 'optional' : 'hidden', email: 'required', country: fl.country ? 'optional' : 'hidden', message: fl.message ? 'optional' : 'hidden', interest: 'hidden' }}
        submitLabel={cfg.submitLabel || 'Request a Callback'} successTitle="Thank you." successText={cfg.successMessage || 'Our team will get in touch soon.'} onDone={done}
      />
    </Dialog>
  );
}
