import { APP_SCHEMA, CATEGORY_SCHEMA, DEFAULT_SECTION_ORDER, POST_SCHEMA, PRODUCT_SCHEMA, REDIRECT_SCHEMA, SERVICE_SCHEMA } from '@shared/cms-schema.js';

const blankSections = () => DEFAULT_SECTION_ORDER.filter((t) => ['hero', 'intro', 'capabilities', 'features', 'benefits', 'useCases', 'pricing', 'faq', 'cta', 'related'].includes(t))
  .map((type) => ({ id: Math.random().toString(36).slice(2, 10), type, enabled: true, ...(type === 'pricing' ? { mode: 'inquiry' } : {}) }));

// Admin content collections. Each gets a list page (/admin/<key>) and an editor (/admin/<key>/<id|new>).
export const COLLECTIONS = {
  products: {
    label: 'Products', single: 'product', perm: 'products', schema: PRODUCT_SCHEMA, titleKey: 'name', reorder: true,
    text: 'Products shown on the website. Pages can be built here (CMS), or point to a custom React/HTML page or an external site.',
    columns: [['category', 'Category'], ['tier', 'Placement'], ['destination', 'Page type']],
    preview: (x) => (x.destination?.type === 'external' ? x.destination.url : `/products/${x.slug}`),
    blank: () => ({ status: 'draft', tier: 'standard', destination: { type: 'cms' }, shell: { header: true, footer: true, headerTheme: 'light', footerTheme: 'dark' }, sections: blankSections(), schema: { type: 'SoftwareApplication', applicationCategory: 'BusinessApplication' } })
  },
  services: {
    label: 'Services', single: 'service', perm: 'services', schema: SERVICE_SCHEMA, titleKey: 'name', reorder: true,
    text: 'Services listed on the website. Inactive services are hidden everywhere.',
    columns: [['summary', 'Summary']],
    preview: (x) => x.destinationUrl || `/services/${x.slug}`,
    blank: () => ({ status: 'inactive' })
  },
  posts: {
    label: 'Insights (blog)', single: 'article', perm: 'posts', schema: POST_SCHEMA, titleKey: 'title',
    text: 'Articles must be fact-checked before they can be published or scheduled.',
    columns: [['publishAt', 'Publish date'], ['factChecked', 'Fact-checked']],
    preview: (x) => `/insights/${x.slug}`,
    blank: () => ({ status: 'draft', author: { name: 'Reyven Technologies Team' } })
  },
  categories: {
    label: 'Categories', single: 'category', perm: 'categories', schema: CATEGORY_SCHEMA, titleKey: 'name', reorder: true,
    text: 'Insight categories. Category pages appear once they have a published article.',
    columns: [['description', 'Description']],
    preview: (x) => `/insights/category/${x.slug}`,
    blank: () => ({})
  },
  apps: {
    label: 'Android apps (ASO)', single: 'app', perm: 'apps', schema: APP_SCHEMA, titleKey: 'name', reorder: true,
    text: 'Store listing content for your Android apps, kept within Google Play limits. Only enabled apps appear on /android-apps.',
    columns: [['category', 'Category'], ['enabled', 'On website']],
    preview: () => '/android-apps',
    blank: () => ({ enabled: false })
  },
  redirects: {
    label: 'Redirects', single: 'redirect', perm: 'redirects', schema: REDIRECT_SCHEMA, titleKey: 'from',
    text: 'Send old URLs to new pages. Use 301 for permanent moves so search engines transfer rankings.',
    columns: [['to', 'To'], ['code', 'Type'], ['hits', 'Hits']],
    blank: () => ({ code: '301', enabled: true })
  }
};
