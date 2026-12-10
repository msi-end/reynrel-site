import React from 'react';
import Seo from '../../../components/Seo';
import { useSettings } from '../../../site/lib/data';
import { Breadcrumbs, Container } from '../../../site/components/ui';

/** The contact email from Admin → General settings. */
export function ContactEmail() {
  const email = useSettings().contact?.email;
  return email ? <a href={`mailto:${email}`}>{email}</a> : <a href="/contact">our contact page</a>;
}

export default function LegalPageLayout({ title, lastUpdated, description, path, children }) {
  return (
    <>
      {description && path && <Seo title={title} description={description} path={path} />}
      <section className="border-b border-rv-line bg-rv-soft">
        <Container className="py-14 md:py-20"><div className="mx-auto max-w-3xl">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title, href: path }]} />
          <h1 className="mt-6 text-[34px] font-semibold tracking-[-0.03em] text-rv-ink md:text-[44px]">{title}</h1>
          <p className="mt-3 text-sm text-rv-muted">Last updated: {lastUpdated}</p>
        </div></Container>
      </section>
      <Container className="py-12 md:py-16">
        <div className="rv-prose mx-auto max-w-3xl">{children}</div>
      </Container>
    </>
  );
}

/** The phone number from Admin → General settings. */
export function ContactPhone() {
  const phone = useSettings().contact?.phone;
  return phone ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> : <a href="/contact">our contact page</a>;
}

export function ContactAddress() {
  return useSettings().contact?.address || 'Guwahati, Assam, India';
}
