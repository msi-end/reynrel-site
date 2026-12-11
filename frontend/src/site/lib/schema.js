// Organization structured data (schema.org), shared by the home, about and contact pages.
export function organizationLd(settings) {
  const base = settings.seo?.siteUrl || '';
  const c = settings.contact || {};
  return {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${base}/#organization`,
    name: settings.company?.name, legalName: settings.company?.legalName || undefined, url: `${base}/`, logo: `${base}/assets/brand/reyven-logo.png`,
    description: settings.company?.description || undefined, email: c.email || undefined, telephone: c.phone || undefined,
    address: c.address ? { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: c.city || undefined, addressRegion: c.region || undefined, postalCode: c.postalCode || undefined, addressCountry: c.country || 'IN' } : undefined,
    areaServed: (settings.seo?.serviceAreas || []).length ? settings.seo.serviceAreas : undefined,
    sameAs: [...Object.values(settings.social || {}).filter(Boolean), ...(settings.seo?.sameAs || [])]
  };
}
