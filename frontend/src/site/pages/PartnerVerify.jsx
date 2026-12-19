// Second step after an application is approved: identity documents and the online agreement.
// Opened from the personal link in the "Complete your partner verification" email or WhatsApp.
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, CircleCheck, Loader2, X } from 'lucide-react';
import Seo from '../../components/Seo';
import { publicApi } from '../../lib/apiClient';
import { useSite, whatsappLink } from '../lib/data';
import { Button, Container, Icon, PageLoading, cx } from '../components/ui';
import { F } from '../components/PartnerKit';

const MAX_SIDE = 1800;

/** Photos are resized on the phone before upload (faster on mobile data). PDFs are sent as they are. */
async function prepare(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== 'function') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

const HINTS = {
  aadhaarFront: { icon: 'IdCard', hint: 'The side with your photo and name.' },
  aadhaarBack: { icon: 'IdCard', hint: 'The side with your address.' },
  selfie: { icon: 'Camera', hint: 'Your face clearly visible, in good light.' },
  pan: { icon: 'IdCard', hint: 'Needed before larger payouts. You can add it later.' }
};

function UploadTile({ doc, file, onPick, error }) {
  const id = useId();
  const preview = useMemo(() => (file && file.type.startsWith('image/') ? URL.createObjectURL(file) : ''), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const h = HINTS[doc.kind] || { icon: 'Upload' };
  const selfie = doc.kind === 'selfie';
  return (
    <div>
      <div className={cx('relative flex items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-colors', file ? 'border-emerald-300 bg-emerald-50/60' : error ? 'border-red-300 bg-red-50/40' : 'border-rv-line bg-white hover:border-rv-blue/50')}>
        {preview ? <img src={preview} alt="" className={cx('h-16 w-16 flex-none object-cover', selfie ? 'rounded-full' : 'rounded-lg')} />
          : <span className={cx('flex h-16 w-16 flex-none items-center justify-center', selfie ? 'rounded-full' : 'rounded-lg', file ? 'bg-emerald-100 text-emerald-700' : 'bg-rv-blue-soft text-rv-blue')}><Icon name={file ? 'FileText' : h.icon} size={26} /></span>}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-rv-ink">{doc.label}{!doc.required && <span className="font-normal text-rv-muted"> (optional)</span>}</p>
          <p className="truncate text-[13px] text-rv-muted">{file ? file.name : h.hint}</p>
        </div>
        <label htmlFor={id} className={cx('flex-none cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold', file ? 'bg-white text-rv-ink ring-1 ring-rv-line' : 'bg-rv-blue text-white')}>
          {file ? 'Change' : selfie ? 'Take photo' : 'Upload'}
        </label>
        <input id={id} type="file" className="sr-only" accept={doc.pdf ? 'image/*,application/pdf' : 'image/*'} {...(selfie ? { capture: 'user' } : {})}
          aria-invalid={error ? true : undefined} onChange={(e) => { if (e.target.files?.[0]) onPick(e.target.files[0]); e.target.value = ''; }} />
        {file && !doc.required && <button type="button" onClick={() => onPick(null)} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-rv-muted ring-1 ring-rv-line" aria-label={`Remove ${doc.label}`}><X size={14} /></button>}
      </div>
      {error && <p className="mt-1.5 text-[13px] text-red-600">{error}</p>}
    </div>
  );
}

function Message({ icon, tone = 'blue', title, children }) {
  return (
    <div className="mx-auto max-w-[560px] rounded-3xl border border-rv-line bg-white p-7 text-center shadow-sm">
      <span className={cx('mx-auto flex h-14 w-14 items-center justify-center rounded-full', tone === 'green' ? 'bg-emerald-50 text-emerald-600' : tone === 'amber' ? 'bg-amber-50 text-amber-600' : 'bg-rv-blue-soft text-rv-blue')}>{icon}</span>
      <h1 className="mt-4 text-2xl font-semibold text-rv-ink">{title}</h1>
      <div className="mt-2 text-[15px] leading-relaxed text-rv-slate">{children}</div>
    </div>
  );
}

export default function PartnerVerify() {
  const { token } = useParams();
  const { settings: s } = useSite();
  const [info, setInfo] = useState(undefined);
  const [loadError, setLoadError] = useState('');
  const [files, setFiles] = useState({});
  const [v, setV] = useState({ panNumber: '', signature: '', agree: false });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const formRef = useRef(null);

  useEffect(() => {
    publicApi.get(`/partner/verify/${encodeURIComponent(token)}`).then((r) => setInfo(r.data)).catch((e) => { setInfo(null); setLoadError(e?.response?.data?.error || 'We could not open this page. Please check your connection and try again.'); });
  }, [token]);

  const wa = whatsappLink(s, 'Hi, I need help with my Reyven partner verification.');
  const shell = (body) => (
    <>
      <Seo title="Partner Verification" path="/partners/verify" noindex description="Complete your Reyven partner verification." />
      <section className="min-h-[70vh] bg-rv-soft"><Container className="py-10 md:py-16">{body}</Container></section>
    </>
  );
  if (info === undefined) return <PageLoading />;
  const help = wa && <Button href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-6">Message us on WhatsApp</Button>;
  if (!info) return shell(<Message icon={<AlertCircle size={28} />} tone="amber" title="This link does not work">{loadError}{help && <div>{help}</div>}</Message>);
  if (status === 'done' || info.state === 'submitted') {
    return shell(<Message icon={<CircleCheck size={30} />} tone="green" title={status === 'done' ? 'Thank you! Verification sent.' : 'We already have your documents.'}>
      We check documents within 1–2 working days. Then we set up your partner account and email you the link to sign in.{help && <div>{help}</div>}
    </Message>);
  }
  if (info.state === 'done') return shell(<Message icon={<CircleCheck size={30} />} tone="green" title="You are already a partner.">Sign in to your partner dashboard with your mobile number.<div><Button href="/partner" className="mt-6">Go to your dashboard</Button></div></Message>);
  if (info.state !== 'open') return shell(<Message icon={<AlertCircle size={28} />} tone="amber" title={info.state === 'expired' ? 'This link has expired' : 'This link is no longer active'}>Please contact us and we will send you a new link.{help && <div>{help}</div>}</Message>);

  const pick = (kind) => async (file) => {
    setErrors((x) => ({ ...x, [kind]: undefined }));
    if (!file) { setFiles((x) => { const n = { ...x }; delete n[kind]; return n; }); return; }
    if (file.size > 20 * 1024 * 1024) { setErrors((x) => ({ ...x, [kind]: 'This file is too large. Please choose a smaller photo.' })); return; }
    setFiles((x) => ({ ...x, [kind]: file }));
  };
  const set = (k) => (e) => { const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value; setV((x) => ({ ...x, [k]: val })); setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    for (const d of info.documents) if (d.required && !files[d.kind]) err[d.kind] = d.kind === 'selfie' ? 'Add a photo of yourself.' : `Add your ${d.label.toLowerCase()}.`;
    const pan = v.panNumber.trim().toUpperCase();
    if (pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) err.panNumber = 'Enter a valid PAN, e.g. ABCDE1234F, or leave it empty.';
    if (v.signature.trim().length < 2) err.signature = 'Type your full name to sign.';
    if (!v.agree) err.agree = 'Please read and accept the agreement.';
    setErrors(err);
    if (Object.keys(err).length) { formRef.current?.querySelector('[aria-invalid="true"]')?.focus(); return; }
    setStatus('sending'); setMsg(''); setProgress(0);
    try {
      const fd = new FormData();
      for (const [k, f] of Object.entries(files)) fd.append(k, await prepare(f));
      fd.append('panNumber', pan);
      fd.append('signature', v.signature.trim());
      fd.append('agree', 'true');
      await publicApi.post(`/partner/verify/${encodeURIComponent(token)}`, fd, { onUploadProgress: (p) => p.total && setProgress(Math.round((p.loaded / p.total) * 100)), timeout: 180000 });
      setStatus('done');
      window.scrollTo?.({ top: 0, behavior: 'smooth' });
    } catch (ex) {
      const d = ex?.response?.data;
      if (d?.errors) setErrors(d.errors);
      setStatus('error');
      setMsg(d?.error || 'The upload did not finish. Please check your connection and try again.');
    }
  };

  return shell(
    <div className="mx-auto max-w-[680px]">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rv-blue">Steps 4 and 5 of 6</p>
      <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-rv-ink md:text-[36px]">Verification, {info.name.split(/\s+/)[0]}</h1>
      <p className="mt-2 text-[16px] text-rv-slate">Upload two documents and accept the partnership agreement. It takes about 3 minutes.</p>
      {info.note && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900 ring-1 ring-amber-200"><b>Note from our team:</b> {info.note}</p>}

      <form ref={formRef} onSubmit={submit} noValidate className="mt-8 space-y-6">
        <section className="rounded-3xl border border-rv-line bg-white p-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-rv-ink"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-rv-blue text-sm text-white">1</span> Your documents</h2>
          <p className="mt-1 text-sm text-rv-slate">Clear photos from your phone are fine. We use them only to verify who you are.</p>
          <div className="mt-5 space-y-3">
            {info.documents.map((d) => <UploadTile key={d.kind} doc={d} file={files[d.kind]} onPick={pick(d.kind)} error={errors[d.kind]} />)}
          </div>
          <F label="PAN number" optional error={errors.panNumber} className="mt-4">
            <input className={cx('block w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] uppercase text-rv-ink focus:outline-none focus:ring-4', errors.panNumber ? 'border-red-400 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10')} maxLength={10} autoComplete="off" placeholder="ABCDE1234F" value={v.panNumber} onChange={set('panNumber')} />
          </F>
          <p className="mt-4 flex items-start gap-2 text-[12px] text-rv-muted"><Icon name="Lock" size={14} className="mt-0.5 flex-none" /> Your documents are stored privately and seen only by our partner team.</p>
        </section>

        <section className="rounded-3xl border border-rv-line bg-white p-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-rv-ink"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-rv-blue text-sm text-white">2</span> Partnership agreement</h2>
          <p className="mt-1 text-sm text-rv-slate">Version {info.agreement.version}. Please read it before you accept.</p>
          <div className="rv-prose mt-4 max-h-[340px] overflow-y-auto rounded-2xl border border-rv-line bg-rv-soft/60 p-4 text-[14px] sm:p-5" tabIndex={0} aria-label="Partnership agreement" dangerouslySetInnerHTML={{ __html: info.agreement.html }} />
          <a href="/partners/terms" target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-medium text-rv-blue hover:underline">Open in a new tab</a>
          <F label="Type your full name to sign" error={errors.signature} className="mt-5">
            <input className={cx('block w-full rounded-xl border bg-white px-3.5 py-3 text-[17px] italic text-rv-ink focus:outline-none focus:ring-4', errors.signature ? 'border-red-400 focus:ring-red-100' : 'border-rv-line focus:border-rv-blue focus:ring-rv-blue/10')} autoComplete="name" placeholder={info.name} value={v.signature} onChange={set('signature')} />
          </F>
          <label className="mt-4 flex gap-2.5 rounded-xl bg-rv-soft p-3.5 text-[14px] leading-relaxed text-rv-ink">
            <input type="checkbox" className="mt-0.5 h-4 w-4 flex-none" checked={v.agree} onChange={set('agree')} aria-invalid={errors.agree ? true : undefined} />
            <span>I have read and accept the Partnership Agreement, and I confirm that the documents I uploaded are genuine and my own.</span>
          </label>
          {errors.agree && <p className="mt-1.5 text-[13px] text-red-600">{errors.agree}</p>}
        </section>

        {status === 'error' && <p role="alert" className="flex gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700"><AlertCircle size={18} className="flex-none" />{msg}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={status === 'sending'}>
          {status === 'sending' ? <><Loader2 size={18} className="animate-spin" /> {progress > 0 && progress < 100 ? `Uploading… ${progress}%` : 'Sending…'}</> : 'Submit verification'}
        </Button>
        <p className="text-center text-[12px] text-rv-muted">This link is personal. It works until {new Date(info.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
      </form>
    </div>
  );
}
