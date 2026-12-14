import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Crown, ShieldCheck, Sparkles } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSeo } from '../hooks/useSeo.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { premiumApi } from '../services/index.js';
import { getApiError } from '../services/api.js';
import { formatPrice, siteUrl } from '../lib/utils.js';

export default function Premium() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data, loading, error } = useApiData(() => premiumApi.plans(), []);
  const [joining, setJoining] = useState(null);
  const [joined, setJoined] = useState([]);

  useSeo({
    title: `${t('premium.title')} | Urugo`,
    description: t('premium.subtitle'),
    canonical: `${siteUrl()}/premium`,
  });

  const join = async (plan) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!['agent', 'owner', 'admin'].includes(user.role)) {
      toast('Premium seller tools are for seller accounts.', 'info');
      return;
    }
    setJoining(plan.id);
    try {
      const response = await premiumApi.join(plan.id);
      setJoined((current) => [...new Set([...current, plan.id])]);
      toast(response?.message || 'Interest recorded. No payment was taken.', 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setJoining(null);
    }
  };

  return (
    <Page className="page-shell">
      <div className="container-page">
        <div className="max-w-3xl">
          <span className="eyebrow">{t('premium.eyebrow')}</span>
          <h1 className="mt-3 text-3xl leading-[1.08] text-forest-950 sm:text-4xl lg:text-5xl">{t('premium.title')}</h1>
          <p className="mt-4 text-sm leading-7 text-charcoal/55 sm:text-base">{t('premium.subtitle')}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('premium.noCharge')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-charcoal/55">
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" /> Payments not enabled
          </span>
        </div>

        {error && <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="skeleton h-80 rounded-3xl" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {(data?.plans || []).map((plan, index) => (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-3xl border p-6 ${
                  index === 1 ? 'border-gold/60 bg-forest-950 text-cream shadow-card' : 'border-forest-900/10 bg-white/70'
                }`}
              >
                {index === 1 && (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-forest-950">
                    <Crown className="h-3 w-3" /> Popular
                  </span>
                )}
                <h2 className={`font-display text-2xl ${index === 1 ? 'text-cream' : 'text-forest-950'}`}>{plan.name}</h2>
                <p className={`mt-1 text-xs uppercase tracking-[0.1em] ${index === 1 ? 'text-cream/45' : 'text-charcoal/40'}`}>
                  {plan.audience}
                </p>
                <p className={`mt-4 font-display text-3xl ${index === 1 ? 'text-cream' : 'text-forest-950'}`}>
                  {plan.priceRwf ? formatPrice(plan.priceRwf, plan.interval) : 'Free'}
                </p>
                <ul className={`mt-5 space-y-2 text-xs leading-6 ${index === 1 ? 'text-cream/70' : 'text-charcoal/60'}`}>
                  {(plan.features || []).map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${index === 1 ? 'text-gold' : 'text-emerald-600'}`} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => join(plan)}
                  disabled={joining === plan.id || joined.includes(plan.id)}
                  className={`mt-auto w-full ${index === 1 ? 'btn-gold' : 'btn-primary'} pt-2.5`}
                >
                  {joined.includes(plan.id) ? t('premium.joined') : joining === plan.id ? 'Saving…' : t('premium.join')}
                </button>
              </article>
            ))}
          </div>
        )}

        <p className="mt-6 max-w-3xl text-[0.68rem] leading-5 text-charcoal/40">
          {data?.note || 'Payments are not enabled. Joining records interest only; no charge is made.'} Prices are indicative until billing is configured.
          {!user && (
            <>
              {' '}
              <Link to="/register?role=agent" className="font-semibold text-forest-800">
                Create a seller account
              </Link>{' '}
              to join.
            </>
          )}
        </p>
      </div>
    </Page>
  );
}
