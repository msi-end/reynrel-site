import React from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Mockup } from './Mockups';
import { useConsult } from './ConsultModal';
import { formatDate } from '../lib/data';
import { Badge, Button, CheckItem, Container, Icon, Img, SmartLink, cx } from './ui';

/** Product image: uploaded thumbnail/banner, else the built-in interface illustration. */
export function ProductVisual({ product, image, alt, scale = 'card' }) {
  const src = image ?? product.thumbnail;
  if (src) return <Img src={src} alt={alt || `${product.name} screenshot`} className="h-full w-full object-cover object-top" />;
  if (!product.visual) return <div className="flex h-full items-center justify-center text-rv-blue/60"><Icon name={product.icon} size={56} strokeWidth={1.25} /></div>;
  return (
    <div className={cx('absolute left-6 top-6 origin-top-left transition-transform duration-300', scale === 'card' ? 'w-[640px] scale-[0.62] group-hover:scale-[0.635]' : 'w-[640px] scale-[0.5]')} aria-hidden="true">
      <Mockup name={product.visual} />
    </div>
  );
}

const ProductLinkLabel = ({ p }) => (p.external ? <>Visit {p.name} <ExternalLink size={15} /></> : <>Explore {p.name} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></>);

export function ProductCard({ product: p, className, featuresLimit = 6 }) {
  return (
    <article className={cx('group flex flex-col overflow-hidden rounded-2xl border border-rv-line bg-white shadow-[0_1px_2px_rgba(18,24,51,.04)] transition-shadow duration-200 hover:shadow-[0_24px_48px_-24px_rgba(18,24,51,.22)]', className)}>
      <div className="relative h-[210px] overflow-hidden border-b border-rv-line bg-gradient-to-b from-rv-soft to-white">
        <ProductVisual product={p} />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-center gap-2 text-[13px] font-medium text-rv-muted">
          {p.logo ? <img src={p.logo} alt="" className="h-4 w-4 object-contain" /> : <Icon name={p.icon} size={16} className="text-rv-blue" />}{p.category}
        </div>
        <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-rv-ink">{p.name}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-rv-slate">{p.shortDescription}</p>
        {p.features?.length > 0 && (
          <ul className="mt-5 grid gap-2.5 text-[14.5px] text-rv-ink sm:grid-cols-2">
            {p.features.slice(0, featuresLimit).map((f) => (
              <CheckItem key={f.title} muted={f.status === 'planned'}>
                <span className={f.status === 'planned' ? 'text-rv-muted' : undefined}>{f.title}</span>
                {f.status === 'planned' && <Badge tone="amber" className="ml-1.5 !px-1.5 !py-0 text-[10.5px]">In development</Badge>}
              </CheckItem>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-7">
          <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className="inline-flex items-center gap-1.5 text-[15px] font-medium text-rv-blue hover:text-rv-blue-dark">
            <ProductLinkLabel p={p} />
          </SmartLink>
        </div>
      </div>
    </article>
  );
}

/** Compact product row used for "Other products" and related products. */
export function ProductMini({ product: p }) {
  return (
    <SmartLink href={p.href} hard={p.hard} newTab={p.newTab} className="group flex items-start gap-4 rounded-2xl border border-rv-line bg-white p-5 transition-shadow hover:shadow-[0_16px_32px_-20px_rgba(18,24,51,.25)]">
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-rv-line bg-rv-soft text-rv-blue">
        {p.logo ? <img src={p.logo} alt="" className="h-6 w-6 object-contain" /> : <Icon name={p.icon} size={20} />}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-semibold text-rv-ink">{p.name}{p.external && <ExternalLink size={13} className="text-rv-muted" />}</span>
        <span className="mt-1 block text-[14.5px] leading-relaxed text-rv-slate">{p.shortDescription}</span>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">{p.external ? 'Visit' : 'Learn more'} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
      </span>
    </SmartLink>
  );
}

export function ServiceCard({ service: s }) {
  return (
    <SmartLink href={s.href} className="group flex h-full flex-col rounded-2xl border border-rv-line bg-white p-6 transition-shadow hover:shadow-[0_16px_32px_-20px_rgba(18,24,51,.25)] md:p-7">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-rv-line bg-white text-rv-blue"><Icon name={s.icon} size={20} /></span>
      <h3 className="mt-5 text-[17px] font-semibold text-rv-ink">{s.name}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-rv-slate">{s.summary}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-rv-blue">Learn more <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
    </SmartLink>
  );
}

export function PostCard({ post: p, large }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-rv-line bg-white">
      <SmartLink href={`/insights/${p.slug}`} className="flex h-full flex-col">
        <div className={cx('relative overflow-hidden border-b border-rv-line bg-gradient-to-br from-rv-blue-soft via-white to-rv-violet-soft', large ? 'aspect-[16/8]' : 'aspect-[16/9]')}>
          {p.coverImage ? <Img src={p.coverImage} alt={p.coverAlt || ''} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
            : <div className="flex h-full items-center justify-center p-8 text-center text-[15px] font-semibold text-rv-ink/70">{p.categories?.[0]?.name || 'Insights'}</div>}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-rv-muted">
            {p.categories?.[0] && <span className="font-medium text-rv-blue">{p.categories[0].name}</span>}
            <span>{formatDate(p.publishedAt)}</span><span>{p.readingMinutes} min read</span>
          </div>
          <h3 className={cx('mt-3 font-semibold tracking-[-0.015em] text-rv-ink group-hover:text-rv-blue', large ? 'text-[24px] leading-snug' : 'text-[18px] leading-snug')}>{p.title}</h3>
          {p.excerpt && <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-rv-slate">{p.excerpt}</p>}
        </div>
      </SmartLink>
    </article>
  );
}

export function PageHero({ eyebrow, title, text, children, breadcrumbs, align = 'center' }) {
  return (
    <section className="relative overflow-hidden border-b border-rv-line bg-white">
      <div className="rv-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]" />
      <Container className={cx('relative pb-16 pt-12 md:pb-20 md:pt-16', align === 'center' && 'text-center')}>
        {breadcrumbs && <div className={cx('mb-8', align === 'center' && 'flex justify-center')}>{breadcrumbs}</div>}
        <div className={cx('max-w-[760px]', align === 'center' && 'mx-auto')}>
          {eyebrow && <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-blue">{eyebrow}</p>}
          <h1 className="mt-3 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-rv-ink md:text-[52px]">{title}</h1>
          {text && <p className="mt-5 text-[18px] leading-relaxed text-rv-slate">{text}</p>}
          {children}
        </div>
      </Container>
    </section>
  );
}

// Dark closing call to action used at the bottom of most pages.
export function CtaBand({ title = 'Let’s build better business operations together.', text = 'Tell us about your business. We’ll help you find the right software or build what you need.', primary = 'Contact Our Team', primaryTo = '/contact', secondary = { label: 'Explore Products', to: '/products' }, consult }) {
  const c = useConsult();
  return (
    <section className="bg-white py-20 md:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-rv-night px-6 py-14 text-center md:px-16 md:py-20">
          <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(600px_240px_at_50%_0%,rgb(var(--rv-blue)/.35),transparent_70%)]" />
          <div className="relative mx-auto max-w-[640px]">
            <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.025em] text-white md:text-[40px]">{title}</h2>
            {text && <p className="mt-4 text-lg leading-relaxed text-white/70">{text}</p>}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {consult ? <Button size="lg" variant="light" onClick={() => c.open(consult)}>{primary}</Button> : <Button size="lg" variant="light" to={primaryTo}>{primary}</Button>}
              {secondary && <Button size="lg" variant="outline-dark" to={secondary.to}>{secondary.label}</Button>}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
