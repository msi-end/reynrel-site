// Partner dashboard (/partner): balance and withdrawals, referring businesses, payout details.
// Built for phones first: most partners use it on mobile.
import React, { createContext, useContext, useEffect, useId, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { PARTNER_TOKEN_KEY, partnerApi as api, publicApi } from '../lib/apiClient';
import { useSite, whatsappLink } from '../site/lib/data';
import { Icon, cx } from '../site/components/ui';

const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
const day = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const errOf = (e) => ({ message: e?.response?.data?.error || 'Something went wrong. Please try again.', fields: e?.response?.data?.errors || {} });
const store = {
  get: () => { try { return localStorage.getItem(PARTNER_TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(PARTNER_TOKEN_KEY, t); } catch { /* ignore */ } },
  clear: () => { try { localStorage.removeItem(PARTNER_TOKEN_KEY); } catch { /* ignore */ } }
};

const Ctx = createContext(null);
const usePartner = () => useContext(Ctx);

const SALE = {
  new: ['New', 'bg-blue-50 text-blue-700', 'We will call them soon'],
  demo: ['Demo / talking', 'bg-violet-50 text-violet-700', 'Our team is talking to them'],
  won: ['Paid', 'bg-emerald-50 text-emerald-700', 'Commission added'],
  lost: ['Did not buy', 'bg-slate-100 text-slate-600', 'No commission']
};
const PAYOUT = { requested: ['Processing', 'bg-amber-50 text-amber-800'], paid: ['Paid', 'bg-emerald-50 text-emerald-700'], rejected: ['Returned to balance', 'bg-red-50 text-red-700'] };

const input = (err) => cx('block w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] text-rv-ink placeholder:text-rv-muted/70 focus:outline-none focus:ring-4',
  err ? 'border-red-400 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10');

function F({ label, error, help, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-rv-ink">{label}</label>
      {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined })}
      {error ? <p className="mt-1.5 text-[13px] text-red-600">{error}</p> : help ? <p className="mt-1.5 text-[13px] text-rv-muted">{help}</p> : null}
    </div>
  );
}
function Btn({ children, className, variant = 'primary', ...p }) {
  const v = { primary: 'bg-rv-blue text-white hover:bg-rv-blue-dark', light: 'bg-white text-rv-ink ring-1 ring-rv-line hover:bg-rv-soft', green: 'bg-emerald-600 text-white hover:bg-emerald-700' }[variant];
  return <button type="button" className={cx('inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50', v, className)} {...p}>{children}</button>;
}
const Box = ({ className, children }) => <section className={cx('rounded-2xl border border-rv-line bg-white p-5', className)}>{children}</section>;
const Alert = ({ children, tone = 'red' }) => (children ? <p role="alert" className={cx('rounded-xl px-3.5 py-2.5 text-sm', tone === 'red' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800')}>{children}</p> : null);

// ---------- Set your password (link in the welcome email) ----------
function SetPasswordLink() {
  const { token } = useParams();
  const { signedIn } = usePartner();
  const navigate = useNavigate();
  const [info, setInfo] = useState(undefined);
  const [error, setError] = useState('');
  const [v, setV] = useState({ password: '', confirm: '' });
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    publicApi.get(`/partner/set-password/${encodeURIComponent(token)}`).then((r) => setInfo(r.data)).catch((e) => { setInfo(null); setError(errOf(e).message); });
  }, [token]);
  const submit = async (e) => {
    e.preventDefault();
    const f = {};
    if (v.password.length < 8) f.password = 'Use at least 8 characters.';
    else if (v.password !== v.confirm) f.confirm = 'The two passwords are different.';
    setFields(f);
    if (Object.keys(f).length) return;
    setBusy(true); setError('');
    try {
      const r = await publicApi.post('/partner/set-password', { token, password: v.password });
      signedIn(r.data);
      navigate('/partner', { replace: true });
    } catch (ex) { setError(errOf(ex).message); setFields(errOf(ex).fields); }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-rv-soft px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold text-rv-ink"><img src="/assets/brand/reyven-mark.png" alt="" className="h-8 w-8" />Reyven Partners</Link>
        {info === undefined ? <p className="text-center text-rv-muted">Loading…</p> : !info ? (
          <div className="space-y-4 rounded-3xl border border-rv-line bg-white p-6 text-center shadow-sm">
            <h1 className="text-xl font-semibold">This link does not work</h1>
            <p className="text-sm text-rv-slate">{error}</p>
            <Link to="/partner/login" className="inline-block font-medium text-rv-blue">Go to sign in</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 rounded-3xl border border-rv-line bg-white p-6 shadow-sm">
            <div>
              <h1 className="text-xl font-semibold text-rv-ink">Welcome, {info.name.split(/\s+/)[0]}!</h1>
              <p className="mt-1 text-sm text-rv-slate">Choose a password for your partner dashboard. You sign in with your mobile number <b>{info.phone}</b> and this password.</p>
            </div>
            <F label="New password" error={fields.password} help="At least 8 characters."><input className={input(fields.password)} type="password" autoComplete="new-password" value={v.password} onChange={(e) => setV((x) => ({ ...x, password: e.target.value }))} /></F>
            <F label="Type it again" error={fields.confirm}><input className={input(fields.confirm)} type="password" autoComplete="new-password" value={v.confirm} onChange={(e) => setV((x) => ({ ...x, confirm: e.target.value }))} /></F>
            <Alert>{error}</Alert>
            <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Saving…' : 'Set password and open dashboard'}</Btn>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------- Sign in ----------
function Login() {
  const { signIn } = usePartner();
  const { settings: s } = useSite();
  const navigate = useNavigate();
  const [v, setV] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await signIn(v.identifier, v.password); navigate('/partner', { replace: true }); } catch (ex) { setError(errOf(ex).message); }
    setBusy(false);
  };
  const wa = whatsappLink(s, 'Hi, I am a Reyven partner and I forgot my password.');
  return (
    <div className="flex min-h-screen items-center justify-center bg-rv-soft px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 text-lg font-semibold text-rv-ink"><img src="/assets/brand/reyven-mark.png" alt="" className="h-8 w-8" />Reyven Partners</Link>
        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-rv-line bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-rv-ink">Sign in to your dashboard</h1>
          <F label="Mobile number"><input className={input()} inputMode="tel" autoComplete="username" value={v.identifier} onChange={(e) => setV((x) => ({ ...x, identifier: e.target.value }))} /></F>
          <F label="Password"><input className={input()} type="password" autoComplete="current-password" value={v.password} onChange={(e) => setV((x) => ({ ...x, password: e.target.value }))} /></F>
          <Alert>{error}</Alert>
          <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
          {wa && <p className="text-center text-sm text-rv-muted">Forgot your password? <a href={wa} className="font-medium text-rv-blue">Message us on WhatsApp</a></p>}
        </form>
        <p className="mt-6 text-center text-sm text-rv-slate">Not a partner yet? <a href="/partners" className="font-medium text-rv-blue">See how it works and apply</a></p>
      </div>
    </div>
  );
}

function SetPassword({ first }) {
  const { me, refresh, setToken } = usePartner();
  const [v, setV] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const save = async (e) => {
    e.preventDefault();
    if (v.newPassword !== v.confirm) { setErrors({ confirm: 'The two passwords do not match.' }); return; }
    try {
      const r = await api.put('/partner/me/password', v);
      setToken(r.data.token);
      setV({ currentPassword: '', newPassword: '', confirm: '' }); setErrors({}); setDone('Password changed.');
      refresh(r.data.partner);
    } catch (ex) { setErrors(errOf(ex).fields); }
  };
  return (
    <form onSubmit={save} className="space-y-4">
      {first && <><h1 className="text-xl font-semibold text-rv-ink">Welcome, {me.name}! Set your own password.</h1><p className="text-sm text-rv-slate">Replace the temporary password we sent you. Use at least 8 characters.</p></>}
      <F label={first ? 'Temporary password' : 'Current password'} error={errors.currentPassword}><input className={input(errors.currentPassword)} type="password" autoComplete="current-password" value={v.currentPassword} onChange={(e) => setV((x) => ({ ...x, currentPassword: e.target.value }))} /></F>
      <F label="New password" error={errors.newPassword}><input className={input(errors.newPassword)} type="password" autoComplete="new-password" value={v.newPassword} onChange={(e) => setV((x) => ({ ...x, newPassword: e.target.value }))} /></F>
      <F label="New password again" error={errors.confirm}><input className={input(errors.confirm)} type="password" autoComplete="new-password" value={v.confirm} onChange={(e) => setV((x) => ({ ...x, confirm: e.target.value }))} /></F>
      <Alert tone="green">{done}</Alert>
      <Btn type="submit" className="w-full">Save password</Btn>
    </form>
  );
}

// ---------- Layout ----------
const TABS = [['', 'Home', 'LayoutDashboard'], ['refer', 'Refer', 'UserPlus'], ['referrals', 'Referrals', 'Users'], ['wallet', 'Withdraw', 'Wallet'], ['profile', 'Profile', 'Settings']];

function Shell({ children }) {
  const { me, signOut } = usePartner();
  // Keep focused fields and buttons clear of the fixed bottom menu on phones.
  useEffect(() => {
    const el = document.documentElement;
    el.style.scrollPaddingBottom = '96px';
    return () => { el.style.scrollPaddingBottom = ''; };
  }, []);
  return (
    <div className="min-h-screen bg-rv-soft pb-24 md:pb-10">
      <header className="sticky top-0 z-20 border-b border-rv-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <Link to="/partner" className="flex items-center gap-2 font-semibold text-rv-ink"><img src="/assets/brand/reyven-mark.png" alt="" className="h-7 w-7" /><span>Partners</span></Link>
          <nav className="ml-6 hidden gap-1 md:flex" aria-label="Partner dashboard">
            {TABS.map(([to, label]) => <NavLink key={to} to={`/partner${to ? `/${to}` : ''}`} end={!to} className={({ isActive }) => cx('rounded-lg px-3 py-1.5 text-sm', isActive ? 'bg-rv-blue-soft font-medium text-rv-blue' : 'text-rv-slate hover:text-rv-ink')}>{label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-rv-slate sm:inline">{me.name} · <span className="font-mono text-xs">{me.code}</span></span>
            <button type="button" onClick={signOut} className="rounded-lg p-2 text-rv-muted hover:bg-rv-soft hover:text-rv-ink" aria-label="Sign out" title="Sign out"><Icon name="LogOut" size={18} /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl overflow-x-hidden px-4 py-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-rv-line bg-white md:hidden" aria-label="Partner dashboard">
        {TABS.map(([to, label, icon]) => (
          <NavLink key={to} to={`/partner${to ? `/${to}` : ''}`} end={!to} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-2.5 text-[11px]', isActive ? 'font-semibold text-rv-blue' : 'text-rv-muted')}>
            <Icon name={icon} size={20} />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

// ---------- Pages ----------
function WalletCard({ me, action = true }) {
  const w = me.wallet;
  const pct = Math.min(100, Math.round((Math.max(0, w.available) / w.min) * 100));
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rv-blue to-[#4F46E5] p-6 text-white shadow-[0_20px_40px_-20px_rgba(47,107,222,.7)]">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <p className="text-sm text-white/75">Your balance</p>
      <p className="mt-1 text-[40px] font-semibold leading-none tracking-tight">{inr(w.available)}</p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to the withdrawal minimum">
        <div className="h-full rounded-full bg-emerald-300 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-sm text-white/85">
        {w.requested > 0 ? `${inr(w.requested)} withdrawal is being processed.` : w.available >= w.min ? 'You can withdraw now!' : `${inr(w.toMinimum)} more to withdraw (minimum ${inr(w.min)})`}
      </p>
      {action && (w.canWithdraw
        ? <Link to="/partner/wallet" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-rv-blue"><Icon name="Banknote" size={18} />Withdraw {inr(w.available)}</Link>
        : <Link to="/partner/refer" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-5 font-semibold text-white ring-1 ring-white/30"><Icon name="UserPlus" size={18} />Refer a business</Link>)}
    </div>
  );
}

function ShareLink({ me }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/?ref=${me.code}`;
  const msg = `Still billing by hand? Reyven makes billing, GST and stock simple for shops, restaurants and salons. See it here: ${link}`;
  return (
    <Box>
      <h2 className="flex items-center gap-2 font-semibold text-rv-ink"><Icon name="Link2" size={18} className="text-rv-blue" />Your referral link</h2>
      <p className="mt-1 text-sm text-rv-slate">Share it with business owners. If they send an enquiry through it within 30 days, it is added to your referrals.</p>
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-rv-soft px-3 py-2.5"><code className="min-w-0 flex-1 truncate text-sm">{link}</code>
        <button type="button" className="text-sm font-medium text-rv-blue" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] font-semibold text-white"><Icon name="MessageCircle" size={18} />Share on WhatsApp</a>
    </Box>
  );
}

function SaleRow({ s }) {
  const [label, cls, hint] = SALE[s.status] || SALE.new;
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-rv-ink">{s.customerName}{s.businessName ? <span className="font-normal text-rv-muted"> · {s.businessName}</span> : null}</p>
        <p className="text-xs text-rv-muted">{s.productName} · {day(s.createdAt)} · {hint}</p>
      </div>
      <div className="text-right"><span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', cls)}>{label}</span>{s.status === 'won' && <p className="mt-1 text-sm font-semibold text-emerald-600">+{inr(s.commission)}</p>}</div>
    </li>
  );
}

function Home() {
  const { me } = usePartner();
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="min-w-0 space-y-5">
        <h1 className="text-2xl font-semibold text-rv-ink">Hi {me.name.split(' ')[0]} 👋</h1>
        <WalletCard me={me} />
        <div className="grid grid-cols-3 gap-3">
          {[['Total earned', inr(me.wallet.earned)], ['Paid to you', inr(me.wallet.paid)], ['Open referrals', me.wallet.open]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-rv-line bg-white p-3.5"><p className="text-xs text-rv-muted">{l}</p><p className="mt-1 text-lg font-semibold text-rv-ink">{v}</p></div>
          ))}
        </div>
        <Box>
          <div className="flex items-center justify-between"><h2 className="font-semibold text-rv-ink">Latest referrals</h2><Link to="/partner/referrals" className="text-sm text-rv-blue">See all</Link></div>
          {me.sales.length ? <ul className="mt-1 divide-y divide-rv-line">{me.sales.slice(0, 5).map((s) => <SaleRow key={s.id} s={s} />)}</ul> : (
            <div className="py-6 text-center"><p className="text-sm text-rv-slate">No referrals yet. Your first one is one call away.</p><Link to="/partner/refer" className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-rv-blue px-5 font-semibold text-white"><Icon name="UserPlus" size={18} />Refer a business</Link></div>
          )}
        </Box>
      </div>
      <div className="min-w-0 space-y-5 lg:pt-12">
        <Box>
          <h2 className="font-semibold text-rv-ink">What you earn</h2>
          <ul className="mt-3 space-y-3">
            {me.products.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                {p.logo ? <img src={p.logo} alt="" className="h-9 w-9 rounded-lg object-contain" /> : <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rv-blue-soft text-rv-blue"><Icon name={p.icon} size={18} /></span>}
                <div className="min-w-0 flex-1"><p className="font-medium text-rv-ink">{p.name}</p><p className="truncate text-xs text-rv-muted">{p.tagline}</p></div>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700">{p.rate.type === 'percent' ? `${p.rate.value}%` : inr(p.perSale)}</span>
              </li>
            ))}
          </ul>
        </Box>
        <ShareLink me={me} />
      </div>
    </div>
  );
}

function Refer() {
  const { me, refresh } = usePartner();
  const blank = { customerName: '', customerPhone: '', businessName: '', city: '', productId: me.products[0]?.id || '', note: '' };
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setV((x) => ({ ...x, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined })); };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setDone('');
    try { const r = await api.post('/partner/referrals', v); refresh(r.data); setDone(`${v.customerName} added. Our team will call them soon.`); setV(blank); setErrors({}); } catch (ex) { setErrors(errOf(ex).fields); }
    setBusy(false);
  };
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold text-rv-ink">Refer a business</h1>
      <p className="mt-1 text-rv-slate">Tell the owner we will call. Then add them here — we take it from there.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-rv-line bg-white p-5">
        <F label="Owner’s name" error={errors.customerName}><input className={input(errors.customerName)} value={v.customerName} onChange={set('customerName')} /></F>
        <F label="Owner’s mobile number" error={errors.customerPhone}><input className={input(errors.customerPhone)} inputMode="tel" value={v.customerPhone} onChange={set('customerPhone')} /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Business name"><input className={input()} value={v.businessName} onChange={set('businessName')} placeholder="Sharma General Store" /></F>
          <F label="City"><input className={input()} value={v.city} onChange={set('city')} /></F>
        </div>
        <F label="What do they need?" error={errors.productId}>
          <select className={input(errors.productId)} value={v.productId} onChange={set('productId')}>
            {me.products.map((p) => <option key={p.id} value={p.id}>{p.name} — you earn {p.label.toLowerCase()}</option>)}
          </select>
        </F>
        <F label="Anything we should know?" help="Type of business, best time to call, what they use today."><textarea rows={3} className={input()} value={v.note} onChange={set('note')} /></F>
        <Alert tone="green">{done}</Alert>
        <Btn type="submit" className="w-full" disabled={busy}>{busy ? 'Adding…' : 'Add referral'}</Btn>
      </form>
    </div>
  );
}

function Referrals() {
  const { me } = usePartner();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold text-rv-ink">Your referrals</h1><p className="mt-1 text-rv-slate">You earn when a referral turns <b>Paid</b>.</p></div><Link to="/partner/refer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-rv-blue px-5 font-semibold text-white"><Icon name="UserPlus" size={18} />Add</Link></div>
      <ol className="mt-5 grid grid-cols-2 gap-2 text-center text-[12px] sm:grid-cols-4">
        {Object.entries(SALE).map(([k, [l, cls, hint]]) => <li key={k} className="rounded-xl border border-rv-line bg-white p-2.5"><span className={cx('rounded-full px-2 py-0.5 font-medium', cls)}>{l}</span><p className="mt-1.5 text-rv-muted">{hint}</p></li>)}
      </ol>
      <Box className="mt-5">{me.sales.length ? <ul className="divide-y divide-rv-line">{me.sales.map((s) => <SaleRow key={s.id} s={s} />)}</ul> : <p className="py-6 text-center text-sm text-rv-slate">No referrals yet.</p>}</Box>
    </div>
  );
}

function Wallet() {
  const { me, refresh } = usePartner();
  const [p, setP] = useState({ method: 'upi', ...me.payout });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const w = me.wallet;
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e.target.value }));
  const savePayout = async () => {
    setMsg('');
    try { const r = await api.put('/partner/me/payout', p); refresh(r.data); setErrors({}); setMsg('Payout details saved.'); } catch (ex) { setErrors(errOf(ex).fields); }
  };
  const withdraw = async () => {
    setBusy(true); setMsg('');
    try { const r = await api.post('/partner/withdrawals', {}); refresh(r.data); setMsg(`Withdrawal requested. We will send it within ${me.payoutDays} working days.`); } catch (ex) { setErrors(errOf(ex).fields); setMsg(''); }
    setBusy(false);
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <h1 className="text-2xl font-semibold text-rv-ink">Withdraw</h1>
        <WalletCard me={me} action={false} />
        <Box>
          {w.canWithdraw ? <>
            <p className="text-rv-ink">Withdraw your full balance of <b>{inr(w.available)}</b> to {me.payout.method === 'bank' ? 'your bank account' : <>UPI <b>{me.payout.upiId || '—'}</b></>}.</p>
            {!me.payoutReady && <p className="mt-2 text-sm text-amber-700">Add your payout details first (below).</p>}
            <Btn variant="green" className="mt-4 w-full" disabled={busy || !me.payoutReady} onClick={withdraw}><Icon name="Banknote" size={18} />Withdraw {inr(w.available)}</Btn>
          </> : <p className="text-sm text-rv-slate">{w.requested > 0 ? `Your withdrawal of ${inr(w.requested)} is being processed. We pay within ${me.payoutDays} working days.` : `You can withdraw once your balance reaches ${inr(w.min)}. Just ${inr(w.toMinimum)} to go.`}</p>}
          {errors.amount && <p className="mt-3 text-sm text-red-600">{errors.amount}</p>}
          {errors.payout && <p className="mt-3 text-sm text-red-600">{errors.payout}</p>}
          {msg && <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{msg}</p>}
        </Box>
        <Box>
          <h2 className="font-semibold text-rv-ink">Payout history</h2>
          {me.payouts.length ? (
            <ul className="mt-2 divide-y divide-rv-line">
              {me.payouts.map((x) => (
                <li key={x.id} className="flex items-center justify-between py-3">
                  <div><p className="font-semibold text-rv-ink">{inr(x.amount)}</p><p className="text-xs text-rv-muted">{day(x.paidAt || x.requestedAt)}{x.reference ? ` · Ref ${x.reference}` : ''}{x.note ? ` · ${x.note}` : ''}</p></div>
                  <span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', PAYOUT[x.status]?.[1])}>{PAYOUT[x.status]?.[0]}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-rv-muted">No payouts yet.</p>}
        </Box>
      </div>
      <div className="min-w-0 lg:pt-12">
        <Box>
          <h2 className="font-semibold text-rv-ink">Where should we send your money?</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[['upi', 'UPI'], ['bank', 'Bank account']].map(([k, l]) => <button key={k} type="button" onClick={() => setP((x) => ({ ...x, method: k }))} className={cx('h-11 rounded-xl border text-sm font-semibold', p.method === k ? 'border-rv-blue bg-rv-blue-soft text-rv-blue' : 'border-rv-line text-rv-slate')}>{l}</button>)}
          </div>
          <div className="mt-4 space-y-4">
            {p.method === 'upi' ? <F label="UPI ID" error={errors.upiId}><input className={input(errors.upiId)} value={p.upiId || ''} onChange={set('upiId')} placeholder="9876543210@ybl" /></F> : <>
              <F label="Account holder name"><input className={input()} value={p.accountName || ''} onChange={set('accountName')} /></F>
              <F label="Account number" error={errors.accountNumber}><input className={input(errors.accountNumber)} inputMode="numeric" value={p.accountNumber || ''} onChange={set('accountNumber')} /></F>
              <F label="IFSC code" error={errors.ifsc}><input className={input(errors.ifsc)} value={p.ifsc || ''} onChange={set('ifsc')} /></F>
            </>}
            <F label="PAN" error={errors.pan} help="Needed for tax records before your first payout."><input className={input(errors.pan)} value={p.pan || ''} onChange={set('pan')} /></F>
            <Btn variant="light" className="w-full" onClick={savePayout}>Save payout details</Btn>
          </div>
        </Box>
      </div>
    </div>
  );
}

function Profile() {
  const { me, refresh, signOut } = usePartner();
  const [v, setV] = useState({ email: me.email, city: me.city, state: me.state, businessName: me.businessName });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const save = async () => {
    try { const r = await api.put('/partner/me', v); refresh(r.data); setMsg('Saved.'); setErrors({}); } catch (ex) { setErrors(errOf(ex).fields); }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Box>
        <h1 className="text-xl font-semibold text-rv-ink">Your details</h1>
        <dl className="mt-4 grid grid-cols-[110px_1fr] gap-y-2 text-sm"><dt className="text-rv-muted">Name</dt><dd>{me.name}</dd><dt className="text-rv-muted">Mobile</dt><dd>{me.phone}</dd><dt className="text-rv-muted">Partner code</dt><dd className="font-mono">{me.code}</dd></dl>
        <div className="mt-4 space-y-4">
          <F label="Business name"><input className={input()} value={v.businessName} onChange={set('businessName')} /></F>
          <F label="Email" error={errors.email}><input className={input(errors.email)} type="email" value={v.email} onChange={set('email')} /></F>
          <div className="grid grid-cols-2 gap-3"><F label="City"><input className={input()} value={v.city} onChange={set('city')} /></F><F label="State"><input className={input()} value={v.state} onChange={set('state')} /></F></div>
          <Alert tone="green">{msg}</Alert>
          <Btn variant="light" className="w-full" onClick={save}>Save</Btn>
        </div>
        <p className="mt-4 text-xs text-rv-muted">To change your name or mobile number, contact us.</p>
      </Box>
      <Box>
        <h2 className="mb-4 text-xl font-semibold text-rv-ink">Change password</h2>
        <SetPassword />
        <Btn variant="light" className="mt-6 w-full" onClick={signOut}><Icon name="LogOut" size={18} />Sign out</Btn>
      </Box>
    </div>
  );
}

// ---------- App ----------
function Protected() {
  const { me, loading } = usePartner();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-rv-soft"><div className="h-10 w-10 animate-spin rounded-full border-4 border-rv-line border-t-rv-blue" /></div>;
  if (!me) return <Navigate to="/partner/login" replace />;
  if (me.mustChangePassword) return <div className="flex min-h-screen items-center justify-center bg-rv-soft px-4"><div className="w-full max-w-sm rounded-3xl border border-rv-line bg-white p-6"><SetPassword first /></div></div>;
  return (
    <Shell>
      <Routes>
        <Route index element={<Home />} />
        <Route path="refer" element={<Refer />} />
        <Route path="referrals" element={<Referrals />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/partner" replace />} />
      </Routes>
    </Shell>
  );
}

export default function PartnerApp() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(() => !!store.get());
  useEffect(() => {
    document.title = 'Partner dashboard | Reyven';
    let m = document.querySelector('meta[name="robots"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'robots'); document.head.appendChild(m); }
    m.setAttribute('content', 'noindex, nofollow');
    if (!store.get()) return;
    api.get('/partner/me').then((r) => setMe(r.data)).catch(() => store.clear()).finally(() => setLoading(false));
  }, []);
  const value = {
    me, loading,
    refresh: (data) => setMe(data),
    setToken: (t) => store.set(t),
    async signIn(identifier, password) {
      const r = await api.post('/partner/login', { identifier, password });
      store.set(r.data.token);
      setMe(r.data.partner);
    },
    signedIn(data) { store.set(data.token); setMe(data.partner); },
    signOut() { store.clear(); setMe(null); }
  };
  return (
    <Ctx.Provider value={value}>
      <div className="font-sans text-rv-ink antialiased">
        <Routes>
          <Route path="login" element={me ? <Navigate to="/partner" replace /> : <Login />} />
          <Route path="set-password/:token" element={<SetPasswordLink />} />
          <Route path="*" element={<Protected />} />
        </Routes>
      </div>
    </Ctx.Provider>
  );
}
