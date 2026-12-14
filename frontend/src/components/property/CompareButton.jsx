import { Check, Plus, Scale } from 'lucide-react';
import { useCompare } from '../../context/CompareContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { cn } from '../../lib/utils.js';

export default function CompareButton({ propertyId, className = '', label = false }) {
  const { has, add, remove, count, max } = useCompare();
  const { toast } = useToast();
  const { t } = useLanguage();
  const selected = has(propertyId);

  const handleClick = () => {
    if (selected) {
      remove(propertyId);
      return;
    }
    if (count >= max) {
      toast(`You can compare up to ${max} listings at a time.`, 'info');
      return;
    }
    add(propertyId);
    toast('Added to comparison.', 'success');
  };

  if (label) {
    return (
      <button type="button" onClick={handleClick} className={cn('btn-outline btn-sm', className)}>
        {selected ? <Check className="h-4 w-4" /> : <Scale className="h-4 w-4" />}
        {selected ? t('common.remove') : t('common.compare')}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={selected ? t('common.remove') : t('common.compare')}
      aria-label={selected ? t('common.remove') : t('common.compare')}
      aria-pressed={selected}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition',
        selected
          ? 'border-gold bg-gold text-forest-950'
          : 'border-white/40 bg-forest-950/35 text-cream hover:bg-forest-950/55',
        className
      )}
    >
      {selected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
    </button>
  );
}
