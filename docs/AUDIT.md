# Audit of the previous website (December 2026)

Findings from reviewing the code before the transformation, and what was done about each.

## Integrity of claims
| Finding | Action |
| --- | --- |
| `/lp/*` landing pages showed unverified figures ("3x faster time-to-market", "$50M+ funding raised by clients", "75+ products launched"). | Replaced with factual, CMS-driven landing pages. |
| The same landing-page forms showed "thank you" after a timer but **never sent the enquiry anywhere** — every lead from those campaigns was lost. | New forms post to the leads API; leads are stored with campaign (UTM) data. |
| Android apps listed ratings and download counts typed into the admin. | Removed; only Google Play shows those. |
| ROI calculator relied on assumed uplift percentages and on product prices that are no longer public. | Removed, URL redirected. |
| Legal pages named the old company and hard-coded contact details. | Rebranded; contact details now come from settings. Privacy policy updated for consent and attribution data. |

## Security
| Finding | Action |
| --- | --- |
| Admin sessions lasted 30 days; a missing `JWT_SECRET` only surfaced as a failed sign-in. | 12-hour admin sessions; production refuses to start without a 16+ character `JWT_SECRET`. |
| Single admin role; no audit trail; default password `admin123` could stay in use. | Roles (admin/editor/sales), per-request permission checks, token revocation, audit log, forced password change. |
| No login throttling. | Per-IP and per-username rate limits. |
| Lead endpoint had a honeypot only, and no consent record. | Consent required and stored with its text version, plus timing check, rate limit and country-aware phone validation. |
| Uploads trusted the type declared by the browser and kept the original file extension (an SVG or HTML file labelled as an image could be stored and served). | Content sniffing, image/PDF allow-list (no SVG), size limit, random names, sandbox CSP. |
| No backups. | Daily and pre-migration backups, admin download. |

## SEO and performance
| Finding | Action |
| --- | --- |
| Pages were prerendered once at build time, so admin edits did not reach crawlers until the next deploy. | Server-side rendering at request time from the database, with an in-memory cache cleared on every change. |
| Static robots.txt and a hard-coded sitemap. | Generated from published content; honours "noindex" and the indexing switch. |
| Every public page preloaded a 531 KB icon bundle (the whole icon library, via one shared helper). | Chunking fixed; public pages now load about a third of the previous JavaScript. |
| Products and services were hard-coded in the frontend. | Managed in the admin, with per-page SEO and structured data. |

## Kept as they were
Client portal, clients, subscriptions, renewal requests and their admin pages; WhatsApp reminder
links; the partner platform (rebranded only).
