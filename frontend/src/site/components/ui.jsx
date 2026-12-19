import React, { useEffect, useRef, useState } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import {
  ArrowRight, Briefcase, Building2, CakeSlice, Check, Coffee, FileText, Gauge, HardHat, Package, Pill, Receipt, Ruler,
  Scissors, Store, Truck, Users, UtensilsCrossed, Wrench, Layers, Settings2, LifeBuoy, RefreshCw, Workflow, Boxes,
  BarChart3, FolderOpen, ShieldCheck, Code2, Database, LayoutDashboard, ClipboardList, Eye, Target, Handshake, Clock,
  Globe, Smartphone, Lock, Cloud, Zap, Printer, Wallet, Calculator, GraduationCap, Stethoscope, ShoppingCart, Factory,
  Sparkles, MessageSquare, Bell, CalendarDays, MapPin, Rocket, Lightbulb, Search, Headphones, Plug, BookOpen, Cpu, WifiOff,
  PenTool, LineChart, ScanText, Keyboard, TrendingUp, BellRing, ScanBarcode, IndianRupee, ChefHat, QrCode, HandCoins, PackageCheck, ArrowRightLeft, HardDrive, Monitor, Ticket, ClipboardCheck, Banknote, NotebookPen, ShoppingBag, PiggyBank, Wifi, Tablet, MonitorSmartphone, CookingPot, Percent, UserCheck, Undo2, UserPlus, Share2, Presentation, MessageCircle, Megaphone, PhoneCall, Link2, BadgeCheck, LogOut, Settings,
  IdCard, Camera, FileSignature, Upload, Laptop, User, Mail, BriefcaseBusiness, Award, Hourglass, Route, Footprints, CircleCheck, Sun, Moon
} from 'lucide-react';

const ICONS = {
  ArrowRight, Briefcase, Building2, CakeSlice, Check, Coffee, FileText, Gauge, HardHat, Package, Pill, Receipt, Ruler,
  Scissors, Store, Truck, Users, UtensilsCrossed, Wrench, Layers, Settings2, LifeBuoy, RefreshCw, Workflow, Boxes,
  BarChart3, FolderOpen, ShieldCheck, Code2, Database, LayoutDashboard, ClipboardList, Eye, Target, Handshake, Clock,
  Globe, Smartphone, Lock, Cloud, Zap, Printer, Wallet, Calculator, GraduationCap, Stethoscope, ShoppingCart, Factory,
  Sparkles, MessageSquare, Bell, CalendarDays, MapPin, Rocket, Lightbulb, Search, Headphones, Plug, BookOpen, Cpu, WifiOff,
  PenTool, LineChart, ScanText, Keyboard, TrendingUp, BellRing, ScanBarcode, IndianRupee, ChefHat, QrCode, HandCoins, PackageCheck, ArrowRightLeft, HardDrive, Monitor, Ticket, ClipboardCheck, Banknote, NotebookPen, ShoppingBag, PiggyBank, Wifi, Tablet, MonitorSmartphone, CookingPot, Percent, UserCheck, Undo2, UserPlus, Share2, Presentation, MessageCircle, Megaphone, PhoneCall, Link2, BadgeCheck, LogOut, Settings,
  IdCard, Camera, FileSignature, Upload, Laptop, User, Mail, BriefcaseBusiness, Award, Hourglass, Route, Footprints, CircleCheck, Sun, Moon
};
export const ICON_NAMES = Object.keys(ICONS).filter((n) => n !== 'ArrowRight' && n !== 'Check').sort();

export const cx = (...c) => c.filter(Boolean).join(' ');

export function Icon({ name, size = 20, className, strokeWidth = 1.75 }) {
  const C = ICONS[name] || Boxes;
  return <C size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}

/**
 * Link that works everywhere: router links inside the app, plain links for external URLs,
 * pages that need a full load (custom HTML products) and outside a router (shared header/footer
 * on custom HTML pages).
 */
export function SmartLink({ href = '/', hard, newTab, children, ...props }) {
  const inRouter = useInRouterContext();
  const external = /^(https?:|mailto:|tel:)/i.test(href);
  if (external || hard || !inRouter) {
    const nt = newTab && /^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return <a href={href} {...nt} {...props}>{children}</a>;
  }
  return <Link to={href} {...props}>{children}</Link>;
}

export const Container = ({ className, children }) => (
  <div className={cx('mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-8', className)}>{children}</div>
);

export function Section({ id, tone = 'white', className, children }) {
  const tones = { white: 'bg-white', soft: 'bg-rv-soft', dark: 'bg-rv-night text-white' };
  return (
    <section id={id} className={cx('py-20 md:py-28 scroll-mt-20', tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}

export const Eyebrow = ({ children, dark }) => (
  <p className={cx('text-[13px] font-semibold uppercase tracking-[0.12em]', dark ? 'text-[#8FB2F5]' : 'text-rv-blue')}>{children}</p>
);

export function SectionHeading({ eyebrow, title, text, align = 'center', dark, className }) {
  return (
    <div className={cx(align === 'center' ? 'mx-auto text-center' : '', 'max-w-[720px]', className)}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2 className={cx('mt-3 text-[30px] md:text-[40px] font-semibold tracking-[-0.025em] leading-[1.12]', dark ? 'text-white' : 'text-rv-ink')}>{title}</h2>
      {text && <p className={cx('mt-4 text-[17px] md:text-lg leading-relaxed', dark ? 'text-white/70' : 'text-rv-slate')}>{text}</p>}
    </div>
  );
}

const BTN = {
  primary: 'bg-rv-blue text-white hover:bg-rv-blue-dark shadow-[0_1px_2px_rgba(18,24,51,.12),inset_0_1px_0_rgba(255,255,255,.15)]',
  dark: 'bg-rv-ink text-white hover:bg-rv-navy',
  outline: 'bg-white text-rv-ink border border-rv-line hover:border-[#cfd3e1] hover:bg-rv-soft',
  ghost: 'text-rv-ink hover:bg-rv-soft',
  light: 'bg-white text-rv-ink hover:bg-white/90',
  'outline-dark': 'border border-white/20 text-white hover:bg-white/10'
};
const SIZE = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-[15px]', lg: 'h-12 px-6 text-base' };

// Renders a router Link for internal paths, <a> for external URLs and <button> otherwise.
export function Button({ to, href, variant = 'primary', size = 'md', className, children, arrow, ...props }) {
  const cls = cx('inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-blue/40 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed', BTN[variant], SIZE[size], className);
  const inner = <>{children}{arrow && <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />}</>;
  if (to) return <SmartLink href={to} className={cls} {...props}>{inner}</SmartLink>;
  if (href) return <a href={href} className={cls} {...props}>{inner}</a>;
  return <button type="button" className={cls} {...props}>{inner}</button>;
}

export function Badge({ tone = 'blue', children, className }) {
  const t = {
    blue: 'bg-rv-blue-soft text-rv-blue-dark',
    violet: 'bg-rv-violet-soft text-[#5B2BB5]',
    amber: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    gray: 'bg-rv-soft text-rv-slate ring-1 ring-rv-line',
    dark: 'bg-white/10 text-white/80'
  }[tone];
  return <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', t, className)}>{children}</span>;
}

export const PlannedBadge = () => <Badge tone="amber">In development</Badge>;

export function CheckItem({ children, dark, muted }) {
  return (
    <li className="flex gap-3">
      <span className={cx('mt-[3px] flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full', muted ? 'bg-rv-soft text-rv-muted ring-1 ring-rv-line' : dark ? 'bg-white/10 text-[#8FB2F5]' : 'bg-rv-blue-soft text-rv-blue')}>
        <Check size={12} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span>{children}</span>
    </li>
  );
}

export function IconBox({ name, className }) {
  return (
    <span className={cx('flex h-10 w-10 items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue shadow-[0_1px_2px_rgba(18,24,51,.05)]', className)}>
      <Icon name={name} size={20} />
    </span>
  );
}

export function Card({ className, children, as: As = 'div', ...props }) {
  return (
    <As className={cx('rounded-2xl border border-rv-line bg-white shadow-[0_1px_2px_rgba(18,24,51,.04)]', className)} {...props}>{children}</As>
  );
}

// Fades content in as it scrolls into view. Content is visible without JavaScript and in the
// prerendered HTML; only elements below the fold at load time are animated.
export function Reveal({ children, className, delay = 0, as: As = 'div' }) {
  const ref = useRef(null);
  const [state, setState] = useState('static');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return undefined;
    setState('hidden');
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState('in'); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <As ref={ref} className={cx(state !== 'static' && 'rv-reveal', state === 'in' && 'rv-in', className)} style={delay && state !== 'static' ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </As>
  );
}

export function FAQ({ items }) {
  return (
    <div className="mx-auto max-w-[820px] divide-y divide-rv-line border-y border-rv-line">
      {items.map((it) => { const [q, a] = Array.isArray(it) ? it : [it.q, it.a]; return (
        <details key={q} className="group py-1 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[17px] font-medium text-rv-ink">
            {q}
            <span className="relative h-4 w-4 flex-none text-rv-muted" aria-hidden="true">
              <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current" />
              <span className="absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-200 group-open:scale-y-0" />
            </span>
          </summary>
          <p className="whitespace-pre-line pb-6 pr-10 text-[15px] leading-relaxed text-rv-slate">{a}</p>
        </details>
      ); })}
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-rv-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.href || it.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href && i < items.length - 1 ? <SmartLink href={it.href} className="hover:text-rv-ink">{it.label}</SmartLink> : <span aria-current="page" className="text-rv-slate">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const breadcrumbLd = (base, items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: `${base}${it.href === '/' ? '/' : it.href}` }))
});

export const faqLd = (items) => (items?.length ? {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((it) => { const [q, a] = Array.isArray(it) ? it : [it.q, it.a]; return { '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }; })
} : null);

export function Skeleton({ className }) {
  return <div className={cx('animate-pulse rounded-xl bg-rv-soft', className)} />;
}

export function PageLoading() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-24" aria-busy="true" aria-live="polite">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="mt-6 h-12 w-3/4" />
      <Skeleton className="mt-4 h-6 w-1/2" />
      <div className="mt-12 grid gap-6 md:grid-cols-3"><Skeleton className="h-48" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div>
    </div>
  );
}

/** Image from the media library or a URL, with lazy loading and no layout shift when sized. */
export function Img({ src, alt = '', className, eager, width, height, sizes }) {
  if (!src) return null;
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" width={width} height={height} sizes={sizes} {...(eager ? { fetchpriority: 'high' } : {})} />;
}
