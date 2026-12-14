import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  Building2,
  CalendarDays,
  Crown,
  Flag,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { openAssistant } from '../../lib/assistant.js';
import { notificationsApi } from '../../services/index.js';
import { cn, initials } from '../../lib/utils.js';

const BUYER_LINKS = [
  { label: 'Buyer overview', to: '/dashboard/buyer', icon: LayoutDashboard, end: true },
  { label: 'Saved homes', to: '/dashboard/saved', icon: Heart },
  { label: 'Favourite agents', to: '/dashboard/favorite-agents', icon: UserRound },
  { label: 'My inquiries', to: '/dashboard/inquiries', icon: MessageSquare },
  { label: 'My viewings', to: '/dashboard/viewings', icon: CalendarDays },
];

const SELLER_LINKS = [
  { label: 'Seller overview', to: '/dashboard/agent', icon: Building2, end: true },
  { label: 'My listings', to: '/dashboard/agent/properties', icon: Home },
  { label: 'Add a listing', to: '/dashboard/agent/properties/new', icon: PlusCircle },
  { label: 'Verification', to: '/dashboard/agent/verification', icon: ShieldCheck },
  { label: 'Received inquiries', to: '/dashboard/agent/inquiries', icon: MessageSquare },
  { label: 'Viewing requests', to: '/dashboard/agent/appointments', icon: CalendarDays },
  { label: 'Premium seller tools', to: '/premium', icon: Crown },
];

const ADMIN_LINKS = [
  { label: 'Admin overview', to: '/dashboard/admin', icon: LayoutDashboard, end: true },
  { label: 'Users & agents', to: '/dashboard/admin/users', icon: Users },
  { label: 'Listings', to: '/dashboard/admin/properties', icon: Home },
  { label: 'Verification queue', to: '/dashboard/admin/verification', icon: ShieldCheck },
  { label: 'Reports & reviews', to: '/dashboard/admin/moderation', icon: Flag },
  { label: 'Testimonials', to: '/dashboard/admin/testimonials', icon: Star },
  { label: 'Site settings', to: '/dashboard/admin/settings', icon: SlidersHorizontal },
];

const ACCOUNT_LINKS = [
  { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
  { label: 'Account settings', to: '/dashboard/settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout, isAdmin, canList } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    let active = true;
    if (!user) return undefined;
    notificationsApi
      .list()
      .then((data) => {
        if (active) setUnread(data.unread || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

  const workspaceLinks = useMemo(() => {
    if (isAdmin) return ADMIN_LINKS;
    if (canList) return SELLER_LINKS;
    return BUYER_LINKS;
  }, [isAdmin, canList]);

  const handleLogout = () => {
    logout();
    toast('You have been signed out.', 'info');
    navigate('/');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)]">
      <div className="flex h-20 shrink-0 items-center justify-between px-6">
        <Logo light compact />
        <button
          type="button"
          className="rounded-full p-2 text-cream/60 hover:bg-cream/10 hover:text-cream lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close dashboard menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <p className="px-3 pb-2 text-[0.6rem] font-bold uppercase tracking-[0.22em] text-cream/35">
          Workspace
        </p>
        <nav className="space-y-1" aria-label="Dashboard">
          {workspaceLinks.map((link) => (
            <SidebarLink key={link.to} {...link} />
          ))}
        </nav>

        <div className="my-5 h-px bg-cream/10" />

        <p className="px-3 pb-2 text-[0.6rem] font-bold uppercase tracking-[0.22em] text-cream/35">
          Your account
        </p>
        <nav className="space-y-1" aria-label="Account">
          {BUYER_LINKS.slice(1).map((link) => (
            <SidebarLink key={link.to} {...link} />
          ))}
          {ACCOUNT_LINKS.map((link) => (
            <SidebarLink
              key={link.to}
              {...link}
              badge={link.to === '/dashboard/notifications' && unread > 0 ? unread : undefined}
            />
          ))}
        </nav>

        <div className="my-5 h-px bg-cream/10" />
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-cream/55 transition hover:bg-cream/10 hover:text-cream"
        >
          <ArrowLeft className="h-4 w-4" /> Back to site
        </Link>
      </div>

      <div className="border-t border-cream/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 rounded-2xl bg-cream/5 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold text-xs font-bold text-forest-950">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              initials(user?.firstName, user?.lastName)
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-cream">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="truncate text-[0.65rem] uppercase tracking-[0.12em] text-cream/40">
              {user?.role}
              {user?.role === 'agent' && user?.agentStatus !== 'approved' ? ` · ${user.agentStatus}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full p-2 text-cream/45 transition hover:bg-cream/10 hover:text-cream"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100svh] bg-sand/25">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-72 bg-forest-950 lg:block">
        {SidebarContent}
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-forest-950/60 backdrop-blur-sm lg:hidden"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[min(20rem,88vw)] bg-forest-950 lg:hidden"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-[calc(5rem+env(safe-area-inset-top))] items-center justify-between gap-4 border-b border-forest-900/10 bg-cream/90 px-5 pt-[env(safe-area-inset-top)] backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/10 bg-white/70 text-forest-950 lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-charcoal/40">
                Urugo workspace
              </p>
              <p className="font-display text-xl leading-tight text-forest-950">
                {isAdmin ? 'Administration' : canList ? 'Seller studio' : 'Your account'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAssistant()}
              aria-label={t('assistant.open')}
              title={t('assistant.open')}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/10 bg-white/70 text-forest-900 transition hover:text-forest-950"
            >
              <Sparkles className="h-4 w-4" />
            </button>
            <ThemeToggle />
            <Link
              to="/dashboard/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/10 bg-white/70 text-charcoal/65 transition hover:text-forest-950"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.56rem] font-bold text-forest-950">
                  {unread}
                </span>
              )}
            </Link>
            <Link
              to={
                isAdmin
                  ? '/dashboard/admin'
                  : canList
                    ? '/dashboard/agent'
                    : '/dashboard/buyer'
              }
              className="hidden items-center gap-2 rounded-full border border-forest-900/10 bg-white/70 py-1 pl-1 pr-3 sm:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-[0.65rem] font-bold text-cream">
                {initials(user?.firstName, user?.lastName)}
              </span>
              <span className="max-w-28 truncate text-xs font-semibold text-forest-950">
                {user?.firstName}
              </span>
            </Link>
          </div>
        </header>

        <main className="px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SidebarLink({ to, label, icon: Icon, end = false, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium transition',
          isActive
            ? 'bg-cream/10 text-cream'
            : 'text-cream/55 hover:bg-cream/5 hover:text-cream/85'
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{label}</span>
      {badge ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.58rem] font-bold text-forest-950">
          {badge}
        </span>
      ) : null}
    </NavLink>
  );
}
