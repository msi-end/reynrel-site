import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PRODUCTS_DIR = path.resolve(__dirname, 'src/products');

// Custom HTML product pages (src/products/<page>/index.html + assets) are copied as-is to
// dist/products/<page>/. The backend serves them and adds the shared header and footer.
function htmlProducts() {
  const htmlPages = () => fs.existsSync(PRODUCTS_DIR)
    ? fs.readdirSync(PRODUCTS_DIR).filter((d) => fs.existsSync(path.join(PRODUCTS_DIR, d, 'index.html')))
    : [];
  return {
    name: 'rv-html-products',
    apply: 'build',
    closeBundle() {
      if (this.environment?.config?.build?.ssr) return;
      for (const page of htmlPages()) {
        fs.cpSync(path.join(PRODUCTS_DIR, page), path.resolve(__dirname, 'dist/products', page), {
          recursive: true,
          filter: (src) => !/\.(jsx|tsx?)$/.test(src)
        });
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), htmlProducts()],
  // Bundle the router into the server build so its ESM/CJS mix loads in Node.
  ssr: { noExternal: ['react-router-dom', 'react-router'] },
  server: {
    fs: { allow: ['..'] },
    // `npm run dev` in the project root runs Vite inside the backend (one port, no proxy needed).
    // Running Vite on its own here instead proxies API calls to a backend on :4000.
    proxy: process.env.RV_SINGLE_PORT ? undefined : {
      '/api': 'http://localhost:4000',
      '/uploads': 'http://localhost:4000',
      '/sitemap.xml': 'http://localhost:4000',
      '/robots.txt': 'http://localhost:4000'
    }
  },
  build: {
    manifest: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        chrome: path.resolve(__dirname, 'src/site/chrome.jsx')
      },
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('react-router')) return 'router-vendor';
          if (id.includes(`${path.sep}react${path.sep}`) || id.includes(`${path.sep}react-dom${path.sep}`) || id.includes('scheduler')) return 'react-vendor';
          return undefined; // everything else is split by usage, so public pages load only what they use
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, '../shared'),
      components: path.resolve(__dirname, './src/components'),
      pages: path.resolve(__dirname, './src/pages'),
      styles: path.resolve(__dirname, './src/styles'),
      assets: path.resolve(__dirname, './src/assets')
    }
  }
});
