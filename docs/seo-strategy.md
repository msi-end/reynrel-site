# SEO, AEO/GEO and ASO strategy

## Technical (built in)
- Server-rendered HTML for every public page, with title, description, canonical, Open Graph and
  Twitter tags in the first response.
- `/sitemap.xml` generated from published products, active services, live articles and categories with
  articles; drafts, noindex items and external products are excluded. `/robots.txt` blocks `/admin`,
  `/client` and `/api`, or everything when indexing is switched off in Admin → SEO.
- 301 redirects for all old URLs; trailing slashes and `index.html` normalised.
- Real 404 status for missing pages; empty sections (no posts, no apps) return 404/noindex instead of
  thin pages.
- Images lazy-loaded with alt text; hashed assets cached for a year; compression on.
- Measure before claiming: run Lighthouse and Search Console's Core Web Vitals report after launch.

## On-page
- One H1 per page; product/service/article titles and descriptions editable per item; fixed pages
  editable under Admin → Pages.
- Breadcrumbs on inner pages (visible and as `BreadcrumbList`).
- Internal links: product ↔ related products, services ↔ enquiry form, articles ↔ related articles and
  relevant product CTA.

## Structured data (only what is true)
| Type | Where |
| --- | --- |
| Organization + WebSite | home page (name, logo, contact, `sameAs` from Admin → SEO) |
| SoftwareApplication (or Product) | product pages — **no** `aggregateRating`/`review` unless real reviews exist |
| Service | service pages |
| Article | Insights articles (author, dates) |
| BreadcrumbList | inner pages |
| FAQPage | only where the FAQ is visible on the page |
| ItemList | product and service index pages |
| MobileApplication | /android-apps, for enabled apps |

## Local SEO (Assam / Guwahati / Nagaon)
- The address in Admin → General settings is the real office (Guwahati) and appears in the footer,
  contact page and Organization schema.
- **Do:** create and verify a Google Business Profile for the real address; keep name, address and
  phone identical everywhere; ask real customers for Google reviews.
- **Do:** mention Assam/North East in copy where true ("on-site setup in Guwahati", "support in
  Assamese, Hindi and English" — only if true).
- **Don't:** create pages per town (doorway pages) or claim offices where there are none. Nagaon and
  other towns can be named in case studies or service-area text if you genuinely serve customers there.
  Admin → SEO → "Areas you genuinely serve" feeds `areaServed`.

## International
- `en-IN` locale and INR context. The lead form supports international phone numbers and countries.
- If you sell abroad later: add country pages only with real local offers, and `hreflang` at that time.

## AEO / GEO (answer engines and AI assistants)
- Pages answer questions directly in the first paragraph; FAQs written as real questions.
- Articles cite primary sources (GST portal, CBIC, government notifications) under References.
- Consistent entity facts (company name, location, products) across site, Google Business Profile and
  social profiles; listed in `sameAs`.
- Avoid unverifiable superlatives — AI systems and reviewers discount them.

## ASO (Android apps)
Admin → Android apps stores listing copy within Google Play limits (title 30 characters on Play,
short description 80, full description 4,000), feature graphic and screenshots, version and category.
Research keywords with Play Console search terms and competitors' listings; Google Play has no keyword
field, so use the words naturally in the title and descriptions. Ratings are shown only on Play.

## Measuring
- Google Search Console + Bing Webmaster Tools (verification codes in Admin → SEO).
- GA4 (ID in Admin → SEO) loads only after cookie consent; leads carry UTM and landing page data, so
  campaign performance can be read from the Leads export even without analytics consent.
