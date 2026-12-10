import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '../../components/Seo';
import { BRAND } from '../brand';
import { PRODUCTS } from '../data/products';
import { CLIENT_LOGOS, HOME_FAQS, TESTIMONIALS } from '../data/content';
import { HeroComposition } from '../components/Mockups';
import ProductCard from '../components/ProductCard';
import { CtaBand } from '../components/Layout';
import { useDemo } from '../components/DemoModal';
import { Button, Container, FAQ, Icon, IconBox, Reveal, Section, SectionHeading, CheckItem } from '../components/ui';

const OUTCOMES = [
  { icon: 'LayoutDashboard', title: 'Run daily operations from one place', text: 'Sales, purchases, customers, projects and documents in one organized system instead of notebooks and spreadsheets.' },
  { icon: 'Boxes', title: 'Understand stock and movement', text: 'Know what is in stock, where it is and what is running low before it costs you a sale.' },
  { icon: 'Gauge', title: 'Keep an eye on consumption', text: 'See what services and orders really cost, with material consumption and wastage tracking on the way.' },
  { icon: 'Clock', title: 'Spend less time on admin', text: 'Tax, totals, numbering, due dates and reminders are handled by the software, not by hand.' },
  { icon: 'FolderOpen', title: 'Keep documents organized', text: 'Invoices, orders, quotations and receipts that look professional and are easy to find again.' },
  { icon: 'Eye', title: 'See the business clearly', text: 'Dashboards and reports that show what is selling, what is owed and where money is going.' }
];

const WHY = [
  { icon: 'Briefcase', title: 'Practical, business-focused software', text: 'Built around how shops, distributors, service businesses and contractors actually work.' },
  { icon: 'Layers', title: 'Modular functionality', text: 'Start with what you need. Switch on inventory, warehouses, purchases or documents when you are ready.' },
  { icon: 'Settings2', title: 'Flexible configuration', text: 'Documents, numbering, taxes, roles and permissions set up to match your business.' },
  { icon: 'Handshake', title: 'Guided onboarding', text: 'We help with setup, data, printers and training so your team can start with confidence.' },
  { icon: 'LifeBuoy', title: 'Customer-focused support', text: 'Talk to people who know the product — by phone, WhatsApp or email.' },
  { icon: 'RefreshCw', title: 'Continuous improvement', text: 'Our products are actively developed, with improvements shaped by the businesses that use them.' }
];

const STEPS = [
  { title: 'Understand your requirements', text: 'We learn how your business runs today and what you want to improve.' },
  { title: 'Choose the right software', text: 'We recommend the product and modules that fit — nothing you do not need.' },
  { title: 'Configure and set up', text: 'We set up your system, documents and data, and train your team.' },
  { title: 'Start managing your business', text: 'Run daily operations with support from our team when you need it.' }
];

const CUSTOM = ['Web application development', 'Business management systems', 'Workflow automation', 'Database-driven applications', 'Custom business solutions'];

export default function Home() {
  const demo = useDemo();
  return (
    <>
      <Seo fullTitle={`${BRAND.name} — ${BRAND.tagline}`} path="/"
        description="Reyven Technologies builds practical business software for growing businesses: billing and inventory, consumption management, document generation and construction project management. Book a demo."
        jsonLd={[
          { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND.name, url: BRAND.siteUrl, logo: `${BRAND.siteUrl}${BRAND.logoFull}`, slogan: BRAND.tagline, address: { '@type': 'PostalAddress', addressLocality: 'Guwahati', addressRegion: 'Assam', addressCountry: 'IN' } },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HOME_FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
        ]} />

      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-rv-line bg-white">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,107,222,.12),transparent)]" />
        <Container className="relative pb-24 pt-16 md:pb-32 md:pt-24">
          <div className="mx-auto max-w-[820px] text-center">
            <Link to="/products" className="inline-flex items-center gap-2 rounded-full border border-rv-line bg-white px-3 py-1 text-[13px] font-medium text-rv-slate shadow-[0_1px_2px_rgba(18,24,51,.04)] hover:text-rv-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-rv-blue" />{BRAND.tagline}<ArrowRight size={14} />
            </Link>
            <h1 className="mt-6 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-rv-ink sm:text-[56px] md:text-[68px]">
              Run your business smarter.<br className="hidden sm:block" /> <span className="text-rv-muted">Not harder.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[620px] text-[18px] leading-relaxed text-rv-slate md:text-[20px]">
              Business software designed to simplify billing, control inventory, track consumption and automate everyday operations.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/products" size="lg" arrow>Explore Our Products</Button>
              <Button to="/contact" size="lg" variant="outline">Talk to Our Team</Button>
            </div>
          </div>
          <div className="mx-auto mt-16 max-w-[980px] md:mt-20">
            <HeroComposition />
          </div>
        </Container>
      </section>

      {/* 2. Introduction */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <SectionHeading align="left" eyebrow="Who we are" title="Technology that works around your business." />
          </Reveal>
          <Reveal delay={80}>
            <p className="text-lg leading-relaxed text-rv-slate">
              {BRAND.name} develops practical software for small and growing businesses. Our products help teams organize daily operations, reduce manual work and see what is happening in their business — without the complexity of enterprise systems.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-rv-slate">
              Each product is built around a real workflow: billing a customer, receiving stock, serving a client, generating a document or running a project. We set it up with you, and keep improving it with the businesses that use it.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[['Organize', 'operations in one system'], ['Reduce', 'manual, repetitive work'], ['See', 'your business clearly']].map(([a, b]) => (
                <div key={a} className="border-l-2 border-rv-blue pl-4"><div className="font-semibold text-rv-ink">{a}</div><div className="text-[14.5px] text-rv-slate">{b}</div></div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 3. Products */}
      <Section id="products" tone="soft">
        <SectionHeading eyebrow="Our products" title="Software for the way your business runs." text="Four products, each focused on a core part of running a business. Use one, or combine them as you grow." />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {PRODUCTS.map((p, i) => <Reveal key={p.slug} delay={(i % 2) * 80} className="flex"><ProductCard product={p} className="w-full" /></Reveal>)}
        </div>
      </Section>

      {/* 4. Problems we solve */}
      <Section>
        <SectionHeading eyebrow="Business outcomes" title="More than just software. Better business control." text="What changes when daily operations move out of notebooks, spreadsheets and memory." />
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-rv-line bg-rv-line sm:grid-cols-2 lg:grid-cols-3">
          {OUTCOMES.map((o) => (
            <Reveal key={o.title} className="bg-white p-7 md:p-8">
              <IconBox name={o.icon} />
              <h3 className="mt-5 text-[17px] font-semibold text-rv-ink">{o.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{o.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 5. Why Reyven */}
      <Section tone="dark">
        <SectionHeading dark eyebrow={`Why ${BRAND.short}`} title="Built around real business workflows." text="Software that fits how you already work, set up by people who take the time to understand it." />
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((w) => (
            <Reveal key={w.title}>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[.04] text-[#8FB2F5]"><Icon name={w.icon} /></span>
              <h3 className="mt-5 text-[17px] font-semibold text-white">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/60">{w.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 6. How it works */}
      <Section>
        <SectionHeading eyebrow="How it works" title="From first conversation to everyday use." />
        <ol className="relative mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
          <div className="absolute left-0 right-0 top-5 hidden h-px bg-rv-line md:block" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 70} className="relative">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-rv-line bg-white text-sm font-semibold text-rv-blue shadow-[0_1px_2px_rgba(18,24,51,.06)]">{i + 1}</span>
              <h3 className="mt-5 text-[17px] font-semibold text-rv-ink">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* 7. Custom development (secondary) */}
      <Section tone="soft">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading align="left" eyebrow="Custom development" title="Have a unique business requirement?" text="We also build custom web applications and business management systems tailored to specific operational requirements." />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/custom-development" arrow>Discuss Your Project</Button>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <ul className="grid gap-3 rounded-2xl border border-rv-line bg-white p-6 text-[15.5px] text-rv-ink md:p-8">
              {CUSTOM.map((c) => <CheckItem key={c}>{c}</CheckItem>)}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* 8. Customer trust */}
      <Section>
        <SectionHeading eyebrow="Customers" title="Built with businesses like yours." text="Organisations we have built software and websites for." />
        <div className="mx-auto mt-12 grid max-w-[980px] grid-cols-2 items-center gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-7">
          {CLIENT_LOGOS.map((c) => (
            <div key={c.name} className="flex h-14 items-center justify-center">
              <img src={c.src} alt={c.name} loading="lazy" className="max-h-12 max-w-[120px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" />
            </div>
          ))}
        </div>
        {TESTIMONIALS.length > 0 ? (
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-2xl border border-rv-line p-7">
                <blockquote className="text-[15.5px] leading-relaxed text-rv-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-sm"><span className="font-semibold text-rv-ink">{t.name}</span><span className="block text-rv-muted">{t.role}, {t.company}</span></figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="mx-auto mt-16 flex max-w-[820px] flex-col items-start justify-between gap-6 rounded-2xl border border-rv-line bg-rv-soft p-7 md:flex-row md:items-center md:p-8">
            <div>
              <h3 className="text-lg font-semibold text-rv-ink">See it working for a business like yours</h3>
              <p className="mt-1.5 text-[15px] text-rv-slate">We are publishing customer stories with our customers’ permission. Until then, the best proof is a live demo with your own examples.</p>
            </div>
            <Button className="flex-none" onClick={() => demo.open('')}>Book a Demo</Button>
          </div>
        )}
      </Section>

      {/* 9. FAQ */}
      <Section tone="soft">
        <SectionHeading eyebrow="FAQ" title="Questions, answered." />
        <div className="mt-12"><FAQ items={HOME_FAQS} /></div>
      </Section>

      {/* 10. Final CTA */}
      <CtaBand />
    </>
  );
}
