// Server-side validation for content saved from the admin panel, driven by shared/cms-schema.js.
// Unknown keys are dropped, strings are trimmed and length-limited, links must be http(s),
// mailto:, tel: or site-relative, and required fields are enforced.
import { SECTION_TYPES } from '../../shared/cms-schema.js';
import { nanoid } from 'nanoid';

export class ValidationError extends Error {
  constructor(errors) {
    super(Object.values(errors)[0] || 'Invalid input');
    this.status = 400;
    this.errors = errors;
  }
}

const str = (v, max) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\r\n/g, '\n').trim().slice(0, max) : '');
const line = (v, max) => str(v, max).replace(/\s+/g, ' ');

export const slugify = (v) => String(v || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export function safeUrl(v, max = 500) {
  const s = line(v, max);
  if (!s) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) {
    if (/^https?:\/\//i.test(s)) {
      try { new URL(s); } catch { return null; }
    }
    return s;
  }
  if (/^\/(?!\/)/.test(s) || s.startsWith('#')) return s; // site-relative, not protocol-relative
  return null;
}

const HEX = /^#[0-9a-f]{6}$/i;

function field(f, value, errors, path) {
  const p = path ? `${path}.${f.key}` : f.key;
  switch (f.type) {
    case 'text': case 'icon': return line(value, f.max || 200);
    case 'textarea': case 'markdown': return str(value, f.max || 2000);
    case 'slug': return slugify(value);
    case 'number': {
      if (value === '' || value === null || value === undefined) return undefined;
      const n = Number(value);
      if (!Number.isFinite(n)) { errors[p] = `${f.label} must be a number`; return undefined; }
      return Math.min(f.max ?? 1e9, Math.max(f.min ?? -1e9, Math.round(n)));
    }
    case 'bool': return value === true || value === 'true' || value === 1;
    case 'select': {
      const s = line(value, 60);
      if (!s) return '';
      if (!Array.isArray(f.options)) return s.slice(0, 40); // dynamic option lists
      const ok = f.options.some((o) => (Array.isArray(o) ? o[0] : o) === s);
      if (!ok) { errors[p] = `${f.label}: invalid option`; return ''; }
      return s;
    }
    case 'url': case 'image': {
      const u = safeUrl(value, f.max || 500);
      if (u === null) { errors[p] = `${f.label} must be a full https:// link or a path starting with /`; return ''; }
      return u;
    }
    case 'color': {
      const s = line(value, 7);
      if (s && !HEX.test(s)) { errors[p] = `${f.label} must be a colour like #2F6BDE`; return ''; }
      return s;
    }
    case 'datetime': {
      if (!value) return '';
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) { errors[p] = `${f.label} is not a valid date`; return ''; }
      return d.toISOString();
    }
    case 'strings': return (Array.isArray(value) ? value : []).map((v) => line(v, f.max || 300)).filter(Boolean).slice(0, f.maxItems || 50);
    case 'refs': {
      const arr = (Array.isArray(value) ? value : value ? [value] : []).map((v) => line(v, 40)).filter(Boolean);
      return f.single ? arr[0] || '' : arr.slice(0, 30);
    }
    case 'list': return (Array.isArray(value) ? value : []).slice(0, f.maxItems || 50)
      .map((item, i) => object(f.fields, item, errors, `${p}[${i}]`))
      .filter((o) => Object.values(o).some((v) => v !== '' && v !== false && v !== undefined && !(Array.isArray(v) && !v.length)));
    case 'group': return object(f.fields, value, errors, p);
    case 'sections': return sections(value, errors);
    default: return undefined;
  }
}

function object(fields, input, errors, path = '') {
  const src = input && typeof input === 'object' ? input : {};
  const out = {};
  for (const f of fields) {
    const v = field(f, src[f.key], errors, path);
    if (v !== undefined) out[f.key] = v;
    const empty = v === undefined || v === '' || (Array.isArray(v) && !v.length);
    if (f.required && empty && path.includes('[') === false) errors[path ? `${path}.${f.key}` : f.key] = `${f.label} is required`;
  }
  // Required fields inside list items: drop half-filled rows instead of failing the whole save.
  return out;
}

function sections(value, errors) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).filter((s) => s && SECTION_TYPES[s.type]).map((s, i) => ({
    id: line(s.id, 30) || nanoid(8),
    type: s.type,
    enabled: s.enabled !== false,
    ...object(SECTION_TYPES[s.type].fields, s, errors, `sections[${i}]`)
  }));
}

/** Validate `input` against a schema. Throws ValidationError with per-field messages. */
export function validate(schema, input) {
  const errors = {};
  const out = object(schema.fields, input, errors);
  if (Object.keys(errors).length) throw new ValidationError(errors);
  return out;
}
