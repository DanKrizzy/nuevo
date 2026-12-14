import { useEffect, useState } from 'react';
import { contentApi } from '../services/index.js';

export const FALLBACK_SETTINGS = {
  site_name: 'Urugo',
  hero_eyebrow: 'Rwanda\u2019s property marketplace',
  hero_headline: 'Find a place that fits the life you are building.',
  hero_subheadline:
    'Document-reviewed listings, clear location context and direct conversations for buyers in Kigali and Rwandans investing from abroad.',
  contact_email: '',
  contact_phone: '',
  whatsapp_number: '',
  verification_note: 'Verification is a document-workflow status, not a government guarantee.',
  demo_note: 'Demo listings use illustrative stock photography and are not real properties for sale.',
};

let cache = null;
let pending = null;

const load = (force = false) => {
  if (force) cache = null;
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = contentApi
      .settings()
      .then((settings) => {
        cache = { ...FALLBACK_SETTINGS, ...(settings || {}) };
        return cache;
      })
      .catch(() => {
        cache = FALLBACK_SETTINGS;
        return cache;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
};

export const useSiteSettings = () => {
  const [settings, setSettings] = useState(cache || FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    let active = true;
    const refresh = (event) => {
      const force = Boolean(event?.type === 'urugo:settings-updated');
      setLoading(true);
      load(force).then((data) => {
        if (active) {
          setSettings(data);
          setLoading(false);
        }
      });
    };
    refresh();
    window.addEventListener('urugo:settings-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('urugo:settings-updated', refresh);
    };
  }, []);

  return { settings, loading };
};
