import React from 'react';
import Seo from '../../components/Seo';
import { useResource, useSite } from '../lib/data';
import { Breadcrumbs, Button, CheckItem, Container, FAQ, Icon, Section, SectionHeading, breadcrumbLd, cx, faqLd } from '../components/ui';
import { EarningsCalculator, PartnerApplyForm, WalletPhone, inr, perSaleText } from '../components/PartnerKit';
import { SiteNotFound } from './Company';

const crumbs = [{ label: 'Home', href: '/' }, { label: 'Partner Program', href: '/partners' }];

const STEPS = [
  { icon: 'UserPlus', title: 'Apply free', text: 'Fill the 1-minute form. We call you, explain everything and open your partner dashboard.' },
  { icon: 'Share2', title: 'Refer a business', text: 'Add the shop’s name and number in your dashboard, or share your own link on WhatsApp.' },
  { icon: 'Presentation', title: 'We do the selling', text: 'Our team gives the demo, installs the software, trains the staff and supports them.' },
  { icon: 'Wallet', title: 'You get paid', text: 'When the customer pays, your commission is added. Withdraw to UPI or bank.' }
];

const WHO = [
  { icon: 'Cpu', title: 'Computer & mobile shops', text: 'Your customers ask you which billing software to use.' },
  { icon: 'Printer', title: 'Printer & billing machine dealers', text: 'Every printer you sell needs billing software.' },
  { icon: 'Calculator', title: 'Accountants & tax consultants', text: 'You see which clients struggle with GST and stock.' },
  { icon: 'Briefcase', title: 'Business consultants', text: 'You help businesses run better. Software is part of it.' },
  { icon: 'Users', title: 'Sales agents & distributors', text: 'You visit shops, restaurants and salons every day.' },
  { icon: 'GraduationCap', title: 'Freelancers & students', text: 'You know local business owners and want to earn on the side.' }
];

const PERKS = [
  { icon: 'Presentation', title: 'We give the demo', text: 'You don’t need to know software. Bring us in and we explain it to the customer.' },
  { icon: 'Headphones', title: 'We install and support', text: 'Setup, staff training and support after the sale are done by our team.' },
  { icon: 'LayoutDashboard', title: 'Your own dashboard', text: 'See every referral, what you have earned and your payouts, on your phone.' },
  { icon: 'Link2', title: 'Your own referral link', text: 'Share it on WhatsApp. When someone enquires through it, they are counted as yours.' },
  { icon: 'GraduationCap', title: 'Free product training', text: 'Learn what each product does and which businesses need it.' },
  { icon: 'MessageCircle', title: 'A direct contact', text: 'One person at Reyven to call or WhatsApp when you have a lead.' }
];

function faqs(min, days) {
  return [
    { q: 'How much can I earn?', a: 'You earn a commission on every sale. The amount for each product is shown on this page. There is no limit on how many businesses you can refer.' },
    { q: 'When do I get paid?', a: `Your commission is added to your balance when the customer pays. Once your balance reaches ${inr(min)}, press “Withdraw” in your dashboard and we send the money to your UPI or bank account within ${days} working days.` },
    { q: `Why is the minimum withdrawal ${inr(min)}?`, a: `It keeps payouts simple and on time. Your balance never expires, and you can see how far you are from ${inr(min)} at any time in your dashboard.` },
    { q: 'Does it cost anything to join?', a: 'No. Applying is free and there is nothing to buy.' },
    { q: 'Do I need to know about software?', a: 'No. You introduce the business. Our team gives the demo, installs the software and supports the customer.' },
    { q: 'How do you know the customer came from me?', a: 'Add the customer in your dashboard before they buy, or send them your own referral link. If two partners refer the same business, the first one to add it gets the commission.' },
    { q: 'Who can become a partner?', a: 'Anyone in India who knows business owners: shop owners, IT and printer dealers, accountants, consultants, sales agents, freelancers and students.' },
    { q: 'Do I need to share documents?', a: 'Not to apply. Before your first payout we ask for your UPI ID or bank account, and your PAN for tax records.' }
  ];
}

function useProgram() {
  const { data } = useResource('/partner-program');
  return data || null;
}

function HowItWorks() {
  return (
    <div className="relative mt-14">
      <svg className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden h-2 w-[75%] lg:block" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="1" x2="100" y2="1" stroke="#C9D6F5" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="1" x2="100" y2="1" stroke="rgb(47 107 222)" strokeWidth="2" strokeDasharray="6 10" vectorEffect="non-scaling-stroke" className="rv-dash" />
      </svg>
      <ol className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="text-center">
            <span className={cx('relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-[0_10px_24px_-12px_rgba(47,107,222,.6)]', i === 3 ? 'bg-emerald-500 text-white' : 'bg-rv-blue text-white')}>
              <Icon name={s.icon} size={28} />
              <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-rv-ink ring-1 ring-rv-line">{i + 1}</span>
            </span>
            <h3 className="mt-5 text-lg font-semibold text-rv-ink">{s.title}</h3>
            <p className="mx-auto mt-2 max-w-[260px] text-[15px] leading-relaxed text-rv-slate">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProductRates({ products }) {
  if (!products.length) return null;
  return (
    <div className={cx('mt-12 grid gap-5', products.length === 1 ? 'mx-auto max-w-md' : products.length === 2 ? 'mx-auto max-w-4xl md:grid-cols-2' : 'md:grid-cols-3')}>
      {products.map((p) => (
        <div key={p.id} className="flex flex-col rounded-2xl border border-rv-line bg-white p-6 shadow-[0_1px_2px_rgba(18,24,51,.04)]">
          <div className="flex items-center gap-3">
            {p.logo ? <img src={p.logo} alt="" className="h-11 w-11 rounded-xl object-contain" loading="lazy" /> : <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rv-blue-soft text-rv-blue"><Icon name={p.icon} size={22} /></span>}
            <div><h3 className="text-lg font-semibold text-rv-ink">{p.name}</h3>{p.tagline && <p className="text-[13px] text-rv-muted">{p.tagline}</p>}</div>
          </div>
          <div className="mt-5 rounded-xl bg-emerald-50 px-4 py-4 ring-1 ring-emerald-100">
            <p className="text-[13px] font-medium text-emerald-800">You earn</p>
            <p className="text-[32px] font-semibold leading-tight tracking-tight text-emerald-700">{p.type === 'percent' ? `${p.value}%` : inr(p.perSale)}</p>
            <p className="text-[13px] text-emerald-800/80">{p.type === 'percent' ? `of every sale${p.price ? ` — about ${inr(p.perSale)}` : ''}` : 'for every business that buys'}</p>
          </div>
          <a href={`/products/${p.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-rv-blue hover:underline">What {p.name} does <Icon name="ArrowRight" size={15} /></a>
        </div>
      ))}
    </div>
  );
}

function PayoutRules({ min, days }) {
  const items = [
    { icon: 'HandCoins', title: 'Commission is added', text: 'Each time a customer you referred pays, your commission goes into your balance.' },
    { icon: 'Target', title: `Reach ${inr(min)}`, text: `A progress bar shows how close you are. Once you have ${inr(min)} or more, “Withdraw” unlocks.` },
    { icon: 'Banknote', title: 'Money in your account', text: `We send it to your UPI or bank within ${days} working days, with a payment reference.` }
  ];
  return (
    <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
      <svg viewBox="0 0 360 240" className="mx-auto w-full max-w-[420px]" role="img" aria-label={`Your balance fills up with each sale until it reaches ${inr(min)}, then you withdraw`}>
        <defs>
          <linearGradient id="pw-fill" x1="0" x2="1"><stop offset="0" stopColor="#34D399" /><stop offset="1" stopColor="#10B981" /></linearGradient>
          <linearGradient id="pw-card" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#2F6BDE" /><stop offset="1" stopColor="#4F46E5" /></linearGradient>
        </defs>
        <rect x="20" y="30" width="320" height="150" rx="22" fill="url(#pw-card)" />
        <circle cx="300" cy="60" r="60" fill="#fff" opacity=".06" />
        <text x="44" y="66" fontSize="13" fill="#fff" opacity=".75">Your balance</text>
        <text x="44" y="100" fontSize="30" fontWeight="600" fill="#fff">{inr(min)}</text>
        <rect x="44" y="122" width="272" height="12" rx="6" fill="#fff" opacity=".25" />
        <rect x="44" y="122" width="272" height="12" rx="6" fill="url(#pw-fill)" />
        {[0.2, 0.4, 0.6, 0.8].map((f) => <line key={f} x1={44 + 272 * f} x2={44 + 272 * f} y1="122" y2="134" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />)}
        <text x="44" y="156" fontSize="11" fill="#fff" opacity=".8">Each mark = one sale</text>
        <text x="316" y="156" fontSize="11" fill="#fff" opacity=".9" textAnchor="end">Ready to withdraw</text>
        <rect x="104" y="196" width="152" height="36" rx="18" fill="#0A1024" />
        <text x="180" y="219" fontSize="13" fontWeight="600" fill="#fff" textAnchor="middle">Withdraw to UPI</text>
        <circle cx="300" cy="214" r="16" fill="#10B981" /><path d="M292 214l5 5 10-10" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <ol className="space-y-4">
        {items.map((x, i) => (
          <li key={x.title} className="flex gap-4 rounded-2xl border border-rv-line bg-white p-5">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-rv-blue-soft text-rv-blue"><Icon name={x.icon} size={22} /></span>
            <div><p className="text-xs font-semibold text-rv-muted">Step {i + 1}</p><h3 className="font-semibold text-rv-ink">{x.title}</h3><p className="mt-1 text-[15px] text-rv-slate">{x.text}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function OurPartners({ partners }) {
  if (!partners.length) return null;
  return (
    <Section>
      <SectionHeading eyebrow="Our partners" title="Businesses already working with us." />
      <div className={cx('mt-12 grid gap-5', partners.length < 3 ? 'mx-auto max-w-3xl sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {partners.map((p) => {
          const body = (
            <>
              {p.logo ? <img src={p.logo} alt={`${p.name} logo`} className="h-14 w-14 rounded-xl border border-rv-line object-contain" loading="lazy" />
                : <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-rv-blue-soft text-lg font-semibold text-rv-blue">{p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>}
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

function ApplyBlock({ program, source }) {
  return (
    <Section tone="soft" id="apply">
      <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <SectionHeading align="left" eyebrow="Apply" title="Become a Reyven partner." text="Tell us a little about yourself. We call you within 1–2 working days." />
          <ul className="mt-8 grid gap-3 text-[15px] text-rv-ink">
            <CheckItem>Free to apply, nothing to buy</CheckItem>
            <CheckItem>Earn on every business that buys</CheckItem>
            <CheckItem>Withdraw from {inr(program.minWithdrawal)} to UPI or bank</CheckItem>
            <CheckItem>We give the demo, install and support</CheckItem>
          </ul>
          <p className="mt-8 text-sm text-rv-slate">Already a partner? <a href="/partner" className="font-medium text-rv-blue hover:underline">Sign in to your dashboard</a></p>
        </div>
        <div className="rounded-3xl border border-rv-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(18,24,51,.35)] md:p-8">
          <PartnerApplyForm types={program.types} source={source} />
        </div>
      </div>
    </Section>
  );
}

export function Partners() {
  const { settings: s } = useSite();
  const program = useProgram();
  if (s.partner?.enabled === false) return <SiteNotFound />;
  if (!program) return <div className="min-h-[60vh]" />;
  const base = s.seo?.siteUrl || '';
  const top = program.products.reduce((a, p) => Math.max(a, p.perSale), 0);
  const items = faqs(program.minWithdrawal, program.payoutDays);
  return (
    <>
      <Seo page="partners" title="Partner Program — Earn by Referring Businesses" path="/partners"
        description={`Join the Reyven Partner Program. Refer shops, restaurants and salons to our billing software and earn${top ? ` up to ${inr(top)}` : ''} per sale. Withdraw from ${inr(program.minWithdrawal)} to UPI or bank.`}
        jsonLd={[breadcrumbLd(base, crumbs), faqLd(items)]} />

      <section className="relative overflow-hidden border-b border-rv-line bg-white">
        <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_25%,transparent_70%)]" />
        <Container className="relative pb-16 pt-10 md:pb-24 lg:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-700 ring-1 ring-emerald-200"><Icon name="HandCoins" size={15} /> Reyven Partner Program</p>
              <h1 className="mt-5 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[54px]">{s.pages?.partners?.h1 || program.headline}</h1>
              <p className="mt-5 max-w-[560px] text-[18px] leading-relaxed text-rv-slate">{program.subheadline}</p>
              <div className="mt-7 flex flex-wrap gap-2.5 text-[14px]">
                {[top > 0 && ['IndianRupee', `Earn up to ${inr(top)} per sale`], ['Wallet', `Withdraw from ${inr(program.minWithdrawal)}`], ['BadgeCheck', 'Free to apply']].filter(Boolean).map(([icon, label]) => (
                  <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-medium text-rv-ink ring-1 ring-rv-line"><Icon name={icon} size={15} className="text-emerald-600" />{label}</span>
                ))}
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="#apply" size="lg" arrow>Apply in 1 minute</Button>
                <Button href="#calculator" size="lg" variant="outline">Calculate your earnings</Button>
              </div>
              <p className="mt-5 text-sm text-rv-muted">Already a partner? <a href="/partner" className="font-medium text-rv-blue hover:underline">Sign in</a></p>
            </div>
            <WalletPhone products={program.products} min={program.minWithdrawal} />
          </div>
        </Container>
      </section>

      <Section>
        <SectionHeading eyebrow="How it works" title="You bring the business. We do the rest." text="No selling skills or technical knowledge needed. Most partners simply introduce us to shop owners they already know." />
        <HowItWorks />
      </Section>

      {program.products.length > 0 && (
        <Section tone="soft">
          <SectionHeading eyebrow="What you earn" title="A commission on every sale." text="Same commission whether the business is in your town or anywhere in India." />
          <ProductRates products={program.products} />
        </Section>
      )}

      {program.products.length > 0 && (
        <Section id="calculator">
          <SectionHeading eyebrow="Earnings calculator" title="See what you could earn." text="Move the sliders to the number of businesses you think you could bring each month." />
          <div className="mt-12"><EarningsCalculator products={program.products} min={program.minWithdrawal} /></div>
        </Section>
      )}

      <Section tone="soft">
        <SectionHeading eyebrow="Getting paid" title={`Withdraw once you reach ${inr(program.minWithdrawal)}.`} text="Your balance never expires. Watch it fill up in your dashboard." />
        <PayoutRules min={program.minWithdrawal} days={program.payoutDays} />
      </Section>

      <Section>
        <SectionHeading eyebrow="Who can join" title="Anyone who knows business owners." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHO.map((x) => (
            <div key={x.title} className="flex gap-4 rounded-2xl border border-rv-line bg-white p-5">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-rv-blue-soft text-rv-blue"><Icon name={x.icon} size={22} /></span>
              <div><h3 className="font-semibold text-rv-ink">{x.title}</h3><p className="mt-1 text-[15px] text-rv-slate">{x.text}</p></div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeading dark eyebrow="What you get" title="Everything you need to earn." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PERKS.map((x) => (
            <div key={x.title} className="rounded-2xl bg-white/[.05] p-6 ring-1 ring-white/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#8FB2F5]"><Icon name={x.icon} size={22} /></span>
              <h3 className="mt-4 font-semibold text-white">{x.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-white/65">{x.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <OurPartners partners={program.partners} />

      <Section tone={program.partners.length ? 'soft' : 'white'}>
        <SectionHeading eyebrow="Questions" title="Partner program FAQs" />
        <div className="mx-auto mt-10 max-w-3xl"><FAQ items={items} /></div>
      </Section>

      <ApplyBlock program={program} source="partner-page" />
    </>
  );
}

/** Short page for Facebook and Instagram ads: the form comes first. */
export function PartnerApply() {
  const { settings: s } = useSite();
  const program = useProgram();
  if (s.partner?.enabled === false) return <SiteNotFound />;
  if (!program) return <div className="min-h-[60vh]" />;
  const top = program.products.reduce((a, p) => Math.max(a, p.perSale), 0);
  const items = faqs(program.minWithdrawal, program.payoutDays);
  return (
    <>
      <Seo title="Become a Reyven Partner" path="/partners/apply" noindex description="Apply to the Reyven Partner Program and earn on every business you refer." />
      <section className="relative overflow-hidden bg-rv-night text-white">
        <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(700px_320px_at_15%_0%,rgb(var(--rv-blue)/.5),transparent_70%)]" />
        <Container className="relative py-10 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-emerald-300"><Icon name="HandCoins" size={15} /> Reyven Partner Program</p>
              <h1 className="mt-4 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[48px]">
                {top ? <>Earn up to <span className="text-emerald-300">{inr(top)}</span> for every shop you refer.</> : program.headline}
              </h1>
              <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed text-white/75">We give the demo, install the software and support the customer. You just introduce them.</p>
              <ul className="mt-6 grid gap-2.5 text-[15px]">
                {program.products.map((p) => <CheckItem key={p.id} dark>{p.name}: {perSaleText(p)}</CheckItem>)}
                <CheckItem dark>Withdraw from {inr(program.minWithdrawal)} to UPI or bank</CheckItem>
                <CheckItem dark>Free to apply. No documents needed.</CheckItem>
              </ul>
            </div>
            <div id="apply" className="scroll-mt-24 rounded-3xl bg-white p-6 text-rv-ink shadow-2xl md:p-8">
              <h2 className="text-xl font-semibold">Apply in 1 minute</h2>
              <p className="mb-5 mt-1 text-sm text-rv-slate">We call you within 1–2 working days.</p>
              <PartnerApplyForm types={program.types} source="partner-ads" />
            </div>
          </div>
        </Container>
      </section>
      <Section>
        <SectionHeading eyebrow="How it works" title="You bring the business. We do the rest." />
        <HowItWorks />
      </Section>
      {program.products.length > 0 && (
        <Section tone="soft">
          <SectionHeading eyebrow="Earnings calculator" title="See what you could earn." />
          <div className="mx-auto mt-10 max-w-5xl"><EarningsCalculator products={program.products} min={program.minWithdrawal} /></div>
        </Section>
      )}
      <Section>
        <SectionHeading title="Questions" />
        <div className="mx-auto mt-8 max-w-3xl"><FAQ items={items.slice(0, 6)} /></div>
        <div className="mt-10 text-center"><Button href="#apply" size="lg" arrow>Apply now — it’s free</Button></div>
      </Section>
    </>
  );
}
