// Default website settings. Everything here is editable in the admin panel.
export const DEFAULT_SETTINGS = {
  company: {
    name: 'Reyven Technologies',
    legalName: 'Reyven Technologies',
    tagline: 'Smart software for growing businesses',
    description: 'Reyven Technologies builds practical business software — billing, consumption management and document generation — and provides website, application and custom software development.',
    foundingYear: '',
    mission: 'To make powerful business technology more accessible, practical and useful for growing businesses.',
    vision: 'To build software products that help businesses operate more efficiently, make informed decisions and grow with confidence.',
    founderName: '', founderRole: '', founderPhoto: '', founderMessage: ''
  },
  contact: {
    address: 'House No. 46, LKRB Path, Nabin Nagar, Guwahati, Assam 781024, India',
    city: 'Guwahati', region: 'Assam', postalCode: '781024', country: 'IN',
    email: 'info.reynrel@gmail.com',
    phone: '+91 94010 69337',
    whatsappNumber: '919864773099',
    businessHours: 'Mon–Sat: 9 AM – 6 PM IST',
    mapUrl: ''
  },
  social: { linkedin: '', instagram: '', facebook: '', youtube: '', x: '' },
  branding: {
    logo: '/assets/brand/reyven-mark.png',
    logoAlt: 'Reyven Technologies',
    showWordmark: true,
    colors: { primary: '#2F6BDE', accent: '#7B3FE4', navy: '#0E1530' }
  },
  header: {
    theme: 'light',
    items: [
      { id: 'home', label: 'Home', type: 'link', href: '/', enabled: true },
      { id: 'products', label: 'Products', type: 'products', href: '/products', enabled: true },
      { id: 'services', label: 'Services', type: 'services', href: '/services', enabled: true },
      { id: 'insights', label: 'Insights', type: 'link', href: '/insights', enabled: true },
      { id: 'about', label: 'About Us', type: 'link', href: '/about', enabled: true },
      { id: 'contact', label: 'Contact', type: 'link', href: '/contact', enabled: true }
    ],
    cta: { label: 'Book a Consultation', href: '', enabled: true }
  },
  footer: {
    theme: 'dark',
    about: 'Practical business software for billing, consumption management and documents — plus websites, apps and custom software.',
    columns: {
      products: { enabled: true, title: 'Products' },
      services: { enabled: true, title: 'Services' },
      company: { enabled: true, title: 'Company', links: [
        { label: 'About Us', href: '/about' }, { label: 'Contact', href: '/contact' }, { label: 'Partner Program', href: '/partners' }, { label: 'Book a Consultation', href: '/book-a-consultation' }
      ] },
      resources: { enabled: true, title: 'Resources', links: [
        { label: 'Insights', href: '/insights' }, { label: 'Guides', href: '/insights/category/business-software' }, { label: 'FAQs', href: '/faqs' }
      ] }
    },
    legalLinks: [
      { label: 'Privacy Policy', href: '/privacy-policy' }, { label: 'Terms and Conditions', href: '/terms-of-service' },
      { label: 'Cookie Policy', href: '/cookie-policy' }, { label: 'Refunds', href: '/refund-cancellation' }
    ]
  },
  popup: {
    enabled: true,
    delaySeconds: 60,
    exitIntent: true,
    mobileScrollPercent: 60,
    frequencyDays: 7,
    title: 'Let’s talk about growing your business.',
    description: 'Have a business requirement or looking for the right software solution? Share your details and our team will get in touch.',
    submitLabel: 'Request a Callback',
    successMessage: 'Thank you. Our team will call you within one working day.',
    fields: { businessName: true, country: true, message: true },
    excludePaths: ['/contact', '/book-a-consultation', '/partners']
  },
  seo: {
    siteUrl: 'https://reynrel.in',
    titleTemplate: '%s | Reyven Technologies',
    defaultTitle: 'Reyven Technologies — Business Software for Billing, Consumption & Documents',
    defaultDescription: 'Reyven Technologies builds billing, consumption management and document generation software for growing businesses in India, plus websites, apps and custom software.',
    defaultOgImage: '/assets/brand/og-image.png',
    googleVerification: '',
    bingVerification: '',
    gaMeasurementId: '',
    allowIndexing: true,
    serviceAreas: ['Guwahati', 'Assam', 'Across India'],
    sameAs: []
  },
  pages: {},
  trust: {
    testimonials: [],
    clientNames: ['EBAH', 'North East 365 Assam', 'Kalong Kapili Vidyapith', 'Jagya Construction', 'Styles Interior', 'Breathe', 'CIP Medic'],
    caseStudies: []
  },
  partner: {
    enabled: true,
    intro: 'Refer shops, restaurants, salons and other businesses to Reyven. We give the demo, install the software and support the customer. You earn a commission on every sale.'
  },
  consent: {
    text: 'I agree to be contacted by Reyven Technologies about this request. My details are used only to respond, as described in the privacy policy.',
    version: '2026-12'
  }
};

// Core pages whose SEO can be overridden in Admin → Website Pages.
export const CORE_PAGES = [
  ['home', '/', 'Home'], ['products', '/products', 'Products'], ['services', '/services', 'Services'], ['insights', '/insights', 'Insights'],
  ['about', '/about', 'About Us'], ['contact', '/contact', 'Contact'], ['consultation', '/book-a-consultation', 'Book a Consultation'],
  ['partners', '/partners', 'Partner Program'], ['faqs', '/faqs', 'FAQs'], ['apps', '/android-apps', 'Android Apps'],
  ['privacy', '/privacy-policy', 'Privacy Policy'], ['terms', '/terms-of-service', 'Terms and Conditions']
];

export const SEED_REDIRECTS = [
  ['/homepage', '/'], ['/why-choose-us', '/about'], ['/client-success', '/about'], ['/contact-us', '/contact'],
  ['/products/billing-os', '/products/billing-software'], ['/products/inventory-management', '/products/billing-software'],
  ['/custom-development', '/services/custom-software-development'], ['/book-a-demo', '/book-a-consultation'],
  ['/solutions', '/products'], ['/solutions/billing-software-for-retail-stores', '/products/billing-software'],
  ['/solutions/billing-software-for-distributors', '/products/billing-software'],
  ['/solutions/consumption-management-for-salons', '/products/consumption-management'],
  ['/solutions/consumption-management-for-restaurants', '/products/consumption-management'],
  ['/blog', '/insights'], ['/roi-calculator', '/products']
].map(([from, to]) => ({ from, to, code: '301', enabled: true, note: 'Old website URL' }));
