// Generic admin CRUD for content collections, validated against shared/cms-schema.js.
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';
import { requirePerm } from '../middleware/auth.js';
import { validate, ValidationError } from '../lib/validate.js';
import { audit } from '../lib/audit.js';
import { contentChanged } from '../lib/content.js';

const now = () => new Date().toISOString();

export function cmsRouter({ collection, schema, perm, label = schema.label, unique = ['slug'], titleKey = 'name', beforeSave, afterDelete, defaults = {} }) {
  const router = Router();
  const auth = requirePerm(perm);
  const items = () => db.data[collection];

  function checkUnique(data, id) {
    for (const key of unique) {
      if (!data[key]) continue;
      if (items().some((x) => x.id !== id && String(x[key]).toLowerCase() === String(data[key]).toLowerCase())) {
        throw new ValidationError({ [key]: `Another ${label.toLowerCase()} already uses this ${key}.` });
      }
    }
  }

  async function prepare(req, input, prev) {
    const data = validate(schema, { ...defaults, ...input });
    checkUnique(data, prev?.id);
    if (beforeSave) await beforeSave(data, prev, req);
    return data;
  }

  router.get('/', auth, (req, res) => res.json(items()));

  router.get('/:id', auth, (req, res) => {
    const item = items().find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  router.post('/', auth, async (req, res) => {
    const data = await prepare(req, req.body);
    const item = { id: nanoid(), ...data, createdAt: now(), updatedAt: now(), updatedBy: req.admin.username };
    items().push(item);
    audit(req, 'create', collection, item.id, item[titleKey]);
    await db.write();
    contentChanged();
    res.status(201).json(item);
  });

  router.put('/:id', auth, async (req, res) => {
    const idx = items().findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const prev = items()[idx];
    const data = await prepare(req, req.body, prev);
    const { id, createdAt, legacy, publishedAt } = prev;
    items()[idx] = { ...data, id, createdAt, ...(legacy ? { legacy } : {}), ...(data.publishedAt || publishedAt ? { publishedAt: data.publishedAt || publishedAt } : {}), updatedAt: now(), updatedBy: req.admin.username };
    audit(req, 'update', collection, id, data[titleKey]);
    await db.write();
    contentChanged();
    res.json(items()[idx]);
  });

  router.post('/:id/duplicate', auth, async (req, res) => {
    const src = items().find((i) => i.id === req.params.id);
    if (!src) return res.status(404).json({ error: 'Not found' });
    const copy = structuredClone(src);
    delete copy.legacy;
    Object.assign(copy, { id: nanoid(), createdAt: now(), updatedAt: now(), publishedAt: undefined, updatedBy: req.admin.username });
    if (copy.slug !== undefined) {
      let n = 2;
      while (items().some((x) => x.slug === `${src.slug}-copy${n > 2 ? `-${n}` : ''}`)) n++;
      copy.slug = `${src.slug}-copy${n > 2 ? `-${n}` : ''}`;
    }
    if (copy[titleKey]) copy[titleKey] = `${copy[titleKey]} (copy)`;
    if ('status' in copy) copy.status = collection === 'services' ? 'inactive' : 'draft';
    if ('enabled' in copy) copy.enabled = false;
    items().push(copy);
    audit(req, 'duplicate', collection, copy.id, copy[titleKey]);
    await db.write();
    contentChanged();
    res.status(201).json(copy);
  });

  // Body: { ids: [...] } in display order.
  router.post('/reorder', auth, async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    ids.forEach((id, i) => { const it = items().find((x) => x.id === id); if (it) it.order = i + 1; });
    audit(req, 'reorder', collection, '', `${ids.length} items`);
    await db.write();
    contentChanged();
    res.json({ ok: true });
  });

  router.delete('/:id', auth, async (req, res) => {
    const idx = items().findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const [removed] = items().splice(idx, 1);
    if (afterDelete) afterDelete(removed);
    audit(req, 'delete', collection, removed.id, removed[titleKey]);
    await db.write();
    contentChanged();
    res.status(204).end();
  });

  return router;
}
