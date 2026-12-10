# Custom product pages

Most product pages are built in the admin panel (Admin → Products, page type **CMS page**).
When a product needs a page the CMS template cannot express, a developer creates a custom page here.

```bash
cd frontend
npm run create:product
```

The generator asks for the product name, folder name, page type (React or HTML), whether to use the
an optional primary colour (used when the product has none set in the admin). It creates:

```
src/products/<folder>/
  manifest.json          name, type, optional primary colour
  index.jsx | index.html the page
  components/ sections/  (React) building blocks
  styles/                page styles
  scripts/               (HTML) page script
  assets/                images and other files
```

Then select it in **Admin → Products → Destination → Page type → Custom React/HTML page**.

| Type | How it works |
| --- | --- |
| React | Rendered inside the website shell, server-rendered for SEO, receives the product's CMS data as `product`. Found automatically by `registry.js`. |
| HTML | Plain HTML copied to `dist/products/<folder>/` at build time. The server inserts the shared header and footer at `<!-- rv:header -->` and `<!-- rv:footer -->`, plus SEO tags from the admin. Reference files with absolute paths: `/products/<folder>/...`. |
| External | No folder needed: set Page type to *External URL* (for example `https://docgen.reyven.in`). |

Security: the admin panel never uploads or executes code. Custom pages go through code review and a normal deployment.
