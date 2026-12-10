import { adminApi } from '../lib/apiClient';

export const api = adminApi;

/** Turns an API error into { message, fields } for forms. */
export function apiError(e) {
  const d = e?.response?.data || {};
  if (e?.response?.status === 403) return { message: 'Your role does not allow this action.', fields: {} };
  if (d.errors) return { message: d.error || 'Please fix the highlighted fields.', fields: d.errors };
  return { message: d.error || e?.message || 'Something went wrong.', fields: {} };
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
export const fmtDay = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
