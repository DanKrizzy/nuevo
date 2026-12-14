import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Globe2, KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { authApi } from '../../services/index.js';
import { getApiError } from '../../services/api.js';
import { DashboardPageHeader, Panel, StatusPill } from '../../components/dashboard/DashboardBits.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { cn } from '../../lib/utils.js';

export default function AccountSettings() {
  usePageTitle('Account settings');
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const { locale, setLocale, locales } = useLanguage();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    company: user?.company || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);
  const [preferences, setPreferences] = useState({
    inApp: user?.notificationPreferences?.inApp ?? true,
    email: user?.notificationPreferences?.email ?? false,
    whatsapp: user?.notificationPreferences?.whatsapp ?? false,
    matching: user?.notificationPreferences?.matching ?? true,
    priceChanges: user?.notificationPreferences?.priceChanges ?? true,
    newListings: user?.notificationPreferences?.newListings ?? true,
    agentReplies: user?.notificationPreferences?.agentReplies ?? true,
  });
  const [marketingConsent, setMarketingConsent] = useState(Boolean(user?.marketingConsent));
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteWord, setDeleteWord] = useState('');
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileErrors({});
    const next = {};
    if (profile.firstName.trim().length < 2) next.firstName = 'Enter your first name.';
    if (profile.lastName.trim().length < 2) next.lastName = 'Enter your last name.';
    if (Object.keys(next).length) {
      setProfileErrors(next);
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile(profile);
      updateUser(updated);
      toast('Profile updated.', 'success');
    } catch (error) {
      const parsed = getApiError(error);
      setProfileErrors(parsed.errors || {});
      toast(parsed.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordErrors({});
    const next = {};
    if (!passwords.currentPassword) next.currentPassword = 'Enter your current password.';
    if (passwords.newPassword.length < 8) next.newPassword = 'Use at least 8 characters.';
    if (passwords.newPassword !== passwords.confirm) next.confirm = 'Passwords do not match.';
    if (Object.keys(next).length) {
      setPasswordErrors(next);
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      toast('Password updated.', 'success');
    } catch (error) {
      const parsed = getApiError(error);
      setPasswordErrors(parsed.errors || {});
      toast(parsed.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const savePreferences = async (event) => {
    event.preventDefault();
    setSavingPreferences(true);
    try {
      const updated = await authApi.updateProfile({
        notificationPreferences: preferences,
        marketingConsent,
      });
      updateUser(updated);
      toast('Notification preferences saved.', 'success');
    } catch (error) {
      toast(getApiError(error).message, 'error');
    } finally {
      setSavingPreferences(false);
    }
  };

  const deleteAccount = async () => {
    if (deleteWord.trim().toUpperCase() !== 'DELETE') return;
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      logout();
      toast('Your account has been deactivated and anonymised.', 'success');
      navigate('/');
    } catch (error) {
      toast(getApiError(error).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Account"
        title="Settings"
        description="Keep your contact details current so listing conversations reach you."
      />

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Panel title="Profile details" description="Visible to listing contacts when you send an inquiry.">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="settings-first">
                  First name
                </label>
                <input
                  id="settings-first"
                  value={profile.firstName}
                  onChange={(event) => setProfile((current) => ({ ...current, firstName: event.target.value }))}
                  className={cn('field', profileErrors.firstName && 'border-red-400')}
                />
                {profileErrors.firstName && (
                  <p className="mt-1 text-[0.68rem] text-red-600">{profileErrors.firstName}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="settings-last">
                  Last name
                </label>
                <input
                  id="settings-last"
                  value={profile.lastName}
                  onChange={(event) => setProfile((current) => ({ ...current, lastName: event.target.value }))}
                  className={cn('field', profileErrors.lastName && 'border-red-400')}
                />
                {profileErrors.lastName && (
                  <p className="mt-1 text-[0.68rem] text-red-600">{profileErrors.lastName}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Email</label>
                <input value={user?.email || ''} className="field bg-sand/50" disabled />
                <p className="mt-1 text-[0.62rem] text-charcoal/35">Email changes are not enabled in the demo.</p>
              </div>
              <div>
                <label className="label" htmlFor="settings-phone">
                  Phone / WhatsApp
                </label>
                <input
                  id="settings-phone"
                  value={profile.phone}
                  onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))}
                  className="field"
                  placeholder="+250 …"
                />
              </div>
            </div>

            {(user?.role === 'agent' || user?.role === 'owner') && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="settings-company">
                    Company
                  </label>
                  <input
                    id="settings-company"
                    value={profile.company}
                    onChange={(event) => setProfile((current) => ({ ...current, company: event.target.value }))}
                    className="field"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="settings-avatar">
                    Avatar URL
                  </label>
                  <input
                    id="settings-avatar"
                    value={profile.avatarUrl}
                    onChange={(event) => setProfile((current) => ({ ...current, avatarUrl: event.target.value }))}
                    className="field"
                    placeholder="https://…"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label" htmlFor="settings-bio">
                Short bio
              </label>
              <textarea
                id="settings-bio"
                value={profile.bio}
                onChange={(event) => setProfile((current) => ({ ...current, bio: event.target.value }))}
                className="field min-h-[100px]"
                placeholder="A sentence or two about you or your work."
              />
            </div>

            <button type="submit" disabled={savingProfile} className="btn-primary">
              <Save className="h-4 w-4" /> {savingProfile ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel title="Account status">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-800 text-sm font-bold text-cream">
                {(user?.firstName?.[0] || 'U').toUpperCase()}
                {(user?.lastName?.[0] || '').toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-forest-950">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="truncate text-xs text-charcoal/45">{user?.email}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusPill status={user?.role} />
              {user?.role === 'agent' && <StatusPill status={user?.agentStatus} />}
            </div>
            {user?.role === 'agent' && user?.agentStatus !== 'approved' && (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-[0.68rem] leading-5 text-amber-900">
                Your agent account is pending administrator approval. You can prepare your profile, but
                listing creation unlocks after approval.
              </p>
            )}
          </Panel>

          <Panel title="Change password">
            <form onSubmit={savePassword} className="space-y-3">
              <div>
                <label className="label" htmlFor="current-password">
                  Current password
                </label>
                <input
                  id="current-password"
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(event) =>
                    setPasswords((current) => ({ ...current, currentPassword: event.target.value }))
                  }
                  className={cn('field', passwordErrors.currentPassword && 'border-red-400')}
                  autoComplete="current-password"
                />
                {passwordErrors.currentPassword && (
                  <p className="mt-1 text-[0.68rem] text-red-600">{passwordErrors.currentPassword}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="new-password">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={passwords.newPassword}
                  onChange={(event) =>
                    setPasswords((current) => ({ ...current, newPassword: event.target.value }))
                  }
                  className={cn('field', passwordErrors.newPassword && 'border-red-400')}
                  autoComplete="new-password"
                />
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-[0.68rem] text-red-600">{passwordErrors.newPassword}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="confirm-password">
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={passwords.confirm}
                  onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))}
                  className={cn('field', passwordErrors.confirm && 'border-red-400')}
                  autoComplete="new-password"
                />
                {passwordErrors.confirm && (
                  <p className="mt-1 text-[0.68rem] text-red-600">{passwordErrors.confirm}</p>
                )}
              </div>
              <button type="submit" disabled={savingPassword} className="btn-outline w-full">
                <KeyRound className="h-4 w-4" /> {savingPassword ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </Panel>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Language and notifications" description="Choose what Urugo may send and where.">
          <form onSubmit={savePreferences} className="space-y-4">
            <div>
              <label className="label flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5" /> Interface language
              </label>
              <select value={locale} onChange={(event) => setLocale(event.target.value)} className="field mt-1.5">
                {locales.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[0.62rem] leading-5 text-charcoal/35">
                Interface text changes; property descriptions remain in the lister’s language.
              </p>
            </div>
            <div className="space-y-2 rounded-xl border border-forest-900/10 p-3">
              {[
                ['inApp', 'In-app notifications'],
                ['email', 'Email notifications'],
                ['whatsapp', 'WhatsApp updates'],
                ['matching', 'Saved-search matches'],
                ['priceChanges', 'Price changes on saved homes'],
                ['newListings', 'New listings in saved searches'],
                ['agentReplies', 'Agent replies to my inquiries'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-3 text-xs text-charcoal/65">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(preferences[key])}
                    onChange={(event) => setPreferences((current) => ({ ...current, [key]: event.target.checked }))}
                    className="h-4 w-4 accent-forest-800"
                  />
                </label>
              ))}
            </div>
            <label className="flex items-start gap-2 text-xs leading-5 text-charcoal/55">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(event) => setMarketingConsent(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-forest-800"
              />
              I agree to occasional Urugo product updates. This is separate from listing alerts.
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to="/privacy" className="text-[0.66rem] font-bold uppercase tracking-[0.1em] text-gold-dark">
                Read privacy notice
              </Link>
              <button type="submit" disabled={savingPreferences} className="btn-primary btn-sm">
                <Bell className="h-4 w-4" /> {savingPreferences ? 'Saving…' : 'Save preferences'}
              </button>
            </div>
          </form>
        </Panel>

        <Panel title="Privacy and account deletion" description="Deactivate and anonymise your profile.">
          <div className="space-y-3 text-xs leading-6 text-charcoal/55">
            <p className="flex gap-2 rounded-xl bg-sand/60 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              Deleting removes your name, contact details, bio and avatar. Listing and enquiry records may be
              retained where needed for legal, fraud-prevention or transaction-integrity reasons.
            </p>
            <button type="button" onClick={() => setDeleteOpen(true)} className="btn-outline btn-sm text-red-700">
              <Trash2 className="h-4 w-4" /> Delete my account
            </button>
          </div>
        </Panel>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your account?"
        description="This deactivates your account and anonymises your profile. It cannot be undone from the app."
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-6 text-charcoal/60">
            Type <strong data-no-translate>DELETE</strong> to confirm. Listings and enquiries may remain in a
            minimised form.
          </p>
          <input
            value={deleteWord}
            onChange={(event) => setDeleteWord(event.target.value)}
            className="field"
            placeholder="DELETE"
            data-no-translate
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={deleting || deleteWord.trim().toUpperCase() !== 'DELETE'}
              className="btn-primary bg-red-700"
            >
              {deleting ? 'Deleting…' : 'Delete account'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
