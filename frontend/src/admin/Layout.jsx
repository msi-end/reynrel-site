import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { Icon, cx } from './ui';
import { useSettings } from '../site/lib/data';

// Related pages share one sidebar entry and appear as tabs at the top of the page.
const S = (k, label) => [`settings/${k}`, label, '*'];
const AREAS = {
  leads: { title: 'Leads', tabs: [['leads', 'All leads', 'leads'], ['partner-inquiries', 'Partner inquiries', 'leads']] },
  taxonomy: { title: 'Categories & tags', tabs: [['categories', 'Categories', 'categories'], ['tags', 'Tags', 'categories']] },
  website: {
    title: 'Website settings',
    tabs: [S('company', 'Company'), S('contact', 'Contact'), S('social', 'Social media'), S('header', 'Header & menu'), S('footer', 'Footer'),
      S('branding', 'Theme'), S('popup', 'Lead popup'), S('trust', 'Customer proof'), S('partner', 'Partner program'), S('consent', 'Form consent')]
  },
  seo: { title: 'SEO', tabs: [S('seo', 'SEO settings'), ['pages', 'Pages', 'pages'], ['redirects', 'Redirects', 'redirects']] }
};

// [path, label, icon, permission] or [area, label, icon] for grouped pages.
const NAV = [
  { group: 'Overview', items: [['', 'Dashboard', 'LayoutDashboard', 'dashboard']] },
  { group: 'Sales', items: [[AREAS.leads, 'Leads', 'Inbox'], ['customers', 'Customers', 'Building2', 'customers']] },
  { group: 'Content', items: [['products', 'Products', 'Package', 'products'], ['services', 'Services', 'Briefcase', 'services'], ['posts', 'Insights', 'FileText', 'posts'], [AREAS.taxonomy, 'Categories & tags', 'Tags'], ['media', 'Media library', 'Image', 'media']] },
  { group: 'Website', items: [[AREAS.website, 'Website settings', 'Settings'], [AREAS.seo, 'SEO', 'SearchIcon']] },
  { group: 'System', items: [['users', 'Users & roles', 'Users', '*'], ['audit', 'Activity log', 'History', '*'], ['backups', 'Backups', 'DatabaseBackup', '*']] }
];

const under = (pathname, path) => (path ? pathname === `/admin/${path}` || pathname.startsWith(`/admin/${path}/`) : pathname === '/admin' || pathname === '/admin/');

function AreaTabs({ pathname, can }) {
  const area = Object.values(AREAS).find((a) => a.tabs.some(([to]) => pathname === `/admin/${to}`));
  if (!area) return null;
  const tabs = area.tabs.filter(([, , perm]) => can(perm));
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{area.title}</p>
      {tabs.length > 1 && (
        <nav aria-label={area.title} className="mt-2 flex gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(([to, label]) => (
            <NavLink key={to} to={`/admin/${to}`} end className={({ isActive }) => cx('-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium', isActive ? 'border-rv-blue text-rv-blue' : 'border-transparent text-slate-500 hover:text-slate-800')}>{label}</NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}

export default function Layout({ children }) {
  const { user, can, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const company = useSettings().company?.name || 'Reyven Technologies';
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <nav aria-label="Admin" className="space-y-6 px-3 py-5">
      {NAV.map((g) => {
        const items = g.items.map(([target, label, icon, perm]) => {
          if (typeof target === 'string') return can(perm) ? { to: target, label, icon, active: under(pathname, target) } : null;
          const tabs = target.tabs.filter(([, , p]) => can(p));
          return tabs.length ? { to: tabs[0][0], label, icon, active: target.tabs.some(([t]) => under(pathname, t)) } : null;
        }).filter(Boolean);
        if (!items.length) return null;
        return (
          <div key={g.group}>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g.group}</p>
            <ul className="mt-1.5 space-y-0.5">
              {items.map(({ to, label, icon, active }) => (
                <li key={label}>
                  <Link to={`/admin${to ? `/${to}` : ''}`} aria-current={active ? 'page' : undefined}
                    className={cx('flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm', active ? 'bg-white font-medium text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900')}>
                    <Icon name={icon} size={16} className={cx('shrink-0', active ? 'text-rv-blue' : 'text-slate-400')} />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto border-r border-slate-200 bg-slate-100/70 lg:block">
        <Link to="/admin" className="flex h-14 items-center gap-2 border-b border-slate-200 px-5 font-semibold tracking-tight">
          <img src="/assets/brand/reyven-mark.png" alt="" className="h-6 w-6" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          <span className="truncate">{company}</span>
        </Link>
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/30" />
          <aside className="absolute inset-y-0 left-0 w-64 overflow-y-auto bg-slate-100" onClick={(e) => e.stopPropagation()}>{nav}</aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button type="button" className="rounded p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="Menu" /></button>
          <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 sm:inline-flex">View website <Icon name="ExternalLink" size={14} /></a>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/admin/account" className="text-right text-sm leading-tight hover:opacity-80">
              <span className="block font-medium text-slate-900">{user.name}</span>
              <span className="block text-xs text-slate-500">{user.roleLabel}</span>
            </Link>
            <button type="button" onClick={logout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Sign out" title="Sign out"><Icon name="LogOut" /></button>
          </div>
        </header>
        {user.mustChangePassword && pathname !== '/admin/account' && (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-sm text-amber-900">
            <Icon name="AlertTriangle" size={15} className="mr-1.5 inline" />
            You are using a temporary or default password. <Link to="/admin/account" className="font-semibold underline">Change it now</Link>.
          </div>
        )}
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8"><AreaTabs pathname={pathname} can={can} />{children}</main>
      </div>
    </div>
  );
}
