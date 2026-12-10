import { Router } from 'express';
import { db } from '../db/lowdb.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { requirePerm } from '../middleware/auth.js';
import { rateLimiter } from '../lib/rateLimit.js';
import { audit } from '../lib/audit.js';
import { ROLES } from '../../shared/cms-schema.js';

const router = Router();
const DUMMY_HASH = hashPassword('not-a-real-password');
const tooManyByIp = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
const tooManyByUser = rateLimiter({ windowMs: 15 * 60 * 1000, max: 8 });

const me = (a) => ({ id: a.id, username: a.username, name: a.name || a.username, role: a.role, roleLabel: ROLES[a.role]?.label || a.role, permissions: ROLES[a.role]?.can || [], mustChangePassword: !!a.mustChangePassword });
const token = (a) => signToken({ role: 'admin', id: a.id, username: a.username, v: a.tokenVersion || 0 });

router.post('/login', async (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!username || !password) return res.status(400).json({ error: 'Username and password are required' });
  if (tooManyByIp(req.ip) || tooManyByUser(username)) return res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' });

  const admin = db.data.admins.find((a) => a.username.toLowerCase() === username);
  // Compare against a dummy hash when the user does not exist so timing does not reveal usernames.
  const ok = comparePassword(password, admin?.passwordHash || DUMMY_HASH);
  if (!admin || !ok || admin.active === false) {
    if (admin) { req.admin = { id: admin.id, username: admin.username }; audit(req, 'login_failed', 'users', admin.id); await db.write(); }
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  admin.lastLoginAt = new Date().toISOString();
  req.admin = { id: admin.id, username: admin.username };
  audit(req, 'login', 'users', admin.id);
  await db.write();
  res.json({ token: token(admin), admin: me(admin) });
});

router.get('/me', requirePerm('dashboard'), (req, res) => {
  const admin = db.data.admins.find((a) => a.id === req.admin.id);
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  res.json(me(admin));
});

// Any signed-in staff member can change their own password.
const anyStaff = (req, res, next) => requirePerm('dashboard')(req, res, next);
router.put('/change-password', anyStaff, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Current and new password are required' });
  if (String(newPassword).length < 10) return res.status(400).json({ error: 'Use at least 10 characters for the new password' });
  const admin = db.data.admins.find((a) => a.id === req.admin.id);
  if (!admin || !comparePassword(currentPassword, admin.passwordHash)) return res.status(401).json({ error: 'Current password is incorrect' });
  if (comparePassword(newPassword, admin.passwordHash)) return res.status(400).json({ error: 'Choose a password different from the current one' });
  admin.passwordHash = hashPassword(String(newPassword));
  admin.mustChangePassword = false;
  admin.tokenVersion = (admin.tokenVersion || 0) + 1; // signs out other sessions
  audit(req, 'change_password', 'users', admin.id);
  await db.write();
  res.json({ success: true, token: token(admin), admin: me(admin) });
});

export default router;
