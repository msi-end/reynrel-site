// Fixed website copy that is not managed in the admin panel. Products, services, articles,
// testimonials, contact details and menus all come from the backend.

// Short, verifiable points under the homepage hero (each is backed by WHY / FAQS below).
export const HERO_POINTS = [
  { icon: 'Receipt', text: 'GST-ready invoices' },
  { icon: 'WifiOff', text: 'Billing that works offline' },
  { icon: 'Sparkles', text: 'AI Plus: what to do today' },
  { icon: 'Handshake', text: 'Setup and training by our team' }
];

export const APPROACH = [
  { title: 'Built from real workflows', text: 'Each product starts from a job a business does every day, not from a feature list.' },
  { title: 'Honest about what exists', text: 'Features in development are labelled as such everywhere on this website.' },
  { title: 'Released in small steps', text: 'Improvements ship regularly and are shaped by the businesses that use the software.' }
];

export const FAQS = [
  ['What does Reyven Technologies do?', 'We build business software — BillingOS for billing and GST, OutletOS for salons, restaurants and cafés, DocGen for documents and construction management software — and provide website, web application, Android app and custom software development.'],
  ['Which businesses can use your software?', 'Retail stores, distributors and wholesalers, pharmacies, service providers, salons, restaurants and cafés, contractors and other small and growing businesses.'],
  ['What is consumption-based billing?', 'Billing for businesses that use up materials as they deliver a service — a salon using colour and shampoo, a restaurant using ingredients. In OutletOS each item can have a recipe, so every bill uses up its materials automatically and you can see stock use, wastage and what each item really costs.'],
  ['Does the billing software work without internet?', 'Yes. BillingOS is offline-first: it runs on your own PC, and can also be set up on your shop network or a server. OutletOS keeps billing when the network drops and syncs the bills when it returns.'],
  ['Do your products use AI?', 'Yes — through AI Plus in BillingOS and OutletOS. AI Plus reads your own bills and lists what to do today: dues to collect, customers to call back, prices to fix and, in BillingOS, stock to order. It is worked out on your computer and needs no internet. AI Plus online is an optional subscription that adds AI answers, tips and offer ideas, and in BillingOS reads supplier bills from a photo. Only totals leave your business, never customer names or phone numbers.'],
  ['Can the software be customised?', 'Each product is configured to how you work — modules, documents, numbering, roles and permissions. When you need something beyond configuration, we can build it as custom development.'],
  ['Do you provide onboarding and support?', 'Yes. We help you set up the software, enter or import your data, configure printers and documents and train your team, then support you by phone, WhatsApp and email.'],
  ['Where are you based?', 'We are based in Guwahati, Assam, and work with businesses across India.'],
  ['How do I get pricing?', 'Pricing depends on the product, modules, number of users and installation. Book a consultation and we will share a quote for your business.']
];

// The questions shown on the homepage (the full list is on /faqs).
export const HOME_FAQS = [1, 3, 2, 4, 6, 8].map((i) => FAQS[i]);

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
// The product name, features (and whether they are available or in development) come from the admin.
export const PRIMARY_COPY = {
  billing: {
    eyebrow: 'Primary product · 01',
    title: 'Take control of your business billing and inventory.',
    text: 'One organised place for everyday billing, GST invoices, purchases, stock, customers, suppliers and payments — so you always know what was sold, what is in stock and what is owed. AI Plus then tells you what needs doing today.',
    problems: ['Billing spread across books, spreadsheets and memory', 'Stock counted by hand and rarely accurate', 'Sales and purchases hard to keep track of', 'No clear view of outstanding payments', 'Problems noticed only when it is too late']
  },
  consumption: {
    eyebrow: 'Primary product · 02',
    title: 'Understand what your business consumes. Control what it costs.',
    text: 'Built for salons, restaurants, cafés and other outlets where every sale uses up materials, ingredients or products. Recipes link each item to what it uses, so billing, stock and cost are seen together.'
  }
};

// Billing preview tabs: built-in interface illustrations (sample data). The hero already shows the dashboard.
// Homepage "which product fits" cards, keyed by the product's built-in visual.
export const CHOOSER = {
  billing: {
    for: 'For shops, pharmacies and wholesalers',
    points: ['Counter bills and GST invoices from one system', 'Stock with batches, expiry and boxes and pieces', 'Dues, GSTR-1 / GSTR-3B and AI Plus'],
    who: ['Kirana', 'Supermarkets', 'Pharmacies', 'Distributors', 'Electronics & hardware']
  },
  consumption: {
    for: 'For salons, restaurants and cafés',
    points: ['Touch billing, KOT and appointments', 'Recipes use up stock with every bill', 'Real profit after expenses and salaries'],
    who: ['Salons', 'Restaurants', 'Cafés', 'Bakeries']
  }
};

export const BILLING_TABS = [
  { key: 'aiplus', label: 'AI Plus' },
  { key: 'stock', label: 'Inventory' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'ledger', label: 'Payments' },
  { key: 'gst', label: 'Reports' },
  { key: 'billing', label: 'Dashboard' }
];

// How recipes in OutletOS (Inventory & recipes module) link a bill to the stock it uses,
// illustrated with two businesses. [material, used by this bill, stock left, highlight]
export const CONSUMPTION_EXAMPLES = {
  restaurant: {
    label: 'Restaurant', icon: 'UtensilsCrossed', sale: '2 × Paneer Butter Masala', saleNote: 'Order billed at the counter',
    materials: [['Paneer', '300 g', '4.7 kg'], ['Butter', '40 g', '1.2 kg'], ['Fresh cream', '60 ml', '0.9 L', true], ['Tomato gravy', '400 ml', '6.5 L']],
    insight: 'Fresh cream is below its low-stock level — 0.9 L left. Material cost of one plate, from its recipe: ₹87.'
  },
  salon: {
    label: 'Salon', icon: 'Scissors', sale: '1 × Global hair colour', saleNote: 'Service billed for a client',
    materials: [['Hair colour', '60 ml', '840 ml'], ['Developer', '90 ml', '1.4 L', true], ['Gloves', '1 pair', '23 pairs'], ['Colour-safe shampoo', '15 ml', '2.1 L']],
    insight: 'Material cost of this service, from its recipe: ₹412. Last week’s count found 150 ml less developer than the stock record.'
  }
};

export const PROBLEM_SOLUTIONS = [
  { icon: 'Receipt', problem: 'Disorganised billing', solution: 'Bring sales and invoicing into one organised workflow.' },
  { icon: 'Boxes', problem: 'Inventory uncertainty', solution: 'Better visibility into stock levels and stock movement.' },
  { icon: 'Gauge', problem: 'Consumption without visibility', solution: 'Understand how materials and resources are used in daily operations.' },
  { icon: 'Clock', problem: 'Manual business operations', solution: 'Less repetitive administrative work and fewer hand-written records.' },
  { icon: 'BarChart3', problem: 'Limited business insights', solution: 'A daily list of what needs attention, worked out from your own bills.' },
  { icon: 'Workflow', problem: 'Complex operational workflows', solution: 'Important activities organised through purpose-built software.' }
];

export const STAGES = [
  { icon: 'Search', title: 'Understand', text: 'Learn how the business works and where its real operational challenges are.' },
  { icon: 'PenTool', title: 'Design', text: 'Plan a practical workflow and a user experience the team can learn quickly.' },
  { icon: 'Code2', title: 'Build', text: 'Develop reliable, maintainable software on solid technical foundations.' },
  { icon: 'RefreshCw', title: 'Improve', text: 'Use feedback and real-world usage to keep making the products better.' }
];

// AI Plus, in BillingOS and OutletOS. `online` parts need the optional AI Plus subscription;
// `only` names the one product that has a part. Everything else is in both products.
export const AI_PLUS = [
  { icon: 'ClipboardList', title: 'What to do today', text: 'One list of the day’s jobs from your own bills: money to collect, customers to call back, items that need attention.' },
  { icon: 'ShieldCheck', title: 'Profit guard', text: 'Items sold or priced below cost and thin margins, with a suggested new price you can apply.' },
  { icon: 'Clock', title: 'Slow hours and day close', text: 'The quietest hours as a heat map with an offer idea, and the day’s closing summary for the owner.' },
  { icon: 'MessageSquare', title: 'Ask AI and tips for today', text: 'Questions about your business answered by AI, with tips and offer ideas that use local weather and festivals.', online: true },
  { icon: 'ScanText', title: 'Read a supplier bill', text: 'A photo or PDF of a purchase bill fills the purchase entry, ready for you to check and save.', online: true, only: 'BillingOS' },
  { icon: 'BellRing', title: 'Payment risk and reminders', text: 'High, medium or low risk per customer with the reasons, and payment reminders written by AI.', online: true, only: 'BillingOS' }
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
