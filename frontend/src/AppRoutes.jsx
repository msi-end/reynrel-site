import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import ScrollToTop from 'components/ScrollToTop';
import ErrorBoundary from 'components/ErrorBoundary';
import CookieConsentBanner from 'components/ui/CookieConsentBanner';
import { siteRoutes } from './site/routes';

// The admin panel loads on demand, so visitors never download the admin.
const AdminApp = lazy(() => import('./admin/AdminApp'));

const RouteFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-white">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-rv-line border-t-rv-blue" />
  </div>
);

export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {siteRoutes}
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
      <CookieConsentBanner />
    </ErrorBoundary>
  );
}
