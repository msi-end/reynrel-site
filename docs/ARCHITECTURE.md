# Architecture

```
frontend/   React 18 + Vite + Tailwind. Public website, admin panel, client portal, partner dashboard.
backend/    Express + lowdb (db.json). API, server-side rendering, sitemap, uploads, backups.
shared/     cms-schema.js — content schemas used by the admin forms AND the API validator.
Rendil_Partner/  Separate partner platform (own backend, frontend and database).
```

## Request flow

```
Browser ─► Express (backend/server.js)
            ├─ /api/public/*      published content (JSON)
            ├─ /api/leads         public lead form endpoint (rate-limited, consent required)
            ├─ /api/admin/*       admin API (JWT + role permissions, audited)
            ├─ /sitemap.xml, /robots.txt   generated from published content
            ├─ redirects          from Admin → Redirects (301/302)
            ├─ /products/<slug>   external → 302; custom HTML → served with shared header/footer
            ├─ /admin, /client, /partner    browser-only app shell
            └─ everything else    server-rendered React (backend/lib/ssr.js)
```

### Server-side rendering

`npm run build` in `frontend/` produces:

- `dist/` — browser assets and `index.html` (the HTML template),
- `dist-ssr/entry-server.js` — the server renderer.

For each page request the backend calls `render(url, { site, resolve })`. Components read data with
`useResource('/products/x')`; on the server that resolves synchronously from the database
(`backend/lib/publicData.js#resolvePublic`), in the browser it reads the same data from
`window.__RV_DATA__` (embedded in the page) and then from `/api/public/*` on navigation.
So crawlers, AI assistants and visitors receive the same complete HTML, with titles, meta tags and
JSON-LD in the `<head>`.

Rendered pages are cached in memory. The cache is cleared whenever content changes in the admin and
every 60 seconds (so scheduled articles go live on time). **Restart the backend after a new frontend
build** so it loads the new renderer.

### Content model

`shared/cms-schema.js` defines products (with 20 reorderable page section types), services, articles,
categories, Android apps, redirects, site settings and page SEO. Adding a field there makes it
appear in the admin form and be accepted by the API. The validator (`backend/lib/validate.js`) drops
unknown keys, trims and length-limits text, allows only http(s)/mailto/tel/site-relative links, and
validates colours, numbers, dates and options.

Markdown (product descriptions, articles) is rendered on the server with raw HTML escaped and links
restricted to safe schemes (`backend/lib/markdown.js`).

### Product destinations

| Type | Behaviour |
| --- | --- |
| CMS | Built from the product's fields and enabled sections (`frontend/src/site/product/Sections.jsx`). |
| Custom React | `frontend/src/products/<folder>/index.jsx`, discovered by `registry.js`, server-rendered inside the site shell. |
| Custom HTML | `frontend/src/products/<folder>/index.html`, copied to `dist/products/` at build; the server injects SEO tags and the shared header/footer. |
| External | `/products/<slug>` redirects (302) to the URL; cards link straight to it. |

Each product can hide the global header/footer, switch them to dark, set its own colours, logo and
menu (Admin → Products → Destination). Code is never uploaded through the admin: custom pages are
created with `npm run create:product`, reviewed and deployed like any other code.

### Roles

| Role | Permissions |
| --- | --- |
| Administrator | everything |
| Content editor | dashboard, products, services, articles, categories/tags, media, Android apps, page SEO, redirects |
| Sales | dashboard, leads and partner inquiries (view, update, notes, assign, export) |

Tokens carry a version number: changing a user's role, status or password signs them out everywhere.
Deleting leads, users, settings, audit log and backups are administrator-only.

## Security measures

- Role-based access on every admin route; every write is recorded in the audit log.
- Login rate limits (per IP and per username) and constant-time comparison for unknown users.
- `JWT_SECRET` required in production; admin sessions expire after 12 hours.
- Default admin password must be changed (banner until it is).
- Lead form: consent required and stored with its text version, honeypot field, minimum fill time,
  rate limit, server-side validation, duplicate merge.
- Uploads: type detected from file contents (not the name), images and PDF only (no SVG), 5 MB limit,
  random file names, served with a restrictive Content-Security-Policy.
- CSV export neutralises spreadsheet formulas.
- Security headers (nosniff, frame-options, referrer and permissions policy, HSTS over HTTPS).
- The admin API uses bearer tokens (not cookies), so cross-site request forgery does not apply.
- Daily database backups (30 kept) plus a backup before every migration. Partner verification
  documents live in `backend/private/partner-docs/` (not served publicly, not in db.json): back that
  folder up separately.
- No secrets in the frontend bundle; Google Analytics loads only after cookie consent.

## Local development

```bash
npm install     # installs backend + frontend, creates backend/.env
npm run dev     # everything on http://localhost:4000
```

`npm run dev` starts the backend with `--dev`: Express runs Vite in middleware mode
(`backend/lib/devServer.js`), so the API, server-rendered pages, the admin panel and live reload
(over the same port's websocket) share one port. Pages are server-rendered from the source files on
every request, exactly as in production. Backend files restart the server automatically
(`node --watch`).

`npm start` builds when the source is newer than the last build (`scripts/start.mjs`) and runs the
backend in production mode, serving `frontend/dist` and rendering with `frontend/dist-ssr`.
