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
- Leads that came through a partner's referral link show the partner under *Source & consent*.
- Partner inquiries sent with the old partner form are still under `/admin/partner-inquiries`;
  they were also copied into **Partner program → Applications**.

## Partner program

The menu group **Partner program** runs the whole program. Partners apply on the website, you
approve them, they refer businesses, and you pay their commission once their balance reaches the
minimum (₹5,000 by default).

1. **Commission & rules** (Administrators). Before running ads, set for each product what a partner
   earns: a fixed ₹ amount per sale, or a % of the sale (then enter the usual sale price so the
   website can show it in rupees). Untick a product to keep it out of the program. Here you also set
   the minimum withdrawal, how many days you take to pay, the partner page headline, and whether the
   "Our partners" list is shown. The page also has the links to use in Facebook and Instagram ads.
   Until you save this page once, the dashboard reminds you that the amounts are only starting numbers.
2. **Applications.** Everyone who applies on `/partners` or the ad page `/partners/apply` appears
   here, with the ad (UTM source and campaign) they came from. Call or WhatsApp them, then
   **Approve**: a temporary password is created and shown once, with a ready WhatsApp message
   containing the sign-in link `/partner`. **Reject** if they are not a fit.
3. **Add partner** (on Applications or Partners) adds someone you signed up yourself. They are active
   straight away and you get their temporary password.
4. **Partners → a partner** shows their balance and progress to the minimum, their referrals and
   payouts, profile, payout details (UPI or bank, PAN), internal notes, and:
   - *Commission for this partner*: a special rate per product, used instead of the standard rate.
   - *Show on the website*: list them under "Our partners" with their business name, one line,
     website and logo. Ask them first. Phone numbers and emails are never shown.
   - *Reset password*, *Pause* (signs them out; they cannot sign in) and *Make active*.
   - A partner who has earned commission cannot be deleted; pause them instead.
5. **Referrals & sales.** Businesses partners added in their dashboard, enquiries from a partner's
   referral link, and ones you add. Move each along: *New → Demo / talking → Paid* or *Did not buy*.
   Mark **Paid** when the customer has paid: enter the amount (without GST) and the commission is
   worked out from the partner's rate, or type a different commission. The rate is fixed at that
   moment; changing rates later does not change it.
6. **Payouts** (Administrators). Partners press *Withdraw* once their balance reaches the minimum.
   Send the money by UPI or bank transfer, then **Mark paid** with the reference (UTR), which the
   partner sees. *Rejected* puts the amount back in their balance (say why in the note). *Record a
   payment* on a partner's page records money you sent without a request.

The Sales role can handle applications, partners and referrals; payouts and commission rules are
for Administrators. To count applications from ads, add your **Meta Pixel ID** in
Website → SEO & tracking (it loads only after a visitor accepts cookies).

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

### Categories & tags, Media library, Android apps
- Category pages appear once they contain a published article. Rename/merge/remove tags under **Tags**.
- Media: PNG, JPG, WebP, GIF, AVIF, PDF up to 5 MB. Always add alt text.
- Android apps: store listing text within Google Play limits (30-character title on Play, 80-character
  short description, 4,000-character full description). Enable "Show on the website" to list an app
  on /android-apps.

## Website settings (Administrators)

| Page | What it controls |
| --- | --- |
| Navigation & header | menu items, products/services dropdowns, header button |
| Footer | columns, links, legal links, theme |
| Theme | logo and brand colours |
| Lead popup | delay, exit intent, mobile scroll trigger, frequency, texts, optional fields, excluded pages |
| SEO | website address, title template, default description and image, Search Console / Bing verification, Google Analytics ID, indexing switch, areas served, official profiles |
| Pages | search title/description/H1 for fixed pages (home, about, contact…) |
| Redirects | old URL → new URL (301 permanent / 302 temporary), with hit counts |
| Customer proof | testimonials, customer names, case studies — only with permission; empty = hidden |
| Partner program | moved to Partner program → Commission & rules |
| General settings | company details, contact details, social links, form consent text |

## Users, audit log, backups (Administrators)
- Create one account per person with the smallest role they need. New users must change their
  temporary password at first sign-in. Changing someone's role or password signs them out.
- The **Audit log** shows who changed what and when (sign-ins, edits, exports, deletions).
- **Backups**: automatic daily backup plus before upgrades; "Back up now" before big changes;
  download a copy regularly and keep it somewhere safe — it contains customer data.

## Custom product pages (developers)
See `frontend/src/products/README.md`. In short: `npm run create:product`, build the page, deploy,
then select it under Products → Destination.
