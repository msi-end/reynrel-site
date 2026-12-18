import { verifyToken } from '../utils/jwt.js';
import { db } from '../db/lowdb.js';
import { can } from '../../shared/cms-schema.js';

function extractToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

// Staff accounts (Admin → Users). The token carries the user id and a version number; changing
// the password, the role or deactivating the account invalidates existing tokens.
function staff(req, res) {
  const token = extractToken(req);
  if (!token) { res.status(401).json({ error: 'Missing token' }); return null; }
  let payload;
  try { payload = verifyToken(token); } catch { res.status(401).json({ error: 'Invalid or expired token' }); return null; }
  if (payload.role !== 'admin') { res.status(403).json({ error: 'Admin access required' }); return null; }
  const user = db.data.admins.find((a) => a.id === payload.id);
  if (!user || user.active === false || (user.tokenVersion || 0) !== (payload.v || 0)) { res.status(401).json({ error: 'Session expired. Please sign in again.' }); return null; }
  return user;
}

/** Any signed-in staff member with the given permission (see ROLES in shared/cms-schema.js). */
export function requirePerm(perm) {
  return (req, res, next) => {
    const user = staff(req, res);
    if (!user) return;
    if (!can(user.role, perm)) return res.status(403).json({ error: 'You do not have permission for this action.' });
    req.admin = { id: user.id, username: user.username, role: user.role };
    next();
  };
}

/** Administrators only (users, settings, clients, renewals). */
export const requireAdmin = requirePerm('*');

export function requireClient(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = verifyToken(token);
    if (payload.role !== 'client') return res.status(403).json({ error: 'Client access required' });
    req.client = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/** Signed-in partner (Partner program). Paused or rejected partners are signed out. */
export function requirePartner(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ error: 'Please sign in.' });
  let payload;
  try { payload = verifyToken(token); } catch { return res.status(401).json({ error: 'Your session has expired. Please sign in again.' }); }
  if (payload.role !== 'partner') return res.status(403).json({ error: 'Partner access required' });
  const partner = db.data.partners.find((p) => p.id === payload.id);
  if (!partner || partner.status !== 'active' || (partner.tokenVersion || 0) !== (payload.v || 0)) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  req.partner = partner;
  next();
}
