import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <Page className="page-shell">
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-forest-900 text-gold-light">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-6 text-[0.68rem] font-bold uppercase tracking-[0.24em] text-gold-dark">
          404 — off the map
        </p>
        <h1 className="mt-3 text-4xl text-forest-950 sm:text-5xl">This path doesn’t lead home.</h1>
        <p className="mt-3 max-w-md text-sm leading-7 text-charcoal/55">
          The page may have moved, or the link may be incomplete. The catalogue and guidance pages are
          still a good place to start.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <Link to="/properties" className="btn-outline">
            Browse properties
          </Link>
        </div>
      </div>
    </Page>
  );
}
