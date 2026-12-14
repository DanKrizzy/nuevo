import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { getApiError } from '../services/api.js';
import { cn } from '../lib/utils.js';

const DEMOS = [
  { label: 'Buyer', email: 'buyer@urugo.rw' },
  { label: 'Owner', email: 'owner@urugo.rw' },
  { label: 'Agent', email: 'agent@urugo.rw' },
  { label: 'Admin', email: 'admin@urugo.rw' },
];

const destinationFor = (user) =>
  user?.role === 'admin'
    ? '/dashboard/admin'
    : ['owner', 'agent'].includes(user?.role)
      ? '/dashboard/agent'
      : '/dashboard/buyer';

export default function Login() {
  usePageTitle('Sign in');
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    setMessage('');
    const next = {};
    if (!form.email.trim()) next.email = 'Enter your email address.';
    if (!form.password) next.password = 'Enter your password.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(form);
      toast(`Welcome back, ${user.firstName}.`, 'success');
      const from = location.state?.from;
      navigate(from && from !== '/login' ? from : destinationFor(user), { replace: true });
    } catch (error) {
      const parsed = getApiError(error, 'Could not sign in. Check your details and try again.');
      setErrors(parsed.errors || {});
      setMessage(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setForm({ email, password: 'Password123!' });
    setMessage('');
    setErrors({});
  };

  return (
    <div>
      <span className="eyebrow">Welcome back</span>
      <h1 className="mt-3 text-3xl text-forest-950 sm:text-4xl">Sign in to Urugo.</h1>
      <p className="mt-2 text-sm leading-7 text-charcoal/55">
        Pick up your shortlist, inquiries and listing workspace where you left off.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-4">
        {message && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {message}
          </p>
        )}
        <div>
          <label className="label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            className={cn('field', errors.email && 'border-red-400')}
            placeholder="you@example.com"
          />
          {errors.email && <p className="mt-1 text-[0.68rem] text-red-600">{errors.email}</p>}
        </div>

        <div>
          <label className="label" htmlFor="login-password">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              className={cn('field pr-12', errors.password && 'border-red-400')}
              placeholder="Your password"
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

        <button type="submit" disabled={submitting} className="btn-primary btn-silk w-full">
          {submitting ? (
            'Signing in…'
          ) : (
            <>
              <LogIn className="h-4 w-4" /> Sign in
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-charcoal/50">
        New to Urugo?{' '}
        <Link to="/register" className="font-semibold text-forest-900 underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>

      <div className="mt-8 rounded-2xl border border-forest-900/10 bg-white/60 p-4">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-charcoal/45">
          Demo accounts · password Password123!
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {DEMOS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              onClick={() => fillDemo(demo.email)}
              className="flex items-center justify-between rounded-xl border border-forest-900/10 bg-cream px-3 py-2 text-left text-xs transition hover:border-forest-800/30 hover:bg-white"
            >
              <span className="font-semibold text-forest-950">{demo.label}</span>
              <ArrowRight className="h-3 w-3 text-gold-dark" />
            </button>
          ))}
        </div>
        <p className="mt-3 text-[0.62rem] leading-5 text-charcoal/35">
          Demo credentials from the README. Seeded accounts are for exploring the workflow only.
        </p>
      </div>
    </div>
  );
}
