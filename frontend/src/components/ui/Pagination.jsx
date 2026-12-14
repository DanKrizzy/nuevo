import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const pageList = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, '…', total];
  if (page >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '…', page - 1, page, page + 1, '…', total];
};

export default function Pagination({ page = 1, totalPages = 1, onChange, className = '' }) {
  if (totalPages <= 1) return null;
  const pages = pageList(page, totalPages);

  return (
    <nav className={cn('flex flex-wrap items-center justify-center gap-2', className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/15 text-forest-900 transition hover:bg-forest-900 hover:text-cream disabled:pointer-events-none disabled:opacity-35"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((item, index) =>
        item === '…' ? (
          <span key={`ellipsis-${index}`} className="px-1 text-sm text-charcoal/40">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              'flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-semibold transition',
              item === page
                ? 'border-forest-900 bg-forest-900 text-cream'
                : 'border-forest-900/15 text-forest-900 hover:border-forest-900/40 hover:bg-white'
            )}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-900/15 text-forest-900 transition hover:bg-forest-900 hover:text-cream disabled:pointer-events-none disabled:opacity-35"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
