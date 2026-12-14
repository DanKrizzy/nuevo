import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Search, Sparkles, Trash2 } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSeo } from '../hooks/useSeo.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useRecentlyViewed } from '../context/RecentlyViewedContext.jsx';
import { discoveryApi } from '../services/index.js';
import { getApiError } from '../services/api.js';
import { formatPrice, getImage, siteUrl } from '../lib/utils.js';

const EXAMPLES = ['discover.example1', 'discover.example2', 'discover.example3'];

export default function Discover() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { recent } = useRecentlyViewed();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useSeo({
    title: 'Smart property discovery | Urugo',
    description:
      'Describe the home you want in plain language. Urugo ranks real published listings and shows why each result appears.',
    canonical: `${siteUrl()}/discover`,
  });

  const { data: recommendations, loading: recommendationsLoading } = useApiData(
    () => discoveryApi.recommendations({ limit: 6 }),
    [user?.id]
  );

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    discoveryApi.history().then(setHistory).catch(() => setHistory([]));
  }, [user]);

  const runSearch = useCallback(async (text) => {
    const value = String(text || '').trim();
    if (!value) return;
    setQuery(value);
    setSearching(true);
    setError('');
    try {
      const data = await discoveryApi.smartSearch({ q: value, limit: 12 });
      setResult(data);
      if (user) discoveryApi.history().then(setHistory).catch(() => {});
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSearching(false);
    }
  }, [user]);

  const submit = (event) => {
    event.preventDefault();
    runSearch(query);
  };

  const clearHistory = async () => {
    try {
      await discoveryApi.clearHistory();
      setHistory([]);
    } catch {
      // History is non-critical.
    }
  };

  return (
    <Page className="page-shell">
      <div className="container-page">
        <LiquidReveal as="section" className="overflow-hidden rounded-4xl bg-forest-950 px-5 py-12 text-cream sm:px-10 lg:px-14 lg:py-16">
          <div className="max-w-3xl">
            <span className="eyebrow text-gold">{t('discover.eyebrow')}</span>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl lg:text-[3.6rem]">
              {t('discover.title')}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-cream/70 sm:text-base">{t('discover.subtitle')}</p>

            <form onSubmit={submit} className="mt-7 flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/35" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('discover.placeholder')}
                  className="field h-12 border-transparent pl-11 text-forest-950"
                  aria-label={t('discover.placeholder')}
                />
              </label>
              <button type="submit" disabled={searching} className="btn-gold h-12 shrink-0">
                <Sparkles className="h-4 w-4" />
                {searching ? t('common.searching') : t('discover.button')}
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-cream/40">
                {t('discover.examples')}
              </span>
              {EXAMPLES.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => runSearch(t(key))}
                  className="rounded-full border border-cream/20 px-3 py-1.5 text-left text-[0.68rem] text-cream/70 transition hover:border-gold/60 hover:text-cream"
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </div>
        </LiquidReveal>

        {error && (
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {result?.parsed && (
          <section className="mt-10" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="eyebrow">{t('discover.interpreted')}</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.parsed.interpreted?.length ? (
                    result.parsed.interpreted.map((item) => (
                      <span key={item} className="chip">
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-charcoal/55">General catalogue search</span>
                  )}
                </div>
              </div>
              <p className="max-w-md text-[0.68rem] leading-5 text-charcoal/40">{result.meta.note}</p>
            </div>

            <div className="mt-6 flex items-end justify-between gap-3">
              <h2 className="font-display text-2xl text-forest-950">{t('discover.results')}</h2>
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-charcoal/40">
                {result.meta.total} found
              </span>
            </div>

            {result.results.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.results.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-5"
                title="No matches yet"
                description={t('discover.noResults')}
                actionLabel="Browse all properties"
                actionTo="/properties"
              />
            )}
            <p className="mt-4 rounded-2xl bg-sand/60 px-4 py-3 text-[0.68rem] leading-5 text-charcoal/50">
              {t('discover.disclaimer')}
            </p>
          </section>
        )}

        {history.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl text-forest-950">
                <Clock3 className="h-4 w-4 text-gold-dark" /> {t('discover.history')}
              </h2>
              <button type="button" onClick={clearHistory} className="inline-flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.1em] text-charcoal/45 hover:text-red-700">
                <Trash2 className="h-3.5 w-3.5" /> {t('discover.clearHistory')}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => runSearch(item.query)}
                  className="rounded-full border border-forest-900/10 bg-white/65 px-3 py-1.5 text-left text-xs text-charcoal/65 transition hover:border-gold/50 hover:text-forest-950"
                >
                  {item.query}
                  <span className="ml-2 text-[0.62rem] text-charcoal/35">{item.resultCount}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="eyebrow">{user ? t('discover.recommended') : t('discover.recommendedGuest')}</span>
              <h2 className="mt-2 font-display text-2xl text-forest-950">
                {user ? t('discover.recommended') : t('discover.recommendedGuest')}
              </h2>
            </div>
            <Link to="/properties" className="hidden items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-gold-dark sm:inline-flex">
              All properties <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendationsLoading
              ? Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)
              : (recommendations || []).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
          </div>
          {!recommendationsLoading && !recommendations?.length && (
            <EmptyState
              className="mt-5"
              title="Recommendations will appear here"
              description="Save a few homes and Urugo will use their type, area and price range to suggest similar published listings."
              actionLabel="Browse properties"
              actionTo="/properties"
            />
          )}
        </section>

        {recent.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl text-forest-950">{t('discover.recent')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recent.map((item) => {
                const property = item.property;
                return (
                  <Link
                    key={`${property.id}-${item.viewedAt}`}
                    to={`/properties/${property.slug}`}
                    className="group flex gap-3 rounded-2xl border border-forest-900/10 bg-white/65 p-2.5 transition hover:border-gold/40"
                  >
                    <img
                      src={getImage(property)}
                      alt=""
                      className="h-16 w-20 shrink-0 rounded-xl object-cover"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-forest-950" data-no-translate>
                        {property.title}
                      </p>
                      <p className="mt-1 truncate text-[0.66rem] text-charcoal/45" data-no-translate>
                        {property.location?.name || property.neighborhood}
                      </p>
                      <p className="mt-1 text-[0.68rem] font-bold text-gold-dark">{formatPrice(property.price)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </Page>
  );
}
