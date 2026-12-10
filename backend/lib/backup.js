// Copies of db.json in backend/backups: before every migration, once a day while the server
// runs, and on demand from Admin → Settings. The newest 30 are kept.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_FILE = path.join(__dirname, '..', 'db.json');
export const BACKUP_DIR = process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups');
const KEEP = 30;

export function backupDb(reason = 'manual') {
  if (!fs.existsSync(DB_FILE)) return null;
  fs.mkdirSync(BACKUP_DIR, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(BACKUP_DIR, `db-${stamp}-${reason.replace(/[^a-z0-9-]/gi, '')}.json`);
  fs.copyFileSync(DB_FILE, file);
  fs.chmodSync(file, 0o600);
  const all = fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('db-') && f.endsWith('.json')).sort();
  for (const old of all.slice(0, Math.max(0, all.length - KEEP))) fs.unlinkSync(path.join(BACKUP_DIR, old));
  return path.basename(file);
}

export function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs.readdirSync(BACKUP_DIR).filter((f) => f.startsWith('db-') && f.endsWith('.json')).sort().reverse()
    .map((name) => { const st = fs.statSync(path.join(BACKUP_DIR, name)); return { name, size: st.size, createdAt: st.mtime.toISOString() }; });
}

export function scheduleDailyBackup() {
  const day = 24 * 60 * 60 * 1000;
  const t = setInterval(() => { try { backupDb('daily'); } catch (e) { console.error('Backup failed', e); } }, day);
  t.unref();
}
