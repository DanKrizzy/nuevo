import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Car,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Eye,
  FileText,
  Flag,
  Layers,
  MapPin,
  Maximize2,
  Phone,
  PlayCircle,
  Share2,
  ShieldCheck,
  Sofa,
  Sparkles,
  TrendingUp,
  Trees,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import ImageWithFallback from '../components/ui/ImageWithFallback.jsx';
import VerificationBadge, { DemoBadge } from '../components/ui/VerificationBadge.jsx';
import FavoriteButton from '../components/ui/FavoriteButton.jsx';
import Modal from '../components/ui/Modal.jsx';
import MapView from '../components/map/MapView.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import NeighborhoodPanel from '../components/property/NeighborhoodPanel.jsx';
import InvestmentCalculator from '../components/property/InvestmentCalculator.jsx';
import ReportModal from '../components/ui/ReportModal.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSeo } from '../hooks/useSeo.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useRecentlyViewed } from '../context/RecentlyViewedContext.jsx';
import { openAssistant } from '../lib/assistant.js';
import { getApiError } from '../services/api.js';
import { appointmentsApi, inquiriesApi, propertiesApi } from '../services/index.js';
import {
  cn,
  formatDate,
  formatNumber,
  formatPrice,
  fullName,
  getImage,
  humanize,
  initials,
  propertyShareUrl,
  whatsappLink,
} from '../lib/utils.js';

const EMPTY_INQUIRY = { name: '', email: '', phone: '', message: '' };

export default function PropertyDetails() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { recordView } = useRecentlyViewed();
  const { data: property, loading, error, reload } = useApiData(
    () => propertiesApi.get(slug),
    [slug]
  );
  const { data: similar, loading: similarLoading } = useApiData(
    () => (property ? propertiesApi.similar(property.id) : Promise.resolve([])),
    [property?.id]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [inquiry, setInquiry] = useState(EMPTY_INQUIRY);
  const [inquiryErrors, setInquiryErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);
  const [viewing, setViewing] = useState({ preferredDate: '', preferredTime: '', notes: '' });
  const [viewingSending, setViewingSending] = useState(false);
  const [viewingError, setViewingError] = useState('');

  useEffect(() => {
    setActiveImage(0);
  }, [property?.id]);

  useEffect(() => {
    if (!user) return;
    setInquiry((current) => ({
      ...current,
      name: current.name || fullName(user),
      email: current.email || user.email || '',
      phone: current.phone || user.phone || '',
    }));
  }, [user]);

  useEffect(() => {
    if (property?.id) recordView(property.id);
  }, [property?.id, recordView]);

  const seoJsonLd = useMemo(() => {
    if (!property) return null;
    const json = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description: property.description ? String(property.description).slice(0, 300) : undefined,
      url: propertyShareUrl(property),
      image: getImage(property) || undefined,
      datePosted: property.publishedAt || property.createdAt,
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.location?.name || undefined,
        addressCountry: 'RW',
      },
    };
    if (Number(property.price) > 0) {
      json.offers = {
        '@type': 'Offer',
        price: Number(property.price),
        priceCurrency: 'RWF',
        availability: 'https://schema.org/InStock',
      };
    }
    return json;
  }, [property]);

  useSeo({
    title: property ? `${property.title} | Urugo` : 'Property | Urugo',
    description: property?.description ? String(property.description).slice(0, 160) : undefined,
    canonical: property ? propertyShareUrl(property) : undefined,
    image: property ? getImage(property) : undefined,
    jsonLd: seoJsonLd,
  });

  const images = useMemo(() => {
    if (!property) return [];
    if (property.images?.length) return property.images;
    const cover = getImage(property);
    return cover ? [{ id: 'cover', url: cover }] : [];
  }, [property]);

  const contact = property?.agent || property?.owner;
  const contactPhone = property?.contactPhone || contact?.phone;
  const shareUrl = property ? propertyShareUrl(property) : '';
  const whatsapp = contactPhone
    ? whatsappLink(
        contactPhone,
        `Hello, I am interested in “${property?.title}” (${shareUrl}). Is it still available?`
      )
    : null;

  const handleShare = async () => {
    if (!property) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: property.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      toast('Link copied to clipboard.', 'success');
    } catch {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast('Link copied to clipboard.', 'success');
      } catch {
        toast('Could not copy the link on this browser.', 'error');
      }
    }
  };

  const submitInquiry = async (event) => {
    event.preventDefault();
    setInquiryErrors({});
    const errors = {};
    if (!inquiry.name.trim()) errors.name = 'Tell the lister your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) errors.email = 'Enter a valid email address.';
    if (inquiry.message.trim().length < 10) errors.message = 'Add a little more detail (10+ characters).';
    if (Object.keys(errors).length) {
      setInquiryErrors(errors);
      return;
    }
    setSending(true);
    try {
      const response = await inquiriesApi.create({
        propertyId: property.id,
        ...inquiry,
        type: 'inquiry',
        source: 'property-detail',
      });
      toast(response?.message || 'Your message has been sent.', 'success');
      setInquiry((current) => ({ ...current, message: '' }));
    } catch (err) {
      const parsed = getApiError(err);
      setInquiryErrors(parsed.errors);
      toast(parsed.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const submitViewing = async (event) => {
    event.preventDefault();
    setViewingError('');
    if (!viewing.preferredDate) {
      setViewingError('Choose a preferred date.');
      return;
    }
    setViewingSending(true);
    try {
      const response = await appointmentsApi.create({
        propertyId: property.id,
        name: inquiry.name || fullName(user) || 'Urugo visitor',
        email: inquiry.email || user?.email || '',
        phone: inquiry.phone || user?.phone || '',
        ...viewing,
      });
      toast(response?.message || 'Viewing request sent.', 'success');
      setViewingOpen(false);
      setViewing({ preferredDate: '', preferredTime: '', notes: '' });
    } catch (err) {
      const parsed = getApiError(err);
      setViewingError(parsed.errors?.preferredDate || parsed.message);
    } finally {
      setViewingSending(false);
    }
  };

  if (loading) {
    return (
      <Page className="page-shell">
        <div className="container-page space-y-6">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-12 w-2/3" />
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="skeleton aspect-[16/11] rounded-3xl" />
            <div className="skeleton h-96 rounded-3xl" />
          </div>
        </div>
      </Page>
    );
  }

  if (error || !property) {
    return (
      <Page className="page-shell">
        <div className="container-page">
          <ErrorState
            title="We couldn’t open this listing"
            message={error || 'This listing may have been removed or is not public.'}
            onRetry={reload}
          />
          <div className="mt-6 text-center">
            <Link to="/properties" className="btn-outline">
              <ChevronLeft className="h-4 w-4" /> Back to properties
            </Link>
          </div>
        </div>
      </Page>
    );
  }

  const specs = [
    property.bedrooms > 0 && { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms },
    property.bathrooms > 0 && { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
    property.sizeSqm && { icon: Maximize2, label: 'Interior', value: `${formatNumber(property.sizeSqm)} m²` },
    property.landSizeSqm && { icon: Trees, label: 'Land', value: `${formatNumber(property.landSizeSqm)} m²` },
    property.buildingSizeSqm && {
      icon: Building2,
      label: 'Building',
      value: `${formatNumber(property.buildingSizeSqm)} m²`,
    },
    property.parkingSpaces > 0 && { icon: Car, label: 'Parking', value: property.parkingSpaces },
    property.floors && { icon: Layers, label: 'Floors', value: property.floors },
    property.yearBuilt && { icon: CalendarDays, label: 'Built', value: property.yearBuilt },
    property.furnished && { icon: Sofa, label: 'Furnishing', value: 'Furnished' },
  ].filter(Boolean);

  const documents = property.documentsAvailable || [];

  return (
    <Page className="page-shell">
      <div className="container-page">
        <nav className="flex flex-wrap items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-charcoal/40">
          <Link to="/" className="transition hover:text-forest-900">
            Home
          </Link>
          <span>/</span>
          <Link to="/properties" className="transition hover:text-forest-900">
            Properties
          </Link>
          <span>/</span>
          <Link
            to={`/properties?location=${property.location?.slug || ''}`}
            className="transition hover:text-forest-900"
            data-no-translate
          >
            {property.location?.name || 'Rwanda'}
          </Link>
        </nav>

        <div className="mt-4 flex flex-col justify-between gap-6 border-b border-forest-900/10 pb-7 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-forest-900/5 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-forest-900">
                For {property.listingType === 'rent' ? 'rent' : 'sale'}
              </span>
              <VerificationBadge status={property.verificationStatus} />
              {property.isDemo && (
                <span className="rounded-full border border-forest-900/15 bg-white px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-charcoal/55">
                  Demo listing
                </span>
              )}
              {property.isLuxury && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-gold-dark">
                  <Sparkles className="h-3 w-3" /> Signature
                </span>
              )}
            </div>
            <h1 data-no-translate className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl lg:text-[2.8rem]">
              {property.title}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-charcoal/55">
              <span data-no-translate className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-gold-dark" />
                {[property.address, property.neighborhood, property.location?.name]
                  .filter(Boolean)
                  .join(', ')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-charcoal/35" /> {formatNumber(property.viewCount)} views
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 lg:flex-col lg:items-end">
            <div className="lg:text-right">
              <p className="font-display text-3xl text-forest-950 sm:text-4xl">
                {formatPrice(property.price, property.pricePeriod)}
              </p>
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.12em] text-charcoal/40">
                {property.category?.name} · {humanize(property.listingType)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <FavoriteButton propertyId={property.id} />
              <button type="button" onClick={handleShare} className="btn-outline btn-sm">
                <Share2 className="h-4 w-4" /> Share
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="btn-ghost btn-sm"
                aria-label={t('property.report')}
                title={t('property.report')}
              >
                <Flag className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10">
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-3xl bg-forest-950">
              <AnimatePresence mode="wait">
                <motion.div
                  key={images[activeImage]?.id || activeImage}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: 0.3 }}
                >
                  <ImageWithFallback
                    src={images[activeImage]?.url}
                    alt={`${property.title} — photo ${activeImage + 1}`}
                    className="aspect-[16/11] w-full"
                    imgClassName="object-cover"
                    priority="high"
                  />
                </motion.div>
              </AnimatePresence>
              {images.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMediaOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-forest-950/75 px-3 py-2 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-cream backdrop-blur transition hover:bg-forest-950"
                >
                  <Maximize2 className="h-3.5 w-3.5" /> View photos
                </button>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {images.map((image, index) => (
                  <button
                    key={image.id || image.url}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cn(
                      'relative w-24 shrink-0 overflow-hidden rounded-xl border-2 transition',
                      index === activeImage
                        ? 'border-gold'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    )}
                    aria-label={`Show photo ${index + 1}`}
                  >
                    <ImageWithFallback
                      src={image.url}
                      alt=""
                      className="aspect-[4/3] w-full"
                      imgClassName="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {(property.videoUrl || property.tourUrl || property.floorPlanUrl) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {property.tourUrl && (
                  <a href={property.tourUrl} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                    <PlayCircle className="h-4 w-4" /> {t('property.virtualTour')}
                  </a>
                )}
                {property.videoUrl && (
                  <a href={property.videoUrl} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                    <PlayCircle className="h-4 w-4" /> Video tour
                  </a>
                )}
                {property.floorPlanUrl && (
                  <a href={property.floorPlanUrl} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                    <ExternalLink className="h-4 w-4" /> {t('property.floorPlan')}
                  </a>
                )}
              </div>
            )}

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-forest-900/10 bg-white/65 p-4"
                  >
                    <Icon className="h-4 w-4 text-gold-dark" />
                    <p className="mt-2 text-sm font-semibold text-forest-950">{spec.value}</p>
                    <p className="mt-0.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">
                      {spec.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <LiquidReveal as="section" className="mt-10">
              <h2 className="font-display text-2xl text-forest-950">About this property</h2>
              <div data-no-translate className="prose-urugo mt-4 whitespace-pre-line">{property.description}</div>
            </LiquidReveal>

            {property.priceHistory?.length > 0 && (
              <LiquidReveal as="section" className="mt-10 rounded-3xl border border-forest-900/10 bg-white/65 p-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-gold-dark" />
                  <h2 className="font-display text-xl text-forest-950">{t('property.priceHistory')}</h2>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-charcoal/60">
                  {property.priceHistory.map((entry) => (
                    <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-forest-900/5 pb-2 last:border-0 last:pb-0">
                      <span>
                        {formatPrice(entry.oldPrice)} → <strong className="text-forest-950">{formatPrice(entry.newPrice)}</strong>
                      </span>
                      <span className="text-[0.64rem] text-charcoal/40">{formatDate(entry.createdAt)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[0.64rem] leading-5 text-charcoal/40">
                  Recorded automatically when a lister edits the price on Urugo. Verify the current price directly with
                  the lister.
                </p>
              </LiquidReveal>
            )}

            {property.amenities?.length > 0 && (
              <LiquidReveal as="section" className="mt-10">
                <h2 className="font-display text-2xl text-forest-950">Features & amenities</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <span key={amenity.id} className="chip">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      {amenity.name}
                    </span>
                  ))}
                </div>
              </LiquidReveal>
            )}

            <LiquidReveal as="section" className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-forest-950">Location & surroundings</h2>
                <Link
                  to={`/properties?location=${property.location?.slug || ''}`}
                  className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-gold-dark"
                >
                  More in{' '}
                  <span data-no-translate>{property.location?.name || 'this area'}</span> →
                </Link>
              </div>
              <div className="mt-4 overflow-hidden rounded-3xl border border-forest-900/10">
                <MapView single={property} height="340px" />
              </div>
              <p className="mt-2 text-[0.68rem] leading-5 text-charcoal/40">
                Map locations are approximate for demonstration listings. Verify access, boundaries
                and neighbourhood conditions in person.
              </p>
            </LiquidReveal>

            <div className="mt-6">
              <NeighborhoodPanel property={property} />
            </div>

            <div className="mt-6">
              <InvestmentCalculator price={property.price} compact />
            </div>

            <LiquidReveal as="section" className="mt-10 rounded-3xl border border-forest-900/10 bg-white/65 p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <h2 className="font-display text-xl text-forest-950">Document status</h2>
              </div>
              <p className="mt-2 text-xs leading-6 text-charcoal/55">
                Documents are stored privately and are never shown publicly. The badge reflects an
                internal review of submitted files — not a government title search or guarantee.
              </p>
              {documents.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {documents.map((document) => (
                    <span key={document.type} className="chip">
                      <FileText className="h-3.5 w-3.5 text-gold-dark" />
                      {humanize(document.type)} · {document.count} file
                      {document.count === 1 ? '' : 's'}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-sand/60 px-4 py-3 text-xs text-charcoal/55">
                  No documents have been submitted for this listing yet.
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/kubaka" className="btn-outline btn-sm">
                  KUBAKA guidance
                </Link>
                <a
                  href="https://www.rha.gov.rw/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost btn-sm"
                >
                  RHA official site ↗
                </a>
              </div>
            </LiquidReveal>
          </div>

          <aside className="space-y-4">
            <div className="lg:sticky lg:top-28">
              <div className="card p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-sm font-bold text-cream">
                    {contact?.avatarUrl ? (
                      <img src={contact.avatarUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initials(contact?.firstName, contact?.lastName)
                    )}
                  </span>
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold text-forest-950"
                      data-no-translate={contact ? '' : undefined}
                    >
                      {contact ? fullName(contact) : 'Urugo listings team'}
                    </p>
                    <p
                      className="truncate text-[0.68rem] uppercase tracking-[0.12em] text-charcoal/40"
                      data-no-translate={contact?.company ? '' : undefined}
                    >
                      {contact?.company || (property.agentId ? 'Listing agent' : 'Property owner')}
                    </p>
                    {contact?.licenseNumber && (
                      <p className="mt-0.5 text-[0.62rem] text-charcoal/35">
                        Licence {contact.licenseNumber}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAssistant(t('assistant.propertyPrompt'))}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2.5 text-[0.7rem] font-semibold text-forest-900 transition hover:border-gold/60 hover:bg-gold/15"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                  {t('assistant.askAbout')}
                </button>

                {contactPhone && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <a href={`tel:${contactPhone}`} className="btn-outline btn-sm">
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    {whatsapp ? (
                      <a
                        href={whatsapp}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary btn-sm"
                      >
                        WhatsApp
                      </a>
                    ) : (
                      <span className="btn-outline btn-sm pointer-events-none opacity-40">WhatsApp</span>
                    )}
                  </div>
                )}

                <div className="mt-5 border-t border-forest-900/10 pt-5">
                  <p className="text-sm font-semibold text-forest-950">Ask about this property</p>
                  <p className="mt-1 text-xs leading-6 text-charcoal/50">
                    Your message goes directly to the listing contact.
                  </p>
                  <form onSubmit={submitInquiry} className="mt-4 space-y-3">
                    <div>
                      <input
                        value={inquiry.name}
                        onChange={(event) => setInquiry((current) => ({ ...current, name: event.target.value }))}
                        placeholder="Your name"
                        className={cn('field', inquiryErrors.name && 'border-red-400')}
                        aria-label="Your name"
                      />
                      {inquiryErrors.name && <p className="mt-1 text-[0.68rem] text-red-600">{inquiryErrors.name}</p>}
                    </div>
                    <div>
                      <input
                        type="email"
                        value={inquiry.email}
                        onChange={(event) => setInquiry((current) => ({ ...current, email: event.target.value }))}
                        placeholder="Email address"
                        className={cn('field', inquiryErrors.email && 'border-red-400')}
                        aria-label="Email address"
                      />
                      {inquiryErrors.email && <p className="mt-1 text-[0.68rem] text-red-600">{inquiryErrors.email}</p>}
                    </div>
                    <input
                      value={inquiry.phone}
                      onChange={(event) => setInquiry((current) => ({ ...current, phone: event.target.value }))}
                      placeholder="Phone / WhatsApp (optional)"
                      className="field"
                      aria-label="Phone number"
                    />
                    <div>
                      <textarea
                        value={inquiry.message}
                        onChange={(event) => setInquiry((current) => ({ ...current, message: event.target.value }))}
                        placeholder={`Hello, I would like to know more about “${property.title}”.`}
                        className={cn('field min-h-[100px]', inquiryErrors.message && 'border-red-400')}
                        aria-label="Message"
                      />
                      {inquiryErrors.message && (
                        <p className="mt-1 text-[0.68rem] text-red-600">{inquiryErrors.message}</p>
                      )}
                    </div>
                    <button type="submit" disabled={sending} className="btn-primary w-full">
                      {sending ? 'Sending…' : 'Send inquiry'}
                    </button>
                    <p className="text-center text-[0.62rem] leading-5 text-charcoal/35">
                      By sending, you agree to be contacted about this listing. No account required.
                    </p>
                  </form>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setViewingError('');
                    setViewingOpen(true);
                  }}
                  className="btn-gold mt-3 w-full"
                >
                  <CalendarDays className="h-4 w-4" /> Request a viewing
                </button>
              </div>

              {property.isDemo && (
                <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-[0.68rem] leading-5 text-amber-900">
                  This is a seeded demonstration listing. Imagery is illustrative stock photography
                  and contact details are demo data.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <LiquidReveal as="section" className="mt-16 bg-sand/40 py-16">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="eyebrow">You may also like</span>
              <h2 className="mt-3 text-3xl text-forest-950">Similar places to consider.</h2>
            </div>
            <Link
              to={`/properties?category=${property.category?.slug || ''}`}
              className="hidden text-[0.68rem] font-bold uppercase tracking-[0.12em] text-gold-dark sm:block"
            >
              More in {property.category?.name || 'this category'} →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarLoading
              ? Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)
              : (similar || []).map((item) => <PropertyCard key={item.id} property={item} />)}
          </div>
          {!similarLoading && (!similar || similar.length === 0) && (
            <EmptyState
              className="mt-8"
              title="No similar listings yet"
              description="Explore the full catalogue while this collection grows."
              actionLabel="Browse properties"
              actionTo="/properties"
            />
          )}
        </div>
      </LiquidReveal>

      <Modal
        open={viewingOpen}
        onClose={() => setViewingOpen(false)}
        title="Request a viewing"
        description={`Suggest a time to visit “${property.title}”. The listing contact will confirm availability.`}
      >
        <form onSubmit={submitViewing} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="viewing-date">
                Preferred date
              </label>
              <input
                id="viewing-date"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={viewing.preferredDate}
                onChange={(event) => setViewing((current) => ({ ...current, preferredDate: event.target.value }))}
                className="field"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="viewing-time">
                Preferred time
              </label>
              <input
                id="viewing-time"
                type="time"
                value={viewing.preferredTime}
                onChange={(event) => setViewing((current) => ({ ...current, preferredTime: event.target.value }))}
                className="field"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="viewing-notes">
              Notes for the contact
            </label>
            <textarea
              id="viewing-notes"
              value={viewing.notes}
              onChange={(event) => setViewing((current) => ({ ...current, notes: event.target.value }))}
              placeholder="Anything they should know before the visit?"
              className="field min-h-[90px]"
            />
          </div>
          {!user && (
            <p className="rounded-xl bg-sand/60 px-3 py-2 text-[0.68rem] leading-5 text-charcoal/55">
              Sending as a guest. Add your name and email in the inquiry form above, or sign in first.
            </p>
          )}
          {viewingError && <p className="text-xs text-red-600">{viewingError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setViewingOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={viewingSending} className="btn-primary">
              {viewingSending ? 'Sending…' : 'Send request'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        title="Property photos"
        description={images.length ? `Photo ${activeImage + 1} of ${images.length} — illustrative unless supplied by the lister.` : undefined}
        size="xl"
      >
        {images.length > 0 && (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl bg-forest-950">
              <ImageWithFallback
                src={images[activeImage]?.url}
                alt={`${property.title} — photo ${activeImage + 1}`}
                className="aspect-[16/10] w-full"
                imgClassName="object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveImage((current) => (current - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-forest-950 shadow-card"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImage((current) => (current + 1) % images.length)}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 rotate-180 items-center justify-center rounded-full bg-cream/90 text-forest-950 shadow-card"
                    aria-label="Next photo"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {images.map((image, index) => (
                  <button
                    key={image.id || image.url}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cn(
                      'relative w-20 shrink-0 overflow-hidden rounded-lg border-2 transition',
                      index === activeImage ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'
                    )}
                    aria-label={`Show photo ${index + 1}`}
                  >
                    <ImageWithFallback src={image.url} alt="" className="aspect-[4/3] w-full" imgClassName="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="listing"
        targetId={property.id}
        title={t('property.report')}
      />
    </Page>
  );
}
