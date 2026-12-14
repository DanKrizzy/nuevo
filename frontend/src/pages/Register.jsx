import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getApiError } from '../services/api.js';
import { cn } from '../lib/utils.js';

const ROLES = [
  {
    value: 'buyer',
    label: 'Buyer / renter',
    body: 'Save homes, send inquiries and request viewings.',
  },
  {
    value: 'owner',
    label: 'Property owner',
    body: 'Publish listings and manage direct inquiries.',
  },
  {
    value: 'agent',
    label: 'Agent',
    body: 'List on behalf of clients after admin approval.',
  },
];

export default function Register() {
  usePageTitle('Create an account');
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = ROLES.some((role) => role.value === params.get('role'))
    ? params.get('role')
    : 'buyer';

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: initialRole,
    company: '',
    licenseNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    setMessage('');
    const next = {};
    if (form.firstName.trim().length < 2) next.firstName = 'Enter your first name.';
    if (form.lastName.trim().length < 2) next.lastName = 'Enter your last name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (form.role === 'agent' && form.company.trim().length < 2) {
      next.company = 'Add your agency or company name.';
    }
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...form };
      if (payload.role !== 'agent') {
        delete payload.company;
        delete payload.licenseNumber;
      }
      const user = await register(payload);
      toast(
        user.role === 'agent'
          ? 'Account created. Your agent profile is pending approval.'
          : `Welcome to Urugo, ${user.firstName}.`,
        'success'
      );
      navigate(
        user.role === 'admin'
          ? '/dashboard/admin'
          : ['owner', 'agent'].includes(user.role)
            ? '/dashboard/agent'
            : '/dashboard/buyer',
        { replace: true }
      );
    } catch (error) {
      const parsed = getApiError(error, 'Could not create your account.');
      setErrors(parsed.errors || {});
      setMessage(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <span className="eyebrow">Join Urugo</span>
      <h1 className="mt-3 text-3xl text-forest-950 sm:text-4xl">Create your account.</h1>
      <p className="mt-2 text-sm leading-7 text-charcoal/55">
        Choose the role that fits how you’ll use the marketplace. You can explore listings without an
        account too.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        {message && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {message}
          </p>
        )}

        <div>
          <p className="label">I am a…</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {ROLES.map((role) => (
              <button
                key={role.value}
                type="button"
                onClick={() => setForm((current) => ({ ...current, role: role.value }))}
                className={cn(
                  'rounded-xl border p-3 text-left transition',
                  form.role === role.value
                    ? 'border-forest-800 bg-forest-900 text-cream'
                    : 'border-forest-900/10 bg-white text-charcoal/60 hover:border-forest-900/30'
                )}
              >
                <span className="block text-xs font-bold uppercase tracking-[0.08em]">{role.label}</span>
                <span
                  className={cn(
                    'mt-1 block text-[0.62rem] leading-4',
                    form.role === role.value ? 'text-cream/50' : 'text-charcoal/40'
                  )}
                >
                  {role.body}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="register-first">
              First name
            </label>
            <input
              id="register-first"
              value={form.firstName}
              onChange={set('firstName')}
              className={cn('field', errors.firstName && 'border-red-400')}
              autoComplete="given-name"
            />
            {errors.firstName && <p className="mt-1 text-[0.68rem] text-red-600">{errors.firstName}</p>}
          </div>
          <div>
            <label className="label" htmlFor="register-last">
              Last name
            </label>
            <input
              id="register-last"
              value={form.lastName}
              onChange={set('lastName')}
              className={cn('field', errors.lastName && 'border-red-400')}
              autoComplete="family-name"
            />
            {errors.lastName && <p className="mt-1 text-[0.68rem] text-red-600">{errors.lastName}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="register-email">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            value={form.email}
            onChange={set('email')}
            className={cn('field', errors.email && 'border-red-400')}
            autoComplete="email"
            placeholder="you@example.com"
          />
          {errors.email && <p className="mt-1 text-[0.68rem] text-red-600">{errors.email}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="register-phone">
              Phone / WhatsApp
            </label>
            <input
              id="register-phone"
              value={form.phone}
              onChange={set('phone')}
              className={cn('field', errors.phone && 'border-red-400')}
              autoComplete="tel"
              placeholder="+250 …"
            />
            {errors.phone && <p className="mt-1 text-[0.68rem] text-red-600">{errors.phone}</p>}
          </div>
          <div>
            <label className="label" htmlFor="register-password">
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                className={cn('field pr-12', errors.password && 'border-red-400')}
                autoComplete="new-password"
                placeholder="8+ characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-charcoal/40 transition hover:text-forest-950"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-[0.68rem] text-red-600">{errors.password}</p>}
          </div>
        </div>

        {form.role === 'agent' && (
          <div className="grid gap-4 rounded-2xl border border-gold/30 bg-gold/5 p-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="register-company">
                Agency / company
              </label>
              <input
                id="register-company"
                value={form.company}
                onChange={set('company')}
                className={cn('field', errors.company && 'border-red-400')}
                placeholder="Company name"
              />
              {errors.company && <p className="mt-1 text-[0.68rem] text-red-600">{errors.company}</p>}
            </div>
            <div>
              <label className="label" htmlFor="register-license">
                Licence number (optional)
              </label>
              <input
                id="register-license"
                value={form.licenseNumber}
                onChange={set('licenseNumber')}
                className="field"
                placeholder="If applicable"
              />
            </div>
            <p className="text-[0.65rem] leading-5 text-charcoal/50 sm:col-span-2">
              Agent accounts are reviewed by an administrator. You can sign in immediately, but listing
              creation is enabled after approval.
            </p>
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary btn-silk w-full">
          {submitting ? (
            'Creating account…'
          ) : (
            <>
              <UserPlus className="h-4 w-4" /> Create account
            </>
          )}
        </button>
        <p className="text-center text-[0.62rem] leading-5 text-charcoal/35">
          By creating an account you agree to the demonstration terms. This is not a real brokerage
          service. Never reuse a sensitive password.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-charcoal/50">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-forest-900 underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
