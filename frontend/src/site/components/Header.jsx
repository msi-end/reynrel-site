import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowRight } from 'lucide-react';
import { PRODUCTS, productPath } from '../data/products';
import { SOLUTIONS, solutionPath } from '../data/solutions';
import Logo from './Logo';
import { Button, Container, Icon, cx } from './ui';
import { useDemo } from './DemoModal';

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', menu: 'products', to: '/products' },
  { label: 'Solutions', menu: 'solutions', to: '/solutions' },
  { label: 'Custom Development', to: '/custom-development' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' }
];

function ProductsMenu() {
  return (
    <div className="grid w-[640px] grid-cols-2 gap-1 p-2">
      {PRODUCTS.map((p) => (
        <Link key={p.slug} to={productPath(p)} className="group flex gap-3 rounded-xl p-3 hover:bg-rv-soft">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue"><Icon name={p.icon} size={18} /></span>
          <span>
            <span className="block text-sm font-semibold text-rv-ink">{p.name}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-rv-muted">{p.category}</span>
          </span>
        </Link>
      ))}
      <Link to="/products" className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-rv-soft px-4 py-3 text-sm font-medium text-rv-ink hover:bg-[#eef0f6]">
        Compare all products <ArrowRight size={16} />
      </Link>
    </div>
  );
}

function SolutionsMenu() {
  return (
    <div className="w-[360px] p-2">
      {SOLUTIONS.map((s) => (
        <Link key={s.slug} to={solutionPath(s)} className="flex items-center gap-3 rounded-xl p-3 hover:bg-rv-soft">
          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue"><Icon name={s.icon} size={16} /></span>
          <span className="text-sm font-medium text-rv-ink">{s.title}</span>
        </Link>
      ))}
      <Link to="/solutions" className="mt-1 flex items-center justify-between rounded-xl bg-rv-soft px-4 py-3 text-sm font-medium text-rv-ink hover:bg-[#eef0f6]">
        All industry solutions <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const demo = useDemo();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(null); // desktop dropdown
  const [mobile, setMobile] = useState(false);
  const navRef = useRef(null);
  const closeTimer = useRef(null);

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
  const hoverClose = () => { closeTimer.current = setTimeout(() => setMenu(null), 120); };
  const isActive = (l) => (l.to === '/' ? pathname === '/' : pathname.startsWith(l.to));

  return (
    <>
    <header className={cx('sticky top-0 z-[1000] border-b bg-white/85 backdrop-blur-md transition-colors', scrolled || mobile ? 'border-rv-line' : 'border-transparent')}>
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Logo />
        <nav ref={navRef} className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((l) => l.menu ? (
            <div key={l.label} className="relative" onMouseEnter={() => hoverOpen(l.menu)} onMouseLeave={hoverClose}>
              <button type="button" aria-expanded={menu === l.menu} aria-haspopup="true" onClick={() => setMenu(menu === l.menu ? null : l.menu)}
                className={cx('inline-flex h-9 items-center gap-1 rounded-md px-3 text-[14.5px] font-medium transition-colors hover:text-rv-ink', isActive(l) ? 'text-rv-ink' : 'text-rv-slate')}>
                {l.label}<ChevronDown size={15} className={cx('transition-transform', menu === l.menu && 'rotate-180')} />
              </button>
              {menu === l.menu && (
                <div className="absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3">
                  <div className="rounded-2xl border border-rv-line bg-white shadow-[0_24px_48px_-16px_rgba(18,24,51,.22)] animate-fade-in">
                    {l.menu === 'products' ? <ProductsMenu /> : <SolutionsMenu />}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <NavLink key={l.label} to={l.to} end={l.to === '/'}
              className={({ isActive: a }) => cx('inline-flex h-9 items-center rounded-md px-3 text-[14.5px] font-medium transition-colors hover:text-rv-ink', a ? 'text-rv-ink' : 'text-rv-slate')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button size="sm" className="hidden h-10 px-4 sm:inline-flex" onClick={() => demo.open('')}>Book a Demo</Button>
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg border border-rv-line text-rv-ink lg:hidden" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile((m) => !m)}>
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </Container>

    </header>
      {/* Mobile menu */}
      <div id="mobile-menu" className={cx('fixed inset-x-0 bottom-0 top-16 z-[999] overflow-hidden lg:hidden', mobile ? 'visible' : 'invisible')} aria-hidden={!mobile}>
        <div className={cx('h-full overflow-y-auto bg-white px-5 pb-28 pt-2 transition-opacity duration-200', mobile ? 'opacity-100' : 'opacity-0')}>
          <nav aria-label="Mobile">
            <MobileLink to="/">Home</MobileLink>
            <MobileGroup title="Products">
              {PRODUCTS.map((p) => <MobileSub key={p.slug} to={productPath(p)} icon={p.icon} sub={p.category}>{p.name}</MobileSub>)}
              <MobileSub to="/products">All products</MobileSub>
            </MobileGroup>
            <MobileGroup title="Solutions">
              {SOLUTIONS.map((s) => <MobileSub key={s.slug} to={solutionPath(s)} icon={s.icon}>{s.title}</MobileSub>)}
              <MobileSub to="/solutions">All solutions</MobileSub>
            </MobileGroup>
            <MobileLink to="/custom-development">Custom Development</MobileLink>
            <MobileLink to="/about">About Us</MobileLink>
            <MobileLink to="/contact">Contact</MobileLink>
          </nav>
          <div className="fixed inset-x-0 bottom-0 border-t border-rv-line bg-white p-4">
            <Button size="lg" className="w-full" onClick={() => { setMobile(false); demo.open(''); }}>Book a Demo</Button>
          </div>
        </div>
      </div>
    </>
  );
}

const MobileLink = ({ to, children }) => (
  <Link to={to} className="flex h-14 items-center border-b border-rv-line text-[17px] font-medium text-rv-ink">{children}</Link>
);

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

const MobileSub = ({ to, icon, sub, children }) => (
  <Link to={to} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] text-rv-ink hover:bg-rv-soft">
    {icon && <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-rv-line text-rv-blue"><Icon name={icon} size={16} /></span>}
    <span>{children}{sub && <span className="block text-[13px] text-rv-muted">{sub}</span>}</span>
  </Link>
);
