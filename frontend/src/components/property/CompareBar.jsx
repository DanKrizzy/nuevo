import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useCompare } from '../../context/CompareContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function CompareBar() {
  const { count, clear, max } = useCompare();
  const { t } = useLanguage();
  if (!count) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-[80] mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-forest-900/15 bg-forest-950/95 px-4 py-3 text-cream shadow-card backdrop-blur sm:bottom-5">
      <div className="flex min-w-0 items-center gap-2 text-xs">
        <Scale className="h-4 w-4 shrink-0 text-gold" />
        <span className="truncate">
          <strong>{count}</strong> of {max} {t('nav.compare').toLowerCase()}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link to="/compare" className="rounded-full bg-gold px-4 py-2 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-forest-950">
          {t('common.compare')}
        </Link>
        <button
          type="button"
          onClick={clear}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/20 transition hover:bg-cream/10"
          aria-label={t('compare.clear')}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
