import React from 'react';
import { Route } from 'react-router-dom';
import SiteShell from './components/SiteShell';
import Home from './pages/Home';
import { ProductsIndex, ProductRoute } from './pages/Products';
import { ServicesIndex, ServicePage } from './pages/Services';
import { InsightsIndex, CategoryPage, PostPage } from './pages/Insights';
import { About, BookConsultation, Contact, FaqsPage, SiteNotFound } from './pages/Company';
import { Partners, PartnerApply, PartnerTerms } from './pages/Partners';
import PartnerVerify from './pages/PartnerVerify';
import PrivacyPolicy from '../pages/legal/PrivacyPolicy';
import TermsOfService from '../pages/legal/TermsOfService';
import CookiePolicy from '../pages/legal/CookiePolicy';
import RefundCancellation from '../pages/legal/RefundCancellation';
import AndroidApps from './pages/AndroidApps';
import Landing from './pages/Landing';

// Public website routes, shared by the browser router (Routes.jsx) and server rendering
// (entry-server.jsx). Imported eagerly so server-rendered pages hydrate without a loading state.
// Old URLs are redirected by the backend (Admin → Redirects).
export const siteRoutes = (
  <>
    {/* Product pages render their own frame: they can hide or restyle the header and footer. */}
    <Route path="products/:slug" element={<ProductRoute />} />
    <Route path="lp/:slug" element={<Landing />} />
    <Route element={<SiteShell />}>
      <Route index element={<Home />} />
      <Route path="products" element={<ProductsIndex />} />
      <Route path="services" element={<ServicesIndex />} />
      <Route path="services/:slug" element={<ServicePage />} />
      <Route path="insights" element={<InsightsIndex />} />
      <Route path="insights/category/:slug" element={<CategoryPage />} />
      <Route path="insights/:slug" element={<PostPage />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="book-a-consultation" element={<BookConsultation />} />
      <Route path="partners" element={<Partners />} />
      <Route path="partners/apply" element={<PartnerApply />} />
      <Route path="partners/terms" element={<PartnerTerms />} />
      <Route path="partners/verify/:token" element={<PartnerVerify />} />
      <Route path="faqs" element={<FaqsPage />} />
      <Route path="privacy-policy" element={<PrivacyPolicy />} />
      <Route path="terms-of-service" element={<TermsOfService />} />
      <Route path="cookie-policy" element={<CookiePolicy />} />
      <Route path="refund-cancellation" element={<RefundCancellation />} />
      <Route path="android-apps" element={<AndroidApps />} />
      <Route path="*" element={<SiteNotFound />} />
    </Route>
  </>
);
