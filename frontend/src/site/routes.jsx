import React from 'react';
import { Navigate, Route, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ProductPage, { ProductsIndex } from './pages/ProductPage';
import SolutionPage, { SolutionsIndex } from './pages/Solutions';
import CustomDevelopment from './pages/CustomDevelopment';
import { About, BookDemo, Contact, SiteNotFound } from './pages/Company';
import { PRODUCTS, productBySlug } from './data/products';
import { SOLUTIONS } from './data/solutions';
import PrivacyPolicy from '../pages/legal/PrivacyPolicy';
import TermsOfService from '../pages/legal/TermsOfService';
import CookiePolicy from '../pages/legal/CookiePolicy';
import RefundCancellation from '../pages/legal/RefundCancellation';
import AndroidApps from '../pages/android-apps';
import RoiCalculator from '../pages/roi-calculator';

// Public website routes. Imported eagerly so prerendered pages hand over to React without a
// loading state. Shared by the browser router (Routes.jsx) and the prerenderer (entry-server.jsx).

// Old URLs from the previous site → new pages (the backend also answers these with 301s).
export const LEGACY_REDIRECTS = {
  '/homepage': '/',
  '/services': '/custom-development',
  '/why-choose-us': '/about',
  '/client-success': '/about',
  '/contact-us': '/contact',
  '/products/billing-os': '/products/billing-software',
  '/products/inventory-management': '/products/billing-software'
};

// Other /products/<slug> URLs (e.g. products from the old catalogue) go to the products page.
function ProductSlug() {
  const { slug } = useParams();
  return productBySlug(slug) ? <ProductPage slug={slug} /> : <Navigate to="/products" replace />;
}

export const siteRoutes = (
  <Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="products" element={<ProductsIndex />} />
    {PRODUCTS.map((p) => <Route key={p.slug} path={`products/${p.slug}`} element={<ProductPage slug={p.slug} />} />)}
    <Route path="products/:slug" element={<ProductSlug />} />
    <Route path="solutions" element={<SolutionsIndex />} />
    <Route path="solutions/:slug" element={<SolutionPage />} />
    <Route path="custom-development" element={<CustomDevelopment />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="book-a-demo" element={<BookDemo />} />
    <Route path="privacy-policy" element={<PrivacyPolicy />} />
    <Route path="terms-of-service" element={<TermsOfService />} />
    <Route path="cookie-policy" element={<CookiePolicy />} />
    <Route path="refund-cancellation" element={<RefundCancellation />} />
    <Route path="android-apps" element={<AndroidApps />} />
    <Route path="roi-calculator" element={<RoiCalculator />} />
    {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => <Route key={from} path={from.slice(1)} element={<Navigate to={to} replace />} />)}
    <Route path="*" element={<SiteNotFound />} />
  </Route>
);

// Pages written to static HTML at build time.
export const PRERENDER_PATHS = [
  '/', '/products', ...PRODUCTS.map((p) => `/products/${p.slug}`),
  '/solutions', ...SOLUTIONS.map((s) => `/solutions/${s.slug}`),
  '/custom-development', '/about', '/contact', '/book-a-demo',
  '/privacy-policy', '/terms-of-service', '/cookie-policy', '/refund-cancellation'
];

