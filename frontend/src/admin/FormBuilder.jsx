// Admin forms generated from shared/cms-schema.js — the same definitions the API validates against.
import React, { useEffect, useMemo, useState } from 'react';
import { SECTION_TYPES, DEFAULT_SECTION_ORDER } from '@shared/cms-schema.js';
import { ICON_NAMES } from '../site/components/ui';
import { MOCKUPS } from '../site/components/Mockups';
import { api } from './api';
import MediaPicker from './MediaPicker';
import { Btn, Field, Icon, cx, inputCls } from './ui';

const slugify = (v) => String(v || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const MOCKUP_OPTIONS = [['', '— None —'], ...Object.keys(MOCKUPS).map((k) => [k, k.replace(/([A-Z])/g, ' $1').trim()])];
const opts = (o) => (o === 'MOCKUPS' ? MOCKUP_OPTIONS : (o || []).map((x) => (Array.isArray(x) ? x : [x, x])));
const blankFor = (f) => {
  switch (f.type) {
    case 'bool': return false;
    case 'strings': case 'list': case 'sections': return [];
    case 'refs': return f.single ? '' : [];
    case 'group': return Object.fromEntries(f.fields.map((x) => [x.key, blankFor(x)]));
    default: return '';
  }
};
export const blankItem = (fields) => Object.fromEntries(fields.map((f) => [f.key, blankFor(f)]));

const visible = (f, obj) => !f.showIf || f.showIf[1].includes(obj?.[f.showIf[0]] || '');
const move = (arr, i, d) => { const a = arr.slice(); const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };

/** Renders `fields` for `value` (an object). Calls onChange(newObject). */
export function Fields({ fields, value, onChange, errors = {}, path = '', ctx = {} }) {
  const obj = value || {};
  return (
    <div className="space-y-5">
      {fields.filter((f) => visible(f, obj)).map((f) => (
        <FieldInput key={f.key} f={f} value={obj[f.key]} path={path ? `${path}.${f.key}` : f.key} errors={errors} ctx={{ ...ctx, parent: obj }}
          onChange={(v) => onChange({ ...obj, [f.key]: v })} />
      ))}
    </div>
  );
}

function Counter({ value, max }) {
  if (!max || typeof value !== 'string') return null;
  const n = value.length;
  return <span className={cx('text-[11px]', n > max ? 'text-red-600' : 'text-slate-400')}>{n}/{max}</span>;
}

function FieldInput({ f, value, onChange, path, errors, ctx }) {
  const id = `f-${path.replace(/[^\w-]/g, '_')}`;
  const err = errors[path];
  const common = { id, 'aria-invalid': !!err || undefined };
  const label = <span className="flex items-baseline justify-between gap-2"><span>{f.label}{f.required && <span className="text-red-600" aria-hidden="true"> *</span>}</span>{['text', 'textarea'].includes(f.type) && f.max <= 400 && <Counter value={value} max={f.max} />}</span>;
  switch (f.type) {
    case 'text': case 'url': case 'image': case 'number': case 'color': case 'slug': case 'datetime': case 'icon': case 'select': case 'textarea': case 'markdown': case 'bool':
      if (f.type === 'bool') {
        return (
          <div>
            <label className="flex items-start gap-2.5 text-sm text-slate-800">
              <input type="checkbox" {...common} checked={!!value} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rv-blue" />
              <span>{f.label}{f.help && <span className="block text-xs text-slate-500">{f.help}</span>}</span>
            </label>
            {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
          </div>
        );
      }
      return <Field label={label} htmlFor={id} help={f.help} error={err}><Scalar f={f} value={value} onChange={onChange} common={common} ctx={ctx} /></Field>;
    case 'strings': return <Field label={f.label} help={f.help} error={err}><StringList f={f} value={value || []} onChange={onChange} /></Field>;
    case 'list': return <ListEditor f={f} value={value || []} onChange={onChange} path={path} errors={errors} ctx={ctx} />;
    case 'group':
      return (
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">{f.label}</legend>
          {f.help && <p className="mb-3 text-xs text-slate-500">{f.help}</p>}
          <Fields fields={f.fields} value={value} onChange={onChange} errors={errors} path={path} ctx={ctx} />
        </fieldset>
      );
    case 'sections': return <SectionsEditor value={value || []} onChange={onChange} errors={errors} ctx={ctx} />;
    case 'refs': return <Field label={f.label} help={f.help} error={err}><Refs f={f} value={value} onChange={onChange} /></Field>;
    default: return null;
  }
}

function Scalar({ f, value, onChange, common, ctx }) {
  const v = value ?? '';
  switch (f.type) {
    case 'textarea': return <textarea {...common} className={inputCls} rows={f.rows || (f.max > 600 ? 5 : 3)} value={v} onChange={(e) => onChange(e.target.value)} />;
    case 'markdown': return <MarkdownInput common={common} f={f} value={v} onChange={onChange} />;
    case 'number': return <input {...common} type="number" className={cx(inputCls, 'max-w-[180px]')} min={f.min} max={f.max} value={v} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <input type="color" aria-label={`${f.label} picker`} value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#2f6bde'} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-slate-300" />
          <input {...common} className={cx(inputCls, 'max-w-[140px] font-mono')} placeholder="#2F6BDE" value={v} onChange={(e) => onChange(e.target.value)} />
          {v && <Btn size="sm" variant="ghost" onClick={() => onChange('')}>Clear</Btn>}
        </div>
      );
    case 'datetime': {
      const local = v ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
      return <input {...common} type="datetime-local" className={cx(inputCls, 'max-w-[260px]')} value={local} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : '')} />;
    }
    case 'slug': return <SlugInput common={common} f={f} value={v} onChange={onChange} ctx={ctx} />;
    case 'select':
      return (
        <select {...common} className={inputCls} value={v} onChange={(e) => onChange(e.target.value)}>
          {f.options !== 'MOCKUPS' && <option value="">— Select —</option>}
          {opts(f.options).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      );
    case 'icon':
      return (
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">{v ? <Icon name={v} size={18} /> : null}</span>
          <select {...common} className={cx(inputCls, 'max-w-[260px]')} value={v} onChange={(e) => onChange(e.target.value)}>
            <option value="">— None —</option>
            {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      );
    case 'image': return <ImageInput common={common} value={v} onChange={onChange} />;
    default: return <input {...common} type={f.type === 'url' ? 'text' : 'text'} inputMode={f.type === 'url' ? 'url' : undefined} className={inputCls} value={v} onChange={(e) => onChange(e.target.value)} />;
  }
}

function SlugInput({ common, f, value, onChange, ctx }) {
  const source = ctx.parent?.[f.from];
  const [touched, setTouched] = useState(!!value && value !== slugify(source));
  useEffect(() => { if (!touched && ctx.isNew && source !== undefined) onChange(slugify(source)); }, [source]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex">
      <input {...common} className={cx(inputCls, 'font-mono')} value={value} onChange={(e) => { setTouched(true); onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')); }} onBlur={() => onChange(slugify(value))} />
    </div>
  );
}

function MarkdownInput({ common, f, value, onChange }) {
  return (
    <div>
      <textarea {...common} className={cx(inputCls, 'font-mono text-[13px] leading-relaxed')} rows={f.rows || 12} value={value} onChange={(e) => onChange(e.target.value)} />
      <p className="mt-1 text-[11px] text-slate-400">Markdown: ## Heading, **bold**, *italic*, [link](https://…), - list, &gt; quote. Raw HTML is not allowed.</p>
    </div>
  );
}

function ImageInput({ common, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <Icon name="Image" className="text-slate-300" />}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <input {...common} className={inputCls} placeholder="/uploads/media/… or https://…" value={value} onChange={(e) => onChange(e.target.value)} />
        <div className="flex gap-2">
          <Btn size="sm" icon="Image" onClick={() => setOpen(true)}>Media library</Btn>
          {value && <Btn size="sm" variant="ghost" onClick={() => onChange('')}>Remove</Btn>}
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(m) => { onChange(m.url); setOpen(false); }} />
    </div>
  );
}

function StringList({ f, value, onChange }) {
  const max = f.maxItems || 40;
  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="flex gap-1.5">
          <input className={inputCls} value={s} maxLength={f.max} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`${f.label} ${i + 1}`} />
          <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, -1))} disabled={!i} aria-label="Move up"><Icon name="ChevronUp" size={14} /></Btn>
          <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, 1))} disabled={i === value.length - 1} aria-label="Move down"><Icon name="ChevronDown" size={14} /></Btn>
          <Btn size="sm" variant="danger-ghost" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove"><Icon name="X" size={14} /></Btn>
        </div>
      ))}
      {value.length < max && <Btn size="sm" icon="Plus" onClick={() => onChange([...value, ''])}>Add</Btn>}
    </div>
  );
}

function itemTitle(f, item, i) {
  const k = f.fields.find((x) => ['title', 'name', 'label', 'q', 'quote', 'src', 'url'].includes(x.key))?.key;
  const t = k && item?.[k];
  return t ? String(t).slice(0, 80) : `${f.label} ${i + 1}`;
}

function ListEditor({ f, value, onChange, path, errors, ctx }) {
  const [open, setOpen] = useState(() => (value.length <= 2 ? value.map((_, i) => i) : []));
  const max = f.maxItems || 40;
  const toggle = (i) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  const hasErr = (i) => Object.keys(errors).some((k) => k.startsWith(`${path}[${i}]`));
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-medium text-slate-800">{f.label} <span className="font-normal text-slate-400">({value.length}/{max})</span></p>
        {f.help && <p className="text-xs text-slate-500">{f.help}</p>}
      </div>
      <div className="space-y-2">
        {value.map((item, i) => (
          <div key={i} className={cx('rounded-lg border bg-white', hasErr(i) ? 'border-red-300' : 'border-slate-200')}>
            <div className="flex items-center gap-1 px-3 py-2">
              <button type="button" onClick={() => toggle(i)} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-slate-800" aria-expanded={open.includes(i)}>
                <Icon name={open.includes(i) ? 'ChevronUp' : 'ChevronDown'} size={14} className="mr-1.5 inline text-slate-400" />{itemTitle(f, item, i)}
              </button>
              <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, -1))} disabled={!i} aria-label="Move up"><Icon name="ChevronUp" size={14} /></Btn>
              <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, 1))} disabled={i === value.length - 1} aria-label="Move down"><Icon name="ChevronDown" size={14} /></Btn>
              <Btn size="sm" variant="danger-ghost" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove item"><Icon name="Trash2" size={14} /></Btn>
            </div>
            {open.includes(i) && (
              <div className="border-t border-slate-100 p-4">
                <Fields fields={f.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} errors={errors} path={`${path}[${i}]`} ctx={ctx} />
              </div>
            )}
          </div>
        ))}
      </div>
      {value.length < max && <Btn className="mt-2" size="sm" icon="Plus" onClick={() => { onChange([...value, blankItem(f.fields)]); setOpen((o) => [...o, value.length]); }}>Add {f.label.replace(/s(\s*\(.*\))?$/, '').toLowerCase()}</Btn>}
    </div>
  );
}

// Product page sections: add, remove, reorder, enable/disable and edit each.
function SectionsEditor({ value, onChange, errors, ctx }) {
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState('');
  const used = new Set(value.map((s) => s.type));
  const available = DEFAULT_SECTION_ORDER.filter((t) => !used.has(t));
  const add = () => {
    if (!adding) return;
    const s = { id: Math.random().toString(36).slice(2, 10), type: adding, enabled: true, ...blankItem(SECTION_TYPES[adding].fields) };
    onChange([...value, s]);
    setOpen(s.id);
    setAdding('');
  };
  const reset = () => onChange(DEFAULT_SECTION_ORDER.map((t) => value.find((s) => s.type === t) || { id: Math.random().toString(36).slice(2, 10), type: t, enabled: false, ...blankItem(SECTION_TYPES[t].fields) }));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">Page sections</p>
          <p className="text-xs text-slate-500">Shown top to bottom on CMS product pages. Disabled sections are kept but hidden. Sections marked “uses product data” show the product’s own fields.</p>
        </div>
        <Btn size="sm" icon="RefreshCw" onClick={reset}>Show all section types</Btn>
      </div>
      <div className="space-y-2">
        {value.map((s, i) => {
          const def = SECTION_TYPES[s.type];
          if (!def) return null;
          const isOpen = open === s.id;
          const err = Object.keys(errors).some((k) => k.startsWith(`sections[${i}]`));
          return (
            <div key={s.id} className={cx('rounded-lg border', err ? 'border-red-300' : 'border-slate-200', s.enabled === false && 'bg-slate-50')}>
              <div className="flex items-center gap-1.5 px-3 py-2">
                <input type="checkbox" checked={s.enabled !== false} aria-label={`Show ${def.label}`} onChange={(e) => onChange(value.map((x) => (x.id === s.id ? { ...x, enabled: e.target.checked } : x)))} className="h-4 w-4 rounded border-slate-300 text-rv-blue" />
                <button type="button" onClick={() => setOpen(isOpen ? null : s.id)} className={cx('min-w-0 flex-1 truncate text-left text-sm font-medium', s.enabled === false ? 'text-slate-400' : 'text-slate-800')} aria-expanded={isOpen}>
                  {i + 1}. {def.label}{s.title ? <span className="font-normal text-slate-400"> — {s.title}</span> : null}
                  {def.uses && <span className="ml-2 text-[11px] font-normal text-slate-400">uses product data</span>}
                </button>
                <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, -1))} disabled={!i} aria-label="Move up"><Icon name="ChevronUp" size={14} /></Btn>
                <Btn size="sm" variant="ghost" onClick={() => onChange(move(value, i, 1))} disabled={i === value.length - 1} aria-label="Move down"><Icon name="ChevronDown" size={14} /></Btn>
                <Btn size="sm" variant="danger-ghost" onClick={() => onChange(value.filter((x) => x.id !== s.id))} aria-label="Remove section"><Icon name="Trash2" size={14} /></Btn>
              </div>
              {isOpen && (
                <div className="border-t border-slate-100 p-4">
                  <Fields fields={def.fields} value={s} onChange={(v) => onChange(value.map((x) => (x.id === s.id ? v : x)))} errors={errors} path={`sections[${i}]`} ctx={ctx} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {available.length > 0 && (
        <div className="mt-3 flex gap-2">
          <select className={cx(inputCls, 'max-w-xs')} value={adding} onChange={(e) => setAdding(e.target.value)} aria-label="Section type to add">
            <option value="">Add a section…</option>
            {available.map((t) => <option key={t} value={t}>{SECTION_TYPES[t].label}</option>)}
          </select>
          <Btn icon="Plus" onClick={add} disabled={!adding}>Add</Btn>
        </div>
      )}
    </div>
  );
}

const refCache = {};
function Refs({ f, value, onChange }) {
  const [items, setItems] = useState(refCache[f.collection] || null);
  useEffect(() => {
    if (refCache[f.collection]) return;
    api.get(`/admin/${f.collection}`).then((r) => { refCache[f.collection] = r.data; setItems(r.data); }).catch(() => setItems([]));
  }, [f.collection]);
  const list = (items || []).filter((x) => !x.legacy);
  if (f.single) {
    return (
      <select className={inputCls} value={value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">— None —</option>
        {list.map((x) => <option key={x.id} value={x.id}>{x.name || x.title}</option>)}
      </select>
    );
  }
  const sel = new Set(value || []);
  if (!items) return <p className="text-sm text-slate-400">Loading…</p>;
  if (!list.length) return <p className="text-sm text-slate-500">Nothing to choose yet.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((x) => (
        <label key={x.id} className={cx('cursor-pointer rounded-full border px-3 py-1 text-sm', sel.has(x.id) ? 'border-rv-blue bg-blue-50 text-rv-blue' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>
          <input type="checkbox" className="sr-only" checked={sel.has(x.id)} onChange={(e) => onChange(e.target.checked ? [...sel, x.id] : [...sel].filter((id) => id !== x.id))} />
          {x.name || x.title}
        </label>
      ))}
    </div>
  );
}
export const clearRefCache = (c) => { delete refCache[c]; };

/** Schema form split into tabs (fields carry `tab`; fields without one go to the first tab). */
export function SchemaForm({ schema, value, onChange, errors = {}, isNew, extraTabs = {} }) {
  const tabs = useMemo(() => {
    const names = [];
    for (const f of schema.fields) if (f.tab && !names.includes(f.tab)) names.push(f.tab);
    if (!names.length) names.push('Details');
    return [...names, ...Object.keys(extraTabs)];
  }, [schema, extraTabs]);
  const [tab, setTab] = useState(tabs[0]);
  const tabOf = (f) => f.tab || tabs[0];
  const errTabs = new Set(Object.keys(errors).map((k) => {
    const root = k.split(/[.[]/)[0];
    const f = schema.fields.find((x) => x.key === root);
    return f ? tabOf(f) : null;
  }));
  return (
    <div>
      {tabs.length > 1 && (
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
          {tabs.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={cx('-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium', tab === t ? 'border-rv-blue text-rv-blue' : 'border-transparent text-slate-500 hover:text-slate-800')}>
              {t}{errTabs.has(t) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-red-500 align-middle" />}
            </button>
          ))}
        </div>
      )}
      {extraTabs[tab] || <Fields fields={schema.fields.filter((f) => tabOf(f) === tab)} value={value} onChange={onChange} errors={errors} ctx={{ isNew }} />}
    </div>
  );
}
