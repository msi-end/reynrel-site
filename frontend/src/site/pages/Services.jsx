import React from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/Seo';
import { useResource, useSite } from '../lib/data';
import { useConsult } from '../components/ConsultModal';
import LeadForm from '../components/LeadForm';
import { CtaBand, PageHero, ServiceCard } from '../components/blocks';
import { Breadcrumbs, Button, CheckItem, FAQ, Icon, PageLoading, Section, SectionHeading, breadcrumbLd, faqLd } from '../components/ui';
import { SiteNotFound } from './Company';

const PROCESS = [
  { title: 'Understand', text: 'We learn how your business works and what the software must do.' },
  { title: 'Scope', text: 'A written scope with screens, features and a delivery plan.' },
  { title: 'Build in stages', text: 'Working versions you review along the way.' },
  { title: 'Launch and support', text: 'Deployment, training and support after go-live.' }
];

export function ServicesIndex() {
  const { services, settings } = useSite();
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }];
  return (
    <>
      <Seo page="services" title="Software Development Services" path="/services"
        description="Website development, web applications, Android apps, custom software, business automation and support from Reyven Technologies."
        jsonLd={breadcrumbLd(base, crumbs)} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Services" title={settings.pages?.services?.h1 || 'Websites, apps and software built around your business.'}
        text="The team that builds our products also builds for you — from a business website to a complete custom system." />
      <Section tone="soft">
        <h2 className="sr-only">All services</h2>
        {services.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{services.map((s) => <ServiceCard key={s.id} service={s} />)}</div>
        ) : <p className="text-center text-rv-slate">Our services list is being updated. Please contact us about your requirement.</p>}
      </Section>
      <Section>
        <SectionHeading eyebrow="How we work" title="A clear process from first call to launch." />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((p, i) => (
            <li key={p.title} className="rounded-2xl border border-rv-line bg-white p-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rv-blue text-sm font-semibold text-white">{i + 1}</span>
              <h3 className="mt-4 font-semibold text-rv-ink">{p.title}</h3>
              <p className="mt-1.5 text-[14.5px] text-rv-slate">{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand title="Have a project in mind?" text="Tell us what you need. We’ll reply with questions, an approach and next steps." primary="Discuss your project" consult={{ type: 'service', source: 'services-index', title: 'Discuss your project' }} secondary={{ label: 'Contact us', to: '/contact' }} />
    </>
  );
}

export function ServicePage() {
  const { slug } = useParams();
  const { data: s, loading } = useResource(`/services/${slug}`);
  const { settings, services } = useSite();
  const consult = useConsult();
  if (loading) return <PageLoading />;
  if (!s) return <SiteNotFound />;
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: s.name, href: `/services/${s.slug}` }];
  const steps = s.delivery?.steps?.length ? s.delivery.steps : [];
  const ask = () => (s.cta?.url ? (window.location.href = s.cta.url) : document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' }));
  return (
    <>
      <Seo title={s.seo?.title || s.name} description={s.seo?.description || s.summary} path={`/services/${s.slug}`} noindex={s.seo?.noindex}
        jsonLd={[{
          '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.summary, serviceType: s.name, url: `${base}/services/${s.slug}`,
          provider: { '@id': `${base}/#organization` }, areaServed: settings.seo?.serviceAreas?.length ? settings.seo.serviceAreas : 'IN'
        }, breadcrumbLd(base, crumbs), faqLd(s.faqs)]} />
      <PageHero align="left" breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Service" title={s.name} text={s.summary}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={ask}>{s.cta?.label || 'Discuss your requirement'}</Button>
          <Button size="lg" variant="outline" onClick={() => consult.open({ type: 'consultation', source: `service-${s.slug}` })}>Book a consultation</Button>
        </div>
      </PageHero>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
          <div>
            {s.descriptionHtml && <div className="rv-prose" dangerouslySetInnerHTML={{ __html: s.descriptionHtml }} />}
            {s.features?.length > 0 && (
              <>
                <h2 className="mt-14 text-[26px] font-semibold tracking-[-0.02em] text-rv-ink">What is included</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {s.features.map((f) => (
                    <div key={f.title} className="rounded-2xl border border-rv-line p-5">
                      <h3 className="font-semibold text-rv-ink">{f.title}</h3>
                      {f.description && <p className="mt-1.5 text-[14.5px] text-rv-slate">{f.description}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-rv-line bg-rv-soft p-6 md:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue"><Icon name={s.icon} size={20} /></span>
              <h2 className="mt-4 text-lg font-semibold text-rv-ink">How we deliver</h2>
              {s.delivery?.overview && <p className="mt-2 text-[15px] text-rv-slate">{s.delivery.overview}</p>}
              <ol className="mt-4 grid gap-3 text-[15px]">
                {(steps.length ? steps : PROCESS.map((p) => ({ title: p.title, description: p.text }))).map((st, i) => (
                  <li key={st.title} className="flex gap-3"><span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-white text-xs font-semibold text-rv-blue ring-1 ring-rv-line">{i + 1}</span><span><span className="font-medium text-rv-ink">{st.title}</span>{st.description && <span className="block text-[14px] text-rv-slate">{st.description}</span>}</span></li>
                ))}
              </ol>
              {s.delivery?.timeline && <p className="mt-5 border-t border-rv-line pt-4 text-[14px] text-rv-slate"><span className="font-medium text-rv-ink">Typical timeline:</span> {s.delivery.timeline}</p>}
            </div>
          </aside>
        </div>
      </Section>
      {s.faqs?.length > 0 && <Section tone="soft"><SectionHeading eyebrow="FAQ" title="Questions about this service" /><div className="mt-12"><FAQ items={s.faqs} /></div></Section>}
      <Section id="enquiry">
        <div className="mx-auto grid max-w-[1000px] gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading align="left" eyebrow="Enquiry" title={`Tell us about your ${s.name.toLowerCase()} requirement`} text="We’ll get back within one working day with questions and next steps." />
            {services.length > 1 && (
              <ul className="mt-8 grid gap-2 text-[15px] text-rv-slate">
                <li className="text-[13px] font-semibold uppercase tracking-[0.1em] text-rv-muted">Other services</li>
                {services.filter((x) => x.slug !== s.slug).slice(0, 5).map((x) => <CheckItem key={x.id}><a href={x.href} className="hover:text-rv-ink">{x.name}</a></CheckItem>)}
              </ul>
            )}
          </div>
          <div className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(18,24,51,.3)] md:p-8">
            <LeadForm source={`service-${s.slug}`} type="service" interest={`s:${s.slug}`} fields={{ company: 'optional', email: 'required', message: 'required' }}
              messageLabel="About your requirement" messagePlaceholder="What do you need, who will use it and any timeline" submitLabel="Send enquiry" />
          </div>
        </div>
      </Section>
    </>
  );
}

