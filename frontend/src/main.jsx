import React, { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/tailwind.css';
import './styles/index.css';
import App from './App.jsx';
import { seedFromWindow } from './site/lib/data';
import { preloadCustomPage } from './products/registry';
import { captureAttribution } from './site/analytics';

const container = document.getElementById('root');
const serverRendered = seedFromWindow() && container.hasChildNodes();
captureAttribution();

async function start() {
  // A server-rendered custom product page must be loaded before hydrating.
  const product = Object.values(window.__RV_DATA__?.resources || {}).find((r) => r && r.destination?.type === 'react');
  if (serverRendered && product) await preloadCustomPage(product.destination.page);
  const app = <StrictMode><App /></StrictMode>;
  if (serverRendered) hydrateRoot(container, app);
  else createRoot(container).render(app);
}
start();
