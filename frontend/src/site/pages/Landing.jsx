import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../../components/Seo';
import { Redirect, useResource, useSettings } from '../lib/data';
import LeadForm from '../components/LeadForm';
import Logo from '../components/Logo';
import { WhatsAppFloat } from '../components/SiteShell';
import { CheckItem, Container, PageLoading } from '../components/ui';

// Focused landing pages for ad campaigns: /lp/<service-slug>. No site navigation, one form,
// noindex (they duplicate the service pages). Content comes from Admin → Services.
// Old campaign URLs are mapped to the service that replaced them.
const ALIASES = {
  'product-development': 'custom-software-development',
  'software-development': 'custom-software-development',
  'web-development': 'website-development'
};

export default function Landing() {
  const { slug } = useParams();
  const settings = useSettings();
  const serviceSlug = ALIASES[slug] || slug;
  const { data: s, loading } = useResource(`/services/${serviceSlug}`);
  if (loading) return <PageLoading />;
  if (!s) return <Redirect to="/services" status={302} />;
  const phone = settings.contact?.phone;
  return (
    <div className="rv-site min-h-screen bg-white font-sans text-rv-ink">
      <Seo title={s.seo?.title || s.name} description={s.seo?.description || s.summary} path={`/lp/${slug}`} noindex canonical={`/services/${s.slug}`} />
      <header className="border-b border-rv-line">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-sm font-medium text-rv-slate hover:text-rv-ink">{phone}</a>}
        </Container>
      </header>
      <main>
        <section className="relative overflow-hidden">
          <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]" />
          <Container className="relative grid gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-start">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-blue">{settings.company?.name}</p>
              <h1 className="mt-3 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] md:text-[50px]">{s.name}</h1>
              <p className="mt-5 text-lg leading-relaxed text-rv-slate">{s.summary}</p>
              {s.features?.length > 0 && (
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {s.features.slice(0, 8).map((f, i) => <CheckItem key={i}>{f.title || f}</CheckItem>)}
                </ul>
              )}
              <p className="mt-10 text-sm text-rv-muted">
                Based in {settings.contact?.city || 'Guwahati'}, {settings.contact?.region || 'Assam'}. We work with businesses across India.{' '}
                <Link to={`/services/${s.slug}`} className="font-medium text-rv-blue hover:underline">Read more about this service</Link>
              </p>
            </div>
            <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-24px_rgba(18,24,51,.25)] md:p-8">
              <h2 className="text-xl font-semibold">Tell us what you need</h2>
              <p className="mt-1 text-sm text-rv-slate">We’ll call you back to understand your requirement. No obligation.</p>
              <LeadForm className="mt-6" dense source={`landing:${slug}`} type="service" interest={`s:${s.slug}`}
                submitLabel="Request a Callback" messageLabel="About your project" messagePlaceholder="What should the software do? Any deadline?" />
            </div>
          </Container>
        </section>
      </main>
      <footer className="border-t border-rv-line py-8 text-center text-sm text-rv-muted">
        © {new Date().getFullYear()} {settings.company?.name} · <Link to="/privacy-policy" className="hover:text-rv-ink">Privacy</Link> · <Link to="/terms-of-service" className="hover:text-rv-ink">Terms</Link>
      </footer>
      <WhatsAppFloat />
    </div>
  );
}
