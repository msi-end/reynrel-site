import React from 'react';
import Routes from './Routes';
import { ClientAuthProvider } from './context/ClientAuthContext';
import { SiteProvider } from './site/lib/data';

// The admin panel has its own auth provider (src/admin/AdminApp.jsx), loaded only on /admin.
export default function App() {
  return (
    <SiteProvider>
      <ClientAuthProvider>
        <Routes />
      </ClientAuthProvider>
    </SiteProvider>
  );
}
