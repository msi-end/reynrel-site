import React from 'react';
import { useLocation } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Seo from '../../components/Seo';
import { HttpStatus, useSite, whatsappLink } from '../lib/data';
import { FAQS, APPROACH } from '../data/content';
import LeadForm from '../components/LeadForm';
import { CtaBand, PageHero, ProductMini, ServiceCard } from '../components/blocks';
import { Breadcrumbs, Button, CheckItem, Container, FAQ, IconBox, Reveal, Section, SectionHeading, breadcrumbLd, faqLd } from '../components/ui';
import { organizationLd } from '../lib/schema';

const PRINCIPLES = [
  { icon: 'Target', title: 'Practical first', text: 'We build for the counter, the warehouse and the site office — not for slide decks.' },
  { icon: 'Layers', title: 'Simple by default', text: 'Modules stay off until you need them, so the software never gets in the way.' },
  { icon: 'ShieldCheck', title: 'Reliable', text: 'Correct numbers, safe data and software that keeps working on a busy day.' },
  { icon: 'Handshake', title: 'Long-term relationships', text: 'We set up, train and keep improving the products with the businesses that use them.' }
];

const crumbsFor = (label, href) => [{ label: 'Home', href: '/' }, { label, href }];

export function About() {
  const { settings, products, services } = useSite();
  const s = settings;
  const name = s.company?.name || 'Reyven Technologies';
  const base = s.seo?.siteUrl || '';
  const crumbs = crumbsFor('About Us', '/about');
  const areas = s.seo?.serviceAreas || [];
  return (
    <>
      <Seo page="about" title="About Us" path="/about" description={`${name} is a product-first software company based in ${s.contact?.city || 'Guwahati'}, ${s.contact?.region || 'Assam'}, building practical business software for growing businesses.`}
        jsonLd={[{ '@context': 'https://schema.org', '@type': 'AboutPage', url: `${base}/about`, mainEntity: organizationLd(s) }, breadcrumbLd(base, crumbs)]} />
      <section className="border-b border-rv-line">
        <Container className="pb-20 pt-10 lg:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[52px]">{s.pages?.about?.h1 || 'We build software that growing businesses actually use.'}</h1>
            <div className="space-y-5 text-lg leading-relaxed text-rv-slate">
              <p>{name} is a product-first software company{s.contact?.city ? ` based in ${s.contact.city}, ${s.contact.region || ''}` : ''}. We build practical business software that helps small and growing businesses manage billing, consumption, documents and projects.</p>
              <p>Alongside our products we build websites, applications and custom software. That work keeps us close to how businesses really run — and shapes what we put into our products.</p>
            </div>
          </div>
        </Container>
      </section>
      {products.length > 0 && (
        <Section tone="soft">
          <SectionHeading eyebrow="What we build" title="Products for the core of a business." />
          <div className="mt-12 grid gap-4 md:grid-cols-2">{products.map((p) => <ProductMini key={p.id} product={p} />)}</div>
        </Section>
      )}
      <Section>
        <SectionHeading eyebrow="How we work" title="The principles behind our products." />
        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((x) => (
            <Reveal key={x.title}><IconBox name={x.icon} /><h3 className="mt-5 font-semibold text-rv-ink">{x.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{x.text}</p></Reveal>
          ))}
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {APPROACH.map((a) => <div key={a.title} className="rounded-2xl border border-rv-line p-6"><h3 className="font-semibold text-rv-ink">{a.title}</h3><p className="mt-2 text-[15px] text-rv-slate">{a.text}</p></div>)}
        </div>
      </Section>
      {services.length > 0 && (
        <Section tone="soft">
          <SectionHeading eyebrow="Services" title="We also build for you." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0, 6).map((x) => <ServiceCard key={x.id} service={x} />)}</div>
        </Section>
      )}
      <Section>
        <div className="grid gap-10 rounded-3xl border border-rv-line p-8 md:grid-cols-2 md:p-12">
          <div>
            <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-rv-ink">Where we work</h2>
            <p className="mt-3 text-[16px] text-rv-slate">{s.contact?.address}</p>
            {areas.length > 0 && <p className="mt-4 text-[16px] text-rv-slate">We work with businesses in {areas.join(', ')}. Demos and onboarding can be done in person where we are based, or remotely.</p>}
          </div>
          <div className="grid content-start gap-3 text-[15px]">
            {s.contact?.email && <a href={`mailto:${s.contact.email}`} className="flex items-center gap-3 text-rv-ink hover:text-rv-blue"><Mail size={18} className="text-rv-muted" />{s.contact.email}</a>}
            {s.contact?.phone && <a href={`tel:${s.contact.phone.replace(/\s+/g, '')}`} className="flex items-center gap-3 text-rv-ink hover:text-rv-blue"><Phone size={18} className="text-rv-muted" />{s.contact.phone}</a>}
            {s.contact?.businessHours && <p className="flex items-center gap-3 text-rv-slate"><Clock size={18} className="text-rv-muted" />{s.contact.businessHours}</p>}
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Contact() {
  const { settings: s } = useSite();
  const base = s.seo?.siteUrl || '';
  const crumbs = crumbsFor('Contact', '/contact');
  const wa = whatsappLink(s);
  const c = s.contact || {};
  return (
    <>
      <Seo page="contact" title="Contact Us" path="/contact" description={`Contact ${s.company?.name || 'Reyven Technologies'} about billing software, consumption management, DocGen, websites, apps or custom software.`}
        jsonLd={[{ '@context': 'https://schema.org', '@type': 'ContactPage', url: `${base}/contact`, mainEntity: organizationLd(s) }, breadcrumbLd(base, crumbs)]} />
      <section className="border-b border-rv-line">
        <Container className="pb-20 pt-10 lg:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[52px]">{s.pages?.contact?.h1 || 'Talk to our team.'}</h1>
              <p className="mt-5 text-lg leading-relaxed text-rv-slate">Questions about a product, a project or pricing — we usually reply within one working day.</p>
              <div className="mt-10 grid gap-5 text-[15.5px]">
                {c.address && <p className="flex gap-3 text-rv-slate"><MapPin size={20} className="mt-0.5 flex-none text-rv-muted" />{c.address}</p>}
                {c.email && <a href={`mailto:${c.email}`} className="flex gap-3 text-rv-ink hover:text-rv-blue"><Mail size={20} className="flex-none text-rv-muted" />{c.email}</a>}
                {c.phone && <a href={`tel:${c.phone.replace(/\s+/g, '')}`} className="flex gap-3 text-rv-ink hover:text-rv-blue"><Phone size={20} className="flex-none text-rv-muted" />{c.phone}</a>}
                {c.businessHours && <p className="flex gap-3 text-rv-slate"><Clock size={20} className="flex-none text-rv-muted" />{c.businessHours}</p>}
              </div>
              {wa && <Button href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-8"><MessageCircle size={18} />Chat on WhatsApp</Button>}
              {c.mapUrl && <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block text-sm text-rv-blue underline">Open in Google Maps</a>}
            </div>
            <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(18,24,51,.3)] md:p-8">
              <h2 className="mb-6 text-xl font-semibold text-rv-ink">Send us a message</h2>
              <LeadForm source="contact-page" type="general" fields={{ company: 'optional', email: 'required', interest: 'optional', message: 'required', country: 'optional' }} submitLabel="Send message" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export function BookConsultation() {
  const { settings: s, products } = useSite();
  const { search } = useLocation();
  const q = new URLSearchParams(search);
  const want = q.get('interest') || q.get('product') || '';
  const interest = want ? (want.includes(':') ? want : products.some((p) => p.slug === want) ? `p:${want}` : `s:${want}`) : '';
  const crumbs = crumbsFor('Book a Consultation', '/book-a-consultation');
  return (
    <>
      <Seo page="consultation" title="Book a Consultation or Demo" path="/book-a-consultation" description="Book a free consultation or product demo with Reyven Technologies. We’ll understand your business and show the software that fits."
        jsonLd={breadcrumbLd(s.seo?.siteUrl || '', crumbs)} />
      <section>
        <Container className="pb-20 pt-10 lg:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[48px]">{s.pages?.consultation?.h1 || 'Book a free consultation.'}</h1>
              <p className="mt-5 text-lg leading-relaxed text-rv-slate">A conversation about your business — and, if it helps, a demo of the software that fits.</p>
              <ul className="mt-8 grid gap-3 text-[15.5px] text-rv-ink">
                <CheckItem>We call you to understand how you work today</CheckItem>
                <CheckItem>We recommend a product, a service — or nothing, if you don’t need it</CheckItem>
                <CheckItem>A demo with examples from your kind of business</CheckItem>
                <CheckItem>A clear quote, with no obligation</CheckItem>
              </ul>
            </div>
            <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(18,24,51,.3)] md:p-8">
              <LeadForm source="book-a-consultation" type="consultation" interest={interest} fields={{ company: 'optional', email: 'optional', interest: 'optional', message: 'optional' }}
                messageLabel="Anything we should know?" messagePlaceholder="Your type of business, number of users or branches, the software you use today" submitLabel="Book a consultation" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

const PARTNER_TYPES = [
  { icon: 'Calculator', title: 'Accountants and tax consultants', text: 'You advise businesses on GST and books and see which ones need better billing.' },
  { icon: 'Cpu', title: 'IT resellers and system integrators', text: 'You supply computers, printers and networks to shops and offices.' },
  { icon: 'Briefcase', title: 'Business consultants', text: 'You help businesses improve operations and processes.' },
  { icon: 'Code2', title: 'Agencies and developers', text: 'You build websites or apps and want products or development capacity for your clients.' }
];
const MODELS = [
  { title: 'Referral partner', text: 'Introduce businesses that could use our software. We handle the demo, setup and support.' },
  { title: 'Implementation partner', text: 'Help customers in your area with installation, data entry and first-level support.' },
  { title: 'Technology partner', text: 'Integrate your product or service with ours, or collaborate on custom projects.' }
];

export function Partners() {
  const { settings: s } = useSite();
  const crumbs = crumbsFor('Partner Program', '/partners');
  if (s.partner?.enabled === false) return <SiteNotFound />;
  return (
    <>
      <Seo page="partners" title="Partner Program" path="/partners" description={`Work with ${s.company?.name || 'Reyven Technologies'} as a referral, implementation or technology partner.`}
        jsonLd={breadcrumbLd(s.seo?.siteUrl || '', crumbs)} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Partner Program" title={s.pages?.partners?.h1 || 'Grow with us as a partner.'} text={s.partner?.intro}>
        {s.partner?.portalUrl && <Button href={s.partner.portalUrl} variant="outline" className="mt-8">Partner sign in</Button>}
      </PageHero>
      <Section tone="soft">
        <SectionHeading eyebrow="Who can partner" title="People who already work with businesses." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNER_TYPES.map((x) => <div key={x.title} className="rounded-2xl border border-rv-line bg-white p-6"><IconBox name={x.icon} /><h3 className="mt-5 font-semibold text-rv-ink">{x.title}</h3><p className="mt-2 text-[15px] text-rv-slate">{x.text}</p></div>)}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="Partnership models" title="Ways we can work together." text="The terms of each partnership — including any referral fees — are agreed in writing before we start. We don’t promise earnings or business volumes." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {MODELS.map((m, i) => <div key={m.title} className="rounded-2xl border border-rv-line p-7"><span className="text-[13px] font-semibold text-rv-blue">0{i + 1}</span><h3 className="mt-3 text-[17px] font-semibold text-rv-ink">{m.title}</h3><p className="mt-2 text-[15px] text-rv-slate">{m.text}</p></div>)}
        </div>
      </Section>
      <Section tone="soft" id="apply">
        <div className="mx-auto grid max-w-[1000px] gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Partner inquiry" title="Tell us about yourself." text="We’ll get in touch to understand your work and discuss whether a partnership makes sense for both of us." />
            <ul className="mt-8 grid gap-3 text-[15px] text-rv-ink">
              <CheckItem>Product training for you and your team</CheckItem>
              <CheckItem>Demo support for your customers</CheckItem>
              <CheckItem>A direct contact in our team</CheckItem>
            </ul>
          </div>
          <div className="rounded-2xl border border-rv-line bg-white p-6 md:p-8">
            <LeadForm source="partner-program" type="partner" fields={{ company: 'required', email: 'required', country: 'optional', message: 'required' }}
              messageLabel="About you and your customers" messagePlaceholder="What you do, the businesses you work with and your city or region" submitLabel="Send partner inquiry"
              successText="Thank you. Our partnerships team will contact you within a few working days." />
          </div>
        </div>
      </Section>
    </>
  );
}

export function FaqsPage() {
  const { settings: s } = useSite();
  const crumbs = crumbsFor('FAQs', '/faqs');
  return (
    <>
      <Seo page="faqs" title="Frequently Asked Questions" path="/faqs" description="Answers to common questions about Reyven Technologies’ billing, consumption management and document software, services, onboarding and pricing."
        jsonLd={[faqLd(FAQS), breadcrumbLd(s.seo?.siteUrl || '', crumbs)]} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="FAQs" title={s.pages?.faqs?.h1 || 'Frequently asked questions'} text="Product-specific questions are answered on each product page." />
      <Section><FAQ items={FAQS} /></Section>
      <CtaBand title="Still have a question?" text="Ask us directly — we’re happy to help." primary="Contact us" secondary={{ label: 'Explore products', to: '/products' }} />
    </>
  );
}

export function SiteNotFound() {
  return (
    <>
      <HttpStatus code={404} />
      <Seo title="Page not found" path="/404" noindex />
      <Container className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="text-sm font-semibold text-rv-blue">404</p>
        <h1 className="mt-3 text-[34px] font-semibold tracking-[-0.03em] text-rv-ink md:text-[44px]">We couldn’t find that page.</h1>
        <p className="mt-4 max-w-md text-lg text-rv-slate">It may have moved. Try one of these instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/">Home</Button><Button to="/products" variant="outline">Products</Button><Button to="/contact" variant="outline">Contact</Button>
        </div>
      </Container>
    </>
  );
}
