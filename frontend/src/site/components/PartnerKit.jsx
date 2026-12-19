// Partner program building blocks: earnings example, calculator and the application form.
// Commission per product is never shown on the website: the estimates use one average earning
// per sale, worked out on the server from the commission amounts set in the admin.
import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, CircleCheck, Loader2 } from 'lucide-react';
import { publicApi } from '../../lib/apiClient';
import { useSite, whatsappLink } from '../lib/data';
import { attribution, track } from '../analytics';
import { Button, Icon, cx } from './ui';

export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
/** Rounded for "about ₹…" figures. */
export const about = (n) => (n >= 2000 ? Math.round(n / 500) * 500 : Math.round(n / 100) * 100);
export const EXAMPLE_SALES = 10;

export function ProductMark({ p, size = 'h-9 w-9', icon = 18 }) {
  return p.logo
    ? <img src={p.logo} alt="" className={cx(size, 'rounded-lg object-contain')} loading="lazy" />
    : <span className={cx(size, 'flex items-center justify-center rounded-lg bg-rv-blue-soft text-rv-blue')}><Icon name={p.icon || 'Boxes'} size={icon} /></span>;
}

/** 10 sales a month, from 2–3 products, add up to the example monthly income. */
export function EarningsExample({ products, perSale }) {
  const list = products.length ? products : [{ id: 'x', name: 'Software', icon: 'Boxes' }];
  const total = about(EXAMPLE_SALES * perSale);
  const names = list.slice(0, 3).map((p) => p.name);
  return (
    <div className="rounded-3xl border border-rv-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(18,24,51,.35)] md:p-8">
      <p className="text-sm font-semibold text-rv-blue">Example</p>
      <h3 className="mt-1 text-xl font-semibold text-rv-ink md:text-2xl">{EXAMPLE_SALES} software sales in a month</h3>
      <p className="mt-1 text-[15px] text-rv-slate">from {names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]} combined</p>
      <div className="mt-6 grid grid-cols-5 gap-2.5" aria-hidden="true">
        {Array.from({ length: EXAMPLE_SALES }, (_, i) => {
          const p = list[i % Math.min(3, list.length)];
          return (
            <div key={i} className="flex aspect-square flex-col items-center justify-center rounded-xl border border-rv-line bg-rv-soft">
              <ProductMark p={p} size="h-7 w-7 md:h-8 md:w-8" icon={16} />
              <span className="mt-1 hidden text-[10px] font-medium text-rv-muted sm:block">Sale {i + 1}</span>
            </div>
          );
        })}
      </div>
      <div className="my-5 flex items-center gap-3 text-rv-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-rv-line" /><Icon name="ArrowRight" size={18} className="rotate-90" /><span className="h-px flex-1 bg-rv-line" />
      </div>
      <div className="rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-100">
        <p className="text-[13px] font-medium text-emerald-800">Estimated extra income</p>
        <p className="mt-0.5 text-[38px] font-semibold leading-none tracking-tight text-emerald-700">≈ {inr(total)}<span className="text-base font-normal text-emerald-800/80"> / month</span></p>
        <p className="mt-2 text-[13px] text-emerald-900/70">On top of what you earn today. An estimate, not a guaranteed income.</p>
      </div>
    </div>
  );
}

/** One slider: software sales a month → estimated extra income. */
export function EarningsCalculator({ perSale, min, payoutDays, applyHref = '/partners/apply' }) {
  const [sales, setSales] = useState(EXAMPLE_SALES);
  const monthly = sales * perSale;
  const weeks = monthly > 0 ? Math.max(1, Math.ceil(min / (monthly / 4.33))) : null;
  const marks = [1, 5, 10, 15, 20, 25, 30];
  return (
    <div className="relative overflow-hidden rounded-3xl bg-rv-night p-6 text-white md:p-8">
      <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(420px_220px_at_85%_0%,rgb(var(--rv-blue)/.5),transparent_70%)]" />
      <div className="relative">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#8FB2F5]"><Icon name="Calculator" size={16} /> Earnings calculator</p>
        <label htmlFor="rv-sales" className="mt-4 block text-[15px] text-white/80">How many software sales could you make in a month?</label>
        <div className="mt-3 flex items-end justify-between">
          <p className="text-[44px] font-semibold leading-none tracking-tight">{sales}<span className="ml-2 text-base font-normal text-white/60">sale{sales === 1 ? '' : 's'} / month</span></p>
        </div>
        <input id="rv-sales" type="range" min="1" max="30" step="1" value={sales} onChange={(e) => setSales(Number(e.target.value))} className="rv-range mt-4 w-full" aria-valuetext={`${sales} sales a month`} />
        <div className="mt-1 flex justify-between text-[11px] text-white/45" aria-hidden="true">{marks.map((m) => <span key={m}>{m}</span>)}</div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-4 text-rv-ink">
            <p className="text-[13px] text-rv-slate">Extra income a month</p>
            <p className="mt-0.5 whitespace-nowrap text-[30px] font-semibold leading-tight tracking-tight text-emerald-600" aria-live="polite">≈ {inr(about(monthly))}</p>
          </div>
          <div className="rounded-2xl bg-white/[.08] p-4 ring-1 ring-white/10">
            <p className="text-[13px] text-white/65">In a year</p>
            <p className="mt-0.5 whitespace-nowrap text-[30px] font-semibold leading-tight tracking-tight">≈ {inr(about(monthly * 12))}</p>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[14px] text-white/80"><Icon name="Wallet" size={17} className="mt-0.5 flex-none text-emerald-300" />
          {weeks && weeks <= 1 ? `You could reach the ${inr(min)} withdrawal minimum in your first week.` : `At this pace you reach the ${inr(min)} withdrawal minimum in about ${weeks} weeks. Paid to UPI or bank within ${payoutDays} working days.`}</p>
        <p className="mt-4 text-[12px] leading-relaxed text-white/50">Estimates only, not guaranteed income. Based on an average across our software products. What you earn depends on the sales you make; you earn once the customer has paid.</p>
        <Button href={applyHref} variant="light" className="mt-5 w-full sm:w-auto" arrow>Apply now</Button>
      </div>
    </div>
  );
}

const fieldCls = (err) => cx('block w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] text-rv-ink placeholder:text-rv-muted/70 focus:outline-none focus:ring-4',
  err ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10');

export function F({ label, optional, error, help, className, children }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-rv-ink">{label}{optional && <span className="font-normal text-rv-muted"> (optional)</span>}</label>
      {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || help ? `${id}-d` : undefined })}
      {error ? <p id={`${id}-d`} className="mt-1.5 text-[13px] text-red-600">{error}</p> : help ? <p id={`${id}-d`} className="mt-1.5 text-[13px] text-rv-muted">{help}</p> : null}
    </div>
  );
}

const OCC_ICON = { job: 'BriefcaseBusiness', business: 'Store', freelancer: 'Laptop', student: 'GraduationCap', other: 'User' };

/** Initial application: contact details, address and what the applicant does now. */
export function PartnerApplyForm({ occupations = [], states = [], source = 'partner-apply', onDone }) {
  const { settings: s } = useSite();
  const [v, setV] = useState({ name: '', phone: '', email: '', address: '', city: '', pin: '', state: '', occupation: '', businessName: '', jobDetails: '', consent: false, website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');
  const startedAt = useRef(0);
  const formRef = useRef(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  const set = (k) => (e) => { const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setV((x) => ({ ...x, [k]: val })); setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    const digits = v.phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (v.name.trim().length < 2) err.name = 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(digits)) err.phone = 'Enter a valid 10-digit mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) err.email = 'Enter a valid email address.';
    if (v.address.trim().length < 5) err.address = 'Enter your house, street and area.';
    if (v.city.trim().length < 2) err.city = 'Enter your city or town.';
    if (!/^[1-9]\d{5}$/.test(v.pin.trim())) err.pin = 'Enter your 6-digit PIN code.';
    if (!v.state) err.state = 'Choose your state.';
    if (!v.occupation) err.occupation = 'Choose what you do now.';
    if (v.occupation === 'business' && v.businessName.trim().length < 2) err.businessName = 'Enter your business name.';
    if (v.occupation === 'job' && v.jobDetails.trim().length < 2) err.jobDetails = 'Enter your role and where you work.';
    if (!v.consent) err.consent = 'Please accept the partner program terms to apply.';
    setErrors(err);
    if (Object.keys(err).length) {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      first?.focus();
      return;
    }
    if (status === 'sending') return;
    setStatus('sending');
    const a = attribution();
    try {
      const r = await publicApi.post('/partner/apply', {
        name: v.name.trim(), phone: digits, email: v.email.trim(), address: v.address.trim(), city: v.city.trim(), pin: v.pin.trim(), state: v.state,
        occupation: v.occupation, businessName: v.businessName.trim(), jobDetails: v.jobDetails.trim(), consent: true,
        consentVersion: s.consent?.version || '', source, landingPage: a.landingPage || window.location.pathname, referrer: a.referrer || '', utm: a.utm || {},
        website: v.website, elapsedMs: Date.now() - startedAt.current
      });
      setStatus(r.data?.existing ? 'existing' : 'done');
      if (!r.data?.existing) track('generate_lead', { form: source, lead_type: 'partner' });
      onDone?.();
      window.scrollTo?.({ top: 0, behavior: 'smooth' });
    } catch (ex) {
      const d = ex?.response?.data;
      if (d?.errors) setErrors(d.errors);
      setStatus('error');
      setMsg(d?.error || 'We could not send your application. Please check your connection and try again.');
    }
  };

  const wa = whatsappLink(s, 'Hi, I applied to the Reyven Partner Program.');
  if (status === 'done' || status === 'existing') {
    const next = [['ClipboardCheck', 'We review your application', '1–2 working days'], ['PhoneCall', 'If approved, we call or email you', 'To explain the program'], ['IdCard', 'You complete a short verification', 'Aadhaar, a selfie and the agreement']];
    return (
      <div className="py-4" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CircleCheck size={30} /></span>
        <h2 className="mt-4 text-2xl font-semibold text-rv-ink">{status === 'existing' ? 'We already have your application.' : 'Application received!'}</h2>
        <p className="mt-2 text-[15px] text-rv-slate">{status === 'existing' ? 'You applied with this mobile number before. Our team will be in touch.' : `Thank you, ${v.name.trim().split(/\s+/)[0]}. We will contact you on your mobile or at ${v.email.trim()}.`}</p>
        <ol className="mt-6 space-y-3">
          {next.map(([icon, t, d], i) => (
            <li key={t} className="flex items-center gap-3 rounded-xl border border-rv-line bg-white p-3.5">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-rv-blue-soft text-rv-blue"><Icon name={icon} size={20} /></span>
              <span><span className="block text-[15px] font-medium text-rv-ink">{i + 1}. {t}</span><span className="text-[13px] text-rv-muted">{d}</span></span>
            </li>
          ))}
        </ol>
        {wa && <Button href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-6 w-full sm:w-auto">Questions? Message us on WhatsApp</Button>}
      </div>
    );
  }
  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-4">
      <F label="Full name" error={errors.name}><input className={fieldCls(errors.name)} autoComplete="name" value={v.name} onChange={set('name')} /></F>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Mobile number" error={errors.phone}><input className={fieldCls(errors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={v.phone} onChange={set('phone')} /></F>
        <F label="Email address" error={errors.email}><input className={fieldCls(errors.email)} type="email" inputMode="email" autoComplete="email" value={v.email} onChange={set('email')} /></F>
      </div>
      <F label="Residential address" error={errors.address}><textarea rows={2} className={fieldCls(errors.address)} autoComplete="street-address" placeholder="House no., street, area" value={v.address} onChange={set('address')} /></F>
      <div className="grid grid-cols-2 gap-4">
        <F label="City / town" error={errors.city}><input className={fieldCls(errors.city)} autoComplete="address-level2" value={v.city} onChange={set('city')} /></F>
        <F label="PIN code" error={errors.pin}><input className={fieldCls(errors.pin)} inputMode="numeric" autoComplete="postal-code" maxLength={6} value={v.pin} onChange={set('pin')} /></F>
      </div>
      <F label="State" error={errors.state}>
        <select className={fieldCls(errors.state)} autoComplete="address-level1" value={v.state} onChange={set('state')}>
          <option value="">Choose your state…</option>{states.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </F>
      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-rv-ink">What do you do now?</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-invalid={errors.occupation ? true : undefined}>
          {occupations.map(([k, l]) => (
            <label key={k} className={cx('flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center text-[13px] font-medium transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-rv-blue/20',
              v.occupation === k ? 'border-rv-blue bg-rv-blue-soft text-rv-blue' : errors.occupation ? 'border-red-300 text-rv-slate' : 'border-rv-line text-rv-slate hover:border-rv-blue/40')}>
              <input type="radio" name="occupation" value={k} checked={v.occupation === k} onChange={set('occupation')} className="sr-only" />
              <Icon name={OCC_ICON[k] || 'User'} size={20} />{l}
            </label>
          ))}
        </div>
        {errors.occupation && <p className="mt-1.5 text-[13px] text-red-600">{errors.occupation}</p>}
      </fieldset>
      {v.occupation === 'business' && <F label="Business name" error={errors.businessName}><input className={fieldCls(errors.businessName)} autoComplete="organization" value={v.businessName} onChange={set('businessName')} /></F>}
      {v.occupation === 'job' && <F label="Job details" error={errors.jobDetails}><input className={fieldCls(errors.jobDetails)} placeholder="e.g. Sales executive at ABC Distributors" value={v.jobDetails} onChange={set('jobDetails')} /></F>}
      <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label></div>
      <label className="flex gap-2.5 rounded-xl bg-rv-soft p-3.5 text-[13px] leading-relaxed text-rv-slate">
        <input type="checkbox" className="mt-0.5 h-4 w-4 flex-none rounded border-rv-line" checked={v.consent} onChange={set('consent')} aria-invalid={errors.consent ? true : undefined} />
        <span>I agree to the <a href="/partners/terms" target="_blank" rel="noopener" className="font-medium text-rv-blue underline">Partner Program Terms</a> and the <a href="/privacy-policy" target="_blank" rel="noopener" className="font-medium text-rv-blue underline">Privacy Policy</a>, and to be contacted by phone, WhatsApp or email about my application.</span>
      </label>
      {errors.consent && <p className="text-[13px] text-red-600">{errors.consent}</p>}
      {status === 'error' && <p role="alert" className="flex gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle size={18} className="flex-none" />{msg}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={status === 'sending'}>
        {status === 'sending' ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : 'Submit application'}
      </Button>
      <p className="text-center text-[12px] text-rv-muted">Free to apply. No documents needed at this step.</p>
    </form>
  );
}
