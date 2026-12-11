import React from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useSite, whatsappLink } from '../lib/data';
import Logo from './Logo';
import { Container, SmartLink, cx } from './ui';

const SOCIAL = {
  linkedin: ['LinkedIn', <path key="l" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />],
  instagram: ['Instagram', <path key="i" d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 3.1a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4zm0 11a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6zm6.9-11.3a1.6 1.6 0 1 1-3.1 0 1.6 1.6 0 0 1 3.1 0z" />],
  facebook: ['Facebook', <path key="f" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />],
  youtube: ['YouTube', <path key="y" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />],
  x: ['X', <path key="x" d="M18.9 1.2h3.7l-8 9.2 9.4 12.4h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9zm-1.3 19.4h2L6.5 3.2H4.3l13.3 17.4z" />]
};

export default function Footer({ theme: themeOverride }) {
  const site = useSite();
  const s = site.settings;
  const f = s.footer || {};
  const c = f.columns || {};
  const dark = (themeOverride || f.theme || 'dark') !== 'light';
  const name = s.company?.name || 'Reyven Technologies';
  const contact = s.contact || {};
  const wa = whatsappLink(s);
  const year = new Date().getFullYear();
  const t = dark
    ? { bg: 'bg-rv-night text-white', h: 'text-white', link: 'text-white/60 hover:text-white', muted: 'text-white/60', faint: 'text-white/55', line: 'border-white/10', icon: 'border-white/10 text-white/70 hover:border-white/25 hover:text-white', sub: 'text-white/60' }
    : { bg: 'bg-rv-soft text-rv-ink border-t border-rv-line', h: 'text-rv-ink', link: 'text-rv-slate hover:text-rv-ink', muted: 'text-rv-slate', faint: 'text-rv-muted', line: 'border-rv-line', icon: 'border-rv-line text-rv-slate hover:text-rv-ink', sub: 'text-rv-muted' };

  const main = site.products.filter((p) => p.tier !== 'other');
  const other = site.products.filter((p) => p.tier === 'other');
  const cols = [];
  if (c.products?.enabled !== false && site.products.length) {
    cols.push({ key: 'p', title: c.products?.title || 'Products', body: (
      <>
        {main.map((p) => <FLink key={p.id} href={p.href} hard={p.hard} cls={t.link}>{p.name}</FLink>)}
        {other.length > 0 && <li className={cx('pt-2 text-[11px] font-semibold uppercase tracking-[0.1em]', t.sub)}>Other products</li>}
        {other.map((p) => <FLink key={p.id} href={p.href} hard={p.hard} cls={t.link}>{p.name}</FLink>)}
      </>
    ) });
  }
  if (c.services?.enabled !== false && site.services.length) cols.push({ key: 's', title: c.services?.title || 'Services', body: site.services.map((x) => <FLink key={x.id} href={x.href} cls={t.link}>{x.name}</FLink>) });
  for (const k of ['company', 'resources']) {
    const col = c[k];
    if (col?.enabled === false || !col?.links?.length) continue;
    const links = col.links.filter((l) => l.href !== '/partners' || s.partner?.enabled !== false);
    cols.push({ key: k, title: col.title, body: links.map((l) => <FLink key={l.href + l.label} href={l.href} cls={t.link}>{l.label}</FLink>) });
  }
  const socials = Object.entries(SOCIAL).filter(([k]) => s.social?.[k]);

  const iconLinks = (
    <>
      {socials.map(([k, [label, path]]) => (
        <a key={k} href={s.social[k]} target="_blank" rel="noopener noreferrer" aria-label={label} className={cx('flex h-11 w-11 items-center justify-center rounded-xl border transition-colors', t.icon)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{path}</svg>
        </a>
      ))}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={cx('flex h-11 w-11 items-center justify-center rounded-xl border transition-colors', t.icon)}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{WA_PATH}</svg>
        </a>
      )}
    </>
  );
  const colWidths = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-[1.2fr_1.3fr_1fr]', 4: 'lg:grid-cols-[1.2fr_1.35fr_1fr_0.8fr]' }[Math.min(cols.length, 4)];

  return (
    <footer className={cx('relative overflow-hidden', t.bg)}>
      {dark && (
        <>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2F6BDE]/60 to-transparent" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-40 left-1/2 h-[320px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,107,222,.16),transparent)]" aria-hidden="true" />
        </>
      )}
      <Container className="relative pb-28 pt-16 md:pt-20 xl:pb-10">
        {/* Brand and contact call to action */}
        <div className={cx('flex flex-col gap-8 border-b pb-12 lg:flex-row lg:items-end lg:justify-between', t.line)}>
          <div className="max-w-[460px]">
            <Logo dark={dark} size="lg" />
            {f.about && <p className={cx('mt-6 text-[15px] leading-relaxed', t.muted)}>{f.about}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="/book-a-consultation" className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[15px] font-medium transition-colors', dark ? 'bg-white text-rv-ink hover:bg-white/90' : 'bg-rv-blue text-white hover:bg-rv-blue-dark')}>
              Book a Consultation <ArrowRight size={16} aria-hidden="true" />
            </a>
            {iconLinks}
          </div>
        </div>

        {/* Link columns */}
        {cols.length > 0 && (
          <div className={cx('mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2', colWidths)}>
            {cols.map((col) => (
              <div key={col.key}>
                <h2 className={cx('text-[13px] font-semibold uppercase tracking-[0.1em]', t.h)}>{col.title}</h2>
                <ul className="mt-5 space-y-3 text-[14.5px] leading-snug">{col.body}</ul>
              </div>
            ))}
          </div>
        )}

        {(contact.address || contact.email || contact.phone) && (
          <div className={cx('mt-14 grid gap-6 border-t pt-10 text-[14.5px] leading-relaxed sm:grid-cols-2 lg:grid-cols-3', t.line, t.muted)}>
            {contact.address && <p className="flex gap-3 sm:col-span-2 lg:col-span-1"><MapPin size={18} className="mt-0.5 flex-none opacity-60" aria-hidden="true" /><span>{contact.address}</span></p>}
            {contact.email && <p className="flex gap-3"><Mail size={18} className="mt-0.5 flex-none opacity-60" aria-hidden="true" /><a href={`mailto:${contact.email}`} className="break-all hover:underline">{contact.email}</a></p>}
            {contact.phone && (
              <p className="flex gap-3"><Phone size={18} className="mt-0.5 flex-none opacity-60" aria-hidden="true" />
                <span><a href={`tel:${String(contact.phone).replace(/\s+/g, '')}`} className="hover:underline">{contact.phone}</a>{contact.businessHours && <span className={cx('block text-[13.5px]', t.faint)}>{contact.businessHours}</span>}</span>
              </p>
            )}
          </div>
        )}

        <div className={cx('mt-10 flex flex-col gap-4 border-t pt-8 text-[13px] lg:flex-row lg:items-center lg:justify-between', t.line, t.faint)}>
          <p>© {year} {name}. All rights reserved.</p>
          {f.legalLinks?.length > 0 && (
            <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Legal">
              {f.legalLinks.map((l) => <SmartLink key={l.href} href={l.href} className="transition-colors hover:text-current hover:underline">{l.label}</SmartLink>)}
            </nav>
          )}
        </div>
      </Container>
    </footer>
  );
}

const WA_PATH = <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 1 1 8.37 4.63m8.42-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />;

const FLink = ({ href, hard, cls, children }) => <li><SmartLink href={href} hard={hard} className={cx('transition-colors', cls)}>{children}</SmartLink></li>;
