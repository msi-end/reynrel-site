// Sections of a CMS product page. Each section type is configured per product in
// Admin → Products → Page sections (order, on/off, titles and content).
import React from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, CircleAlert, Play } from 'lucide-react';
import { Mockup } from '../components/Mockups';
import { ToolsMess } from '../components/Illustrations';
import { useConsult } from '../components/ConsultModal';
import { ProductMini } from '../components/blocks';
import { useSite } from '../lib/data';
import { Button, CheckItem, Container, FAQ, Icon, IconBox, Img, PlannedBadge, Reveal, Section, SectionHeading, cx } from '../components/ui';

const Heading = ({ s, eyebrow, fallback, align, dark }) => <SectionHeading align={align} dark={dark} eyebrow={eyebrow} title={s.title || fallback} text={s.subtitle} />;

function demoOpener(product, consult) {
  return () => {
    const url = product.cta?.url;
    if (url) { window.location.href = url; return; }
    consult.open({ productId: product.id, productName: product.name, source: `product-${product.slug}` });
  };
}

export function Visual({ image, alt, visual, eager }) {
  if (image) return <Img src={image} alt={alt || ''} eager={eager} className="w-full rounded-xl border border-rv-line shadow-[0_32px_64px_-24px_rgba(18,24,51,.28)]" />;
  if (visual) return <Mockup name={visual} />;
  return null;
}

function Hero({ s, product }) {
  const consult = useConsult();
  return (
    <section className="relative overflow-hidden border-b border-rv-line bg-white">
      <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_70%)]" />
      <Container className="relative grid items-center gap-14 pb-20 pt-10 md:pb-24 md:pt-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          {product.breadcrumbs}
          <p className="mt-8 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-blue">
            {product.logo ? <img src={product.logo} alt="" className="h-5 w-5 object-contain" /> : <Icon name={product.icon} size={16} />}{s.eyebrow || product.name}
          </p>
          <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[50px]">{s.title || product.name}</h1>
          <p className="mt-5 max-w-[560px] text-[18px] leading-relaxed text-rv-slate">{s.text || product.shortDescription}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={demoOpener(product, consult)}>{product.cta?.label || 'Request a demo'}</Button>
            {product.sections?.some((x) => x.type === 'features' && x.groups?.length) && <Button size="lg" variant="outline" href="#features">See features</Button>}
          </div>
          {s.points?.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px] text-rv-slate">
              {s.points.map((pt) => <li key={pt} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-rv-blue" />{pt}</li>)}
            </ul>
          )}
        </div>
        <div className="min-w-0"><Visual image={product.banner} alt={product.bannerAlt} visual={s.visual || product.visual} eager /></div>
      </Container>
    </section>
  );
}

// ---------- How it works: what the team does → the product → what it does for them ----------

// Curves from each card to the hub ('in') or from the hub to each card ('out'). The cards sit in
// equal rows, so card i is centred at (i + .5) / n of the column height.
function Connector({ n, side }) {
  const ys = Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * 100);
  const id = `rvConn-${side}`;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
          <stop offset="0" stopColor={side === 'in' ? '#B9CCF5' : '#7B3FE4'} />
          <stop offset="1" stopColor={side === 'in' ? '#2F6BDE' : '#C9B6F5'} />
        </linearGradient>
      </defs>
      {ys.map((y) => {
        const d = side === 'in' ? `M0 ${y}C55 ${y} 45 50 100 50` : `M0 50C55 50 45 ${y} 100 ${y}`;
        return (
          <g key={y}>
            <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path d={d} fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 9" vectorEffect="non-scaling-stroke" className="rv-dash" />
          </g>
        );
      })}
    </svg>
  );
}

const ColLabel = ({ children, className }) => <p className={cx('text-[12px] font-semibold uppercase tracking-[0.12em] text-rv-muted', className)}>{children}</p>;

function FlowCard({ it, side }) {
  const out = side === 'out';
  return (
    <div className="relative flex w-full items-start gap-3.5 rounded-2xl border border-rv-line bg-white p-4 shadow-[0_12px_28px_-22px_rgba(18,24,51,.45)]">
      <span className={cx('flex h-10 w-10 flex-none items-center justify-center rounded-xl', out ? 'rv-brand-bg text-white' : 'bg-rv-blue-soft text-rv-blue')}><Icon name={it.icon || 'Check'} size={20} /></span>
      <span className="min-w-0">
        <span className="block text-[15.5px] font-semibold leading-snug text-rv-ink">{it.title}</span>
        {it.description && <span className="mt-1 block text-[13.5px] leading-relaxed text-rv-slate">{it.description}</span>}
      </span>
      <span className={cx('absolute top-1/2 hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white lg:block', out ? '-left-1.5 bg-rv-violet' : '-right-1.5 bg-rv-blue')} aria-hidden="true" />
    </div>
  );
}

function Hub({ product }) {
  return (
    <div className="flex flex-col items-center justify-center py-2 text-center lg:col-start-3 lg:row-start-2 lg:py-0">
      <ArrowDown size={22} className="mb-4 text-rv-blue lg:hidden" aria-hidden="true" />
      <div className="relative flex h-32 w-32 items-center justify-center">
        <span className="rv-ring absolute inset-0 rounded-full bg-gradient-to-br from-[#29ABE2]/30 to-rv-violet/30" aria-hidden="true" />
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#29ABE2]/15 via-rv-blue/10 to-rv-violet/20" aria-hidden="true" />
        <span className="absolute inset-4 rounded-full bg-white shadow-[0_16px_32px_-16px_rgba(18,24,51,.45)] ring-1 ring-rv-line" aria-hidden="true" />
        {product.logo ? <img src={product.logo} alt="" className="relative h-12 w-12 object-contain" /> : <Icon name={product.icon} size={34} className="relative text-rv-blue" />}
      </div>
      <p className="mt-3 text-[17px] font-semibold tracking-[-0.01em] text-rv-ink">{product.name}</p>
      <ArrowDown size={22} className="mt-4 text-rv-violet lg:hidden" aria-hidden="true" />
    </div>
  );
}

function Overview({ s, product }) {
  const inputs = s.inputs || [];
  const outputs = s.outputs || [];
  if (!inputs.length || !outputs.length) return null;
  const right = s.outputsLabel || `${product.name} does the rest`;
  return (
    <Section id="how-it-works" tone="soft">
      <Heading s={s} eyebrow="How it works" fallback={`How ${product.name} works`} />
      <Reveal className="relative mt-14 rounded-[28px] border border-rv-line bg-white p-5 shadow-[0_40px_80px_-56px_rgba(18,24,51,.45)] sm:p-7 lg:p-10">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 rounded-[28px] opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_65%)]" aria-hidden="true" />
        <div className="relative grid gap-y-4 lg:grid-cols-[minmax(0,1fr)_76px_180px_76px_minmax(0,1.12fr)] lg:grid-rows-[auto_1fr] lg:gap-y-5">
          <ColLabel className="lg:col-start-1 lg:row-start-1">{s.inputsLabel || 'You do'}</ColLabel>
          <ColLabel className="hidden lg:col-start-5 lg:row-start-1 lg:block">{right}</ColLabel>
          <ul className="grid gap-3 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:auto-rows-fr lg:grid-cols-1 lg:gap-0">
            {inputs.map((it) => <li key={it.title} className="flex items-center lg:py-1.5"><FlowCard it={it} side="in" /></li>)}
          </ul>
          <div className="hidden lg:col-start-2 lg:row-start-2 lg:block"><Connector n={inputs.length} side="in" /></div>
          <Hub product={product} />
          <div className="hidden lg:col-start-4 lg:row-start-2 lg:block"><Connector n={outputs.length} side="out" /></div>
          <ColLabel className="lg:hidden">{right}</ColLabel>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-start-5 lg:row-start-2 lg:auto-rows-fr lg:grid-cols-1 lg:gap-0">
            {outputs.map((it) => <li key={it.title} className="flex items-center lg:py-1.5"><FlowCard it={it} side="out" /></li>)}
          </ul>
        </div>
        {s.notes?.length > 0 && (
          <ul className="relative mt-8 flex flex-wrap justify-center gap-2.5 border-t border-rv-line pt-7">
            {s.notes.map((n) => (
              <li key={n.title} className="inline-flex items-center gap-2 rounded-full border border-rv-line bg-rv-soft px-3.5 py-1.5 text-[13.5px] font-medium text-rv-ink">
                <Icon name={n.icon || 'Check'} size={15} className="text-rv-blue" />{n.title}
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </Section>
  );
}

function Intro({ s, product }) {
  if (!s.bodyHtml) return null;
  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <SectionHeading align="left" eyebrow="Overview" title={s.title || `About ${product.name}`} />
        <div className="rv-prose" dangerouslySetInnerHTML={{ __html: s.bodyHtml }} />
      </div>
    </Section>
  );
}

const CardsGrid = ({ items, cols = 'md:grid-cols-2 lg:grid-cols-4', withIcon = true }) => (
  <div className={cx('mt-14 grid gap-5 sm:grid-cols-2', cols)}>
    {items.map((it) => (
      <Reveal key={it.title} className="rounded-2xl border border-rv-line bg-white p-6">
        {withIcon && <IconBox name={it.icon || 'Check'} />}
        <h3 className={cx('text-[17px] font-semibold text-rv-ink', withIcon && 'mt-5')}>{it.title}</h3>
        {it.description && <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{it.description}</p>}
      </Reveal>
    ))}
  </div>
);

// Four across, or three when that fills every row.
const gridCols = (n) => (n % 3 === 0 && n % 4 !== 0 ? 'lg:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4');

function Industries({ s, product }) {
  if (!product.industries?.length) return null;
  return <Section tone="soft"><Heading s={s} eyebrow="Who it is for" fallback="Built for" /><CardsGrid items={product.industries} cols={gridCols(product.industries.length)} /></Section>;
}

// Before and after: the notebooks and calculator on one side, the product on the other.
function BeforeAfter({ product }) {
  const ov = product.sections?.find((x) => x.type === 'overview' && x.enabled !== false && x.outputs?.length);
  const after = (ov ? ov.outputs : (product.features || []).map((f) => ({ title: f.title, icon: 'Check' }))).slice(0, 5);
  if (!after.length) return null;
  return (
    <div className="mx-auto mt-12 grid max-w-[1000px] items-center gap-5 md:grid-cols-[1fr_auto_1fr] md:gap-6">
      <figure className="h-full rounded-3xl border border-[#F0E3C4] bg-[#FDF9F0] p-5 md:p-6">
        <figcaption className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9A7B32]">Today</figcaption>
        <ToolsMess className="mx-auto mt-3 max-w-[360px]" />
        <p className="mt-3 text-[14.5px] leading-relaxed text-rv-slate">Notebooks, a calculator, registers and phone messages — each holding part of the story.</p>
      </figure>
      <span className="rv-brand-bg mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white shadow-[0_12px_28px_-10px_rgba(47,107,222,.7)]" aria-hidden="true">
        <ArrowRight size={20} className="hidden md:block" /><ArrowDown size={20} className="md:hidden" />
      </span>
      <figure className="h-full rounded-3xl border border-rv-line bg-gradient-to-br from-rv-blue-soft to-rv-violet-soft p-5 md:p-6">
        <figcaption className="text-[12px] font-semibold uppercase tracking-[0.12em] text-rv-blue">With {product.name}</figcaption>
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_20px_40px_-28px_rgba(18,24,51,.45)] ring-1 ring-rv-line">
          <div className="flex items-center gap-2.5 border-b border-rv-line pb-3">
            {product.logo ? <img src={product.logo} alt="" className="h-7 w-7 object-contain" /> : <Icon name={product.icon} size={22} className="text-rv-blue" />}
            <span className="text-[14.5px] font-semibold text-rv-ink">{product.name}</span>
            <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">One system</span>
          </div>
          <ul className="mt-3 grid gap-2.5">
            {after.map((a) => (
              <li key={a.title} className="flex items-center gap-3 text-[14px] text-rv-ink">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-rv-blue-soft text-rv-blue"><Icon name={a.icon || 'Check'} size={15} /></span>
                <span className="flex-1">{a.title}</span>
                <CheckCircle2 size={16} className="flex-none text-emerald-600" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-[14.5px] leading-relaxed text-rv-slate">One system, where every bill keeps the rest up to date.</p>
      </figure>
    </div>
  );
}

function Problems({ s, product }) {
  const items = s.items || [];
  if (!items.length) return null;
  const withFix = items.some((it) => it.solution);
  return (
    <Section>
      <Heading s={s} eyebrow="Problems it solves" fallback="Problems it solves" />
      {withFix && <BeforeAfter product={product} />}
      <div className={cx('mt-12 grid gap-5 sm:grid-cols-2', items.length % 4 === 0 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
        {items.map((it, i) => (
          <Reveal key={it.title} delay={(i % 4) * 60} className="flex flex-col overflow-hidden rounded-2xl border border-rv-line bg-white">
            <div className="flex-1 p-5 md:p-6">
              {withFix
                ? <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-rose-600"><CircleAlert size={13} aria-hidden="true" />Problem</span>
                : <span className="text-[13px] font-semibold text-rv-blue">{String(i + 1).padStart(2, '0')}</span>}
              <h3 className="mt-2.5 text-[16.5px] font-semibold text-rv-ink">{it.title}</h3>
              {it.description && <p className="mt-1.5 text-[14.5px] leading-relaxed text-rv-slate">{it.description}</p>}
            </div>
            {it.solution && (
              <div className="border-t border-emerald-100 bg-emerald-50/70 p-5 md:px-6">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-emerald-700"><CheckCircle2 size={13} aria-hidden="true" />With {product.name}</span>
                <p className="mt-2 text-[14.5px] leading-relaxed text-rv-ink">{it.solution}</p>
              </div>
            )}
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Capabilities({ s }) {
  if (!s.items?.length) return null;
  return <Section tone="soft"><Heading s={s} eyebrow="Key capabilities" fallback="Key capabilities" /><CardsGrid items={s.items} cols="lg:grid-cols-3" /></Section>;
}

function Features({ s }) {
  if (!s.groups?.length) return null;
  return (
    <Section id="features">
      <Heading s={s} eyebrow="Features" fallback="What you can do with it" />
      <div className="mt-16 space-y-20 md:space-y-28">
        {s.groups.map((g, i) => (
          <div key={g.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal className={cx(i % 2 === 1 && 'lg:order-2')}>
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-[24px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[28px]">{g.title}</h3>
                {g.status === 'planned' && <PlannedBadge />}
              </div>
              {g.description && <p className="mt-4 text-[17px] leading-relaxed text-rv-slate">{g.description}</p>}
              {g.points?.length > 0 && <ul className="mt-6 grid gap-3 text-[15.5px] text-rv-ink">{g.points.map((pt) => <CheckItem key={pt} muted={g.status === 'planned'}>{pt}</CheckItem>)}</ul>}
            </Reveal>
            <Reveal delay={80} className={cx('min-w-0', i % 2 === 1 && 'lg:order-1')}>
              <div className="rounded-3xl bg-gradient-to-br from-rv-soft to-white p-4 ring-1 ring-rv-line md:p-8">
                <Visual image={g.image} alt={g.imageAlt || g.title} visual={g.visual} />
              </div>
            </Reveal>
          </div>
        ))}
      </div>
    </Section>
  );
}

const STEP_COLS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };

// A timeline: one row of steps joined by a line on wide screens, a list on phones.
function Steps({ s, eyebrow, fallback, tone }) {
  const steps = s.steps || [];
  if (!steps.length) return null;
  const n = steps.length;
  const inRow = n >= 2 && n <= 6;
  return (
    <Section tone={tone}>
      <Heading s={s} eyebrow={eyebrow} fallback={fallback} />
      <ol className={cx('relative mt-14 grid gap-x-6 gap-y-8 sm:grid-cols-2', STEP_COLS[n] || 'lg:grid-cols-4')}>
        {inRow && (
          <span className="pointer-events-none absolute top-8 hidden h-[2px] overflow-hidden rounded-full bg-rv-line lg:block" style={{ left: `${50 / n}%`, right: `${50 / n}%` }} aria-hidden="true">
            <span className="rv-line-flow absolute inset-0" />
          </span>
        )}
        {steps.map((st, i) => (
          <Reveal as="li" key={st.title} delay={i * 60} className={cx('relative flex gap-4', inRow && 'lg:flex-col lg:items-center lg:text-center')}>
            <span className="relative flex h-16 w-16 flex-none items-center justify-center rounded-2xl border border-rv-line bg-white text-rv-blue shadow-[0_14px_28px_-18px_rgba(18,24,51,.45)]">
              {st.icon ? <Icon name={st.icon} size={26} /> : <span className="text-[18px] font-semibold">{i + 1}</span>}
              {st.icon && <span className="rv-brand-bg absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white ring-2 ring-white">{i + 1}</span>}
            </span>
            <div className={cx('min-w-0', inRow && 'lg:mt-5')}>
              <h3 className="text-[16px] font-semibold text-rv-ink">{st.title}</h3>
              {st.description && <p className="mt-1.5 text-[14.5px] leading-relaxed text-rv-slate">{st.description}</p>}
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

function Screenshots({ s, product }) {
  const shots = product.screenshots || [];
  const videos = (product.videos || []).map((v) => ({ ...v, yt: /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/.exec(v.url)?.[1] }));
  if (!shots.length && !videos.length) return null;
  return (
    <Section tone="soft">
      <Heading s={s} eyebrow="Screenshots" fallback={`${product.name} in use`} />
      {shots.length > 0 && (
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {shots.map((sh) => (
            <figure key={sh.src} className="overflow-hidden rounded-2xl border border-rv-line bg-white">
              <Img src={sh.src} alt={sh.alt} className="w-full" />
              {sh.caption && <figcaption className="border-t border-rv-line px-5 py-3 text-sm text-rv-slate">{sh.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {videos.length > 0 && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {videos.map((v) => (
            <figure key={v.url} className="overflow-hidden rounded-2xl border border-rv-line bg-white">
              {v.yt ? (
                <div className="aspect-video"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${v.yt}`} title={v.title || product.name} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
              ) : (
                <a href={v.url} target="_blank" rel="noopener noreferrer" className="flex aspect-video items-center justify-center gap-2 bg-rv-night text-white"><Play size={20} /> Watch video</a>
              )}
              {v.title && <figcaption className="border-t border-rv-line px-5 py-3 text-sm text-rv-slate">{v.title}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </Section>
  );
}

function Benefits({ s, product }) {
  if (!product.benefits?.length) return null;
  return (
    <Section tone="dark">
      <Heading s={s} dark eyebrow="Benefits" fallback="Why businesses choose it" />
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {product.benefits.map((b) => (
          <div key={b.title} className="bg-rv-night p-7">
            {b.icon && <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.07] text-[#8FB2F5] ring-1 ring-white/10"><Icon name={b.icon} size={22} /></span>}
            <h3 className="text-[17px] font-semibold text-white">{b.title}</h3>
            {b.description && <p className="mt-2 text-[15px] leading-relaxed text-white/65">{b.description}</p>}
          </div>
        ))}
      </div>
      {s.extras?.length > 0 && (
        <ul className="mt-10 grid gap-3 text-[15px] text-white/80 sm:grid-cols-2">{s.extras.map((e) => <CheckItem key={e} dark>{e}</CheckItem>)}</ul>
      )}
    </Section>
  );
}

function UseCases({ s, product }) {
  if (!product.useCases?.length) return null;
  return <Section><Heading s={s} eyebrow="Industry use cases" fallback="How different businesses use it" /><CardsGrid items={product.useCases} cols={product.useCases.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} /></Section>;
}

function Roadmap({ s }) {
  if (!s.items?.length) return null;
  return (
    <Section tone="soft">
      <div className="mx-auto max-w-[900px] rounded-3xl border border-amber-200 bg-white p-8 md:p-12">
        <PlannedBadge />
        <h2 className="mt-4 text-[26px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[32px]">{s.title || 'In development'}</h2>
        {s.text && <p className="mt-3 text-[16px] leading-relaxed text-rv-slate">{s.text}</p>}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {s.items.map((it) => <div key={it.title} className="rounded-xl border border-rv-line p-5"><h3 className="font-semibold text-rv-ink">{it.title}</h3>{it.description && <p className="mt-1.5 text-[14.5px] text-rv-slate">{it.description}</p>}</div>)}
        </div>
      </div>
    </Section>
  );
}

function SimpleList({ s, eyebrow, fallback, tone }) {
  if (!s.items?.length) return null;
  return <Section tone={tone}><Heading s={s} eyebrow={eyebrow} fallback={fallback} /><CardsGrid items={s.items} withIcon={false} cols="lg:grid-cols-3" /></Section>;
}

function Pricing({ s, product }) {
  const consult = useConsult();
  const ask = demoOpener({ ...product, cta: {} }, consult);
  if (s.mode === 'plans' && s.plans?.length) {
    return (
      <Section id="pricing" tone="soft">
        <SectionHeading eyebrow="Pricing" title={s.title || 'Pricing'} text={s.text} />
        <div className={cx('mx-auto mt-14 grid gap-6', s.plans.length >= 3 ? 'lg:grid-cols-3' : 'max-w-[820px] md:grid-cols-2')}>
          {s.plans.map((pl) => (
            <div key={pl.name} className={cx('flex flex-col rounded-2xl border bg-white p-7', pl.highlight ? 'border-rv-blue shadow-[0_24px_48px_-24px_rgb(var(--rv-blue)/.45)]' : 'border-rv-line')}>
              <h3 className="text-lg font-semibold text-rv-ink">{pl.name}</h3>
              {pl.price && <p className="mt-3 text-[34px] font-semibold tracking-[-0.02em] text-rv-ink">{pl.price}<span className="text-base font-normal text-rv-muted"> {pl.period}</span></p>}
              {pl.description && <p className="mt-2 text-[15px] text-rv-slate">{pl.description}</p>}
              <ul className="mt-6 grid flex-1 gap-2.5 text-[15px]">{(pl.features || []).map((f) => <CheckItem key={f}>{f}</CheckItem>)}</ul>
              <Button className="mt-8" variant={pl.highlight ? 'primary' : 'outline'} onClick={ask}>Get started</Button>
            </div>
          ))}
        </div>
      </Section>
    );
  }
  return (
    <Section id="pricing" tone="soft">
      <div className="mx-auto flex max-w-[900px] flex-col items-start justify-between gap-8 rounded-3xl border border-rv-line bg-white p-8 md:flex-row md:items-center md:p-12">
        <div className="max-w-[540px]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-blue">Pricing</p>
          <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-rv-ink">{s.title || 'Pricing for your business'}</h2>
          {s.text && <p className="mt-3 text-[16px] leading-relaxed text-rv-slate">{s.text}</p>}
        </div>
        <Button size="lg" onClick={ask}>Ask for pricing</Button>
      </div>
    </Section>
  );
}

function Faq({ s, product }) {
  if (!product.faqs?.length) return null;
  return <Section><SectionHeading eyebrow="FAQ" title={s.title || 'Frequently asked questions'} /><div className="mt-12"><FAQ items={product.faqs} /></div></Section>;
}

function Proof({ s }) {
  if (!s.items?.length) return null;
  return (
    <Section tone="soft">
      <SectionHeading eyebrow="Customers" title={s.title || 'What customers say'} />
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {s.items.map((t) => (
          <figure key={t.quote} className="rounded-2xl border border-rv-line bg-white p-7">
            <blockquote className="text-[16px] leading-relaxed text-rv-ink">“{t.quote}”</blockquote>
            <figcaption className="mt-5 text-sm"><span className="font-semibold text-rv-ink">{t.name}</span><span className="text-rv-muted">{[t.role, t.company].filter(Boolean).length ? `, ${[t.role, t.company].filter(Boolean).join(', ')}` : ''}</span></figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function Cta({ s, product }) {
  const consult = useConsult();
  return (
    <section className="bg-white py-20 md:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-rv-night px-6 py-14 text-center md:px-16 md:py-20">
          <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(600px_240px_at_50%_0%,rgb(var(--rv-blue)/.35),transparent_70%)]" />
          <div className="relative mx-auto max-w-[640px]">
            <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.025em] text-white md:text-[40px]">{s.title || `See ${product.name} in action`}</h2>
            {s.text && <p className="mt-4 text-lg leading-relaxed text-white/70">{s.text}</p>}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button size="lg" variant="light" onClick={demoOpener(product, consult)}>{s.buttonLabel || product.cta?.label || 'Request a demo'}</Button>
              <Button size="lg" variant="outline-dark" to="/contact">Contact us</Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Related({ s, product }) {
  const others = useSite().products.filter((p) => p.id !== product.id);
  if (!others.length) return null;
  return (
    <Section tone="soft">
      <SectionHeading eyebrow="Explore more" title={s.title || 'Other products'} />
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{others.slice(0, 6).map((p) => <ProductMini key={p.id} product={p} />)}</div>
    </Section>
  );
}

const MAP = {
  hero: Hero, overview: Overview, intro: Intro, industries: Industries, problems: Problems, capabilities: Capabilities, features: Features,
  howItWorks: (p) => <Steps {...p} eyebrow="How it works" fallback="How it works" tone="soft" />,
  workflow: (p) => <Steps {...p} eyebrow="Workflow" fallback="How it fits your day" />,
  screenshots: Screenshots, benefits: Benefits, useCases: UseCases, roadmap: Roadmap,
  integrations: (p) => <SimpleList {...p} eyebrow="Integrations" fallback="Works with" />,
  security: (p) => <SimpleList {...p} eyebrow="Security" fallback="Security and data handling" tone="soft" />,
  pricing: Pricing, faq: Faq, proof: Proof, cta: Cta, related: Related
};

export default function ProductSections({ product }) {
  const sections = product.sections || [];
  const hasHero = sections.some((s) => s.type === 'hero');
  return (
    <>
      {!hasHero && <Hero s={{}} product={product} />}
      {sections.map((s) => {
        const C = MAP[s.type];
        return C ? <C key={s.id} s={s} product={product} /> : null;
      })}
      {!sections.some((s) => s.type === 'cta') && <Cta s={{}} product={product} />}
    </>
  );
}

