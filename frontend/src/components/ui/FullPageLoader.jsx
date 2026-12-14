import { LogoMark } from './Logo.jsx';

export default function FullPageLoader({ label = 'Loading Urugo…' }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-forest-900">
      <span className="flex h-14 w-14 animate-float items-center justify-center rounded-2xl bg-forest-900 text-cream">
        <LogoMark className="h-9 w-9" />
      </span>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-charcoal/45">{label}</p>
    </div>
  );
}

export function InlineSpinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-hidden="true"
    />
  );
}
