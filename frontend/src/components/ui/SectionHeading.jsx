import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import Reveal from '../motion/Reveal.jsx';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
  light = false,
  className = '',
}) {
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-5 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <span className={cn('eyebrow', light && 'eyebrow-light')}>{eyebrow}</span>}
        <h2
          className={cn(
            'mt-4 text-3xl leading-[1.08] sm:text-4xl md:text-[2.9rem]',
            light ? 'text-cream' : 'text-forest-950'
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              'mt-4 max-w-xl text-sm leading-7 sm:text-base',
              light ? 'text-cream/65' : 'text-charcoal/60',
              align === 'center' && 'mx-auto'
            )}
          >
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className={cn(
            'group inline-flex shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]',
            light ? 'text-gold-light' : 'text-forest-900'
          )}
        >
          {actionLabel}
          <span
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border transition duration-300 group-hover:rotate-45',
              light ? 'border-cream/25' : 'border-forest-900/20'
            )}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}
    </Reveal>
  );
}
