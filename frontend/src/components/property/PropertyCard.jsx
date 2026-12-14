import { Link } from 'react-router-dom';
import { BedDouble, Bath, Maximize, MapPin, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, compactPrice, formatPrice, getImage, humanize } from '../../lib/utils.js';
import { DESTINATION_FALLBACKS } from '../../lib/images.js';
import ImageWithFallback from '../ui/ImageWithFallback.jsx';
import FavoriteButton from '../ui/FavoriteButton.jsx';
import CompareButton from './CompareButton.jsx';
import { DemoBadge } from '../ui/VerificationBadge.jsx';

export default function PropertyCard({ property, className = '', priority = false }) {
  if (!property) return null;
  const image = getImage(property) || DESTINATION_FALLBACKS[property.location?.slug];
  const locationName = property.location?.name || property.neighborhood;
  const isRent = property.listingType === 'rent';

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft transition-shadow hover:shadow-card',
        className
      )}
    >
      <div className="relative">
        <Link to={`/properties/${property.slug}`} className="block overflow-hidden">
          <ImageWithFallback
            src={image}
            alt={`${property.title}${locationName ? ` in ${locationName}` : ''}`}
            className="aspect-[4/3] w-full"
            imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-105"
            loading={priority ? 'eager' : 'lazy'}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent opacity-80" />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-forest-950 backdrop-blur">
            For {isRent ? 'rent' : 'sale'}
          </span>
          {property.isDemo && <DemoBadge />}
        </div>

        <FavoriteButton propertyId={property.id} className="absolute right-3 top-3" />
        <CompareButton propertyId={property.id} className="absolute right-3 top-14" />

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-cream/75">
              {property.category?.name || humanize(property.listingType)}
            </p>
            <p className="mt-0.5 truncate font-display text-xl text-cream">
              {formatPrice(property.price, property.pricePeriod)}
            </p>
          </div>
          {property.verificationStatus === 'verified' && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-950/70 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-emerald-100 backdrop-blur">
              <CheckCircle2 className="h-3 w-3" /> Verified
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-charcoal/50">
          <MapPin className="h-3.5 w-3.5 text-gold-dark" />
          <span className="truncate" data-no-translate={locationName ? '' : undefined}>
            {locationName || 'Rwanda'}
            {property.neighborhood && locationName && property.neighborhood !== locationName
              ? ` · ${property.neighborhood}`
              : ''}
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-lg leading-snug text-forest-950" data-no-translate>
          <Link to={`/properties/${property.slug}`} className="transition hover:text-forest-700">
            {property.title}
          </Link>
        </h3>

        {(property.matchReasons?.length > 0 || property.recommendationReason) && (
          <div className="mt-3 rounded-xl bg-sand/55 px-3 py-2 text-[0.66rem] leading-5 text-charcoal/60">
            <span className="font-bold uppercase tracking-[0.1em] text-gold-dark">
              {property.matchReasons?.length ? 'Why it appears' : 'Recommended'}
            </span>
            <p className="mt-0.5 line-clamp-2">
              {property.matchReasons?.length
                ? property.matchReasons.slice(0, 3).join(' · ')
                : property.recommendationReason}
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-forest-900/10 pt-4 text-xs text-charcoal/65">
          {property.bedrooms > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-forest-700/70" /> {property.bedrooms} bed
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-forest-700/70" /> {property.bathrooms} bath
            </span>
          )}
          {property.sizeSqm ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize className="h-4 w-4 text-forest-700/70" /> {Number(property.sizeSqm).toLocaleString()} m²
            </span>
          ) : null}
          {!property.sizeSqm && property.landSizeSqm ? (
            <span className="inline-flex items-center gap-1.5">
              <Maximize className="h-4 w-4 text-forest-700/70" /> {Number(property.landSizeSqm).toLocaleString()} m²
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[0.68rem] text-charcoal/45">
          <span className="truncate">
            {property.isNewDevelopment
              ? 'New development'
              : property.isLuxury
                ? 'Signature collection'
                : isRent
                  ? `RWF ${compactPrice(property.price)} monthly`
                  : 'Freehold opportunity'}
          </span>
          <Link
            to={`/properties/${property.slug}`}
            className="shrink-0 font-bold uppercase tracking-[0.12em] text-forest-800 transition group-hover:text-gold-dark"
          >
            View →
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function PropertyCardSkeleton({ className = '' }) {
  return (
    <div className={cn('overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft', className)}>
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-5 w-5/6" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-8 w-full" />
      </div>
    </div>
  );
}
