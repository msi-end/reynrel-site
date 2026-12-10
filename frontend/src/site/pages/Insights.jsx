import React from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/Seo';
import { formatDate, useResource, useSite } from '../lib/data';
import { CtaBand, PageHero, PostCard } from '../components/blocks';
import { Breadcrumbs, Container, FAQ, PageLoading, Section, SectionHeading, SmartLink, breadcrumbLd, cx, faqLd } from '../components/ui';
import { SiteNotFound } from './Company';

function CategoryNav({ active }) {
  const { categories } = useSite();
  if (!categories.length) return null;
  const pill = (on) => cx('whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors', on ? 'border-rv-ink bg-rv-ink text-white' : 'border-rv-line bg-white text-rv-slate hover:text-rv-ink');
  return (
    <nav aria-label="Categories" className="rv-scroll-x -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
      <SmartLink href="/insights" className={pill(!active)}>All</SmartLink>
      {categories.map((c) => <SmartLink key={c.slug} href={`/insights/category/${c.slug}`} className={pill(active === c.slug)}>{c.name}</SmartLink>)}
    </nav>
  );
}

function PostGrid({ posts }) {
  if (!posts.length) return <p className="py-10 text-center text-rv-slate">New articles are on the way. In the meantime, <SmartLink href="/contact" className="text-rv-blue underline">ask us a question</SmartLink>.</p>;
  const [first, ...rest] = posts;
  return (
    <>
      <h2 className="sr-only">Articles</h2>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PostCard post={first} large />
        <div className="grid gap-6">{rest.slice(0, 2).map((p) => <PostCard key={p.id} post={p} />)}</div>
      </div>
      {rest.length > 2 && <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rest.slice(2).map((p) => <PostCard key={p.id} post={p} />)}</div>}
    </>
  );
}

export function InsightsIndex() {
  const { data: posts, loading } = useResource('/posts');
  const { settings } = useSite();
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Insights', href: '/insights' }];
  return (
    <>
      <Seo page="insights" title="Insights: Guides on Billing, Inventory and Business Software" path="/insights" noindex={!loading && !posts?.length}
        description="Practical articles for business owners on billing, inventory, consumption management, automation and using AI in small businesses."
        jsonLd={breadcrumbLd(base, crumbs)} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Insights" title={settings.pages?.insights?.h1 || 'Practical guides for running a business.'}
        text="Billing, inventory, consumption, automation and AI — explained for business owners, without jargon." />
      <Section className="!pt-10">
        <CategoryNav />
        <div className="mt-10">{loading ? <PageLoading /> : <PostGrid posts={posts || []} />}</div>
      </Section>
    </>
  );
}

export function CategoryPage() {
  const { slug } = useParams();
  const { data, loading } = useResource(`/categories/${slug}`);
  const { settings } = useSite();
  if (loading) return <PageLoading />;
  if (!data) return <SiteNotFound />;
  const { category, posts } = data;
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Insights', href: '/insights' }, { label: category.name, href: `/insights/category/${category.slug}` }];
  return (
    <>
      <Seo title={`${category.name} — Insights`} description={category.description || `Articles about ${category.name.toLowerCase()} from Reyven Technologies.`} path={`/insights/category/${category.slug}`}
        noindex={!posts.length} jsonLd={breadcrumbLd(base, crumbs)} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Insights" title={category.name} text={category.description} />
      <Section className="!pt-10">
        <CategoryNav active={category.slug} />
        <div className="mt-10"><PostGrid posts={posts} /></div>
      </Section>
    </>
  );
}

export function PostPage() {
  const { slug } = useParams();
  const { data: p, loading } = useResource(`/posts/${slug}`);
  const { settings, products } = useSite();
  if (loading) return <PageLoading />;
  if (!p) return <SiteNotFound />;
  const base = settings.seo?.siteUrl || '';
  const url = `${base}/insights/${p.slug}`;
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Insights', href: '/insights' }, ...(p.categories[0] ? [{ label: p.categories[0].name, href: `/insights/category/${p.categories[0].slug}` }] : []), { label: p.title, href: `/insights/${p.slug}` }];
  const abs = (u) => (!u ? undefined : /^https?:/.test(u) ? u : `${base}${u}`);
  const primary = products.filter((x) => x.tier === 'primary');
  return (
    <>
      <Seo title={p.seo?.title || p.title} description={p.seo?.description || p.excerpt} path={`/insights/${p.slug}`} canonical={p.seo?.canonical || undefined}
        image={p.seo?.ogImage || p.coverImage || undefined} noindex={p.seo?.noindex} type="article" publishedTime={p.publishedAt} modifiedTime={p.updatedAt}
        jsonLd={[{
          '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.excerpt, mainEntityOfPage: url,
          image: abs(p.coverImage) ? [abs(p.coverImage)] : undefined, datePublished: p.publishedAt, dateModified: p.updatedAt,
          author: p.author?.name && p.author.name !== settings.company?.name ? { '@type': 'Person', name: p.author.name, jobTitle: p.author.role || undefined } : { '@id': `${base}/#organization` },
          publisher: { '@id': `${base}/#organization` }, articleSection: p.categories[0]?.name, keywords: p.tags?.join(', ') || undefined,
          citation: p.references?.length ? p.references.map((r) => r.url) : undefined
        }, breadcrumbLd(base, crumbs), faqLd(p.faqs)]} />
      <article>
        <header className="border-b border-rv-line bg-white">
          <Container className="max-w-[860px] pb-12 pt-10 md:pt-14">
            <Breadcrumbs items={crumbs} />
            <h1 className="mt-8 text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-rv-ink md:text-[46px]">{p.title}</h1>
            {p.excerpt && <p className="mt-5 text-[19px] leading-relaxed text-rv-slate">{p.excerpt}</p>}
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-rv-muted">
              {p.author?.name && <span className="flex items-center gap-2">{p.author.avatar && <img src={p.author.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />}<span className="font-medium text-rv-ink">{p.author.name}</span>{p.author.role && <span>· {p.author.role}</span>}</span>}
              <span>{p.updatedAt && formatDate(p.updatedAt) !== formatDate(p.publishedAt) ? `Updated ${formatDate(p.updatedAt)}` : formatDate(p.publishedAt)}</span>
              <span>{p.readingMinutes} min read</span>
            </div>
          </Container>
        </header>
        {p.coverImage && <Container className="max-w-[1000px] pt-10"><img src={p.coverImage} alt={p.coverAlt || ''} className="w-full rounded-2xl border border-rv-line" fetchpriority="high" /></Container>}
        <Container className="grid max-w-[1100px] gap-12 py-14 lg:grid-cols-[1fr_240px]">
          <div className="min-w-0 max-w-[720px]">
            <div className="rv-prose" dangerouslySetInnerHTML={{ __html: p.contentHtml }} />
            {p.faqs?.length > 0 && <div className="mt-14"><h2 className="mb-6 text-[26px] font-semibold tracking-[-0.02em] text-rv-ink">Frequently asked questions</h2><FAQ items={p.faqs} /></div>}
            {p.references?.length > 0 && (
              <div className="mt-14 border-t border-rv-line pt-8">
                <h2 className="text-lg font-semibold text-rv-ink">References</h2>
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] text-rv-slate">
                  {p.references.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-rv-blue underline underline-offset-2">{r.title}</a></li>)}
                </ol>
              </div>
            )}
            {p.author?.bio && (
              <div className="mt-14 flex gap-4 rounded-2xl border border-rv-line bg-rv-soft p-6">
                {p.author.avatar && <img src={p.author.avatar} alt="" className="h-14 w-14 rounded-full object-cover" />}
                <div><p className="font-semibold text-rv-ink">{p.author.name}</p>{p.author.role && <p className="text-sm text-rv-muted">{p.author.role}</p>}<p className="mt-2 text-[15px] text-rv-slate">{p.author.bio}</p></div>
              </div>
            )}
            {p.tags?.length > 0 && <ul className="mt-10 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="rounded-full border border-rv-line px-3 py-1 text-[13px] text-rv-slate">#{t}</li>)}</ul>}
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-8">
              {p.toc?.length > 1 && (
                <nav aria-label="On this page">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-rv-muted">On this page</p>
                  <ul className="mt-3 space-y-2 text-[14px]">{p.toc.map((h) => <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}><a href={`#${h.id}`} className="text-rv-slate hover:text-rv-ink">{h.text}</a></li>)}</ul>
                </nav>
              )}
              {primary.length > 0 && (
                <div className="rounded-2xl border border-rv-line p-5">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-rv-muted">Our products</p>
                  <ul className="mt-3 space-y-2 text-[14px]">{primary.map((x) => <li key={x.id}><SmartLink href={x.href} hard={x.hard} className="font-medium text-rv-blue hover:underline">{x.name}</SmartLink></li>)}</ul>
                </div>
              )}
            </div>
          </aside>
        </Container>
      </article>
      {p.related?.length > 0 && (
        <Section tone="soft">
          <SectionHeading align="left" eyebrow="Keep reading" title="Related articles" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">{p.related.map((r) => <PostCard key={r.id} post={r} />)}</div>
        </Section>
      )}
      <CtaBand title="Talk to us about your business" text="If something in this article applies to you, we’re happy to discuss it — no obligation." primary="Book a Consultation" consult={{ type: 'consultation', source: `article-${p.slug}` }} />
    </>
  );
}
