import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Printer, X } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import VerificationBadge, { DemoBadge } from '../components/ui/VerificationBadge.jsx';
import { useCompare } from '../context/CompareContext.jsx';
import { useSeo } from '../hooks/useSeo.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { discoveryApi } from '../services/index.js';
import { formatNumber, formatPrice, getImage, humanize, siteUrl } from '../lib/utils.js';

const ROWS = [
  ['price', 'compare.price'],
  ['type', 'compare.type'],
  ['location', 'compare.location'],
  ['bedrooms', 'compare.bedrooms'],
  ['bathrooms', 'compare.bathrooms'],
  ['size', 'compare.size'],
  ['parking', 'compare.parking'],
  ['amenities', 'compare.amenities'],
  ['verification', 'compare.verification'],
];

const valueFor = (property, key) => {
  switch (key) {
    case 'price':
      return formatPrice(property.price, property.pricePeriod);
    case 'type':
      return `${property.category?.name || humanize(property.listingType)} · ${
        property.listingType === 'rent' ? 'For rent' : 'For sale'
      }`;
    case 'location':
      return [property.neighborhood, property.location?.name].filter(Boolean).join(', ') || 'Rwanda';
    case 'bedrooms':
      return property.bedrooms || '—';
    case 'bathrooms':
      return property.bathrooms || '—';
    case 'size':
      return property.sizeSqm
        ? `${formatNumber(property.sizeSqm)} m²`
        : property.landSizeSqm
          ? `${formatNumber(property.landSizeSqm)} m² land`
          : '—';
    case 'parking':
      return property.parkingSpaces || '—';
    case 'amenities':
      return property.amenities?.length
        ? property.amenities.slice(0, 6).map((item) => item.name).join(', ')
        : 'Not listed';
    case 'verification':
      return property.verificationStatus || 'pending';
    default:
      return '—';
  }
};

export default function Compare() {
  const { ids, remove, clear } = useCompare();
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useSeo({
    title: `${t('compare.title')} | Urugo`,
    description: t('compare.subtitle'),
    canonical: `${siteUrl()}/compare`,
    noindex: true,
  });

  useEffect(() => {
    let active = true;
    if (!ids.length) {
      setData(null);
      return undefined;
    }
    setLoading(true);
    setError('');
    discoveryApi
      .compare(ids)
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError('We could not load the comparison. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ids]);

  const properties = data?.properties || [];

  return (
    <Page className="page-shell">
      <div className="container-page">
        <Link to="/properties" className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-charcoal/45 hover:text-forest-950">
          <ArrowLeft className="h-3.5 w-3.5" /> Properties
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">{t('compare.title')}</span>
            <h1 className="mt-2 text-3xl text-forest-950 sm:text-4xl">{t('compare.title')}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-charcoal/55">{t('compare.subtitle')}</p>
          </div>
          {properties.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => window.print()} className="btn-outline btn-sm">
                <Printer className="h-4 w-4" /> {t('compare.print')}
              </button>
              <button type="button" onClick={clear} className="btn-ghost btn-sm text-red-700">
                <X className="h-4 w-4" /> {t('compare.clear')}
              </button>
            </div>
          )}
        </div>

        {!ids.length && (
          <EmptyState
            className="mt-10"
            title={t('compare.empty')}
            description={t('compare.emptyHint')}
            actionLabel={t('compare.addMore')}
            actionTo="/properties"
          />
        )}

        {loading && <div className="skeleton mt-8 h-96 rounded-3xl" />}
        {error && <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {!loading && properties.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-forest-900/10 bg-white/70">
            <table className="min-w-[760px] w-full border-collapse text-left text-xs">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-36 bg-cream px-4 py-4" />
                  {properties.map((property) => (
                    <th key={property.id} className="min-w-[210px] border-l border-forest-900/10 p-4 align-top">
                      <div className="relative">
                        <Link to={`/properties/${property.slug}`} className="block overflow-hidden rounded-xl">
                          <img
                            src={getImage(property)}
                            alt=""
                            className="aspect-[4/3] w-full object-cover"
                            loading="lazy"
                          />
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(property.id)}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-forest-950/70 text-cream backdrop-blur"
                          aria-label={`${t('common.remove')} ${property.title}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {property.isDemo && <DemoBadge />}
                          <VerificationBadge status={property.verificationStatus} />
                        </div>
                        <Link
                          to={`/properties/${property.slug}`}
                          className="mt-2 block font-display text-base leading-snug text-forest-950 hover:text-forest-700"
                          data-no-translate
                        >
                          {property.title}
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([key, labelKey]) => (
                  <tr key={key} className="border-t border-forest-900/10">
                    <th className="sticky left-0 z-10 bg-cream px-4 py-3 align-top text-[0.62rem] font-bold uppercase tracking-[0.1em] text-charcoal/45">
                      {t(labelKey)}
                    </th>
                    {properties.map((property) => (
                      <td
                        key={property.id}
                        className="border-l border-forest-900/10 px-4 py-3 align-top leading-6 text-charcoal/70"
                        data-no-translate={key === 'location' ? '' : undefined}
                      >
                        {key === 'verification' ? (
                          <VerificationBadge status={property.verificationStatus} />
                        ) : (
                          valueFor(property, key)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {properties.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.68rem] leading-5 text-charcoal/40">{data?.note}</p>
            <Link to="/properties" className="btn-outline btn-sm">
              {t('compare.addMore')}
            </Link>
          </div>
        )}
      </div>
    </Page>
  );
}
