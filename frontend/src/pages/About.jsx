import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  BookOpen,
  Building2,
  Compass,
  FileSearch,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import LiquidReveal from '../components/motion/LiquidReveal.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { IMAGES } from '../lib/images.js';

const PRINCIPLES = [
  {
    icon: Compass,
    title: 'Place over volume',
    body: 'A smaller catalogue, presented with context, is more useful than an endless feed of lookalike listings.',
  },
  {
    icon: ShieldCheck,
    title: 'Plain verification language',
    body: 'We describe exactly what has been reviewed. We do not imply government endorsement or guaranteed title.',
  },
  {
    icon: HeartHandshake,
    title: 'Direct human contact',
    body: 'Inquiries go to the listing contact. We do not sell leads, invent reviews or manufacture urgency.',
  },
  {
    icon: BookOpen,
    title: 'Useful guidance',
    body: 'KUBAKA and investment guidance is written to help you ask better questions — not to replace professionals.',
  },
];

const FAQS = [
  {
    q: 'Is Urugo a licensed real estate agency?',
    a: 'This project is a demonstration marketplace, not a licensed brokerage. It is built to show how a transparent listing and verification workflow could operate. Always engage qualified local professionals for a real transaction.',
  },
  {
    q: 'What does the verified badge mean?',
    a: 'It means the listing owner or agent submitted documents and an Urugo administrator reviewed them within this demo workflow. It is not a title search, valuation, structural survey or government certification.',
  },
  {
    q: 'Why are some listings labelled “Demo listing”?',
    a: 'Seeded listings use illustrative stock photography and demonstration contact data. The label prevents demo content from being mistaken for a real property on the market.',
  },
  {
    q: 'Can I use Urugo from outside Rwanda?',
    a: 'Yes. The Invest from Abroad section is designed around remote shortlisting, written questions and a verification visit. It does not remove the need for independent legal and technical checks.',
  },
  {
    q: 'How are documents handled?',
    a: 'Uploaded documents are stored privately and are only accessible to the uploader, the listing owner/agent and administrators. Public pages show only a summary of document categories and review status.',
  },
];

export default function About() {
  usePageTitle('About');
  return (
    <Page>
      <section className="relative overflow-hidden bg-forest-950 pb-20 pt-36 text-cream sm:pb-24 sm:pt-40">
        <div className="absolute inset-0">
          <img src={IMAGES.city} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/90 to-forest-950/45" />
        </div>
        <div className="container-page relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <Reveal>
            <span className="eyebrow eyebrow-light">About Urugo</span>
            <h1 className="mt-5 max-w-3xl text-4xl leading-[1.04] text-cream sm:text-5xl lg:text-6xl">
              A home search that respects your attention.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-8 text-cream/65 sm:text-base">
              Urugo means “home” in Kinyarwanda. This project explores a calmer, more honest way to
              present property in Rwanda: fewer claims, better context, and a clear line between what
              has been checked and what remains your responsibility.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-3xl border border-cream/15 bg-cream/5 p-6 backdrop-blur">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-light">
              What this is
            </p>
            <p className="mt-3 text-sm leading-7 text-cream/65">
              A full-stack demonstration marketplace with real search, accounts, listings, document
              review, inquiries and dashboards. Seed data is clearly labelled. Photography is
              illustrative.
            </p>
            <Link to="/properties" className="btn-gold btn-sm mt-5">
              Explore the catalogue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        </div>
      </section>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page">
          <SectionHeading
            eyebrow="Our stance"
            title="Clarity is the feature."
            description="Real estate is full of confident language. Urugo is built around the opposite instinct: say what you know, show what you checked, and make the next step obvious."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {PRINCIPLES.map((principle, index) => {
              const Icon = principle.icon;
              return (
                <Reveal
                  key={principle.title}
                  delay={index * 0.07}
                  className="rounded-3xl border border-forest-900/10 bg-white/70 p-6 shadow-soft"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-gold-light">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xl text-forest-950">{principle.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-charcoal/55">{principle.body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" id="verification" className="section scroll-mt-28 bg-sand/40">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow">Verification</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl">
              What the badge actually says.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-charcoal/60">
              A verification badge is only useful if its limits are stated. Here is the complete
              meaning of the workflow in this demo.
            </p>
            <div className="mt-6 overflow-hidden rounded-3xl border border-forest-900/10">
              <img
                src={IMAGES.interior}
                alt="Considered residential interior"
                className="aspect-[16/10] w-full object-cover"
                loading="lazy"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-emerald-700" />
                  <h3 className="text-lg text-forest-950">What it means</h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-6 text-charcoal/60">
                  {[
                    'The lister submitted at least one ownership or identity document.',
                    'An administrator reviewed the files inside this workflow.',
                    'The listing displays the current document status honestly.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5">
                <div className="flex items-center gap-2">
                  <Ban className="h-5 w-5 text-red-700" />
                  <h3 className="text-lg text-forest-950">What it does not mean</h3>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-6 text-charcoal/60">
                  {[
                    'A title search by RHA or the district land office.',
                    'A valuation, survey, structural inspection or construction approval.',
                    'A government licence, endorsement or guarantee of the transaction.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-forest-900/10 bg-white/70 p-5">
                <div className="flex items-center gap-2">
                  <FileSearch className="h-5 w-5 text-gold-dark" />
                  <h3 className="text-lg text-forest-950">What you should still do</h3>
                </div>
                <p className="mt-2 text-xs leading-6 text-charcoal/55">
                  Confirm title and boundaries with the relevant authorities, engage a lawyer for the
                  transaction, and arrange an independent survey or valuation before committing funds.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href="https://www.rha.gov.rw/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline btn-sm"
                  >
                    RHA
                  </a>
                  <a
                    href="https://kubaka.gov.rw/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline btn-sm"
                  >
                    KUBAKA
                  </a>
                  <Link to="/kubaka" className="btn-ghost btn-sm">
                    Read the guide
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="section bg-cream">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow">Questions</span>
            <h2 className="mt-4 text-3xl leading-[1.08] text-forest-950 sm:text-4xl">
              Straight answers.
            </h2>
            <p className="mt-4 text-sm leading-7 text-charcoal/55">
              If something is still unclear, send a message. We would rather explain a limitation than
              oversell a feature.
            </p>
            <Link to="/contact" className="btn-primary mt-6">
              Contact Urugo <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="divide-y divide-forest-900/10 rounded-3xl border border-forest-900/10 bg-white/60">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-forest-950">
                  {faq.q}
                  <span className="text-lg text-gold-dark transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-xs leading-6 text-charcoal/60">{faq.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </LiquidReveal>

      <LiquidReveal as="section" className="bg-forest-900 py-14 text-cream">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream/10 text-gold-light">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl">Built for the way Rwanda actually buys.</h2>
              <p className="mt-1 max-w-2xl text-xs leading-6 text-cream/55">
                Neighbourhood context, document awareness and diaspora-friendly communication — in one
                considered workspace.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/invest" className="btn-light btn-sm">
              <Sparkles className="h-3.5 w-3.5" /> Invest from abroad
            </Link>
            <Link to="/register" className="btn-gold btn-silk btn-sm">
              Create an account
            </Link>
          </div>
        </div>
      </LiquidReveal>
    </Page>
  );
}
