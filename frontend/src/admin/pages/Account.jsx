import React, { useState } from 'react';
import { useAuth } from '../auth';
import { apiError } from '../api';
import { Btn, Card, ErrorBox, Field, PageHeader, inputCls, useToast } from '../ui';

export default function Account() {
  const { user, changePassword } = useAuth();
  const { toast } = useToast();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (f.next.length < 10) return setError('Use at least 10 characters.');
    if (f.next !== f.confirm) return setError('The new passwords do not match.');
    try { await changePassword(f.current, f.next); setF({ current: '', next: '', confirm: '' }); toast('Password changed. Other sessions have been signed out.'); } catch (err) { setError(apiError(err).message); }
  };
  return (
    <>
      <PageHeader title="Your account" text={`${user.name} · ${user.roleLabel}`} />
      <Card title="Change password" className="max-w-lg">
        <form onSubmit={submit} className="space-y-4 p-5">
          <ErrorBox>{error}</ErrorBox>
          <Field label="Current password" htmlFor="cp"><input id="cp" type="password" autoComplete="current-password" className={inputCls} value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} required /></Field>
          <Field label="New password" htmlFor="np" help="At least 10 characters. A short sentence is easy to remember and hard to guess."><input id="np" type="password" autoComplete="new-password" className={inputCls} value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} required /></Field>
          <Field label="Repeat new password" htmlFor="np2"><input id="np2" type="password" autoComplete="new-password" className={inputCls} value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} required /></Field>
          <Btn type="submit" variant="primary">Change password</Btn>
        </form>
      </Card>
    </>
  );
}
