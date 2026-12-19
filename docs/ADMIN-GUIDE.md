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

The menu group **Partner program** runs the whole program. People apply on the website, you review
them, they verify their identity and accept the agreement online, and then they sell, refer
businesses and get paid once their balance reaches the minimum (₹5,000 by default).

**The website.** `/partners` explains the program and shows an *estimated* extra income (10 sales a
month ≈ ₹30,000 by default) with a calculator. The commission per product is never shown on the
website, only to approved partners in their dashboard. Every "Apply now" button opens the separate
application page `/partners/apply` (also the page to use in ads). `/partners/terms` shows the
partnership agreement. On phones, `/partners` has an "Apply now" bar fixed at the bottom.

### From application to partner

1. **Applications → 1. New applications.** Name, mobile, email, address, what they do now (job,
   business, freelancer, student, other) with business name or job details, and the ad they came
   from. Call them if you need to, then **Approve** (they get an approval email) or **Reject**.
2. **Applications → 2. Waiting for documents.** After your call, open the applicant and press
   **Send verification link**. They get a personal link (valid 14 days) by email, and you get a
   ready WhatsApp message with the same link. On that page they upload their Aadhaar card (front;
   back optional), a selfie and optionally their PAN card, and read and accept the partnership
   agreement by typing their name. Sending a new link makes the old one stop working.
3. **Applications → 3. Documents to check.** Open the applicant: the documents are shown on their
   page (click one to open it full size), with the agreement version, time, IP address and the
   name they typed. If everything is fine, press **Documents OK: onboard partner**. If not,
   **Ask to send again** with a note (the note is shown to them).
4. **Onboarded.** The partner gets a welcome email with a link to set their own password (valid 7
   days). You also get a WhatsApp message with that link and a temporary password as a fallback.
   *Send welcome link again* on their page makes a new link.

*Onboard without verification* (on a new or approved applicant) skips the documents and agreement,
for people you already know. **Add partner** (on Partners) adds someone you signed up yourself and
makes them active straight away.

Verification documents are kept in `backend/private/partner-docs/` (outside the public website) and
only staff with the partner permission can open them. **Back up that folder with `db.json`.**
Deleting a partner deletes their documents.

### Running the program

1. **Commission & rules** (Administrators):
   - *Commission per product*: a fixed ₹ amount per sale, or a % of the sale (then enter the usual
     sale price). Untick a product to keep it out of the program.
   - *Earnings estimate on the website*: the website multiplies an average earning per sale by the
     number of sales. Until you save this page once it uses ₹3,000 per sale (10 sales ≈ ₹30,000).
     After that it uses the average of the product commissions, unless you enter your own amount
     (e.g. 3000 when your usual mix of products earns about that).
   - *Emails*: whether email is set up, and where new applications and documents are announced.
   - *Withdrawals*, the partner page headline, the "Our partners" list, and the links for your ads.
   - *Partnership agreement*: the text applicants accept. Each saved change becomes a new version;
     each partner's page shows the version they accepted. Have it checked by your legal adviser.
2. **Partners → a partner** shows their balance and progress to the minimum, referrals, payouts,
   profile, payout details (UPI or bank, PAN), internal notes, emails sent to them, and:
   - *Commission for this partner*: a special rate per product, used instead of the standard rate.
   - *Show on the website*: list them under "Our partners". Ask them first. Phone numbers and
     emails are never shown.
   - *Reset password*, *Pause* (signs them out) and *Make active*.
   - A partner who has earned commission cannot be deleted; pause them instead.
3. **Referrals & sales.** Move each referral along: *New → Demo / talking → Paid* or *Did not buy*.
   Mark **Paid** when the customer has paid: enter the amount (without GST) and the commission is
   worked out from the partner's rate, or type a different commission. The rate is fixed at that
   moment; changing rates later does not change it.
4. **Payouts** (Administrators). Partners press *Withdraw* once their balance reaches the minimum.
   Send the money, then **Mark paid** with the reference (UTR), which the partner sees.

The Sales role can handle applications, partners and referrals; payouts, commission rules and the
agreement are for Administrators. To count applications from ads, add your **Meta Pixel ID** in
Website → SEO & tracking.

### Email

Emails go to applicants when they apply, are approved, get the verification link, send their
documents and are onboarded; and to you for each new application and each set of documents. Every
email is listed on the partner's page. Until email is set up they show **Not sent**: nothing is
lost, but use the WhatsApp buttons instead.

To send them, add your mail provider's SMTP details to `backend/.env` and restart:

```
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=partners@yourdomain.in
SMTP_PASS=your-smtp-password
MAIL_FROM=Reyven Partners <partners@yourdomain.in>
```

Any SMTP service works (Google Workspace, Zoho Mail, Amazon SES, Brevo…). The wording of each email
is in `backend/lib/mailer.js` (`TEMPLATES`); to use a provider's HTTP API instead of SMTP, change
`deliver()` in the same file.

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
