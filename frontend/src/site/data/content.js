// Fixed website copy that is not managed in the admin panel. Products, services, articles,
// testimonials, contact details and menus all come from the backend.

// Short, verifiable points under the homepage hero (each is backed by WHY / FAQS below).
export const HERO_POINTS = [
  { icon: 'Receipt', text: 'GST-ready invoices' },
  { icon: 'WifiOff', text: 'Billing that works offline' },
  { icon: 'Handshake', text: 'Setup and training by our team' }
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

// ---------- Homepage story ----------
// Everything here describes what exists today; future work is marked as such where it appears.

export const HOME_FOCUS = [
  { icon: 'Receipt', title: 'Business billing systems' },
  { icon: 'Boxes', title: 'Business and inventory management' },
  { icon: 'Gauge', title: 'Consumption-based business operations' },
  { icon: 'FileText', title: 'Document automation' },
  { icon: 'HardHat', title: 'Industry-specific management solutions' }
];

export const DEFAULT_MISSION = 'To make powerful business technology more accessible, practical and useful for growing businesses.';
export const DEFAULT_VISION = 'To build software products that help businesses operate more efficiently, make informed decisions and grow with confidence.';

// How products are built — the founder's philosophy.
export const PRINCIPLES = [
  { icon: 'Search', title: 'Start from the real problem', text: 'We look at how a business works today — the counter, the godown, the notebook — before deciding what to build.' },
  { icon: 'Wrench', title: 'Build the practical version', text: 'Software that fits the job and the people doing it, rather than a long list of features nobody uses.' },
  { icon: 'Eye', title: 'Make it easy to use', text: 'Screens a cashier, a stylist or a site supervisor can learn quickly and use all day.' },
  { icon: 'MessageSquare', title: 'Improve with real feedback', text: 'What businesses tell us after using the software shapes what we change next.' },
  { icon: 'Target', title: 'Create long-term value', text: 'Products we keep developing and supporting, so they stay useful as the business grows.' }
];

// Homepage copy for the two primary products, keyed by the product's built-in visual.
// Features themselves (and whether they are available or in development) come from the admin.
export const PRIMARY_COPY = {
  billing: {
    eyebrow: 'Primary product · 01',
    title: 'Take control of your business billing and inventory.',
    text: 'One organised place for everyday billing, purchases, stock, customers, suppliers and payments — so you always know what was sold, what is in stock and what is owed.',
    cta: 'Explore Billing Software',
    problems: ['Billing spread across books, spreadsheets and memory', 'Stock counted by hand and rarely accurate', 'Sales and purchases hard to keep track of', 'No clear view of outstanding payments', 'Business records difficult to organise and find']
  },
  consumption: {
    eyebrow: 'Primary product · 02',
    title: 'Understand what your business consumes. Control what it costs.',
    text: 'Designed for businesses where every sale, service or order uses up materials, ingredients or resources. Bring billing and consumption visibility closer together.',
    cta: 'Explore Consumption-Based Billing'
  }
};

// Billing preview tabs: built-in interface illustrations (sample data). The hero already shows the dashboard.
export const BILLING_TABS = [
  { key: 'stock', label: 'Inventory' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'ledger', label: 'Payments' },
  { key: 'gst', label: 'Reports' },
  { key: 'billing', label: 'Dashboard' }
];

// How consumption-linked billing is meant to work, illustrated with two businesses.
export const CONSUMPTION_EXAMPLES = {
  restaurant: {
    label: 'Restaurant', icon: 'UtensilsCrossed', sale: '2 × Paneer Butter Masala', saleNote: 'Order billed at the counter',
    materials: [['Paneer', '300 g', '320 g'], ['Butter', '40 g', '40 g'], ['Fresh cream', '60 ml', '75 ml'], ['Tomato gravy', '400 ml', '400 ml']],
    insight: 'Cream used was 15 ml above the expected quantity for this order.'
  },
  salon: {
    label: 'Salon', icon: 'Scissors', sale: '1 × Global hair colour', saleNote: 'Service billed for a client',
    materials: [['Hair colour', '60 ml', '60 ml'], ['Developer', '90 ml', '110 ml'], ['Gloves', '1 pair', '1 pair'], ['Colour-safe shampoo', '15 ml', '15 ml']],
    insight: 'Developer used was 20 ml above the expected quantity for this service.'
  }
};

export const PROBLEM_SOLUTIONS = [
  { icon: 'Receipt', problem: 'Disorganised billing', solution: 'Bring sales and invoicing into one organised workflow.' },
  { icon: 'Boxes', problem: 'Inventory uncertainty', solution: 'Better visibility into stock levels and stock movement.' },
  { icon: 'Gauge', problem: 'Consumption without visibility', solution: 'Understand how materials and resources are used in daily operations.' },
  { icon: 'Clock', problem: 'Manual business operations', solution: 'Less repetitive administrative work and fewer hand-written records.' },
  { icon: 'BarChart3', problem: 'Limited business insights', solution: 'Business information that is easier to read and understand.' },
  { icon: 'Workflow', problem: 'Complex operational workflows', solution: 'Important activities organised through purpose-built software.' }
];

export const STAGES = [
  { icon: 'Search', title: 'Understand', text: 'Learn how the business works and where its real operational challenges are.' },
  { icon: 'PenTool', title: 'Design', text: 'Plan a practical workflow and a user experience the team can learn quickly.' },
  { icon: 'Code2', title: 'Build', text: 'Develop reliable, maintainable software on solid technical foundations.' },
  { icon: 'RefreshCw', title: 'Improve', text: 'Use feedback and real-world usage to keep making the products better.' }
];

// Areas of research — none of these are live features today.
export const AI_AREAS = [
  { icon: 'LineChart', title: 'AI-assisted business insights', text: 'Plain-language explanations of what your sales and costs are telling you.' },
  { icon: 'ScanText', title: 'Intelligent document processing', text: 'Reading supplier bills and documents so they need less manual entry.' },
  { icon: 'Keyboard', title: 'Data entry assistance', text: 'Suggestions that make repetitive entries faster and more accurate.' },
  { icon: 'FileText', title: 'Business performance summaries', text: 'Short periodic summaries of how the business is doing.' },
  { icon: 'TrendingUp', title: 'Operational trend analysis', text: 'Spotting patterns in sales, stock and consumption over time.' },
  { icon: 'BellRing', title: 'Smart alerts and recommendations', text: 'Timely nudges about stock, payments and unusual activity.' }
];

export const WHY = [
  { icon: 'Briefcase', title: 'Business-focused product development', text: 'Every product starts from a job a business does every day — billing a customer, receiving stock, serving a client, running a site.' },
  { icon: 'Workflow', title: 'Practical software workflows', text: 'Screens follow the work, not the other way round.' },
  { icon: 'Layers', title: 'Modular architecture', text: 'Start with what you need and switch on more modules when you are ready.' },
  { icon: 'Eye', title: 'Focus on usability', text: 'Built to be learned quickly by the people who use it all day.' },
  { icon: 'RefreshCw', title: 'Continuous improvement', text: 'Actively developed, with clear labels on what is available and what is in development.' },
  { icon: 'Headphones', title: 'Customer-oriented support', text: 'Setup, data import, training, and people who know the product by phone, WhatsApp and email.' },
  { icon: 'Cpu', title: 'Scalable technology foundations', text: 'Run on one PC, on your shop network or on a server — whatever suits the business today and later.' }
];
