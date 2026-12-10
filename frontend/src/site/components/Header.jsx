import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X, ArrowRight, ExternalLink } from 'lucide-react';
import { useSite } from '../lib/data';
import Logo from './Logo';
import { Button, Container, Icon, SmartLink, cx } from './ui';
import { useConsult } from './ConsultModal';

const currentPath = () => (typeof window === 'undefined' ? '' : window.location.pathname);

function ProductLink({ p, onClick, compact }) {
  return (
    <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} onClick={onClick} className={cx('group flex gap-3 rounded-xl hover:bg-rv-soft', compact ? 'p-2.5' : 'p-3')}>
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue">
        {p.logo ? <img src={p.logo} alt="" className="h-5 w-5 object-contain" /> : <Icon name={p.icon} size={18} />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm font-semibold text-rv-ink">{p.name}{p.external && <ExternalLink size={12} className="text-rv-muted" />}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-rv-muted">{p.tagline || p.category}</span>
      </span>
    </SmartLink>
  );
}

function ProductsMenu({ products, onClick }) {
  const main = products.filter((p) => p.tier !== 'other');
  const other = products.filter((p) => p.tier === 'other');
  return (
    <div className="w-[min(680px,calc(100vw-48px))] p-2">
      <div className="grid gap-1 sm:grid-cols-2">{main.map((p) => <ProductLink key={p.id} p={p} onClick={onClick} />)}</div>
      {other.length > 0 && (
        <div className="mt-1 border-t border-rv-line px-1 pt-2">
          <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-rv-muted">Other products</p>
          <div className="grid gap-1 sm:grid-cols-2">{other.map((p) => <ProductLink key={p.id} p={p} onClick={onClick} compact />)}</div>
        </div>
      )}
      <SmartLink href="/products" onClick={onClick} className="mt-1 flex items-center justify-between rounded-xl bg-rv-soft px-4 py-3 text-sm font-medium text-rv-ink hover:bg-[#eef0f6]">
        All products <ArrowRight size={16} />
      </SmartLink>
    </div>
  );
}

function ServicesMenu({ services, onClick }) {
  return (
    <div className="w-[min(520px,calc(100vw-48px))] p-2">
      <div className="grid gap-1 sm:grid-cols-2">
        {services.map((s) => (
          <SmartLink key={s.id} href={s.href} onClick={onClick} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-rv-soft">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue"><Icon name={s.icon} size={16} /></span>
            <span className="text-sm font-medium text-rv-ink">{s.name}</span>
          </SmartLink>
        ))}
      </div>
      <SmartLink href="/services" onClick={onClick} className="mt-1 flex items-center justify-between rounded-xl bg-rv-soft px-4 py-3 text-sm font-medium text-rv-ink hover:bg-[#eef0f6]">
        All services <ArrowRight size={16} />
      </SmartLink>
    </div>
  );
}

/**
 * Site header. `overrides` (from a product's header settings) can replace the logo, the menu
 * links and the theme for product pages.
 */
export default function Header({ pathname: pathProp, overrides = {} }) {
  const site = useSite();
  const pathname = pathProp ?? currentPath();
  const cfg = site.settings.header || {};
  const consult = useConsult();
  const dark = (overrides.theme || cfg.theme) === 'dark';
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(null);
  const [mobile, setMobile] = useState(false);
  const navRef = useRef(null);
  const closeTimer = useRef(null);

  const items = overrides.nav?.length
    ? overrides.nav.map((n, i) => ({ id: `o${i}`, label: n.label, type: 'link', href: n.href, enabled: true }))
    : (cfg.items || []).filter((i) => i.enabled !== false);
  const cta = cfg.cta || {};

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(null); setMobile(false); }, [pathname]);
  useEffect(() => {
    if (!menu) return undefined;
    const onDoc = (e) => { if (!navRef.current?.contains(e.target)) setMenu(null); };
    const onKey = (e) => { if (e.key === 'Escape') setMenu(null); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [menu]);
  useEffect(() => {
    if (!mobile) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setMobile(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [mobile]);

  const hoverOpen = (m) => { clearTimeout(closeTimer.current); setMenu(m); };
  const hoverClose = () => { closeTimer.current = setTimeout(() => setMenu(null), 140); };
  const active = (href) => (href === '/' ? pathname === '/' : !!href && pathname.startsWith(href));
  const openCta = () => { setMobile(false); if (cta.href) window.location.href = cta.href; else consult.open({ type: 'consultation', source: 'header' }); };
  const close = () => { setMenu(null); setMobile(false); };
  const linkCls = (a) => cx('inline-flex h-9 items-center gap-1 rounded-md px-3 text-[14.5px] font-medium transition-colors', dark ? (a ? 'text-white' : 'text-white/70 hover:text-white') : (a ? 'text-rv-ink' : 'text-rv-slate hover:text-rv-ink'));
  const dropdown = (it) => (it.type === 'products' ? site.products.length > 0 : it.type === 'services' ? site.services.length > 0 : false);

  return (
    <>
      <header className={cx('sticky top-0 z-[1000] border-b backdrop-blur-md transition-colors', dark ? 'bg-rv-night/90' : 'bg-white/85', scrolled || mobile ? (dark ? 'border-white/10' : 'border-rv-line') : 'border-transparent')}>
        <Container className="flex h-16 items-center justify-between gap-6 lg:h-[72px]">
          <Logo dark={dark} src={overrides.logo} alt={overrides.logoAlt} onClick={close} />
          <nav ref={navRef} className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {items.map((it) => dropdown(it) ? (
              <div key={it.id} className="relative" onMouseEnter={() => hoverOpen(it.type)} onMouseLeave={hoverClose}>
                <button type="button" aria-expanded={menu === it.type} aria-haspopup="true" onClick={() => setMenu(menu === it.type ? null : it.type)} className={linkCls(active(it.href))}>
                  {it.label}<ChevronDown size={15} className={cx('transition-transform', menu === it.type && 'rotate-180')} />
                </button>
                {menu === it.type && (
                  <div className="absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3">
                    <div className="rounded-2xl border border-rv-line bg-white text-rv-ink shadow-[0_24px_48px_-16px_rgba(18,24,51,.22)] animate-fade-in">
                      {it.type === 'products' ? <ProductsMenu products={site.products} onClick={close} /> : <ServicesMenu services={site.services} onClick={close} />}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <SmartLink key={it.id} href={it.href || '/'} className={linkCls(active(it.href))} aria-current={active(it.href) && it.href === pathname ? 'page' : undefined}>{it.label}</SmartLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {cta.enabled !== false && <Button size="sm" variant={dark ? 'light' : 'primary'} className="hidden h-10 px-4 sm:inline-flex" onClick={openCta}>{cta.label || 'Book a Consultation'}</Button>}
            <button type="button" className={cx('flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden', dark ? 'border-white/15 text-white' : 'border-rv-line text-rv-ink')} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile((m) => !m)}>
              {mobile ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </Container>
      </header>
      {/* Mobile menu: outside <header> so the header's backdrop blur does not trap it. */}
      <div id="mobile-menu" className={cx('fixed inset-x-0 bottom-0 top-16 z-[999] overflow-hidden lg:hidden', mobile ? 'visible' : 'invisible')} aria-hidden={!mobile}>
        <div className={cx('h-full overflow-y-auto bg-white px-5 pb-28 pt-2 transition-opacity duration-200', mobile ? 'opacity-100' : 'opacity-0')}>
          <nav aria-label="Mobile">
            {items.map((it) => dropdown(it) ? (
              <MobileGroup key={it.id} title={it.label}>
                {it.type === 'products'
                  ? site.products.map((p) => <MobileSub key={p.id} href={p.href} hard={p.hard} icon={p.icon} sub={p.tagline || p.category} onClick={close}>{p.name}</MobileSub>)
                  : site.services.map((s) => <MobileSub key={s.id} href={s.href} icon={s.icon} onClick={close}>{s.name}</MobileSub>)}
                <MobileSub href={it.href} onClick={close}>{it.type === 'products' ? 'All products' : 'All services'}</MobileSub>
              </MobileGroup>
            ) : (
              <SmartLink key={it.id} href={it.href || '/'} onClick={close} className="flex h-14 items-center border-b border-rv-line text-[17px] font-medium text-rv-ink">{it.label}</SmartLink>
            ))}
          </nav>
          {cta.enabled !== false && (
            <div className="fixed inset-x-0 bottom-0 border-t border-rv-line bg-white p-4">
              <Button size="lg" className="w-full" onClick={openCta}>{cta.label || 'Book a Consultation'}</Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MobileGroup({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-rv-line">
      <button type="button" className="flex h-14 w-full items-center justify-between text-[17px] font-medium text-rv-ink" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {title}<ChevronDown size={18} className={cx('text-rv-muted transition-transform', open && 'rotate-180')} />
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  );
}

const MobileSub = ({ href, hard, icon, sub, children, onClick }) => (
  <SmartLink href={href} hard={hard} onClick={onClick} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] text-rv-ink hover:bg-rv-soft">
    {icon && <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-rv-line text-rv-blue"><Icon name={icon} size={16} /></span>}
    <span>{children}{sub && <span className="block text-[13px] text-rv-muted">{sub}</span>}</span>
  </SmartLink>
);
