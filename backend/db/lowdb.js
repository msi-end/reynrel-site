import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import { hashPassword } from '../utils/password.js';
import { runMigrations } from './migrations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbFile = path.join(__dirname, '..', 'db.json');

const defaultData = {
  schemaVersion: 0,
  admins: [],
  products: [],
  services: [],
  androidApps: [],
  settings: {},
  clients: [],
  subscriptions: [],
  renewalRequests: [],
  leads: [],
  partners: [],
  partnerSales: [],
  partnerPayouts: [],
  posts: [],
  categories: [],
  media: [],
  redirects: [],
  auditLogs: []
};

const adapter = new JSONFile(dbFile);
export const db = new Low(adapter, structuredClone(defaultData));

// lowdb keeps the data in memory; reads from disk only happen at start-up. Route handlers
// call db.read() out of habit — make it a no-op so it cannot discard unsaved changes or
// slow every request with a file read.
const diskRead = db.read.bind(db);
db.read = async () => {};

export async function initDb() {
  if (fs.existsSync(dbFile)) await diskRead();
  db.data ||= structuredClone(defaultData);
  for (const [k, v] of Object.entries(defaultData)) if (db.data[k] === undefined) db.data[k] = structuredClone(v);

  if (!db.data.admins.length) {
    const password = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
    db.data.admins.push({
      id: nanoid(), username: process.env.ADMIN_DEFAULT_USERNAME || 'admin', name: 'Administrator', email: '',
      role: 'admin', active: true, tokenVersion: 0, mustChangePassword: true,
      passwordHash: hashPassword(password), createdAt: new Date().toISOString()
    });
    console.log(`Seeded default admin "${db.data.admins[0].username}" — sign in and change the password.`);
  }

  await runMigrations(db, { fresh: !fs.existsSync(dbFile) });
  await db.write();
}
