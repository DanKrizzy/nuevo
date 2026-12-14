import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils.js';

export function LogoMark({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('h-10 w-10', className)} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="currentColor" />
      <path
        d="M18 45V26l14-12 14 12v19"
        fill="none"
        stroke="#C6A15B"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 32l5 5 5-9 5 9 5-5"
        fill="none"
        stroke="#F8F5EE"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ light = false, className = '', compact = false }) {
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-3', className)} aria-label="Urugo home">
      <LogoMark
        className={cn(
          'h-10 w-10 transition-transform duration-500 group-hover:rotate-3',
          light ? 'text-cream' : 'text-forest-900'
        )}
      />
      <span className="leading-none">
        <span
          className={cn(
            'block font-display text-2xl tracking-tight',
            light ? 'text-cream' : 'text-forest-950'
          )}
        >
          urugo<span className="text-gold">.</span>
        </span>
        {!compact && (
          <span
            className={cn(
              'mt-1 block text-[0.55rem] font-bold uppercase tracking-[0.28em]',
              light ? 'text-cream/55' : 'text-charcoal/45'
            )}
          >
            Rwanda real estate
          </span>
        )}
      </span>
    </Link>
  );
}
