import React from 'react';
import { ArrowRight, Quote } from 'lucide-react';
import Seo from '../../components/Seo';
import { useSite } from '../lib/data';
import { PROBLEMS, WHY, APPROACH, HERO_POINTS, STEPS, HOME_FAQS } from '../data/content';
import { HeroComposition, Mockup } from '../components/Mockups';
import { useConsult } from '../components/ConsultModal';
import { CtaBand, PostCard, ServiceCard } from '../components/blocks';
import { Badge, Button, CheckItem, Container, FAQ, Icon, IconBox, Img, Reveal, Section, SectionHeading, SmartLink, cx } from '../components/ui';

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

// Built-in illustrations for the homepage showcase: a main screen and a smaller one layered on
// top, chosen so the hero's billing dashboard is not repeated. Uploaded screenshots replace them.
const SHOWCASE = { billing: ['stock', 'gst'], consumption: ['consumption', 'customer'], docgen: ['docgen', 'documents'], construction: ['construction', 'project-expenses'] };

function ShowcaseVisual({ p }) {
  if (p.thumbnail) {
    return <Img src={p.thumbnail} alt={`${p.name} screenshot`} className="h-full w-full rounded-xl border border-rv-line object-cover object-top shadow-[0_24px_48px_-24px_rgba(18,24,51,.3)]" />;
  }
  if (!p.visual) return <div className="flex h-full items-center justify-center text-rv-blue/60"><Icon name={p.icon} size={72} strokeWidth={1.1} /></div>;
  const [main, extra] = SHOWCASE[p.visual] || [p.visual];
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute left-5 top-6 w-[640px] origin-top-left scale-[0.5] sm:left-8 sm:top-8 sm:scale-[0.72] lg:scale-[0.78]"><Mockup name={main} /></div>
      {extra && <div className="absolute bottom-6 right-6 hidden w-[520px] origin-bottom-right scale-[0.56] sm:block lg:scale-[0.6]"><Mockup name={extra} className="shadow-[0_32px_64px_-24px_rgba(18,24,51,.35)]" /></div>}
    </div>
  );
}

function ProductShowcase({ p, i }) {
  const consult = useConsult();
  const planned = (p.features || []).filter((f) => f.status === 'planned');
  const industries = p.industries?.length ? p.industries : (p.useCases || []).map((u) => ({ title: u.title }));
  return (
    <Reveal className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cx('relative h-[230px] overflow-hidden rounded-3xl border border-rv-line bg-gradient-to-br sm:h-[420px] lg:h-[460px]', i % 2 ? 'from-rv-violet-soft to-white lg:order-2' : 'from-rv-blue-soft to-white')}>
        <div className="rv-grid-bg pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <ShowcaseVisual p={p} />
      </div>
      <div>
        <Badge tone={i % 2 ? 'violet' : 'blue'}>{p.category}</Badge>
        <h3 className="mt-4 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-rv-ink md:text-[34px]">{p.name}</h3>
        {p.tagline && <p className="mt-2 text-[17px] font-medium text-rv-slate">{p.tagline}</p>}
        <p className="mt-4 text-[16px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
        {p.benefits?.length > 0 && (
          <ul className="mt-7 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {p.benefits.slice(0, 4).map((b) => (
              <CheckItem key={b.title}>
                <span className="block text-[15px] font-semibold text-rv-ink">{b.title}</span>
                {b.description && <span className="mt-0.5 block text-[14px] leading-relaxed text-rv-slate">{b.description}</span>}
              </CheckItem>
            ))}
          </ul>
        )}
        {planned.length > 0 && (
          <p className="mt-5 text-[13.5px] text-rv-muted"><Badge tone="amber" className="mr-1.5">In development</Badge>{planned.map((f) => f.title).join(' · ')}</p>
        )}
        {industries.length > 0 && (
          <div className="mt-6">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.1em] text-rv-muted">Built for</p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {industries.slice(0, 4).map((u) => (
                <li key={u.title} className="inline-flex items-center gap-1.5 rounded-full border border-rv-line bg-white px-3 py-1 text-[13px] text-rv-slate">
                  {u.icon && <Icon name={u.icon} size={14} className="text-rv-blue" />}{u.title}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to={p.href} hard={p.hard} arrow>{p.external ? `Visit ${p.name}` : `Explore ${p.name.replace(/ Software$/, '')}`}</Button>
          <Button variant="outline" onClick={() => consult.open({ productId: p.id, productName: p.name, source: 'home-showcase' })}>Book a demo</Button>
        </div>
      </div>
    </Reveal>
  );
}

const COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

function SuiteTile({ p }) {
  return (
    <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className="group flex h-full flex-col rounded-2xl border border-rv-line bg-white p-6 transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(18,24,51,.3)]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-rv-line bg-rv-soft text-rv-blue">
          {p.logo ? <img src={p.logo} alt="" className="h-6 w-6 object-contain" /> : <Icon name={p.icon} size={21} />}
        </span>
        {p.tier === 'other' && <Badge tone="gray">Other product</Badge>}
      </div>
      <p className="mt-5 text-[12.5px] font-medium text-rv-muted">{p.category}</p>
      <h3 className="mt-1 text-[18px] font-semibold leading-snug text-rv-ink">{p.name}</h3>
      <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">{p.external ? 'Visit' : 'Explore'} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
    </SmartLink>
  );
}

/** "Which software fits my business?" — every target industry from the published products. */
function industryLinks(products) {
  const seen = new Set();
  const out = [];
  for (const p of products) {
    for (const u of p.industries || []) {
      const k = u.title.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ ...u, product: p });
    }
  }
  return out.slice(0, 15);
}

export default function Home() {
  const site = useSite();
  const { settings, products, services, latestPosts } = site;
  const primary = products.filter((p) => p.tier === 'primary');
  const suite = [...products.filter((p) => p.tier !== 'other'), ...products.filter((p) => p.tier === 'other')];
  const industries = industryLinks(products);
  const trust = settings.trust || {};
  const screens = products.filter((p) => p.thumbnail).slice(0, 3); // genuine screenshots only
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
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-rv-slate">
              {HERO_POINTS.map((h) => <li key={h.text} className="inline-flex items-center gap-1.5"><Icon name={h.icon} size={16} className="text-rv-blue" />{h.text}</li>)}
            </ul>
          </div>
          <div className="mx-auto mt-16 max-w-[980px] md:mt-20"><HeroComposition /></div>
        </Container>
      </section>

      {/* 2. Primary business solutions */}
      {primary.length > 0 && (
        <Section id="billing">
          <SectionHeading eyebrow="Our core products" title="Billing software for how your business actually sells." text="Whether you sell products over a counter, invoice other businesses or use up materials as you deliver a service." />
          <div className="mt-16 grid gap-20 md:mt-20 md:gap-28">
            {primary.map((p, i) => <ProductShowcase key={p.id} p={p} i={i} />)}
          </div>
        </Section>
      )}

      {/* 3. Our products */}
      {suite.length > 0 && (
        <Section id="products" tone="soft">
          <SectionHeading eyebrow="Our products" title="Software for the core of your business." text="Use one product or combine them as you grow." />
          <div className={cx('mt-14 grid gap-5 sm:grid-cols-2', COLS[Math.min(suite.length, 4)])}>
            {suite.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 60} className="flex [&>*]:w-full"><SuiteTile p={p} /></Reveal>)}
          </div>
          {industries.length > 0 && (
            <div className="mt-16 rounded-3xl border border-rv-line bg-white p-6 md:p-10">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-rv-ink">Which software fits your business?</h3>
                  <p className="mt-2 text-[15px] text-rv-slate">Pick the closest match. Not listed? <SmartLink href="/book-a-consultation" className="font-medium text-rv-blue hover:underline">Ask us</SmartLink> — we’ll tell you honestly if one of our products fits.</p>
                </div>
              </div>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {industries.map((u, i) => (
                  <li key={u.title} className={i >= 8 ? 'max-sm:hidden' : undefined}>
                    <SmartLink href={u.product.href} hard={u.product.hard} newTab={u.product.newTab} className="group flex items-center gap-3 rounded-xl border border-rv-line px-4 py-3 transition-colors hover:border-rv-blue/40 hover:bg-rv-blue-soft">
                      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-rv-soft text-rv-blue"><Icon name={u.icon || u.product.icon} size={18} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium text-rv-ink">{u.title}</span>
                        <span className="block truncate text-[13px] text-rv-muted">{u.product.name}</span>
                      </span>
                      <ArrowRight size={15} className="flex-none text-rv-muted transition-transform group-hover:translate-x-0.5 group-hover:text-rv-blue" />
                    </SmartLink>
                  </li>
                ))}
              </ul>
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
          <SectionHeading align="left" dark className="lg:sticky lg:top-28 lg:self-start" eyebrow={`Why ${settings.company?.name || 'Reyven Technologies'}?`} title="Software that fits the business, and people who stay with you." text="We build fewer things and make them work properly for the businesses that use them." />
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
        <div className="mt-20 border-t border-white/10 pt-14">
          <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-white md:text-[26px]">How getting started works</h3>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="relative">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rv-blue text-[15px] font-semibold text-white">{i + 1}</span>
                {i < STEPS.length - 1 && <span className="absolute left-12 right-0 top-[18px] hidden h-px bg-white/15 lg:block" aria-hidden="true" />}
                <h4 className="mt-5 text-[16px] font-semibold text-white">{st.title}</h4>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/65">{st.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10"><Button to="/book-a-consultation" variant="light" arrow>Book a consultation</Button></div>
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
        <SectionHeading eyebrow="Why businesses trust us" title="Real workflows, shown honestly." text={screens.length ? 'Screens from our products, and the way we build them.' : 'How we build our products, and who we are.'} />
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

      {/* Questions business owners ask before buying */}
      <Section>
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

      {/* 8. Latest insights */}
      {latestPosts.length > 0 && (
        <Section tone="soft">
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
