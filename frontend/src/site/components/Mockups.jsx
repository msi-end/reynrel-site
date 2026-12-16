import React from 'react';
import {
  BarChart3, Boxes, ClipboardList, FileText, LayoutDashboard, Receipt, Search, Settings2, Users, Download, Printer, Plus, Wallet, HardHat,
  Sparkles, WifiOff, Camera, CheckCircle2, ChefHat, QrCode, Ticket, CalendarDays, MessageSquare
} from 'lucide-react';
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

const Kpi = ({ label, value, sub, tone = 'text-emerald-700' }) => (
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
            <Kpi label="Payments due" value={inr(112400)} sub="9 customers" tone="text-amber-700" />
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

// ---------- AI Plus and OutletOS modules ----------

const DOT = { amber: 'bg-amber-400', blue: 'bg-rv-blue', rose: 'bg-rose-400', violet: 'bg-rv-violet', green: 'bg-emerald-500' };

/** AI Plus "What to do today": the shop (BillingOS) or outlet (OutletOS) version. */
function AiPlusToday({ className, outlet }) {
  const tabs = outlet ? ['Today', 'Collect udhaar', 'Customers', 'Menu', 'Slow hours', 'Day close'] : ['Today', 'Collect money', 'Customers', 'Stock', 'Profit guard', 'Day close'];
  const jobs = outlet ? [
    ['amber', 'Collect udhaar', '₹6,850 from 4 customers · oldest bill 23 days', 'Remind on WhatsApp'],
    ['blue', 'Regulars late for a visit', 'Priya S. comes every 14 days — last visit 24 days ago', 'Send message'],
    ['rose', 'Priced below cost', 'Cold Coffee (Large): cost ₹96, price ₹90', 'Set ₹120'],
    ['violet', 'Quiet hours', 'Tue–Thu, 3–5 pm: 40% below your average', 'Happy-hour idea']
  ] : [
    ['amber', 'Collect money', '₹1,12,400 due · 3 bills past their due date', 'Remind on WhatsApp'],
    ['blue', 'Order today', '9 items from 3 suppliers, in whole packs', 'Send order'],
    ['rose', 'Expiring in 15 days', '4 batches · suggested 15% off', 'Offer idea'],
    ['violet', 'Buying price went up', 'Sunflower Oil 15 L: cost +₹120 since last bill', 'Update price']
  ];
  return (
    <AppWindow title="AI Plus — What to do today" label={`AI Plus page listing today's jobs for ${outlet ? 'an outlet' : 'a shop'}: dues to collect, customers, ${outlet ? 'prices and quiet hours' : 'stock to order and prices'} (sample data)`} className={className}>
      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2"><Sparkles size={15} className="text-rv-violet" /><span className="text-[13px] font-semibold text-rv-ink">What to do today</span></div>
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-medium text-emerald-700"><WifiOff size={10} />Works offline</span>
        </div>
        <div className="mt-2.5 flex gap-1 overflow-hidden text-[10px]">
          {tabs.map((t, i) => <span key={t} className={cx('whitespace-nowrap rounded-full px-2.5 py-1 font-medium', i === 0 ? 'bg-rv-ink text-white' : 'bg-rv-soft text-rv-slate')}>{t}</span>)}
        </div>
        <div className="mt-2.5 space-y-1.5">
          {jobs.map(([tone, title, sub, action]) => (
            <div key={title} className="flex items-center gap-2.5 rounded-lg border border-rv-line p-2">
              <span className={cx('h-2 w-2 flex-none rounded-full', DOT[tone])} />
              <div className="min-w-0 flex-1"><div className="text-[10.5px] font-semibold text-rv-ink">{title}</div><div className="truncate text-[9.5px] text-rv-muted">{sub}</div></div>
              <span className="flex-none rounded-md bg-rv-soft px-2 py-1 text-[9.5px] font-medium text-rv-ink ring-1 ring-rv-line">{action}</span>
            </div>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap justify-between gap-2 rounded-lg bg-rv-soft px-2.5 py-2 text-[10px] text-rv-muted">
          <span>Day close · <b className="font-semibold text-rv-ink">{outlet ? inr(18640) : inr(48250)}</b> sales</span>
          <span>Cash in drawer <b className="font-semibold text-rv-ink">{outlet ? inr(7420) : inr(21380)}</b></span>
          <span className="text-emerald-700">Send to owner on WhatsApp</span>
        </div>
      </div>
    </AppWindow>
  );
}
export const AiPlus = (p) => <AiPlusToday {...p} />;
export const AiPlusOutlet = (p) => <AiPlusToday {...p} outlet />;

/** AI Plus online in BillingOS: a supplier bill photo read into a purchase entry. */
export function BillReader({ className }) {
  const lines = [['Basmati Rice 25 kg', '20 BAG', 1850], ['Sunflower Oil 15 L', '8 TIN', 2140], ['Toothpaste 150 g', '4 BOX → 48 PCS', 80]];
  return (
    <AppWindow title="Purchases — Read bill from photo" label="Supplier bill photo read by AI Plus online into a purchase entry to check and save (sample data)" className={className}>
      <div className="grid gap-3 p-3.5 sm:grid-cols-[0.8fr_1.2fr]">
        <div className="relative hidden rounded-lg bg-[#EEF0F5] p-3 sm:block">
          <div className="-rotate-2 rounded-sm bg-white p-2.5 shadow-[0_8px_20px_-10px_rgba(18,24,51,.35)]">
            <div className="text-[9px] font-bold text-rv-ink">ANNAPURNA FOODS</div>
            <div className="text-[7.5px] text-rv-muted">GSTIN 18AAKFA2291M1Z3 · Bill AF/2291</div>
            <div className="mt-2 space-y-1">{[80, 64, 72, 56, 68].map((w, i) => <div key={i} className="h-1 rounded bg-[#D9DCE5]" style={{ width: `${w}%` }} />)}</div>
            <div className="mt-2 flex justify-end"><div className="h-1.5 w-1/3 rounded bg-[#BFC4D1]" /></div>
          </div>
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-medium text-rv-slate"><Camera size={10} />bill-photo.jpg</span>
        </div>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-rv-ink">New purchase</span>
            <span className="flex items-center gap-1 rounded-full bg-rv-violet-soft px-2 py-0.5 text-[9.5px] font-medium text-[#5B2BB5]"><Sparkles size={10} />Read by AI Plus online</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-[9.5px]">
            {[['Supplier', 'Annapurna Foods'], ['Bill no.', 'AF/2291'], ['Date', '12 Dec 2026']].map(([k, v]) => <div key={k} className="rounded-md border border-rv-line px-2 py-1"><div className="text-rv-muted">{k}</div><div className="truncate font-medium text-rv-ink">{v}</div></div>)}
          </div>
          <table className="mt-2 w-full text-[9.5px]">
            <thead><tr className="border-b border-rv-line text-left text-rv-muted"><th className="py-1 font-medium">Matched product</th><th className="text-right font-medium">Qty</th><th className="text-right font-medium">Rate</th></tr></thead>
            <tbody>{lines.map(([n, q, r]) => <tr key={n} className="border-b border-rv-line/70"><td className="py-1 pr-2 text-rv-ink">{n}</td><td className="text-right text-rv-slate">{q}</td><td className="text-right tabular-nums text-rv-ink">{inr(r)}</td></tr>)}</tbody>
          </table>
          <div className="mt-2 flex items-center justify-between gap-2 text-[9.5px]">
            <span className="flex items-center gap-1 text-emerald-700"><CheckCircle2 size={11} />Paper total matches the entry</span>
            <span className="rounded-md bg-rv-blue px-2 py-1 font-medium text-white">Check &amp; save</span>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}

/** OutletOS KOT & kitchen screen. */
export function KitchenScreen({ className }) {
  const cols = [
    ['New', 'bg-rv-blue', [['KOT 41', 'Table 4 · Dine-in', ['2 × Paneer Butter Masala', '4 × Butter Naan', 'note: less spicy'], '1 min']]],
    ['Preparing', 'bg-amber-400', [['KOT 39', 'Takeaway', ['1 × Veg Biryani', '2 × Cold Coffee (Large)'], '6 min'], ['KOT 38', 'Table 2 · Dine-in', ['3 × Masala Dosa'], '9 min']]],
    ['Ready', 'bg-emerald-500', [['KOT 37', 'Delivery', ['2 × Chicken Roll', '1 × Lime Soda'], '12 min']]]
  ];
  return (
    <AppWindow title="Kitchen screen" label="Kitchen screen with KOT tickets moving from new to preparing to ready (sample data)" className={className}>
      <div className="grid grid-cols-3 gap-2 bg-[#F3F4F8] p-3">
        {cols.map(([name, dot, tickets]) => (
          <div key={name} className="min-w-0">
            <div className="flex items-center gap-1.5 px-0.5 text-[10.5px] font-semibold text-rv-ink"><span className={cx('h-1.5 w-1.5 rounded-full', dot)} />{name}<span className="font-normal text-rv-muted">{tickets.length}</span></div>
            <div className="mt-1.5 space-y-1.5">
              {tickets.map(([no, where, items, age]) => (
                <div key={no} className="rounded-lg bg-white p-2 shadow-[0_1px_2px_rgba(18,24,51,.08)] ring-1 ring-rv-line">
                  <div className="flex items-center justify-between text-[10px]"><span className="flex items-center gap-1 font-semibold text-rv-ink"><ChefHat size={11} className="text-rv-muted" />{no}</span><span className="text-rv-muted">{age}</span></div>
                  <div className="text-[9px] text-rv-muted">{where}</div>
                  <div className="mt-1 space-y-0.5">{items.map((it) => <div key={it} className={cx('truncate text-[9.5px]', it.startsWith('note:') ? 'italic text-amber-700' : 'text-rv-ink')}>{it}</div>)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppWindow>
  );
}

/** OutletOS Inventory & recipes: the stock usage report. */
export const RecipeUsage = (p) => <TableMock {...p} title="Reports — Stock usage" heading="Stock usage" sub="This week · from recipes and stock entries" action="Export CSV" label="Stock usage report with stock used through recipes, other use and waste per item (sample data)"
  cols={['Stock item', 'Sold (recipes)', 'Used', 'Wasted', 'In stock']}
  rows={[['Paneer', '12.6 kg', '—', '0.4 kg', '4.7 kg'], ['Fresh cream', '5.1 L', '0.2 L', '0.3 L', <span key="c" className="font-medium text-amber-700">0.9 L · low</span>], ['Butter', '1.8 kg', '0.1 kg', '—', '1.2 kg'], ['Milk', '38 L', '2 L', '1.5 L', '12 L'], ['Burger buns', '146 pcs', '—', '6 pcs', '54 pcs']]}
  foot={[['Consumed value', inr(38420)], ['Wasted value', inr(1960)]]} />;

/** OutletOS QR menu on a guest's phone, next to the coupon and appointment modules. */
export function QrMenu({ className }) {
  const items = [['Cold Coffee', 'Regular · Large', 90, true], ['Masala Chai', '', 30, false], ['Veg Club Sandwich', '', 140, false], ['Chocolate Shake', '', 120, null]];
  return (
    <div role="img" aria-label="QR menu on a guest's phone with items, prices and a sold-out item, beside a coupon and an appointment (sample data)" className={cx('relative mx-auto flex max-w-[520px] items-center justify-center gap-4 py-2', className)}>
      <div aria-hidden="true" className="w-[200px] flex-none rounded-[26px] border-[5px] border-rv-ink bg-white p-2.5 shadow-[0_32px_64px_-24px_rgba(18,24,51,.35)]">
        <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-rv-ink">Brew &amp; Bite</span><QrCode size={13} className="text-rv-muted" /></div>
        <div className="mt-1.5 flex gap-1 text-[8.5px]">{['All', 'Coffee', 'Tea', 'Snacks'].map((t, i) => <span key={t} className={cx('rounded-full px-1.5 py-0.5', i === 0 ? 'bg-rv-ink text-white' : 'bg-rv-soft text-rv-slate')}>{t}</span>)}</div>
        <div className="mt-2 space-y-1.5">
          {items.map(([n, opt, pr, added]) => (
            <div key={n} className={cx('flex items-center gap-2 rounded-lg p-1.5', added ? 'bg-rv-blue-soft ring-1 ring-rv-blue/30' : 'ring-1 ring-rv-line', added === null && 'opacity-60')}>
              <span className="h-7 w-7 flex-none rounded-md bg-gradient-to-br from-[#F6E7D8] to-[#EBD3BD]" />
              <span className="min-w-0 flex-1"><span className="block truncate text-[9.5px] font-medium text-rv-ink">{n}</span><span className="block text-[8.5px] text-rv-muted">{added === null ? 'Currently Unavailable' : opt || inr(pr)}</span></span>
              {added !== null && <span className={cx('rounded px-1.5 py-0.5 text-[8px] font-semibold', added ? 'bg-rv-blue text-white' : 'text-rv-blue ring-1 ring-rv-blue/40')}>{added ? '1' : 'ADD'}</span>}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between rounded-lg bg-rv-ink px-2 py-1.5 text-[9px] font-medium text-white"><span>My list · 1 item</span><span>{inr(90)}</span></div>
      </div>
      <div aria-hidden="true" className="hidden w-[190px] space-y-3 sm:block">
        <div className="rounded-xl border border-rv-line bg-white p-3 shadow-[0_20px_40px_-24px_rgba(18,24,51,.3)]">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-rv-ink"><Ticket size={12} className="text-rv-violet" />Coupon HAPPY20</div>
          <div className="mt-1 text-[9.5px] leading-snug text-rv-muted">20% off, up to ₹100 · Tue–Thu, 3–5 pm · min. bill ₹200</div>
        </div>
        <div className="rounded-xl border border-rv-line bg-white p-3 shadow-[0_20px_40px_-24px_rgba(18,24,51,.3)]">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-rv-ink"><CalendarDays size={12} className="text-rv-blue" />Appointments · Sat</div>
          {[['11:00', 'Hair Spa · Anil'], ['12:30', 'Global colour · Meena'], ['15:00', 'Facial · Meena']].map(([t, w]) => <div key={t} className="mt-1 flex gap-2 text-[9.5px]"><span className="tabular-nums text-rv-muted">{t}</span><span className="truncate text-rv-ink">{w}</span></div>)}
        </div>
      </div>
    </div>
  );
}

// ---------- Product hero stages: the main screen with a few cards around it ----------

function Float({ className, label, children }) {
  return (
    <div role="img" aria-label={label} className={cx('absolute z-10 hidden rounded-2xl border border-white/80 bg-white/95 p-3.5 text-left shadow-[0_28px_56px_-24px_rgba(18,24,51,.38),0_2px_6px_rgba(18,24,51,.05)] backdrop-blur md:block', className)}>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function PhoneBill() {
  return (
    <div role="img" aria-label="Phone showing a counter bill, joined over the shop Wi-Fi (sample data)" className="rv-float-late absolute -bottom-1 right-2 z-10 hidden w-[124px] rounded-[22px] border-[5px] border-rv-ink bg-white p-2 shadow-[0_28px_56px_-20px_rgba(18,24,51,.5)] md:block lg:-right-3">
      <div aria-hidden="true">
        <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-rv-line" />
        <div className="text-[9.5px] font-semibold text-rv-ink">Bill #51</div>
        <div className="mt-1 space-y-1 text-[8.5px]">
          {[['Basmati Rice', 7400], ['Sunflower Oil', 4280], ['Detergent', 3240]].map(([n, p]) => <div key={n} className="flex justify-between gap-1"><span className="truncate text-rv-ink">{n}</span><span className="tabular-nums text-rv-muted">{inr(p)}</span></div>)}
        </div>
        <div className="mt-1.5 flex justify-between border-t border-rv-line pt-1 text-[9px] font-semibold text-rv-ink"><span>Total</span><span>{inr(14920)}</span></div>
        <div className="mt-1.5 rounded-md bg-rv-blue py-1 text-center text-[8.5px] font-medium text-white">Print · Save</div>
        <div className="mt-1.5 text-center text-[8px] text-rv-muted">On the shop Wi-Fi</div>
      </div>
    </div>
  );
}

export function BillingStage({ className }) {
  return (
    <div className={cx('relative md:px-6 md:pb-16 md:pt-12', className)}>
      <BillingDashboard />
      <Float className="rv-float -top-1 right-0 w-[236px] lg:-right-4" label="AI Plus: what to do today, worked out offline (sample data)">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-rv-ink">
          <span className="flex items-center gap-1.5"><Sparkles size={13} className="text-rv-violet" />What to do today</span>
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium text-emerald-700"><WifiOff size={10} />Offline</span>
        </div>
        <div className="mt-2.5 space-y-2 text-[10px]">
          {[['amber', 'Collect ₹1,12,400 from 9 customers'], ['blue', 'Order 8 items from 3 suppliers'], ['rose', '4 batches expire in 15 days']].map(([c, t]) => (
            <div key={t} className="flex items-center gap-2 text-rv-ink"><i className={cx('h-1.5 w-1.5 flex-none rounded-full', DOT[c])} />{t}</div>
          ))}
        </div>
      </Float>
      <Float className="rv-float-slow bottom-2 left-0 w-[232px] lg:-left-4" label="Payment reminder ready to send on WhatsApp (sample data)">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><MessageSquare size={17} /></span>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold text-rv-ink">Reminder ready</span>
            <span className="block truncate text-[10px] text-rv-muted">Gupta Distributors · ₹26,900 due</span>
          </span>
        </div>
        <div className="mt-2.5 rounded-lg bg-emerald-600 py-1.5 text-center text-[10px] font-medium text-white">Send on WhatsApp</div>
      </Float>
      <PhoneBill />
    </div>
  );
}

export function OutletStage({ className }) {
  return (
    <div className={cx('relative md:px-6 md:pb-16 md:pt-12', className)}>
      <ConsumptionPOS />
      <Float className="rv-float -top-1 right-0 w-[228px] lg:-right-4" label="Appointment for a salon client (sample data)">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-rv-blue-soft text-rv-blue"><CalendarDays size={17} /></span>
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold text-rv-ink">Today, 4:30 PM</span>
            <span className="block truncate text-[10px] text-rv-muted">Priya · Hair Spa · with Anil</span>
          </span>
        </div>
      </Float>
      <Float className="rv-float-slow bottom-2 left-0 w-[236px] lg:-left-4" label="Recipe of the billed service taking stock out automatically (sample data)">
        <div className="flex items-center justify-between text-[11px] font-semibold text-rv-ink">
          <span className="flex items-center gap-1.5"><Boxes size={13} className="text-rv-violet" />Recipe used up</span>
          <span className="rounded bg-rv-violet-soft px-1.5 py-0.5 text-[9px] font-medium text-[#5B2BB5]">Hair Spa</span>
        </div>
        <div className="mt-2 space-y-1 text-[10px]">
          {[['Hair spa cream', '−40 g', '1.2 kg left'], ['Conditioner', '−15 ml', '0.4 L left']].map(([n, q, l]) => (
            <div key={n} className="flex justify-between gap-2"><span className="text-rv-ink">{n} <span className="text-rv-muted">{q}</span></span><span className={cx('tabular-nums', l.startsWith('0.') ? 'font-medium text-amber-700' : 'text-rv-muted')}>{l}</span></div>
          ))}
        </div>
      </Float>
      <Float className="rv-float-late -bottom-1 right-2 w-[196px] !p-3 lg:-right-3" label="Kitchen order ticket for a restaurant table (sample data)">
        <div className="flex items-center justify-between text-[11px] font-semibold text-rv-ink">
          <span className="flex items-center gap-1.5"><ChefHat size={13} className="text-rv-blue" />KOT 12 · Table 4</span>
          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-medium text-amber-700">Preparing</span>
        </div>
        <div className="mt-1.5 space-y-0.5 text-[10px] text-rv-ink"><div>2 × Paneer Butter Masala</div><div>1 × Cold coffee</div></div>
      </Float>
    </div>
  );
}

export const MOCKUPS = {
  billing: BillingDashboard, invoice: InvoiceDoc, stock: StockTable, consumption: ConsumptionPOS, docgen: DocGenEditor, construction: ConstructionBoard,
  ledger: Ledger, purchases: Purchases, gst: GstReport, expenses: Expenses, customer: CustomerProfile, projects: ProjectList, 'project-expenses': ExpenseLog, items: Templates, documents: SavedDocs, pnl: ProfitLoss,
  aiplus: AiPlus, 'aiplus-outlet': AiPlusOutlet, billread: BillReader, kitchen: KitchenScreen, recipes: RecipeUsage, qrmenu: QrMenu,
  'billing-stage': BillingStage, 'outlet-stage': OutletStage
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
