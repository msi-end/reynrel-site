import React, { useEffect, useRef, useState } from 'react';
import { Boxes, CheckCircle2, Lightbulb, Receipt, TrendingUp } from 'lucide-react';
import { BillingDashboard } from './Mockups';
import { Icon, cx } from './ui';

// Homepage visuals. Interface illustrations use sample data and say so on the page.

const Card = ({ className, children, label }) => (
  <div role="img" aria-label={label} className={cx('rounded-2xl border border-white/70 bg-white/90 p-3.5 text-left shadow-[0_28px_56px_-24px_rgba(18,24,51,.35),0_2px_6px_rgba(18,24,51,.05)] backdrop-blur', className)}>
    <div aria-hidden="true">{children}</div>
  </div>
);

function SalesCard() {
  const pts = [22, 30, 26, 38, 34, 46, 42, 55, 50, 63, 58, 72];
  const w = 180; const h = 54; const max = 80;
  const line = pts.map((v, i) => `${(i / (pts.length - 1)) * w},${h - (v / max) * h}`).join(' ');
  return (
    <Card label="Sales analytics card with a rising weekly trend (sample data)" className="w-[220px]">
      <div className="flex items-center justify-between text-[10.5px] font-medium text-rv-muted"><span>Sales · this week</span><TrendingUp size={13} className="text-emerald-600" /></div>
      <div className="mt-1 text-[18px] font-semibold tracking-tight text-rv-ink">₹3,18,400 <span className="text-[10.5px] font-medium text-emerald-700">↑ 9%</span></div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-[54px] w-full">
        <defs>
          <linearGradient id="rvArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2F6BDE" stopOpacity=".28" /><stop offset="1" stopColor="#2F6BDE" stopOpacity="0" /></linearGradient>
          <linearGradient id="rvStroke" x1="0" x2="1"><stop offset="0" stopColor="#29ABE2" /><stop offset=".6" stopColor="#2F6BDE" /><stop offset="1" stopColor="#7B3FE4" /></linearGradient>
        </defs>
        <polygon points={`0,${h} ${line} ${w},${h}`} fill="url(#rvArea)" />
        <polyline points={line} fill="none" stroke="url(#rvStroke)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </Card>
  );
}

function StockCard() {
  const rows = [['Sunflower Oil 15 L', 6, 30], ['Toothpaste 150 g', 3, 15], ['Basmati Rice 25 kg', 48, 80]];
  return (
    <Card label="Inventory card showing two low-stock items (sample data)" className="w-[230px]">
      <div className="flex items-center gap-2 text-[11px] font-semibold text-rv-ink"><Boxes size={14} className="text-rv-blue" />Inventory overview</div>
      <div className="mt-2.5 space-y-2">
        {rows.map(([n, q, pct]) => (
          <div key={n}>
            <div className="flex justify-between text-[10px]"><span className="text-rv-ink">{n}</span><span className={cx('tabular-nums', pct < 20 ? 'font-medium text-amber-700' : 'text-rv-muted')}>{q} left</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-rv-soft"><div className={cx('h-full rounded-full', pct < 20 ? 'bg-amber-400' : 'bg-rv-blue')} style={{ width: `${pct}%` }} /></div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function PaidToast() {
  return (
    <Card label="Notification: invoice paid by UPI (sample data)" className="flex w-[236px] items-center gap-3 !py-3">
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={18} /></span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold text-rv-ink">Payment received</span>
        <span className="block truncate text-[10px] text-rv-muted">INV/26-27/0143 · ₹12,480 · UPI</span>
      </span>
    </Card>
  );
}

function CounterCard() {
  return (
    <Card label="Counter bill for salon services (sample data)" className="w-[200px]">
      <div className="flex items-center justify-between text-[11px] font-semibold text-rv-ink"><span className="flex items-center gap-1.5"><Receipt size={13} className="text-rv-violet" />Counter bill</span><span className="rounded bg-rv-violet-soft px-1.5 py-0.5 text-[9px] font-medium text-[#5B2BB5]">Salon</span></div>
      <div className="mt-2 space-y-1 text-[10px]">
        {[['Hair Spa', '₹1,200'], ['Haircut', '₹250']].map(([n, p]) => <div key={n} className="flex justify-between"><span className="text-rv-ink">{n}</span><span className="tabular-nums text-rv-muted">{p}</span></div>)}
      </div>
      <div className="mt-1.5 flex justify-between border-t border-rv-line pt-1.5 text-[11px] font-semibold text-rv-ink"><span>Total</span><span>₹1,450</span></div>
    </Card>
  );
}

/** Tilts the hero screen back slightly and straightens it as the page scrolls. */
function useScrollTilt() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const update = () => { raf = 0; const t = Math.max(0, 1 - window.scrollY / 420); el.style.setProperty('--rv-tilt', t.toFixed(3)); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

export function HeroStage() {
  const tilt = useScrollTilt();
  return (
    <div className="relative mx-auto max-w-[1040px]">
      <div className="pointer-events-none absolute inset-x-10 -bottom-10 top-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(47,107,222,.25),transparent)] blur-2xl" aria-hidden="true" />
      <div ref={tilt} className="rv-tilt relative">
        <div className="rv-gborder rounded-[22px] bg-white/50 p-1.5 shadow-[0_50px_100px_-40px_rgba(18,24,51,.45)] backdrop-blur sm:p-2.5">
          <BillingDashboard className="!shadow-none" />
        </div>
      </div>
      <div className="absolute -left-4 top-[18%] z-10 hidden md:block lg:-left-20"><div className="rv-float"><SalesCard /></div></div>
      <div className="absolute -right-4 top-[6%] z-10 hidden md:block lg:-right-16"><div className="rv-float-slow"><PaidToast /></div></div>
      <div className="absolute -right-4 bottom-[-8%] z-10 hidden md:block lg:-right-14"><div className="rv-float-late"><StockCard /></div></div>
      <div className="absolute -bottom-[10%] left-[6%] z-10 hidden lg:block"><div className="rv-float-slow"><CounterCard /></div></div>
    </div>
  );
}

/** OutletOS recipes: a bill uses up the materials in its recipe (Inventory & recipes module). Sample data. */
export function ConsumptionFlow({ examples }) {
  const keys = Object.keys(examples);
  const [active, setActive] = useState(keys[0]);
  const ex = examples[active];
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)] backdrop-blur sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Choose an example business" className="inline-flex rounded-xl bg-white/[0.06] p-1 ring-1 ring-white/10">
          {keys.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={k === active} aria-controls="rv-consumption-panel" onClick={() => setActive(k)}
              className={cx('inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40', k === active ? 'bg-white text-rv-ink shadow' : 'text-white/70 hover:text-white')}>
              <Icon name={examples[k].icon} size={15} />{examples[k].label}
            </button>
          ))}
        </div>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11.5px] font-medium text-emerald-200 ring-1 ring-emerald-300/25">Available · Inventory &amp; recipes</span>
      </div>

      <div id="rv-consumption-panel" role="tabpanel" key={active} className="rv-fade-panel mt-5 grid gap-3 text-white">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 text-rv-ink">
          <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-rv-violet-soft text-rv-violet"><Icon name={ex.icon} size={19} /></span>
          <span className="min-w-0 flex-1"><span className="block text-[11.5px] font-medium uppercase tracking-[0.08em] text-rv-muted">1 · {ex.saleNote}</span><span className="block text-[15.5px] font-semibold">{ex.sale}</span></span>
          <span className="hidden rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 sm:block">Billed</span>
        </div>
        <div className="flex justify-center" aria-hidden="true"><span className="rv-line-flow h-7 w-[2px] rounded-full" /></div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-white/55">2 · Recipe used up automatically</p>
          <table className="mt-3 w-full text-[13.5px]">
            <thead><tr className="text-left text-[12px] text-white/50"><th className="pb-2 font-medium">Material</th><th className="pb-2 text-right font-medium">This bill</th><th className="pb-2 text-right font-medium">Stock left</th></tr></thead>
            <tbody>
              {ex.materials.map(([m, used, left, flag]) => (
                <tr key={m} className="border-t border-white/10">
                  <td className="py-2 text-white/90">{m}</td>
                  <td className="py-2 text-right tabular-nums text-white/70">−{used}</td>
                  <td className={cx('py-2 text-right tabular-nums', flag ? 'font-semibold text-amber-300' : 'text-white/90')}>{left}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-center" aria-hidden="true"><span className="rv-line-flow h-7 w-[2px] rounded-full" /></div>
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/10 p-4">
          <Lightbulb size={18} className="mt-0.5 flex-none text-amber-300" aria-hidden="true" />
          <p className="text-[14px] leading-relaxed text-white/85"><span className="block text-[11.5px] font-medium uppercase tracking-[0.08em] text-amber-200/80">3 · What the owner sees</span>{ex.insight}</p>
        </div>
      </div>
      <p className="mt-4 text-[12.5px] leading-relaxed text-white/50">Interface illustration with sample data. Voids and returns put the stock back. Waste and stock counts are recorded too, and the stock usage report shows what each item used, with its value.</p>
    </div>
  );
}

/** Decorative: the logo mark in concentric rings, for the innovation section. */
export function IntelligenceOrb() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center" aria-hidden="true">
      {[100, 76, 52].map((s, i) => (
        <span key={s} className="absolute rounded-full border border-white/10" style={{ width: `${s}%`, height: `${s}%`, background: i === 2 ? 'radial-gradient(closest-side, rgba(123,63,228,.35), rgba(47,107,222,.12) 70%, transparent)' : undefined }} />
      ))}
      <span className="rv-glow rv-glow-a left-1/4 top-1/4 h-32 w-32 bg-[#29ABE2]/30" />
      <span className="rv-glow rv-glow-b bottom-1/4 right-1/4 h-32 w-32 bg-[#7B3FE4]/35" />
      <img src="/assets/brand/reyven-mark-256.webp" alt="" width="128" height="72" className="rv-float relative w-[128px] drop-shadow-[0_12px_40px_rgba(123,63,228,.55)]" loading="lazy" />
      {['top-[6%] left-[46%]', 'top-[30%] right-[2%]', 'bottom-[18%] right-[10%]', 'bottom-[4%] left-[38%]', 'bottom-[26%] left-[2%]', 'top-[20%] left-[8%]'].map((pos, i) => (
        <span key={pos} className={cx('rv-pulse-dot absolute h-2.5 w-2.5 rounded-full', i % 2 ? 'bg-[#7B3FE4]' : 'bg-[#29ABE2]', pos)} style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </div>
  );
}
