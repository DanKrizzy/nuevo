import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Loader2, Save, SlidersHorizontal } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { adminApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
} from '../../../components/dashboard/DashboardBits.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { cn } from '../../../lib/utils.js';

const MULTILINE = new Set(['hero_subheadline', 'verification_note', 'demo_note']);
const PLACEHOLDERS = {
  site_name: 'Urugo',
  hero_eyebrow: 'Rwanda’s property marketplace',
  hero_headline: 'Find Your Place in Rwanda.',
  hero_subheadline: 'A short sentence under the hero headline.',
  contact_email: 'hello@your-domain.rw',
  contact_phone: '+250 …',
  whatsapp_number: '2507…',
  verification_note: 'How verification is described publicly.',
  demo_note: 'How demo listings are described publicly.',
};

const GROUP_FOR = (key) => {
  if (key.startsWith('hero_') || key === 'site_name') return 'Brand & hero';
  if (key.startsWith('contact_') || key === 'whatsapp_number') return 'Contact details';
  return 'Trust & disclaimers';
};

export default function AdminSettings() {
  usePageTitle('Site settings');
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useApiData(() => adminApi.settings(), []);
  const [draft, setDraft] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setDraft(
        data.map((setting) => ({
          key: setting.key,
          value: setting.value || '',
          label: setting.label || '',
          isPublic: Boolean(setting.isPublic),
        }))
      );
    }
  }, [data]);

  const groups = useMemo(() => {
    const map = { 'Brand & hero': [], 'Contact details': [], 'Trust & disclaimers': [] };
    draft.forEach((setting) => {
      const group = GROUP_FOR(setting.key);
      if (!map[group]) map[group] = [];
      map[group].push(setting);
    });
    return map;
  }, [draft]);

  const update = (key, field, value) => {
    setDraft((current) =>
      current.map((setting) => (setting.key === key ? { ...setting, [field]: value } : setting))
    );
  };

  const save = async () => {
    setErrorMessage('');
    const siteName = draft.find((setting) => setting.key === 'site_name');
    if (siteName && !siteName.value.trim()) {
      setErrorMessage('Site name cannot be empty.');
      return;
    }
    const email = draft.find((setting) => setting.key === 'contact_email');
    if (email?.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      setErrorMessage('Contact email looks invalid.');
      return;
    }
    const whatsapp = draft.find((setting) => setting.key === 'whatsapp_number');
    if (whatsapp?.value.trim() && /\D/.test(whatsapp.value)) {
      setErrorMessage('WhatsApp number should contain digits only, including the country code.');
      return;
    }

    setSaving(true);
    try {
      const saved = await adminApi.saveSettings(
        draft.map((setting) => ({
          key: setting.key,
          value: setting.value,
          label: setting.label,
          isPublic: setting.isPublic,
        }))
      );
      setData(saved);
      window.dispatchEvent(new Event('urugo:settings-updated'));
      toast('Site settings saved.', 'success');
    } catch (err) {
      setErrorMessage(getApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLoading rows={3} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Configuration"
        title="Site settings"
        description="Public copy, contact details and disclaimer text. Changes are read by the public site through the content API."
      >
        <button type="button" onClick={save} disabled={saving} className="btn-primary btn-sm">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </DashboardPageHeader>

      <div className="flex items-start gap-3 rounded-2xl border border-forest-900/10 bg-forest-50/60 px-4 py-3 text-xs leading-6 text-charcoal/60">
        <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
        <p>
          Settings marked <strong>Public</strong> are exposed to the website. Keep disclaimers accurate and avoid
          claiming government partnerships or verification guarantees that do not exist.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">
          {errorMessage}
        </div>
      )}

      {draft.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center">
          <SlidersHorizontal className="mx-auto h-6 w-6 text-charcoal/30" />
          <h2 className="mt-4 font-display text-2xl text-forest-950">No settings found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-charcoal/55">
            Run the database seed to create the default site settings, then reload this page.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([group, settings]) =>
            settings.length ? (
              <Panel key={group} title={group}>
                <div className="space-y-5">
                  {settings.map((setting) => (
                    <div key={setting.key}>
                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <label className="label mb-1" htmlFor={`setting-${setting.key}`}>
                            {setting.label || setting.key}
                          </label>
                          <p className="text-[0.6rem] font-mono text-charcoal/35">{setting.key}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => update(setting.key, 'isPublic', !setting.isPublic)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.08em] transition',
                            setting.isPublic
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-stone-200 bg-stone-50 text-stone-500'
                          )}
                          aria-pressed={setting.isPublic}
                        >
                          {setting.isPublic ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {setting.isPublic ? 'Public' : 'Hidden'}
                        </button>
                      </div>
                      {MULTILINE.has(setting.key) ? (
                        <textarea
                          id={`setting-${setting.key}`}
                          value={setting.value}
                          onChange={(event) => update(setting.key, 'value', event.target.value)}
                          className="field mt-1 min-h-[90px] text-sm"
                          placeholder={PLACEHOLDERS[setting.key]}
                        />
                      ) : (
                        <input
                          id={`setting-${setting.key}`}
                          value={setting.value}
                          onChange={(event) => update(setting.key, 'value', event.target.value)}
                          className="field mt-1"
                          placeholder={PLACEHOLDERS[setting.key]}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </Panel>
            ) : null
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-forest-900/10 bg-white/65 p-5">
            <p className="max-w-lg text-[0.68rem] leading-6 text-charcoal/45">
              Public settings are cached by the API. Reload public pages after saving to see updated copy.
            </p>
            <button type="button" onClick={save} disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? 'Saving…' : 'Save all settings'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
