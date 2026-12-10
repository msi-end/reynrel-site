import React from 'react';
import Seo from '../../components/Seo';
import LeadForm from '../components/LeadForm';
import { CheckItem, Container, IconBox, Reveal, Section, SectionHeading } from '../components/ui';
import { Breadcrumbs } from './ProductPage';

const WHAT = [
  { icon: 'LayoutDashboard', title: 'Web application development', text: 'Browser-based applications your team and customers can use from any device.' },
  { icon: 'Building2', title: 'Business management systems', text: 'Systems for operations specific to your business — orders, jobs, records or approvals.' },
  { icon: 'Workflow', title: 'Workflow automation', text: 'Replace repetitive manual steps, spreadsheets and follow-ups with software.' },
  { icon: 'Database', title: 'Database-driven applications', text: 'Structured data, reports and dashboards built on reliable databases.' },
  { icon: 'Code2', title: 'Custom business solutions', text: 'Extensions and integrations around our products or your existing tools.' }
];

const PROCESS = [
  ['Discovery', 'We map your workflow, users and the outcome you need.'],
  ['Scope and plan', 'A clear scope, milestones and estimate before work starts.'],
  ['Build in stages', 'Working software at each milestone for you to review.'],
  ['Launch and support', 'Deployment, training and ongoing maintenance.']
];

export default function CustomDevelopment() {
  return (
    <>
      <Seo title="Custom Software Development" path="/custom-development"
        description="Custom web applications, business management systems, workflow automation and database-driven applications for businesses with unique requirements." />
      <section className="border-b border-rv-line">
        <Container className="grid gap-14 pb-20 pt-10 lg:grid-cols-[1fr_1fr] lg:pt-14">
          <div>
            <Breadcrumbs items={[['Home', '/'], ['Custom Development', null]]} />
            <h1 className="mt-8 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[50px]">Have a unique business requirement?</h1>
            <p className="mt-5 max-w-[540px] text-lg leading-relaxed text-rv-slate">We also build custom web applications and business management systems tailored to specific operational requirements — with the same focus on practical, everyday use as our own products.</p>
            <ul className="mt-8 grid gap-3 text-[15.5px] text-rv-ink">
              {WHAT.map((w) => <CheckItem key={w.title}>{w.title}</CheckItem>)}
            </ul>
          </div>
          <div id="project" className="rounded-2xl border border-rv-line bg-white p-6 shadow-[0_24px_48px_-28px_rgba(18,24,51,.25)] md:p-8">
            <h2 className="text-xl font-semibold text-rv-ink">Discuss your project</h2>
            <p className="mt-1.5 text-[15px] text-rv-slate">Tell us what you need. We reply within one working day.</p>
            <LeadForm className="mt-6" source="custom-development" variant="project" defaultInterest="custom-development" />
          </div>
        </Container>
      </section>
      <Section tone="soft">
        <SectionHeading eyebrow="What we build" title="Software for the work that makes your business different." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHAT.map((w) => (
            <Reveal key={w.title} className="rounded-2xl border border-rv-line bg-white p-7">
              <IconBox name={w.icon} />
              <h3 className="mt-5 font-semibold text-rv-ink">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{w.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="How we work" title="A clear process, from idea to launch." />
        <ol className="mt-12 grid gap-5 md:grid-cols-4">
          {PROCESS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 60} className="rounded-2xl border border-rv-line p-6">
              <span className="text-[13px] font-semibold text-rv-blue">0{i + 1}</span>
              <h3 className="mt-2 font-semibold text-rv-ink">{t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-rv-slate">{d}</p>
            </Reveal>
          ))}
        </ol>
        <p className="mx-auto mt-12 max-w-[680px] text-center text-[15px] text-rv-slate">We build with the same modern stack as our own products — React on the front end, Node.js services and MySQL databases — deployed on your server or in the cloud.</p>
      </Section>
    </>
  );
}
