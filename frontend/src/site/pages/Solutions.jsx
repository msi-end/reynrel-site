import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, AlertCircle } from 'lucide-react';
import Seo from '../../components/Seo';
import { PRODUCTS, productBySlug, productPath } from '../data/products';
import { SOLUTIONS, solutionBySlug, solutionPath } from '../data/solutions';
import { Mockup } from '../components/Mockups';
import { CtaBand } from '../components/Layout';
import { useDemo } from '../components/DemoModal';
import { Button, Container, Icon, IconBox, PlannedBadge, Reveal, Section, SectionHeading, cx } from '../components/ui';
import { Breadcrumbs, breadcrumbLd } from './ProductPage';
import NotFound from './NotFound';

export function SolutionsIndex() {
  return (
    <>
      <Seo title="Industry Solutions" path="/solutions"
        description="Billing software for retail stores and distributors, and consumption management for salons and restaurants — software set up for how your industry works." />
      <section className="border-b border-rv-line">
        <Container className="pb-16 pt-14 text-center md:pb-20 md:pt-20">
          <Breadcrumbs items={[['Home', '/'], ['Solutions', null]]} />
          <h1 className="mx-auto mt-6 max-w-[760px] text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[54px]">Solutions shaped around your industry.</h1>
          <p className="mx-auto mt-5 max-w-[620px] text-lg leading-relaxed text-rv-slate">The same products, set up for the problems and workflows of your kind of business.</p>
        </Container>
      </section>
      <Section>
        {PRODUCTS.filter((p) => SOLUTIONS.some((s) => s.product === p.slug)).map((p) => (
          <div key={p.slug} className="mb-14 last:mb-0">
            <div className="flex items-center justify-between gap-4 border-b border-rv-line pb-4">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-rv-ink"><Icon name={p.icon} className="text-rv-blue" />{p.name}</h2>
              <Link to={productPath(p)} className="text-sm font-medium text-rv-blue hover:text-rv-blue-dark">Product overview</Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {SOLUTIONS.filter((s) => s.product === p.slug).map((s) => (
                <Reveal key={s.slug}>
                  <Link to={solutionPath(s)} className="group flex h-full flex-col rounded-2xl border border-rv-line p-7 hover:border-[#cfd3e1] hover:bg-rv-soft">
                    <IconBox name={s.icon} />
                    <h3 className="mt-5 text-lg font-semibold text-rv-ink">{s.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{s.intro}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">See how it works <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </Section>
      <CtaBand />
    </>
  );
}

export default function SolutionPage() {
  const { slug } = useParams();
  const s = solutionBySlug(slug);
  const demo = useDemo();
  if (!s) return <NotFound />;
  const p = productBySlug(s.product);
  const path = solutionPath(s);
  const crumbs = [['Home', '/'], ['Solutions', '/solutions'], [s.title, path]];
  return (
    <>
      <Seo title={s.seo.title} description={s.seo.description} path={path} jsonLd={breadcrumbLd(crumbs)} />
      <section className="relative overflow-hidden border-b border-rv-line">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <Container className="relative grid items-center gap-14 pb-20 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-14">
          <div>
            <Breadcrumbs items={crumbs.map(([n, t], i) => [n, i < crumbs.length - 1 ? t : null])} />
            <div className="mt-8 flex items-center gap-2 text-sm font-medium text-rv-blue"><Icon name={s.icon} size={18} />{s.industry}</div>
            <h1 className="mt-4 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[48px]">{s.title}</h1>
            <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-rv-slate">{s.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => demo.open(s.product)}>Book a Demo</Button>
              <Button size="lg" variant="outline" to={productPath(p)}>About {p.name}</Button>
            </div>
          </div>
          <Mockup name={p.mockup} />
        </Container>
      </section>

      <Section>
        <SectionHeading eyebrow="The challenge" title={`What slows ${s.industry.toLowerCase()} down`} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {s.problems.map((x) => (
            <Reveal key={x.title} className="rounded-2xl border border-rv-line p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rv-soft text-rv-slate"><AlertCircle size={20} strokeWidth={1.75} /></span>
              <h3 className="mt-5 font-semibold text-rv-ink">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{x.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="soft">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading align="left" eyebrow="Workflow" title="How the day runs with Reyven" />
            <ol className="mt-8 space-y-4">
              {s.workflow.map((w, i) => (
                <li key={w} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-rv-line bg-white text-sm font-semibold text-rv-blue">{i + 1}</span>
                  <span className="pt-1 text-[16px] text-rv-ink">{w}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-rv-blue">Relevant capabilities</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {s.capabilities.map((c) => (
                <div key={c.title} className={cx('rounded-2xl border bg-white p-6', c.planned ? 'border-amber-200' : 'border-rv-line')}>
                  <div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold text-rv-ink">{c.title}</h4>{c.planned && <PlannedBadge />}</div>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-rv-slate">{c.text}</p>
                </div>
              ))}
            </div>
            <Link to={productPath(p)} className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-rv-blue hover:text-rv-blue-dark">See every {p.name} feature <ChevronRight size={15} /></Link>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Other industries" title="Explore more solutions" />
        <div className="mx-auto mt-10 grid max-w-[980px] gap-4 sm:grid-cols-3">
          {SOLUTIONS.filter((x) => x.slug !== s.slug).map((x) => (
            <Link key={x.slug} to={solutionPath(x)} className="group flex items-center gap-3 rounded-2xl border border-rv-line p-5 hover:border-[#cfd3e1] hover:bg-rv-soft">
              <IconBox name={x.icon} />
              <span className="text-[15px] font-medium text-rv-ink">{x.title}</span>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand title={`Let’s set up ${p.name} for your ${s.industry.toLowerCase().replace(/s$/, '')}.`} text="Book a demo and we’ll show you the workflow with examples from your business." interest={s.product} />
    </>
  );
}
