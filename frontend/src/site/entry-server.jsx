// Build-time renderer for the public website (see scripts/prerender.mjs).
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes } from 'react-router-dom';
import { SeoContext } from '../components/Seo';
import { siteRoutes, PRERENDER_PATHS } from './routes';

export { PRERENDER_PATHS };

export function render(url) {
  const seo = {};
  const html = renderToString(
    <SeoContext.Provider value={seo}>
      <StaticRouter location={url}>
        <Routes>{siteRoutes}</Routes>
      </StaticRouter>
    </SeoContext.Provider>
  );
  return { html, seo };
}
