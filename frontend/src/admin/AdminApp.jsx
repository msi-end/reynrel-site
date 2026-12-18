import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider, useAuth } from './auth';
import { Loading, ToastProvider } from './ui';
import Layout from './Layout';
import Login from './pages/Login';
import { COLLECTIONS } from './collections';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const CollectionList = lazy(() => import('./pages/CollectionList'));
const CollectionEdit = lazy(() => import('./pages/CollectionEdit'));
const Leads = lazy(() => import('./pages/Leads'));
const LeadDetail = lazy(() => import('./pages/LeadDetail'));
const Media = lazy(() => import('./pages/Media'));
const Tags = lazy(() => import('./pages/Tags'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PagesSeo = lazy(() => import('./pages/PagesSeo'));
const Users = lazy(() => import('./pages/Users'));
const Audit = lazy(() => import('./pages/Audit'));
const Backups = lazy(() => import('./pages/Backups'));
const Account = lazy(() => import('./pages/Account'));
const ClientsAdmin = lazy(() => import('../pages/admin/ClientsAdmin'));
const ClientDetail = lazy(() => import('../pages/admin/ClientDetail'));
const RenewalsAdmin = lazy(() => import('../pages/admin/RenewalsAdmin'));
const PartnersList = lazy(() => import('./pages/partners/PartnersList'));
const PartnerDetail = lazy(() => import('./pages/partners/PartnerDetail'));
const PartnerSales = lazy(() => import('./pages/partners/PartnerSales'));
const PartnerPayouts = lazy(() => import('./pages/partners/PartnerPayouts'));
const PartnerProgram = lazy(() => import('./pages/partners/PartnerProgram'));

function Guard({ perm, children }) {
  const { can } = useAuth();
  if (perm && !can(perm)) return <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">Your role does not have access to this section.</p>;
  return children;
}

function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-slate-50"><Loading /></div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  return (
    <Layout>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route index element={<Dashboard />} />
          {Object.entries(COLLECTIONS).map(([key, c]) => (
            <React.Fragment key={key}>
              <Route path={key} element={<Guard perm={c.perm}><CollectionList ckey={key} /></Guard>} />
              <Route path={`${key}/:id`} element={<Guard perm={c.perm}><CollectionEdit ckey={key} /></Guard>} />
            </React.Fragment>
          ))}
          <Route path="leads" element={<Guard perm="leads"><Leads /></Guard>} />
          <Route path="partner-inquiries" element={<Guard perm="leads"><Leads partner /></Guard>} />
          <Route path="leads/:id" element={<Guard perm="leads"><LeadDetail /></Guard>} />
          <Route path="media" element={<Guard perm="media"><Media /></Guard>} />
          <Route path="tags" element={<Guard perm="categories"><Tags /></Guard>} />
          <Route path="settings/:section" element={<Guard perm="*"><SettingsPage /></Guard>} />
          <Route path="pages" element={<Guard perm="pages"><PagesSeo /></Guard>} />
          <Route path="users" element={<Guard perm="*"><Users /></Guard>} />
          <Route path="audit" element={<Guard perm="*"><Audit /></Guard>} />
          <Route path="backups" element={<Guard perm="*"><Backups /></Guard>} />
          <Route path="account" element={<Account />} />
          <Route path="clients" element={<Guard perm="*"><ClientsAdmin /></Guard>} />
          <Route path="clients/:id" element={<Guard perm="*"><ClientDetail /></Guard>} />
          <Route path="renewals" element={<Guard perm="*"><RenewalsAdmin /></Guard>} />
          <Route path="partners" element={<Guard perm="partners"><PartnersList /></Guard>} />
          <Route path="partners/:id" element={<Guard perm="partners"><PartnerDetail /></Guard>} />
          <Route path="partner-sales" element={<Guard perm="partners"><PartnerSales /></Guard>} />
          <Route path="partner-payouts" element={<Guard perm="*"><PartnerPayouts /></Guard>} />
          <Route path="partner-program" element={<Guard perm="*"><PartnerProgram /></Guard>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <ToastProvider>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="*" element={<Protected />} />
          </Routes>
        </div>
      </ToastProvider>
    </AdminAuthProvider>
  );
}
