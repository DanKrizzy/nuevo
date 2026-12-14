import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { cn, initials } from '../../lib/utils.js';

const NAV_LINKS = [
  { labelKey: 'common.forSale', to: '/properties?listingType=sale' },
  { labelKey: 'common.forRent', to: '/properties?listingType=rent' },
  { labelKey: 'nav.discover', to: '/discover' },
  { labelKey: 'nav.agents', to: '/agents' },
  { labelKey: 'nav.invest', to: '/invest' },
  { label: 'KUBAKA', to: '/kubaka' },
  { labelKey: 'nav.about', to: '/about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, logout, isAdmin, canList } = useAuth();
  const { count } = useFavorites();
  const { toast } = useToast();
  const { t } = useLanguage();

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const dashboardPath = isAdmin ? '/dashboard/admin' : canList ? '/dashboard/agent' : '/dashboard/buyer';

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMenuOpen(false);
    toast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-all duration-500',
        transparent
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-forest-900/10 bg-cream/92 shadow-[0_10px_40px_-30px_rgba(11,36,29,0.5)] backdrop-blur-xl'
      )}
    >
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Logo light={transparent} compact />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.labelKey || link.label}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition',
                  transparent
                    ? 'text-cream/80 hover:bg-cream/10 hover:text-cream'
                    : 'text-charcoal/70 hover:bg-forest-900/5 hover:text-forest-950',
                  isActive && (transparent ? 'bg-cream/10 text-cream' : 'bg-forest-900/5 text-forest-950')
                )
              }
            >
              {link.labelKey ? t(link.labelKey) : link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden xl:inline-flex" tone={transparent ? 'dark' : 'light'} />
          <ThemeToggle tone={transparent ? 'dark' : 'light'} />
          <Link
            to="/properties"
            className={cn(
              'hidden h-10 items-center gap-2 rounded-full px-4 text-[0.8rem] font-semibold transition sm:inline-flex',
              transparent
                ? 'text-cream/85 hover:bg-cream/10 hover:text-cream'
                : 'text-charcoal/70 hover:bg-forest-900/5 hover:text-forest-950'
            )}
          >
            {t('common.search')}
          </Link>

          <Link
            to={user ? '/dashboard/saved' : '/login'}
            className={cn(
              'relative flex h-10 w-10 items-center justify-center rounded-full border transition',
              transparent
                ? 'border-cream/25 text-cream/85 hover:bg-cream/10'
                : 'border-forest-900/10 text-charcoal/65 hover:bg-white hover:text-forest-950'
            )}
            aria-label="Saved properties"
          >
            <Heart className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.58rem] font-bold text-forest-950">
                {count}
              </span>
            )}
          </Link>

          {!loading && user ? (
            <div className="relative hidden md:block" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className={cn(
                  'flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition',
                  transparent
                    ? 'border-cream/25 bg-cream/10 text-cream hover:bg-cream/15'
                    : 'border-forest-900/10 bg-white/70 text-forest-950 hover:border-forest-900/25'
                )}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-[0.7rem] font-bold text-cream">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials(user.firstName, user.lastName)
                  )}
                </span>
                <span className="max-w-24 truncate text-xs font-semibold">{user.firstName}</span>
                <ChevronDown className={cn('h-3.5 w-3.5 transition', accountOpen && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    role="menu"
                    className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-forest-900/10 bg-cream p-2 shadow-card"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-xs text-charcoal/50">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-forest-900/5 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-forest-800">
                        {user.role}
                        {user.role === 'agent' && user.agentStatus !== 'approved'
                          ? ` · ${user.agentStatus}`
                          : ''}
                      </span>
                    </div>
                    <div className="my-1 h-px bg-forest-900/10" />
                    <Link
                      to={dashboardPath}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-charcoal/75 transition hover:bg-forest-900/5 hover:text-forest-950"
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    {canList && (
                      <Link
                        to="/dashboard/agent/properties/new"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-charcoal/75 transition hover:bg-forest-900/5 hover:text-forest-950"
                      >
                        <Plus className="h-4 w-4" /> Add a listing
                      </Link>
                    )}
                    <Link
                      to="/dashboard/settings"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-charcoal/75 transition hover:bg-forest-900/5 hover:text-forest-950"
                    >
                      <Settings className="h-4 w-4" /> Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className={cn(
                'hidden items-center gap-2 rounded-full px-4 py-2 text-[0.8rem] font-semibold transition md:inline-flex',
                transparent ? 'text-cream/85 hover:bg-cream/10' : 'text-charcoal/70 hover:bg-forest-900/5'
              )}
            >
              <UserRound className="h-4 w-4" /> {t('nav.login')}
            </Link>
          )}

          <Link
            to={user && canList ? '/dashboard/agent/properties/new' : '/register?role=owner'}
            className="btn-gold btn-sm hidden md:inline-flex"
          >
            <Plus className="h-3.5 w-3.5" /> List property
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full border transition lg:hidden',
              transparent
                ? 'border-cream/30 text-cream hover:bg-cream/10'
                : 'border-forest-900/10 text-forest-950 hover:bg-white'
            )}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full z-40 flex h-[calc(100dvh_-_5rem_-_env(safe-area-inset-top))] flex-col overflow-hidden border-t border-forest-900/10 bg-cream px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-6 lg:hidden"
          >
            <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain" aria-label="Mobile">
              {NAV_LINKS.map((link, index) => (
                <motion.div
                  key={link.labelKey || link.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index }}
                >
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between border-b border-forest-900/10 py-4 font-display text-2xl transition',
                        isActive ? 'text-gold-dark' : 'text-forest-950 hover:text-gold-dark'
                      )
                    }
                  >
                    {link.labelKey ? t(link.labelKey) : link.label}
                    <span aria-hidden="true" className="text-base text-charcoal/30">
                      →
                    </span>
                  </NavLink>
                </motion.div>
              ))}
              <p className="mt-8 shrink-0 border-t border-forest-900/10 pt-4 text-xs leading-6 text-charcoal/45">
                Urugo is a demonstration marketplace. Seeded listings are illustrative and clearly marked.
              </p>
            </nav>

            <div className="mt-6 flex shrink-0 items-center gap-2">
              <LanguageSwitcher className="inline-flex" />
              <ThemeToggle />
            </div>

            <div className="mt-4 grid shrink-0 gap-2">
              {user ? (
                <>
                  <Link to={dashboardPath} className="btn-primary w-full">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {canList && (
                    <Link to="/dashboard/agent/properties/new" className="btn-gold w-full">
                      <Plus className="h-4 w-4" /> List property
                    </Link>
                  )}
                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-forest-900/10 bg-white/60 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-xs text-charcoal/50">{user.email}</p>
                    </div>
                    <button type="button" onClick={handleLogout} className="btn-ghost btn-sm text-red-700">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-primary btn-silk w-full">
                    <UserRound className="h-4 w-4" /> Sign in
                  </Link>
                  <Link to="/register" className="btn-gold btn-silk w-full">
                    Create an account
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
