import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { cn } from '../../lib/utils.js';

export default function ThemeToggle({ className = '', tone = 'light' }) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = isDark ? t('nav.lightMode') : t('nav.darkMode');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-full border transition',
        tone === 'dark'
          ? 'border-cream/25 text-cream/85 hover:bg-cream/10 hover:text-cream'
          : 'border-forest-900/10 text-charcoal/65 hover:bg-white hover:text-forest-950',
        className
      )}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
