// Sections of a CMS product page. Each section type is configured per product in
// Admin → Products → Page sections (order, on/off, titles and content).
import React from 'react';
import { Play } from 'lucide-react';
import { Mockup } from '../components/Mockups';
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

function Industries({ s, product }) {
  if (!product.industries?.length) return null;
  return <Section tone="soft"><Heading s={s} eyebrow="Who it is for" fallback="Built for" /><CardsGrid items={product.industries} /></Section>;
}

function Problems({ s }) {
  if (!s.items?.length) return null;
  return (
    <Section>
      <Heading s={s} eyebrow="Problems it solves" fallback="Problems it solves" />
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-rv-line bg-rv-line sm:grid-cols-2 lg:grid-cols-3">
        {s.items.map((it, i) => (
          <Reveal key={it.title} className="bg-white p-7">
            <span className="text-[13px] font-semibold text-rv-blue">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-3 text-[17px] font-semibold text-rv-ink">{it.title}</h3>
            {it.description && <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{it.description}</p>}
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

function Steps({ s, eyebrow, fallback, tone }) {
  if (!s.steps?.length) return null;
  return (
    <Section tone={tone}>
      <Heading s={s} eyebrow={eyebrow} fallback={fallback} />
      <ol className={cx('mt-14 grid gap-6 sm:grid-cols-2', s.steps.length >= 5 ? 'lg:grid-cols-5' : s.steps.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
        {s.steps.map((st, i) => (
          <Reveal as="li" key={st.title} className="relative rounded-2xl border border-rv-line bg-white p-6">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rv-blue text-sm font-semibold text-white">{i + 1}</span>
            <h3 className="mt-4 text-[16px] font-semibold text-rv-ink">{st.title}</h3>
            {st.description && <p className="mt-1.5 text-[14.5px] leading-relaxed text-rv-slate">{st.description}</p>}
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
  return <Section><Heading s={s} eyebrow="Industry use cases" fallback="How different businesses use it" /><CardsGrid items={product.useCases} cols="lg:grid-cols-2" /></Section>;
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
  hero: Hero, intro: Intro, industries: Industries, problems: Problems, capabilities: Capabilities, features: Features,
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

