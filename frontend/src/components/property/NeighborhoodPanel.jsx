import { useEffect, useState } from 'react';
import { ExternalLink, MapPinned, School, ShoppingBag, Stethoscope, Utensils, Bus, Trees, Landmark, Shield, Banknote } from 'lucide-react';
import { toolsApi } from '../../services/index.js';
import { formatNumber } from '../../lib/utils.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

const ICONS = {
  education: School,
  health: Stethoscope,
  shopping: ShoppingBag,
  finance: Banknote,
  food: Utensils,
  safety: Shield,
  transport: Bus,
  leisure: Trees,
  worship: Landmark,
};

export default function NeighborhoodPanel({ property }) {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!property?.slug) return undefined;
    setLoading(true);
    toolsApi
      .propertyNeighborhood(property.slug)
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setData({ available: false, amenities: { available: false } });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [property?.slug]);

  if (loading) {
    return <div className="skeleton h-48 rounded-3xl" />;
  }

  const amenities = data?.amenities;
  const groups = amenities?.groups ? Object.entries(amenities.groups).filter(([, group]) => group.count > 0) : [];
  const stats = data?.stats;

  return (
    <div className="rounded-3xl border border-forest-900/10 bg-white/65 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <MapPinned className="h-5 w-5 text-gold-dark" />
        <h3 className="font-display text-xl text-forest-950">{t('property.neighborhood')}</h3>
      </div>

      {stats && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-sand/55 p-3">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-charcoal/45">Published listings</p>
            <p className="mt-1 text-sm font-semibold text-forest-950">{formatNumber(stats.publishedListings)}</p>
          </div>
          <div className="rounded-xl bg-sand/55 p-3">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-charcoal/45">Avg. sale price</p>
            <p className="mt-1 text-sm font-semibold text-forest-950">
              {stats.sale?.averagePrice ? `RWF ${formatNumber(stats.sale.averagePrice)}` : 'Not enough data'}
            </p>
          </div>
          <div className="rounded-xl bg-sand/55 p-3">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-charcoal/45">Avg. monthly rent</p>
            <p className="mt-1 text-sm font-semibold text-forest-950">
              {stats.rent?.averagePrice ? `RWF ${formatNumber(stats.rent.averagePrice)}` : 'Not enough data'}
            </p>
          </div>
        </div>
      )}

      {amenities?.available ? (
        <>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {groups.map(([key, group]) => {
              const Icon = ICONS[key] || MapPinned;
              return (
                <div key={key} className="rounded-xl border border-forest-900/10 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-950">
                      <Icon className="h-3.5 w-3.5 text-gold-dark" /> {group.label}
                    </span>
                    <span className="text-[0.62rem] font-bold text-charcoal/45">{group.count}</span>
                  </div>
                  <ul className="mt-1.5 space-y-0.5 text-[0.68rem] text-charcoal/55">
                    {group.places.slice(0, 3).map((place) => (
                      <li key={`${key}-${place.name}-${place.distanceM}`} className="flex justify-between gap-2">
                        <span className="truncate">{place.name}</span>
                        <span className="shrink-0 text-charcoal/35">{formatNumber(place.distanceM)} m</span>
                      </li>
                    ))}
                    {!group.places.length && <li>Mapped nearby, names unavailable</li>}
                  </ul>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.62rem] leading-5 text-charcoal/40">
            <span>{amenities.coverageNote}</span>
            <a
              href={amenities.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-forest-800"
            >
              {amenities.source} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </>
      ) : (
        <p className="mt-4 rounded-xl bg-sand/60 px-4 py-3 text-xs leading-6 text-charcoal/55">
          {amenities?.reason || 'Nearby amenity data is not available for this location right now.'}
        </p>
      )}
      {data?.disclaimer && <p className="mt-3 text-[0.64rem] leading-5 text-charcoal/40">{data.disclaimer}</p>}
    </div>
  );
}
