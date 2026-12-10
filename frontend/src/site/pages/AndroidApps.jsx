import React from 'react';
import Seo from '../../components/Seo';
import { HttpStatus, useResource, useSite } from '../lib/data';
import { CtaBand, PageHero } from '../components/blocks';
import { Badge, Breadcrumbs, Button, Card, Icon, Img, PageLoading, Section, breadcrumbLd } from '../components/ui';

// Companion Android apps (Admin → Android apps). Only apps marked "Show on the website" appear.
// No ratings or download counts are shown: those belong to Google Play, where they are verified.
export default function AndroidApps() {
  const { settings, products } = useSite();
  const { data: apps, loading } = useResource('/apps');
  const base = settings.seo?.siteUrl || '';
  const crumbs = [{ label: 'Home', href: '/' }, { label: 'Android apps', href: '/android-apps' }];
  if (loading) return <PageLoading />;
  const list = apps || [];
  const productOf = (id) => products.find((p) => p.id === id);
  const ld = list.map((a) => ({
    '@context': 'https://schema.org', '@type': 'MobileApplication', name: a.name, operatingSystem: 'Android',
    applicationCategory: 'BusinessApplication', description: a.shortDescription || undefined,
    ...(a.playStoreUrl ? { installUrl: a.playStoreUrl, downloadUrl: a.playStoreUrl } : {}),
    ...(a.version ? { softwareVersion: a.version } : {}),
    publisher: { '@type': 'Organization', name: settings.company?.name }
  }));
  return (
    <>
      {!list.length && <HttpStatus code={404} />}
      <Seo page="android-apps" title="Android Apps" path="/android-apps" noindex={!list.length}
        description="Android companion apps from Reyven Technologies for our business software."
        jsonLd={[breadcrumbLd(base, crumbs), ...ld]} />
      <PageHero breadcrumbs={<Breadcrumbs items={crumbs} />} eyebrow="Android apps" title="Our software, on your phone."
        text="Companion Android apps that work with our business software." />
      <Section tone="soft">
        {list.length ? (
          <div className="grid gap-6 md:grid-cols-2">
            {list.map((a) => {
              const product = a.product && productOf(Array.isArray(a.product) ? a.product[0] : a.product);
              return (
                <Card key={a.id} className="flex flex-col p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    {a.icon ? <Img src={a.icon} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl border border-rv-line object-cover" />
                      : <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rv-blue-soft text-rv-blue"><Icon name="Smartphone" /></span>}
                    <div>
                      <h2 className="text-xl font-semibold text-rv-ink">{a.name}</h2>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {a.category && <Badge tone="gray">{a.category}</Badge>}
                        {a.version && <Badge tone="gray">v{a.version}</Badge>}
                      </div>
                    </div>
                  </div>
                  {a.shortDescription && <p className="mt-5 text-rv-slate">{a.shortDescription}</p>}
                  {a.fullDescriptionHtml && <div className="rv-prose mt-4 text-[15px]" dangerouslySetInnerHTML={{ __html: a.fullDescriptionHtml }} />}
                  {a.screenshots?.length > 0 && (
                    <div className="-mx-1 mt-6 flex gap-3 overflow-x-auto px-1 pb-2">
                      {a.screenshots.map((s, i) => <Img key={i} src={s.src} alt={s.alt || `${a.name} screenshot ${i + 1}`} className="h-64 w-auto shrink-0 rounded-xl border border-rv-line" />)}
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    {a.playStoreUrl && <Button href={a.playStoreUrl} target="_blank" rel="noopener noreferrer" arrow>Get it on Google Play</Button>}
                    {product && <Button to={product.href} variant="outline">About {product.name}</Button>}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : <p className="text-center text-rv-slate">No apps are listed right now.</p>}
      </Section>
      <CtaBand />
    </>
  );
}
