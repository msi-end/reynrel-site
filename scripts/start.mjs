// `npm start`: builds the website if the source changed since the last build, then starts the
// server in production mode on one port (PORT in backend/.env, default 4000).
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (args) => {
  const r = spawnSync(npm, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

function newest(p) {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.mtimeMs;
  let max = st.mtimeMs;
  for (const name of fs.readdirSync(p)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    max = Math.max(max, newest(path.join(p, name)));
  }
  return max;
}

const built = path.join(root, 'frontend/dist-ssr/entry-server.js');
const builtAt = fs.existsSync(built) ? fs.statSync(built).mtimeMs : 0;
const sources = ['frontend/src', 'frontend/public', 'frontend/index.html', 'frontend/vite.config.js', 'frontend/tailwind.config.js', 'shared']
  .map((p) => newest(path.join(root, p)));
if (!builtAt || Math.max(...sources) > builtAt || process.argv.includes('--build')) {
  console.log('Building the website…');
  run(['run', 'build']);
} else {
  console.log('Website build is up to date.');
}
run(['--prefix', 'backend', 'start']);
