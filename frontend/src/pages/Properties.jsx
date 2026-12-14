import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookmarkPlus,
  LayoutGrid,
  Map,
  MapPin,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import MapView from '../components/map/MapView.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useSiteMeta } from '../hooks/useSiteMeta.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { propertiesApi, savedSearchApi } from '../services/index.js';
import { cn, formatNumber } from '../lib/utils.js';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'featured', label: 'Featured first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'popular', label: 'Most viewed' },
];

const BED_OPTIONS = [
  { value: '', label: 'Any' },
  { value: '1', label: '1+' },
  { value: '2', label: '2+' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
  { value: '5', label: '5+' },
];

export default function Properties() {
  usePageTitle('Properties');
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { locations, categories } = useSiteMeta();
  const topRef = useRef(null);
  const [view, setView] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const queryString = params.toString();
  const { data: result, loading, error, reload } = useApiData(
    () => propertiesApi.list(Object.fromEntries(params)),
    [queryString]
  );

  const properties = result?.data || [];
  const meta = result?.meta || { page: 1, totalPages: 1, total: 0 };

  const filters = useMemo(
    () => ({
      q: params.get('q') || '',
      listingType: params.get('listingType') || '',
      location: params.get('location') || '',
      category: params.get('category') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      bedrooms: params.get('bedrooms') || '',
      bathrooms: params.get('bathrooms') || '',
      minSize: params.get('minSize') || '',
      maxSize: params.get('maxSize') || '',
      sort: params.get('sort') || 'newest',
      isLuxury: params.get('isLuxury') === 'true',
      isAffordable: params.get('isAffordable') === 'true',
      isNewDevelopment: params.get('isNewDevelopment') === 'true',
      verificationStatus: params.get('verificationStatus') || '',
    }),
    [params]
  );

  const [keyword, setKeyword] = useState(filters.q);
  useEffect(() => {
    setKeyword(filters.q);
  }, [filters.q]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === undefined || value === null || value === false) next.delete(key);
    else next.set(key, String(value));
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const applySearch = (values) => {
    const next = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== '' && value !== undefined && value !== null) next.set(key, value);
    });
    setParams(next);
  };

  const clearAll = () => {
    setParams(new URLSearchParams());
    setKeyword('');
  };

  const submitKeyword = (event) => {
    event.preventDefault();
    update('q', keyword.trim());
  };

  const activeCount = [
    filters.q,
    filters.listingType,
    filters.location,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms,
    filters.bathrooms,
    filters.minSize,
    filters.maxSize,
    filters.isLuxury,
    filters.isAffordable,
    filters.isNewDevelopment,
    filters.verificationStatus,
  ].filter(Boolean).length;

  const goToPage = (page) => {
    update('page', page);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openSaveSearch = () => {
    if (!user) {
      toast('Sign in to save this search.', 'info');
      navigate('/login', { state: { from: `/properties?${queryString}` } });
      return;
    }
    setSaveName(
      [filters.listingType === 'rent' ? 'Rentals' : 'Homes', filters.location ? `in ${filters.location}` : '']
        .filter(Boolean)
        .join(' ')
    );
    setSaveOpen(true);
  };

  const saveSearch = async (event) => {
    event.preventDefault();
    if (!saveName.trim()) return;
    setSaving(true);
    try {
      const query = Object.fromEntries(params);
      await savedSearchApi.create({ name: saveName.trim(), query, notificationsEnabled: true });
      toast('Search saved. We will keep it in your workspace.', 'success');
      setSaveOpen(false);
    } catch (err) {
      toast(err?.response?.data?.message || 'Could not save this search.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const FilterFields = (
    <div className="space-y-6">
      <div>
        <p className="label">Listing type</p>
        <div className="flex gap-1.5 rounded-xl bg-forest-900/5 p-1">
          {[
            { value: '', label: 'All' },
            { value: 'sale', label: 'Buy' },
            { value: 'rent', label: 'Rent' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => update('listingType', tab.value)}
              className={cn(
                'flex-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-[0.1em] transition',
                filters.listingType === tab.value
                  ? 'bg-forest-900 text-cream'
                  : 'text-charcoal/55 hover:text-forest-950'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="filter-location">
          Location
        </label>
        <select
          id="filter-location"
          value={filters.location}
          onChange={(event) => update('location', event.target.value)}
          className="field"
        >
          <option value="">All locations</option>
          {locations.map((location) => (
            <option key={location.id || location.slug} value={location.slug}>
              {location.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="filter-category">
          Property type
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(event) => update('category', event.target.value)}
          className="field"
        >
          <option value="">All property types</option>
          {categories.map((category) => (
            <option key={category.id || category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="label">Price range (RWF)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="100000"
            value={filters.minPrice}
            onChange={(event) => update('minPrice', event.target.value)}
            placeholder="Min"
            className="field"
            aria-label="Minimum price"
          />
          <input
            type="number"
            min="0"
            step="100000"
            value={filters.maxPrice}
            onChange={(event) => update('maxPrice', event.target.value)}
            placeholder="Max"
            className="field"
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div>
        <p className="label">Bedrooms</p>
        <div className="flex flex-wrap gap-1.5">
          {BED_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => update('bedrooms', option.value)}
              className={cn(
                'min-w-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                filters.bedrooms === option.value
                  ? 'border-forest-900 bg-forest-900 text-cream'
                  : 'border-forest-900/15 bg-white text-charcoal/60 hover:border-forest-900/35'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label">Bathrooms</p>
        <div className="flex flex-wrap gap-1.5">
          {BED_OPTIONS.slice(0, 5).map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => update('bathrooms', option.value)}
              className={cn(
                'min-w-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                filters.bathrooms === option.value
                  ? 'border-forest-900 bg-forest-900 text-cream'
                  : 'border-forest-900/15 bg-white text-charcoal/60 hover:border-forest-900/35'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label">Size (m²)</p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={filters.minSize}
            onChange={(event) => update('minSize', event.target.value)}
            placeholder="Min"
            className="field"
            aria-label="Minimum size"
          />
          <input
            type="number"
            min="0"
            value={filters.maxSize}
            onChange={(event) => update('maxSize', event.target.value)}
            placeholder="Max"
            className="field"
            aria-label="Maximum size"
          />
        </div>
      </div>

      <div>
        <p className="label">Highlights</p>
        <div className="space-y-2.5">
          {[
            { key: 'isLuxury', label: 'Signature / luxury' },
            { key: 'isAffordable', label: 'Affordable' },
            { key: 'isNewDevelopment', label: 'New development' },
          ].map((flag) => (
            <label key={flag.key} className="flex cursor-pointer items-center justify-between gap-3 text-sm text-charcoal/65">
              {flag.label}
              <input
                type="checkbox"
                className="checkbox"
                checked={Boolean(filters[flag.key])}
                onChange={() => update(flag.key, filters[flag.key] ? '' : 'true')}
              />
            </label>
          ))}
          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-charcoal/65">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Document-verified only
            </span>
            <input
              type="checkbox"
              className="checkbox"
              checked={filters.verificationStatus === 'verified'}
              onChange={() =>
                update('verificationStatus', filters.verificationStatus === 'verified' ? '' : 'verified')
              }
            />
          </label>
        </div>
      </div>

      {activeCount > 0 && (
        <button type="button" onClick={clearAll} className="btn-outline btn-sm w-full">
          <RotateCcw className="h-3.5 w-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <Page className="page-shell">
      <div className="container-page">
        <Reveal className="flex flex-col gap-4 border-b border-forest-900/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">The catalogue</span>
            <h1 className="mt-3 text-4xl leading-tight text-forest-950 sm:text-5xl">Find your place.</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-charcoal/55">
              Filter the demonstration catalogue by place, budget and property type. Every seeded
              listing is labelled; document status is shown honestly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={openSaveSearch} className="btn-outline btn-sm">
              <BookmarkPlus className="h-4 w-4" /> Save this search
            </button>
            <a href="#results" className="btn-primary btn-sm">
              {meta.total ? `${formatNumber(meta.total)} listings` : 'View listings'}
            </a>
          </div>
        </Reveal>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white/60 p-3 sm:flex-row sm:items-center">
          <form onSubmit={submitKeyword} className="relative flex-1">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Search by neighbourhood, district or keyword"
              className="field pl-10"
              aria-label="Search listings"
            />
          </form>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="btn-outline btn-sm lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.55rem] font-bold text-forest-950">
                  {activeCount}
                </span>
              )}
            </button>
            <select
              value={filters.sort}
              onChange={(event) => update('sort', event.target.value)}
              className="field w-auto min-w-0 flex-1 py-2.5 text-xs sm:min-w-44 sm:flex-none"
              aria-label="Sort results"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="hidden rounded-xl border border-forest-900/10 bg-white p-1 sm:flex">
              <button
                type="button"
                onClick={() => setView('grid')}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition',
                  view === 'grid' ? 'bg-forest-900 text-cream' : 'text-charcoal/45 hover:text-forest-950'
                )}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setView('map')}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg transition',
                  view === 'map' ? 'bg-forest-900 text-cream' : 'text-charcoal/45 hover:text-forest-950'
                )}
                aria-label="Map view"
                aria-pressed={view === 'map'}
              >
                <Map className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div id="results" ref={topRef} className="grid gap-8 py-8 lg:grid-cols-[270px_1fr] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-3xl border border-forest-900/10 bg-white/60 p-5 pr-3">
              <div className="mb-5 flex items-center justify-between">
                <p className="font-display text-lg text-forest-950">Refine</p>
                {activeCount > 0 && (
                  <span className="rounded-full bg-forest-900/5 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-forest-800">
                    {activeCount} active
                  </span>
                )}
              </div>
              {FilterFields}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.14em] text-charcoal/45">
                {loading ? 'Finding properties…' : `${formatNumber(meta.total)} propert${meta.total === 1 ? 'y' : 'ies'} found`}
                {activeCount > 0 && !loading ? ' · filtered' : ''}
              </p>
          <div className="flex flex-wrap items-center gap-2">
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex items-center gap-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-gold-dark hover:text-forest-900"
                  >
                    <X className="h-3 w-3" /> Clear
                  </button>
                )}
                <span className="hidden text-[0.68rem] text-charcoal/35 sm:inline">
                  Page {meta.page} of {meta.totalPages}
                </span>
              </div>
            </div>

            {error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : view === 'map' ? (
              <div className="space-y-6">
                <MapView properties={properties} height="520px" />
                <p className="text-xs text-charcoal/45">
                  Markers reflect the current page of results. Locations are approximate for demo
                  listings.
                </p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              </div>
            ) : loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <PropertyCardSkeleton key={index} />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <EmptyState
                title="No properties match those filters"
                description="Try widening the price range, removing a highlight, or exploring a nearby location."
                actionLabel="Clear all filters"
                onAction={clearAll}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((property, index) => (
                  <PropertyCard key={property.id} property={property} priority={index < 3} />
                ))}
              </div>
            )}

            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              onChange={goToPage}
              className="mt-10"
            />
          </div>
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Refine your search" size="sm">
        <div className="max-h-[65vh] overflow-y-auto pr-1">{FilterFields}</div>
        <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary mt-6 w-full">
          Show {formatNumber(meta.total)} listings
        </button>
      </Modal>

      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save this search"
        description="Store the current filters in your workspace. Enable notifications to revisit new matches later."
      >
        <form onSubmit={saveSearch} className="space-y-4">
          <div>
            <label className="label" htmlFor="search-name">
              Search name
            </label>
            <input
              id="search-name"
              value={saveName}
              onChange={(event) => setSaveName(event.target.value)}
              className="field"
              placeholder="e.g. Family homes in Kigali under 150M"
              maxLength={160}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSaveOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving || !saveName.trim()} className="btn-primary">
              {saving ? 'Saving…' : 'Save search'}
            </button>
          </div>
        </form>
      </Modal>
    </Page>
  );
}
