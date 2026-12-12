# Admin guide

Sign in at **/admin**. What you see depends on your role (Administrator, Content editor, Sales).

## Daily: leads

- **Leads** lists every enquiry: contact forms, consultation and demo requests, the callback popup,
  service enquiries and ad landing pages. New leads are highlighted.
- Filter by status, type, source, person assigned, date range, or search by name/phone/email/business.
- Open a lead to call, WhatsApp or email in one click, change its status, assign it, and add notes.
  Status changes and assignments are recorded on the lead's timeline.
- Statuses: **New → Contacted → Qualified → Follow-up → Converted / Lost**.
- **Export CSV** downloads the current filtered list (Sales and Administrators).
- Each lead shows where it came from: the form, the page, the first page of the visit, the referring
  site and any UTM campaign tags — and when the person gave consent, with which consent text version.
- Delete a lead only if it is spam or the person asks for their data to be removed (Administrators).
- **Partner inquiries** is the same list filtered to partner program applications.

## Customers and renewals

- **Customers** holds the businesses that bought a product, with each product licence, its amount and
  its renewal date. Customers do not sign in anywhere; this is an internal record.
- Open a converted lead and choose **Create customer** to copy the contact details across.
- The list shows who is due in the next 30 days or has expired. **Remind** opens WhatsApp with a
  ready-written renewal message; nothing is sent automatically.
- After a customer pays, choose **Renew** on the licence to move the renewal date forward one year.
- The dashboard lists renewals due in the next 30 days.

## Content

### Products
- *Basics*: name, URL slug, descriptions, category, **Placement** (Primary = spotlight on the home
  page; Other products = listed separately), status (Draft / Published / Archived), order.
- *Content*: benefits, feature cards (mark unfinished features **In development** — the site labels
  them clearly), use cases, industries, FAQs.
- *Media*: logo, thumbnail, banner, screenshots (with alt text), videos. Without images the site
  shows a built-in illustration, captioned as an illustration.
- *Page*: the sections of the product page. Tick to show/hide, arrows to reorder, open to edit.
  Sections marked "uses product data" show fields from the Content and Media tabs.
- *Destination*: CMS page, custom React/HTML page, or external URL (e.g. a product's own subdomain).
  Header & footer options: show or hide, light/dark, product colours, logo and custom menu links.
- *SEO*: title (≈60 characters), description (≈155), keywords, canonical, social image, noindex,
  structured-data type.
- **Duplicate** (copy icon in the list) to start a new product from an existing one; the copy is a draft.

### Services
Same idea, simpler. Inactive services are hidden everywhere (menus, footer, pages, forms).
There is deliberately no pricing or package module.

### Insights (blog)
1. Write as **Draft**, move to **In review** for a colleague to check.
2. Verify every fact against a primary source and list the sources under **References**.
3. Tick **Fact-checked and approved**, then choose **Published**, or **Scheduled** with a publish
   date (it goes live within a minute of that time).
The website hides the Insights section from search engines until at least one article is published.

### Categories & tags, Media library
- Category pages appear once they contain a published article. Rename/merge/remove tags under **Tags**.
- Media: PNG, JPG, WebP, GIF, AVIF, PDF up to 5 MB. Always add alt text.

## Website settings (Administrators)

| Page | What it controls |
| --- | --- |
| Header & menu | menu items, products/services dropdowns, header button |
| Footer | columns, links, legal links, theme |
| Theme | logo and brand colours |
| Lead popup | delay, exit intent, mobile scroll trigger, frequency, texts, optional fields, excluded pages |
| SEO | website address, title template, default description and image, Search Console / Bing verification, Google Analytics ID, indexing switch, areas served, official profiles |
| Pages | search title/description/H1 for fixed pages (home, about, contact…) |
| Redirects | old URL → new URL (301 permanent / 302 temporary), with hit counts |
| Customer proof | testimonials, customer names, case studies — only with permission; empty = hidden |
| Partner program | show/hide the partner page, intro text, partner portal link |
| Company, Contact, Social media, Form consent | company details, contact details, social links, form consent text |

## Users, audit log, backups (Administrators)
- Create one account per person with the smallest role they need. New users must change their
  temporary password at first sign-in. Changing someone's role or password signs them out.
- The **Activity log** shows who changed what and when (sign-ins, edits, exports, deletions).
- **Backups**: automatic daily backup plus before upgrades; "Back up now" before big changes;
  download a copy regularly and keep it somewhere safe — it contains customer data.

## Custom product pages (developers)
See `frontend/src/products/README.md`. In short: `npm run create:product`, build the page, deploy,
then select it under Products → Destination.
