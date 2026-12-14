import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { authApi } from '../services/index.js';
import { LOCALES, translate } from '../lib/i18n.js';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'urugo_locale';
const SUPPORTED = LOCALES.map((locale) => locale.code);

const initialLocale = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch {
    // Ignore storage restrictions.
  }
  return 'en';
};

export function LanguageProvider({ children }) {
  const { user, updateUser } = useAuth();
  const [locale, setLocaleState] = useState(initialLocale);

  useEffect(() => {
    if (!user?.locale || !SUPPORTED.includes(user.locale)) return;
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setLocaleState(user.locale);
        localStorage.setItem(STORAGE_KEY, user.locale);
      }
    } catch {
      setLocaleState(user.locale);
    }
  }, [user?.locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    async (nextLocale) => {
      if (!SUPPORTED.includes(nextLocale)) return;
      setLocaleState(nextLocale);
      try {
        localStorage.setItem(STORAGE_KEY, nextLocale);
      } catch {
        // Ignore storage restrictions.
      }
      if (user) {
        try {
          await authApi.updateProfile({ locale: nextLocale });
          updateUser({ locale: nextLocale });
        } catch {
          // The local choice still applies for this device.
        }
      }
    },
    [user, updateUser]
  );

  const t = useCallback((key, vars) => translate(locale, key, vars), [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      locales: LOCALES,
      isEnglish: locale === 'en',
    }),
    [locale, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
