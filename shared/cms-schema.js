// Content schemas shared by the admin panel (form generation) and the backend (validation).
// One definition per content type, so a field added here appears in the admin form and is
// accepted by the API at the same time.
//
// Field types:
//   text, textarea, markdown, number, bool, select, url, slug, image, color, icon,
//   strings (list of text), list (list of objects: `fields`), group (object: `fields`),
//   sections (product page sections, see SECTION_TYPES), refs (list of ids from a collection)

const t = (key, label, o = {}) => ({ key, type: 'text', label, max: 200, ...o });
const ta = (key, label, o = {}) => ({ key, type: 'textarea', label, max: 2000, ...o });
const md = (key, label, o = {}) => ({ key, type: 'markdown', label, max: 60000, ...o });
const strings = (key, label, o = {}) => ({ key, type: 'strings', label, max: 300, maxItems: 40, ...o });
const list = (key, label, fields, o = {}) => ({ key, type: 'list', label, fields, maxItems: 40, ...o });
const group = (key, label, fields, o = {}) => ({ key, type: 'group', label, fields, ...o });
const sel = (key, label, options, o = {}) => ({ key, type: 'select', label, options, ...o });
const bool = (key, label, o = {}) => ({ key, type: 'bool', label, ...o });
const url = (key, label, o = {}) => ({ key, type: 'url', label, max: 500, ...o });
const img = (key, label, o = {}) => ({ key, type: 'image', label, max: 500, ...o });
const num = (key, label, o = {}) => ({ key, type: 'number', label, ...o });
const icon = (key = 'icon', label = 'Icon') => ({ key, type: 'icon', label, max: 40 });
const color = (key, label, o = {}) => ({ key, type: 'color', label, ...o });

export const FEATURE_STATUS = [['available', 'Available'], ['planned', 'In development']];

const titled = [t('title', 'Title', { required: true }), ta('description', 'Description', { max: 600 })];
const titledIcon = [icon(), ...titled];
const problemItem = [...titled, ta('solution', 'How the product fixes it', { max: 300, help: 'Optional. Shown under the problem as the fix.' })];
const shortIcon = [icon(), t('title', 'Text', { required: true, max: 80 })];

// ---------- Product page sections ----------
// Sections without their own content (industries, screenshots, benefits, use cases, FAQs,
// related) read the product's fields of the same name.
export const SECTION_TYPES = {
  hero: {
    label: 'Product hero',
    fields: [t('eyebrow', 'Eyebrow'), t('title', 'Headline', { max: 160 }), ta('text', 'Supporting text', { max: 500 }), strings('points', 'Key points', { maxItems: 4, max: 80 }),
      sel('visual', 'Visual', 'MOCKUPS', { help: 'Shown when the product has no banner image.' })]
  },
  overview: {
    label: 'How it works (diagram)',
    fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }),
      t('inputsLabel', 'Left column heading', { max: 40, help: 'Default: “You do”.' }), list('inputs', 'What the team does', titledIcon, { maxItems: 4 }),
      t('outputsLabel', 'Right column heading', { max: 40, help: 'Default: “<product> does the rest”.' }), list('outputs', 'What the product does', titledIcon, { maxItems: 5 }),
      list('notes', 'Good to know (badges under the diagram)', shortIcon, { maxItems: 4 })]
  },
  intro: { label: 'Product introduction', fields: [t('title', 'Title'), md('body', 'Body (Markdown)', { max: 8000, help: 'Defaults to the full description.' })] },
  industries: { label: 'Target business categories', uses: 'industries', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 })] },
  problems: { label: 'Problems solved', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('items', 'Problems', problemItem)] },
  capabilities: { label: 'Key capabilities', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('items', 'Capabilities', titledIcon)] },
  features: {
    label: 'Detailed features',
    fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('groups', 'Feature groups', [
      t('title', 'Title', { required: true }), ta('description', 'Description', { max: 800 }), strings('points', 'Points', { maxItems: 8 }),
      sel('status', 'Status', FEATURE_STATUS), img('image', 'Screenshot (optional)'), t('imageAlt', 'Screenshot alt text'),
      sel('visual', 'Illustration when no screenshot', 'MOCKUPS')
    ], { maxItems: 12 })]
  },
  howItWorks: { label: 'How it works', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('steps', 'Steps', titledIcon, { maxItems: 8 })] },
  workflow: { label: 'Workflow explanation', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('steps', 'Steps', titledIcon, { maxItems: 8 })] },
  screenshots: { label: 'Product screenshots', uses: 'screenshots', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 })] },
  benefits: { label: 'Benefits', uses: 'benefits', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), strings('extras', 'Also included', { maxItems: 8 })] },
  useCases: { label: 'Industry use cases', uses: 'useCases', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 })] },
  roadmap: { label: 'In development', fields: [t('title', 'Title'), ta('text', 'Text', { max: 800 }), list('items', 'Planned capabilities', titled, { maxItems: 8 })] },
  integrations: { label: 'Integrations', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300 }), list('items', 'Integrations', titled)] },
  security: { label: 'Security & data handling', fields: [t('title', 'Title'), ta('subtitle', 'Subtitle', { max: 300, help: 'Only list measures that are actually in the product.' }), list('items', 'Measures', titled)] },
  pricing: {
    label: 'Pricing',
    fields: [t('title', 'Title'), ta('text', 'Text', { max: 600 }), sel('mode', 'Mode', [['inquiry', 'Pricing on request'], ['plans', 'Show plans']]),
      list('plans', 'Plans', [t('name', 'Plan name', { required: true }), t('price', 'Price', { max: 40 }), t('period', 'Period', { max: 40 }), ta('description', 'Description', { max: 300 }), strings('features', 'Included', { maxItems: 12 }), bool('highlight', 'Highlight')], { maxItems: 4 })]
  },
  faq: { label: 'FAQs', uses: 'faqs', fields: [t('title', 'Title')] },
  proof: {
    label: 'Customer proof',
    fields: [t('title', 'Title'), list('items', 'Testimonials (real customers only)', [ta('quote', 'Quote', { required: true, max: 600 }), t('name', 'Name', { required: true }), t('role', 'Role'), t('company', 'Company')], { maxItems: 6 })]
  },
  cta: { label: 'Lead generation CTA', fields: [t('title', 'Title'), ta('text', 'Text', { max: 400 }), t('buttonLabel', 'Button label', { max: 40 })] },
  related: { label: 'Related products', fields: [t('title', 'Title')] }
};

export const DEFAULT_SECTION_ORDER = ['hero', 'overview', 'intro', 'industries', 'problems', 'capabilities', 'features', 'howItWorks', 'workflow', 'screenshots', 'benefits', 'useCases', 'roadmap', 'integrations', 'security', 'pricing', 'faq', 'proof', 'cta', 'related'];

// ---------- Collections ----------
export const PRODUCT_CATEGORIES = ['Billing Software', 'Consumption Management', 'Document Management', 'Construction Management', 'Other Business Software'];

export const PRODUCT_SCHEMA = {
  label: 'Product',
  fields: [
    // Basics
    t('name', 'Product name', { required: true, max: 80, tab: 'Basics' }),
    { key: 'slug', type: 'slug', label: 'Slug', from: 'name', required: true, tab: 'Basics', help: 'URL: /products/<slug>' },
    t('tagline', 'Tagline', { max: 120, tab: 'Basics' }),
    ta('shortDescription', 'Short description', { max: 300, required: true, tab: 'Basics', help: 'Used on product cards and in menus.' }),
    md('fullDescription', 'Full description (Markdown)', { max: 8000, tab: 'Basics' }),
    sel('category', 'Category', PRODUCT_CATEGORIES, { tab: 'Basics', required: true }),
    sel('tier', 'Placement', [['primary', 'Primary (homepage spotlight)'], ['standard', 'Standard'], ['other', 'Other products']], { tab: 'Basics' }),
    sel('status', 'Status', [['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']], { tab: 'Basics' }),
    num('order', 'Display order', { tab: 'Basics', min: 0, max: 9999 }),
    icon('icon', 'Menu icon'),
    // Content
    list('benefits', 'Main benefits', titledIcon, { tab: 'Content', maxItems: 8 }),
    list('features', 'Features (cards)', [t('title', 'Feature', { required: true }), sel('status', 'Status', FEATURE_STATUS)], { tab: 'Content', maxItems: 12 }),
    list('useCases', 'Use cases', titledIcon, { tab: 'Content', maxItems: 8 }),
    list('industries', 'Target industries', titledIcon, { tab: 'Content', maxItems: 8 }),
    list('faqs', 'FAQs', [t('q', 'Question', { required: true, max: 200 }), ta('a', 'Answer', { required: true, max: 1500 })], { tab: 'Content', maxItems: 20 }),
    // Media
    img('logo', 'Product logo', { tab: 'Media' }),
    img('thumbnail', 'Thumbnail (cards)', { tab: 'Media' }),
    img('banner', 'Banner image (hero)', { tab: 'Media' }),
    t('bannerAlt', 'Banner alt text', { tab: 'Media' }),
    sel('visual', 'Built-in illustration (when no image)', 'MOCKUPS', { tab: 'Media' }),
    list('screenshots', 'Screenshots', [img('src', 'Image', { required: true }), t('alt', 'Alt text', { required: true }), t('caption', 'Caption')], { tab: 'Media', maxItems: 16 }),
    list('videos', 'Videos', [url('url', 'YouTube or video URL', { required: true }), t('title', 'Title')], { tab: 'Media', maxItems: 6 }),
    // Page
    { key: 'sections', type: 'sections', label: 'Page sections', tab: 'Page' },
    // Destination & shell
    group('destination', 'Destination', [
      sel('type', 'Page type', [['cms', 'CMS page (built from these fields)'], ['react', 'Custom React page'], ['html', 'Custom HTML page'], ['external', 'External URL / subdomain']]),
      t('page', 'Custom page', { max: 80, help: 'Folder name under frontend/src/products (React or HTML).', showIf: ['type', ['react', 'html']] }),
      url('url', 'External URL', { help: 'e.g. https://docgen.reyven.in', showIf: ['type', ['external']] }),
      bool('newTab', 'Open external URL in a new tab', { showIf: ['type', ['external']] })
    ], { tab: 'Destination' }),
    group('cta', 'Primary call to action', [t('label', 'Button text', { max: 40 }), url('url', 'Button link', { help: 'Leave empty to open the demo request form.' })], { tab: 'Destination' }),
    group('shell', 'Header & footer', [
      bool('header', 'Use global header'), bool('footer', 'Use global footer'),
      sel('headerTheme', 'Header theme', [['light', 'Light'], ['dark', 'Dark']]), sel('footerTheme', 'Footer theme', [['dark', 'Dark'], ['light', 'Light']]),
      color('primary', 'Product primary colour'), color('accent', 'Product accent colour'),
      img('logo', 'Custom header logo'),
      list('nav', 'Custom navigation links (replace the main menu)', [t('label', 'Label', { required: true, max: 40 }), url('href', 'Link', { required: true })], { maxItems: 8 })
    ], { tab: 'Destination' }),
    // SEO
    group('seo', 'SEO', [
      t('title', 'SEO title', { max: 70 }), ta('description', 'Meta description', { max: 170 }), t('keywords', 'Keywords', { max: 300 }),
      url('canonical', 'Canonical URL', { help: 'Leave empty to use the page URL.' }), img('ogImage', 'Open Graph image'), bool('noindex', 'Hide from search engines')
    ], { tab: 'SEO' }),
    group('schema', 'Structured data', [
      sel('type', 'Schema type', [['SoftwareApplication', 'SoftwareApplication'], ['Product', 'Product'], ['none', 'None']]),
      t('applicationCategory', 'Application category', { max: 60, help: 'e.g. BusinessApplication' }),
      t('operatingSystem', 'Operating system', { max: 80, help: 'e.g. Windows, Android, Web' })
    ], { tab: 'SEO' })
  ]
};

export const SERVICE_SCHEMA = {
  label: 'Service',
  fields: [
    t('name', 'Service name', { required: true, max: 80, tab: 'Basics' }),
    { key: 'slug', type: 'slug', label: 'Slug', from: 'name', required: true, tab: 'Basics', help: 'URL: /services/<slug>' },
    ta('summary', 'Short description', { required: true, max: 300, tab: 'Basics' }),
    md('description', 'Full description (Markdown)', { max: 10000, tab: 'Basics' }),
    icon('icon', 'Icon'),
    img('image', 'Image', { tab: 'Basics' }),
    sel('status', 'Status', [['active', 'Active'], ['inactive', 'Inactive']], { tab: 'Basics' }),
    num('order', 'Display order', { tab: 'Basics', min: 0, max: 9999 }),
    list('features', 'What is included', titled, { tab: 'Content', maxItems: 12 }),
    group('delivery', 'Delivery information', [ta('overview', 'How we deliver', { max: 800 }), list('steps', 'Process', titled, { maxItems: 8 }), t('timeline', 'Typical timeline', { max: 120, help: 'Only if you are confident about it.' })], { tab: 'Content' }),
    list('faqs', 'FAQs', [t('q', 'Question', { required: true }), ta('a', 'Answer', { required: true, max: 1500 })], { tab: 'Content', maxItems: 12 }),
    group('cta', 'Call to action', [t('label', 'Button text', { max: 40 }), url('url', 'Button link', { help: 'Leave empty to open the enquiry form.' })], { tab: 'Content' }),
    url('destinationUrl', 'Destination URL', { tab: 'Content', help: 'Optional. Cards link here instead of the service page.' }),
    group('seo', 'SEO', [t('title', 'SEO title', { max: 70 }), ta('description', 'Meta description', { max: 170 }), bool('noindex', 'Hide from search engines')], { tab: 'SEO' })
  ]
};

export const POST_SCHEMA = {
  label: 'Article',
  fields: [
    t('title', 'Title', { required: true, max: 140, tab: 'Article' }),
    { key: 'slug', type: 'slug', label: 'Slug', from: 'title', required: true, tab: 'Article', help: 'URL: /insights/<slug>' },
    ta('excerpt', 'Excerpt', { max: 320, tab: 'Article' }),
    md('content', 'Content (Markdown)', { max: 80000, tab: 'Article', rows: 24 }),
    img('coverImage', 'Cover image', { tab: 'Article' }),
    t('coverAlt', 'Cover alt text', { tab: 'Article' }),
    { key: 'categories', type: 'refs', label: 'Categories', collection: 'categories', tab: 'Article' },
    { key: 'tags', type: 'strings', label: 'Tags', max: 40, maxItems: 15, tab: 'Article' },
    sel('status', 'Status', [['draft', 'Draft'], ['review', 'In review'], ['scheduled', 'Scheduled'], ['published', 'Published']], { tab: 'Publishing' }),
    { key: 'publishAt', type: 'datetime', label: 'Publish date', tab: 'Publishing', help: 'For scheduled articles: goes live at this time.' },
    group('author', 'Author', [t('name', 'Name', { max: 80 }), t('role', 'Role', { max: 80 }), ta('bio', 'Bio', { max: 400 }), img('avatar', 'Photo')], { tab: 'Publishing' }),
    bool('factChecked', 'Fact-checked and approved for publishing', { tab: 'Publishing', help: 'Required before an article can be published.' }),
    list('references', 'References', [t('title', 'Title', { required: true }), url('url', 'URL', { required: true })], { tab: 'Publishing', maxItems: 20 }),
    list('faqs', 'FAQs', [t('q', 'Question', { required: true }), ta('a', 'Answer', { required: true, max: 1200 })], { tab: 'Publishing', maxItems: 10 }),
    group('seo', 'SEO', [t('title', 'SEO title', { max: 70 }), ta('description', 'Meta description', { max: 170 }), url('canonical', 'Canonical URL'), img('ogImage', 'Open Graph image'), bool('noindex', 'Hide from search engines')], { tab: 'SEO' })
  ]
};

export const CATEGORY_SCHEMA = {
  label: 'Category',
  fields: [t('name', 'Name', { required: true, max: 60 }), { key: 'slug', type: 'slug', label: 'Slug', from: 'name', required: true }, ta('description', 'Description', { max: 300 }), num('order', 'Order', { min: 0, max: 999 })]
};

export const APP_SCHEMA = {
  label: 'Android app',
  fields: [
    t('name', 'App name', { required: true, max: 50 }),
    ta('shortDescription', 'Short description', { max: 80, help: 'Play Store limit: 80 characters.' }),
    md('fullDescription', 'Full description', { max: 4000, help: 'Play Store limit: 4,000 characters.' }),
    t('keywords', 'Keywords', { max: 300, help: 'For your ASO research; Google Play has no keyword field.' }),
    img('icon', 'App icon (512×512)'),
    img('featureGraphic', 'Feature graphic (1024×500)'),
    list('screenshots', 'Screenshots', [img('src', 'Image', { required: true }), t('alt', 'Alt text')], { maxItems: 8 }),
    url('playStoreUrl', 'Google Play URL'),
    t('category', 'App category', { max: 60 }),
    t('version', 'Version', { max: 30 }),
    { key: 'product', type: 'refs', label: 'Related product', collection: 'products', single: true },
    bool('enabled', 'Show on the website'),
    num('order', 'Order', { min: 0, max: 999 })
  ]
};

export const REDIRECT_SCHEMA = {
  label: 'Redirect',
  fields: [
    t('from', 'From path', { required: true, max: 300, help: 'e.g. /old-page' }),
    url('to', 'To', { required: true }),
    sel('code', 'Type', [['301', '301 Permanent'], ['302', '302 Temporary']]),
    bool('enabled', 'Enabled'),
    t('note', 'Note', { max: 200 })
  ]
};

export const ROLES = {
  admin: { label: 'Administrator', can: ['*'] },
  editor: { label: 'Content editor', can: ['dashboard', 'products', 'services', 'posts', 'categories', 'media', 'apps', 'pages', 'redirects'] },
  sales: { label: 'Sales', can: ['dashboard', 'leads', 'leads.export', 'partners'] }
};

export const LEAD_STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['follow-up', 'Follow-up'], ['converted', 'Converted'], ['lost', 'Lost']];
export const LEAD_TYPES = [['general', 'General enquiry'], ['product', 'Product demo'], ['service', 'Service enquiry'], ['consultation', 'Consultation'], ['partner', 'Partner inquiry']];

export function can(role, perm) {
  const r = ROLES[role];
  if (!r) return false;
  return r.can.includes('*') || r.can.includes(perm);
}

// ---------- Site settings (Admin → Settings pages) ----------
const link = [t('label', 'Label', { required: true, max: 60 }), url('href', 'Link', { required: true })];
export const SETTINGS_SCHEMAS = {
  company: { label: 'Company', fields: [t('name', 'Company name', { required: true }), t('legalName', 'Legal name'), t('tagline', 'Tagline'), ta('description', 'Short description', { max: 400 }), t('foundingYear', 'Founding year', { max: 4 }),
    ta('mission', 'Mission (homepage)', { max: 300 }), ta('vision', 'Vision (homepage)', { max: 300 }),
    t('founderName', 'Founder name', { max: 80, help: 'Shown on the homepage philosophy section. Leave empty to hide.' }), t('founderRole', 'Founder title', { max: 80 }),
    img('founderPhoto', 'Founder photo (a real photograph only)'), ta('founderMessage', 'Founder message (homepage)', { max: 600 })] },
  contact: {
    label: 'Contact details',
    fields: [ta('address', 'Address', { max: 300 }), t('city', 'City'), t('region', 'State / region'), t('postalCode', 'PIN code', { max: 12 }), t('country', 'Country code', { max: 2, help: 'e.g. IN' }),
      t('email', 'Email', { max: 150 }), t('phone', 'Phone', { max: 30 }), t('whatsappNumber', 'WhatsApp number (digits with country code)', { max: 15 }), t('businessHours', 'Business hours'), url('mapUrl', 'Google Maps link')]
  },
  social: { label: 'Social media', fields: [url('linkedin', 'LinkedIn'), url('instagram', 'Instagram'), url('facebook', 'Facebook'), url('youtube', 'YouTube'), url('x', 'X (Twitter)')] },
  branding: {
    label: 'Theme & branding',
    fields: [img('logo', 'Logo mark'), t('logoAlt', 'Logo alt text'), bool('showWordmark', 'Show "reyven / TECHNOLOGIES" wordmark next to the mark'),
      group('colors', 'Brand colours', [color('primary', 'Primary (links, buttons)'), color('accent', 'Accent'), color('navy', 'Dark background')])]
  },
  header: {
    label: 'Header',
    fields: [sel('theme', 'Theme', [['light', 'Light'], ['dark', 'Dark']]),
      list('items', 'Menu items', [t('id', 'ID', { max: 30 }), t('label', 'Label', { required: true, max: 40 }), sel('type', 'Type', [['link', 'Link'], ['products', 'Products menu'], ['services', 'Services menu']]), url('href', 'Link'), bool('enabled', 'Enabled')], { maxItems: 10 }),
      group('cta', 'Header button', [t('label', 'Label', { max: 40 }), url('href', 'Link', { help: 'Leave empty to open the consultation form.' }), bool('enabled', 'Show button')])]
  },
  footer: {
    label: 'Footer',
    fields: [sel('theme', 'Theme', [['dark', 'Dark'], ['light', 'Light']]), ta('about', 'About text', { max: 300 }),
      group('columns', 'Columns', [
        group('products', 'Products column', [bool('enabled', 'Show'), t('title', 'Title', { max: 40 })]),
        group('services', 'Services column', [bool('enabled', 'Show'), t('title', 'Title', { max: 40 })]),
        group('company', 'Company column', [bool('enabled', 'Show'), t('title', 'Title', { max: 40 }), list('links', 'Links', link, { maxItems: 10 })]),
        group('resources', 'Resources column', [bool('enabled', 'Show'), t('title', 'Title', { max: 40 }), list('links', 'Links', link, { maxItems: 10 })])
      ]),
      list('legalLinks', 'Legal links', link, { maxItems: 8 })]
  },
  popup: {
    label: 'Lead popup',
    fields: [bool('enabled', 'Show the popup'), num('delaySeconds', 'Delay (seconds of active browsing)', { min: 15, max: 600 }), bool('exitIntent', 'Desktop: also show on exit intent (after 15 seconds)'),
      num('mobileScrollPercent', 'Mobile: also show after scrolling this % of a page (0 = off)', { min: 0, max: 100 }), num('frequencyDays', 'Show at most once every N days', { min: 1, max: 365 }),
      t('title', 'Title', { max: 80 }), ta('description', 'Description', { max: 300 }), t('submitLabel', 'Button text', { max: 40 }), ta('successMessage', 'Success message', { max: 300 }),
      group('fields', 'Optional fields', [bool('businessName', 'Business name'), bool('country', 'Country'), bool('message', 'Message')]),
      strings('excludePaths', 'Never show on these paths', { max: 100, maxItems: 30, help: 'Paths starting with these are excluded. /admin and /client are always excluded.' })]
  },
  seo: {
    label: 'SEO',
    fields: [url('siteUrl', 'Website address', { help: 'Used for canonical URLs and the sitemap, e.g. https://reyven.in' }), t('titleTemplate', 'Title template', { help: '%s is replaced with the page title' }),
      t('defaultTitle', 'Home page title', { max: 90 }), ta('defaultDescription', 'Default meta description', { max: 170 }), img('defaultOgImage', 'Default social image (1200×630)'),
      t('googleVerification', 'Google Search Console verification code', { max: 100 }), t('bingVerification', 'Bing verification code', { max: 100 }),
      t('gaMeasurementId', 'Google Analytics 4 ID (G-…)', { max: 20 }), t('metaPixelId', 'Meta (Facebook) Pixel ID', { max: 20, help: 'Digits only. Counts form sign-ups from Facebook and Instagram ads. Loads only after the visitor accepts cookies.' }), bool('allowIndexing', 'Allow search engines to index the site'),
      strings('serviceAreas', 'Areas you genuinely serve', { max: 60, maxItems: 20 }), strings('sameAs', 'Official profiles (for Organization schema)', { max: 300, maxItems: 10 })]
  },
  trust: {
    label: 'Customer proof',
    fields: [list('testimonials', 'Testimonials (real, with permission)', [ta('quote', 'Quote', { required: true, max: 600 }), t('name', 'Name', { required: true }), t('role', 'Role'), t('company', 'Company'), img('photo', 'Photo')], { maxItems: 12 }),
      strings('clientNames', 'Customers you have permission to name', { max: 80, maxItems: 30 }),
      list('caseStudies', 'Case studies', [t('title', 'Title', { required: true }), ta('summary', 'Summary', { max: 500 }), t('industry', 'Industry'), url('url', 'Link')], { maxItems: 12 })]
  },
  partner: { label: 'Partner program', fields: [bool('enabled', 'Show the Partner Program page'), ta('intro', 'Introduction', { max: 600 })] },
  consent: { label: 'Form consent', fields: [ta('text', 'Consent text shown on forms', { max: 400, required: true }), t('version', 'Version', { max: 20, help: 'Change when the text changes; stored with each lead.' })] }
};

export const PAGE_SEO_SCHEMA = { label: 'Page', fields: [t('title', 'SEO title', { max: 70 }), ta('description', 'Meta description', { max: 170 }), t('h1', 'Heading (H1) override', { max: 120 }), img('ogImage', 'Social image'), bool('noindex', 'Hide from search engines')] };
