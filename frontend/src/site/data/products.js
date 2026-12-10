// Product catalogue for the marketing site. Content here drives the home page cards,
// the Products menu and every product landing page, so each product is described once.
//
// Feature status:
//   'available' — in the shipped product today
//   'planned'   — being built; always shown with a "In development" label, never as available

export const PRODUCTS = [
  {
    slug: 'billing-software',
    name: 'Billing Software',
    menuName: 'Billing Software',
    category: 'Billing, GST & inventory',
    icon: 'Receipt',
    mockup: 'billing',
    summary: 'Manage sales, purchases, inventory, invoices, suppliers and customers from one organized system.',
    cardFeatures: ['Billing and invoicing', 'Inventory management', 'Purchase and sales tracking', 'Warehouse and stock transfers', 'Payment management', 'Business reports'],
    seo: {
      title: 'Billing & Inventory Software with GST Invoicing',
      description: 'Offline-first billing software for Indian retail and B2B businesses: POS billing, GST tax invoices, inventory, purchases, warehouses, customer ledger and GSTR-1 / GSTR-3B reports.'
    },
    hero: {
      eyebrow: 'Billing Software',
      title: 'Billing, GST invoicing and inventory in one organized system.',
      text: 'Bill walk-in customers on a fast counter, raise GST invoices for business buyers, keep stock and purchases in order and know exactly who owes you what — on your own PC, with or without internet.',
      points: ['Works offline on your own PC', 'GSTR-1 and GSTR-3B ready', 'Retail, B2B or both']
    },
    audiences: [
      { icon: 'Store', title: 'Retail stores', text: 'Kirana, general, electronics and hardware stores that need a quick counter and clean GST bills.' },
      { icon: 'Truck', title: 'Distributors & wholesalers', text: 'Businesses that invoice other businesses, give credit and track dispatch and payments.' },
      { icon: 'Pill', title: 'Pharmacies', text: 'HSN-wise GST invoices, customer credit and stock alerts.' },
      { icon: 'Wrench', title: 'Service providers', text: 'SAC-coded service invoices, quotations and payment receipts.' }
    ],
    featureGroups: [
      {
        title: 'Billing and invoicing',
        text: 'Three billing screens share one engine: a keyboard-driven POS for the counter, Standard Billing for everyday GST invoices and Advanced Billing with buyer’s order, dispatch and delivery details.',
        points: ['CGST/SGST or IGST worked out from the buyer’s state', 'Normal, Classic, Tally Standard and Tally Professional templates', 'Payment terms with automatic due dates', 'Barcode scanning, hold bills and split payments with UPI QR'],
        mockup: 'invoice'
      },
      {
        title: 'Inventory and warehouses',
        text: 'Switch on the inventory modules when you need them. Stock moves with every sale, purchase, return and adjustment.',
        points: ['Current stock, average buying price and stock value', 'Warehouse-wise stock and stock transfers', 'Low-stock alerts per product and per location', 'Stock adjustments with reasons and a full ledger'],
        mockup: 'stock'
      },
      {
        title: 'Purchases and suppliers',
        text: 'Purchase entries update stock and costs automatically, and vendor payments settle bills in order.',
        points: ['Purchase register bill-wise or item-wise', 'Vendor ledger with payable and advances', 'Input tax credit kept by tax head for GSTR-3B', 'Edit, cancel or delete with stock and ledger kept correct'],
        mockup: 'purchases'
      },
      {
        title: 'Customers and payments',
        text: 'Every sale, payment, return and credit note posts to a simple ledger. Payments settle the chosen bill first, then the oldest open bills.',
        points: ['Customer ledger with opening and closing balance', 'Numbered payment receipts on A5 or A4', 'Advances kept and applied automatically', 'One-click WhatsApp reminders for dues'],
        mockup: 'ledger'
      },
      {
        title: 'Business documents',
        text: 'Quotations, estimates, proforma invoices, sales orders, purchase orders, GRNs, credit notes and debit notes — converted to invoices without retyping.',
        points: ['Your own numbering per document type', 'Documents for new contacts before they become customers', 'Revisions and status tracking'],
        mockup: 'documents'
      },
      {
        title: 'Reports and GST',
        text: 'A dashboard for the day and detailed reports for your accountant.',
        points: ['GSTR-1 and GSTR-3B side by side', 'Sales and purchase registers with Excel-ready CSV', 'Profit, top products, top customers and payments due'],
        mockup: 'gst'
      }
    ],
    workflowTitle: 'From purchase to GST return',
    workflow: [
      { title: 'Add products', text: 'Products with HSN, GST rate, prices and opening stock — imported or added.' },
      { title: 'Record purchases', text: 'Supplier bills update stock, cost and input tax credit.' },
      { title: 'Bill customers', text: 'POS for the counter, GST invoices for businesses.' },
      { title: 'Collect payments', text: 'Receipts settle bills; dues and advances stay correct.' },
      { title: 'Review and file', text: 'Profit, stock and GSTR-1 / GSTR-3B from the same data.' }
    ],
    benefits: [
      { title: 'One system instead of several', text: 'Counter bills, GST invoices, stock and accounts stay in step.' },
      { title: 'Fewer billing errors', text: 'Tax, totals, due dates and numbering are worked out for you.' },
      { title: 'Clear view of money owed', text: 'Customer and vendor balances always match the bills.' },
      { title: 'Less month-end work', text: 'GST and sales data are ready when your accountant asks.' }
    ],
    extras: ['Staff roles and permissions with login hours', 'Works on desktop, tablet and phone over the shop network', 'One-click database backup', 'Thermal 2" / 3" and A4 printing'],
    faqs: [
      ['Does it work without internet?', 'Yes. It is an offline-first desktop application. The server runs on your own PC, so billing, invoices, ledgers and reports work without internet. It can also be set up on your shop network or a cloud server.'],
      ['Can I use it for both counter billing and GST invoices?', 'Yes. Choose Retail, Business (B2B) or Both. Retail gives POS and Standard Billing, B2B gives Standard or Advanced Billing, and Both gives all three billing screens.'],
      ['Is inventory included?', 'Inventory & Stock, Warehouses, Purchases & Vendors and barcode labels are optional modules. They are switched off by default and can be turned on in Settings when you need them.'],
      ['Does it prepare GST returns?', 'It prepares GSTR-1 (B2B, B2C, credit notes, rate-wise and HSN) and GSTR-3B (output tax against input tax credit) reports with CSV export for filing.'],
      ['Can I control what my staff can see?', 'Yes. Admin, Manager, Employee and Cashier roles come with default permissions that you can change per user, along with login hours.']
    ]
  },
  {
    slug: 'consumption-management',
    name: 'Consumption Management',
    menuName: 'Consumption Management',
    category: 'Salons, restaurants & cafés',
    icon: 'Gauge',
    mockup: 'consumption',
    summary: 'Understand material consumption, monitor wastage and gain better visibility into operational costs.',
    cardFeatures: [
      ['Touch-first billing for services and items', 'available'],
      ['Customers, credit and visit history', 'available'],
      ['Expenses, salaries and net profit', 'available'],
      ['Expected versus actual material usage', 'planned'],
      ['Wastage monitoring', 'planned'],
      ['Consumption cost reports', 'planned']
    ],
    seo: {
      title: 'Consumption Management Software for Salons & Restaurants',
      description: 'Billing, customers, expenses, staff and profit for salons, restaurants and cafés, with material consumption and wastage tracking in development.'
    },
    hero: {
      eyebrow: 'Consumption Management',
      title: 'Know what every service and order really costs you.',
      text: 'Built for businesses that consume materials as they sell — salons, restaurants and cafés. Bill fast, know your regular customers, record expenses and salaries, and see your real profit. Material consumption and wastage tracking are being added next.',
      points: ['Fast touch billing', 'Expenses and salaries in profit', 'Works on desktop, tablet and phone']
    },
    audiences: [
      { icon: 'Scissors', title: 'Salons & beauty parlours', text: 'Services, staff “served by”, commission and regular clients.' },
      { icon: 'UtensilsCrossed', title: 'Restaurants', text: 'Dine-in, takeaway, table numbers and running bills.' },
      { icon: 'Coffee', title: 'Cafés & beverage shops', text: 'Quick touch billing with item notes and popular items.' },
      { icon: 'CakeSlice', title: 'Bakeries & food counters', text: 'Photos, categories and fast checkout on any device.' }
    ],
    featureGroups: [
      {
        title: 'Touch-first billing',
        text: 'A product grid with pictures, category tabs and a Popular tab of your best sellers. Search instantly or scan a short code.',
        points: ['Line and bill discounts, GST inclusive or exclusive', 'Cash with change, UPI QR, card, split or credit', 'Hold and resume bills for running tables', 'Order types, table numbers and served-by staff'],
        mockup: 'consumption'
      },
      {
        title: 'Customers and credit',
        text: 'Look up a regular by phone or name. Visits, usual items and dues show while you bill.',
        points: ['Repeat, top, with-dues, new and lapsed customer lists', 'Visits, lifetime spend and average bill', 'Credit ledger with limits and WhatsApp reminders'],
        mockup: 'customer'
      },
      {
        title: 'Expenses and staff',
        text: 'Rent, utilities, purchases and salaries are recorded next to your sales, so profit is real profit.',
        points: ['Expense categories with CSV export', 'Monthly, weekly, daily, hourly or commission pay', 'Advances, bonuses and full payment history'],
        mockup: 'expenses'
      },
      {
        title: 'Dashboard and reports',
        text: 'Net sales, bills, average bill, net profit after cost and expenses, and credit due — compared with the previous period.',
        points: ['Profit & loss and day-wise close', 'Item profitability and staff commission', 'GST report rate-wise and HSN-wise'],
        mockup: 'pnl'
      }
    ],
    roadmap: {
      title: 'Material consumption and wastage — in development',
      text: 'These capabilities are being built now. They are not part of the current release. If they matter to your business, tell us your workflow in a demo and we will share timelines.',
      items: [
        { title: 'Consumption per service or product', text: 'Define the materials each service, dish or drink uses.' },
        { title: 'Expected versus actual usage', text: 'Compare what should have been used with what was actually used.' },
        { title: 'Wastage monitoring', text: 'Record spoilage, spills and expired material with reasons.' },
        { title: 'Consumption cost visibility', text: 'See material cost per service, per order and per period.' }
      ]
    },
    workflowTitle: 'How it fits your day',
    workflow: [
      { title: 'Set up your menu', text: 'Services or items with photos, categories, prices and GST.' },
      { title: 'Bill at the counter', text: 'Tap, take payment, print a receipt.' },
      { title: 'Record expenses', text: 'Purchases, rent, utilities and salaries.' },
      { title: 'See real profit', text: 'Sales minus cost and every expense.' }
    ],
    benefits: [
      { title: 'Shorter queues', text: 'One touch screen with your popular items up front.' },
      { title: 'Regulars recognised', text: 'Visit history and dues on every bill.' },
      { title: 'Profit, not just sales', text: 'Expenses and salaries flow into the numbers.' },
      { title: 'Reliable at rush hour', text: 'No duplicate bills, and billing continues if the network drops.' }
    ],
    extras: ['Thermal receipts with logo, GST breakup and optional UPI QR', 'Bills cannot be edited after issue; voids need a reason', 'Roles: Admin, Manager, Cashier, Accountant, Employee', 'Bills queue offline and sync when the network returns'],
    faqs: [
      ['Which businesses is it for?', 'Salons, beauty parlours, restaurants, cafés, beverage shops and similar businesses that sell services or prepared items.'],
      ['Can I track material consumption and wastage today?', 'Not yet. Billing, customers, expenses, staff and reports are available now. Consumption per service, expected versus actual usage and wastage monitoring are in development.'],
      ['Does it work on a tablet or phone?', 'Yes. It runs as a desktop app on one machine, or on a server you can use from desktops, tablets and phones.'],
      ['What happens if the network goes down?', 'Billing continues. Bills wait in an outbox on the device and sync automatically when the connection returns.'],
      ['Does it support GST?', 'Yes. Each item has a GST rate, inclusive or exclusive pricing, a GST breakup on receipts and a rate-wise and HSN-wise GST report.']
    ]
  },
  {
    slug: 'docgen',
    name: 'DocGen',
    menuName: 'DocGen',
    category: 'Documents & invoices',
    icon: 'FileText',
    mockup: 'docgen',
    summary: 'Create professional business documents and invoices with a simple, organized document generation system.',
    cardFeatures: ['Invoice generation', 'Sales orders', 'Document templates', 'Product and service lists', 'Saved documents', 'PDF generation'],
    ctaLabel: 'Try DocGen',
    seo: {
      title: 'DocGen — Invoice & Business Document Generator',
      description: 'Create invoices, sales orders and business documents from templates, keep a product and service list, save documents and download PDFs.'
    },
    hero: {
      eyebrow: 'DocGen',
      title: 'Professional invoices and business documents in minutes.',
      text: 'DocGen keeps your products, services and templates in one place, so every invoice and sales order looks consistent, is calculated correctly and is ready as a PDF.',
      points: ['Templates for invoices and sales orders', 'Saved product and service lists', 'Download as PDF']
    },
    audiences: [
      { icon: 'Briefcase', title: 'Freelancers & consultants', text: 'Clean invoices without a full accounting system.' },
      { icon: 'Building2', title: 'Small businesses', text: 'Consistent documents across the team.' },
      { icon: 'Wrench', title: 'Service providers', text: 'Reusable service lists and rates.' },
      { icon: 'Package', title: 'Traders', text: 'Sales orders and invoices from one product list.' }
    ],
    featureGroups: [
      { title: 'Invoice generation', text: 'Create invoices from your saved products and services with totals worked out for you.', points: ['Line items from your saved lists', 'Automatic totals', 'Consistent numbering and layout'], mockup: 'invoice' },
      { title: 'Sales orders', text: 'Prepare sales orders with the same items and layout as your invoices.', points: ['Same product list as invoices', 'Clean, printable layout'], mockup: 'docgen' },
      { title: 'Templates and lists', text: 'Keep document templates and your product and service list in one place.', points: ['Document templates', 'Product and service lists', 'Saved documents to reopen and reuse'], mockup: 'items' },
      { title: 'PDF generation', text: 'Every document can be downloaded as a PDF to print, email or share.', points: ['Download as PDF', 'Ready to share'], mockup: 'documents' }
    ],
    workflowTitle: 'How DocGen works',
    workflow: [
      { title: 'Add your details', text: 'Business details and your products and services.' },
      { title: 'Pick a template', text: 'Invoice, sales order or another document.' },
      { title: 'Fill in the items', text: 'Choose from your saved lists.' },
      { title: 'Save and download', text: 'Keep it in saved documents and get the PDF.' }
    ],
    benefits: [
      { title: 'Consistent documents', text: 'Every document follows the same template.' },
      { title: 'Less retyping', text: 'Products and services are saved once.' },
      { title: 'Everything in one place', text: 'Saved documents are easy to find again.' },
      { title: 'Ready to share', text: 'PDFs for print, email or WhatsApp.' }
    ],
    extras: [],
    faqs: [
      ['What documents can I create?', 'Invoices and sales orders from templates, using your saved product and service lists.'],
      ['Can I download documents as PDF?', 'Yes. Documents can be generated as PDFs.'],
      ['Are my documents saved?', 'Yes. Saved documents can be opened again later.'],
      ['How do I get access?', 'Use “Try DocGen” to request access and our team will set you up.']
    ]
  },
  {
    slug: 'construction-management',
    name: 'Construction Management',
    menuName: 'Construction Management',
    category: 'Projects, phases & expenses',
    icon: 'HardHat',
    mockup: 'construction',
    summary: 'Manage construction projects, phases, expenses, teams and project progress in one place.',
    cardFeatures: ['Project management', 'Project phases and subphases', 'Expense tracking', 'Employee assignment', 'Project progress', 'Financial tracking'],
    seo: {
      title: 'Construction Project Management Software',
      description: 'Manage construction projects with phases and subphases, expense tracking, employee assignment, progress and a financial overview in one place.'
    },
    hero: {
      eyebrow: 'Construction Management',
      title: 'Every project, phase and rupee — in one place.',
      text: 'Plan projects in phases and subphases, assign your people, record expenses as they happen and see progress and spend against each project without chasing spreadsheets.',
      points: ['Phases and subphases', 'Expenses per project', 'Team assignment']
    },
    audiences: [
      { icon: 'HardHat', title: 'Contractors', text: 'Several sites and teams running at the same time.' },
      { icon: 'Building2', title: 'Builders & developers', text: 'Projects with many phases and suppliers.' },
      { icon: 'Ruler', title: 'Interior & fit-out firms', text: 'Phase-wise work with tight budgets.' },
      { icon: 'Users', title: 'Project managers', text: 'A single view of progress and spend.' }
    ],
    featureGroups: [
      { title: 'Project management', text: 'Create projects and keep their details, people and status together.', points: ['All projects in one list', 'Status and progress at a glance'], mockup: 'projects' },
      { title: 'Phases and subphases', text: 'Break each project into phases and subphases and track them separately.', points: ['Phase and subphase structure', 'Progress per phase'], mockup: 'construction' },
      { title: 'Expense tracking', text: 'Record expenses against a project as they happen.', points: ['Expenses per project', 'Running totals'], mockup: 'project-expenses' },
      { title: 'Team and finances', text: 'Assign employees to projects and see the financial picture of each project.', points: ['Employee assignment', 'Financial overview per project'], mockup: 'construction' }
    ],
    workflowTitle: 'How projects run in Construction Management',
    workflow: [
      { title: 'Create the project', text: 'Basic details and the team.' },
      { title: 'Plan phases', text: 'Phases and subphases for the work.' },
      { title: 'Record expenses', text: 'Costs as they happen, against the project.' },
      { title: 'Track progress', text: 'Progress and spend in one view.' }
    ],
    benefits: [
      { title: 'One source of truth', text: 'Projects, people and expenses together.' },
      { title: 'Spend under control', text: 'Expenses recorded against each project.' },
      { title: 'Clear responsibility', text: 'Everyone knows which project they are on.' },
      { title: 'Progress you can see', text: 'Phase-wise status without phone calls.' }
    ],
    extras: [],
    faqs: [
      ['Can a project have several phases?', 'Yes. Projects are organised in phases and subphases.'],
      ['Can I track expenses per project?', 'Yes. Expenses are recorded against projects so you can see spend per project.'],
      ['Can I assign employees to projects?', 'Yes. Employees can be assigned to projects.'],
      ['Can it be adapted to how we work?', 'Talk to us in a demo. We configure the system to your workflow and can build additional features where needed.']
    ]
  }
];

export const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const productPath = (p) => `/products/${p.slug}`;
