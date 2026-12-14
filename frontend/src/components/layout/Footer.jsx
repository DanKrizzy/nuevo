import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { useSiteSettings } from '../../hooks/useSiteSettings.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { openAssistant } from '../../lib/assistant.js';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Homes for sale', to: '/properties?listingType=sale' },
      { label: 'Homes for rent', to: '/properties?listingType=rent' },
      { label: 'Land & plots', to: '/properties?category=land' },
      { label: 'Commercial', to: '/properties?category=commercial' },
      { label: 'New developments', to: '/properties?category=new-development' },
      { label: 'Describe your ideal home', to: '/discover' },
      { label: 'Compare homes', to: '/compare' },
    ],
  },
  {
    title: 'Urugo',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Find an agent', to: '/agents' },
      { label: 'Invest from abroad', to: '/invest' },
      { label: 'KUBAKA guidance', to: '/kubaka' },
      { label: 'Premium seller tools', to: '/premium' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create an account', to: '/register' },
      { label: 'List your property', to: '/register?role=owner' },
      { label: 'Saved homes', to: '/dashboard/saved' },
      { label: 'Favourite agents', to: '/dashboard/favorite-agents' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
    ],
  },
];

export default function Footer() {
  const { settings } = useSiteSettings();
  const { t } = useLanguage();
  const contactEmail = settings.contact_email?.trim();
  const contactPhone = settings.contact_phone?.trim();

  return (
    <footer className="relative overflow-hidden bg-forest-950 text-cream">
      <div className="imigongo-dark absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative">
        <div className="container-page grid gap-12 py-16 md:grid-cols-[1.3fr_repeat(3,1fr)] md:py-20">
          <div className="max-w-sm">
            <Logo light />
            <p className="mt-5 text-sm leading-7 text-cream/60">
              A calmer, clearer way to find a home in Rwanda — with honest verification language,
              real market context, and guidance for buyers investing from abroad.
            </p>
            <div className="mt-6 space-y-2 text-sm text-cream/60">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" /> Kigali, Rwanda
              </p>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2 transition hover:text-cream"
                >
                  <Mail className="h-4 w-4 text-gold" /> {contactEmail}
                </a>
              ) : (
                <Link to="/contact" className="flex items-center gap-2 transition hover:text-cream">
                  <Mail className="h-4 w-4 text-gold" /> Send us a message
                </Link>
              )}
              {contactPhone && (
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 transition hover:text-cream"
                >
                  <Phone className="h-4 w-4 text-gold" /> {contactPhone}
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => openAssistant()}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold-light transition hover:border-gold/60 hover:bg-gold/15"
            >
              <Sparkles className="h-3.5 w-3.5" /> {t('assistant.open')}
            </button>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-gold-light">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1.5 text-sm text-cream/60 transition hover:text-cream"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-cream/10">
          <div className="container-page flex flex-col gap-4 py-6 text-xs leading-6 text-cream/40 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Urugo. Built as a demonstration real estate marketplace.</p>
            <div className="max-w-2xl space-y-1 md:text-right">
              <p>
                {settings.verification_note?.trim() ||
                  'Verification badges reflect an internal document-review workflow, not a government guarantee.'}{' '}
                Photography is illustrative: Unsplash, Pexels and Wikimedia Commons.
              </p>
              <p>
                Nearby-place information © OpenStreetMap contributors, available under the ODbL licence.
              </p>
              <p className="flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
                <Link to="/privacy" className="transition hover:text-cream/70">
                  Privacy
                </Link>
                <Link to="/terms" className="transition hover:text-cream/70">
                  Terms
                </Link>
                <Link to="/premium" className="transition hover:text-cream/70">
                  Seller plans
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
