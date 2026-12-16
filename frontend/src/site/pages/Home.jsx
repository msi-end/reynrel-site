import React, { useState } from 'react';
import { ArrowRight, Quote, X } from 'lucide-react';
import Seo from '../../components/Seo';
import { useSite } from '../lib/data';
import { organizationLd } from '../lib/schema';
import {
  HERO_POINTS, HOME_FAQS, HOME_FOCUS, DEFAULT_MISSION, DEFAULT_VISION, PRINCIPLES, PRIMARY_COPY, BILLING_TABS,
  CONSUMPTION_EXAMPLES, PROBLEM_SOLUTIONS, STAGES, AI_PLUS, WHY, CHOOSER
} from '../data/content';
import { Mockup } from '../components/Mockups';
import { OutletScene, ShopScene } from '../components/Illustrations';
import { HeroStage, ConsumptionFlow, IntelligenceOrb } from '../components/HomeVisuals';
import { useConsult } from '../components/ConsultModal';
import { PostCard, ServiceCard } from '../components/blocks';
import { Badge, Button, CheckItem, Container, Eyebrow, FAQ, Icon, Img, Reveal, Section, SectionHeading, SmartLink, cx } from '../components/ui';

const shortName = (p) => p.name.replace(/ Software$/, '');
const productLabel = (p, label) => (p.external ? `Visit ${p.name}` : label || `Explore ${shortName(p)}`);

/** Soft coloured light behind a section. */
const Glow = ({ className }) => <span aria-hidden="true" className={cx('rv-glow', className)} />;

function Chips({ items, dark }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {items.map((u) => (
        <li key={u.title} className={cx('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px]', dark ? 'bg-white/[0.06] text-white/80 ring-1 ring-white/10' : 'border border-rv-line bg-white text-rv-slate')}>
          {u.icon && <Icon name={u.icon} size={14} className={dark ? 'text-[#B79CF5]' : 'text-rv-blue'} />}{u.title}
        </li>
      ))}
    </ul>
  );
}

const Label = ({ children, dark }) => <p className={cx('text-[12.5px] font-semibold uppercase tracking-[0.1em]', dark ? 'text-white/50' : 'text-rv-muted')}>{children}</p>;

/** The product's logo, name and tagline, above a primary product's headline. */
function ProductMark({ p, dark }) {
  return (
    <div className="mt-5 flex items-center gap-3">
      <span className={cx('flex h-11 w-11 flex-none items-center justify-center overflow-hidden rounded-xl', dark ? 'bg-white ring-1 ring-white/20' : 'bg-white ring-1 ring-rv-line')}>
        {p.logo ? <img src={p.logo} alt="" width="44" height="44" className="h-full w-full object-contain" /> : <Icon name={p.icon} size={22} className="text-rv-blue" />}
      </span>
      <span className="leading-tight">
        <span className={cx('block text-[20px] font-semibold tracking-[-0.01em]', dark ? 'text-white' : 'text-rv-ink')}>{p.name}</span>
        {p.tagline && <span className={cx('block text-[13.5px]', dark ? 'text-white/55' : 'text-rv-muted')}>{p.tagline}</span>}
      </span>
    </div>
  );
}

/** Feature list straight from the product record: available features first, then those in development. */
function FeatureList({ features, dark }) {
  const live = features.filter((f) => f.status !== 'planned');
  const planned = features.filter((f) => f.status === 'planned');
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {live.length > 0 && (
        <div className={cx(!planned.length && 'sm:col-span-2')}>
          <Label dark={dark}>Available today</Label>
          <ul className={cx('mt-3 grid gap-x-6 gap-y-2.5 text-[15px]', !planned.length && 'sm:grid-cols-2', dark ? 'text-white/90' : 'text-rv-ink')}>{live.map((f) => <CheckItem key={f.title} dark={dark}>{f.title}</CheckItem>)}</ul>
        </div>
      )}
      {planned.length > 0 && (
        <div>
          <Label dark={dark}>In development</Label>
          <ul className={cx('mt-3 space-y-2.5 text-[15px]', dark ? 'text-white/60' : 'text-rv-muted')}>
            {planned.map((f) => <li key={f.title} className="flex gap-3"><span className="mt-[7px] h-[7px] w-[7px] flex-none rounded-full border border-amber-400" aria-hidden="true" />{f.title}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- Primary product 1: billing (BillingOS) ---------- */
/** Two illustrated cards that say which product is for which business. */
function ProductChooser({ items }) {
  return (
    <section id="choose" className="scroll-mt-20 bg-white pb-20 md:pb-28">
      <Container>
        <SectionHeading eyebrow="Our products" title="Two products. Pick the one that fits your business." text="Both bill fast, keep stock and money owed in order, and keep working without internet." />
        <div className={cx('mt-14 grid gap-6', items.length > 1 && 'lg:grid-cols-2')}>
          {items.map(({ p, key }, i) => {
            const c = CHOOSER[key];
            const Scene = key === 'billing' ? ShopScene : OutletScene;
            return (
              <Reveal key={p.id} delay={i * 100} className="flex">
                <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className="rv-lift group flex w-full flex-col overflow-hidden rounded-[28px] border border-rv-line bg-white">
                  <div className={cx('px-4 pt-4 md:px-6 md:pt-6', key === 'billing' ? 'bg-gradient-to-b from-rv-blue-soft to-white' : 'bg-gradient-to-b from-rv-violet-soft to-white')}>
                    <Scene />
                  </div>
                  <div className="flex flex-1 flex-col px-6 pb-7 pt-5 md:px-8 md:pb-8">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-white ring-1 ring-rv-line">
                        {p.logo ? <img src={p.logo} alt="" className="h-8 w-8 object-contain" /> : <Icon name={p.icon} size={22} className="text-rv-blue" />}
                      </span>
                      <span>
                        <span className="block text-[22px] font-semibold tracking-[-0.02em] text-rv-ink">{p.name}</span>
                        <span className="block text-[14.5px] text-rv-slate">{c.for}</span>
                      </span>
                    </div>
                    <ul className="mt-5 grid gap-2.5 text-[15px] text-rv-ink">{c.points.map((pt) => <CheckItem key={pt}>{pt}</CheckItem>)}</ul>
                    <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${p.name} is built for`}>
                      {c.who.map((w) => <li key={w} className="rounded-full bg-rv-soft px-2.5 py-1 text-[12.5px] font-medium text-rv-slate">{w}</li>)}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-[15px] font-semibold text-rv-blue">
                      {p.external ? `Visit ${p.name}` : `See how ${shortName(p)} works`}<ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </SmartLink>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function BillingFeature({ p }) {
  const consult = useConsult();
  const copy = PRIMARY_COPY.billing;
  const tabs = [...(p.thumbnail ? [{ key: 'shot', label: 'Screenshot' }] : []), ...BILLING_TABS];
  const [tab, setTab] = useState(tabs[0].key);
  return (
    <section id="billing" className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-white via-rv-blue-soft/60 to-white py-20 md:py-28">
      <Glow className="-left-40 top-40 h-[420px] w-[420px] bg-[#29ABE2]/15" />
      <Container className="relative">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <Reveal className="min-w-0">
            <Eyebrow>{copy.eyebrow}</Eyebrow>
            <ProductMark p={p} />
            <h2 className="mt-6 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-rv-ink md:text-[42px]">{copy.title}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-rv-slate">{copy.text}</p>
            <div className="mt-8 rounded-2xl border border-rv-line bg-white/80 p-5 backdrop-blur">
              <Label>Problems it addresses</Label>
              <ul className="mt-3 space-y-2 text-[15px] text-rv-slate">
                {copy.problems.map((t) => <li key={t} className="flex gap-3"><X size={16} className="mt-[3px] flex-none text-rose-400" aria-hidden="true" />{t}</li>)}
              </ul>
            </div>
            <div className="mt-8"><FeatureList features={p.features || []} /></div>
            {p.industries?.length > 0 && <div className="mt-8"><Label>Built for</Label><Chips items={p.industries} /></div>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to={p.href} hard={p.hard} size="lg" arrow>{productLabel(p)}</Button>
              <Button size="lg" variant="outline" onClick={() => consult.open({ productId: p.id, productName: p.name, source: 'home-billing' })}>Book a demo</Button>
            </div>
          </Reveal>

          <Reveal delay={120} className="min-w-0 lg:sticky lg:top-24">
            <div role="tablist" aria-label={`${p.name} screens`} className="rv-scroll-x -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
              {tabs.map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} aria-controls="rv-billing-panel" onClick={() => setTab(t.key)}
                  className={cx('whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-blue/40', tab === t.key ? 'bg-rv-ink text-white' : 'text-rv-slate hover:bg-white hover:text-rv-ink')}>
                  {t.label}
                </button>
              ))}
            </div>
            <div id="rv-billing-panel" role="tabpanel" className="rv-gborder mt-4 rounded-[22px] bg-white/60 p-2 shadow-[0_40px_80px_-40px_rgba(18,24,51,.4)] backdrop-blur">
              <div key={tab} className="rv-fade-panel min-h-[280px] sm:min-h-[400px]">
                {tab === 'shot' ? <Img src={p.thumbnail} alt={`${p.name} screenshot`} className="w-full rounded-xl border border-rv-line" /> : <Mockup name={tab} />}
              </div>
            </div>
            {tab !== 'shot' && <p className="mt-3 text-center text-[12.5px] text-rv-muted">Interface illustration with sample data.</p>}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Primary product 2: consumption-based billing (OutletOS) ---------- */
function ConsumptionFeature({ p }) {
  const consult = useConsult();
  const copy = PRIMARY_COPY.consumption;
  return (
    <section id="consumption" className="relative scroll-mt-20 overflow-hidden bg-[#0E0B24] py-20 text-white md:py-28">
      <Glow className="rv-glow-a -right-32 -top-24 h-[520px] w-[520px] bg-[#7B3FE4]/35" />
      <Glow className="rv-glow-b -left-40 bottom-0 h-[420px] w-[420px] bg-[#2F6BDE]/25" />
      <div className="rv-noise pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal className="min-w-0">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#B79CF5]">{copy.eyebrow}</p>
            <ProductMark p={p} dark />
            <h2 className="mt-6 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[42px]">{copy.title}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-white/70">{copy.text}</p>
            <p className="mt-4 text-[15.5px] leading-relaxed text-white/60">It is not another general billing product. Next to the bill it runs the kitchen screen, QR menu, queue and appointments — and with Inventory &amp; recipes switched on, every bill uses up the stock it needs, so usage, wastage and the real cost of each item are in front of you.</p>
            <div className="mt-8"><FeatureList features={p.features || []} dark /></div>
            {p.industries?.length > 0 && <div className="mt-8"><Label dark>Built for</Label><Chips items={p.industries} dark /></div>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to={p.href} hard={p.hard} size="lg" variant="light" arrow>{productLabel(p)}</Button>
              <Button size="lg" variant="outline-dark" onClick={() => consult.open({ productId: p.id, productName: p.name, source: 'home-consumption' })}>Book a demo</Button>
            </div>
          </Reveal>
          <Reveal delay={120} className="min-w-0"><ConsumptionFlow examples={CONSUMPTION_EXAMPLES} /></Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Any other primary product added in the admin ---------- */
function GenericShowcase({ p, i }) {
  const consult = useConsult();
  return (
    <Section tone={i % 2 ? 'soft' : 'white'}>
      <Reveal className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="rv-gborder overflow-hidden rounded-3xl bg-gradient-to-br from-rv-blue-soft to-white p-3">
          {p.thumbnail ? <Img src={p.thumbnail} alt={`${p.name} screenshot`} className="w-full rounded-xl" /> : p.visual ? <Mockup name={p.visual} /> : <div className="flex h-[280px] items-center justify-center text-rv-blue/60"><Icon name={p.icon} size={72} strokeWidth={1.1} /></div>}
        </div>
        <div>
          <Badge>{p.category}</Badge>
          <h2 className="mt-4 text-[28px] font-semibold tracking-[-0.025em] text-rv-ink md:text-[36px]">{p.name}</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
          <div className="mt-7"><FeatureList features={p.features || []} /></div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={p.href} hard={p.hard} arrow>{productLabel(p)}</Button>
            <Button variant="outline" onClick={() => consult.open({ productId: p.id, productName: p.name, source: 'home-showcase' })}>Book a demo</Button>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

function SolutionTile({ p, wide }) {
  return (
    <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className={cx('rv-lift group flex h-full rounded-2xl border border-rv-line bg-white p-6', wide ? 'flex-col gap-5 sm:flex-row sm:items-center' : 'flex-col')}>
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-rv-line bg-rv-soft text-rv-blue">
        {p.logo ? <img src={p.logo} alt="" className="h-6 w-6 object-contain" /> : <Icon name={p.icon} size={21} />}
      </span>
      <span className={cx('block flex-1', !wide && 'mt-5')}>
        <span className="block text-[12.5px] font-medium text-rv-muted">{p.category}</span>
        <span className="mt-1 block text-[18px] font-semibold leading-snug text-rv-ink">{p.name}</span>
        <span className="mt-2 block text-[14.5px] leading-relaxed text-rv-slate">{p.shortDescription}</span>
      </span>
      <span className={cx('mt-5 inline-flex items-center gap-1 text-sm font-medium text-rv-blue', wide && 'flex-none sm:mt-0')}>{p.external ? 'Visit' : 'Explore'} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
    </SmartLink>
  );
}

function FeaturedSolution({ p }) {
  const live = (p.features || []).filter((f) => f.status !== 'planned');
  return (
    <Reveal className="rv-gborder group grid overflow-hidden rounded-3xl bg-white lg:grid-cols-[1fr_1.15fr]">
      <div className="p-7 md:p-10">
        <Badge tone="gray">{p.category}</Badge>
        <h3 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[28px]">{p.name}</h3>
        <p className="mt-3 text-[16px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
        {live.length > 0 && <ul className="mt-6 grid gap-2.5 text-[15px] text-rv-ink sm:grid-cols-2">{live.map((f) => <CheckItem key={f.title}>{f.title}</CheckItem>)}</ul>}
        <div className="mt-8"><Button to={p.href} hard={p.hard} variant="dark" arrow>{productLabel(p)}</Button></div>
      </div>
      <div className="relative min-h-[260px] overflow-hidden bg-gradient-to-br from-rv-soft via-rv-blue-soft to-rv-violet-soft sm:min-h-[340px]">
        <div className="rv-grid-bg absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        {p.thumbnail ? <Img src={p.thumbnail} alt={`${p.name} screenshot`} className="absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] rounded-xl border border-rv-line object-cover object-top" />
          : p.visual ? <div className="absolute left-6 top-8 w-[640px] origin-top-left scale-[0.5] transition-transform duration-500 group-hover:-translate-y-1 sm:left-10 sm:top-10 sm:scale-[0.86]" aria-hidden="true"><Mockup name={p.visual} /></div>
            : <div className="flex h-full items-center justify-center text-rv-blue/60"><Icon name={p.icon} size={72} strokeWidth={1.1} /></div>}
      </div>
    </Reveal>
  );
}

function HomeCta() {
  return (
    <section className="bg-white px-0 py-20 md:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-[32px] bg-[#0B1030] px-6 py-16 text-center md:px-16 md:py-24">
          <Glow className="rv-glow-a -left-24 -top-24 h-[380px] w-[380px] bg-[#29ABE2]/35" />
          <Glow className="rv-glow-b -bottom-32 -right-20 h-[420px] w-[420px] bg-[#7B3FE4]/45" />
          <div className="rv-noise pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
          <div className="relative mx-auto max-w-[680px]">
            <img src="/assets/brand/reyven-mark-256.webp" alt="" width="72" height="40" loading="lazy" className="mx-auto w-[72px] drop-shadow-[0_8px_24px_rgba(123,63,228,.5)]" />
            <h2 className="mt-7 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-white md:text-[48px]">Let’s build better business operations together.</h2>
            <p className="mx-auto mt-5 max-w-[560px] text-[17px] leading-relaxed text-white/70 md:text-lg">Discover how Reyven Technologies can help your business work smarter through practical software solutions.</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/products" size="lg" variant="light" arrow>Explore Products</Button>
              <Button to="/contact" size="lg" variant="outline-dark">Contact Our Team</Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  const site = useSite();
  const { settings, products, services, latestPosts } = site;
  const company = settings.company || {};
  const name = company.name || 'Reyven Technologies';
  const base = settings.seo?.siteUrl || '';
  const trust = settings.trust || {};

  // Product hierarchy: billing (BillingOS), then consumption-based billing (OutletOS), then everything else.
  const primary = products.filter((p) => p.tier === 'primary');
  const billing = primary.find((p) => p.visual === 'billing');
  const consumption = primary.find((p) => p.visual === 'consumption');
  const otherPrimary = primary.filter((p) => p !== billing && p !== consumption);
  const aiProducts = [billing, consumption].filter(Boolean); // AI Plus ships in both
  const chooser = [billing && { p: billing, key: 'billing' }, consumption && { p: consumption, key: 'consumption' }].filter(Boolean);
  const secondary = products.filter((p) => p.tier !== 'primary');
  const featured = secondary.find((p) => p.visual === 'construction' || /construction/i.test(p.slug)) || secondary[0];
  const rest = secondary.filter((p) => p !== featured);
  const screens = products.filter((p) => p.thumbnail).slice(0, 3); // genuine screenshots only
  const hasProof = screens.length || trust.testimonials?.length || trust.caseStudies?.length || trust.clientNames?.length;

  return (
    <>
      <Seo page="home" path="/" fullTitle={settings.seo?.defaultTitle}
        jsonLd={[
          organizationLd(settings),
          { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name, publisher: { '@id': `${base}/#organization` }, inLanguage: 'en-IN' }
        ]} />

      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]" aria-hidden="true" />
        <Glow className="rv-glow-a -left-40 -top-32 h-[520px] w-[520px] bg-[#29ABE2]/20" />
        <Glow className="rv-glow-b -right-40 top-10 h-[560px] w-[560px] bg-[#7B3FE4]/[0.18]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-white" aria-hidden="true" />
        <Container className="relative pb-28 pt-14 md:pb-40 md:pt-24">
          <div className="mx-auto max-w-[900px] text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-rv-line bg-white/80 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] sm:px-3.5 sm:text-[12px] sm:tracking-[0.12em] text-rv-slate shadow-[0_1px_2px_rgba(18,24,51,.04)] backdrop-blur">
              <span className="rv-pulse-dot h-1.5 w-1.5 rounded-full bg-rv-blue" />Business software &amp; technology solutions
            </p>
            <h1 className="mt-7 text-[40px] font-semibold leading-[1.04] tracking-[-0.04em] text-rv-ink sm:text-[58px] md:text-[72px]">
              Billing &amp; POS software<br /><span className="rv-brand-text">that runs your business.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[660px] text-[18px] leading-relaxed text-rv-slate md:text-[20px]">
              {billing && consumption ? (
                <><strong className="font-semibold text-rv-ink">{billing.name}</strong> for shops, pharmacies and wholesalers. <strong className="font-semibold text-rv-ink">{consumption.name}</strong> for salons, restaurants and cafés. Bill fast, keep stock and dues right, and see what to do next — even without internet.</>
              ) : 'Practical software that helps businesses manage billing, stock and everyday operations.'}
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/products" size="lg" arrow className="shadow-[0_12px_32px_-12px_rgba(47,107,222,.7)]">Explore Our Products</Button>
              <Button to="/contact" size="lg" variant="outline">Talk to Our Team</Button>
            </div>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-rv-slate">
              {HERO_POINTS.map((h) => <li key={h.text} className="inline-flex items-center gap-1.5"><Icon name={h.icon} size={16} className="text-rv-blue" />{h.text}</li>)}
            </ul>
          </div>
          <div className="mt-16 md:mt-20"><HeroStage /></div>
          <p className="mt-14 text-center text-[12.5px] text-rv-muted md:mt-20">Interface illustrations with sample data.</p>
        </Container>
      </section>

      {/* 2. Which product fits */}
      {chooser.length > 0 && <ProductChooser items={chooser} />}

      {/* 3. Primary products */}
      {billing && <BillingFeature p={billing} />}
      {consumption && <ConsumptionFeature p={consumption} />}
      {otherPrimary.map((p, i) => <GenericShowcase key={p.id} p={p} i={i} />)}

      {/* 4. More solutions */}
      {featured && (
        <Section id="more-solutions" className="relative">
          <SectionHeading eyebrow="Other products" title="More solutions for specialized business needs." text="Purpose-built software for industries with workflows of their own." />
          <div className="mt-14"><FeaturedSolution p={featured} /></div>
          {rest.length > 0 && (
            <div className={cx('mt-6 grid gap-5', rest.length > 1 && 'sm:grid-cols-2', rest.length >= 3 && 'lg:grid-cols-3')}>
              {rest.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 80} className="flex [&>*]:w-full"><SolutionTile p={p} wide={rest.length === 1} /></Reveal>)}
            </div>
          )}
          <div className="mt-10 text-center"><Button to="/products" variant="outline" arrow>View all products</Button></div>
        </Section>
      )}

      {/* 5. AI Plus — intelligence inside the products */}
      <section id="innovation" className="relative scroll-mt-20 overflow-hidden bg-rv-night py-20 text-white md:py-28">
        <Glow className="rv-glow-b -left-32 top-1/3 h-[420px] w-[420px] bg-[#29ABE2]/20" />
        <Glow className="rv-glow-a right-0 -top-40 h-[480px] w-[480px] bg-[#7B3FE4]/25" />
        <Container className="relative">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#8FD3F2]">AI Plus{aiProducts.length ? ` · in ${aiProducts.map((p) => p.name).join(' and ')}` : ''}</p>
              <h2 className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[42px]">Business software that tells you <span className="rv-brand-text">what to do next.</span></h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/70">AI Plus reads the bills you already make and turns them into a short list of what needs doing today. The lists are worked out on your own computer, so they work without internet — and AI Plus online adds AI answers on top when you want them.</p>
              <div className="mt-8 hidden lg:block"><IntelligenceOrb /></div>
              <p className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-[14px] leading-relaxed text-white/65 lg:mt-4">
                <span className="font-semibold text-white">What leaves your business:</span> nothing, for the offline lists. AI Plus online is an optional subscription and sends only totals — never customer names or phone numbers. If it cannot be reached, billing carries on as normal.
              </p>
              {aiProducts.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {aiProducts.map((p, i) => <Button key={p.id} to={p.href} hard={p.hard} variant={i ? 'outline-dark' : 'light'} arrow>AI Plus in {p.name}</Button>)}
                </div>
              )}
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-2">
              {AI_PLUS.map((a, i) => (
                <Reveal as="li" key={a.title} delay={(i % 2) * 90}>
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-white/20 hover:bg-white/[0.07]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-[#29ABE2]/25 to-[#7B3FE4]/30 text-white ring-1 ring-white/10"><Icon name={a.icon} size={19} /></span>
                      <span className={cx('rounded-full px-2 py-0.5 text-[11px] font-medium ring-1', a.online ? 'bg-[#7B3FE4]/20 text-[#D6C5FB] ring-[#B79CF5]/30' : 'bg-emerald-400/10 text-emerald-200 ring-emerald-300/25')}>{a.online ? 'AI Plus online' : 'Works offline'}</span>
                    </div>
                    <h3 className="mt-4 text-[16px] font-semibold">{a.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/60">{a.text}</p>
                    {a.only && <p className="mt-2 text-[12.5px] text-white/45">In {a.only}</p>}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* 6. Who we are */}
      <section id="about-us" className="scroll-mt-20 bg-white py-20 md:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <Reveal>
              <Eyebrow>Who we are</Eyebrow>
              <h2 className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-rv-ink md:text-[44px]">We build technology around real business needs.</h2>
              <p className="mt-6 text-[17px] leading-relaxed text-rv-slate">{name} is a software company focused on business-oriented digital products and technology solutions. We aim to simplify complex business workflows through practical, reliable and scalable software.</p>
              <p className="mt-4 text-[17px] leading-relaxed text-rv-slate">We build our own products, support the businesses that use them, and develop websites, applications and custom software when a business needs something of its own.</p>
              <div className="mt-8">
                <Label>Our focus</Label>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {HOME_FOCUS.map((f, i) => (
                    <li key={f.title} className={cx('flex items-center gap-3 rounded-xl border border-rv-line bg-white px-4 py-3 text-[15px] font-medium text-rv-ink', i === HOME_FOCUS.length - 1 && 'sm:col-span-2')}>
                      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-gradient-to-br from-rv-blue-soft to-rv-violet-soft text-rv-blue"><Icon name={f.icon} size={18} /></span>{f.title}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={120} className="relative">
              <div className="relative h-full overflow-hidden rounded-[28px] bg-gradient-to-br from-[#EAF4FC] via-rv-blue-soft to-rv-violet-soft p-6 md:p-8">
                <div className="rv-grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden="true" />
                <div className="relative grid gap-4">
                  <div className="rounded-2xl bg-white p-6 shadow-[0_20px_40px_-28px_rgba(18,24,51,.35)]">
                    <p className="flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-rv-blue"><Icon name="Target" size={15} />Our mission</p>
                    <p className="mt-3 text-[18px] font-medium leading-snug text-rv-ink">{company.mission || DEFAULT_MISSION}</p>
                  </div>
                  <div className="rounded-2xl bg-white p-6 shadow-[0_20px_40px_-28px_rgba(18,24,51,.35)]">
                    <p className="flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-rv-violet"><Icon name="Eye" size={15} />Our vision</p>
                    <p className="mt-3 text-[18px] font-medium leading-snug text-rv-ink">{company.vision || DEFAULT_VISION}</p>
                  </div>
                  {products.length > 0 && (
                    <div className="rounded-2xl border border-white/80 bg-white/60 p-5 backdrop-blur">
                      <Label>What we build</Label>
                      <ul className="mt-3 grid gap-2">
                        {products.slice(0, 5).map((p) => (
                          <li key={p.id}>
                            <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-[14.5px] text-rv-ink hover:bg-white">
                              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-white text-rv-blue ring-1 ring-rv-line">{p.logo ? <img src={p.logo} alt="" className="h-4 w-4 object-contain" /> : <Icon name={p.icon} size={16} />}</span>
                              <span className="flex-1 font-medium">{p.name}</span>
                              <ArrowRight size={14} className="text-rv-muted transition-transform group-hover:translate-x-0.5 group-hover:text-rv-blue" />
                            </SmartLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Founder-led philosophy */}
          <Reveal className="mt-20 grid gap-10 rounded-[28px] border border-rv-line bg-rv-soft p-7 md:mt-24 md:p-12 lg:grid-cols-[0.95fr_1.2fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>Our philosophy</Eyebrow>
              <h3 className="mt-3 text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-rv-ink md:text-[34px]">Built with a simple belief: software should solve real problems.</h3>
              <p className="mt-5 text-[16.5px] leading-relaxed text-rv-slate">{name} is founder-led. Products are shaped by spending time with the people who run businesses and use the software every day, and by fixing what gets in their way.</p>
              {company.founderMessage && (
                <blockquote className="mt-7 border-l-2 border-rv-blue pl-5 text-[16.5px] leading-relaxed text-rv-ink">
                  <Quote size={18} className="mb-2 text-rv-blue/50" aria-hidden="true" />{company.founderMessage}
                </blockquote>
              )}
              {company.founderName && (
                <div className="mt-6 flex items-center gap-3">
                  {company.founderPhoto && <Img src={company.founderPhoto} alt={company.founderName} className="h-12 w-12 rounded-full object-cover ring-2 ring-white" />}
                  <span className="text-[14.5px]"><span className="block font-semibold text-rv-ink">{company.founderName}</span>{company.founderRole && <span className="text-rv-muted">{company.founderRole}, {name}</span>}</span>
                </div>
              )}
            </div>
            <ol className="grid gap-3">
              {PRINCIPLES.map((pr, i) => (
                <li key={pr.title} className="rv-lift flex gap-4 rounded-2xl border border-rv-line bg-white p-5">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-rv-ink text-white"><Icon name={pr.icon} size={18} /></span>
                  <span>
                    <span className="flex items-baseline gap-2 text-[16px] font-semibold text-rv-ink"><span className="text-[12px] font-medium tabular-nums text-rv-muted">0{i + 1}</span>{pr.title}</span>
                    <span className="mt-1 block text-[14.5px] leading-relaxed text-rv-slate">{pr.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </section>

      {/* 7. Problems we solve */}
      <section className="relative overflow-hidden bg-rv-soft py-20 md:py-28">
        <Glow className="-right-40 top-0 h-[380px] w-[380px] bg-[#7B3FE4]/10" />
        <Container className="relative">
          <SectionHeading eyebrow="What our software solves" title="Business problems deserve better technology." text="The everyday problems our products are built to take off your hands." />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROBLEM_SOLUTIONS.map((o, i) => (
              <Reveal key={o.problem} delay={(i % 3) * 90} className="flex [&>*]:w-full">
                <div className="rv-lift group flex h-full flex-col rounded-2xl border border-rv-line bg-white p-6 md:p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#29ABE2] via-rv-blue to-rv-violet text-white shadow-[0_10px_24px_-10px_rgba(47,107,222,.7)]"><Icon name={o.icon} size={20} /></span>
                  <h3 className="mt-5 text-[18px] font-semibold text-rv-ink">{o.problem}</h3>
                  <div className="mt-4 flex items-start gap-2.5 border-t border-dashed border-rv-line pt-4 text-[15px] leading-relaxed text-rv-slate">
                    <ArrowRight size={16} className="mt-[3px] flex-none text-rv-blue transition-transform group-hover:translate-x-0.5" aria-hidden="true" />{o.solution}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 text-center text-[15px] text-rv-slate">Not sure which product fits? <SmartLink href="/book-a-consultation" className="font-medium text-rv-blue hover:underline">Book a consultation</SmartLink> — we’ll tell you honestly.</p>
        </Container>
      </section>

      {/* 8. Our approach */}
      <Section id="approach">
        <SectionHeading eyebrow="Our approach" title="How we turn business problems into practical software." text="The same four steps behind every product we build — and every project we take on." />
        <ol className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <span className="rv-line-flow absolute left-[12%] right-[12%] top-7 hidden h-[2px] rounded-full opacity-60 lg:block" aria-hidden="true" />
          {STAGES.map((st, i) => (
            <Reveal as="li" key={st.title} delay={i * 110} className="relative text-center">
              <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rv-blue shadow-[0_12px_28px_-14px_rgba(47,107,222,.6)] ring-1 ring-rv-line"><Icon name={st.icon} size={22} /></span>
              <p className="mt-6 text-[12.5px] font-semibold tabular-nums tracking-[0.12em] text-rv-muted">STEP 0{i + 1}</p>
              <h3 className="mt-1.5 text-[20px] font-semibold text-rv-ink">{st.title}</h3>
              <p className="mx-auto mt-2 max-w-[260px] text-[15px] leading-relaxed text-rv-slate">{st.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* 9. Why Reyven */}
      <Section id="why">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123A8F] via-rv-blue to-[#6F2FD6] p-8 text-white sm:col-span-2 md:p-10 lg:col-span-1 lg:row-span-3">
            <Glow className="-bottom-24 -right-24 h-[320px] w-[320px] bg-[#29ABE2]/40" />
            <div className="relative flex h-full flex-col">
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/70">Why {name}?</p>
              <h2 className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[38px]">Practical technology. Purposeful innovation.</h2>
              <p className="mt-5 text-[16.5px] leading-relaxed text-white/80">{WHY[0].text}</p>
              <div className="mt-auto pt-10"><Button to="/about" variant="light" arrow>About us</Button></div>
            </div>
          </Reveal>
          {WHY.slice(1).map((w, i) => (
            <Reveal key={w.title} delay={(i % 2) * 80} className="flex [&>*]:w-full">
              <div className="rv-lift rv-gborder group h-full rounded-2xl bg-white p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rv-soft text-rv-blue ring-1 ring-rv-line transition-colors group-hover:bg-rv-blue group-hover:text-white"><Icon name={w.icon} size={19} /></span>
                <h3 className="mt-4 text-[17px] font-semibold text-rv-ink">{w.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-rv-slate">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Services */}
      {services.length > 0 && (
        <Section tone="soft">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow="Our services" title="When you need something built for you." text="Websites, applications and custom software from the team that builds our products." />
            <Button to="/services" variant="outline" arrow>All services</Button>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((s) => <ServiceCard key={s.id} service={s} />)}
          </div>
        </Section>
      )}

      {/* Customer proof — only shown when real screenshots, testimonials or names exist */}
      {hasProof ? (
        <Section>
          <SectionHeading eyebrow="Why businesses trust us" title="Real workflows, shown honestly." />
          {screens.length > 0 && (
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {screens.map((p) => (
                <figure key={p.id} className="overflow-hidden rounded-2xl border border-rv-line bg-white">
                  <div className="relative h-[220px] overflow-hidden bg-gradient-to-b from-rv-soft to-white"><Img src={p.thumbnail} alt={`${p.name} interface`} className="h-full w-full object-cover object-top" /></div>
                  <figcaption className="border-t border-rv-line px-5 py-4 text-sm font-medium text-rv-ink">{p.name}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {trust.testimonials?.length > 0 && (
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {trust.testimonials.map((t) => (
                <figure key={t.quote} className="flex flex-col rounded-2xl border border-rv-line bg-white p-7">
                  <Quote size={22} className="text-rv-blue/40" aria-hidden="true" />
                  <blockquote className="mt-3 flex-1 text-[16px] leading-relaxed text-rv-ink">{t.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 text-sm">
                    {t.photo && <Img src={t.photo} alt="" className="h-10 w-10 rounded-full object-cover" />}
                    <span><span className="block font-semibold text-rv-ink">{t.name}</span><span className="text-rv-muted">{[t.role, t.company].filter(Boolean).join(', ')}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {trust.caseStudies?.length > 0 && (
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {trust.caseStudies.map((c) => (
                <div key={c.title} className="rounded-2xl border border-rv-line bg-white p-6">
                  {c.industry && <Badge tone="gray">{c.industry}</Badge>}
                  <h3 className="mt-3 text-[17px] font-semibold text-rv-ink">{c.title}</h3>
                  {c.summary && <p className="mt-2 text-[15px] text-rv-slate">{c.summary}</p>}
                  {c.url && <SmartLink href={c.url} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">Read the case study <ArrowRight size={14} /></SmartLink>}
                </div>
              ))}
            </div>
          )}
          {trust.clientNames?.length > 0 && (
            <div className="mt-12 text-center">
              <Label>Businesses we have worked with</Label>
              <ul className="mt-4 flex flex-wrap justify-center gap-2">{trust.clientNames.map((n) => <li key={n} className="rounded-full border border-rv-line bg-rv-soft px-3 py-1 text-[13px] text-rv-slate">{n}</li>)}</ul>
            </div>
          )}
        </Section>
      ) : null}

      {/* FAQs */}
      <Section tone={hasProof ? 'soft' : 'white'}>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="FAQs" title="Questions business owners ask us." text="Straight answers before you talk to anyone." />
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/faqs" variant="outline" arrow>All questions</Button>
              <Button to="/contact" variant="ghost">Ask your own</Button>
            </div>
          </div>
          <div className="min-w-0"><FAQ items={HOME_FAQS} /></div>
        </div>
      </Section>

      {/* Latest insights */}
      {latestPosts.length > 0 && (
        <Section tone={hasProof ? 'white' : 'soft'}>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow="Latest insights" title="Practical guides for business owners." />
            <Button to="/insights" variant="outline" arrow>All articles</Button>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">{latestPosts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </Section>
      )}

      {/* 10. Final call to action */}
      <HomeCta />
    </>
  );
}
