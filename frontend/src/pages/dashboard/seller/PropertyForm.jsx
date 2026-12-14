import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  MapPin,
  Save,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useSiteMeta } from '../../../hooks/useSiteMeta.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { propertiesApi, uploadsApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { cn, formatPrice, humanize, initials } from '../../../lib/utils.js';

const EMPTY = {
  title: '',
  description: '',
  listingType: 'sale',
  price: '',
  pricePeriod: 'total',
  categoryId: '',
  locationId: '',
  bedrooms: '',
  bathrooms: '',
  sizeSqm: '',
  landSizeSqm: '',
  buildingSizeSqm: '',
  parkingSpaces: '',
  floors: '',
  yearBuilt: '',
  furnished: false,
  address: '',
  neighborhood: '',
  contactPhone: '',
  videoUrl: '',
  tourUrl: '',
  isLuxury: false,
  isAffordable: false,
  isNewDevelopment: false,
};

const toForm = (property, user) => ({
  ...EMPTY,
  title: property.title || '',
  description: property.description || '',
  listingType: property.listingType || 'sale',
  price: property.price ?? '',
  pricePeriod: property.pricePeriod || (property.listingType === 'rent' ? 'month' : 'total'),
  categoryId: property.categoryId ? String(property.categoryId) : '',
  locationId: property.locationId ? String(property.locationId) : '',
  bedrooms: property.bedrooms ?? '',
  bathrooms: property.bathrooms ?? '',
  sizeSqm: property.sizeSqm ?? '',
  landSizeSqm: property.landSizeSqm ?? '',
  buildingSizeSqm: property.buildingSizeSqm ?? '',
  parkingSpaces: property.parkingSpaces ?? '',
  floors: property.floors ?? '',
  yearBuilt: property.yearBuilt ?? '',
  furnished: Boolean(property.furnished),
  address: property.address || '',
  neighborhood: property.neighborhood || '',
  contactPhone: property.contactPhone || user?.phone || '',
  videoUrl: property.videoUrl || '',
  tourUrl: property.tourUrl || '',
  isLuxury: Boolean(property.isLuxury),
  isAffordable: Boolean(property.isAffordable),
  isNewDevelopment: Boolean(property.isNewDevelopment),
});

export default function PropertyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  usePageTitle(isEdit ? 'Edit listing' : 'New listing');
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const { locations, categories, amenities } = useSiteMeta();
  const { data: property, loading, error, reload } = useApiData(
    () => propertiesApi.get(id),
    [id],
    { immediate: isEdit }
  );

  const [form, setForm] = useState({ ...EMPTY, contactPhone: user?.phone || '' });
  const [images, setImages] = useState([]);
  const [amenityIds, setAmenityIds] = useState([]);
  const [hydratedId, setHydratedId] = useState(isEdit ? null : 'new');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [action, setAction] = useState('draft');
  const [done, setDone] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setHydratedId(isEdit ? null : 'new');
    setFieldErrors({});
    setFormError('');
    setDone(false);
    if (!isEdit) {
      setForm({ ...EMPTY, contactPhone: user?.phone || '' });
      setImages([]);
      setAmenityIds([]);
    }
  }, [id, isEdit, user?.phone]);

  useEffect(() => {
    if (!isEdit || !property) return;
    if (String(property.id) !== String(id) || hydratedId === String(id)) return;
    setForm(toForm(property, user));
    setImages(
      (property.images || []).map((image, index) => ({
        url: image.url,
        caption: image.caption || '',
        isCover: image.isCover || index === 0,
        sortOrder: image.sortOrder ?? index,
        remote: !image.url?.includes('/uploads/'),
      }))
    );
    setAmenityIds((property.amenities || []).map((amenity) => amenity.id));
    setHydratedId(String(id));
  }, [isEdit, property, id, hydratedId, user]);

  const update = (field, value) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === 'listingType') {
        next.pricePeriod = value === 'rent' ? 'month' : 'total';
      }
      return next;
    });
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const cover = images.find((image) => image.isCover)?.url || images[0]?.url;

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !url.startsWith('/uploads/')) {
      setFormError('Image URLs must start with http:// or https://.');
      return;
    }
    if (images.length >= 12) {
      setFormError('A listing can have up to 12 images.');
      return;
    }
    setImages((current) => [
      ...current,
      { url, caption: '', isCover: current.length === 0, sortOrder: current.length, remote: !url.includes('/uploads/') },
    ]);
    setImageUrl('');
    setFormError('');
  };

  const uploadFiles = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;
    if (images.length + files.length > 12) {
      setFormError('A listing can have up to 12 images.');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadsApi.images(files);
      setImages((current) => [
        ...current,
        ...uploaded.map((image, index) => ({
          url: image.url,
          caption: '',
          isCover: current.length === 0 && index === 0,
          sortOrder: current.length + index,
          remote: false,
        })),
      ]);
      toast('Images uploaded.', 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    setImages((current) => {
      const next = current.filter((_, position) => position !== index).map((image, position) => ({
        ...image,
        sortOrder: position,
      }));
      if (next.length && !next.some((image) => image.isCover)) next[0].isCover = true;
      return next;
    });
  };

  const setCover = (index) => {
    setImages((current) => current.map((image, position) => ({ ...image, isCover: position === index })));
  };

  const moveImage = (index, direction) => {
    setImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((image, position) => ({ ...image, sortOrder: position }));
    });
  };

  const validate = () => {
    const errors = {};
    if (form.title.trim().length < 4) errors.title = 'Give the listing a descriptive title (4+ characters).';
    if (form.description.trim().length < 20) errors.description = 'Describe the property in at least 20 characters.';
    if (!form.categoryId) errors.categoryId = 'Choose a category.';
    if (!form.locationId) errors.locationId = 'Choose a location.';
    if (!Number(form.price) || Number(form.price) <= 0) errors.price = 'Enter a price greater than zero.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildPayload = (status) => ({
    title: form.title.trim(),
    description: form.description.trim(),
    listingType: form.listingType,
    price: Number(form.price),
    pricePeriod: form.pricePeriod,
    categoryId: Number(form.categoryId),
    locationId: Number(form.locationId),
    bedrooms: form.bedrooms === '' ? 0 : Number(form.bedrooms),
    bathrooms: form.bathrooms === '' ? 0 : Number(form.bathrooms),
    sizeSqm: form.sizeSqm === '' ? null : Number(form.sizeSqm),
    landSizeSqm: form.landSizeSqm === '' ? null : Number(form.landSizeSqm),
    buildingSizeSqm: form.buildingSizeSqm === '' ? null : Number(form.buildingSizeSqm),
    parkingSpaces: form.parkingSpaces === '' ? 0 : Number(form.parkingSpaces),
    floors: form.floors === '' ? null : Number(form.floors),
    yearBuilt: form.yearBuilt === '' ? null : Number(form.yearBuilt),
    furnished: form.furnished,
    address: form.address.trim() || null,
    neighborhood: form.neighborhood.trim() || null,
    contactPhone: form.contactPhone.trim() || null,
    videoUrl: form.videoUrl.trim() || null,
    tourUrl: form.tourUrl.trim() || null,
    isLuxury: form.isLuxury,
    isAffordable: form.isAffordable,
    isNewDevelopment: form.isNewDevelopment,
    images: images.map((image, index) => ({
      url: image.url,
      caption: image.caption || null,
      isCover: Boolean(image.isCover) || (index === 0 && !images.some((item) => item.isCover)),
      sortOrder: index,
    })),
    amenityIds,
    ...(status ? { status } : {}),
  });

  const save = async (mode) => {
    setFormError('');
    if (!validate()) {
      setFormError('Please review the highlighted fields before saving.');
      return;
    }
    setSaving(true);
    setAction(mode);
    try {
      const status =
        mode === 'submit' ? 'pending_review' : mode === 'publish' ? 'published' : isEdit ? undefined : 'draft';
      const payload = buildPayload(status);
      const result = isEdit
        ? await propertiesApi.update(id, payload)
        : await propertiesApi.create(payload);
      setDone(true);
      toast(
        mode === 'submit'
          ? 'Listing submitted for review.'
          : mode === 'publish'
            ? 'Listing published.'
            : isEdit
              ? 'Listing updated.'
              : 'Draft saved.',
        'success'
      );
      if (!isEdit && result?.id) {
        navigate(`/dashboard/agent/properties/${result.id}/edit`, { replace: true });
      } else if (mode !== 'draft') {
        navigate('/dashboard/agent/properties');
      }
    } catch (err) {
      const parsed = getApiError(err);
      setFieldErrors(parsed.errors || {});
      setFormError(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  const checklist = useMemo(
    () => [
      { label: 'Title and category', done: form.title.trim().length >= 4 && Boolean(form.categoryId) },
      { label: 'Description', done: form.description.trim().length >= 20 },
      { label: 'Price and location', done: Number(form.price) > 0 && Boolean(form.locationId) },
      { label: 'At least one photo', done: images.length > 0 },
      { label: 'Contact phone', done: form.contactPhone.trim().length > 0 },
    ],
    [form, images]
  );

  if (isEdit && loading) return <DashboardLoading />;
  if (isEdit && error) return <ErrorState message={error} onRetry={reload} />;
  if (isEdit && (!property || hydratedId !== String(id))) return <DashboardLoading />;

  const status = property?.status;
  const isPublished = status === 'published';
  const canSubmit = !isPublished && status !== 'pending_review';

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/agent/properties"
        className="inline-flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-charcoal/45 hover:text-forest-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to my listings
      </Link>

      <DashboardPageHeader
        eyebrow={isEdit ? 'Edit listing' : 'New listing'}
        title={isEdit ? property?.title || 'Edit listing' : 'Create a listing'}
        description={
          isEdit
            ? 'Update details, photos and amenities. Review and verification status are managed separately.'
            : 'Build the listing from clear, honest details. Save a draft now and submit when it is ready.'
        }
      >
        {isEdit && status && <StatusPill status={status} />}
        {isEdit && property?.verificationStatus && <StatusPill status={property.verificationStatus} />}
      </DashboardPageHeader>

      {formError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700">
          {formError}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_0.7fr]">
        <div className="space-y-6">
          <Panel title="The basics" description="What the listing is and how it is offered.">
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="listing-title">
                  Listing title *
                </label>
                <input
                  id="listing-title"
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  className={cn('field', fieldErrors.title && 'border-red-400')}
                  placeholder="e.g. Modern three-bedroom home in Kibagabaga"
                  maxLength={200}
                />
                {fieldErrors.title && <p className="mt-1 text-[0.68rem] text-red-600">{fieldErrors.title}</p>}
              </div>

              <div>
                <label className="label" htmlFor="listing-description">
                  Description *
                </label>
                <textarea
                  id="listing-description"
                  value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  className={cn('field min-h-[150px]', fieldErrors.description && 'border-red-400')}
                  placeholder="Describe the layout, condition, surroundings, access, water and power, and anything a buyer or tenant should know."
                  maxLength={8000}
                />
                <div className="mt-1 flex justify-between text-[0.62rem] text-charcoal/35">
                  <span>{fieldErrors.description && <span className="text-red-600">{fieldErrors.description}</span>}</span>
                  <span>{form.description.length}/8000</span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="listing-category">
                    Category *
                  </label>
                  <select
                    id="listing-category"
                    value={form.categoryId}
                    onChange={(event) => update('categoryId', event.target.value)}
                    className={cn('field', fieldErrors.categoryId && 'border-red-400')}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.categoryId && (
                    <p className="mt-1 text-[0.68rem] text-red-600">{fieldErrors.categoryId}</p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="listing-location">
                    Location *
                  </label>
                  <select
                    id="listing-location"
                    value={form.locationId}
                    onChange={(event) => update('locationId', event.target.value)}
                    className={cn('field', fieldErrors.locationId && 'border-red-400')}
                  >
                    <option value="">Select location</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                        {location.district && location.district !== location.name
                          ? ` · ${location.district}`
                          : ''}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.locationId && (
                    <p className="mt-1 text-[0.68rem] text-red-600">{fieldErrors.locationId}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Listing type *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['sale', 'rent'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => update('listingType', type)}
                        className={cn(
                          'rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition',
                          form.listingType === type
                            ? 'border-forest-900 bg-forest-900 text-cream'
                            : 'border-forest-900/15 bg-white text-charcoal/60 hover:border-forest-900/30'
                        )}
                      >
                        For {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="listing-neighborhood">
                    Neighborhood / sector
                  </label>
                  <input
                    id="listing-neighborhood"
                    value={form.neighborhood}
                    onChange={(event) => update('neighborhood', event.target.value)}
                    className="field"
                    placeholder="e.g. Kibagabaga"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="listing-address">
                  Address
                </label>
                <input
                  id="listing-address"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  className="field"
                  placeholder="Street, plot or landmark (avoid sensitive private details)"
                />
              </div>
            </div>
          </Panel>

          <Panel title="Price and size" description="Numbers should match the property you are advertising.">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="listing-price">
                  Price (RWF) *
                </label>
                <input
                  id="listing-price"
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(event) => update('price', event.target.value)}
                  className={cn('field', fieldErrors.price && 'border-red-400')}
                  placeholder="e.g. 85000000"
                />
                {fieldErrors.price ? (
                  <p className="mt-1 text-[0.68rem] text-red-600">{fieldErrors.price}</p>
                ) : (
                  form.price && (
                    <p className="mt-1 text-[0.64rem] text-charcoal/40">
                      {formatPrice(form.price, form.pricePeriod)}
                    </p>
                  )
                )}
              </div>
              <div>
                <label className="label" htmlFor="listing-period">
                  Period
                </label>
                <select
                  id="listing-period"
                  value={form.pricePeriod}
                  onChange={(event) => update('pricePeriod', event.target.value)}
                  className="field"
                  disabled={form.listingType === 'sale'}
                >
                  <option value="total">Total price</option>
                  <option value="month">Per month</option>
                  <option value="year">Per year</option>
                </select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberField id="listing-bedrooms" label="Bedrooms" value={form.bedrooms} onChange={(value) => update('bedrooms', value)} />
              <NumberField id="listing-bathrooms" label="Bathrooms" value={form.bathrooms} onChange={(value) => update('bathrooms', value)} />
              <NumberField id="listing-parking" label="Parking spaces" value={form.parkingSpaces} onChange={(value) => update('parkingSpaces', value)} />
              <NumberField id="listing-size" label="Interior size (m²)" value={form.sizeSqm} onChange={(value) => update('sizeSqm', value)} />
              <NumberField id="listing-building" label="Building size (m²)" value={form.buildingSizeSqm} onChange={(value) => update('buildingSizeSqm', value)} />
              <NumberField id="listing-land" label="Land size (m²)" value={form.landSizeSqm} onChange={(value) => update('landSizeSqm', value)} />
              <NumberField id="listing-floors" label="Floors" value={form.floors} onChange={(value) => update('floors', value)} />
              <NumberField id="listing-year" label="Year built" value={form.yearBuilt} onChange={(value) => update('yearBuilt', value)} />
              <div>
                <label className="label">Furnished</label>
                <button
                  type="button"
                  onClick={() => update('furnished', !form.furnished)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                    form.furnished
                      ? 'border-forest-900 bg-forest-900/5 text-forest-900'
                      : 'border-forest-900/15 bg-white text-charcoal/50'
                  )}
                >
                  {form.furnished ? 'Furnished' : 'Not furnished'}
                  <span className={cn('h-4 w-4 rounded-full border', form.furnished ? 'border-forest-900 bg-forest-900' : 'border-charcoal/25')} />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[
                ['isLuxury', 'Luxury'],
                ['isAffordable', 'Affordable'],
                ['isNewDevelopment', 'New development'],
              ].map(([field, label]) => (
                <label
                  key={field}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                    form[field]
                      ? 'border-gold/40 bg-gold/10 text-forest-900'
                      : 'border-forest-900/10 bg-white text-charcoal/55'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={form[field]}
                    onChange={(event) => update(field, event.target.checked)}
                    className="h-3.5 w-3.5 accent-forest-800"
                  />
                  {label}
                </label>
              ))}
            </div>
          </Panel>

          <Panel title="Photos" description="Add up to 12 images. The cover image is used in search results.">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="btn-outline btn-sm"
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                {uploading ? 'Uploading…' : 'Upload photos'}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={uploadFiles}
                className="hidden"
              />
              <div className="flex flex-1 gap-2 sm:min-w-64">
                <input
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      addImageUrl();
                    }
                  }}
                  className="field py-2 text-xs"
                  placeholder="Or paste an image URL"
                  aria-label="Image URL"
                />
                <button type="button" onClick={addImageUrl} className="btn-outline btn-sm">
                  Add
                </button>
              </div>
            </div>

            {images.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-forest-900/20 bg-sand/30 px-6 py-10 text-center">
                <ImagePlus className="mx-auto h-6 w-6 text-charcoal/30" />
                <p className="mt-2 text-xs text-charcoal/45">No photos yet. Listings with photos perform better.</p>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {images.map((image, index) => (
                  <div key={`${image.url}-${index}`} className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
                    <div className="relative aspect-[4/3]">
                      <img src={image.url} alt="" className="h-full w-full object-cover" />
                      {image.isCover && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-forest-950">
                          <Star className="h-2.5 w-2.5" /> Cover
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 p-2">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(index, -1)}
                          disabled={index === 0}
                          className="rounded-lg p-1.5 text-charcoal/40 hover:bg-sand disabled:opacity-30"
                          aria-label="Move image earlier"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(index, 1)}
                          disabled={index === images.length - 1}
                          className="rounded-lg p-1.5 text-charcoal/40 hover:bg-sand disabled:opacity-30"
                          aria-label="Move image later"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex gap-1">
                        {!image.isCover && (
                          <button
                            type="button"
                            onClick={() => setCover(index)}
                            className="rounded-lg px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-forest-800 hover:bg-sand"
                          >
                            Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          aria-label="Remove image"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Amenities" description="Select everything the property genuinely offers.">
            {amenities.length === 0 ? (
              <p className="text-xs text-charcoal/45">Amenities load from the site catalogue.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {amenities.map((amenity) => {
                  const active = amenityIds.includes(amenity.id);
                  return (
                    <button
                      key={amenity.id}
                      type="button"
                      onClick={() =>
                        setAmenityIds((current) =>
                          active ? current.filter((item) => item !== amenity.id) : [...current, amenity.id]
                        )
                      }
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                        active
                          ? 'border-forest-900 bg-forest-900 text-cream'
                          : 'border-forest-900/15 bg-white text-charcoal/60 hover:border-forest-900/30'
                      )}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {amenity.name}
                    </button>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel title="Contact and media" description="Where interested people reach you, plus optional tour links.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="listing-phone">
                  Contact phone / WhatsApp
                </label>
                <input
                  id="listing-phone"
                  value={form.contactPhone}
                  onChange={(event) => update('contactPhone', event.target.value)}
                  className="field"
                  placeholder="+250 …"
                />
              </div>
              <div>
                <label className="label" htmlFor="listing-video">
                  Video tour URL
                </label>
                <input
                  id="listing-video"
                  value={form.videoUrl}
                  onChange={(event) => update('videoUrl', event.target.value)}
                  className="field"
                  placeholder="https://…"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="listing-tour">
                  3D / virtual tour URL
                </label>
                <input
                  id="listing-tour"
                  value={form.tourUrl}
                  onChange={(event) => update('tourUrl', event.target.value)}
                  className="field"
                  placeholder="https://…"
                />
              </div>
            </div>
            <p className="mt-3 text-[0.64rem] leading-5 text-charcoal/40">
              Your phone number is shown to people who view the listing so they can ask questions. Only share a
              number you are comfortable publishing.
            </p>
          </Panel>
        </div>

        <div className="space-y-6">
          <div className="xl:sticky xl:top-24 space-y-6">
            <Panel title="Preview" description="How the card will look in search.">
              <div className="overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
                <div className="aspect-[4/3] bg-sand">
                  {cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-charcoal/30">
                      <ImagePlus className="h-7 w-7" />
                    </div>
                  )}
                </div>
                <div className="space-y-1.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-gold-dark">
                      {form.listingType === 'rent' ? 'For rent' : 'For sale'}
                    </span>
                    <span className="text-[0.58rem] text-charcoal/35">
                      {form.categoryId
                        ? categories.find((category) => String(category.id) === String(form.categoryId))?.name
                        : 'Category'}
                    </span>
                  </div>
                  <p className="line-clamp-2 font-display text-lg leading-tight text-forest-950">
                    {form.title || 'Your listing title'}
                  </p>
                  <p className="flex items-center gap-1 text-[0.68rem] text-charcoal/45">
                    <MapPin className="h-3 w-3" />
                    {form.neighborhood ||
                      locations.find((location) => String(location.id) === String(form.locationId))?.name ||
                      'Location'}
                  </p>
                  <p className="pt-1 text-sm font-semibold text-forest-900">
                    {form.price ? formatPrice(form.price, form.pricePeriod) : 'Price on request'}
                  </p>
                </div>
              </div>
            </Panel>

            <Panel title="Readiness">
              <ul className="space-y-2">
                {checklist.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 text-xs">
                    <span
                      className={cn(
                        'flex h-4 w-4 items-center justify-center rounded-full border',
                        item.done
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-charcoal/20 text-transparent'
                      )}
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                    <span className={item.done ? 'text-charcoal/60' : 'text-charcoal/40'}>{item.label}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-sand/50 px-3 py-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-800 text-[0.58rem] font-bold text-cream">
                  {initials(user?.firstName, user?.lastName)}
                </span>
                <p className="text-[0.62rem] text-charcoal/45">
                  Listing as {user?.firstName} ({humanize(user?.role)})
                </p>
              </div>
            </Panel>

            <div className="rounded-3xl border border-forest-900/10 bg-white/65 p-5 sm:p-6">
              <div className="space-y-2">
                {isEdit && isPublished ? (
                  <button
                    type="button"
                    onClick={() => save('edit')}
                    disabled={saving || done}
                    className="btn-primary w-full"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving && action === 'edit' ? 'Saving…' : 'Save changes'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => save('submit')}
                    disabled={saving || uploading}
                    className="btn-gold w-full"
                  >
                    {saving && action === 'submit' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Submit for review
                  </button>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => save('publish')}
                    disabled={saving || uploading}
                    className="btn-primary w-full"
                  >
                    {saving && action === 'publish' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    {isPublished ? 'Save and keep published' : 'Publish now'}
                  </button>
                )}

                {(!isEdit || !isPublished) && (
                  <button
                    type="button"
                    onClick={() => save('draft')}
                    disabled={saving || uploading}
                    className="btn-outline w-full"
                  >
                    {saving && action === 'draft' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {isEdit ? 'Save changes' : 'Save draft'}
                  </button>
                )}
              </div>
              <p className="mt-3 text-center text-[0.6rem] leading-5 text-charcoal/35">
                Drafts stay private. Submitted listings are reviewed by an administrator before publishing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NumberField({ id, label, value, onChange }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        min="0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field"
        placeholder="0"
      />
    </div>
  );
}
