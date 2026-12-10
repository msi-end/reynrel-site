import React from 'react';
import { ArrowRight, Quote } from 'lucide-react';
import Seo from '../../components/Seo';
import { useSite } from '../lib/data';
import { PROBLEMS, WHY, APPROACH } from '../data/content';
import { HeroComposition, Mockup } from '../components/Mockups';
import { CtaBand, PostCard, ProductCard, ProductMini, ProductVisual, ServiceCard } from '../components/blocks';
import { Badge, Button, CheckItem, Container, Icon, IconBox, Img, Reveal, Section, SectionHeading, SmartLink } from '../components/ui';

export function organizationLd(settings) {
  const base = settings.seo?.siteUrl || '';
  const c = settings.contact || {};
  return {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${base}/#organization`,
    name: settings.company?.name, legalName: settings.company?.legalName || undefined, url: `${base}/`, logo: `${base}/assets/brand/reyven-logo.png`,
    description: settings.company?.description || undefined, email: c.email || undefined, telephone: c.phone || undefined,
    address: c.address ? { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: c.city || undefined, addressRegion: c.region || undefined, postalCode: c.postalCode || undefined, addressCountry: c.country || 'IN' } : undefined,
    areaServed: (settings.seo?.serviceAreas || []).length ? settings.seo.serviceAreas : undefined,
    sameAs: [...Object.values(settings.social || {}).filter(Boolean), ...(settings.seo?.sameAs || [])]
  };
}

function PrimaryProduct({ p, i }) {
  const useCases = p.useCases || [];
  return (
    <Reveal delay={i * 80} className="flex">
      <article className="group flex w-full flex-col overflow-hidden rounded-3xl border border-rv-line bg-white shadow-[0_1px_2px_rgba(18,24,51,.04)]">
        <div className="relative h-[240px] overflow-hidden border-b border-rv-line bg-gradient-to-b from-rv-soft to-white md:h-[280px]">
          <ProductVisual product={p} />
        </div>
        <div className="flex flex-1 flex-col p-7 md:p-9">
          <Badge tone={i === 0 ? 'blue' : 'violet'} className="self-start">{p.category}</Badge>
          <h3 className="mt-4 text-[26px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[30px]">{p.name}</h3>
          <p className="mt-1 text-[16px] font-medium text-rv-slate">{p.tagline}</p>
          <p className="mt-4 text-[16px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
          {p.benefits?.length > 0 && (
            <ul className="mt-6 grid gap-3 text-[15px] text-rv-ink">
              {p.benefits.slice(0, 4).map((b) => <CheckItem key={b.title}><span className="font-medium">{b.title}</span>{b.description && <span className="text-rv-slate"> — {b.description}</span>}</CheckItem>)}
            </ul>
          )}
          {p.features?.some((f) => f.status === 'planned') && (
            <p className="mt-5 text-[13.5px] text-rv-muted"><Badge tone="amber" className="mr-1.5">In development</Badge>{p.features.filter((f) => f.status === 'planned').map((f) => f.title).join(' · ')}</p>
          )}
          {useCases.length > 0 && <p className="mt-4 text-sm text-rv-muted">Built for {useCases.map((u) => u.title).join(', ')}</p>}
          <div className="mt-auto flex flex-wrap gap-3 pt-8">
            <Button to={p.href} hard={p.hard} arrow>{p.external ? `Visit ${p.name}` : 'Explore'}</Button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function Home() {
  const site = useSite();
  const { settings, products, services, latestPosts } = site;
  const primary = products.filter((p) => p.tier === 'primary');
  const main = products.filter((p) => p.tier !== 'other');
  const other = products.filter((p) => p.tier === 'other');
  const trust = settings.trust || {};
  const screens = products.filter((p) => p.visual || p.thumbnail).slice(0, 3);
  const base = settings.seo?.siteUrl || '';

  return (
    <>
      <Seo page="home" path="/" fullTitle={settings.seo?.defaultTitle}
        jsonLd={[
          organizationLd(settings),
          { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name: settings.company?.name, publisher: { '@id': `${base}/#organization` }, inLanguage: 'en-IN' }
        ]} />

      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-rv-line bg-white">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--rv-blue)/.12),transparent)]" />
        <Container className="relative pb-24 pt-16 md:pb-32 md:pt-24">
          <div className="mx-auto max-w-[860px] text-center">
            <SmartLink href="/products" className="inline-flex items-center gap-2 rounded-full border border-rv-line bg-white px-3 py-1 text-[13px] font-medium text-rv-slate shadow-[0_1px_2px_rgba(18,24,51,.04)] hover:text-rv-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-rv-blue" />Billing · Consumption · Documents<ArrowRight size={14} />
            </SmartLink>
            <h1 className="mt-6 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-rv-ink sm:text-[56px] md:text-[68px]">
              Smarter software.<br className="hidden sm:block" /> <span className="text-rv-muted">Better business operations.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[640px] text-[18px] leading-relaxed text-rv-slate md:text-[20px]">
              Powerful business software designed to simplify billing, manage operations and help growing businesses work smarter.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/products" size="lg" arrow>Explore Our Products</Button>
              <Button to="/contact" size="lg" variant="outline">Talk to Our Team</Button>
            </div>
          </div>
          <div className="mx-auto mt-16 max-w-[980px] md:mt-20"><HeroComposition /></div>
        </Container>
      </section>

      {/* 2. Primary business solutions */}
      {primary.length > 0 && (
        <Section id="billing">
          <SectionHeading eyebrow="Our core products" title="Billing software for how your business actually sells." text="Whether you sell products over a counter, invoice other businesses or use up materials as you deliver a service." />
          <div className={`mt-14 grid gap-6 ${primary.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {primary.map((p, i) => <PrimaryProduct key={p.id} p={p} i={i} />)}
          </div>
        </Section>
      )}

      {/* 3. Our products */}
      {main.length > 0 && (
        <Section id="products" tone="soft">
          <SectionHeading eyebrow="Our products" title="Software for the core of your business." text="Use one product or combine them as you grow." />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {main.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 60} className="flex"><ProductCard product={p} className="w-full" featuresLimit={4} /></Reveal>)}
          </div>
          {other.length > 0 && (
            <div className="mt-14">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-muted">Other products</h3>
              <div className="mt-5 grid gap-4 md:grid-cols-2">{other.map((p) => <ProductMini key={p.id} product={p} />)}</div>
            </div>
          )}
        </Section>
      )}

      {/* 4. Problems we solve */}
      <Section>
        <SectionHeading eyebrow="Business problems we solve" title="Less manual work. More control." text="What changes when daily operations move out of notebooks, spreadsheets and memory." />
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-rv-line bg-rv-line sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((o) => (
            <Reveal key={o.title} className="bg-white p-7">
              <IconBox name={o.icon} />
              <h3 className="mt-5 text-[17px] font-semibold text-rv-ink">{o.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{o.text}</p>
            </Reveal>
          ))}
          <div className="flex flex-col justify-center bg-rv-soft p-7">
            <p className="text-[17px] font-semibold text-rv-ink">Not sure where to start?</p>
            <p className="mt-2 text-[15px] text-rv-slate">Tell us how you work today. We’ll suggest the right product — or tell you if you don’t need one.</p>
            <SmartLink href="/book-a-consultation" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">Book a consultation <ArrowRight size={14} /></SmartLink>
          </div>
        </div>
      </Section>

      {/* 5. Why Reyven */}
      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <SectionHeading align="left" dark eyebrow={`Why ${settings.company?.name || 'Reyven Technologies'}?`} title="Software that fits the business, and people who stay with you." text="We build fewer things and make them work properly for the businesses that use them." />
          <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {WHY.map((w) => (
              <Reveal key={w.title}>
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-[#8FB2F5] ring-1 ring-white/10"><Icon name={w.icon} size={20} /></span>
                <h3 className="mt-4 text-[16px] font-semibold text-white">{w.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/65">{w.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* 6. Services */}
      {services.length > 0 && (
        <Section>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow="Our services" title="When you need something built for you." text="Websites, applications and custom software from the team that builds our products." />
            <Button to="/services" variant="outline" arrow>All services</Button>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((s) => <ServiceCard key={s.id} service={s} />)}
          </div>
        </Section>
      )}

      {/* 7. Trust and credibility */}
      <Section tone="soft">
        <SectionHeading eyebrow="Inside the products" title="Real workflows, shown honestly." text="Interfaces from our products, and the way we build them." />
        {screens.length > 0 && (
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {screens.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-2xl border border-rv-line bg-white">
                <div className="relative h-[220px] overflow-hidden bg-gradient-to-b from-rv-soft to-white">{p.thumbnail ? <Img src={p.thumbnail} alt={`${p.name} interface`} className="h-full w-full object-cover object-top" /> : <div className="absolute left-5 top-5 w-[640px] origin-top-left scale-[0.55]" aria-hidden="true"><Mockup name={p.visual} /></div>}</div>
                <figcaption className="border-t border-rv-line px-5 py-4 text-sm"><span className="font-medium text-rv-ink">{p.name}</span>{!p.thumbnail && <span className="text-rv-muted"> · illustration with sample data</span>}</figcaption>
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

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-rv-line bg-white p-7 md:p-8">
            <h3 className="text-[17px] font-semibold text-rv-ink">How we build our products</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {APPROACH.map((a) => <div key={a.title} className="border-l-2 border-rv-blue pl-4"><div className="font-medium text-rv-ink">{a.title}</div><p className="mt-1 text-[14px] leading-relaxed text-rv-slate">{a.text}</p></div>)}
            </div>
          </div>
          <div className="rounded-2xl border border-rv-line bg-white p-7 md:p-8">
            <h3 className="text-[17px] font-semibold text-rv-ink">{settings.company?.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{settings.company?.description}</p>
            {settings.contact?.city && <p className="mt-3 text-[14.5px] text-rv-slate">Based in {settings.contact.city}{settings.contact.region ? `, ${settings.contact.region}` : ''}.</p>}
            {trust.clientNames?.length > 0 && (
              <>
                <p className="mt-5 text-[13px] font-semibold uppercase tracking-[0.1em] text-rv-muted">Businesses we have worked with</p>
                <ul className="mt-3 flex flex-wrap gap-2">{trust.clientNames.map((n) => <li key={n} className="rounded-full border border-rv-line bg-rv-soft px-3 py-1 text-[13px] text-rv-slate">{n}</li>)}</ul>
              </>
            )}
            <SmartLink href="/about" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">About us <ArrowRight size={14} /></SmartLink>
          </div>
        </div>
      </Section>

      {/* 8. Latest insights */}
      {latestPosts.length > 0 && (
        <Section>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading align="left" eyebrow="Latest insights" title="Practical guides for business owners." />
            <Button to="/insights" variant="outline" arrow>All articles</Button>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">{latestPosts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </Section>
      )}

      {/* 9. Final CTA */}
      <CtaBand />
    </>
  );
}
