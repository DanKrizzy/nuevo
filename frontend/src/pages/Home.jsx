import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import Reveal, { RevealGroup, RevealItem } from '../components/motion/Reveal.jsx';
import Parallax, { HeroParallax } from '../components/motion/Parallax.jsx';
import CountUp from '../components/motion/CountUp.jsx';
import SearchBar from '../components/search/SearchBar.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import ImageWithFallback from '../components/ui/ImageWithFallback.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSiteSettings } from '../hooks/useSiteSettings.js';
import { propertiesApi } from '../services/index.js';
import { DESTINATION_FALLBACKS, IMAGES } from '../lib/images.js';
import { cn } from '../lib/utils.js';

const TRUST_POINTS = [
  {
    icon: FileCheck2,
    title: 'Documents, reviewed',
    body: 'Sellers can submit ownership documents for an internal review. The badge says what was checked — never more.',
  },
  {
    icon: MessageSquare,
    title: 'Conversations, direct',
    body: 'Ask the listing contact a question or request a viewing without creating an account. WhatsApp is one tap away.',
  },
  {
    icon: Globe2,
    title: 'Guidance from abroad',
    body: 'A clear path for diaspora buyers: shortlist remotely, ask better questions, and plan a visit with confidence.',
  },
];

const STEPS = [
  { number: '01', title: 'Search with context', body: 'Filter by neighbourhood, budget and property type — with honest demo labels on seeded listings.' },
  { number: '02', title: 'Ask and compare', body: 'Save a shortlist, contact the lister, and request a viewing. No lead resale, no invented reviews.' },
  { number: '03', title: 'Review before you commit', body: 'Use document status and KUBAKA guidance as a starting point, then confirm with the relevant authorities.' },
];

const COLLECTIONS = [
  {
    key: 'luxury',
    label: 'Signature',
    heading: 'Homes with a point of view',
    description: 'Architecturally considered residences across Kigali’s established neighbourhoods.',
    icon: Sparkles,
  },
  {
    key: 'affordable',
    label: 'Accessible',
    heading: 'Smart starts, sensible budgets',
    description: 'Practical homes and plots for first-time buyers and young families.',
    icon: Compass,
  },
  {
    key: 'land',
    label: 'Land',
    heading: 'Ground for what comes next',
    description: 'Residential and development plots with clear location context.',
    icon: MapPin,
  },
  {
    key: 'commercial',
    label: 'Commercial',
    heading: 'Space that works harder',
    description: 'Offices, mixed-use buildings and income-oriented assets.',
    icon: Building2,
  },
];

export default function Home() {
  const { data: home, loading, error, reload } = useApiData(propertiesApi.home);
  const { settings } = useSiteSettings();
  const [collection, setCollection] = useState('luxury');

  const activeCollection = COLLECTIONS.find((item) => item.key === collection) || COLLECTIONS[0];
  const collectionItems = home?.[collection] || [];
  const locations = home?.locations || [];
  const stats = home?.stats;

  return (
    <Page>
      <section className="relative min-h-[100svh] overflow-hidden bg-forest-950">
        <HeroParallax className="absolute inset-0">
          <img
            src={IMAGES.hero}
            alt="Contemporary residence in Rwanda with landscaped gardens"
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </HeroParallax>
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/75 via-forest-950/45 to-forest-950/90" />
        <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-forest-950/55 to-transparent lg:block" />
        <div className="imigongo-dark absolute inset-x-0 bottom-0 h-32 opacity-50" aria-hidden="true" />

        <div className="container-page relative flex min-h-[100svh] flex-col justify-end pb-12 pt-[calc(8rem+env(safe-area-inset-top))] sm:pb-16 lg:pb-20">
          <div className="max-w-4xl">
            <Reveal delay={0.05}>
              <span className="eyebrow eyebrow-light">
                {settings.hero_eyebrow?.trim() || 'Rwanda · considered real estate'}
              </span>
            </Reveal>
            <Reveal delay={0.12}>
              <h1 className="mt-6 max-w-3xl text-[2.75rem] leading-[1.02] text-cream sm:text-6xl lg:text-[4.6rem]">
                {settings.hero_headline?.trim() || 'Find a home that fits the life you’re building.'}
              </h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-xl text-sm leading-7 text-cream/70 sm:text-base sm:leading-8">
                {settings.hero_subheadline?.trim() ||
                  'Urugo brings together document-reviewed listings, clear location context and direct conversations — for buyers in Kigali and Rwandans investing from abroad.'}
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.28} className="mt-8 lg:mt-10">
            <SearchBar variant="hero" className="max-w-5xl" />
          </Reveal>

          <Reveal delay={0.36} className="mt-8">
            <div className="grid max-w-3xl grid-cols-2 gap-y-4 border-t border-cream/15 pt-5 sm:grid-cols-4">
              {[
                { label: 'Published demo listings', value: stats?.published, suffix: '' },
                { label: 'Locations', value: stats?.locations, suffix: '' },
                { label: 'Property categories', value: stats?.categories, suffix: '' },
                { label: 'Document-verified', value: stats?.verified, suffix: '' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="font-display text-2xl text-cream sm:text-3xl">
                    {typeof item.value === 'number' ? <CountUp value={item.value} /> : '—'}
                  </p>
                  <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-cream/45">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 max-w-2xl text-[0.65rem] leading-5 text-cream/35">
              {settings.demo_note?.trim() ||
                'Counts come from the seeded demonstration catalogue and should not be read as market statistics.'}{' '}
              {settings.verification_note?.trim() ||
                'Verification reflects an internal document review, not a title guarantee.'}
            </p>
          </Reveal>
        </div>
      </section>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <Reveal className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <span className="eyebrow">Why Urugo</span>
              <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl lg:text-[2.9rem]">
                A calmer marketplace, with clearer signals.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-charcoal/60">
                Property decisions carry weight. Urugo is designed to reduce noise: fewer, better
                presented listings, plain-language verification, and direct access to the person who
                knows the property.
              </p>
              <Link to="/about" className="btn-outline mt-7">
                Read our approach <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {TRUST_POINTS.map((point, index) => {
                const Icon = point.icon;
                return (
                  <Reveal
                    key={point.title}
                    delay={0.08 * index}
                    className="rounded-3xl border border-forest-900/10 bg-white/70 p-5 shadow-soft"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-gold-light">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-lg text-forest-950">{point.title}</h3>
                    <p className="mt-2 text-xs leading-6 text-charcoal/55">{point.body}</p>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-sand/40">
        <div className="container-page">
          <SectionHeading
            eyebrow="Featured"
            title="Homes worth slowing down for."
            description="A rotating edit from the demo catalogue — each listing shows its document status honestly."
            actionLabel="Browse all properties"
            actionTo="/properties"
          />

          <div className="mt-10">
            {error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {loading
                  ? Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)
                  : (home?.featured || []).map((property, index) => (
                      <PropertyCard key={property.id} property={property} priority={index === 0} />
                    ))}
              </div>
            )}
          </div>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <SectionHeading
            eyebrow="Places"
            title="Start with a place you know."
            description="From Kigali’s hillside neighbourhoods to the lake and the northern volcanoes."
            actionLabel="All locations"
            actionTo="/properties"
          />

          <RevealGroup className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(loading ? Array.from({ length: 8 }, () => null) : locations).map((location, index) => {
              if (!location) {
                return <div key={index} className="skeleton aspect-[4/5] rounded-3xl" />;
              }
              const image = location.imageUrl || DESTINATION_FALLBACKS[location.slug];
              return (
                <RevealItem key={location.id || location.slug}>
                  <Link
                    to={`/properties?location=${location.slug}`}
                    className="group relative block overflow-hidden rounded-3xl bg-forest-900"
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`${location.name}, Rwanda`}
                      className="aspect-[4/5] w-full"
                      imgClassName="transition-transform duration-[1100ms] group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-light">
                        {location.district || 'Rwanda'}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <h3 className="font-display text-2xl text-cream">{location.name}</h3>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/25 text-cream transition duration-300 group-hover:rotate-45 group-hover:bg-gold group-hover:text-forest-950">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-forest-950 text-cream">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow eyebrow-light">Collections</span>
              <h2 className="mt-4 text-3xl leading-[1.08] text-cream sm:text-4xl">
                Different briefs. One standard of care.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-cream/60">
                Switch between curated edits to see how Urugo presents homes, land and commercial
                space without flattening everything into the same feed.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {COLLECTIONS.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.key === collection;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCollection(tab.key)}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition',
                        active
                          ? 'border-gold bg-gold text-forest-950'
                          : 'border-cream/20 text-cream/60 hover:border-cream/40 hover:text-cream'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" /> {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 rounded-2xl border border-cream/10 bg-cream/5 p-5">
                <h3 className="font-display text-xl text-cream">{activeCollection.heading}</h3>
                <p className="mt-2 text-xs leading-6 text-cream/55">{activeCollection.description}</p>
                <Link
                  to={`/properties?${
                    collection === 'luxury'
                      ? 'isLuxury=true'
                      : collection === 'affordable'
                        ? 'isAffordable=true'
                        : `category=${collection}`
                  }`}
                  className="mt-4 inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-light"
                >
                  Explore the edit <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2">
              {loading
                ? Array.from({ length: 2 }, (_, index) => (
                    <div key={index} className="skeleton aspect-[4/5] rounded-3xl opacity-20" />
                  ))
                : collectionItems.slice(0, 2).map((property, index) => (
                    <Reveal key={property.id} delay={index * 0.08}>
                      <Link to={`/properties/${property.slug}`} className="group block">
                        <div className="relative overflow-hidden rounded-3xl">
                          <ImageWithFallback
                            src={property.coverImage}
                            alt={property.title}
                            className="aspect-[4/5] w-full"
                            imgClassName="transition-transform duration-[1100ms] group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/10 to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 p-5">
                            <p
                              className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-gold-light"
                              data-no-translate
                            >
                              {property.category?.name} · {property.location?.name}
                            </p>
                            <h3
                              className="mt-2 line-clamp-2 font-display text-xl leading-snug text-cream"
                              data-no-translate
                            >
                              {property.title}
                            </h3>
                            <p className="mt-2 text-xs text-cream/60" data-no-translate>
                              {property.neighborhood}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </Reveal>
                  ))}
              {!loading && collectionItems.length === 0 && (
                <div className="sm:col-span-2 rounded-3xl border border-dashed border-cream/20 p-10 text-center text-sm text-cream/50">
                  This collection has no demo listings yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-[2.5rem]">
              <Parallax speed={40}>
                <img
                  src={IMAGES.interior}
                  alt="Warm, considered living room interior"
                  className="aspect-[4/5] w-full scale-110 object-cover sm:aspect-[5/6]"
                  loading="lazy"
                />
              </Parallax>
            </div>
            <div className="absolute -bottom-6 -right-2 w-56 rounded-3xl border border-forest-900/10 bg-cream p-5 shadow-card sm:right-6">
              <div className="flex items-center gap-2 text-emerald-800">
                <BadgeCheck className="h-5 w-5" />
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em]">
                  Documents reviewed
                </span>
              </div>
              <p className="mt-2 text-xs leading-6 text-charcoal/55">
                The badge describes our internal review. It is not a government certification.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <span className="eyebrow">Verification, explained</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl">
              Honest signals beat confident claims.
            </h2>
            <p className="mt-5 text-sm leading-7 text-charcoal/60">
              Anyone can publish a listing. We would rather tell you exactly what has been checked,
              what remains the buyer’s responsibility, and where to confirm the rest.
            </p>

            <div className="mt-7 space-y-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'What the badge means',
                  body: 'Ownership or identity documents were uploaded and reviewed by an Urugo admin.',
                },
                {
                  icon: FileCheck2,
                  title: 'What it does not mean',
                  body: 'It is not a title search, valuation, structural survey, or government guarantee.',
                },
                {
                  icon: CheckCircle2,
                  title: 'What you should still do',
                  body: 'Confirm title and approvals with RHA, the district land office, and a qualified professional.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4 rounded-2xl border border-forest-900/10 bg-white/60 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-forest-950">{item.title}</p>
                      <p className="mt-1 text-xs leading-6 text-charcoal/55">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary btn-sm">
                How Urugo works
              </Link>
              <Link to="/kubaka" className="btn-outline btn-sm">
                KUBAKA guidance
              </Link>
            </div>
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="relative overflow-hidden bg-forest-900 py-16 text-cream sm:py-20">
        <div className="absolute inset-0">
          <img src={IMAGES.invest} alt="" className="h-full w-full object-cover opacity-25" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-900/40" />
        </div>
        <div className="container-page relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <span className="eyebrow eyebrow-light">Invest from abroad</span>
            <h2 className="mt-4 max-w-2xl text-3xl leading-[1.08] text-cream sm:text-4xl">
              Distance shouldn’t mean guesswork.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-cream/65">
              A structured remote process for diaspora buyers: shortlist with honest media, ask
              property-specific questions, and plan a visit around the things that actually need eyes
              on them.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/invest" className="btn-gold">
                Explore the remote process <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-light">
                Ask a question
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { icon: Globe2, text: 'Time-zone friendly messaging' },
              { icon: TrendingUp, text: 'Neighbourhood context, not hype' },
              { icon: FileCheck2, text: 'A clear document checklist' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="flex items-center gap-3 rounded-2xl border border-cream/10 bg-cream/5 px-4 py-3">
                  <Icon className="h-4 w-4 text-gold-light" />
                  <span className="text-xs text-cream/70">{item.text}</span>
                </div>
              );
            })}
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-sand/35">
        <div className="container-page">
          <SectionHeading
            eyebrow="Before you build"
            title="KUBAKA, translated into plain steps."
            description="Rwanda’s building permit process, summarised for early planning — with a clear reminder that only the authorities can confirm requirements."
            actionLabel="Open the KUBAKA guide"
            actionTo="/kubaka"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal
                key={step.number}
                delay={index * 0.08}
                className="relative overflow-hidden rounded-3xl border border-forest-900/10 bg-white/70 p-6 shadow-soft"
              >
                <span className="font-display text-5xl text-gold/30">{step.number}</span>
                <h3 className="mt-3 text-xl text-forest-950">{step.title}</h3>
                <p className="mt-2 text-xs leading-6 text-charcoal/55">{step.body}</p>
                {index < STEPS.length - 1 && (
                  <span className="absolute right-5 top-6 text-2xl text-forest-900/10" aria-hidden="true">
                    →
                  </span>
                )}
              </Reveal>
            ))}
          </div>
          <p className="mt-5 text-[0.68rem] leading-6 text-charcoal/40">
            KUBAKA guidance on Urugo is preliminary and educational. Confirm all requirements at{' '}
            <a
              href="https://kubaka.gov.rw/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-forest-800 underline underline-offset-4"
            >
              kubaka.gov.rw
            </a>{' '}
            and{' '}
            <a
              href="https://www.rha.gov.rw/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-forest-800 underline underline-offset-4"
            >
              rha.gov.rw
            </a>
            .
          </p>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <Reveal className="overflow-hidden rounded-[2.5rem] bg-forest-950">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
              <div className="p-8 sm:p-12 lg:p-14">
                <span className="eyebrow eyebrow-light">List with Urugo</span>
                <h2 className="mt-4 max-w-lg text-3xl leading-[1.08] text-cream sm:text-4xl">
                  Present your property the way it deserves.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-cream/60">
                  Owners and approved agents can publish a listing, upload private documents for
                  review, and manage inquiries and viewing requests from one calm workspace.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/register?role=owner" className="btn-gold">
                    Start a listing <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/contact" className="btn-light">
                    Talk to the team
                  </Link>
                </div>
                <p className="mt-5 text-[0.68rem] leading-6 text-cream/35">
                  Demo workspace: seeded accounts are provided in the README. New listings begin as
                  drafts until submitted for review.
                </p>
              </div>
              <div className="relative min-h-64">
                <img
                  src={IMAGES.heroAlt}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/20 to-transparent" />
              </div>
            </div>
          </Reveal>
        </div>
      </LiquidReveal>
    </Page>
  );
}
