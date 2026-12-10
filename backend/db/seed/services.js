// Initial services. Edit, reorder, deactivate or add more in Admin → Services.
const steps = [
  { title: 'Understand', description: 'We discuss your business, the people who will use the software and what success looks like.' },
  { title: 'Scope', description: 'A written scope with screens, features and a delivery plan before any build work starts.' },
  { title: 'Build in stages', description: 'Working versions you can review, so feedback arrives early rather than at the end.' },
  { title: 'Launch and support', description: 'Deployment, data setup, training and support after go-live.' }
];
const s = (o) => ({ status: 'active', image: '', destinationUrl: '', faqs: [], cta: { label: 'Discuss your requirement', url: '' }, delivery: { overview: '', steps, timeline: '' }, seo: { title: '', description: '', noindex: false }, ...o });

export const SEED_SERVICES = [
  s({
    name: 'Website Development', slug: 'website-development', icon: 'Globe', order: 1,
    summary: 'Fast, mobile-friendly business websites that explain what you do and turn visitors into enquiries.',
    description: 'A website is often the first place a customer checks before calling you. We build websites that load quickly on phones, are easy for search engines to understand and make it simple for visitors to contact you.\n\nYou get a site you can update yourself, set up with analytics and search console so you can see what is working.',
    features: [
      { title: 'Business and product websites', description: 'Clear pages for your products, services and company.' },
      { title: 'Mobile-first design', description: 'Built and tested on phones first.' },
      { title: 'Search-ready structure', description: 'Clean URLs, page titles, descriptions, sitemaps and structured data.' },
      { title: 'Lead capture', description: 'Enquiry forms and WhatsApp links that reach your team.' },
      { title: 'Content management', description: 'Update text, images and pages without a developer where needed.' }
    ],
    seo: { title: 'Website Development for Businesses', description: 'Mobile-friendly, search-ready business websites with enquiry forms and content management, built by Reyven Technologies.', noindex: false }
  }),
  s({
    name: 'Web Application Development', slug: 'web-application-development', icon: 'LayoutDashboard', order: 2,
    summary: 'Browser-based business applications: portals, dashboards and internal tools that fit how your team works.',
    description: 'When spreadsheets and messaging groups stop scaling, a web application can bring the work into one place. We design and build portals, dashboards and internal tools with user roles, reports and integrations.',
    features: [
      { title: 'Customer and partner portals', description: 'Secure logins for the people you work with.' },
      { title: 'Internal tools and dashboards', description: 'Replace manual registers and spreadsheets.' },
      { title: 'Roles and permissions', description: 'Each person sees what they need.' },
      { title: 'Integrations', description: 'Connect payment, messaging and other systems through their APIs.' }
    ],
    seo: { title: 'Web Application Development', description: 'Custom web applications, portals, dashboards and internal tools for growing businesses.', noindex: false }
  }),
  s({
    name: 'Android App Development', slug: 'android-app-development', icon: 'Smartphone', order: 3,
    summary: 'Custom Android apps for your staff, field teams or customers.',
    description: 'Android apps for field staff, delivery teams, sales teams or customers — connected to your existing software or to a new backend we build with it.',
    features: [
      { title: 'Staff and field apps', description: 'Orders, visits, attendance and collections from the field.' },
      { title: 'Customer apps', description: 'Ordering, bookings and account access.' },
      { title: 'Works on poor networks', description: 'Offline-first where the work needs it.' },
      { title: 'Play Store publishing', description: 'Listing, screenshots and release management.' }
    ],
    seo: { title: 'Custom Android App Development', description: 'Custom Android apps for staff, field teams and customers, connected to your business systems.', noindex: false }
  }),
  s({
    name: 'Mobile Application Development', slug: 'mobile-application-development', icon: 'Smartphone', order: 4,
    summary: 'Cross-platform mobile apps for Android and iOS from a single codebase.',
    description: 'When you need to reach both Android and iOS users, a cross-platform app keeps development and maintenance in one codebase.',
    features: [
      { title: 'Android and iOS', description: 'One codebase for both platforms.' },
      { title: 'Connected to your backend', description: 'Uses the same data as your web and desktop software.' },
      { title: 'Store publishing', description: 'Help with Play Store and App Store submission.' }
    ],
    seo: { title: 'Mobile App Development for Android and iOS', description: 'Cross-platform mobile application development for Android and iOS.', noindex: false }
  }),
  s({
    name: 'Custom Software Development', slug: 'custom-software-development', icon: 'Code2', order: 5,
    summary: 'Software designed around your workflow when an off-the-shelf product does not fit.',
    description: 'Some businesses have processes that no ready-made product handles well. We build custom software around your workflow — billing, inventory, operations, approvals or reporting — using the same foundations as our own products.',
    features: [
      { title: 'Business process software', description: 'Approvals, registers, inventory, production or service workflows.' },
      { title: 'Billing and inventory extensions', description: 'Modules built on top of our billing software.' },
      { title: 'Reports and dashboards', description: 'The numbers you need, from the data you already have.' },
      { title: 'Data migration', description: 'Move records from spreadsheets or old software.' }
    ],
    seo: { title: 'Custom Software Development', description: 'Custom business software designed around your workflow: billing, inventory, operations and reporting.', noindex: false }
  }),
  s({
    name: 'Business Automation', slug: 'business-automation', icon: 'Workflow', order: 6,
    summary: 'Automate repetitive work: reminders, reports, document generation and data entry between systems.',
    description: 'Many daily tasks — sending payment reminders, preparing the same report, copying data between systems — can be automated. We find the repetitive work and automate it safely.',
    features: [
      { title: 'Automatic reminders', description: 'Payment, renewal and appointment reminders.' },
      { title: 'Scheduled reports', description: 'Daily or weekly summaries delivered to the right people.' },
      { title: 'Document automation', description: 'Generate quotations, letters and certificates from data.' },
      { title: 'System-to-system sync', description: 'Stop retyping data between applications.' }
    ],
    seo: { title: 'Business Process Automation', description: 'Automate reminders, reports, documents and data entry to reduce manual work.', noindex: false }
  }),
  s({
    name: 'Software Maintenance and Support', slug: 'software-maintenance-and-support', icon: 'LifeBuoy', order: 7,
    summary: 'Updates, fixes, backups and help for software we built or software you already run.',
    description: 'Software needs care after launch: updates, security fixes, backups, small changes and answers when something does not work as expected.',
    features: [
      { title: 'Bug fixes and updates', description: 'Keep your software working as your needs change.' },
      { title: 'Backups and monitoring', description: 'Regular backups and checks on the systems that matter.' },
      { title: 'User help', description: 'Support for your team by phone and WhatsApp.' }
    ],
    seo: { title: 'Software Maintenance and Support', description: 'Ongoing maintenance, updates, backups and user support for business software.', noindex: false }
  }),
  s({
    name: 'Lead Generation and Digital Marketing', slug: 'lead-generation-and-digital-marketing', icon: 'Target', order: 8, status: 'inactive',
    summary: 'Search, social and landing pages that bring enquiries to your business.',
    description: 'Search engine optimisation, landing pages and campaign tracking for businesses that want more enquiries.',
    features: [
      { title: 'Landing pages', description: 'Focused pages for campaigns.' },
      { title: 'Search optimisation', description: 'Technical and on-page SEO.' },
      { title: 'Campaign tracking', description: 'Know which campaigns bring enquiries.' }
    ],
    seo: { title: 'Lead Generation and Digital Marketing', description: 'Landing pages, SEO and campaign tracking for more business enquiries.', noindex: false }
  })
];
