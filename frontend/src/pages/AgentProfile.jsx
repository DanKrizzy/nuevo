import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Building2, Flag, Heart, MessageSquare, Star } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import ReportModal from '../components/ui/ReportModal.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSeo } from '../hooks/useSeo.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { agentsApi } from '../services/index.js';
import { getApiError } from '../services/api.js';
import { formatDate, formatNumber, fullName, initials, siteUrl } from '../lib/utils.js';

const Stars = ({ rating = 0, className = 'h-3.5 w-3.5' }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((value) => (
      <Star
        key={value}
        className={`${className} ${value <= Math.round(rating) ? 'fill-gold text-gold' : 'text-charcoal/20'}`}
      />
    ))}
  </span>
);

export default function AgentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { data, loading, error, reload } = useApiData(() => agentsApi.get(id), [id]);
  const [favorite, setFavorite] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');

  const agent = data?.agent;
  const isFavorite = favorite ?? data?.isFavorite;

  useSeo({
    title: agent ? `${fullName(agent)} | Urugo agent profile` : 'Agent profile | Urugo',
    description: agent
      ? `View ${fullName(agent)}${agent.company ? ` at ${agent.company}` : ''}, published listings and approved reviews on Urugo.`
      : 'View agent profiles and published listings on Urugo.',
    canonical: agent ? `${siteUrl()}/agents/${agent.id}` : undefined,
  });

  const handleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const result = await agentsApi.toggleFavorite(agent.id);
      setFavorite(result.favorited);
      toast(result.favorited ? t('agents.favorited') : 'Removed from favourite agents.', 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (form.body.trim().length < 10) {
      setFormError('Write at least 10 characters about your experience.');
      return;
    }
    setSending(true);
    setFormError('');
    try {
      const response = await agentsApi.review(agent.id, form);
      toast(response?.message || 'Review submitted for moderation.', 'success');
      setForm({ rating: 5, title: '', body: '' });
      reload();
    } catch (err) {
      setFormError(getApiError(err).message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <Page className="page-shell">
        <div className="container-page space-y-6">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-56 rounded-3xl" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <PropertyCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </Page>
    );
  }

  if (error || !agent) {
    return (
      <Page className="page-shell">
        <div className="container-page">
          <ErrorState title="Agent profile unavailable" message={error || 'This agent profile is not public.'} onRetry={reload} />
          <div className="mt-6 text-center">
            <Link to="/agents" className="btn-outline">
              <ArrowLeft className="h-4 w-4" /> Back to agents
            </Link>
          </div>
        </div>
      </Page>
    );
  }

  return (
    <Page className="page-shell">
      <div className="container-page">
        <Link to="/agents" className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-charcoal/45 hover:text-forest-950">
          <ArrowLeft className="h-3.5 w-3.5" /> Agents
        </Link>

        <section className="mt-4 overflow-hidden rounded-4xl border border-forest-900/10 bg-white/70">
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-start">
            <div className="flex flex-col gap-4 sm:flex-row">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-xl font-bold text-cream">
                {agent.avatarUrl ? <img src={agent.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(agent.firstName, agent.lastName)}
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-3xl text-forest-950 sm:text-4xl" data-no-translate>
                  {fullName(agent)}
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-charcoal/50">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" />{' '}
                    <span data-no-translate={agent.company ? '' : undefined}>
                      {agent.company || 'Independent agent'}
                    </span>
                  </span>
                  {agent.licenseNumber && (
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /> Licence {agent.licenseNumber}
                    </span>
                  )}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-charcoal/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Stars rating={agent.reviewStats.averageRating || 0} />
                    <strong>{agent.reviewStats.averageRating ?? '—'}</strong> · {agent.reviewStats.reviewCount} {t('agents.reviews')}
                  </span>
                  <span>{agent.publishedListings} {t('agents.listings').toLowerCase()}</span>
                </div>
                {agent.bio && (
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-charcoal/60" data-no-translate>
                    {agent.bio}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button type="button" onClick={handleFavorite} className="btn-outline btn-sm">
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                {isFavorite ? t('agents.favorited') : t('agents.favorite')}
              </button>
              <button type="button" onClick={() => setReportOpen(true)} className="btn-ghost btn-sm">
                <Flag className="h-4 w-4" /> {t('agents.report')}
              </button>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-forest-950">{t('agents.listings')}</h2>
          {data.properties?.length ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-5"
              title="No published listings yet"
              description="This agent does not have any public listings at the moment."
              actionLabel="Browse properties"
              actionTo="/properties"
            />
          )}
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_0.7fr]">
          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-2xl text-forest-950">{t('agents.reviews')}</h2>
              <span className="text-[0.68rem] text-charcoal/40">{formatNumber(agent.reviewStats.verifiedInteractions)} with a platform interaction</span>
            </div>
            <div className="mt-4 space-y-3">
              {data.reviews?.length ? (
                data.reviews.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-forest-900/10 bg-white/65 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-800 text-[0.62rem] font-bold text-cream">
                          {initials(review.author?.firstName, review.author?.lastName)}
                        </span>
                        <div>
                          <p
                            className="text-xs font-semibold text-forest-950"
                            data-no-translate={fullName(review.author) ? '' : undefined}
                          >
                            {fullName(review.author) || 'Urugo account'}
                          </p>
                          <p className="text-[0.62rem] text-charcoal/35">{formatDate(review.createdAt)}</p>
                        </div>
                      </div>
                      <Stars rating={review.rating} />
                    </div>
                    {review.title && (
                      <h3 className="mt-3 text-sm font-semibold text-forest-950" data-no-translate>
                        {review.title}
                      </h3>
                    )}
                    <p className="mt-1.5 text-xs leading-6 text-charcoal/60" data-no-translate>
                      {review.body}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {review.verifiedInteraction && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[0.58rem] font-bold uppercase tracking-[0.08em] text-emerald-700">
                          <MessageSquare className="h-3 w-3" /> Contacted via Urugo
                        </span>
                      )}
                      {review.property && (
                        <Link
                          to={`/properties/${review.property.slug}`}
                          className="text-[0.62rem] font-semibold text-gold-dark"
                          data-no-translate
                        >
                          {review.property.title}
                        </Link>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <p className="rounded-2xl border border-forest-900/10 bg-white/50 px-4 py-6 text-center text-sm text-charcoal/45">
                  {t('agents.noReviews')}
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl text-forest-950">{t('agents.writeReview')}</h2>
            <p className="mt-1 text-[0.68rem] leading-5 text-charcoal/40">{t('agents.reviewNote')}</p>
            <form onSubmit={submitReview} className="mt-4 space-y-3 rounded-2xl border border-forest-900/10 bg-white/65 p-4">
              <label className="block text-xs font-semibold text-charcoal/65">
                Rating
                <select value={form.rating} onChange={(event) => setForm((current) => ({ ...current, rating: Number(event.target.value) }))} className="field mt-1.5">
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value} star{value === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-semibold text-charcoal/65">
                Title (optional)
                <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} className="field mt-1.5" maxLength={160} />
              </label>
              <label className="block text-xs font-semibold text-charcoal/65">
                Your experience
                <textarea
                  value={form.body}
                  onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                  className="field mt-1.5 min-h-[110px]"
                  maxLength={4000}
                  required
                />
              </label>
              {formError && <p className="text-xs text-red-600">{formError}</p>}
              <button type="submit" disabled={sending} className="btn-primary w-full">
                {sending ? 'Submitting…' : t('agents.writeReview')}
              </button>
              {!user && <p className="text-center text-[0.62rem] text-charcoal/40">Sign in to submit a moderated review.</p>}
            </form>
          </section>
        </div>

        <p className="mt-6 max-w-3xl text-[0.68rem] leading-5 text-charcoal/40">{data.note}</p>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="user"
        targetId={agent.id}
        title={`${t('agents.report')} — ${fullName(agent)}`}
      />
    </Page>
  );
}
