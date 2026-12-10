import { useEffect, useState } from 'react';
import { publicApi } from '../lib/apiClient';
import { CONTACT_DEFAULTS } from './brand';

// Contact details from Admin → Settings, fetched once per page load and shared.
let cache = null;
let pending = null;
const listeners = new Set();

function load() {
  if (cache || pending) return;
  pending = publicApi.get('/settings')
    .then((res) => {
      const s = res.data || {};
      cache = {
        ...CONTACT_DEFAULTS,
        ...Object.fromEntries(['address', 'email', 'phone'].filter((k) => s[k]).map((k) => [k, s[k]])),
        socialLinks: { ...CONTACT_DEFAULTS.socialLinks, ...(s.socialLinks || {}) }
      };
      listeners.forEach((fn) => fn(cache));
    })
    .catch(() => {});
}

export default function useSiteSettings() {
  const [settings, setSettings] = useState(cache || CONTACT_DEFAULTS);
  useEffect(() => {
    listeners.add(setSettings);
    load();
    return () => listeners.delete(setSettings);
  }, []);
  return settings;
}
