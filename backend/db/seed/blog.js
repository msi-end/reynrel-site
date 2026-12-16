// Blog categories and the initial editorial plan. Every article is seeded as a DRAFT: it must be
// researched, fact-checked, edited and marked "Fact-checked" before it can be published.
const cat = (name, slug, order, description = '') => ({ name, slug, order, description });

export const SEED_CATEGORIES = [
  cat('Business Software', 'business-software', 1, 'Choosing, adopting and getting value from software in a growing business.'),
  cat('Billing and Invoicing', 'billing-and-invoicing', 2, 'GST invoices, billing practices and getting paid on time.'),
  cat('Inventory Management', 'inventory-management', 3, 'Stock control, purchases and warehouses.'),
  cat('Business Automation', 'business-automation', 4, 'Reducing repetitive manual work.'),
  cat('Artificial Intelligence', 'artificial-intelligence', 5, 'What AI can and cannot do for businesses today.'),
  cat('AI in Small Businesses', 'ai-in-small-businesses', 6, 'Practical uses of AI for small and medium businesses.'),
  cat('AI Tools for Business', 'ai-tools-for-business', 7, 'Tools and how to evaluate them.'),
  cat('Consumption Management', 'consumption-management', 8, 'Tracking materials used in services and production.'),
  cat('Retail Technology', 'retail-technology', 9, 'Technology for shops and retail chains.'),
  cat('Restaurant Technology', 'restaurant-technology', 10, 'Technology for restaurants, cafés and food businesses.'),
  cat('Salon Management Software', 'salon-management-software', 11, 'Running salons and beauty businesses with software.'),
  cat('Business Productivity', 'business-productivity', 12, 'Working smarter as a business owner and team.'),
  cat('Software and Technology Trends', 'software-and-technology-trends', 13, 'What is changing in business technology.')
];

const plan = (body) => `> **Editorial draft — not for publication.** Research every claim, add sources under References, edit for your own voice and tick "Fact-checked" before publishing.\n\n${body}`;
const draft = (o) => ({ status: 'draft', factChecked: false, coverImage: '', coverAlt: '', publishAt: '', author: { name: 'Reyven Technologies', role: 'Editorial team', bio: '', avatar: '' }, references: [], faqs: [], seo: { title: '', description: '', canonical: '', ogImage: '', noindex: false }, ...o });

export const SEED_POSTS = [
  draft({
    title: 'Billing Software vs Manual Billing: What Changes for a Small Business',
    slug: 'billing-software-vs-manual-billing', categories: ['billing-and-invoicing', 'business-software'], tags: ['billing', 'GST', 'small business'],
    excerpt: 'Handwritten bills and spreadsheets work until they do not. A practical look at what changes when a small business moves to billing software, and what to check before switching.',
    content: plan(`## Why many businesses still bill by hand

Handwritten bill books and spreadsheets are familiar, cheap and need no training. For a business with a handful of sales a day they can be enough.

## Where manual billing starts to cost money

- **Calculation errors.** Tax, discounts and totals worked out by hand are easy to get wrong, and errors on GST invoices take time to correct.
- **Slow counters.** Looking up prices and writing every line slows each sale when customers are waiting.
- **Credit that is hard to follow.** Customer dues spread across notebooks are easy to forget and hard to prove.
- **Month-end work.** Your accountant needs sales and purchase data organised by tax rate and customer type; collecting that from paper takes hours.

## What billing software does differently

1. Prices, tax rates and HSN/SAC codes are stored once and applied automatically.
2. Invoice numbers, due dates and totals are generated consistently.
3. Each sale and payment updates the customer's balance.
4. Reports for GST returns are produced from the same data.

Our billing software, [BillingOS](/products/billing-software), is one example of this approach: counter billing, GST invoices and inventory share one set of data.

## What to check before switching

- Does it work when your internet connection drops?
- Can it produce the invoice formats your customers and accountant expect?
- How is your data backed up, and can you export it?
- Who will train your staff, and who do you call when something goes wrong?

## A sensible way to move

Start with new sales only, keep your old records for reference, and run both in parallel for a short period until your team is comfortable.

<!-- TODO before publishing: add current GST invoice requirements with a link to an official CBIC/GST portal source; add a real example from a customer with permission. -->`),
    seo: { title: 'Billing Software vs Manual Billing for Small Businesses', description: 'What changes when a small business moves from handwritten bills to billing software, and what to check before switching.', canonical: '', ogImage: '', noindex: false }
  }),
  draft({
    title: 'What Is Consumption-Based Inventory Management?',
    slug: 'what-is-consumption-based-inventory-management', categories: ['consumption-management', 'inventory-management'], tags: ['consumption', 'inventory', 'wastage'],
    excerpt: 'Salons, restaurants and workshops use up materials as they deliver a service. Consumption-based inventory management links each sale to the materials it uses.',
    content: plan(`## Selling items versus consuming materials

A shop sells the same item it buys: one bottle in, one bottle out. A salon or a restaurant is different. A haircut uses shampoo and colour; a plate of biryani uses rice, oil and spices. The materials are consumed in varying amounts as the service is delivered.

## The idea in one line

Consumption-based inventory management records how much material each service or dish is *expected* to use, then compares that with what was *actually* used over a period.

## The basic equation

Opening stock + purchases − consumption − recorded wastage = expected closing stock.

The difference between the expected and the counted closing stock shows where material went unaccounted for.

## What a business learns from it

- The real material cost of each service or menu item.
- Which items or staff use more material than expected.
- How much is lost to spoilage, spills and expiry.

## Getting started without software

Pick your five highest-selling services or dishes, write down the materials each uses, and count those materials weekly. Even this small exercise usually reveals surprises.

## Where software helps

Software can deduct materials automatically with every bill, so the stock record shows what should be left and a count shows what is. In [OutletOS](/products/consumption-management) each product can have a recipe: every bill uses up its materials, waste and counts are recorded, and the stock usage report shows what each item used.

<!-- TODO before publishing: add a worked example with realistic numbers from a real salon or restaurant (with permission); cite sources for any industry wastage figures. -->`),
    seo: { title: 'What Is Consumption-Based Inventory Management?', description: 'How salons, restaurants and service businesses track the materials each sale uses, and what expected-versus-actual usage reveals.', canonical: '', ogImage: '', noindex: false }
  }),
  draft({ title: 'How AI Is Changing Small Business Operations', slug: 'how-ai-is-changing-small-business-operations', categories: ['ai-in-small-businesses', 'artificial-intelligence'], tags: ['AI', 'operations'],
    excerpt: 'A grounded look at where AI already helps small businesses — and where it does not yet.',
    content: plan(`## Outline\n\n- What "AI" means for a small business owner in plain words\n- Tasks where AI tools help today: drafting messages, summarising documents, answering routine questions, reading invoices\n- Tasks where it is not reliable yet: final financial figures, legal or tax decisions\n- Data privacy: what not to paste into public AI tools\n- A short checklist to try one AI tool safely\n\n## Sources to research\n\n- Recent surveys on AI adoption among Indian MSMEs (cite publisher and year)\n- Official guidance on data protection (Digital Personal Data Protection Act, 2023)`) }),
  draft({ title: 'How to Manage Inventory in a Retail Business', slug: 'how-to-manage-inventory-in-a-retail-business', categories: ['inventory-management', 'retail-technology'], tags: ['retail', 'stock'],
    excerpt: 'Reorder levels, stock counts, dead stock and purchase planning for retail stores.',
    content: plan(`## Outline\n\n- Why stock problems hurt cash flow\n- Setting reorder levels for fast movers\n- Cycle counts versus full stock-takes\n- Finding and clearing dead stock\n- Recording purchases and returns correctly\n- How [billing software with inventory](/products/billing-software) keeps stock updated with each sale`) }),
  draft({ title: 'How Restaurants Can Track Food Consumption', slug: 'how-restaurants-can-track-food-consumption', categories: ['restaurant-technology', 'consumption-management'], tags: ['restaurant', 'food cost'],
    excerpt: 'Recipes, standard portions and weekly counts: a practical approach to knowing your food cost.',
    content: plan(`## Outline\n\n- Food cost and why it drifts\n- Standard recipes and portion sizes\n- Weekly counts of key ingredients\n- Recording wastage with reasons\n- Comparing expected and actual usage\n- Where recipe-based stock in [OutletOS](/products/consumption-management) fits`) }),
  draft({ title: 'How Salons Can Control Product Wastage', slug: 'how-salons-can-control-product-wastage', categories: ['salon-management-software', 'consumption-management'], tags: ['salon', 'wastage'],
    excerpt: 'Colour, shampoo and treatment products are a real cost. Simple ways to measure and reduce waste.',
    content: plan(`## Outline\n\n- Where salon products are lost: over-mixing, spills, expiry, untracked use\n- Measuring product per service\n- Backbar versus retail stock\n- Staff habits and training\n- Simple weekly tracking sheet\n- Software support: recipes per service in [OutletOS](/products/consumption-management)`) }),
  draft({ title: 'How Small Businesses Can Automate Daily Operations', slug: 'how-small-businesses-can-automate-daily-operations', categories: ['business-automation', 'business-productivity'], tags: ['automation'],
    excerpt: 'Reminders, reports and documents: the repetitive work worth automating first.',
    content: plan(`## Outline\n\n- Listing the tasks you repeat every day or week\n- Payment reminders\n- Daily sales summaries\n- Document generation from templates ([DocGen](/products/docgen))\n- When automation is not worth it\n- Starting small: one process at a time ([business automation services](/services/business-automation))`) }),
  draft({ title: 'How to Choose the Right Billing Software in India', slug: 'how-to-choose-billing-software-in-india', categories: ['billing-and-invoicing', 'business-software'], tags: ['GST', 'billing software', 'India'],
    excerpt: 'Offline or cloud, retail or B2B, GST reports, support and data ownership: questions to ask before you buy.',
    content: plan(`## Outline\n\n- Know your billing type: counter (retail), business-to-business, or both\n- Offline-first versus cloud: trade-offs for Indian connectivity\n- GST requirements: invoice fields, GSTR-1 and GSTR-3B reports, e-invoicing thresholds (verify current thresholds on the GST portal)\n- Inventory, purchases and multiple locations\n- Staff roles and permissions\n- Backups, data export and who owns your data\n- Support in your language and region\n- Total cost over three years, not just the first-year price`) }),
  draft({ title: 'How Business Owners Can Understand Operational Costs', slug: 'understanding-operational-costs', categories: ['business-productivity', 'consumption-management'], tags: ['costs', 'profit'],
    excerpt: 'Fixed costs, variable costs and the numbers that show whether each sale makes money.',
    content: plan(`## Outline\n\n- Revenue is not profit\n- Fixed versus variable costs, with simple examples\n- Material cost per sale\n- Salaries, rent and utilities in the monthly picture\n- A one-page monthly cost review\n- Tools that keep these numbers current`) }),
  draft({ title: 'How AI Can Help Small Businesses Make Better Decisions', slug: 'how-ai-can-help-small-businesses-make-better-decisions', categories: ['ai-tools-for-business', 'ai-in-small-businesses'], tags: ['AI', 'decisions'],
    excerpt: 'Using AI to summarise your own business data — and the checks that keep decisions sound.',
    content: plan(`## Outline\n\n- Decisions small businesses make every week\n- Good data first: AI cannot fix missing records\n- Asking questions of your sales and expense data\n- Forecasts as guides, not answers\n- Keeping a human in the loop\n- Privacy and accuracy checks`) })
];
