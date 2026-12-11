// Development mode (`npm run dev` in the project root): the backend runs Vite inside Express,
// so the website, admin panel, API and live reload all use one port. Vite is loaded from
// frontend/node_modules; it is never used in production, where the built files are served.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const FRONTEND_ROOT = path.join(__dirname, '../../frontend');

function viteEntry() {
  const dir = path.join(FRONTEND_ROOT, 'node_modules/vite');
  if (!fs.existsSync(path.join(dir, 'package.json'))) {
    throw new Error('Vite is not installed. Run `npm install` in the project root first.');
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const exp = pkg.exports?.['.'];
  const rel = typeof exp === 'string' ? exp : exp?.import?.default || exp?.import || exp?.default || pkg.module || pkg.main;
  return pathToFileURL(path.join(dir, rel)).href;
}

export async function createDevServer(httpServer) {
  process.env.RV_SINGLE_PORT = '1'; // tells vite.config.js not to proxy to a separate backend
  const { createServer } = await import(viteEntry());
  return createServer({
    root: FRONTEND_ROOT,
    configFile: path.join(FRONTEND_ROOT, 'vite.config.js'),
    configLoader: 'runner', // no temporary config file (it would restart node --watch)
    appType: 'custom',
    server: { middlewareMode: true, hmr: { server: httpServer } }
  });
}
