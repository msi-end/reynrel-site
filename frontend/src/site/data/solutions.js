// Industry landing pages. Each page maps an industry's problems to capabilities that exist in
// the named product. Add a new industry by adding an entry here — the route and menus follow.

export const SOLUTIONS = [
  {
    slug: 'billing-software-for-retail-stores',
    product: 'billing-software',
    industry: 'Retail Stores',
    title: 'Billing Software for Retail Stores',
    icon: 'Store',
    seo: {
      title: 'Billing Software for Retail Stores in India',
      description: 'Fast counter billing, GST invoices, stock alerts and customer credit for kirana, general, electronics and hardware stores.'
    },
    intro: 'Kirana, general, electronics and hardware stores need a counter that keeps up with the queue and accounts that stay correct at the end of the day.',
    problems: [
      { title: 'Queues at the counter', text: 'Handwritten bills and searching for prices slow every sale.' },
      { title: 'Stock you are never sure about', text: 'Items run out before you notice, or sit unsold.' },
      { title: 'Credit that slips', text: 'Udhar is spread across notebooks and memory.' }
    ],
    workflow: ['Scan or search the item', 'Take cash, UPI, card or credit', 'Print a thermal receipt or GST invoice', 'Stock and customer balance update automatically'],
    capabilities: [
      { title: 'POS billing', text: 'Keyboard shortcuts, barcode scanning, hold bills and split payments.' },
      { title: 'Stock alerts', text: 'Low-stock alerts and stock value with the inventory module switched on.' },
      { title: 'Customer credit', text: 'Ledger, payment receipts and WhatsApp reminders.' },
      { title: 'Daily dashboard', text: 'Sales, profit and payments due for the day.' }
    ]
  },
  {
    slug: 'billing-software-for-distributors',
    product: 'billing-software',
    industry: 'Distributors',
    title: 'Billing Software for Distributors',
    icon: 'Truck',
    seo: {
      title: 'Billing & GST Invoicing Software for Distributors',
      description: 'GST invoices with dispatch details, quotations and sales orders, retailer credit, warehouse stock and GSTR reports for distributors and wholesalers.'
    },
    intro: 'Distributors and wholesalers invoice other businesses, give credit, move stock between locations and answer to GST every month.',
    problems: [
      { title: 'Invoices with missing details', text: 'Buyer’s order, dispatch and e-way bill details typed separately.' },
      { title: 'Outstanding you cannot see', text: 'Payments received do not clearly close specific bills.' },
      { title: 'Stock in several places', text: 'Godown and shop stock kept in different registers.' }
    ],
    workflow: ['Quotation or sales order', 'Convert to a GST invoice with dispatch details', 'Receive payment against the bill', 'File GSTR-1 and GSTR-3B from the same data'],
    capabilities: [
      { title: 'Advanced Billing', text: 'Buyer’s order, dispatch, transporter, vehicle number and delivery terms on the invoice.' },
      { title: 'Retailer accounts', text: 'Payments settle bills in order; advances are tracked.' },
      { title: 'Warehouses', text: 'Warehouse-wise stock, transfers and low-stock alerts.' },
      { title: 'GST reports', text: 'GSTR-1 and GSTR-3B with sales and purchase registers.' }
    ]
  },
  {
    slug: 'consumption-management-for-salons',
    product: 'consumption-management',
    industry: 'Salons',
    title: 'Consumption Management for Salons',
    icon: 'Scissors',
    seo: {
      title: 'Salon Billing & Consumption Management Software',
      description: 'Service billing, regular clients, staff commission, expenses and profit for salons and beauty parlours, with product consumption tracking in development.'
    },
    intro: 'Salons sell services, use products on every client and pay staff in different ways. You need fast billing and a clear picture of what each day really earns.',
    problems: [
      { title: 'Regular clients forgotten', text: 'No record of visits, usual services or dues.' },
      { title: 'Staff pay worked out by hand', text: 'Commission and salaries in a separate notebook.' },
      { title: 'Product usage unknown', text: 'Shampoo, colour and treatment products used without tracking.' }
    ],
    workflow: ['Pick the client and services', 'Record who served them', 'Take payment and print the receipt', 'See staff commission and profit in reports'],
    capabilities: [
      { title: 'Service billing', text: 'Touch billing with services, staff “served by” and discounts.' },
      { title: 'Client history', text: 'Visits, lifetime spend, usual services and dues.' },
      { title: 'Staff and salaries', text: 'Commission-based or fixed pay, advances and bonuses.' },
      { title: 'Product consumption per service', text: 'In development — define products used per service and compare expected with actual usage.', planned: true }
    ]
  },
  {
    slug: 'consumption-management-for-restaurants',
    product: 'consumption-management',
    industry: 'Restaurants',
    title: 'Consumption Management for Restaurants',
    icon: 'UtensilsCrossed',
    seo: {
      title: 'Restaurant Billing & Consumption Management Software',
      description: 'Table and takeaway billing, running bills, expenses and profit for restaurants and cafés, with ingredient consumption and wastage tracking in development.'
    },
    intro: 'Restaurants and cafés run on speed at the counter and thin margins in the kitchen. Billing has to be quick, and costs have to be visible.',
    problems: [
      { title: 'Rush-hour billing', text: 'Running tables, takeaway and split payments at the same time.' },
      { title: 'Sales known, profit unknown', text: 'Rent, salaries and purchases kept somewhere else.' },
      { title: 'Ingredient wastage', text: 'Spoilage and over-portioning go unrecorded.' }
    ],
    workflow: ['Open a table or takeaway bill', 'Hold and resume running bills', 'Take payment and print the receipt', 'Review profit after expenses'],
    capabilities: [
      { title: 'Table and order types', text: 'Dine-in, takeaway, table numbers and running bills.' },
      { title: 'Reliable billing', text: 'No duplicate bills; billing continues if the network drops.' },
      { title: 'Expenses and profit', text: 'Purchases, rent, utilities and salaries in your P&L.' },
      { title: 'Ingredient consumption and wastage', text: 'In development — expected versus actual ingredient usage and wastage records.', planned: true }
    ]
  }
];

export const solutionBySlug = (slug) => SOLUTIONS.find((s) => s.slug === slug);
export const solutionPath = (s) => `/solutions/${s.slug}`;
