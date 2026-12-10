// Markdown → HTML for articles, product and service descriptions. Raw HTML in the source is
// escaped (never executed) and links/images must be http(s), mailto:, tel: or site-relative.
import { Marked } from 'marked';
import { safeUrl, slugify } from './validate.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function create() {
  const m = new Marked({ gfm: true, breaks: false });
  m.use({
    renderer: {
      html({ text }) { return esc(text); },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const u = safeUrl(href);
        if (!u) return text;
        const ext = /^https?:\/\//i.test(u);
        return `<a href="${esc(u)}"${title ? ` title="${esc(title)}"` : ''}${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`;
      },
      image({ href, title, text }) {
        const u = safeUrl(href);
        if (!u) return '';
        return `<img src="${esc(u)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
      },
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slugify(text.replace(/<[^>]+>/g, ''));
        // Article bodies sit under the page <h1>, so a Markdown "# Heading" becomes <h2>.
        const level = Math.min(6, Math.max(2, depth));
        return `<h${level} id="${id}">${text}</h${level}>\n`;
      }
    }
  });
  return m;
}

const marked = create();
const cache = new Map();

export function renderMarkdown(src) {
  const s = String(src || '');
  if (!s.trim()) return '';
  if (cache.has(s)) return cache.get(s);
  const html = marked.parse(s);
  if (cache.size > 500) cache.clear();
  cache.set(s, html);
  return html;
}

/** Headings (h2/h3) for an article's table of contents. */
export function headings(src) {
  const out = [];
  for (const m of String(src || '').matchAll(/^(#{1,3})\s+(.+)$/gm)) {
    const text = m[2].replace(/[*_`[\]]/g, '').replace(/\(.*?\)/g, '').trim();
    out.push({ level: Math.max(2, m[1].length), text, id: slugify(text) });
  }
  return out;
}

export function readingMinutes(src) {
  const words = String(src || '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
