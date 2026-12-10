#!/usr/bin/env node
// Creates a custom product page folder in src/products/<folder>/.
//
//   npm run create:product                         (asks questions)
//   npm run create:product -- --name "DocGen" --type react
//   npm run create:product -- --name "DocGen" --folder docgen --type html --color "#0F766E"
//
// The folder is picked up automatically by the build (React pages via src/products/registry.js,
// HTML pages are copied to dist/products/<folder>/). Nothing is registered in the database: you
// choose the page in Admin → Products → Destination, so publishing stays a deliberate step.
import fs from 'fs';
import path from 'path';
import readline from 'readline/promises';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRODUCTS = path.join(ROOT, 'src/products');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    if (k.startsWith('no-')) out[k.slice(3)] = false;
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) out[k] = argv[++i];
    else out[k] = true;
  }
  return out;
}
const slugify = (v) => String(v || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const pascal = (s) => s.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('') || 'Product';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const interactive = process.stdin.isTTY && !args.yes;
  const rl = interactive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  const ask = async (q, def) => {
    if (!rl) return def;
    const a = (await rl.question(`${q}${def !== undefined && def !== '' ? ` (${def})` : ''}: `)).trim();
    return a || def;
  };

  const name = args.name || (await ask('Product name', ''));
  if (!name) fail('A product name is required (--name "My Product").');
  const folder = slugify(args.folder || (await ask('Folder name (lowercase, dashes)', slugify(name))));
  if (!/^[a-z0-9-]+$/.test(folder)) fail('The folder name may only contain a–z, 0–9 and dashes.');
  const dir = path.join(PRODUCTS, folder);
  if (fs.existsSync(dir)) fail(`src/products/${folder} already exists. Choose another folder name.`);
  let type = String(args.type || (await ask('Page type: react or html', 'react'))).toLowerCase();
  if (!['react', 'html'].includes(type)) fail('Type must be "react" or "html".');
  const color = String(args.color || (await ask('Primary colour (hex, optional)', '')) || '');
  if (color && !/^#[0-9a-f]{6}$/i.test(color)) fail('Colour must look like #2F6BDE.');
  rl?.close();

  const files = type === 'react' ? reactFiles({ name, folder, color }) : htmlFiles({ name, folder, color });
  const manifest = { page: folder, name, type, primaryColor: color, createdAt: new Date().toISOString().slice(0, 10) };
  files['manifest.json'] = JSON.stringify(manifest, null, 2) + '\n';
  files['assets/.gitkeep'] = '';
  for (const [rel, content] of Object.entries(files)) {
    const f = path.join(dir, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, content);
  }

  const list = Object.keys(files).sort().map((f) => `    src/products/${folder}/${f}`).join('\n');
  console.log(`
✔ Created a custom ${type.toUpperCase()} product page: src/products/${folder}/

${list}

Next steps
  1. Build the page:      edit src/products/${folder}/${type === 'react' ? 'index.jsx' : 'index.html'}
  2. Preview locally:     npm run build, start the backend, then open the product URL
  3. Deploy:              commit, push and deploy as usual (npm run build on the server)
  4. Connect it:          Admin → Products → (choose or create the product) → Destination
                          → Page type "${type === 'react' ? 'Custom React page' : 'Custom HTML page'}" → Custom page "${folder}" → Save
  5. Header & footer:     Admin → Products → Destination → Header & footer (show/hide, theme, colours,
                          logo and menu for this product)

The admin panel never uploads or runs code; custom pages always go through code review and deployment.
`);
}

function fail(msg) { console.error(`✖ ${msg}`); process.exit(1); }

function reactFiles({ name, folder, color }) {
  const C = pascal(folder);
  return {
    'index.jsx': `// Custom product page for ${name}. Selected in Admin → Products → Destination → "Custom React page".
// It renders inside the website shell (shared header and footer, configurable per product in the admin),
// is server-rendered for search engines, and receives the product's CMS data as \`product\`.
import React from 'react';
import Seo from '../../components/Seo';
import { Container, Section } from '../../site/components/ui';
import { CtaBand } from '../../site/components/blocks';
import Hero from './components/Hero';
import Features from './sections/Features';
import './styles/${folder}.css';

export default function ${C}Page({ product }) {
  return (
    <div className="rv-product-${folder}">
      <Seo title={product.seo?.title || product.name} description={product.seo?.description || product.shortDescription}
        path={\`/products/\${product.slug}\`} image={product.seo?.ogImage || product.banner} />
      <Hero product={product} />
      <Features product={product} />
      <Section tone="soft">
        <Container>
          <p className="text-center text-rv-slate">Add more sections in src/products/${folder}/sections/.</p>
        </Container>
      </Section>
      <CtaBand title={\`Want to see \${product.name} in action?\`} text="Book a free demo with our team." primary="Contact Our Team" />
    </div>
  );
}
`,
    'components/Hero.jsx': `import React from 'react';
import { Button, Container } from '../../../site/components/ui';
import { useConsult } from '../../../site/components/ConsultModal';

export default function Hero({ product }) {
  const consult = useConsult();
  return (
    <section className="border-b border-rv-line bg-white">
      <Container className="py-16 text-center md:py-24">
        <h1 className="text-[40px] font-semibold tracking-[-0.03em] text-rv-ink md:text-[56px]">{product.name}</h1>
        {product.tagline && <p className="mx-auto mt-5 max-w-2xl text-lg text-rv-slate">{product.tagline}</p>}
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={() => consult.open({ type: 'product', productId: product.id, productName: product.name, source: 'product-${folder}' })}>
            {product.cta?.label || 'Request a demo'}
          </Button>
        </div>
      </Container>
    </section>
  );
}
`,
    'sections/Features.jsx': `import React from 'react';
import { CheckItem, Section, SectionHeading } from '../../../site/components/ui';

// Uses the features entered in Admin → Products → Content, so marketing copy stays editable.
export default function Features({ product }) {
  if (!product.features?.length) return null;
  return (
    <Section>
      <SectionHeading title="What you can do" />
      <ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
        {product.features.map((f) => <CheckItem key={f.title}>{f.title}{f.status === 'planned' ? ' (in development)' : ''}</CheckItem>)}
      </ul>
    </Section>
  );
}
`,
    [`styles/${folder}.css`]: `/* Styles for the ${name} page only. Prefer Tailwind classes; scope custom CSS under .rv-product-${folder}. */
.rv-product-${folder} {}
/* Brand colours for this page: Admin → Products → Destination → Header & footer → primary/accent colour. */
`
  };
}

function htmlFiles({ name, folder, color }) {
  const base = `/products/${folder}`;
  return {
    'index.html': `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Title, description, canonical and social tags come from Admin → Products → SEO and are added by the server. -->
  <link rel="stylesheet" href="${base}/styles/${folder}.css" />
</head>
<body>
  <!-- rv:header -->
  <main class="p-${folder}">
    <section class="p-hero">
      <h1>${esc(name)}</h1>
      <p>Describe what ${esc(name)} does and who it is for.</p>
      <a class="p-btn" href="/book-a-consultation?product=${folder}">Request a demo</a>
    </section>
    <!-- Add your sections here. Put images in assets/ and reference them as ${base}/assets/file.png -->
  </main>
  <!-- rv:footer -->
  <script src="${base}/scripts/main.js" defer></script>
</body>
</html>
`,
    [`styles/${folder}.css`]: `/* Styles for the ${name} page. Scoped under .p-${folder} so they do not affect the shared header and footer. */
.p-${folder} { --p-primary: ${color || '#2F6BDE'}; font-family: Inter, system-ui, sans-serif; color: #121833; }
.p-${folder} .p-hero { max-width: 960px; margin: 0 auto; padding: 96px 20px; text-align: center; }
.p-${folder} h1 { font-size: clamp(36px, 6vw, 56px); letter-spacing: -0.03em; line-height: 1.08; margin: 0; }
.p-${folder} p { font-size: 18px; color: #4a5068; margin: 20px auto 0; max-width: 640px; }
.p-${folder} .p-btn { display: inline-block; margin-top: 32px; padding: 12px 22px; border-radius: 10px; background: var(--p-primary); color: #fff; font-weight: 600; text-decoration: none; }
`,
    'scripts/main.js': `// Page script for ${name}. Runs after the page loads. Keep it small; no external trackers.
document.documentElement.classList.add('js');
`
  };
}

main().catch((e) => fail(e.message));
