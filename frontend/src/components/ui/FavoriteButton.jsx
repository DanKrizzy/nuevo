import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { cn } from '../../lib/utils.js';

export default function FavoriteButton({ propertyId, className = '', size = 'md', label = true }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(propertyId);
  const dimensions = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5';

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggle(propertyId);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.86 }}
      onClick={handleClick}
      aria-label={active ? 'Remove from shortlist' : 'Save to shortlist'}
      aria-pressed={active}
      className={cn(
        'flex items-center justify-center rounded-full border border-white/50 bg-white/85 text-forest-900 shadow-soft backdrop-blur transition hover:scale-105 hover:bg-white',
        dimensions,
        active && 'border-gold/60 bg-gold text-forest-950 hover:bg-gold-light',
        className
      )}
    >
      <Heart className={cn(iconSize, active && 'fill-current')} />
      {label && <span className="sr-only">Save property</span>}
    </motion.button>
  );
}
