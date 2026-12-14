import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Home, SlidersHorizontal } from 'lucide-react';
import { useSiteMeta } from '../../hooks/useSiteMeta.js';
import { cn } from '../../lib/utils.js';

const PRICE_OPTIONS = [
  { label: 'Any price', value: '' },
  { label: 'Under 50M', value: '0-50000000' },
  { label: '50M – 150M', value: '50000000-150000000' },
  { label: '150M – 350M', value: '150000000-350000000' },
  { label: '350M+', value: '350000000-' },
];

const toParams = (values) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) params.set(key, value);
  });
  return params;
};

export default function SearchBar({
  variant = 'hero',
  initial = {},
  onSubmit,
  className = '',
}) {
  const navigate = useNavigate();
  const { locations, categories } = useSiteMeta();
  const [values, setValues] = useState({
    q: initial.q || '',
    listingType: initial.listingType || 'sale',
    location: initial.location || '',
    category: initial.category || '',
    price: initial.price || '',
  });

  const set = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const { price, ...rest } = values;
    const params = rest;
    if (price) {
      const [minPrice, maxPrice] = price.split('-');
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
    }
    const payload = onSubmit ? params : { ...params, page: 1 };
    if (onSubmit) {
      onSubmit(payload);
      return;
    }
    navigate(`/properties?${toParams(payload).toString()}`);
  };

  const isPanel = variant === 'panel';

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-3xl border border-white/50 bg-cream/95 p-3 shadow-card backdrop-blur-xl',
        isPanel ? 'md:p-4' : 'md:p-4',
        className
      )}
    >
      <div className="flex gap-1.5 rounded-2xl bg-forest-900/5 p-1">
        {[
          { value: 'sale', label: 'Buy' },
          { value: 'rent', label: 'Rent' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setValues((current) => ({ ...current, listingType: tab.value }))}
            className={cn(
              'flex-1 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition',
              values.listingType === tab.value
                ? 'bg-forest-900 text-cream shadow-soft'
                : 'text-charcoal/55 hover:text-forest-950'
            )}
          >
            {tab.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const params = new URLSearchParams();
            if (values.category) params.set('category', values.category);
            navigate(`/properties?${params.toString()}`);
          }}
          className="hidden rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-charcoal/55 transition hover:text-forest-950 sm:block"
        >
          Explore all
        </button>
      </div>

      <div className={cn('mt-3 grid gap-2', isPanel ? 'md:grid-cols-5' : 'md:grid-cols-[1.3fr_1fr_1fr_auto]')}>
        <label className="relative block">
          <span className="sr-only">Search keyword</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <input
            type="text"
            value={values.q}
            onChange={set('q')}
            placeholder="Neighbourhood, district or keyword"
            className="field pl-10"
          />
        </label>

        <label className="relative block">
          <span className="sr-only">Location</span>
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <select value={values.location} onChange={set('location')} className="field pl-10">
            <option value="">All locations</option>
            {locations.map((location) => (
              <option key={location.id || location.slug} value={location.slug}>
                {location.name}
              </option>
            ))}
          </select>
        </label>

        <label className="relative block">
          <span className="sr-only">Property type</span>
          <Home className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <select value={values.category} onChange={set('category')} className="field pl-10">
            <option value="">All property types</option>
            {categories.map((category) => (
              <option key={category.id || category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="relative block">
          <span className="sr-only">Budget</span>
          <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
          <select value={values.price} onChange={set('price')} className="field pl-10">
            {PRICE_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" className="btn-gold h-full min-h-11 md:px-7">
          <Search className="h-4 w-4" /> Search
        </button>
      </div>
    </form>
  );
}
