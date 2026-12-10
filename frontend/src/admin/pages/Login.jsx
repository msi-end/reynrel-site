import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { apiError } from '../api';
import { Btn, ErrorBox, Field, inputCls } from '../ui';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/admin" replace />;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(f.username, f.password); nav('/admin', { replace: true }); } catch (err) { setError(apiError(err).message); }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <img src="/assets/brand/reyven-mark.png" alt="" className="mb-5 h-10 w-10" />
        <h1 className="text-xl font-semibold">Sign in to the admin panel</h1>
        <p className="mt-1 text-sm text-slate-500">Reyven Technologies website administration</p>
        <div className="mt-6 space-y-4">
          <ErrorBox>{error}</ErrorBox>
          <Field label="Username" htmlFor="u"><input id="u" className={inputCls} autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required /></Field>
          <Field label="Password" htmlFor="p"><input id="p" type="password" className={inputCls} autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></Field>
          <Btn type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Btn>
        </div>
      </form>
    </div>
  );
}
