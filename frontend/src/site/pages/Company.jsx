import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, MapPin, Phone, MessageCircle, CalendarCheck, MonitorPlay, ListChecks } from 'lucide-react';
import Seo from '../../components/Seo';
import { BRAND, whatsappLink } from '../brand';
import { PRODUCTS, productPath } from '../data/products';
import useSiteSettings from '../useSiteSettings';
import LeadForm, { INTEREST_OPTIONS } from '../components/LeadForm';
import { CtaBand } from '../components/Layout';
import { Button, Container, Icon, IconBox, Reveal, Section, SectionHeading } from '../components/ui';
import { Breadcrumbs } from './ProductPage';

const PRINCIPLES = [
  { icon: 'Target', title: 'Practical first', text: 'We build for the counter, the warehouse and the site office — not for slide decks.' },
  { icon: 'Layers', title: 'Simple by default', text: 'Modules stay off until you need them, so software never gets in the way.' },
  { icon: 'ShieldCheck', title: 'Reliable', text: 'Correct numbers, safe data and software that keeps working on a busy day.' },
  { icon: 'Handshake', title: 'Long-term partners', text: 'We set up, train and keep improving the products with the businesses that use them.' }
];

export function About() {
  return (
    <>
      <Seo title="About Us" path="/about"
        description="Reyven Technologies is a product-first software company from Guwahati, Assam, building practical business software for small and growing businesses." />
      <section className="border-b border-rv-line">
        <Container className="pb-20 pt-10 lg:pt-14">
          <Breadcrumbs items={[['Home', '/'], ['About Us', null]]} />
          <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[52px]">We build software that growing businesses actually use.</h1>
            <div className="space-y-5 text-lg leading-relaxed text-rv-slate">
              <p>{BRAND.name} is a product-first software company based in Guwahati, Assam. We build practical business software that helps small and growing businesses manage billing, inventory, consumption, documents and projects.</p>
              <p>We started by building custom software for businesses and saw the same problems again and again — notebooks, disconnected spreadsheets and software too complicated for daily use. Our products are our answer to those problems.</p>
              <p className="text-base text-rv-muted">{BRAND.name} was previously known as Reynrel Infotech.</p>
            </div>
          </div>
        </Container>
      </section>
      <Section tone="soft">
        <SectionHeading eyebrow="What we build" title="Four products, one approach." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <Link key={p.slug} to={productPath(p)} className="rounded-2xl border border-rv-line bg-white p-6 hover:border-[#cfd3e1]">
              <IconBox name={p.icon} />
              <h3 className="mt-5 font-semibold text-rv-ink">{p.name}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-rv-slate">{p.summary}</p>
            </Link>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="How we work" title="The principles behind our products." />
        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((x) => (
            <Reveal key={x.title}>
              <IconBox name={x.icon} />
              <h3 className="mt-5 font-semibold text-rv-ink">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{x.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function Contact() {
  const s = useSiteSettings();
  return (
    <>
      <Seo title="Contact Us" path="/contact" description="Contact Reyven Technologies for product questions, demos, support or custom software development. Call, WhatsApp or send us a message." />
      <section>
        <Container className="pb-20 pt-10 lg:pt-14">
          <Breadcrumbs items={[['Home', '/'], ['Contact', null]]} />
          <div className="mt-8 grid gap-14 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[50px]">Talk to our team.</h1>
              <p className="mt-5 max-w-[480px] text-lg leading-relaxed text-rv-slate">Questions about a product, a demo, support or a custom project — we reply within one working day.</p>
              <ul className="mt-10 space-y-6">
                <li className="flex gap-4"><IconBoxRaw><Phone size={18} /></IconBoxRaw><div><div className="text-sm text-rv-muted">Phone</div><a className="font-medium text-rv-ink hover:text-rv-blue" href={`tel:${String(s.phone).replace(/\s+/g, '')}`}>{s.phone}</a></div></li>
                <li className="flex gap-4"><IconBoxRaw><MessageCircle size={18} /></IconBoxRaw><div><div className="text-sm text-rv-muted">WhatsApp</div><a className="font-medium text-rv-ink hover:text-rv-blue" href={whatsappLink()} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></div></li>
                <li className="flex gap-4"><IconBoxRaw><Mail size={18} /></IconBoxRaw><div><div className="text-sm text-rv-muted">Email</div><a className="font-medium text-rv-ink hover:text-rv-blue" href={`mailto:${s.email}`}>{s.email}</a></div></li>
                <li className="flex gap-4"><IconBoxRaw><MapPin size={18} /></IconBoxRaw><div><div className="text-sm text-rv-muted">Office</div><p className="max-w-[340px] font-medium text-rv-ink">{s.address}</p></div></li>
              </ul>
            </div>
            <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-28px_rgba(18,24,51,.25)] md:p-8">
              <h2 className="text-xl font-semibold text-rv-ink">Send us a message</h2>
              <LeadForm className="mt-6" source="contact-page" variant="contact" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

const IconBoxRaw = ({ children }) => <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-rv-line text-rv-blue">{children}</span>;

export function BookDemo() {
  const { search } = useLocation();
  const interest = useMemo(() => {
    const q = new URLSearchParams(search).get('product') || '';
    return INTEREST_OPTIONS.some(([k]) => k === q) ? q : '';
  }, [search]);
  return (
    <>
      <Seo title="Book a Demo" path="/book-a-demo" description="Book a free demo of Reyven Technologies software — billing, consumption management, DocGen or construction management — with examples from your business." />
      <section className="bg-rv-soft">
        <Container className="grid gap-14 pb-20 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-14">
          <div>
            <Breadcrumbs items={[['Home', '/'], ['Book a Demo', null]]} />
            <h1 className="mt-8 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[50px]">See the software with your kind of work.</h1>
            <p className="mt-5 max-w-[500px] text-lg leading-relaxed text-rv-slate">A short, focused demo on a call or video meeting. No preparation needed on your side.</p>
            <ul className="mt-10 space-y-6">
              {[[CalendarCheck, 'We call to understand your business', 'Within one working day, at a time that suits you.'], [MonitorPlay, 'A live walkthrough', 'The product set up with examples close to how you work.'], [ListChecks, 'A clear recommendation', 'Which product and modules fit — and what setup involves.']].map(([I, t, d]) => (
                <li key={t} className="flex gap-4"><IconBoxRaw><I size={18} /></IconBoxRaw><div><div className="font-semibold text-rv-ink">{t}</div><div className="text-[15px] text-rv-slate">{d}</div></div></li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-28px_rgba(18,24,51,.25)] md:p-8">
            <h2 className="text-xl font-semibold text-rv-ink">Request your demo</h2>
            <LeadForm className="mt-6" source="book-a-demo" variant="demo" defaultInterest={interest} key={interest} />
          </div>
        </Container>
      </section>
    </>
  );
}

export function SiteNotFound() {
  return (
    <>
      <Seo title="Page not found" path="/404" noindex description="The page you are looking for does not exist." />
      <Container className="py-28 text-center">
        <p className="text-sm font-semibold text-rv-blue">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-rv-ink">This page could not be found.</h1>
        <p className="mx-auto mt-4 max-w-md text-rv-slate">The link may be old or mistyped. Here are some places to start.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/">Home</Button>
          <Button to="/products" variant="outline">Products</Button>
          <Button to="/contact" variant="outline">Contact</Button>
        </div>
        <div className="mx-auto mt-14 grid max-w-[760px] gap-3 text-left sm:grid-cols-2">
          {PRODUCTS.map((p) => (
            <Link key={p.slug} to={productPath(p)} className="flex items-center gap-3 rounded-xl border border-rv-line p-4 hover:bg-rv-soft">
              <Icon name={p.icon} className="text-rv-blue" /><span className="font-medium text-rv-ink">{p.name}</span>
            </Link>
          ))}
        </div>
      </Container>
    </>
  );
}
