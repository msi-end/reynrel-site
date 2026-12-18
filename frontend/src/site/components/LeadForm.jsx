import React, { useEffect, useId, useRef, useState } from 'react';
import { CircleCheck, Loader2, AlertCircle } from 'lucide-react';
import { publicApi } from '../../lib/apiClient';
import { useSite, whatsappLink } from '../lib/data';
import { track, attribution, partnerRef } from '../analytics';
import { Button, cx } from './ui';

export const COUNTRIES = [
  ['IN', 'India'], ['AE', 'United Arab Emirates'], ['SA', 'Saudi Arabia'], ['QA', 'Qatar'], ['OM', 'Oman'], ['KW', 'Kuwait'], ['BH', 'Bahrain'],
  ['NP', 'Nepal'], ['BT', 'Bhutan'], ['BD', 'Bangladesh'], ['LK', 'Sri Lanka'], ['SG', 'Singapore'], ['MY', 'Malaysia'],
  ['GB', 'United Kingdom'], ['US', 'United States'], ['CA', 'Canada'], ['AU', 'Australia'], ['DE', 'Germany'], ['ZZ', 'Other']
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const inputCls = (err) => cx(
  'block w-full rounded-lg border bg-white px-3.5 text-[15px] text-rv-ink placeholder:text-rv-muted/70 shadow-[0_1px_2px_rgba(18,24,51,.04)] transition-colors focus:outline-none focus:ring-4',
  err ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10'
);

function Field({ label, optional, error, children, className }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-rv-ink">
        {label}{optional && <span className="font-normal text-rv-muted"> (optional)</span>}
      </label>
      {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-err` : undefined })}
      {error && <p id={`${id}-err`} className="mt-1.5 text-[13px] text-red-600">{error}</p>}
    </div>
  );
}

/**
 * Lead form used by the popup, contact, consultation, product demo, service and partner forms.
 * fields: { company, email, country, message, interest } each 'required' | 'optional' | 'hidden'.
 */
export default function LeadForm({
  source, type = 'general', productId = '', interest = '', fields = {}, submitLabel = 'Send', messageLabel = 'Message',
  messagePlaceholder = '', successTitle = 'Thank you, we’ve received your request.', successText = 'Our team will contact you within one working day.',
  onDone, className, dense
}) {
  const site = useSite();
  const s = site.settings;
  const f = { company: 'optional', email: 'optional', country: 'hidden', message: 'optional', interest: 'hidden', ...fields };
  const interestOptions = [
    ...site.products.map((p) => [`p:${p.slug}`, p.name, p.id]),
    ...site.services.map((x) => [`s:${x.slug}`, x.name, '']),
    ['other', 'Not sure yet — help me choose', '']
  ];
  const [v, setV] = useState({ name: '', phone: '', email: '', company: '', country: 'IN', interest, message: '', consent: false, website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setV((x) => ({ ...x, [k]: val }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const phoneDigits = () => {
    let d = v.phone.replace(/\D/g, '');
    if (v.country === 'IN') { if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); }
    return d;
  };

  const validate = () => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    const d = phoneDigits();
    if (v.country === 'IN' ? !/^[6-9]\d{9}$/.test(d) : d.length < 6 || d.length > 15) e.phone = v.country === 'IN' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid phone number with area code.';
    if (f.email === 'required' && !v.email.trim()) e.email = 'Please enter your email.';
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (f.company === 'required' && !v.company.trim()) e.company = 'Please enter your business name.';
    if (f.interest === 'required' && !v.interest) e.interest = 'Please choose an option.';
    if (f.message === 'required' && v.message.trim().length < 5) e.message = 'Please add a short message.';
    if (!v.consent) e.consent = 'Please confirm that we may contact you.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending' || !validate()) return;
    setStatus('sending');
    setServerError('');
    const opt = interestOptions.find(([k]) => k === v.interest);
    const a = attribution();
    try {
      await publicApi.post('/leads', {
        name: v.name.trim(), phone: phoneDigits(), email: v.email.trim(), company: v.company.trim(), country: v.country,
        service: opt?.[1] || '', productId: productId || opt?.[2] || '', message: v.message.trim(),
        type: productId || opt?.[2] ? (type === 'general' ? 'product' : type) : type, source,
        page: window.location.pathname, landingPage: a.landingPage || window.location.pathname, referrer: a.referrer || '', utm: a.utm || {}, ref: partnerRef(),
        consent: v.consent, consentVersion: s.consent?.version || '', requireEmail: f.email === 'required',
        website: v.website, elapsedMs: Date.now() - startedAt.current
      });
      setStatus('done');
      track('generate_lead', { form: source, lead_type: type });
      onDone?.();
    } catch (err) {
      const d = err?.response?.data;
      if (d?.errors) setErrors(d.errors);
      setStatus('error');
      setServerError(d?.error || 'We could not send your request. Please check your connection and try again, or message us on WhatsApp.');
    }
  };

  const wa = whatsappLink(s, 'Hi, I just submitted a request on your website.');
  if (status === 'done') {
    return (
      <div className={cx('py-6 text-center', className)} role="status">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CircleCheck size={26} /></span>
        <h3 className="mt-4 text-xl font-semibold text-rv-ink">{successTitle}</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-rv-slate">{successText}</p>
        {wa && <Button href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-6">Message us on WhatsApp</Button>}
      </div>
    );
  }

  const h = dense ? 'h-10' : 'h-11';
  return (
    <form onSubmit={submit} noValidate className={cx('grid', dense ? 'gap-3' : 'gap-4', className)}>
      <div className={cx('grid sm:grid-cols-2', dense ? 'gap-3' : 'gap-4')}>
        <Field label="Full name" error={errors.name}><input className={cx(inputCls(errors.name), h)} autoComplete="name" value={v.name} onChange={set('name')} maxLength={100} /></Field>
        {f.company !== 'hidden' && <Field label="Business name" optional={f.company === 'optional'} error={errors.company}><input className={cx(inputCls(errors.company), h)} autoComplete="organization" value={v.company} onChange={set('company')} maxLength={150} /></Field>}
        {f.email !== 'hidden' && <Field label="Email address" optional={f.email === 'optional'} error={errors.email}><input className={cx(inputCls(errors.email), h)} type="email" autoComplete="email" value={v.email} onChange={set('email')} maxLength={150} /></Field>}
        <Field label="Phone number" error={errors.phone}>
          <input className={cx(inputCls(errors.phone), h)} type="tel" inputMode="tel" autoComplete="tel" placeholder={v.country === 'IN' ? '10-digit mobile' : 'With area code'} value={v.phone} onChange={set('phone')} maxLength={20} />
        </Field>
        {f.country !== 'hidden' && (
          <Field label="Country" error={errors.country}>
            <select className={cx(inputCls(), h, 'pr-9')} autoComplete="country" value={v.country} onChange={set('country')}>
              {COUNTRIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </Field>
        )}
        {f.interest !== 'hidden' && (
          <Field label="Interested in" optional={f.interest === 'optional'} error={errors.interest} className={f.country !== 'hidden' ? '' : 'sm:col-span-2'}>
            <select className={cx(inputCls(errors.interest), h, 'pr-9')} value={v.interest} onChange={set('interest')}>
              <option value="">Select</option>
              {interestOptions.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </Field>
        )}
      </div>
      {f.message !== 'hidden' && (
        <Field label={messageLabel} optional={f.message === 'optional'} error={errors.message}>
          <textarea className={cx(inputCls(errors.message), 'min-h-[88px] py-2.5')} rows={dense ? 2 : 4} value={v.message} onChange={set('message')} maxLength={2000} placeholder={messagePlaceholder} />
        </Field>
      )}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" value={v.website} onChange={set('website')} />
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-rv-slate">
          <input type="checkbox" checked={v.consent} onChange={set('consent')} className="mt-0.5 h-4 w-4 flex-none rounded border-rv-line text-rv-blue focus:ring-rv-blue/30" aria-invalid={errors.consent ? true : undefined} />
          <span>{s.consent?.text || 'I agree to be contacted about this request.'} <a href="/privacy-policy" className="underline underline-offset-2 hover:text-rv-ink">Privacy policy</a></span>
        </label>
        {errors.consent && <p className="mt-1.5 text-[13px] text-red-600">{errors.consent}</p>}
      </div>
      {status === 'error' && (
        <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert"><AlertCircle size={16} className="mt-0.5 flex-none" />{serverError}</p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={status === 'sending'}>
        {status === 'sending' && <Loader2 size={18} className="animate-spin" />}
        {status === 'sending' ? 'Sending…' : submitLabel}
      </Button>
    </form>
  );
}
