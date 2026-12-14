export const cn = (...values) => values.filter(Boolean).join(' ');

export const formatNumber = (value) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(value) || 0);

export const formatPrice = (value, period = 'total') => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return 'Price on request';
  const suffix =
    period === 'month' ? ' / month' : period === 'year' ? ' / year' : '';
  return `RWF ${formatNumber(amount)}${suffix}`;
};

export const compactPrice = (value) => {
  const amount = Number(value) || 0;
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(amount % 1_000_000_000 === 0 ? 0 : 1)}B`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}K`;
  return `${amount}`;
};

export const initials = (firstName = '', lastName = '') => {
  const a = String(firstName || '').trim()[0] || '';
  const b = String(lastName || '').trim()[0] || '';
  return `${a}${b}`.toUpperCase() || 'U';
};

export const fullName = (person) =>
  person ? `${person.firstName || ''} ${person.lastName || ''}`.trim() : '';

export const formatDate = (value, options = {}) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
};

export const timeAgo = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(value);
};

export const truncate = (text, length = 140) => {
  const value = String(text || '');
  return value.length > length ? `${value.slice(0, length).trim()}…` : value;
};

export const normalizePhone = (phone) => String(phone || '').replace(/[^\d]/g, '');

export const whatsappLink = (phone, message) => {
  const digits = normalizePhone(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const siteUrl = () =>
  (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');

export const propertyShareUrl = (property) =>
  `${siteUrl()}/properties/${property?.slug || ''}`;

export const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const getImage = (property) =>
  property?.coverImage || property?.images?.[0]?.url || property?.images?.find((image) => image.isCover)?.url;

export const statusTone = (status) =>
  ({
    published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    pending_review: 'bg-amber-50 text-amber-800 border-amber-200',
    draft: 'bg-slate-50 text-slate-700 border-slate-200',
    archived: 'bg-stone-100 text-stone-600 border-stone-200',
    new: 'bg-blue-50 text-blue-800 border-blue-200',
    read: 'bg-slate-50 text-slate-700 border-slate-200',
    responded: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    closed: 'bg-stone-100 text-stone-600 border-stone-200',
    confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    declined: 'bg-red-50 text-red-700 border-red-200',
    cancelled: 'bg-stone-100 text-stone-600 border-stone-200',
    completed: 'bg-blue-50 text-blue-800 border-blue-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    additional_documents: 'bg-orange-50 text-orange-800 border-orange-200',
  })[status] || 'bg-slate-50 text-slate-700 border-slate-200';

export const humanize = (value = '') =>
  String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
