import React from 'react';
import Seo from '../../components/Seo';
import { useResource, useSite } from '../lib/data';
import { Breadcrumbs, Button, CheckItem, Container, FAQ, Icon, PageLoading, Section, SectionHeading, breadcrumbLd, cx, faqLd } from '../components/ui';
import { EXAMPLE_SALES, EarningsCalculator, EarningsExample, PartnerApplyForm, ProductMark, about, inr } from '../components/PartnerKit';
import { DayTimeline, PartnerHeroArt } from '../components/PartnerArt';
import { SiteNotFound } from './Company';

const crumbs = [{ label: 'Home', href: '/' }, { label: 'Partner Program', href: '/partners' }];
const APPLY = '/partners/apply';

const WHO = [
  { icon: 'Route', title: 'Field sales executives', text: 'You already visit shops every day.' },
  { icon: 'BriefcaseBusiness', title: 'Private job professionals', text: 'Earn extra in the evenings and on weekends.' },
  { icon: 'Laptop', title: 'Freelancers', text: 'Add software sales to the work you do for clients.' },
  { icon: 'Store', title: 'Business owners', text: 'Offer software to the businesses you deal with.' },
  { icon: 'Megaphone', title: 'Marketing professionals', text: 'Turn your network and skills into extra income.' },
  { icon: 'GraduationCap', title: 'Students', text: 'Learn real sales and earn while you study.' },
  { icon: 'Handshake', title: 'Independent sales representatives', text: 'Add a product range with ongoing demand.' }
];

const STEPS = [
  { icon: 'FileText', title: 'Submit the application', text: 'A short form. Takes 2 minutes.' },
  { icon: 'ClipboardCheck', title: 'We review it', text: 'Our team checks every application.' },
  { icon: 'PhoneCall', title: 'We contact you', text: 'If approved, by phone or email.' },
  { icon: 'IdCard', title: 'Verification', text: 'Aadhaar and a selfie. PAN if you have it.' },
  { icon: 'FileSignature', title: 'Accept the agreement', text: 'Read and accept it online.' },
  { icon: 'Rocket', title: 'Get onboarded', text: 'Your partner dashboard and training.' }
];

const WHY = (min) => [
  { icon: 'PiggyBank', title: 'No investment', text: 'Free to join. Nothing to buy, no targets.' },
  { icon: 'Clock', title: 'Your own hours', text: 'Work alongside your job, business or studies.' },
  { icon: 'Headphones', title: 'We support every sale', text: 'Our team gives demos, installs the software and trains the customer.' },
  { icon: 'Wallet', title: 'Easy payouts', text: `Track earnings in your dashboard. Withdraw from ${inr(min)} to UPI or bank.` }
];

function faqs(p) {
  return [
    { q: 'Who can become a partner?', a: 'Anyone in India aged 18 or over with a mobile phone and an Aadhaar card: salaried professionals, business owners, freelancers, students, sales and marketing people.' },
    { q: 'Can I do this alongside my job or business?', a: 'Yes. Most partners do. There are no fixed hours and no targets. You introduce businesses whenever it suits you, and our team handles the demo, installation and support.' },
    { q: 'How much can I earn?', a: `It depends on how many sales you make. As an example, ${EXAMPLE_SALES} sales a month across our products would add up to about ${inr(about(EXAMPLE_SALES * p.estimatePerSale))} a month. These are estimates, not guaranteed income. Your exact commission for each product is shared with you after you are approved.` },
    { q: 'How and when do I get paid?', a: `You earn once the customer has paid. Your earnings show in your partner dashboard. When your balance reaches ${inr(p.minWithdrawal)}, you can withdraw it to your UPI ID or bank account. We pay within ${p.payoutDays} working days. Tax (TDS) is deducted where the law requires it.` },
    { q: 'What happens after I apply?', a: 'Our team reviews your application. If it is approved, we call or email you to explain the program. Then you complete a short online verification and accept the partnership agreement, and we set up your partner dashboard.' },
    { q: 'Which documents do I need for verification?', a: 'Only your Aadhaar card and a recent photo of yourself (a selfie is fine). Your PAN card is optional, but we need it before paying out larger amounts. You upload them from your phone. Nothing is needed to apply.' },
    { q: 'Does it cost anything to join?', a: 'No. Joining is free and there is nothing to buy.' }
  ];
}

function usePartnerProgram() {
  const { data } = useResource('/partner-program');
  return data || null;
}

/** Fixed "Apply now" bar at the bottom of the screen on phones (the page adds space for it). */
function StickyApply({ label = 'Apply now — it’s free' }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[950] border-t border-rv-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
      <Button to={APPLY} size="lg" className="w-full" arrow>{label}</Button>
    </div>
  );
}

function Steps() {
  return (
    <ol className="relative mt-12 grid gap-4 lg:grid-cols-6 lg:gap-3">
      <span className="pointer-events-none absolute left-[8.33%] right-[8.33%] top-7 hidden h-0.5 bg-[repeating-linear-gradient(90deg,#C9D6F5_0_8px,transparent_8px_14px)] lg:block" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-6 left-[27px] top-6 w-0.5 bg-[repeating-linear-gradient(180deg,#C9D6F5_0_8px,transparent_8px_14px)] lg:hidden" aria-hidden="true" />
      {STEPS.map((s, i) => (
        <li key={s.title} className="relative flex items-start gap-4 lg:flex-col lg:items-center lg:text-center">
          <span className={cx('relative flex h-14 w-14 flex-none items-center justify-center rounded-2xl text-white shadow-[0_10px_24px_-12px_rgba(47,107,222,.7)]', i === STEPS.length - 1 ? 'bg-emerald-500' : 'bg-rv-blue')}>
            <Icon name={s.icon} size={24} />
            <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-rv-ink ring-1 ring-rv-line">{i + 1}</span>
          </span>
          <div className="pt-1 lg:pt-3">
            <h3 className="font-semibold text-rv-ink">{s.title}</h3>
            <p className="mt-0.5 text-[14px] leading-snug text-rv-slate">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function OurPartners({ partners }) {
  if (!partners.length) return null;
  return (
    <Section>
      <SectionHeading eyebrow="Our partners" title="Already selling with us." />
      <div className={cx('mt-12 grid gap-5', partners.length < 3 ? 'mx-auto max-w-3xl sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {partners.map((p) => {
          const body = (
            <>
              {p.logo ? <img src={p.logo} alt={`${p.name} logo`} className="h-14 w-14 rounded-xl border border-rv-line object-contain" loading="lazy" />
                : <span className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-rv-blue-soft text-lg font-semibold text-rv-blue">{p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>}
              <div className="min-w-0">
                <h3 className="font-semibold text-rv-ink">{p.name}</h3>
                <p className="text-[13px] text-rv-muted">{[p.city, p.state].filter(Boolean).join(', ')}</p>
                {p.blurb && <p className="mt-1 text-[14px] text-rv-slate">{p.blurb}</p>}
              </div>
            </>
          );
          return p.website
            ? <a key={p.id} href={p.website} target="_blank" rel="noopener noreferrer" className="flex gap-4 rounded-2xl border border-rv-line bg-white p-5 transition-colors hover:border-rv-blue/40">{body}</a>
            : <div key={p.id} className="flex gap-4 rounded-2xl border border-rv-line bg-white p-5">{body}</div>;
        })}
      </div>
    </Section>
  );
}

export function Partners() {
  const { settings: s } = useSite();
  const program = usePartnerProgram();
  if (s.partner?.enabled === false) return <SiteNotFound />;
  if (!program) return <PageLoading />;
  const base = s.seo?.siteUrl || '';
  const items = faqs(program);
  const perSale = program.estimatePerSale;
  const example = about(EXAMPLE_SALES * perSale);
  return (
    <>
      <Seo page="partners" title="Partner Program — Earn Extra Income Selling Business Software" path="/partners"
        description={`Become a Reyven software sales partner alongside your job or business.${perSale ? ` ${EXAMPLE_SALES} sales a month could add about ${inr(example)} to your monthly income (estimate).` : ''} Free to join.`}
        jsonLd={[breadcrumbLd(base, crumbs), faqLd(items)]} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-rv-line bg-white">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_25%,transparent_70%)]" />
        <Container className="relative pb-14 pt-8 md:pb-20 lg:pt-12">
          <Breadcrumbs items={crumbs} />
          <div className="mt-6 grid items-center gap-10 lg:mt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-700 ring-1 ring-emerald-200"><Icon name="Handshake" size={15} /> Reyven Partner Program</p>
              <h1 className="mt-5 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[52px]">{s.pages?.partners?.h1 || program.headline}</h1>
              <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-rv-slate md:text-[18px]">{program.subheadline}</p>
              {perSale > 0 && (
                <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-emerald-500 text-white"><Icon name="TrendingUp" size={20} /></span>
                  <p className="text-[14px] leading-snug text-emerald-900"><b className="text-[17px]">≈ {inr(example)} / month</b> extra<span className="block text-emerald-900/70">from {EXAMPLE_SALES} software sales · estimate</span></p>
                </div>
              )}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button to={APPLY} size="lg" arrow>Apply now</Button>
                {perSale > 0 && <Button href="#earnings" size="lg" variant="outline">Calculate your earnings</Button>}
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-rv-slate">
                {['Free to join', 'No targets', 'Work from anywhere in India'].map((t) => <li key={t} className="flex items-center gap-1.5"><Icon name="Check" size={16} className="text-emerald-600" />{t}</li>)}
              </ul>
            </div>
            <PartnerHeroArt className="mx-auto w-full max-w-[560px]" />
          </div>
        </Container>
      </section>

      {/* Products to sell */}
      {program.products.length > 0 && (
        <div className="border-b border-rv-line bg-rv-soft">
          <Container className="flex flex-col items-center gap-4 py-6 md:flex-row md:justify-center md:gap-8">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-muted">Software you will sell</p>
            <ul className="flex flex-wrap justify-center gap-3">
              {program.products.map((p) => (
                <li key={p.id}><a href={`/products/${p.slug}`} className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 ring-1 ring-rv-line transition-colors hover:ring-rv-blue/40">
                  <ProductMark p={p} size="h-7 w-7" icon={16} /><span className="text-[14px] font-semibold text-rv-ink">{p.name}</span>
                </a></li>
              ))}
            </ul>
          </Container>
        </div>
      )}

      {/* Earnings */}
      {perSale > 0 && (
        <Section id="earnings">
          <SectionHeading eyebrow="Your earning potential" title="Extra income, on top of what you earn today." text="See what a few software sales a month could add up to. All figures are estimates." />
          <div className="mx-auto mt-12 grid max-w-[1040px] gap-6 lg:grid-cols-2">
            <EarningsExample products={program.products} perSale={perSale} />
            <EarningsCalculator perSale={perSale} min={program.minWithdrawal} payoutDays={program.payoutDays} applyHref={APPLY} />
          </div>
        </Section>
      )}

      {/* Who can join */}
      <Section tone="soft">
        <SectionHeading eyebrow="Who can become a partner" title="Almost anyone. Keep your job or business." text="You do not need to work full-time with us. Sell our software whenever it suits you." />
        <div className="mx-auto mt-10 max-w-[760px] rounded-2xl border border-rv-line bg-white p-4 md:p-6"><DayTimeline className="w-full" /></div>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {WHO.map((x, i) => (
            <li key={x.title} className={cx('rounded-2xl border border-rv-line bg-white p-4 md:p-5', i === WHO.length - 1 && 'col-span-2 md:col-span-1')}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rv-blue-soft text-rv-blue"><Icon name={x.icon} size={22} /></span>
              <h3 className="mt-3 text-[15px] font-semibold leading-snug text-rv-ink">{x.title}</h3>
              <p className="mt-1 text-[13px] leading-snug text-rv-slate md:text-[14px]">{x.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Why */}
      <Section>
        <SectionHeading eyebrow="Why partner with Reyven" title="You introduce. We handle the rest." />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY(program.minWithdrawal).map((x) => (
            <li key={x.title} className="rounded-2xl border border-rv-line bg-white p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Icon name={x.icon} size={22} /></span>
              <h3 className="mt-3 font-semibold text-rv-ink">{x.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-rv-slate">{x.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* How to join */}
      <Section tone="soft">
        <SectionHeading eyebrow="How to join" title="Six simple steps." text="Applying is free and takes 2 minutes. No documents are needed until your application is approved." />
        <Steps />
        <div className="mt-12 text-center"><Button to={APPLY} size="lg" arrow>Start your application</Button></div>
      </Section>

      <OurPartners partners={program.partners} />

      {/* Final call to action */}
      <section className="bg-rv-night text-white">
        <Container className="relative overflow-hidden py-14 md:py-16">
          <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(600px_260px_at_15%_0%,rgb(var(--rv-blue)/.5),transparent_70%)]" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-[28px] font-semibold tracking-[-0.02em] md:text-[34px]">Ready to earn extra income?</h2>
              <p className="mt-2 text-white/70">Apply in 2 minutes. We review every application within 1–2 working days.</p>
            </div>
            <Button to={APPLY} size="lg" variant="light" arrow>Apply now</Button>
          </div>
        </Container>
      </section>

      {/* FAQ: last on the page */}
      <Section>
        <SectionHeading eyebrow="Questions" title="Partner program FAQs" />
        <div className="mx-auto mt-10 max-w-3xl"><FAQ items={items} /></div>
        <p className="mt-8 text-center text-sm text-rv-muted">Already a partner? <a href="/partner" className="font-medium text-rv-blue hover:underline">Sign in to your dashboard</a> · <a href="/partners/terms" className="font-medium text-rv-blue hover:underline">Partner Program Terms</a></p>
      </Section>
      <StickyApply />
    </>
  );
}

/** Separate application page (the "Apply now" buttons and the Facebook / Instagram ads link here). */
export function PartnerApply() {
  const { settings: s } = useSite();
  const program = usePartnerProgram();
  const [sent, setSent] = React.useState(false);
  if (s.partner?.enabled === false) return <SiteNotFound />;
  if (!program) return <PageLoading />;
  const perSale = program.estimatePerSale;
  const next = ['We review your application', 'If approved, we call or email you', 'Short verification: Aadhaar and a selfie', 'Accept the agreement online and start'];
  return (
    <>
      <Seo title="Apply to Become a Reyven Partner" path="/partners/apply" noindex description="Apply to the Reyven Partner Program: sell business software alongside your job or business and earn extra income." />
      <section className="bg-rv-soft">
        <Container className="py-8 md:py-14">
          <div className="mx-auto grid max-w-[1080px] gap-8 lg:grid-cols-[1fr_1.25fr] lg:items-start lg:gap-12">
            <div className={cx(sent && 'hidden lg:block')}>
              <a href="/partners" className="inline-flex items-center gap-1.5 text-sm font-medium text-rv-slate hover:text-rv-ink"><Icon name="ArrowRight" size={15} className="rotate-180" /> About the partner program</a>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-700 ring-1 ring-emerald-200"><Icon name="Handshake" size={15} /> Reyven Partner Program</p>
              <h1 className="mt-4 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-rv-ink md:text-[42px]">Partner application</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-rv-slate md:text-[17px]">Sell Reyven software alongside your job or business{perSale > 0 ? <> and earn <b className="text-rv-ink">≈ {inr(about(EXAMPLE_SALES * perSale))} a month</b> extra from {EXAMPLE_SALES} sales (estimate)</> : null}.</p>
              <div className="mt-6 hidden rounded-2xl border border-rv-line bg-white p-5 lg:block">
                <p className="text-sm font-semibold text-rv-ink">After you apply</p>
                <ol className="mt-3 space-y-3">
                  {next.map((t, i) => (
                    <li key={t} className="flex items-center gap-3 text-[14px] text-rv-slate">
                      <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-rv-blue-soft text-xs font-bold text-rv-blue">{i + 2}</span>{t}
                    </li>
                  ))}
                </ol>
              </div>
              <ul className="mt-5 grid gap-2 text-[14px] text-rv-slate">
                <CheckItem>Free to join. No targets.</CheckItem>
                <CheckItem>We give the demos and support your customers.</CheckItem>
              </ul>
            </div>
            <div id="apply" className="scroll-mt-24 rounded-3xl border border-rv-line bg-white p-5 shadow-[0_20px_50px_-30px_rgba(18,24,51,.35)] sm:p-7">
              {!sent && <>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rv-blue">Step 1 of 6</p>
                <h2 className="mt-1 text-xl font-semibold text-rv-ink">Your details</h2>
                <p className="mb-5 mt-1 text-sm text-rv-slate">Takes about 2 minutes.</p>
              </>}
              <PartnerApplyForm occupations={program.occupations} states={program.states} source={s && typeof window !== 'undefined' && /utm_/.test(window.location.search) ? 'partner-ads' : 'partner-apply'} onDone={() => setSent(true)} />
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-rv-muted">Already a partner? <a href="/partner" className="font-medium text-rv-blue hover:underline">Sign in</a></p>
        </Container>
      </section>
    </>
  );
}

/** The partnership agreement (also shown inside the verification form). */
export function PartnerTerms() {
  const { settings: s } = useSite();
  const { data } = useResource('/partner-terms');
  if (s.partner?.enabled === false) return <SiteNotFound />;
  if (!data) return <PageLoading />;
  const c = [...crumbs, { label: 'Terms', href: '/partners/terms' }];
  return (
    <>
      <Seo title="Partner Program Terms" path="/partners/terms" description="The partnership agreement for the Reyven Partner Program." />
      <Container className="py-10 md:py-16">
        <div className="mx-auto max-w-[760px]">
          <Breadcrumbs items={c} />
          <h1 className="mt-6 text-[32px] font-semibold tracking-[-0.02em] text-rv-ink md:text-[42px]">Partner Program Terms</h1>
          <p className="mt-2 text-sm text-rv-muted">Partnership agreement, version {data.version}{data.updatedAt ? ` · updated ${new Date(data.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</p>
          <div className="rv-prose mt-8" dangerouslySetInnerHTML={{ __html: data.html }} />
          <div className="mt-10 rounded-2xl bg-rv-soft p-5 text-[15px] text-rv-slate">You accept this agreement online during verification, after your application is approved. <a href={APPLY} className="font-medium text-rv-blue hover:underline">Apply to become a partner</a></div>
        </div>
      </Container>
    </>
  );
}
