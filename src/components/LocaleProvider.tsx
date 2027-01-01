'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, getInitialLocale, type Locale, resolveMessage } from '@/lib/i18n';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const nextLocale = getInitialLocale();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocaleState(nextLocale);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.setAttribute('data-locale', locale);
  }, [locale]);

  // Persist only on an explicit choice: writing from an effect would store the
  // default locale on mount, before the saved one has been applied.
  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem('vocabvault-locale', nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const t = useCallback(
    (key: string) => resolveMessage(locale, key),
    [locale]
  );

  const value = useMemo<LocaleContextValue>(() => ({
    locale,
    setLocale,
    t,
  }), [locale, setLocale, t]);

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error('useLocale must be used within LocaleProvider');
  }

  return context;
}

export function useTranslation() {
  const { locale, t, setLocale } = useLocale();

  const translate = useCallback((key: string, params?: Record<string, string | number>) => {
    let value = t(key);

    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        value = value.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
      });
    }

    return value;
  }, [t]);

  return useMemo(() => ({
    locale,
    setLocale,
    t: translate,
  }), [locale, setLocale, translate]);
}

export const getDefaultLocale = () => DEFAULT_LOCALE;
