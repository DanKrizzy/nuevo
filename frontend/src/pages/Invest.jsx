import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  FileSearch,
  Globe2,
  Handshake,
  Landmark,
  MapPin,
  MessageSquare,
  Plane,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import Parallax from '../components/motion/Parallax.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import PropertyCard, { PropertyCardSkeleton } from '../components/property/PropertyCard.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getApiError } from '../services/api.js';
import { inquiriesApi, propertiesApi } from '../services/index.js';
import { IMAGES } from '../lib/images.js';
import { cn, fullName } from '../lib/utils.js';

const STAGES = [
  {
    icon: FileSearch,
    title: 'Shortlist remotely',
    body: 'Compare neighbourhoods, property types and document status from the demo catalogue. Ask for the specific photos or details you need.',
  },
  {
    icon: MessageSquare,
    title: 'Ask property-specific questions',
    body: 'Message the listing contact directly. Questions about boundaries, access, utilities and title status belong in writing before any deposit.',
  },
  {
    icon: CalendarCheck2,
    title: 'Plan the visit around facts',
    body: 'Use a trip to verify what screens cannot: boundaries, drainage, access roads, neighbours and the condition of the structure.',
  },
  {
    icon: Handshake,
    title: 'Close with local professionals',
    body: 'Engage a lawyer, surveyor and valuer to run title, boundary and structural checks. Urugo does not replace those roles.',
  },
];

const CONSIDERATIONS = [
  {
    icon: Landmark,
    title: 'Title and ownership',
    body: 'Ask for the land title or ownership documentation and have it checked independently before paying a deposit.',
  },
  {
    icon: MapPin,
    title: 'Location reality',
    body: 'Road access, drainage and future development can matter more than finishes. Visit at different times of day.',
  },
  {
    icon: TrendingUp,
    title: 'Costs beyond price',
    body: 'Budget for transfer costs, professional fees, utility connections, renovations and construction approvals.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear decision limits',
    body: 'Urugo’s document review is internal. It is not a valuation, title search, survey or government guarantee.',
  },
];

export default function Invest() {
  usePageTitle('Invest from abroad');
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: showcase, loading } = useApiData(
    () => propertiesApi.list({ isLuxury: 'true', limit: 3, sort: 'price_desc' }),
    []
  );
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: 'I am interested in investing in Rwanda and would like guidance on the remote process.',
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    const next = {};
    if (!form.name.trim()) next.name = 'Please add your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email.';
    if (form.message.trim().length < 15) next.message = 'Tell us a little more about your plans.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setSending(true);
    try {
      const response = await inquiriesApi.create({
        ...form,
        name: user ? fullName(user) : form.name,
        type: 'investment',
        source: 'invest-page',
      });
      toast(response?.message || 'Your message has been received.', 'success');
      setSent(true);
      setForm((current) => ({ ...current, message: '' }));
    } catch (err) {
      const parsed = getApiError(err);
      setErrors(parsed.errors);
      toast(parsed.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <Page>
      <section className="relative overflow-hidden bg-forest-950 pb-20 pt-36 text-cream sm:pb-24 sm:pt-40">
        <div className="absolute inset-0">
          <img src={IMAGES.invest} alt="" className="h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/90 to-forest-950/40" />
        </div>
        <div className="imigongo-dark absolute inset-x-0 bottom-0 h-24 opacity-40" aria-hidden="true" />
        <div className="container-page relative">
          <Reveal className="max-w-3xl">
            <span className="eyebrow eyebrow-light">Invest from abroad</span>
            <h1 className="mt-5 text-4xl leading-[1.04] text-cream sm:text-5xl lg:text-6xl">
              A remote process built on questions, not promises.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-8 text-cream/65 sm:text-base">
              For Rwandans and friends of Rwanda buying from abroad, distance creates both
              opportunity and risk. Urugo helps you shortlist thoughtfully, ask precise questions and
              plan verification — without pretending a website can replace local due diligence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#invest-form" className="btn-gold">
                Start a conversation <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/properties" className="btn-light">
                Browse properties
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <SectionHeading
            eyebrow="The remote path"
            title="Four stages, with clear limits."
            description="A practical sequence for buying or building from another country — each stage ends with a decision you can document."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {STAGES.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <Reveal
                  key={stage.title}
                  delay={index * 0.07}
                  className="relative rounded-3xl border border-forest-900/10 bg-white/70 p-6 shadow-soft"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-gold-light">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold-dark">
                    Stage 0{index + 1}
                  </p>
                  <h3 className="mt-1 text-xl text-forest-950">{stage.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-charcoal/55">{stage.body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-sand/40">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-[2.5rem]">
              <Parallax speed={40}>
                <img
                  src={IMAGES.villa}
                  alt="Contemporary villa with outdoor space"
                  className="aspect-[4/5] w-full scale-110 object-cover"
                  loading="lazy"
                />
              </Parallax>
            </div>
            <div className="absolute -bottom-6 left-4 max-w-xs rounded-3xl border border-forest-900/10 bg-cream p-5 shadow-card sm:left-8">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-gold-dark" />
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest-900">
                  Time-zone friendly
                </p>
              </div>
              <p className="mt-2 text-xs leading-6 text-charcoal/55">
                Message in writing, receive a documented reply, and keep the thread in one place.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <span className="eyebrow">Before you commit</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl">
              What careful buyers check.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-charcoal/60">
              The most valuable thing a remote buyer can do is slow the process down in the right
              places. These are the areas where independent, local verification matters most.
            </p>
            <div className="mt-7 space-y-4">
              {CONSIDERATIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4 rounded-2xl border border-forest-900/10 bg-white/65 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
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
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <SectionHeading
            eyebrow="The collection"
            title="Signature properties to study."
            description="Use these demo listings to practise the process: read the document status, ask precise questions, and compare locations."
            actionLabel="See all properties"
            actionTo="/properties"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)
              : (showcase?.data || []).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
          </div>
          {!loading && !showcase?.data?.length && (
            <p className="mt-8 rounded-2xl border border-dashed border-forest-900/15 p-6 text-center text-sm text-charcoal/50">
              Start the API and seed script to load the signature collection.
            </p>
          )}
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" id="invest-form" className="section bg-forest-950 text-cream">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow eyebrow-light">Talk to Urugo</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-cream sm:text-4xl">
              Tell us what you’re planning.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-cream/60">
              Share your budget range, preferred locations and timeline. We will respond with
              practical next steps and point you to the right verification channels. This is guidance,
              not financial or legal advice.
            </p>
            <div className="mt-7 space-y-3 text-xs text-cream/55">
              {[
                { icon: Plane, text: 'Planning a verification trip' },
                { icon: BadgeCheck, text: 'Comparing document status honestly' },
                { icon: ShieldCheck, text: 'Knowing when to bring in a lawyer or surveyor' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <p key={item.text} className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-gold-light" /> {item.text}
                  </p>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            {sent ? (
              <div className="rounded-3xl border border-cream/15 bg-cream/5 p-8 text-center">
                <BadgeCheck className="mx-auto h-10 w-10 text-gold-light" />
                <h3 className="mt-4 font-display text-2xl text-cream">Message received</h3>
                <p className="mt-2 text-sm leading-7 text-cream/60">
                  We’ll follow up using the details you provided. For urgent questions, use the contact
                  page.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-light mt-6">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="rounded-3xl border border-cream/15 bg-cream/5 p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label text-cream/50" htmlFor="invest-name">
                      Name
                    </label>
                    <input
                      id="invest-name"
                      value={form.name}
                      onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                      className={cn('field bg-cream/95', errors.name && 'border-red-400')}
                      placeholder="Your name"
                    />
                    {errors.name && <p className="mt-1 text-[0.68rem] text-red-300">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="label text-cream/50" htmlFor="invest-phone">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="invest-phone"
                      value={form.phone}
                      onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                      className="field bg-cream/95"
                      placeholder="Optional"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="label text-cream/50" htmlFor="invest-email">
                    Email
                  </label>
                  <input
                    id="invest-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    className={cn('field bg-cream/95', errors.email && 'border-red-400')}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="mt-1 text-[0.68rem] text-red-300">{errors.email}</p>}
                </div>
                <div className="mt-4">
                  <label className="label text-cream/50" htmlFor="invest-message">
                    Your plans
                  </label>
                  <textarea
                    id="invest-message"
                    value={form.message}
                    onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                    className={cn('field min-h-[130px] bg-cream/95', errors.message && 'border-red-400')}
                  />
                  {errors.message && <p className="mt-1 text-[0.68rem] text-red-300">{errors.message}</p>}
                </div>
                <button type="submit" disabled={sending} className="btn-gold mt-5 w-full">
                  {sending ? 'Sending…' : 'Send your brief'}
                </button>
                <p className="mt-3 text-center text-[0.62rem] leading-5 text-cream/35">
                  This form creates a demo inquiry record. Do not send sensitive financial or identity
                  documents.
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </LiquidReveal>
    </Page>
  );
}
