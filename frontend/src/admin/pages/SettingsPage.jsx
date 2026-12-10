import React, { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { SETTINGS_SCHEMAS } from '@shared/cms-schema.js';
import { api, apiError } from '../api';
import { Fields } from '../FormBuilder';
import { Btn, ErrorBox, Loading, PageHeader, cx, useToast } from '../ui';

// Related settings shown together as tabs.
const GROUPS = [['company', 'contact', 'social', 'consent'], ['header'], ['footer'], ['branding'], ['popup'], ['seo'], ['trust'], ['partner']];
const HELP = {
  header: 'Menu items in the main navigation. “Products menu” and “Services menu” items show dropdowns built from your published products and active services.',
  footer: 'Products and services columns are built automatically from published products and active services.',
  branding: 'Colours apply across the website. Product pages can override them under Products → Destination.',
  popup: 'The callback popup appears after active browsing, at most once per visitor in the chosen period, and never while someone is filling in a form. It does not use countdowns or fake urgency.',
  seo: 'Search engines read these settings. Only list areas you genuinely serve — do not create pages for towns you do not work in.',
  trust: 'Only add testimonials, customer names and case studies you have permission to publish. Empty sections are hidden on the website.',
  partner: 'The partner program page collects inquiries as leads (type: partner). Do not promise earnings.',
  consent: 'Shown next to the consent checkbox on every form. Change the version when you change the text.'
};

export default function SettingsPage() {
  const { section } = useParams();
  const { toast } = useToast();
  const [all, setAll] = useState(null);
  const [value, setValue] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const schema = SETTINGS_SCHEMAS[section];
  const group = GROUPS.find((g) => g.includes(section)) || [section];

  useEffect(() => { api.get('/admin/settings').then((r) => setAll(r.data)).catch((e) => setError(apiError(e).message)); }, []);
  useEffect(() => { if (all) setValue(structuredClone(all[section] || {})); setErrors({}); setError(''); }, [all, section]);

  if (!schema) return <ErrorBox>Unknown settings section.</ErrorBox>;
  if (error && !all) return <ErrorBox>{error}</ErrorBox>;
  if (!value) return <Loading />;
  const dirty = JSON.stringify(value) !== JSON.stringify(all[section] || {});
  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setError('');
    try { const r = await api.put(`/admin/settings/${section}`, value); setAll(r.data); toast('Settings saved. The website updates immediately.'); } catch (err) { const x = apiError(err); setErrors(x.fields); setError(x.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={save} noValidate>
      <PageHeader title={group.length > 1 ? 'General settings' : schema.label} text={HELP[section]}
        actions={<Btn type="submit" variant="primary" disabled={busy || !dirty}>{busy ? 'Saving…' : dirty ? 'Save' : 'Saved'}</Btn>} />
      {group.length > 1 && (
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
          {group.map((s) => (
            <NavLink key={s} to={`/admin/settings/${s}`} className={({ isActive }) => cx('-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium', isActive ? 'border-rv-blue text-rv-blue' : 'border-transparent text-slate-500 hover:text-slate-800')}>
              {SETTINGS_SCHEMAS[s].label}
            </NavLink>
          ))}
        </div>
      )}
      {group.length > 1 && HELP[section] && <p className="mb-4 text-sm text-slate-500">{HELP[section]}</p>}
      {error && <div className="mb-4"><ErrorBox>{error}</ErrorBox></div>}
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <Fields fields={schema.fields} value={value} onChange={setValue} errors={errors} />
      </div>
    </form>
  );
}
