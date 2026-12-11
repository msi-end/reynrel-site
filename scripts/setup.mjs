// Prepares a fresh checkout: checks the Node.js version and creates backend/.env with a random
// sign-in secret and first admin password. Runs automatically after `npm install` and before
// `npm run dev` / `npm start`; safe to run again (an existing .env is never changed).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const quiet = process.argv.includes('--quiet');

const [major] = process.versions.node.split('.').map(Number);
if (major < 20) {
  console.error(`Node.js 20 or newer is required (you have ${process.versions.node}). Install it from https://nodejs.org/`);
  process.exit(1);
}

for (const dir of ['backend', 'frontend']) {
  if (!fs.existsSync(path.join(root, dir, 'node_modules'))) {
    console.error(`Dependencies are missing in ${dir}/. Run \`npm install\` in the project root first.`);
    process.exit(1);
  }
}

const envFile = path.join(root, 'backend/.env');
if (!fs.existsSync(envFile)) {
  const password = crypto.randomBytes(9).toString('base64url');
  const example = fs.readFileSync(path.join(root, 'backend/.env.example'), 'utf8');
  fs.writeFileSync(envFile, example
    .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${crypto.randomBytes(32).toString('hex')}`)
    .replace(/^ADMIN_DEFAULT_PASSWORD=.*$/m, `ADMIN_DEFAULT_PASSWORD=${password}`));
  console.log('\n  Created backend/.env with a random secret.');
  console.log(`  First admin sign-in: admin / ${password}  (also in backend/.env; you will be asked to change it)\n`);
} else if (!quiet) {
  console.log('  backend/.env already exists — left unchanged.');
}
