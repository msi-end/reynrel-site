import React, { useEffect, useState } from 'react';
import { api, apiError } from '../../api';
import { Btn, Card, ErrorBox, Field, Loading, PageHeader, Pill, cx, inputCls, useToast } from '../../ui';
import { inr } from './shared';

const perSale = (r) => (!r || !r.enabled || !(Number(r.value) > 0) ? 0 : r.type === 'percent' ? Math.round(((Number(r.price) || 0) * Number(r.value)) / 100) : Math.round(Number(r.value)));

export default function PartnerProgram() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/admin/partners/program').then((r) => {
      setData(r.data);
      const rates = Object.fromEntries(r.data.products.map((p) => [p.id, { enabled: false, type: 'fixed', value: '', price: '', ...(r.data.program.rates[p.id] || {}) }]));
      setV({ ...r.data.program, rates, enabled: r.data.partner.enabled !== false });
    }).catch((e) => setError(apiError(e).message));
  }, []);
  if (error) return <ErrorBox>{error}</ErrorBox>;
  if (!v) return <Loading />;

  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setRate = (id, k) => (e) => setV((x) => ({ ...x, rates: { ...x.rates, [id]: { ...x.rates[id], [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } } }));
  const save = async () => {
    setBusy(true); setErrors({});
    try {
      const r = await api.put('/admin/partners/program', v);
      setV((x) => ({ ...x, ...r.data.program, rates: x.rates, reviewed: true }));
      setData((d) => ({ ...d, estimate: r.data.estimate }));
      toast('Saved. The partner page uses the new numbers now.');
    } catch (e) { setErrors(apiError(e).fields); toast(apiError(e).message, 'error'); }
    setBusy(false);
  };
  const live = data.products.filter((p) => p.status === 'published');
  // What the website will show: an override, else the average of the commission amounts.
  const amounts = live.map((p) => perSale(v.rates[p.id])).filter((n) => n > 0);
  const average = amounts.length ? Math.round(amounts.reduce((a, n) => a + n, 0) / amounts.length) : 0;
  const shownPerSale = Number(v.estimatePerSale) > 0 ? Math.round(Number(v.estimatePerSale)) : !v.reviewed ? 3000 : average;
  const other = data.products.filter((p) => p.status !== 'published');

  return (
    <>
      <PageHeader title="Commission & rules" text="What partners earn for each product, when they can withdraw, the earnings estimate on the website and the partnership agreement. The commission per product is shown only to approved partners in their dashboard, never on the website."
        actions={<><Btn icon="ExternalLink" onClick={() => window.open('/partners', '_blank', 'noopener')}>View partner page</Btn><Btn variant="primary" disabled={busy} onClick={save}>Save</Btn></>} />
      {!v.reviewed && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Check these amounts before you run ads.</b> They are starting numbers (₹1,000 per BillingOS sale, ₹1,500 per OutletOS sale), not decisions you made. Until you press Save, the website estimate uses ₹3,000 per sale (10 sales ≈ ₹30,000 a month).
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Commission per product">
          <p className="px-5 pt-4 text-sm text-slate-500">Pay a fixed amount for each sale, or a percentage of what the customer pays. For a percentage, enter the usual sale price so partners can see what it means in rupees.</p>
          <div className="mt-2 divide-y divide-slate-100">
            {[...live, ...other].map((p) => {
              const r = v.rates[p.id];
              const amount = perSale(r);
              return (
                <div key={p.id} className={cx('px-5 py-4', !r.enabled && 'bg-slate-50/60')}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={!!r.enabled} onChange={setRate(p.id, 'enabled')} />
                      {p.logo ? <img src={p.logo} alt="" className="h-8 w-8 rounded-lg object-contain" /> : <span className="h-8 w-8 rounded-lg bg-slate-100" />}
                      <span><span className="font-medium text-slate-900">{p.name}</span>{p.status !== 'published' && <span className="ml-2"><Pill>not on the website</Pill></span>}<span className="block text-xs text-slate-500">{r.enabled ? 'Partners can sell this' : 'Not in the partner program'}</span></span>
                    </label>
                    {r.enabled && <span className={cx('rounded-full px-3 py-1 text-sm font-semibold', amount ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>{amount ? `Partner earns ${inr(amount)} per sale` : 'Enter an amount'}</span>}
                  </div>
                  {r.enabled && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <Field label="Commission type">
                        <select className={inputCls} value={r.type} onChange={setRate(p.id, 'type')}><option value="fixed">Fixed ₹ per sale</option><option value="percent">% of the sale</option></select>
                      </Field>
                      <Field label={r.type === 'percent' ? 'Percentage (%)' : 'Amount per sale (₹)'} error={errors[`rates.${p.id}.value`]}>
                        <input className={inputCls} type="number" min="0" value={r.value} onChange={setRate(p.id, 'value')} />
                      </Field>
                      <Field label={r.type === 'percent' ? 'Usual sale price (₹)' : 'Usual sale price (₹, optional)'} error={errors[`rates.${p.id}.price`]}>
                        <input className={inputCls} type="number" min="0" value={r.price} onChange={setRate(p.id, 'price')} />
                      </Field>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Withdrawals">
            <div className="grid gap-4 p-5">
              <Field label="Minimum balance to withdraw (₹)" error={errors.minWithdrawal} help="Partners see a progress bar towards this amount.">
                <input className={inputCls} type="number" min="100" value={v.minWithdrawal} onChange={set('minWithdrawal')} />
              </Field>
              <Field label="We pay within (days)" help="Shown to partners when they request a withdrawal.">
                <input className={inputCls} type="number" min="1" max="60" value={v.payoutDays} onChange={set('payoutDays')} />
              </Field>
            </div>
          </Card>
          <Card title="Earnings estimate on the website">
            <div className="grid gap-4 p-5">
              <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                The partner page shows <b>10 sales a month ≈ {inr(shownPerSale * 10)}</b> and a calculator based on <b>{inr(shownPerSale)}</b> per sale.
                <span className="mt-1 block text-xs text-emerald-800/80">{Number(v.estimatePerSale) > 0 ? 'Using the amount you entered below.' : !v.reviewed ? 'The ₹3,000 example, until you save this page. After that: the average of the commission amounts, or the amount below.' : amounts.length ? `The average of the ${amounts.length} product commission${amounts.length === 1 ? '' : 's'} above.` : 'Set a commission above, or enter an amount below.'}</span>
              </div>
              <Field label="Average earning per sale for the estimate (₹)" error={errors.estimatePerSale} help="Leave empty to use the average of the commission amounts above. Enter an amount (e.g. 3000) when your usual product mix earns more or less than the plain average.">
                <input className={inputCls} type="number" min="0" placeholder={average ? `${average} (average)` : 'e.g. 3000'} value={v.estimatePerSale || ''} onChange={set('estimatePerSale')} />
              </Field>
            </div>
          </Card>
          <Card title="Emails">
            <div className="grid gap-4 p-5 text-sm">
              <p className={cx('rounded-lg px-3 py-2', data.emailConfigured ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900')}>
                {data.emailConfigured ? 'Email is set up. Applicants get emails when they apply, are approved, get the verification link, send documents and are onboarded.' : 'Email is not set up yet. Emails are saved (see each partner’s page) but not sent. Add the SMTP settings to backend/.env to start sending: see docs/ADMIN-GUIDE.md (Partner program → Email).'}
              </p>
              <Field label="Send new applications and documents to" error={errors.notifyEmail} help={`Leave empty to use the contact email (${'Company & contact'}).`}>
                <input className={inputCls} type="email" value={v.notifyEmail || ''} onChange={set('notifyEmail')} placeholder="partners@yourcompany.com" />
              </Field>
            </div>
          </Card>
          <Card title="Partner page">
            <div className="grid gap-4 p-5">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!v.enabled} onChange={set('enabled')} /> Show the partner page on the website</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!v.showPartners} onChange={set('showPartners')} /> Show the “Our partners” list (partners you mark as public)</label>
              <Field label="Headline"><input className={inputCls} value={v.headline} onChange={set('headline')} maxLength={120} /></Field>
              <Field label="Text under the headline"><textarea rows={3} className={inputCls} value={v.subheadline} onChange={set('subheadline')} maxLength={400} /></Field>
            </div>
          </Card>
          <Card title="Links for your ads">
            <div className="space-y-3 p-5 text-sm">
              <p className="text-slate-600">Send Facebook and Instagram ads to the short apply page. Add UTM tags so you can see which ad brought each application.</p>
              {[['Apply page (for ads)', '/partners/apply?utm_source=facebook&utm_medium=paid&utm_campaign=partners'], ['Full partner page', '/partners']].map(([l, u]) => (
                <div key={u}>
                  <p className="text-xs font-medium text-slate-500">{l}</p>
                  <div className="mt-1 flex items-center gap-2"><code className="flex-1 break-all rounded bg-slate-50 px-2 py-1.5 text-xs">{window.location.origin}{u}</code><Btn size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(window.location.origin + u); toast('Link copied'); }}>Copy</Btn></div>
                </div>
              ))}
              <p className="text-xs text-slate-500">Add your Meta Pixel ID in Website → SEO & tracking to count applications as “Lead” events.</p>
            </div>
          </Card>
        </div>
      </div>
      <Card title="Partnership agreement" className="mt-6" actions={<Btn size="sm" icon="ExternalLink" onClick={() => window.open('/partners/terms', '_blank', 'noopener')}>View on website</Btn>}>
        <div className="grid gap-3 p-5">
          <p className="text-sm text-slate-600">Applicants read and accept this during verification. It is also on the website at /partners/terms. Each change you save becomes a new version (now <b>version {v.agreementVersion || 1}</b>); each partner’s page shows the version they accepted. Have it checked by your legal adviser.</p>
          <Field label="Agreement text" error={errors.agreement} help="Markdown: ## for headings, - for lists, **bold**.">
            <textarea rows={18} className={cx(inputCls, 'font-mono text-xs leading-relaxed')} value={v.agreement || ''} onChange={set('agreement')} />
          </Field>
          <div className="flex justify-between">
            <Btn size="sm" variant="ghost" onClick={() => setV((x) => ({ ...x, agreement: data.defaultAgreement }))}>Restore the default text</Btn>
            <Btn variant="primary" disabled={busy} onClick={save}>Save</Btn>
          </div>
        </div>
      </Card>
    </>
  );
}
