import vi from '../locales/vi.json';
import en from '../locales/en.json';
import zh from '../locales/zh.json';
import ja from '../locales/ja.json';
import ko from '../locales/ko.json';

export type Locale = 'vi' | 'en' | 'zh' | 'ja' | 'ko';

export const DEFAULT_LOCALE: Locale = 'vi';

export const LOCALE_OPTIONS = [
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
] as const;

export const translations = {
  vi,
  en,
  zh,
  ja,
  ko,
} as const;

export const getLocaleLabel = (locale: Locale) => LOCALE_OPTIONS.find((option) => option.value === locale)?.label ?? 'Tiếng Việt';

export const resolveMessage = (locale: Locale, key: string): string => {
  const parts = key.split('.');
  const localeSource = translations[locale] ?? translations[DEFAULT_LOCALE];
  const fallbackSource = translations[DEFAULT_LOCALE];

  const lookup = (source: Record<string, any> | undefined) => {
    let current: any = source;

    for (const part of parts) {
      if (!current || typeof current !== 'object' || !(part in current)) {
        return undefined;
      }
      current = current[part];
    }

    return current;
  };

  const currentValue = lookup(localeSource as Record<string, any>);
  if (typeof currentValue === 'string') {
    return currentValue;
  }

  const fallbackValue = lookup(fallbackSource as Record<string, any>);
  if (typeof fallbackValue === 'string') {
    return fallbackValue;
  }

  return key;
};

export const isLocale = (value: string): value is Locale => value === 'vi' || value === 'en' || value === 'zh' || value === 'ja' || value === 'ko';

export const getInitialLocale = (): Locale => {
  if (typeof window === 'undefined') {
    return DEFAULT_LOCALE;
  }

  const saved = window.localStorage.getItem('vocabvault-locale');
  if (saved && isLocale(saved)) {
    return saved;
  }

  const browserLocale = navigator.language.toLowerCase();
  if (browserLocale.startsWith('zh')) return 'zh';
  if (browserLocale.startsWith('ja')) return 'ja';
  if (browserLocale.startsWith('ko')) return 'ko';
  if (browserLocale.startsWith('en')) return 'en';

  return DEFAULT_LOCALE;
};
