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
const Customers = lazy(() => import('./pages/Customers'));
const CustomerDetail = lazy(() => import('./pages/CustomerDetail'));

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
          <Route path="customers" element={<Guard perm="customers"><Customers /></Guard>} />
          <Route path="customers/:id" element={<Guard perm="customers"><CustomerDetail /></Guard>} />
          <Route path="clients/*" element={<Navigate to="/admin/customers" replace />} />
          <Route path="renewals" element={<Navigate to="/admin/customers?filter=due" replace />} />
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
