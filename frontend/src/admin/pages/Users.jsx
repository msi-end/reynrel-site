import React, { useEffect, useState } from 'react';
import { ROLES } from '@shared/cms-schema.js';
import { api, apiError, fmtDate } from '../api';
import { useAuth } from '../auth';
import { Btn, Card, ErrorBox, Field, Loading, Modal, PageHeader, Pill, Table, Td, inputCls, useToast } from '../ui';

const ROLE_HELP = {
  admin: 'Everything, including settings, users, leads deletion, activity log and backups.',
  editor: 'Products, services, articles, categories, media, page SEO and redirects. No access to leads.',
  sales: 'Leads, partner inquiries and customers: update status, assign, add notes, export, record licences and renewals. No content editing.'
};

export default function Users() {
  const { user: me } = useAuth();
  const { toast, confirm } = useToast();
  const [users, setUsers] = useState(null);
  const [edit, setEdit] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const load = () => api.get('/admin/users').then((r) => setUsers(r.data)).catch((e) => setError(apiError(e).message));
  useEffect(() => { load(); }, []);
  const save = async () => {
    setErrors({}); setError('');
    try {
      if (edit.id) await api.put(`/admin/users/${edit.id}`, edit); else await api.post('/admin/users', edit);
      toast(edit.id ? 'User updated' : 'User created. They must change the password at first sign-in.');
      setEdit(null); load();
    } catch (e) { const x = apiError(e); setErrors(x.fields); setError(x.message); }
  };
  const remove = async (u) => {
    if (!(await confirm(`Delete the account ${u.username}? Their leads become unassigned.`))) return;
    try { await api.delete(`/admin/users/${u.id}`); toast('User deleted'); load(); } catch (e) { toast(apiError(e).message, 'error'); }
  };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <>
      <PageHeader title="Users & roles" text="Give each person their own account with the smallest role they need."
        actions={<Btn variant="primary" icon="Plus" onClick={() => { setErrors({}); setError(''); setEdit({ username: '', name: '', email: '', role: 'editor', active: true, password: '' }); }}>New user</Btn>} />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {Object.entries(ROLES).map(([k, r]) => <div key={k} className="rounded-xl border border-slate-200 bg-white p-4"><p className="font-medium">{r.label}</p><p className="mt-1 text-sm text-slate-500">{ROLE_HELP[k]}</p></div>)}
      </div>
      <Card>
        {!users ? <Loading /> : (
          <Table head={['User', 'Role', 'Status', 'Last sign-in', '']}>
            {users.map((u) => (
              <tr key={u.id}>
                <Td><span className="font-medium">{u.name || u.username}</span><span className="block text-xs text-slate-500">{u.username}{u.email ? ` · ${u.email}` : ''}</span></Td>
                <Td>{ROLES[u.role]?.label || u.role}</Td>
                <Td>{u.active ? <Pill tone="green">Active</Pill> : <Pill>Disabled</Pill>}{u.mustChangePassword && <> <Pill tone="amber">Temporary password</Pill></>}</Td>
                <Td className="text-slate-500">{u.lastLoginAt ? fmtDate(u.lastLoginAt) : 'Never'}</Td>
                <Td className="whitespace-nowrap text-right">
                  <Btn size="sm" variant="ghost" icon="Pencil" onClick={() => { setErrors({}); setError(''); setEdit({ ...u, password: '' }); }}>Edit</Btn>
                  {u.id !== me.id && <Btn size="sm" variant="danger-ghost" onClick={() => remove(u)}>Delete</Btn>}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? `Edit ${edit.username}` : 'New user'}
        footer={<><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" onClick={save}>Save</Btn></>}>
        {edit && (
          <div className="space-y-4">
            <ErrorBox>{error}</ErrorBox>
            <Field label="Username" htmlFor="uu" error={errors.username} help={edit.id ? 'Usernames cannot be changed.' : 'Letters, numbers, dots, dashes.'}><input id="uu" className={inputCls} value={edit.username} onChange={set('username')} disabled={!!edit.id} /></Field>
            <Field label="Name" htmlFor="un"><input id="un" className={inputCls} value={edit.name} onChange={set('name')} /></Field>
            <Field label="Email" htmlFor="ue" error={errors.email}><input id="ue" type="email" className={inputCls} value={edit.email} onChange={set('email')} /></Field>
            <Field label="Role" htmlFor="ur" error={errors.role}>
              <select id="ur" className={inputCls} value={edit.role} onChange={set('role')}>{Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}</select>
            </Field>
            <Field label={edit.id ? 'Set a new temporary password (optional)' : 'Temporary password'} htmlFor="up" error={errors.password} help="At least 10 characters. The user must change it at first sign-in.">
              <input id="up" type="password" autoComplete="new-password" className={inputCls} value={edit.password} onChange={set('password')} />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active} onChange={set('active')} className="rounded border-slate-300" /> Account active</label>
            {edit.id && <p className="text-xs text-slate-500">Changing the role, status or password signs the user out of all devices.</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
