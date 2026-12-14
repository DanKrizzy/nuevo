import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function EmptyState({
  icon: Icon = SearchX,
  title = 'Nothing here yet',
  description,
  actionLabel,
  actionTo,
  onAction,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center',
        className
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900/5 text-forest-800">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-2xl text-forest-950">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-7 text-charcoal/60">{description}</p>}
      {actionLabel &&
        (actionTo ? (
          <Link to={actionTo} className="btn-primary mt-6">
            {actionLabel}
          </Link>
        ) : (
          <button type="button" onClick={onAction} className="btn-primary mt-6">
            {actionLabel}
          </button>
        ))}
    </div>
  );
}
