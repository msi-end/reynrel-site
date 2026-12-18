// Partner program building blocks: dashboard mock, earnings calculator and the apply form.
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertCircle, CircleCheck, Loader2 } from 'lucide-react';
import { publicApi } from '../../lib/apiClient';
import { useSite, whatsappLink } from '../lib/data';
import { attribution, track } from '../analytics';
import { Button, Icon, cx } from './ui';

export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
export const perSaleText = (p) => (p.type === 'percent' ? `${p.value}% of the sale${p.price ? ` (about ${inr(p.perSale)})` : ''}` : `${inr(p.perSale)} per sale`);

function ProductMark({ p, size = 'h-9 w-9' }) {
  return p.logo
    ? <img src={p.logo} alt="" className={cx(size, 'rounded-lg object-contain')} loading="lazy" />
    : <span className={cx(size, 'flex items-center justify-center rounded-lg bg-rv-blue-soft text-rv-blue')}><Icon name={p.icon || 'Boxes'} size={18} /></span>;
}

/** A partner's dashboard on a phone, filling up to the withdrawal minimum. Example data. */
export function WalletPhone({ products = [], min = 5000 }) {
  const a = products[0] || { name: 'BillingOS', perSale: 1000 };
  const b = products[1] || a;
  const rows = [
    { name: 'Sharma General Store', product: a.name, amount: a.perSale, status: 'Paid' },
    { name: 'Café Aroma', product: b.name, amount: b.perSale, status: 'Paid' },
    { name: 'Glow Salon', product: b.name, amount: 0, status: 'Demo booked' }
  ];
  const balance = Math.max(min, Math.ceil(min / Math.max(1, a.perSale)) * a.perSale);
  return (
    <div className="relative mx-auto w-full max-w-[330px]" aria-hidden="true">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(var(--rv-blue)/.18),transparent)]" />
      <div className="rounded-[34px] border border-rv-line bg-rv-ink p-2.5 shadow-[0_30px_60px_-20px_rgba(18,24,51,.45)]">
        <div className="overflow-hidden rounded-[26px] bg-[#F6F7FB]">
          <div className="flex items-center justify-between bg-white px-4 pb-3 pt-4">
            <div><p className="text-[10px] font-semibold uppercase tracking-wider text-rv-muted">Partner dashboard</p><p className="text-[15px] font-semibold text-rv-ink">Hi, Rahul</p></div>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">Example</span>
          </div>
          <div className="mx-3 mt-3 rounded-2xl bg-gradient-to-br from-rv-blue to-[#4F46E5] p-4 text-white">
            <p className="text-[11px] text-white/75">Your balance</p>
            <p className="mt-0.5 text-[28px] font-semibold tracking-tight">{inr(balance)}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full w-full rounded-full bg-emerald-300" /></div>
            <p className="mt-1.5 flex justify-between text-[10px] text-white/80"><span>₹0</span><span>Withdraw from {inr(min)}</span></p>
            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-[13px] font-semibold text-rv-blue"><Icon name="Banknote" size={15} /> Withdraw to UPI</div>
          </div>
          <div className="px-3 pb-4 pt-3">
            <p className="px-1 text-[11px] font-semibold text-rv-muted">Your referrals</p>
            <div className="mt-2 space-y-2">
              {rows.map((r) => (
                <div key={r.name} className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(18,24,51,.05)]">
                  <span className={cx('flex h-7 w-7 items-center justify-center rounded-full', r.amount ? 'bg-emerald-50 text-emerald-600' : 'bg-violet-50 text-violet-600')}><Icon name={r.amount ? 'Check' : 'Clock'} size={14} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-medium text-rv-ink">{r.name}</p><p className="text-[10px] text-rv-muted">{r.product} · {r.status}</p></div>
                  <span className={cx('text-[12px] font-semibold', r.amount ? 'text-emerald-600' : 'text-rv-muted')}>{r.amount ? `+${inr(r.amount)}` : '—'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -left-24 top-[46%] hidden rounded-xl border border-rv-line bg-white px-3 py-2 text-[12px] shadow-lg sm:block">
        <p className="font-semibold text-emerald-600">+{inr(a.perSale)}</p><p className="text-rv-muted">{a.name} sale</p>
      </div>
      <div className="absolute -right-24 bottom-3 hidden items-center gap-2 rounded-xl border border-rv-line bg-white px-3 py-2 text-[12px] shadow-lg sm:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"><Icon name="Check" size={13} /></span>
        <span><b className="block text-rv-ink">{inr(min)} sent</b><span className="text-rv-muted">to your UPI</span></span>
      </div>
    </div>
  );
}

/** Earnings calculator: sales per month per product → monthly, yearly and when the first withdrawal is possible. */
export function EarningsCalculator({ products, min, compact }) {
  const [counts, setCounts] = useState(() => Object.fromEntries(products.map((p, i) => [p.id, i === 0 ? 3 : i === 1 ? 2 : 0])));
  const monthly = products.reduce((a, p) => a + (counts[p.id] || 0) * p.perSale, 0);
  const sales = products.reduce((a, p) => a + (counts[p.id] || 0), 0);
  const months = monthly > 0 ? Math.ceil(min / monthly) : null;
  const bars = useMemo(() => Array.from({ length: 6 }, (_, i) => monthly * (i + 1)), [monthly]);
  const top = Math.max(min * 1.25, bars[5] || 0);
  if (!products.length) return null;
  return (
    <div className={cx('grid overflow-hidden rounded-3xl border border-rv-line bg-white shadow-[0_20px_50px_-30px_rgba(18,24,51,.35)]', !compact && 'lg:grid-cols-[1.05fr_1fr]')}>
      <div className="p-6 md:p-8">
        <p className="text-sm font-semibold text-rv-ink">How many businesses could you bring each month?</p>
        <div className="mt-6 space-y-7">
          {products.map((p) => (
            <div key={p.id}>
              <div className="flex items-center gap-3">
                <ProductMark p={p} />
                <div className="min-w-0 flex-1"><p className="font-semibold text-rv-ink">{p.name}</p><p className="text-[13px] text-rv-muted">You earn {perSaleText(p)}</p></div>
                <span className="min-w-[64px] rounded-lg bg-rv-soft px-2.5 py-1 text-center text-sm font-semibold text-rv-ink">{counts[p.id] || 0} / mo</span>
              </div>
              <input type="range" min="0" max="20" step="1" value={counts[p.id] || 0} aria-label={`${p.name} sales per month`}
                onChange={(e) => setCounts((c) => ({ ...c, [p.id]: Number(e.target.value) }))} className="rv-range mt-3 w-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="relative bg-rv-night p-6 text-white md:p-8">
        <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(420px_220px_at_80%_0%,rgb(var(--rv-blue)/.45),transparent_70%)]" />
        <div className="relative">
          <p className="text-sm text-white/70">You could earn</p>
          <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight" aria-live="polite">{inr(monthly)}<span className="text-lg font-normal text-white/60"> / month</span></p>
          <p className="mt-2 text-white/75">{inr(monthly * 12)} in a year from {sales} sale{sales === 1 ? '' : 's'} a month</p>
          <div className="mt-6 rounded-2xl bg-white/[.07] p-4 ring-1 ring-white/10">
            <p className="flex items-center gap-2 text-sm font-medium"><Icon name="Wallet" size={16} className="text-emerald-300" />
              {months === null ? 'Move a slider to see when you can withdraw' : months <= 1 ? `You can withdraw ${inr(min)} in your first month` : `First withdrawal of ${inr(min)} in about ${months} months`}</p>
            <svg viewBox="0 0 300 120" className="mt-4 w-full" role="img" aria-label="Your earnings over six months compared with the withdrawal minimum">
              {bars.map((v, i) => {
                const h = Math.max(2, (v / top) * 92);
                const over = v >= min;
                return (
                  <g key={i}>
                    <rect x={12 + i * 48} y={100 - h} width="30" height={h} rx="5" fill={over ? '#34D399' : 'rgba(255,255,255,.35)'} />
                    <text x={27 + i * 48} y="115" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,.6)">M{i + 1}</text>
                  </g>
                );
              })}
              <line x1="4" x2="296" y1={100 - (min / top) * 92} y2={100 - (min / top) * 92} stroke="#FCD34D" strokeDasharray="4 4" strokeWidth="1.2" />
              <text x="296" y={96 - (min / top) * 92} textAnchor="end" fontSize="9" fill="#FCD34D">Withdraw from {inr(min)}</text>
            </svg>
            <p className="mt-1 text-[11px] text-white/50">Bars show your total earnings by month. Green = you can withdraw.</p>
          </div>
          <p className="mt-5 text-[12px] leading-relaxed text-white/55">An estimate, not a promise. You earn when the customer pays. What you actually earn depends on how many businesses buy.</p>
          {!compact && <Button href="#apply" variant="light" className="mt-5 w-full sm:w-auto" arrow>Start earning — apply free</Button>}
        </div>
      </div>
    </div>
  );
}

const fieldCls = (err) => cx('block w-full rounded-lg border bg-white px-3.5 py-3 text-[15px] text-rv-ink placeholder:text-rv-muted/70 focus:outline-none focus:ring-4',
  err ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10');

function F({ label, optional, error, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-rv-ink">{label}{optional && <span className="font-normal text-rv-muted"> (optional)</span>}</label>
      {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-e` : undefined })}
      {error && <p id={`${id}-e`} className="mt-1.5 text-[13px] text-red-600">{error}</p>}
    </div>
  );
}

/** Short application form (built for visitors from Facebook and Instagram ads). */
export function PartnerApplyForm({ types = [], source = 'partner-page' }) {
  const { settings: s } = useSite();
  const [v, setV] = useState({ name: '', phone: '', city: '', type: '', email: '', consent: false, website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const set = (k) => (e) => { const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setV((x) => ({ ...x, [k]: val })); setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    const digits = v.phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (v.name.trim().length < 2) err.name = 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(digits)) err.phone = 'Enter a valid 10-digit mobile number.';
    if (v.city.trim().length < 2) err.city = 'Please enter your city.';
    if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) err.email = 'Enter a valid email address.';
    if (!v.consent) err.consent = 'Please confirm that we may contact you.';
    setErrors(err);
    if (Object.keys(err).length || status === 'sending') return;
    setStatus('sending');
    const a = attribution();
    try {
      const r = await publicApi.post('/partner/apply', {
        name: v.name.trim(), phone: digits, city: v.city.trim(), type: v.type || 'other', email: v.email.trim(), consent: true,
        consentVersion: s.consent?.version || '', source, landingPage: a.landingPage || window.location.pathname, referrer: a.referrer || '', utm: a.utm || {},
        website: v.website, elapsedMs: Date.now() - startedAt.current
      });
      setStatus(r.data?.existing ? 'existing' : 'done');
      if (!r.data?.existing) track('generate_lead', { form: source, lead_type: 'partner' });
    } catch (ex) {
      const d = ex?.response?.data;
      if (d?.errors) setErrors(d.errors);
      setStatus('error');
      setMsg(d?.error || 'We could not send your application. Please check your connection and try again.');
    }
  };

  const wa = whatsappLink(s, 'Hi, I want to join the Reyven Partner Program.');
  if (status === 'done' || status === 'existing') {
    return (
      <div className="py-8 text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CircleCheck size={30} /></span>
        <h3 className="mt-4 text-xl font-semibold text-rv-ink">{status === 'existing' ? 'We already have your application.' : 'Application received!'}</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-rv-slate">Our team will call you within 1–2 working days to explain the program and set up your partner dashboard.</p>
        {wa && <Button href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-6">Message us on WhatsApp</Button>}
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Your name" error={errors.name}><input className={fieldCls(errors.name)} autoComplete="name" value={v.name} onChange={set('name')} /></F>
        <F label="Mobile number" error={errors.phone}><input className={fieldCls(errors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={v.phone} onChange={set('phone')} /></F>
        <F label="City" error={errors.city}><input className={fieldCls(errors.city)} autoComplete="address-level2" value={v.city} onChange={set('city')} /></F>
        <F label="What do you do?" optional>
          <select className={fieldCls()} value={v.type} onChange={set('type')}>
            <option value="">Choose…</option>{types.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </F>
      </div>
      <F label="Email" optional error={errors.email}><input className={fieldCls(errors.email)} type="email" autoComplete="email" value={v.email} onChange={set('email')} /></F>
      <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label></div>
      <label className="flex gap-2.5 text-[13px] leading-relaxed text-rv-slate">
        <input type="checkbox" className="mt-0.5 h-4 w-4 flex-none rounded border-rv-line" checked={v.consent} onChange={set('consent')} aria-invalid={errors.consent ? true : undefined} />
        <span>{s.consent?.text || 'I agree to be contacted about this request.'}</span>
      </label>
      {errors.consent && <p className="text-[13px] text-red-600">{errors.consent}</p>}
      {status === 'error' && <p role="alert" className="flex gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle size={18} className="flex-none" />{msg}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={status === 'sending'}>
        {status === 'sending' ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : 'Apply now — it’s free'}
      </Button>
      <p className="text-center text-[12px] text-rv-muted">Takes 1 minute. No documents needed to apply.</p>
    </form>
  );
}
