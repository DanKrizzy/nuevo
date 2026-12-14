import { Globe2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { cn } from '../../lib/utils.js';

export default function LanguageSwitcher({ className = '', tone = 'light' }) {
  const { locale, setLocale, locales, t } = useLanguage();
  return (
    <label
      className={cn(
        'relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em]',
        tone === 'dark'
          ? 'border-cream/20 bg-forest-950/40 text-cream'
          : 'border-forest-900/15 bg-white/70 text-forest-900',
        className
      )}
      title={t('nav.language')}
    >
      <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">{t('nav.language')}</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value)}
        className="appearance-none bg-transparent pr-4 font-bold uppercase tracking-[0.08em] outline-none"
        aria-label={t('nav.language')}
      >
        {locales.map((item) => (
          <option key={item.code} value={item.code} className="text-forest-950">
            {item.short} · {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
