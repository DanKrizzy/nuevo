import { useState } from 'react';
import fallbackImage from '../../assets/fallback.svg';
import { cn } from '../../lib/utils.js';

export default function ImageWithFallback({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  fallback = fallbackImage,
  loading = 'lazy',
  ...rest
}) {
  const [failed, setFailed] = useState(false);
  const source = !src || failed ? fallback : src;

  return (
    <div className={cn('overflow-hidden bg-forest-900/10', className)}>
      <img
        src={source}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={() => setFailed(true)}
        className={cn('h-full w-full object-cover', imgClassName)}
        {...rest}
      />
    </div>
  );
}
