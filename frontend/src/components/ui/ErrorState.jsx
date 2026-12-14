import { AlertTriangle, RotateCcw } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content. Check that the API is running and try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-red-200 bg-red-50/60 px-6 py-12 text-center',
        className
      )}
      role="alert"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-2xl text-forest-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-charcoal/65">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline mt-6">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}
