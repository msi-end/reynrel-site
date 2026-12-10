import React, { useId, useState } from 'react';
import { CircleCheck, Loader2, AlertCircle } from 'lucide-react';
import { publicApi } from '../../lib/apiClient';
import { PRODUCTS } from '../data/products';
import { whatsappLink } from '../brand';
import { track, utmParams } from '../analytics';
import { Button, cx } from './ui';

export const INTEREST_OPTIONS = [
  ...PRODUCTS.map((p) => [p.slug, p.name]),
  ['custom-development', 'Custom software development'],
  ['not-sure', 'Not sure yet — help me choose']
];

const normPhone = (v) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
  if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
};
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
 * Lead form used for demos, contact and custom projects. Posts to /api/leads with the
 * product of interest, page and campaign attribution.
 */
export default function LeadForm({ source, defaultInterest = '', variant = 'demo', onDone, className }) {
  const [v, setV] = useState({ name: '', phone: '', email: '', company: '', interest: defaultInterest, message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [serverError, setServerError] = useState('');
  const set = (k) => (e) => {
    const val = k === 'phone' ? normPhone(e.target.value) : e.target.value;
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const needsMessage = variant !== 'demo';
  const validate = () => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a valid 10-digit mobile number.';
    if (variant === 'contact' && !v.email.trim()) e.email = 'Please enter your email.';
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (!v.interest) e.interest = 'Please choose an option.';
    if (needsMessage && v.message.trim().length < 5) e.message = variant === 'project' ? 'Tell us a little about the project.' : 'Please add a short message.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (!validate()) return;
    setStatus('sending');
    setServerError('');
    const interestLabel = INTEREST_OPTIONS.find(([k]) => k === v.interest)?.[1] || v.interest;
    try {
      await publicApi.post('/leads', {
        name: v.name.trim(),
        phone: v.phone,
        email: v.email.trim(),
        company: v.company.trim(),
        service: interestLabel,
        message: [variant === 'demo' ? 'Demo request' : variant === 'project' ? 'Custom project' : 'Contact', v.message.trim()].filter(Boolean).join(' — '),
        source,
        page: typeof window !== 'undefined' ? window.location.pathname : '',
        utm: utmParams(),
        website: v.website
      });
      setStatus('done');
      track('generate_lead', { form: source, interest: v.interest });
      onDone?.();
    } catch (err) {
      setStatus('error');
      setServerError(err?.response?.data?.error || 'We could not send your request. Please check your connection or message us on WhatsApp.');
    }
  };

  if (status === 'done') {
    return (
      <div className={cx('py-6 text-center', className)} role="status">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CircleCheck size={26} /></span>
        <h3 className="mt-4 text-xl font-semibold text-rv-ink">Thank you, we’ve received your request.</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-rv-slate">Our team will contact you within one working day{variant === 'demo' ? ' to schedule your demo' : ''}.</p>
        <Button href={whatsappLink(`Hi Reyven, I just submitted a ${variant === 'demo' ? 'demo request' : 'message'} on your website.`)} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-6">Message us on WhatsApp</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={cx('grid gap-4', className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}><input className={cx(inputCls(errors.name), 'h-11')} autoComplete="name" value={v.name} onChange={set('name')} maxLength={100} /></Field>
        <Field label="Mobile number" error={errors.phone}>
          <input className={cx(inputCls(errors.phone), 'h-11')} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="10-digit mobile" value={v.phone} onChange={set('phone')} />
        </Field>
        <Field label="Work email" optional={variant !== 'contact'} error={errors.email}><input className={cx(inputCls(errors.email), 'h-11')} type="email" autoComplete="email" value={v.email} onChange={set('email')} maxLength={150} /></Field>
        <Field label="Business name" optional><input className={cx(inputCls(), 'h-11')} autoComplete="organization" value={v.company} onChange={set('company')} maxLength={150} /></Field>
      </div>
      <Field label={variant === 'project' ? 'What do you need?' : 'Interested in'} error={errors.interest}>
        <select className={cx(inputCls(errors.interest), 'h-11 pr-9')} value={v.interest} onChange={set('interest')}>
          <option value="">Select</option>
          {INTEREST_OPTIONS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </Field>
      <Field label={variant === 'project' ? 'About your project' : variant === 'contact' ? 'Message' : 'Anything we should know?'} optional={!needsMessage} error={errors.message}>
        <textarea className={cx(inputCls(errors.message), 'min-h-[96px] py-2.5')} rows={variant === 'demo' ? 3 : 4} value={v.message} onChange={set('message')} maxLength={1000}
          placeholder={variant === 'project' ? 'What should the software do, who will use it, and any timeline' : variant === 'demo' ? 'Your type of business, number of users or counters, current software' : ''} />
      </Field>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" value={v.website} onChange={set('website')} />
      {status === 'error' && (
        <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert"><AlertCircle size={16} className="mt-0.5 flex-none" />{serverError}</p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={status === 'sending'}>
        {status === 'sending' && <Loader2 size={18} className="animate-spin" />}
        {status === 'sending' ? 'Sending…' : variant === 'demo' ? 'Request a demo' : variant === 'project' ? 'Discuss your project' : 'Send message'}
      </Button>
      <p className="text-center text-xs text-rv-muted">We’ll use your details only to respond to this request. See our <a href="/privacy-policy" className="underline underline-offset-2 hover:text-rv-ink">privacy policy</a>.</p>
    </form>
  );
}
