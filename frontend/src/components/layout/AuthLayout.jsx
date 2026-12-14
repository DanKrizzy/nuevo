import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { IMAGES } from '../../lib/images.js';

export default function AuthLayout() {
  return (
    <div className="min-h-[100svh] bg-cream lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-forest-950 lg:block">
        <img
          src={IMAGES.auth}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/90 via-forest-950/50 to-forest-950/85" />
        <div className="imigongo-dark absolute inset-x-0 bottom-0 h-40 opacity-40" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light />
          <div className="max-w-md">
            <span className="eyebrow eyebrow-light">The Urugo standard</span>
            <p className="mt-6 font-display text-4xl leading-[1.12] text-cream xl:text-[2.8rem]">
              A home search should feel considered, not crowded.
            </p>
            <p className="mt-5 text-sm leading-7 text-cream/60">
              Save a shortlist, ask questions directly, and request viewings — with clear signals
              about what has been reviewed and what has not.
            </p>
            <p className="mt-8 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-cream/35">
              Illustration: Unsplash · Demo marketplace
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-[100svh] flex-col">
        <div className="flex items-center justify-between px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 lg:px-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-charcoal/55 transition hover:text-forest-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Urugo
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="lg:hidden">
              <Logo compact />
            </div>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-14 pt-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
        <p className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-[0.68rem] leading-5 text-charcoal/35 sm:px-8">
          Demo accounts are for exploration only. Never reuse a real password.
        </p>
      </div>
    </div>
  );
}
