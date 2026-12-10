import React, { createContext, useContext, useEffect, useState } from 'react';
import { ADMIN_TOKEN_KEY } from '../lib/apiClient';
import { api } from './api';

const Ctx = createContext(null);
const store = {
  get: () => { try { return localStorage.getItem(ADMIN_TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(ADMIN_TOKEN_KEY, t); } catch { /* ignore */ } },
  clear: () => { try { localStorage.removeItem(ADMIN_TOKEN_KEY); } catch { /* ignore */ } }
};

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!store.get()) { setLoading(false); return; }
    api.get('/admin/me').then((r) => setUser(r.data)).catch(() => store.clear()).finally(() => setLoading(false));
  }, []);
  const value = {
    user, loading,
    can: (perm) => !!user && (user.permissions.includes('*') || user.permissions.includes(perm)),
    async login(username, password) {
      const r = await api.post('/admin/login', { username, password });
      store.set(r.data.token);
      setUser(r.data.admin);
      return r.data.admin;
    },
    async changePassword(currentPassword, newPassword) {
      const r = await api.put('/admin/change-password', { currentPassword, newPassword });
      store.set(r.data.token);
      setUser(r.data.admin);
    },
    logout() { store.clear(); setUser(null); }
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
