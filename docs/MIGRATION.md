# Migrating to the Reyven Technologies website

This release replaces the public website, the admin panel and the content model. Existing data —
leads, clients, subscriptions, renewal requests, admin accounts and contact settings — is kept.

## What happens on first start

`backend/db/migrations.js` runs automatically when the backend starts and the database is older than
schema version 2:

1. **Backup first.** The current `db.json` is copied to `backend/backups/db-<time>-pre-v2.json`
   (or `BACKUP_DIR`) before anything changes. If the backup fails, the migration does not run.
2. **Settings.** The old flat settings (address, email, phone, WhatsApp number, business hours,
   social links) move into the new `contact` and `social` sections. New sections get defaults:
   company, branding, header, footer, popup, SEO, customer proof, partner program, consent text.
3. **Products.** All existing products are kept but **archived** (marked "Archived from the old
   website", not shown publicly). If an old product's slug clashes with a new one, `-legacy` is
   added. Four products are added from `backend/db/seed/products.json`: General Billing Software
   and Consumption Management Software (primary), DocGen, and Construction Management Software
   (under "Other products").
4. **Services.** Old services are kept as inactive archived records; eight services are added
   (Lead Generation & Digital Marketing starts inactive).
5. **Android apps.** Existing apps are kept, hidden from the website, and their rating/download
   figures removed (those belong to Google Play).
6. **Leads.** Every lead gets `notes`, `assignedTo`, `type` and `company` fields. The old status
   "closed" becomes **Converted** with a note recording the change.
7. **Admin accounts.** Existing accounts become Administrators. If an account still uses the
   default password it is flagged to change it at next sign-in.
8. **Insights.** 13 categories and 10 draft articles are added (drafts only — nothing is published).
9. **Redirects.** Old URLs are added to Admin → Redirects (all 301):

| Old URL | New URL |
| --- | --- |
| /homepage | / |
| /why-choose-us, /client-success | /about |
| /contact-us | /contact |
| /products/billing-os, /products/inventory-management | /products/billing-software |
| /custom-development | /services/custom-software-development |
| /book-a-demo | /book-a-consultation |
| /solutions | /products |
| /solutions/billing-software-for-* | /products/billing-software |
| /solutions/consumption-management-for-* | /products/consumption-management |
| /blog | /insights |
| /roi-calculator | /products |
| /product-intro/* | /products/billing-software (built into the server) |

Ad landing pages keep their URLs: `/lp/product-development`, `/lp/software-development` and
`/lp/web-development` now show the matching service with a working lead form (they are `noindex`).

## Removed

- **ROI calculator** — the product calculator depended on public prices that no longer exist and the
  others relied on assumed uplift figures. The URL redirects to /products.
- **Old landing page content** — the previous `/lp/*` pages displayed unverified figures
  (e.g. "$50M+ funding raised by clients", "75+ products launched") and their forms did not save
  enquiries. They were replaced (see above).
- `public/robots.txt` and the build-time prerenderer — robots.txt and the sitemap are now generated
  by the backend from published content.

## Deployment checklist

```bash
# on the server, in the repository
git pull
npm install          # backend + frontend dependencies
npm run build
# restart the backend (pm2, systemd…) so it loads the new build and runs the migration,
# e.g. `pm2 restart reyven` for a process started with `pm2 start "npm --prefix backend start" --name reyven`.
# Or simply run `npm start`, which builds when needed and starts the server.
```

1. Set `JWT_SECRET` (16+ random characters) in `backend/.env` — the backend refuses to start in
   production without it.
2. Start the backend and check the log for `Backed up db.json to backups/…` and `Migrated database to v2: …`.
3. Sign in at `/admin`, change the password when asked.
4. Admin → **SEO**: confirm the *Website address* (now `https://reyven.in`; update step 8 changes a
   saved `https://reynrel.in` to it automatically). Keep the old domain pointing at the server with a
   domain-level 301 redirect from `reynrel.in` to `reyven.in` in nginx, so old links and search
   rankings carry over:

   ```nginx
   server {
     listen 80; listen 443 ssl;
     server_name reynrel.in www.reynrel.in;
     # ssl_certificate … (a certificate for reynrel.in is still needed for https:// links)
     return 301 https://reyven.in$request_uri;
   }
   ```
5. Admin → **General settings**: review company, contact email and social links (carried over from the
   old site and still using the old name).
6. Admin → **Customer proof**: confirm you have permission to show each customer name listed.
7. Admin → **Products**: review the four products, add real screenshots. Set DocGen's destination to
   *External URL* once its own site is live.
8. Admin → **Insights**: fact-check and complete drafts before publishing (see editorial-plan.md).
9. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Later updates

Each runs once, automatically, the next time the backend starts. `db.json` is backed up first
(`backups/db-<time>-pre-v<N>.json`).

- **v3 — DocGen moves to Other products.** Only if its placement was never changed in the admin.
- **v4 — BillingOS and OutletOS.** General Billing Software is now **BillingOS** and Consumption
  Management Software is now **OutletOS**. Their written content (name, tagline, descriptions,
  benefits, features, industries, use cases, FAQs, page sections, SEO title and description) is
  replaced to match the current releases: AI Plus in both, units, batches and bill reading in
  BillingOS, and KOT, QR menu, appointments and recipe-based stock in OutletOS (no longer "in
  development", so the old roadmap section is removed). **Kept as they are:** URLs, placement,
  publishing status, logo if one was set (otherwise the product logo is added), screenshots,
  videos, banner, destination, header/footer settings, pricing plans, testimonials and any
  section added in the admin. Seeded Insights drafts that named the old products are corrected
  where the sentence is unchanged. `/products/billingos` and `/products/outletos` redirect to the
  product pages. If you had edited either product's text in the admin, compare it with the
  `pre-v4` backup.
- **v5 — OutletOS and AI Plus.** AI Plus joins the OutletOS tagline, *AI Plus online* is added as
  a feature, and the AI Plus FAQ and feature list mention that each size (Half / Full) is checked
  with its own price. Only text still exactly as first written is changed.
- **v6 — Screenshots, the new OutletOS logo and the latest features.** BillingOS and OutletOS get
  four real screenshots each, with a caption (only if the product has no screenshots yet). The
  OutletOS logo becomes the new drawing (`/assets/products/outletos-logo.svg`, only if the logo
  was still the old one). New lines: invoice copies, back-dated bills, PDF sharing from a phone,
  the staff check, the Dashboard's "Needs your attention" card, export for your CA, login lock,
  the Windows installer and the record of voids, deletes and edits (BillingOS); AI Plus in the
  headline points, custom access per person, the sign-in screen with your logo, one bill per tap,
  and a year of bills tested (OutletOS). A line is changed only if it is still exactly as first
  written, and a new line is added only next to a line that is still there.
- **v7 — Product page visuals.** Adds the new *How it works* diagram section right after the hero
  of BillingOS and OutletOS, the fix under each problem, icons for workflow steps and benefits on
  every product, and the layered hero picture. Only what is empty or still exactly as seeded is
  filled in: hero text, pictures, problem fixes and icons you changed in the admin stay as they
  are, and a page that already has a diagram section does not get a second one.
- **v8 — New web address.** `reynrel.in` becomes `reyven.in` wherever the site's own content uses it:
  the *Website address* under SEO (so the sitemap, canonical links and share previews use the new
  domain), and links in settings, products, services, apps, blog posts and redirects. Leads,
  clients, subscriptions and logs stay as they were recorded, and email addresses are not changed.
- **v9 — Partner program.** Adds partner accounts, referrals and payouts, and the program settings:
  ₹5,000 minimum withdrawal, payment within 7 days, and starting commission of ₹1,000 per BillingOS
  sale and ₹1,500 per OutletOS sale (to be confirmed in Admin → Partner program → Commission &
  rules). Partner inquiries from the old form are copied into Applications (the leads stay). The
  partner page introduction is updated only if it is still the original text, and the old
  "partner portal link" setting is removed.
- **v10 — Records from the earlier partner system.** The partner system that was added and removed
  in November 2026 left partner records in an older format in the database. They caused an
  *Internal server error* on partner login. They are moved, unchanged, into `legacyPartners`, and
  each one with a valid mobile number becomes an application in Admin → Partners → Applications.
  Approving it creates a new password for the partner.
- **v11 — DocGen icon.** DocGen gets its product icon, unless a logo was already chosen in
  Admin → Products.
- **v12 — Partner applications, verification and agreement.** Adds the partnership agreement
  (version 1, editable in Admin → Partner program → Commission & rules), the email log, and the
  earnings-estimate setting. The partner page headline changes to "Earn extra income selling
  business software." only if it was still the original text. Existing partners and applications
  are not changed; applications approved from now on go through verification before they are
  active. Verification documents are stored in `backend/private/` — include it in your backups.

## Rolling back

Stop the backend, copy the `pre-v2` backup over `backend/db.json`, check out the previous release and
rebuild. Admin → Backups also lists and downloads every backup.
