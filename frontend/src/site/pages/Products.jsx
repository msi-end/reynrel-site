import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '../../components/Seo';
import { useResource, useSite, Redirect } from '../lib/data';
import { loadedCustomPage, preloadCustomPage } from '../../products/registry';
import SiteShell from '../components/SiteShell';
import ProductSections from '../product/Sections';
import { CtaBand, PageHero, ProductCard, ProductMini } from '../components/blocks';
import { Breadcrumbs, PageLoading, Section, breadcrumbLd, faqLd } from '../components/ui';
import { SiteNotFound } from './Company';

export function ProductsIndex() {
  const { products, settings } = useSite();
  const main = products.filter((p) => p.tier !== 'other');
  const other = products.filter((p) => p.tier === 'other');
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Products', href: '/products' }];
  return (
    <>
      <Seo page="products" title="Business Software Products" path="/products"
        description="BillingOS for billing and GST, OutletOS for salons, restaurants and cafés, DocGen and other business software from Reyven Technologies. Compare products and book a demo."
        jsonLd={[breadcrumbLd(base, crumbs), {
          '@context': 'https://schema.org', '@type': 'ItemList', name: 'Products',
          itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: p.external ? p.href : `${base}${p.href}`, name: p.name }))
        }]} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Products" title={settings.pages?.products?.h1 || 'Business software that fits how you work.'}
        text="Each product focuses on one core part of running a business. Use one, or combine them as you grow." />
      <Section tone="soft">
        <h2 className="sr-only">Main products</h2>
        <div className="grid gap-6 md:grid-cols-2">{main.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        {other.length > 0 && (
          <div className="mt-16">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-rv-muted">Other products</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">{other.map((p) => <ProductMini key={p.id} product={p} />)}</div>
          </div>
        )}
      </Section>
      <CtaBand title="Not sure which product fits?" text="Tell us how your business works. We’ll recommend the right product and modules." primary="Book a Consultation" consult={{ type: 'consultation', source: 'products-index' }} secondary={{ label: 'Contact us', to: '/contact' }} />
    </>
  );
}

function productLd(p, base) {
  if (p.schema?.type === 'none') return null;
  const url = `${base}/products/${p.slug}`;
  return {
    '@context': 'https://schema.org', '@type': p.schema?.type || 'SoftwareApplication', name: p.name, url,
    description: p.seo?.description || p.shortDescription,
    ...(p.schema?.type !== 'Product' ? { applicationCategory: p.schema?.applicationCategory || 'BusinessApplication', operatingSystem: p.schema?.operatingSystem || undefined } : {}),
    image: p.banner || p.thumbnail ? `${/^https?:/.test(p.banner || p.thumbnail) ? '' : base}${p.banner || p.thumbnail}` : undefined,
    brand: { '@type': 'Brand', name: 'Reyven Technologies' },
    publisher: { '@id': `${base}/#organization` }
  };
}

function CustomReactPage({ product }) {
  const page = product.destination?.page;
  const [Comp, setComp] = useState(() => loadedCustomPage(page));
  useEffect(() => {
    if (Comp) return;
    preloadCustomPage(page).then((C) => setComp(() => C));
  }, [page, Comp]);
  if (!Comp) return <PageLoading />;
  return <Comp product={product} />;
}

/** /products/:slug — CMS template, custom React page, custom HTML page or external URL. */
export function ProductRoute() {
  const { slug } = useParams();
  const { data: product, loading, error } = useResource(`/products/${slug}`);
  const { settings } = useSite();
  if (loading || (product === undefined && !error)) return <SiteShell><PageLoading /></SiteShell>;
  if (error) return <SiteShell><Section><p className="text-center text-rv-slate">We could not load this page. Please check your connection and try again.</p></Section></SiteShell>;
  if (!product) return <SiteShell><SiteNotFound /></SiteShell>;
  const d = product.destination || {};
  if (d.type === 'external' && d.url) return <Redirect to={d.url} status={302} />;
  if (d.type === 'html') return <Redirect to={`/products/${product.slug}`} status={302} />;

  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Products', href: '/products' }, { label: product.name, href: `/products/${product.slug}` }];
  const shell = product.shell || {};
  return (
    <SiteShell shell={shell}>
      <Seo title={product.seo?.title || product.name} description={product.seo?.description || product.shortDescription} path={`/products/${product.slug}`}
        canonical={product.seo?.canonical || undefined} image={product.seo?.ogImage || product.banner || undefined} keywords={product.seo?.keywords} noindex={product.seo?.noindex}
        jsonLd={[productLd(product, base), breadcrumbLd(base, crumbs), faqLd(product.faqs)]} />
      {d.type === 'react'
        ? <CustomReactPage product={product} />
        : <ProductSections product={{ ...product, breadcrumbs: <Breadcrumbs items={crumbs} /> }} />}
    </SiteShell>
  );
}
