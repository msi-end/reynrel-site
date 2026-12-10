import { nanoid } from 'nanoid';
import { db } from '../db/lowdb.js';

const MAX = 5000;

/** Record an admin action. Call before db.write() so it is saved with the change. */
export function audit(req, action, entity, entityId = '', summary = '') {
  db.data.auditLogs ||= [];
  db.data.auditLogs.push({
    id: nanoid(10),
    at: new Date().toISOString(),
    userId: req.admin?.id || '',
    username: req.admin?.username || '',
    action, entity, entityId, summary: String(summary).slice(0, 200),
    ip: req.ip || ''
  });
  if (db.data.auditLogs.length > MAX) db.data.auditLogs.splice(0, db.data.auditLogs.length - MAX);
}
