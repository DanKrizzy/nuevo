import { BadgeCheck, Clock3, FileWarning, ShieldX } from 'lucide-react';
import { cn, humanize, statusTone } from '../../lib/utils.js';

const ICONS = {
  pending: Clock3,
  verified: BadgeCheck,
  rejected: ShieldX,
  additional_documents: FileWarning,
};

const LABELS = {
  pending: 'Pending verification',
  verified: 'Documents verified',
  rejected: 'Verification rejected',
  additional_documents: 'Additional documents needed',
};

export default function VerificationBadge({ status = 'pending', className = '', showIcon = true }) {
  const Icon = ICONS[status] || Clock3;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.1em]',
        statusTone(status),
        className
      )}
      title="Verification reflects a document workflow, not a government guarantee."
    >
      {showIcon && <Icon className="h-3 w-3" />}
      {LABELS[status] || humanize(status)}
    </span>
  );
}

export function DemoBadge({ className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-white/30 bg-charcoal/65 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-cream backdrop-blur',
        className
      )}
      title="This is seeded demonstration data with illustrative stock photography."
    >
      Demo listing
    </span>
  );
}
