import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn, humanize, statusTone } from '../../lib/utils.js';
import { IMAGES } from '../../lib/images.js';

export function DashboardPageHeader({ eyebrow, title, description, action, actionTo, children }) {
  return (
    <div className="flex flex-col gap-4 border-b border-forest-900/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-dark">{eyebrow}</p>
        )}
        <h1 className="mt-2 text-3xl leading-tight text-forest-950 sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-sm leading-7 text-charcoal/55">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {action && actionTo && (
          <Link to={actionTo} className="btn-primary btn-sm">
            {action} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = 'default', className = '' }) {
  const tones = {
    default: 'bg-white/70 border-forest-900/10 text-forest-900',
    gold: 'bg-gold/10 border-gold/30 text-gold-dark',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    red: 'bg-red-50 border-red-200 text-red-700',
  };
  return (
    <div className={cn('rounded-2xl border p-4 shadow-soft sm:p-5', tones[tone], className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] opacity-55">{label}</p>
          <p className="mt-1.5 font-display text-3xl leading-none">{value ?? '—'}</p>
        </div>
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5">
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-[0.66rem] leading-5 opacity-50">{hint}</p>}
    </div>
  );
}

export function StatusPill({ status, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em]',
        statusTone(status),
        className
      )}
    >
      {humanize(status)}
    </span>
  );
}

export function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={cn('rounded-3xl border border-forest-900/10 bg-white/65 p-5 sm:p-6', className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-xl text-forest-950">{title}</h2>}
            {description && <p className="mt-1 text-xs leading-6 text-charcoal/50">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function DashboardLoading({ rows = 4 }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton h-12 w-full rounded-2xl" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="skeleton h-20 w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function MiniPropertyRow({ property, action }) {
  if (!property) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-3">
      <img
        src={property.coverImage || IMAGES.fallback}
        alt=""
        className="h-14 w-16 shrink-0 rounded-xl object-cover"
      />
      <div className="min-w-0 flex-1">
        <Link
          to={`/properties/${property.slug}`}
          className="block truncate text-sm font-semibold text-forest-950 hover:text-forest-700"
          data-no-translate
        >
          {property.title}
        </Link>
        <p className="mt-0.5 truncate text-[0.68rem] text-charcoal/45">
          <span data-no-translate>{property.location?.name || 'Rwanda'}</span> ·{' '}
          {property.category?.name || 'Property'}
        </p>
      </div>
      <StatusPill status={property.status || property.verificationStatus} />
      {action}
    </div>
  );
}
