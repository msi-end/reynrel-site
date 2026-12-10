import React from 'react';
import { BarChart3, Boxes, ClipboardList, FileText, LayoutDashboard, Receipt, Search, Settings2, Users, Download, Printer, Plus, Wallet, HardHat } from 'lucide-react';
import { cx } from './ui';

// Product interface previews drawn in HTML/CSS (sharp at any size, no image weight).
// Sample data is illustrative. Replace with real screenshots when available — see <Screenshot>.

const inr = (n) => '₹' + n.toLocaleString('en-IN');

export function AppWindow({ title, children, className, label }) {
  return (
    <div role="img" aria-label={label || title} className={cx('overflow-hidden rounded-xl border border-rv-line bg-white text-left shadow-[0_32px_64px_-24px_rgba(18,24,51,.28),0_2px_4px_rgba(18,24,51,.04)]', className)}>
      <div className="flex h-8 items-center gap-1.5 border-b border-rv-line bg-[#FAFBFD] px-3" aria-hidden="true">
        <i className="h-2.5 w-2.5 rounded-full bg-[#E3E5EC]" /><i className="h-2.5 w-2.5 rounded-full bg-[#E3E5EC]" /><i className="h-2.5 w-2.5 rounded-full bg-[#E3E5EC]" />
        <span className="ml-3 truncate text-[11px] font-medium text-rv-muted">{title}</span>
      </div>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function Sidebar({ items, active }) {
  return (
    <div className="hidden w-[150px] flex-none border-r border-rv-line bg-[#FAFBFD] p-2.5 sm:block">
      <div className="mb-3 flex items-center gap-2 px-1.5 pt-1">
        <img src="/assets/brand/reyven-mark-256.webp" alt="" className="h-3.5 w-6 object-contain" />
        <span className="text-[11px] font-semibold text-rv-ink">Workspace</span>
      </div>
      {items.map(([Ico, label]) => (
        <div key={label} className={cx('mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px]', label === active ? 'bg-white font-semibold text-rv-ink shadow-[0_1px_2px_rgba(18,24,51,.08)] ring-1 ring-rv-line' : 'text-rv-muted')}>
          <Ico size={13} strokeWidth={1.75} />{label}
        </div>
      ))}
    </div>
  );
}

const Kpi = ({ label, value, sub, tone = 'text-emerald-600' }) => (
  <div className="rounded-lg border border-rv-line p-2.5">
    <div className="text-[10px] text-rv-muted">{label}</div>
    <div className="mt-1 text-[15px] font-semibold tracking-tight text-rv-ink">{value}</div>
    {sub && <div className={cx('mt-0.5 text-[10px]', tone)}>{sub}</div>}
  </div>
);

const Status = ({ s }) => {
  const c = { Paid: 'bg-emerald-50 text-emerald-700', Due: 'bg-amber-50 text-amber-700', Part: 'bg-blue-50 text-blue-700' }[s];
  return <span className={cx('rounded px-1.5 py-0.5 text-[9.5px] font-medium', c)}>{s === 'Part' ? 'Part-paid' : s}</span>;
};

export function BillingDashboard({ className }) {
  const bars = [38, 52, 44, 61, 58, 72, 49, 66, 80, 71, 88, 76];
  const rows = [['INV/26-27/0142', 'Sharma Traders', 12480, 'Paid'], ['INV/26-27/0141', 'City Mart', 8650, 'Part'], ['INV/26-27/0140', 'Walk-in customer', 1240, 'Paid'], ['INV/26-27/0139', 'Gupta Distributors', 26900, 'Due']];
  return (
    <AppWindow title="Billing — Dashboard" label="Billing software dashboard with sales, payments due, low stock and recent invoices" className={className}>
      <div className="flex">
        <Sidebar active="Dashboard" items={[[LayoutDashboard, 'Dashboard'], [Receipt, 'Billing'], [ClipboardList, 'Sales'], [Users, 'Customers'], [Boxes, 'Stock'], [BarChart3, 'Reports'], [Settings2, 'Settings']]} />
        <div className="min-w-0 flex-1 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[13px] font-semibold text-rv-ink">Today</div>
            <div className="flex items-center gap-1.5 rounded-md border border-rv-line px-2 py-1 text-[10px] text-rv-muted"><Search size={11} />Search invoices</div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
            <Kpi label="Sales today" value={inr(48250)} sub="↑ 12% vs yesterday" />
            <Kpi label="Bills" value="63" sub="POS 51 · Invoice 12" tone="text-rv-muted" />
            <Kpi label="Payments due" value={inr(112400)} sub="9 customers" tone="text-amber-600" />
            <Kpi label="Low stock" value="7 items" sub="2 warehouses" tone="text-rv-muted" />
          </div>
          <div className="mt-2.5 grid gap-2.5 md:grid-cols-[1.1fr_1fr]">
            <div className="rounded-lg border border-rv-line p-2.5">
              <div className="flex items-center justify-between text-[10.5px]"><span className="font-semibold text-rv-ink">Sales — last 12 days</span><span className="text-rv-muted">₹ in thousands</span></div>
              <div className="mt-2 flex h-[92px] items-end gap-[5px]">
                {bars.map((h, i) => <div key={i} className={cx('flex-1 rounded-sm', i === bars.length - 1 ? 'bg-rv-blue' : 'bg-[#C9D8F7]')} style={{ height: `${h}%` }} />)}
              </div>
            </div>
            <div className="rounded-lg border border-rv-line p-2.5">
              <div className="text-[10.5px] font-semibold text-rv-ink">Recent invoices</div>
              <div className="mt-1.5 divide-y divide-rv-line">
                {rows.map(([no, c, amt, s]) => (
                  <div key={no} className="flex items-center justify-between gap-2 py-1.5 text-[10px]">
                    <div className="min-w-0"><div className="truncate font-medium text-rv-ink">{c}</div><div className="text-rv-muted">{no}</div></div>
                    <div className="flex flex-none items-center gap-1.5"><span className="font-medium tabular-nums text-rv-ink">{inr(amt)}</span><Status s={s} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}

export function InvoiceDoc({ className, compact }) {
  const lines = [['Basmati Rice 25 kg', '1006', 4, 1850, 5], ['Sunflower Oil 15 L', '1512', 2, 2140, 5], ['Detergent 5 kg', '3402', 6, 540, 18], ...(compact ? [] : [['Toothpaste 150 g (pack of 12)', '3306', 3, 960, 18]])];
  const taxable = lines.reduce((t, [, , q, r]) => t + q * r, 0);
  const tax = lines.reduce((t, [, , q, r, g]) => t + (q * r * g) / 100, 0);
  return (
    <div role="img" aria-label="GST tax invoice with items, HSN codes and CGST and SGST summary" className={cx('rounded-xl border border-rv-line bg-white p-4 text-left shadow-[0_24px_48px_-20px_rgba(18,24,51,.3)]', className)}>
      <div aria-hidden="true">
        <div className="flex items-start justify-between">
          <div><div className="text-[12px] font-bold tracking-wide text-rv-ink">TAX INVOICE</div><div className="text-[9.5px] text-rv-muted">INV/2026-27/0142 · 10 Dec 2026</div></div>
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium text-emerald-700">Paid · UPI</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-[9.5px]">
          <div><div className="text-rv-muted">Bill to</div><div className="font-medium text-rv-ink">Sharma Traders</div><div className="text-rv-muted">GSTIN 18ABCDE1234F1Z5</div></div>
          <div className="text-right"><div className="text-rv-muted">Place of supply</div><div className="font-medium text-rv-ink">Assam (18)</div><div className="text-rv-muted">Due on receipt</div></div>
        </div>
        <table className="mt-3 w-full text-[9.5px]">
          <thead><tr className="border-y border-rv-line text-left text-rv-muted"><th className="py-1 font-medium">Item</th><th className="font-medium">HSN</th><th className="text-right font-medium">Qty</th><th className="text-right font-medium">Amount</th></tr></thead>
          <tbody>{lines.map(([n, h, q, r]) => <tr key={n} className="border-b border-rv-line/70"><td className="py-1 pr-2 text-rv-ink">{n}</td><td className="text-rv-muted">{h}</td><td className="text-right tabular-nums">{q}</td><td className="text-right tabular-nums text-rv-ink">{inr(q * r)}</td></tr>)}</tbody>
        </table>
        <div className="mt-2 ml-auto w-[60%] space-y-0.5 text-[9.5px]">
          <div className="flex justify-between text-rv-muted"><span>Taxable value</span><span className="tabular-nums">{inr(taxable)}</span></div>
          <div className="flex justify-between text-rv-muted"><span>CGST</span><span className="tabular-nums">{inr(Math.round(tax / 2))}</span></div>
          <div className="flex justify-between text-rv-muted"><span>SGST</span><span className="tabular-nums">{inr(Math.round(tax / 2))}</span></div>
          <div className="flex justify-between border-t border-rv-line pt-1 text-[11px] font-semibold text-rv-ink"><span>Total</span><span className="tabular-nums">{inr(Math.round(taxable + tax))}</span></div>
        </div>
      </div>
    </div>
  );
}

export function StockTable({ className }) {
  const rows = [['Basmati Rice 25 kg', 48, 22, 'ok'], ['Sunflower Oil 15 L', 6, 14, 'low'], ['Detergent 5 kg', 31, 0, 'ok'], ['Toothpaste 150 g', 3, 2, 'low'], ['Tea 1 kg', 64, 18, 'ok']];
  return (
    <AppWindow title="Stock — Warehouses" label="Stock list by warehouse with low-stock alerts" className={className}>
      <div className="p-3.5">
        <div className="flex items-center justify-between"><div className="text-[13px] font-semibold text-rv-ink">Stock by warehouse</div><span className="rounded-md bg-rv-blue px-2 py-1 text-[10px] font-medium text-white">Transfer stock</span></div>
        <table className="mt-3 w-full text-[10.5px]">
          <thead><tr className="border-b border-rv-line text-left text-rv-muted"><th className="py-1.5 font-medium">Product</th><th className="text-right font-medium">Main store</th><th className="text-right font-medium">Godown</th><th className="text-right font-medium">Status</th></tr></thead>
          <tbody>{rows.map(([n, a, b, s]) => (
            <tr key={n} className="border-b border-rv-line/70"><td className="py-1.5 text-rv-ink">{n}</td><td className="text-right tabular-nums">{a}</td><td className="text-right tabular-nums">{b}</td>
              <td className="text-right">{s === 'low' ? <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-medium text-amber-700">Low stock</span> : <span className="text-[9.5px] text-rv-muted">In stock</span>}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </AppWindow>
  );
}

export function ConsumptionPOS({ className }) {
  const tiles = [['Haircut', 250], ['Hair Spa', 1200], ['Beard Trim', 150], ['Facial', 900], ['Head Massage', 350], ['Hair Colour', 1800], ['Manicure', 600], ['Pedicure', 700]];
  return (
    <AppWindow title="Counter — New bill" label="Touch billing screen for a salon with service tiles and a bill" className={className}>
      <div className="flex">
        <div className="min-w-0 flex-1 p-3">
          <div className="flex gap-1.5 text-[10px]">
            {['Popular', 'Hair', 'Skin', 'Spa'].map((t, i) => <span key={t} className={cx('rounded-full px-2.5 py-1 font-medium', i === 0 ? 'bg-rv-ink text-white' : 'bg-rv-soft text-rv-slate')}>{t}</span>)}
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-4">
            {tiles.map(([n, p], i) => (
              <div key={n} className={cx('rounded-lg border p-2', i === 1 ? 'border-rv-blue bg-rv-blue-soft' : 'border-rv-line')}>
                <div className="h-6 w-6 rounded-md bg-gradient-to-br from-[#DCE7FB] to-[#EDE4FC]" />
                <div className="mt-1.5 text-[10.5px] font-medium text-rv-ink">{n}</div>
                <div className="text-[10px] text-rv-muted">{inr(p)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="w-[42%] flex-none border-l border-rv-line bg-[#FAFBFD] p-3 sm:w-[190px]">
          <div className="text-[11px] font-semibold text-rv-ink">Bill · Table —</div>
          <div className="mt-0.5 text-[9.5px] text-rv-muted">Priya · 6th visit · served by Anil</div>
          <div className="mt-2 space-y-1.5 text-[10px]">
            {[['Hair Spa', 1200], ['Haircut', 250], ['Head Massage', 350]].map(([n, p]) => <div key={n} className="flex justify-between"><span className="text-rv-ink">{n}</span><span className="tabular-nums">{inr(p)}</span></div>)}
          </div>
          <div className="mt-2 flex justify-between border-t border-rv-line pt-1.5 text-[11.5px] font-semibold text-rv-ink"><span>Total</span><span>{inr(1800)}</span></div>
          <div className="mt-2 grid grid-cols-3 gap-1 text-[9.5px] font-medium">
            <span className="rounded bg-white py-1 text-center ring-1 ring-rv-line">Cash</span><span className="rounded bg-rv-blue py-1 text-center text-white">UPI</span><span className="rounded bg-white py-1 text-center ring-1 ring-rv-line">Card</span>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}

export function DocGenEditor({ className }) {
  return (
    <AppWindow title="DocGen — Sales order" label="Document generator with templates, a sales order preview and saved products" className={className}>
      <div className="flex">
        <div className="hidden w-[130px] flex-none border-r border-rv-line bg-[#FAFBFD] p-2.5 sm:block">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rv-muted">Templates</div>
          {['Tax invoice', 'Sales order', 'Quotation', 'Delivery note'].map((t, i) => (
            <div key={t} className={cx('mt-1 flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10.5px]', i === 1 ? 'bg-white font-semibold text-rv-ink ring-1 ring-rv-line' : 'text-rv-muted')}><FileText size={12} />{t}</div>
          ))}
          <div className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-rv-muted">Saved</div>
          {['SO-0031', 'INV-0228', 'SO-0030'].map((t) => <div key={t} className="mt-1 px-2 text-[10px] text-rv-muted">{t}</div>)}
        </div>
        <div className="min-w-0 flex-1 bg-[#F3F4F8] p-3">
          <div className="mb-2 flex justify-end gap-1.5 text-[10px] font-medium">
            <span className="flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-rv-line"><Printer size={11} />Print</span>
            <span className="flex items-center gap-1 rounded-md bg-rv-blue px-2 py-1 text-white"><Download size={11} />Download PDF</span>
          </div>
          <div className="mx-auto rounded-md bg-white p-3 shadow-sm">
            <div className="flex justify-between"><div className="text-[11px] font-bold text-rv-ink">SALES ORDER</div><div className="text-[9.5px] text-rv-muted">SO-0031 · 10 Dec 2026</div></div>
            <div className="mt-2 text-[9.5px] text-rv-muted">To <span className="font-medium text-rv-ink">Northline Interiors</span></div>
            <div className="mt-2 space-y-1 text-[9.5px]">
              {[['Site survey & measurement', 1, 2500], ['Modular kitchen design', 1, 18000], ['Installation (per day)', 3, 3500]].map(([n, q, r]) => (
                <div key={n} className="flex justify-between border-b border-rv-line/70 pb-1"><span className="text-rv-ink">{n} × {q}</span><span className="tabular-nums">{inr(q * r)}</span></div>
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[10.5px] font-semibold text-rv-ink"><span>Total</span><span>{inr(31000)}</span></div>
          </div>
        </div>
        <div className="hidden w-[130px] flex-none border-l border-rv-line p-2.5 md:block">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rv-muted">Products & services</div>
          {['Site survey', 'Kitchen design', 'Installation', 'Wardrobe unit', 'Hardware kit'].map((t) => <div key={t} className="mt-1 flex items-center justify-between rounded-md px-1.5 py-1 text-[10px] text-rv-ink hover:bg-rv-soft">{t}<Plus size={11} className="text-rv-muted" /></div>)}
        </div>
      </div>
    </AppWindow>
  );
}

export function ConstructionBoard({ className }) {
  const phases = [['Foundation', 100, ['Excavation', 'Footing']], ['Structure', 78, ['Columns', 'Slab — 2nd floor']], ['Masonry', 35, ['Brickwork', 'Plaster']], ['Finishing', 0, ['Flooring', 'Painting']]];
  return (
    <AppWindow title="Projects — Riverside Residency" label="Construction project with phases, progress, expenses and team" className={className}>
      <div className="flex">
        <Sidebar active="Projects" items={[[LayoutDashboard, 'Overview'], [HardHat, 'Projects'], [Wallet, 'Expenses'], [Users, 'Team'], [BarChart3, 'Finance']]} />
        <div className="min-w-0 flex-1 p-3.5">
          <div className="flex items-center justify-between"><div><div className="text-[13px] font-semibold text-rv-ink">Riverside Residency — Block B</div><div className="text-[10px] text-rv-muted">4 phases · 8 subphases · 12 people</div></div><span className="rounded-md bg-rv-blue-soft px-2 py-1 text-[10px] font-semibold text-rv-blue-dark">58% complete</span></div>
          <div className="mt-3 grid gap-2.5 md:grid-cols-[1.3fr_1fr]">
            <div className="space-y-2">
              {phases.map(([n, p, subs]) => (
                <div key={n} className="rounded-lg border border-rv-line p-2">
                  <div className="flex justify-between text-[10.5px]"><span className="font-medium text-rv-ink">{n}</span><span className="tabular-nums text-rv-muted">{p}%</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-rv-soft"><div className={cx('h-full rounded-full', p === 100 ? 'bg-emerald-500' : 'bg-rv-blue')} style={{ width: `${p}%` }} /></div>
                  <div className="mt-1 text-[9.5px] text-rv-muted">{subs.join(' · ')}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="rounded-lg border border-rv-line p-2.5">
                <div className="text-[10px] text-rv-muted">Spent vs budget</div>
                <div className="mt-1 text-[15px] font-semibold text-rv-ink">₹42.6 L <span className="text-[10px] font-normal text-rv-muted">of ₹78 L</span></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-rv-soft"><div className="h-full w-[55%] rounded-full bg-rv-violet" /></div>
              </div>
              <div className="rounded-lg border border-rv-line p-2.5">
                <div className="text-[10px] font-semibold text-rv-ink">Recent expenses</div>
                {[['Cement — 120 bags', 46800], ['Steel — 2.1 t', 138600], ['Labour — week 32', 72000]].map(([n, a]) => <div key={n} className="mt-1 flex justify-between text-[9.5px]"><span className="text-rv-ink">{n}</span><span className="tabular-nums text-rv-muted">{inr(a)}</span></div>)}
              </div>
              <div className="flex -space-x-1.5 pl-0.5">
                {['AK', 'RS', 'MD', 'PB', '+8'].map((t, i) => <span key={t} className={cx('flex h-6 w-6 items-center justify-center rounded-full text-[8.5px] font-semibold ring-2 ring-white', ['bg-[#DCE7FB] text-rv-blue-dark', 'bg-[#EDE4FC] text-[#5B2BB5]', 'bg-emerald-50 text-emerald-700', 'bg-amber-50 text-amber-700', 'bg-rv-soft text-rv-slate'][i])}>{t}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}


// Generic table screen used for the secondary product views.
function TableMock({ title, heading, sub, action, cols, rows, foot, label, className }) {
  return (
    <AppWindow title={title} label={label || heading} className={className}>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div><div className="text-[13px] font-semibold text-rv-ink">{heading}</div>{sub && <div className="text-[10px] text-rv-muted">{sub}</div>}</div>
          {action && <span className="flex-none rounded-md bg-rv-blue px-2 py-1 text-[10px] font-medium text-white">{action}</span>}
        </div>
        <table className="mt-3 w-full text-[10.5px]">
          <thead><tr className="border-b border-rv-line text-left text-rv-muted">{cols.map((c, i) => <th key={c} className={cx('py-1.5 font-medium', i > 0 && 'text-right')}>{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, ri) => (
            <tr key={ri} className="border-b border-rv-line/70">{r.map((c, i) => <td key={i} className={cx('py-1.5', i === 0 ? 'pr-2 text-rv-ink' : 'text-right tabular-nums text-rv-slate')}>{c}</td>)}</tr>
          ))}</tbody>
        </table>
        {foot && <div className="mt-2.5 flex flex-wrap justify-end gap-x-4 gap-y-1 text-[10.5px]">{foot.map(([k, v]) => <span key={k} className="text-rv-muted">{k} <b className="font-semibold text-rv-ink">{v}</b></span>)}</div>}
      </div>
    </AppWindow>
  );
}

const tag = (t, tone) => <span className={cx('rounded px-1.5 py-0.5 text-[9.5px] font-medium', { green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', blue: 'bg-blue-50 text-blue-700', gray: 'bg-rv-soft text-rv-slate' }[tone])}>{t}</span>;

export const Ledger = (p) => <TableMock {...p} title="Customers — Ledger" heading="Gupta Distributors" sub="Ledger · This month" action="Receive payment" label="Customer ledger with debit, credit and running balance"
  cols={['Date · Transaction', 'Debit', 'Credit', 'Balance']}
  rows={[['01 Dec · Opening balance', '', '', inr(18400)], ['03 Dec · INV/26-27/0118', inr(26900), '', inr(45300)], ['07 Dec · Receipt RCPT/00412', '', inr(30000), inr(15300)], ['09 Dec · Credit note CN/0007', '', inr(1200), inr(14100)], ['10 Dec · INV/26-27/0139', inr(12800), '', inr(26900)]]}
  foot={[['Closing balance', inr(26900)], ['Overdue', inr(14100)]]} />;

export const Purchases = (p) => <TableMock {...p} title="Purchases — Register" heading="Purchase register" sub="Bill-wise · December" action="Add purchase" label="Purchase register with supplier bills, GST and payment status"
  cols={['Supplier · Bill', 'Taxable', 'GST', 'Status']}
  rows={[['Annapurna Foods · AF/2291', inr(42000), inr(2100), tag('Paid', 'green')], ['Kumar Oils · KO-118', inr(18560), inr(928), tag('Part-paid', 'blue')], ['Sparkle Home Care · 7731', inr(9800), inr(1764), tag('Due', 'amber')], ['Annapurna Foods · AF/2304', inr(26500), inr(1325), tag('Paid', 'green')]]}
  foot={[['Total', inr(102977)], ['Input tax credit', inr(6117)]]} />;

export const GstReport = (p) => <TableMock {...p} title="Reports — GST" heading="GSTR-3B summary" sub="November 2026" action="Download CSV" label="GSTR-3B summary with output tax, input tax credit and net payable"
  cols={['Tax head', 'Output tax', 'ITC', 'Payable']}
  rows={[['IGST', inr(12840), inr(4210), inr(8630)], ['CGST', inr(38420), inr(21640), inr(16780)], ['SGST', inr(38420), inr(21640), inr(16780)], ['Cess', inr(0), inr(0), inr(0)]]}
  foot={[['Net GST payable', inr(42190)]]} />;

export const Expenses = (p) => <TableMock {...p} title="Expenses" heading="Expenses & salaries" sub="This month" action="Add expense" label="Expenses list with salaries, rent and purchases"
  cols={['Date · Category', 'Paid by', 'Amount']}
  rows={[['01 Dec · Rent', 'Bank', inr(35000)], ['05 Dec · Salary — Anil (commission)', 'UPI', inr(18450)], ['06 Dec · Products — hair care', 'Cash', inr(7820)], ['08 Dec · Electricity', 'UPI', inr(4260)], ['09 Dec · Advance — Meena', 'Cash', inr(3000)]]}
  foot={[['Total expenses', inr(68530)], ['Net profit', inr(91240)]]} />;

export const CustomerProfile = (p) => <TableMock {...p} title="Customers" heading="Priya Sharma" sub="Regular · 6 visits · last visit 2 days ago" action="New bill" label="Customer profile with visits, spend and usual services"
  cols={['Visit', 'Services', 'Bill']}
  rows={[['08 Dec · Anil', 'Hair Spa, Haircut', inr(1450)], ['22 Nov · Meena', 'Facial', inr(900)], ['09 Nov · Anil', 'Hair Colour', inr(1800)], ['26 Oct · Anil', 'Haircut', inr(250)]]}
  foot={[['Lifetime spend', inr(7350)], ['Average bill', inr(1225)], ['Dues', inr(0)]]} />;

export const ProjectList = (p) => <TableMock {...p} title="Projects" heading="All projects" sub="5 active" action="New project" label="List of construction projects with progress and spend"
  cols={['Project', 'Phase', 'Progress', 'Spent']}
  rows={[['Riverside Residency — Block B', 'Structure', '58%', '₹42.6 L'], ['Hill View Villas', 'Masonry', '34%', '₹18.2 L'], ['City Clinic fit-out', 'Finishing', '81%', '₹9.4 L'], ['Warehouse shed, Amingaon', 'Foundation', '12%', '₹3.1 L']]} />;

export const ExpenseLog = (p) => <TableMock {...p} title="Expenses — Riverside Residency" heading="Project expenses" sub="Block B · December" action="Add expense" label="Expenses recorded against a construction project"
  cols={['Date · Item', 'Phase', 'Amount']}
  rows={[['02 Dec · Cement — 120 bags', 'Structure', inr(46800)], ['04 Dec · Steel — 2.1 t', 'Structure', inr(138600)], ['06 Dec · Labour — week 32', 'Structure', inr(72000)], ['09 Dec · Bricks — 8,000', 'Masonry', inr(64000)]]}
  foot={[['This month', inr(321400)], ['Project total', '₹42.6 L']]} />;

export const Templates = (p) => <TableMock {...p} title="DocGen — Products & services" heading="Products & services" sub="Used in every document" action="Add item" label="Saved product and service list in DocGen"
  cols={['Item', 'Unit', 'Rate']}
  rows={[['Site survey & measurement', 'Visit', inr(2500)], ['Modular kitchen design', 'Job', inr(18000)], ['Installation', 'Day', inr(3500)], ['Wardrobe unit', 'Unit', inr(24000)], ['Hardware kit', 'Set', inr(1800)]]} />;

export const SavedDocs = (p) => <TableMock {...p} title="DocGen — Saved documents" heading="Saved documents" sub="All templates" action="New document" label="Saved invoices and sales orders in DocGen"
  cols={['Document · Customer', 'Date', 'Amount']}
  rows={[['SO-0031 · Northline Interiors', '10 Dec', inr(31000)], ['INV-0228 · Bora Electricals', '08 Dec', inr(12450)], ['SO-0030 · Das & Sons', '05 Dec', inr(8600)], ['INV-0227 · Northline Interiors', '02 Dec', inr(44000)]]} />;

export const ProfitLoss = (p) => <TableMock {...p} title="Reports — Profit & loss" heading="Profit & loss" sub="November vs October" action="Export CSV" label="Profit and loss report with sales, cost, expenses and net profit"
  cols={['', 'November', 'October']}
  rows={[['Net sales', inr(412600), inr(388200)], ['Cost of items', inr(96400), inr(91800)], ['Expenses incl. salaries', inr(221300), inr(214900)], ['Net profit', inr(94900), inr(81500)], ['Average bill', inr(742), inr(716)]]} />;

export const MOCKUPS = {
  billing: BillingDashboard, invoice: InvoiceDoc, stock: StockTable, consumption: ConsumptionPOS, docgen: DocGenEditor, construction: ConstructionBoard,
  ledger: Ledger, purchases: Purchases, gst: GstReport, expenses: Expenses, customer: CustomerProfile, projects: ProjectList, 'project-expenses': ExpenseLog, items: Templates, documents: SavedDocs, pnl: ProfitLoss
};

export function Mockup({ name, className }) {
  const C = MOCKUPS[name] || BillingDashboard;
  return <C className={className} />;
}

// Hero composition: dashboard with an invoice and a project card layered on top.
export function HeroComposition() {
  return (
    <div className="relative">
      <BillingDashboard className="relative z-0" />
      <InvoiceDoc compact className="absolute -bottom-24 -left-6 z-10 hidden w-[250px] md:block lg:-left-14" />
      <div className="absolute -right-4 -top-8 z-10 hidden w-[210px] rounded-xl border border-rv-line bg-white p-3 shadow-[0_24px_48px_-20px_rgba(18,24,51,.3)] md:block lg:-right-8" role="img" aria-label="Construction project progress card">
        <div aria-hidden="true">
          <div className="flex items-center gap-2 text-[10.5px] font-semibold text-rv-ink"><HardHat size={13} className="text-rv-blue" />Riverside Residency</div>
          <div className="mt-2 flex justify-between text-[9.5px] text-rv-muted"><span>Structure phase</span><span>78%</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-rv-soft"><div className="h-full w-[78%] rounded-full bg-rv-blue" /></div>
          <div className="mt-2 flex justify-between text-[9.5px] text-rv-muted"><span>Budget used</span><span>55%</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-rv-soft"><div className="h-full w-[55%] rounded-full bg-rv-violet" /></div>
        </div>
      </div>
    </div>
  );
}
