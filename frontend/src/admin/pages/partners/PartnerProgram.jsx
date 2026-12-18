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
      toast('Saved. The partner page shows the new amounts now.');
    } catch (e) { setErrors(apiError(e).fields); toast(apiError(e).message, 'error'); }
    setBusy(false);
  };
  const live = data.products.filter((p) => p.status === 'published');
  const other = data.products.filter((p) => p.status !== 'published');

  return (
    <>
      <PageHeader title="Commission & rules" text="What partners earn for each product and when they can withdraw. The partner page, the earnings calculator and every partner’s dashboard use these numbers."
        actions={<><Btn icon="ExternalLink" onClick={() => window.open('/partners', '_blank', 'noopener')}>View partner page</Btn><Btn variant="primary" disabled={busy} onClick={save}>Save</Btn></>} />
      {!v.reviewed && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Check these amounts before you run ads.</b> They are starting numbers (₹1,000 per BillingOS sale, ₹1,500 per OutletOS sale), not decisions you made. Change them and press Save.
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
    </>
  );
}
