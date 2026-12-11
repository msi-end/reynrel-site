// Fixed website copy that is not managed in the admin panel. Products, services, articles,
// testimonials, contact details and menus all come from the backend.

export const PROBLEMS = [
  { icon: 'Receipt', title: 'Billing that takes too long', text: 'Tax, totals, numbering and due dates worked out for you, with invoices your customers and accountant expect.' },
  { icon: 'Boxes', title: 'Stock you are never sure about', text: 'Know what is in stock, where it is and what is running low before it costs you a sale.' },
  { icon: 'Gauge', title: 'Materials used without a trail', text: 'Service businesses consume materials with every job. Consumption tracking links usage to sales.' },
  { icon: 'Wallet', title: 'Costs that hide in the totals', text: 'Expenses, salaries and material costs next to sales, so profit means profit.' },
  { icon: 'FolderOpen', title: 'Documents spread everywhere', text: 'Quotations, orders and receipts generated consistently and easy to find again.' },
  { icon: 'Clock', title: 'Hours lost to manual work', text: 'Reminders, reports and repetitive entries handled by the software, not by hand.' },
  { icon: 'Eye', title: 'No clear view of the business', text: 'Dashboards that show what is selling, what is owed and where money goes.' }
];

// Short, verifiable points under the homepage hero (each is backed by WHY / FAQS below).
export const HERO_POINTS = [
  { icon: 'Receipt', text: 'GST-ready invoices' },
  { icon: 'WifiOff', text: 'Billing that works offline' },
  { icon: 'Handshake', text: 'Setup and training by our team' }
];

// How a new customer gets started (homepage, "Why Reyven" section).
export const STEPS = [
  { title: 'Tell us how you work', text: 'A short consultation about how you bill, keep stock and report today, so we suggest only what you need.' },
  { title: 'We set it up', text: 'Installation, your items, rates, taxes and document formats — and your existing data imported where possible.' },
  { title: 'Your team learns it', text: 'Hands-on training for the people who will use the software every day, including printers and devices.' },
  { title: 'We stay with you', text: 'Support by phone, WhatsApp and email, and regular updates as the products improve.' }
];

export const WHY = [
  { icon: 'Briefcase', title: 'Practical business software', text: 'Built around how shops, distributors, salons, restaurants and contractors actually work.' },
  { icon: 'Layers', title: 'Flexible architecture', text: 'Run on one PC, on your shop network or on a server — whatever suits the business.' },
  { icon: 'Workflow', title: 'Business-oriented workflows', text: 'Screens follow the job: billing a customer, receiving stock, serving a client.' },
  { icon: 'Settings2', title: 'Modular capabilities', text: 'Start with what you need and switch on more modules when you are ready.' },
  { icon: 'Handshake', title: 'Guided onboarding', text: 'We help with setup, data, printers and training so your team starts with confidence.' },
  { icon: 'LifeBuoy', title: 'Customer support', text: 'Talk to people who know the product — by phone, WhatsApp or email.' },
  { icon: 'RefreshCw', title: 'Continuous development', text: 'Our products are actively developed, and we say clearly what is available today and what is in development.' }
];

export const APPROACH = [
  { title: 'Built from real workflows', text: 'Each product starts from a job a business does every day, not from a feature list.' },
  { title: 'Honest about what exists', text: 'Features in development are labelled as such everywhere on this website.' },
  { title: 'Released in small steps', text: 'Improvements ship regularly and are shaped by the businesses that use the software.' }
];

export const FAQS = [
  ['What does Reyven Technologies do?', 'We build business software — billing, consumption management, document generation and construction management — and provide website, web application, Android app and custom software development.'],
  ['Which businesses can use your software?', 'Retail stores, distributors and wholesalers, pharmacies, service providers, salons, restaurants and cafés, contractors and other small and growing businesses.'],
  ['What is consumption-based billing?', 'Billing for businesses that use up materials as they deliver a service — a salon using colour and shampoo, a restaurant using ingredients. Our Consumption Management Software handles billing, customers, expenses and profit today; material consumption and wastage tracking are in development.'],
  ['Does the billing software work without internet?', 'Yes. Our General Billing Software is offline-first: it runs on your own PC, and can also be set up on your shop network or a server.'],
  ['Can the software be customised?', 'Each product is configured to how you work — modules, documents, numbering, roles and permissions. When you need something beyond configuration, we can build it as custom development.'],
  ['Do you provide onboarding and support?', 'Yes. We help you set up the software, enter or import your data, configure printers and documents and train your team, then support you by phone, WhatsApp and email.'],
  ['Where are you based?', 'We are based in Guwahati, Assam, and work with businesses across India.'],
  ['How do I get pricing?', 'Pricing depends on the product, modules, number of users and installation. Book a consultation and we will share a quote for your business.']
];

// The questions shown on the homepage (the full list is on /faqs).
export const HOME_FAQS = [1, 3, 2, 4, 5, 7].map((i) => FAQS[i]);
