// Read-only public content API (mounted at /api/public). Same data the server renders.
import { Router } from 'express';
import { resolvePublic } from '../lib/publicData.js';

const router = Router();
router.get(/^\/(.+)$/, (req, res) => {
  const data = resolvePublic(req.params[0] + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''));
  if (data === null || data === undefined) return res.status(404).json({ error: 'Not found' });
  res.set('Cache-Control', 'public, max-age=60');
  res.json(data);
});
export default router;
