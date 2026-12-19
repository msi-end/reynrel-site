// Schema migrations for db.json. Each step runs once, in order; a backup of db.json is taken
// before the first pending step. See docs/MIGRATION.md.
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { backupDb } from '../lib/backup.js';
import { comparePassword } from '../utils/password.js';
import { DEFAULT_AGREEMENT } from '../lib/partnerAgreement.js';
import { OLD_HEADLINES, PROGRAM_DEFAULTS } from '../lib/partners.js';
import { DEFAULT_SETTINGS, SEED_REDIRECTS } from './seed/settings.js';
import { SEED_SERVICES } from './seed/services.js';
import { SEED_CATEGORIES, SEED_POSTS } from './seed/blog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const now = () => new Date().toISOString();
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Deep merge: values in `over` win, missing keys come from `base`. Arrays are replaced. */
export function deepMerge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? structuredClone(base) : over;
  const out = { ...structuredClone(base) };
  for (const [k, v] of Object.entries(over)) out[k] = isObj(v) && isObj(base[k]) ? deepMerge(base[k], v) : v;
  return out;
}

const steps = [
  {
    version: 2,
    name: 'Reyven Technologies CMS: products, services, blog, settings, roles',
    run(d) {
      const t = now();
      // Settings: old flat contact fields move into settings.contact / settings.social.
      const old = d.settings || {};
      const settings = deepMerge(DEFAULT_SETTINGS, isObj(old.company) ? old : {});
      for (const k of ['address', 'email', 'phone', 'whatsappNumber', 'businessHours']) if (old[k]) settings.contact[k] = old[k];
      if (isObj(old.socialLinks)) for (const k of ['linkedin', 'instagram', 'facebook', 'youtube']) if (old.socialLinks[k]) settings.social[k] = old.socialLinks[k];
      d.settings = settings;

      // Products: the previous catalogue is kept but archived; the new catalogue is added.
      const seedProducts = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'products.json'), 'utf8'));
      for (const p of d.products) {
        if (p.legacy || p.sections) continue;
        let slug = p.slug || String(p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (seedProducts.some((s) => s.slug === slug)) slug = `${slug}-legacy`;
        Object.assign(p, { slug, status: 'archived', legacy: true, shortDescription: p.shortDescription || p.description || '', destination: { type: 'cms' } });
      }
      for (const s of seedProducts) {
        if (d.products.some((p) => p.slug === s.slug)) continue;
        d.products.push({ id: nanoid(), ...s, createdAt: t, updatedAt: t, publishedAt: t });
      }

      // Services: old entries (with placeholder USD prices) are deactivated, new ones added.
      for (const s of d.services) {
        if (s.legacy !== undefined || s.slug) continue;
        Object.assign(s, { name: s.title || s.name, slug: `legacy-${nanoid(6).toLowerCase()}`, summary: s.description || '', status: 'inactive', legacy: true });
      }
      for (const s of SEED_SERVICES) if (!d.services.some((x) => x.slug === s.slug)) d.services.push({ id: nanoid(), ...s, createdAt: t, updatedAt: t });

      // Android apps: seeded examples had invented ratings and download counts. Hide them.
      for (const a of d.androidApps) {
        if (a.enabled !== undefined) continue;
        Object.assign(a, { enabled: false, legacy: true, fullDescription: a.description || '', shortDescription: String(a.description || '').slice(0, 80) });
        delete a.rating; delete a.downloads;
      }

      // Leads: richer statuses, notes, assignment, lead type.
      for (const l of d.leads) {
        if (l.status === 'closed') { l.status = 'converted'; (l.notes ||= []).push({ id: nanoid(8), text: 'Status migrated from "closed".', author: 'system', at: t }); }
        l.notes ||= [];
        l.assignedTo ||= '';
        l.type ||= /partner/.test(l.source || '') ? 'partner' : /demo|product/.test(l.source || '') ? 'product' : 'general';
        l.company ||= '';
      }

      // Users: every existing account becomes an administrator.
      for (const a of d.admins) {
        a.role ||= 'admin';
        if (a.active === undefined) a.active = true;
        a.tokenVersion ||= 0;
        a.name ||= a.username;
        if (a.mustChangePassword === undefined) a.mustChangePassword = comparePassword('admin123', a.passwordHash);
      }

      if (!d.categories.length) d.categories = SEED_CATEGORIES.map((c) => ({ id: nanoid(), ...c, createdAt: t, updatedAt: t }));
      const catId = (slug) => d.categories.find((c) => c.slug === slug)?.id;
      for (const p of SEED_POSTS) {
        if (d.posts.some((x) => x.slug === p.slug)) continue;
        d.posts.push({ id: nanoid(), ...p, categories: p.categories.map(catId).filter(Boolean), createdAt: t, updatedAt: t });
      }
      for (const r of SEED_REDIRECTS) if (!d.redirects.some((x) => x.from === r.from)) d.redirects.push({ id: nanoid(), ...r, hits: 0, createdAt: t, updatedAt: t });
    }
  },
  {
    version: 3,
    name: 'DocGen moves to Other products (after Construction Management)',
    run(d) {
      // Only touch DocGen if its placement was never changed in the admin.
      const p = (d.products || []).find((x) => x.slug === 'docgen');
      if (!p || (p.tier && p.tier !== 'standard')) return;
      p.tier = 'other';
      if (p.order === 3) p.order = 11;
      p.updatedAt = now();
    }
  },
  {
    version: 4,
    name: 'BillingOS and OutletOS: product names and content follow the current releases',
    run(d) {
      // The two primary products were renamed (General Billing Software → BillingOS, Consumption
      // Management Software → OutletOS) and gained AI Plus, recipes, KOT and more. Their written
      // content is replaced from the seed; what only the admin can know is kept: placement,
      // publishing, media (logo if set, screenshots, videos, banner), destination, header/footer,
      // pricing plans, testimonials and any section added in the admin. URLs do not change.
      const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'products.json'), 'utf8'));
      const CONTENT = ['name', 'tagline', 'shortDescription', 'fullDescription', 'benefits', 'features', 'useCases', 'industries', 'faqs'];
      const KEEP_SECTIONS = ['pricing', 'proof']; // filled in the admin
      const RETIRED_SECTIONS = ['roadmap']; // consumption tracking shipped; the old roadmap no longer applies
      const t = now();
      for (const slug of ['billing-software', 'consumption-management']) {
        const p = (d.products || []).find((x) => x.slug === slug && !x.legacy);
        const s = seed.find((x) => x.slug === slug);
        if (!p || !s) continue;
        const was = p.name;
        for (const k of CONTENT) p[k] = structuredClone(s[k]);
        if (!p.logo) p.logo = s.logo;
        p.seo = { ...(p.seo || {}), title: s.seo.title, description: s.seo.description };

        const old = Array.isArray(p.sections) ? p.sections : [];
        const seedIds = new Set(s.sections.map((x) => x.id));
        const sections = s.sections.map((x) => {
          const mine = old.find((o) => o.id === x.id);
          if (mine && KEEP_SECTIONS.includes(x.id)) return mine;
          return { ...structuredClone(x), enabled: mine ? mine.enabled !== false : x.enabled };
        });
        // Sections added in the admin go just before pricing, in their original order.
        const added = old.filter((o) => !seedIds.has(o.id) && !RETIRED_SECTIONS.includes(o.id));
        const at = sections.findIndex((x) => x.id === 'pricing');
        sections.splice(at < 0 ? sections.length : at, 0, ...added);
        p.sections = sections;
        p.updatedAt = t;
        console.log(was === p.name ? `Updated product content: ${p.name}` : `Renamed product "${was}" to "${p.name}" and updated its content (/products/${slug})`);
      }

      // Seeded articles that named the old products or called consumption tracking "in development".
      // A sentence is swapped only where it is still word for word as seeded.
      const POST_FIXES = [
        ['Our [General Billing Software](/products/billing-software) is one example of this approach: counter billing, GST invoices and inventory share one set of data.',
          'Our billing software, [BillingOS](/products/billing-software), is one example of this approach: counter billing, GST invoices and inventory share one set of data.'],
        ['Software can deduct materials automatically with every bill and produce the comparison for you. Material consumption and wastage tracking are in development in our [Consumption Management Software](/products/consumption-management); billing, customers, expenses and profit reports are available today.',
          'Software can deduct materials automatically with every bill, so the stock record shows what should be left and a count shows what is. In [OutletOS](/products/consumption-management) each product can have a recipe: every bill uses up its materials, waste and counts are recorded, and the stock usage report shows what each item used.'],
        ['- Where [consumption management software](/products/consumption-management) fits (note: consumption tracking is in development)',
          '- Where recipe-based stock in [OutletOS](/products/consumption-management) fits'],
        ['- Software support (consumption tracking in development in our product)',
          '- Software support: recipes per service in [OutletOS](/products/consumption-management)']
      ];
      for (const post of d.posts || []) {
        if (typeof post.content !== 'string') continue;
        const before = post.content;
        for (const [from, to] of POST_FIXES) post.content = post.content.split(from).join(to);
        if (post.content !== before) post.updatedAt = t;
      }

      // The product names as URLs, for people who type them.
      for (const [from, to] of [['/products/billingos', '/products/billing-software'], ['/products/outletos', '/products/consumption-management']]) {
        if (d.redirects.some((x) => x.from === from)) continue;
        d.redirects.push({ id: nanoid(), from, to, code: '301', enabled: true, note: 'Product name', hits: 0, createdAt: t, updatedAt: t });
      }
    }
  },
  {
    version: 5,
    name: 'OutletOS: AI Plus in the headline, AI Plus online as a feature, sizes and recipes in AI Plus',
    run(d) {
      // Only text that is still word for word as seeded changes, so edits made in the admin stay.
      const p = (d.products || []).find((x) => x.slug === 'consumption-management' && !x.legacy);
      if (!p) return;
      let changed = false;
      const swap = (obj, key, from, to) => { if (obj && obj[key] === from) { obj[key] = to; changed = true; } };

      swap(p, 'tagline', 'Point of sale for salons, restaurants and cafés — with recipe-based stock',
        'Point of sale for salons, restaurants and cafés — with recipe-based stock and AI Plus');

      const ONLINE = 'AI Plus online: Ask AI, AI tips and offer ideas (optional)';
      const features = Array.isArray(p.features) ? p.features : [];
      const at = features.findIndex((f) => f && f.title === 'AI Plus: what to do today');
      if (at >= 0 && !features.some((f) => f && f.title === ONLINE)) {
        features.splice(at + 1, 0, { title: ONLINE, status: 'available' });
        changed = true;
      }

      const faq = (p.faqs || []).find((f) => f && f.q === 'What is AI Plus?');
      if (faq && typeof faq.a === 'string') {
        const from = 'items priced below cost, slow hours, staff figures and the day close. It works fully offline.';
        const to = 'items priced below cost, slow hours, staff figures and the day close. Each size or option (for example Half / Full) is checked with its own price, and the recipe gives the cost when none is set. It works fully offline.';
        if (faq.a.includes(from)) { faq.a = faq.a.replace(from, to); changed = true; }
      }

      const section = (p.sections || []).find((x) => x && x.id === 'features');
      const items = (section && Array.isArray(section.groups) && section.groups) || [];
      const ai = items.find((x) => x && x.title === 'AI Plus — what to do today');
      if (ai && Array.isArray(ai.points)) {
        const i = ai.points.indexOf('Items selling more or less than before, not selling, or priced below cost');
        if (i >= 0) { ai.points[i] = 'Items selling more or less than before, not selling, or priced below cost — each size with its own price'; changed = true; }
      }

      if (changed) {
        p.updatedAt = now();
        console.log(`Updated product content: ${p.name}`);
      }
    }
  },
  {
    version: 6,
    name: 'BillingOS and OutletOS: screenshots, new OutletOS logo, and what each release added',
    run(d) {
      // Text changes only where it is still word for word as seeded, and a new line is added only
      // next to a line that is still there, so edits made in the admin stay. Screenshots are added
      // only to a product that has none, and the logo only if it is still the old drawing.
      const shot = (file, alt, caption) => ({ src: `/assets/products/screens/${file}.webp`, alt, caption });
      const PRODUCTS = {
        'billing-software': {
          screenshots: [
            shot('billingos-pos', 'BillingOS POS counter: product cards and the current bill',
              'POS counter: tap or scan items, then take cash, UPI, card or credit.'),
            shot('billingos-gst-invoice', 'BillingOS Advanced Billing: a GST tax invoice for a business buyer',
              'Advanced Billing: a GST tax invoice with payment terms, due date and CGST / SGST worked out.'),
            shot('billingos-ai-plus', 'BillingOS AI Plus: today’s list of jobs',
              'AI Plus: what to do today, worked out from your own bills — even without internet.'),
            shot('billingos-stocks', 'BillingOS stock register with low, out-of-stock and expiring counts',
              'Stock: stock value, low and out-of-stock items, and batches about to expire.')
          ],
          groups: {
            'Billing and invoicing': {
              after: ['Long bills across pages with carried-forward totals', [
                'Original, Duplicate and Triplicate copies; back-dated bills only for staff you allow',
                'Download a bill as a PDF, or share it from a phone to WhatsApp or email'
              ]]
            },
            'AI Plus — what to do today': {
              replace: ['Slow hours, a staff check and the day-close summary for the owner', [
                'Staff check: each person’s discounts, and their voided, deleted and edited bills',
                'Slow hours, the day close, and a “Needs your attention” card on the Dashboard'
              ]]
            },
            'Reports and GST': {
              after: ['Sales and purchase registers with Excel-ready CSV', [
                'Export for your CA: one Excel workbook, a sheet per topic, for any month or year'
              ]]
            }
          },
          extras: [
            ['Staff roles and permissions with login hours', [
              'Ten wrong passwords lock that login for 15 minutes',
              'Every void, delete and edit recorded with who did it'
            ]],
            ['Works on desktop, tablet and phone over the shop network', ['One-step Windows installer with its own database']]
          ]
        },
        'consumption-management': {
          logo: ['/assets/products/outletos.svg', '/assets/products/outletos-logo.svg'],
          screenshots: [
            shot('outletos-pos', 'OutletOS restaurant billing with menu items and a dine-in bill',
              'Restaurant billing: Half / Full sizes, dine-in table, KOT and Save & Print.'),
            shot('outletos-kitchen', 'OutletOS kitchen screen with New, Preparing and Ready tickets',
              'Kitchen screen: tickets move from New to Preparing, Ready and Served.'),
            shot('outletos-ai-plus', 'OutletOS AI Plus: today’s list for a restaurant',
              'AI Plus: regulars to call, udhaar to collect and menu prices to fix.'),
            shot('outletos-appointments', 'OutletOS salon appointments with a month calendar',
              'Salon appointments: the day’s bookings, stylists and services, billed in a tap.')
          ],
          heroPoints: [['Desktop, tablet and phone', ['AI Plus: what to do today']]],
          extrasSwap: [['Roles: Admin, Manager, Cashier, Accountant, Employee',
            'Roles: Admin, Manager, Cashier, Accountant, Employee — or custom access per person']],
          extras: [
            ['Bills cannot be edited after issue; voids need a reason', ['A double tap or a slow network never makes the same bill twice']],
            ['Automatic daily backup, keeping the last 14', ['Tested with a year of a busy outlet’s bills (110,000 bills)']],
            ['Colours and words that follow your business type', ['Sign-in screen with your own logo, address and phone']]
          ]
        }
      };

      // Puts `items` just after `anchor` in `list`, leaving out any already there.
      const addAfter = (list, anchor, items) => {
        const at = Array.isArray(list) ? list.indexOf(anchor) : -1;
        const fresh = at < 0 ? [] : items.filter((x) => !list.includes(x));
        if (fresh.length) list.splice(at + 1, 0, ...fresh);
        return fresh.length > 0;
      };
      const t = now();
      for (const [slug, c] of Object.entries(PRODUCTS)) {
        const p = (d.products || []).find((x) => x.slug === slug && !x.legacy);
        if (!p) continue;
        let changed = false;
        const sec = (id) => (Array.isArray(p.sections) ? p.sections : []).find((x) => x && x.id === id);

        if (!Array.isArray(p.screenshots) || !p.screenshots.length) { p.screenshots = structuredClone(c.screenshots); changed = true; }
        if (c.logo) {
          const [from, to] = c.logo;
          if (p.logo === from) { p.logo = to; changed = true; }
          if (p.shell && p.shell.logo === from) { p.shell.logo = to; changed = true; }
        }

        const groups = (sec('features') && Array.isArray(sec('features').groups) && sec('features').groups) || [];
        for (const [title, g] of Object.entries(c.groups || {})) {
          const pts = groups.find((x) => x && x.title === title)?.points;
          if (!Array.isArray(pts)) continue;
          if (g.after && addAfter(pts, ...g.after)) changed = true;
          if (g.replace) {
            const [from, to] = g.replace;
            const i = pts.indexOf(from);
            if (i >= 0) { pts.splice(i, 1, ...to.filter((x) => !pts.includes(x))); changed = true; }
          }
        }

        const hero = sec('hero');
        for (const [anchor, items] of c.heroPoints || []) if (hero && addAfter(hero.points, anchor, items)) changed = true;

        const extras = sec('benefits')?.extras;
        if (Array.isArray(extras)) {
          for (const [from, to] of c.extrasSwap || []) {
            const i = extras.indexOf(from);
            if (i >= 0 && !extras.includes(to)) { extras[i] = to; changed = true; }
          }
          for (const [anchor, items] of c.extras || []) if (addAfter(extras, anchor, items)) changed = true;
        }

        if (changed) {
          p.updatedAt = t;
          console.log(`Updated product content: ${p.name}`);
        }
      }
    }
  },
  {
    version: 7,
    name: 'Product pages: how-it-works diagram, problem fixes, layered hero and icons',
    run(d) {
      // Adds the visual parts of the product pages to databases that already have the v4 content.
      // Only what is empty, missing or still exactly as seeded is filled in, so text and pictures
      // changed in the admin stay as they are.
      const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'products.json'), 'utf8'));
      const V4_HERO = {
        'billing-software': {
          visual: 'billing',
          text: 'BillingOS bills walk-in customers on a fast counter and raises GST tax invoices for business buyers from the same system. Switch on stock, warehouses, purchases, business documents and barcode labels when you need them. AI Plus reads your own bills and tells you what to do today — who to collect from, what to order and where profit is slipping. It runs on your own PC, with or without internet.'
        },
        'consumption-management': {
          visual: 'consumption',
          text: 'OutletOS is built around the bill, not the stockroom. Bill fast on a touch screen, recognise regular customers, send orders to the kitchen, book appointments and collect udhaar. Switch on Inventory & recipes and every bill uses up its ingredients or products automatically, so you see what each item really costs and where stock is wasted. Expenses and salaries flow into real profit, and AI Plus lists what to do today.'
        }
      };
      const fillIcons = (mine, from) => {
        let n = 0;
        for (const it of mine || []) {
          const src = (from || []).find((x) => x.title === it.title);
          if (src?.icon && !it.icon) { it.icon = src.icon; n++; }
        }
        return n;
      };
      const t = now();
      for (const s of seed) {
        const p = (d.products || []).find((x) => x.slug === s.slug && !x.legacy);
        if (!p) continue;
        let changed = fillIcons(p.benefits, s.benefits) > 0;
        const sections = Array.isArray(p.sections) ? p.sections : [];
        for (const sec of sections) {
          const src = s.sections.find((x) => x.id === sec.id && x.type === sec.type);
          if (!src) continue;
          if (sec.type === 'workflow' || sec.type === 'howItWorks') changed = fillIcons(sec.steps, src.steps) > 0 || changed;
          if (sec.type === 'problems') {
            for (const it of sec.items || []) {
              const fix = (src.items || []).find((x) => x.title === it.title)?.solution;
              if (fix && !it.solution) { it.solution = fix; changed = true; }
            }
          }
          const old = V4_HERO[s.slug];
          if (sec.type === 'hero' && old) {
            if (sec.visual === old.visual && src.visual) { sec.visual = src.visual; changed = true; }
            if (sec.text === old.text && src.text) { sec.text = src.text; changed = true; }
          }
        }
        // The diagram goes right after the hero, unless the page already has one.
        const overview = s.sections.find((x) => x.type === 'overview');
        if (overview && Array.isArray(p.sections) && !sections.some((x) => x.type === 'overview')) {
          const at = sections.findIndex((x) => x.type === 'hero');
          sections.splice(at + 1, 0, structuredClone(overview));
          changed = true;
        }
        if (changed) {
          p.updatedAt = t;
          console.log(`Added diagrams and icons to the ${p.name} page`);
        }
      }
    }
  },
  {
    version: 8,
    name: 'New web address: reynrel.in becomes reyven.in',
    run(d) {
      // The site moved to reyven.in. Rewrite the address wherever the site's own content uses it
      // (website address for SEO and the sitemap, links in settings, products, services, apps,
      // blog posts and redirects). Leads, clients, subscriptions and logs are records of what
      // happened and stay as they are. An address ending in @reynrel.in (an email) is left alone.
      const OLD = /(?<![@\w-])reynrel\.in(?![\w-])/gi;
      let count = 0;
      const fix = (v) => {
        if (typeof v === 'string') {
          const out = v.replace(OLD, 'reyven.in');
          if (out !== v) count += 1;
          return out;
        }
        if (Array.isArray(v)) return v.map(fix);
        if (isObj(v)) { for (const k of Object.keys(v)) v[k] = fix(v[k]); return v; }
        return v;
      };
      for (const key of ['settings', 'products', 'services', 'androidApps', 'posts', 'categories', 'redirects']) {
        if (d[key] !== undefined) d[key] = fix(d[key]);
      }
      if (count) console.log(`Web address changed to reyven.in in ${count} place(s)`);
    }
  },
  {
    version: 9,
    name: 'Partner program: partner accounts, commission per product, payouts',
    run(d) {
      d.partners ||= [];
      d.partnerSales ||= [];
      d.partnerPayouts ||= [];
      // Starting commission for the two main products. Placeholders until an administrator
      // confirms them in Admin → Partners → Commission & rules (the dashboard reminds them).
      const rates = {};
      for (const [slug, value] of [['billing-software', 1000], ['consumption-management', 1500]]) {
        const p = (d.products || []).find((x) => x.slug === slug);
        if (p) rates[p.id] = { enabled: true, type: 'fixed', value, price: 0 };
      }
      d.partnerProgram ||= {
        minWithdrawal: 5000, payoutDays: 7, showPartners: true, rates, reviewed: false,
        headline: 'Earn money for every business you bring to Reyven.',
        subheadline: 'Know a shop, restaurant or salon that still bills by hand? Refer them. We give the demo, install the software and support them. You earn a commission on every sale.'
      };
      d.settings ||= {};
      d.settings.partner ||= { enabled: true };
      const OLD_INTRO = 'We work with consultants, accountants, IT resellers and implementation partners who serve growing businesses.';
      if (!d.settings.partner.intro || d.settings.partner.intro === OLD_INTRO) d.settings.partner.intro = DEFAULT_SETTINGS.partner.intro;
      delete d.settings.partner.portalUrl;
      // Earlier partner inquiries (from the old form) become applications, so they are reviewed in one place.
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const taken = new Set(d.partners.map((p) => p.code));
      const code = () => { for (;;) { const c = 'RV' + Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(''); if (!taken.has(c)) { taken.add(c); return c; } } };
      let moved = 0;
      for (const l of d.leads || []) {
        if (l.type !== 'partner' || !/^[6-9]\d{9}$/.test(l.phone || '') || d.partners.some((p) => p.phone === l.phone)) continue;
        d.partners.push({
          id: nanoid(), code: code(), name: l.name, phone: l.phone, email: l.email || '', city: l.city || '', state: '', businessName: l.company || '',
          type: 'other', about: l.message || '', status: 'applied', showOnSite: false, rates: {}, payout: { method: 'upi' },
          source: 'old-partner-form', utm: l.utm || {}, landingPage: l.landingPage || '', referrer: l.referrer || '', consentAt: l.consentAt || l.createdAt,
          notes: [], tokenVersion: 0, createdAt: l.createdAt || now(), leadId: l.id
        });
        moved++;
      }
      if (moved) console.log(`Moved ${moved} partner inquiries into Partners → Applications`);
    }
  },
  {
    version: 10,
    name: 'Partner program: move records left by the earlier, removed partner system out of the way',
    run(d) {
      // The partner system added and then reverted in November 2026 stored partners in the same
      // `partners` list, in a different shape (partnerCode, contact.mobile, …). Those records broke
      // partner login and the admin list. Keep them untouched in `legacyPartners`, and turn each one
      // with a valid mobile number into an application so it can be reviewed in Partners → Applications.
      const all = d.partners || [];
      const legacy = all.filter((p) => !p || typeof p.code !== 'string' || !p.code);
      if (!legacy.length) return;
      d.legacyPartners = [...(d.legacyPartners || []), ...legacy];
      d.partners = all.filter((p) => !legacy.includes(p));
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const taken = new Set(d.partners.map((p) => p.code));
      const code = () => { for (;;) { const c = 'RV' + Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(''); if (!taken.has(c)) { taken.add(c); return c; } } };
      const TYPES = ['referral', 'reseller', 'accountant', 'consultant', 'agency', 'other'];
      let moved = 0;
      for (const o of legacy) {
        if (!o || typeof o !== 'object') continue;
        const phone = String(o.phone || o.contact?.mobile || '').replace(/\D/g, '').slice(-10);
        if (!/^[6-9]\d{9}$/.test(phone) || d.partners.some((p) => p.phone === phone)) continue;
        d.partners.push({
          id: nanoid(), code: code(), name: String(o.name || o.personal?.fullName || o.business?.name || 'Partner').slice(0, 80), phone,
          email: String(o.email || o.contact?.email || '').toLowerCase(), city: String(o.city || o.address?.city || ''), state: String(o.state || o.address?.state || ''),
          businessName: String(o.businessName || o.business?.name || ''), type: TYPES.includes(o.type || o.partnerType) ? (o.type || o.partnerType) : 'other',
          about: '', status: 'applied', showOnSite: false, rates: {}, payout: { method: 'upi' },
          source: 'old-partner-system', utm: {}, landingPage: '', referrer: '', consentAt: o.createdAt || now(),
          notes: [], tokenVersion: 0, createdAt: o.createdAt || now(), legacyId: o.id || ''
        });
        moved++;
      }
      console.log(`Moved ${legacy.length} record(s) from the old partner system to legacyPartners; ${moved} became applications`);
    }
  },
  {
    version: 11,
    name: 'DocGen: product icon',
    run(d) {
      // Only when no logo was chosen in Admin → Products.
      const p = (d.products || []).find((x) => x.slug === 'docgen' && !x.legacy);
      if (p && !p.logo) { p.logo = '/assets/products/docgen.webp'; p.updatedAt = now(); }
    }
  },
  {
    version: 12,
    name: 'Partner program: application → verification → onboarding, partnership agreement, email log',
    run(d) {
      // Program settings: the agreement (version 1), and the new headline if the old one was never changed.
      const pr = (d.partnerProgram ||= {});
      if (!pr.agreement) { pr.agreement = DEFAULT_AGREEMENT; pr.agreementVersion = 1; pr.agreementUpdatedAt = now(); }
      pr.estimatePerSale ??= 0;
      pr.notifyEmail ??= '';
      if (!pr.headline || pr.headline === OLD_HEADLINES.headline) pr.headline = PROGRAM_DEFAULTS.headline;
      if (!pr.subheadline || pr.subheadline === OLD_HEADLINES.subheadline) pr.subheadline = PROGRAM_DEFAULTS.subheadline;
      d.emailLog ||= [];
    }
  }
];

export async function runMigrations(db, { fresh } = {}) {
  const d = db.data;
  const pending = steps.filter((s) => s.version > (d.schemaVersion || 0));
  if (!pending.length) return;
  if (!fresh) {
    const file = backupDb(`pre-v${pending[0].version}`);
    if (file) console.log(`Backed up db.json to backups/${file}`);
  }
  for (const s of pending) {
    s.run(d);
    d.schemaVersion = s.version;
    console.log(`Migrated database to v${s.version}: ${s.name}`);
  }
}
