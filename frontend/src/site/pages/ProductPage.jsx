import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Seo from '../../components/Seo';
import { BRAND } from '../brand';
import { PRODUCTS, productBySlug, productPath } from '../data/products';
import { SOLUTIONS, solutionPath } from '../data/solutions';
import { Mockup } from '../components/Mockups';
import { CtaBand } from '../components/Layout';
import { useDemo } from '../components/DemoModal';
import { Badge, Button, CheckItem, Container, FAQ, Icon, IconBox, PlannedBadge, Reveal, Section, SectionHeading, cx } from '../components/ui';
import NotFound from './NotFound';

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-rv-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map(([label, to], i) => (
          <li key={label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {to ? <Link to={to} className="hover:text-rv-ink">{label}</Link> : <span className="text-rv-slate" aria-current="page">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${BRAND.siteUrl}${to || ''}` }))
});

export default function ProductPage({ slug: fixedSlug }) {
  const params = useParams();
  const p = productBySlug(fixedSlug || params.slug);
  const demo = useDemo();
  if (!p) return <NotFound />;
  const path = productPath(p);
  const crumbs = [['Home', '/'], ['Products', '/products'], [p.name, path]];
  const solutions = SOLUTIONS.filter((s) => s.product === p.slug);
  const others = PRODUCTS.filter((x) => x.slug !== p.slug);
  const cta = p.ctaLabel || 'Book a Demo';

  return (
    <>
      <Seo title={p.seo.title} description={p.seo.description} path={path}
        jsonLd={[
          { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: `${BRAND.short} ${p.name}`, applicationCategory: 'BusinessApplication', description: p.seo.description, url: `${BRAND.siteUrl}${path}`, publisher: { '@type': 'Organization', name: BRAND.name, url: BRAND.siteUrl } },
          breadcrumbLd(crumbs.map(([n, t]) => [n, t])),
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
        ]} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-rv-line">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <Container className="relative grid items-center gap-14 pb-20 pt-10 md:pb-24 lg:grid-cols-[1fr_1.15fr] lg:pt-14">
          <div>
            <Breadcrumbs items={crumbs.map(([n, t], i) => [n, i < crumbs.length - 1 ? t : null])} />
            <div className="mt-8 flex items-center gap-2 text-sm font-medium text-rv-blue"><Icon name={p.icon} size={18} />{p.hero.eyebrow}</div>
            <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[48px]">{p.hero.title}</h1>
            <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-rv-slate">{p.hero.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => demo.open(p.slug)}>{cta}</Button>
              <Button size="lg" variant="outline" to="/contact">Talk to Our Team</Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px] text-rv-slate">
              {p.hero.points.map((x) => <CheckItem key={x}>{x}</CheckItem>)}
            </ul>
          </div>
          <div className="relative">
            <Mockup name={p.mockup} />
          </div>
        </Container>
      </section>

      {/* Who it's for */}
      <Section>
        <SectionHeading eyebrow="Who it’s for" title={`Built for ${p.audiences.map((a) => a.title.toLowerCase()).slice(0, 2).join(' and ')} — and more.`} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {p.audiences.map((a) => (
            <Reveal key={a.title} className="rounded-2xl border border-rv-line p-6">
              <IconBox name={a.icon} />
              <h3 className="mt-5 font-semibold text-rv-ink">{a.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{a.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Features */}
      <Section tone="soft" id="features">
        <SectionHeading eyebrow="Key features" title={`What you can do with ${p.name}`} />
        <div className="mt-16 space-y-20 md:space-y-28">
          {p.featureGroups.map((f, i) => (
            <Reveal key={f.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className={cx(i % 2 === 1 && 'lg:order-2')}>
                <h3 className="text-[26px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[30px]">{f.title}</h3>
                <p className="mt-4 text-[16.5px] leading-relaxed text-rv-slate">{f.text}</p>
                <ul className="mt-6 grid gap-3 text-[15.5px] text-rv-ink">{f.points.map((x) => <CheckItem key={x}>{x}</CheckItem>)}</ul>
              </div>
              <div className={cx(i % 2 === 1 && 'lg:order-1')}>
                <Mockup name={f.mockup} />
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Roadmap (planned capabilities, clearly labelled) */}
      {p.roadmap && (
        <Section id="roadmap">
          <div className="rounded-3xl border border-amber-200 bg-amber-50/40 p-7 md:p-12">
            <div className="max-w-[720px]">
              <PlannedBadge />
              <h2 className="mt-4 text-[28px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[34px]">{p.roadmap.title}</h2>
              <p className="mt-3 text-[16.5px] leading-relaxed text-rv-slate">{p.roadmap.text}</p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {p.roadmap.items.map((r) => (
                <div key={r.title} className="rounded-2xl border border-amber-200/70 bg-white p-6">
                  <h3 className="font-semibold text-rv-ink">{r.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-rv-slate">{r.text}</p>
                </div>
              ))}
            </div>
            <Button className="mt-8" variant="outline" onClick={() => demo.open(p.slug)}>Tell us your consumption workflow</Button>
          </div>
        </Section>
      )}

      {/* Workflow */}
      <Section tone={p.roadmap ? 'soft' : 'white'}>
        <SectionHeading eyebrow="Workflow" title={p.workflowTitle} />
        <ol className="mt-14 grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(190px, 1fr))` }}>
          {p.workflow.map((w, i) => (
            <Reveal as="li" key={w.title} delay={i * 60} className="relative rounded-2xl border border-rv-line bg-white p-6">
              <span className="text-[13px] font-semibold text-rv-blue">Step {i + 1}</span>
              <h3 className="mt-2 font-semibold text-rv-ink">{w.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-rv-slate">{w.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* Benefits */}
      <Section tone="dark">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading dark align="left" eyebrow="Benefits" title="What changes for your business" />
            {p.extras.length > 0 && (
              <ul className="mt-8 grid gap-3 text-[15px] text-white/80">{p.extras.map((x) => <CheckItem dark key={x}>{x}</CheckItem>)}</ul>
            )}
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
            {p.benefits.map((b) => (
              <div key={b.title} className="bg-rv-night p-7">
                <h3 className="font-semibold text-white">{b.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/60">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Industry pages for this product */}
      {solutions.length > 0 && (
        <Section>
          <SectionHeading eyebrow="By industry" title={`${p.name} for your industry`} />
          <div className="mx-auto mt-10 grid max-w-[880px] gap-4 sm:grid-cols-2">
            {solutions.map((s) => (
              <Link key={s.slug} to={solutionPath(s)} className="group flex items-center gap-4 rounded-2xl border border-rv-line p-5 hover:border-[#cfd3e1] hover:bg-rv-soft">
                <IconBox name={s.icon} />
                <span className="font-medium text-rv-ink">{s.title}</span>
                <ChevronRight size={18} className="ml-auto text-rv-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* FAQ */}
      <Section tone="soft">
        <SectionHeading eyebrow="FAQ" title={`${p.name} questions`} />
        <div className="mt-12"><FAQ items={p.faqs} /></div>
      </Section>

      {/* Other products */}
      <Section>
        <SectionHeading eyebrow="More from Reyven" title="Other products" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <Link key={o.slug} to={productPath(o)} className="group rounded-2xl border border-rv-line p-6 hover:border-[#cfd3e1] hover:bg-rv-soft">
              <Icon name={o.icon} className="text-rv-blue" />
              <h3 className="mt-4 font-semibold text-rv-ink">{o.name}</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-rv-slate">{o.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">Learn more <ChevronRight size={15} /></span>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand title={`See ${p.name} in action.`} text="Book a demo and we’ll walk you through it with examples from your kind of business." interest={p.slug} primary={cta} />
    </>
  );
}

export function ProductsIndex() {
  const demo = useDemo();
  return (
    <>
      <Seo title="Products — Billing, Consumption, DocGen & Construction Software" path="/products"
        description="Reyven Technologies products: Billing Software, Consumption Management, DocGen and Construction Management — practical software for growing businesses." />
      <section className="border-b border-rv-line">
        <Container className="pb-16 pt-14 text-center md:pb-20 md:pt-20">
          <Breadcrumbs items={[['Home', '/'], ['Products', null]]} />
          <h1 className="mx-auto mt-6 max-w-[760px] text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[54px]">Software for every part of running your business.</h1>
          <p className="mx-auto mt-5 max-w-[620px] text-lg leading-relaxed text-rv-slate">Each product focuses on one core job and does it well. Start with the one you need most — we help you set it up.</p>
          <div className="mt-8 flex justify-center"><Button size="lg" onClick={() => demo.open('not-sure')}>Help me choose</Button></div>
        </Container>
      </section>
      <Section>
        <div className="space-y-6">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.slug} className="grid items-center gap-10 overflow-hidden rounded-3xl border border-rv-line bg-white p-6 md:p-10 lg:grid-cols-[1fr_1.1fr]">
              <div className={cx(i % 2 === 1 && 'lg:order-2')}>
                <div className="flex items-center gap-2 text-sm font-medium text-rv-blue"><Icon name={p.icon} size={18} />{p.category}</div>
                <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[34px]">{p.name}</h2>
                <p className="mt-3 text-[16.5px] leading-relaxed text-rv-slate">{p.summary}</p>
                <ul className="mt-6 grid gap-2.5 text-[15px] text-rv-ink sm:grid-cols-2">
                  {p.cardFeatures.map((f) => {
                    const [label, st] = Array.isArray(f) ? f : [f, 'available'];
                    return <CheckItem key={label} muted={st === 'planned'}><span className={st === 'planned' ? 'text-rv-muted' : undefined}>{label}</span>{st === 'planned' && <Badge tone="amber" className="ml-1.5 !px-1.5 !py-0 text-[10.5px]">Planned</Badge>}</CheckItem>;
                  })}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button to={productPath(p)} arrow>Explore {p.name}</Button>
                  <Button variant="outline" onClick={() => demo.open(p.slug)}>{p.ctaLabel || 'Book a Demo'}</Button>
                </div>
              </div>
              <div className={cx(i % 2 === 1 && 'lg:order-1')}><Mockup name={p.mockup} /></div>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-rv-line bg-rv-soft p-7 text-center md:flex-row md:text-left">
          <div><h2 className="text-lg font-semibold text-rv-ink">Need something none of these cover?</h2><p className="mt-1 text-[15px] text-rv-slate">We build custom business software too.</p></div>
          <Button to="/custom-development" variant="outline" arrow>Custom Development</Button>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
