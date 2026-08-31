'use client';

import Link from 'next/link';
import { ArrowLeft, Languages, Monitor, Moon, SunMedium } from 'lucide-react';
import { useLocale } from '@/components/LocaleProvider';
import { ThemeMode, useTheme } from '@/components/ThemeProvider';
import { LOCALE_OPTIONS, type Locale } from '@/lib/i18n';
import styles from './page.module.css';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();

  const themeOptions: Array<{ value: ThemeMode; label: string; description: string; icon: React.ReactNode }> = [
    { value: 'light', label: t('settings.theme.light'), description: t('settings.theme.lightDesc'), icon: <SunMedium size={18} /> },
    { value: 'dark', label: t('settings.theme.dark'), description: t('settings.theme.darkDesc'), icon: <Moon size={18} /> },
    { value: 'system', label: t('settings.theme.system'), description: t('settings.theme.systemDesc'), icon: <Monitor size={18} /> },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.titleWrap}>
              <Link href="/" className={styles.backLink} aria-label={t('common.back')}>
                <ArrowLeft size={18} />
              </Link>
              <div>
                <p className={styles.eyebrow}>{t('settings.eyebrow')}</p>
                <h1 className={styles.title}>{t('settings.title')}</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <section className={styles.card}>
          <div className={styles.sectionHead}>
            <h2>{t('settings.languageLabel')}</h2>
            <p>{t('settings.languageDescription')}</p>
          </div>

          <div className={styles.optionList} style={{ marginBottom: 28 }}>
            <label className={styles.languageSelectorWrap}>
              <span className={styles.optionIcon}><Languages size={18} /></span>
              <select
                className={styles.languageSelect}
                value={locale}
                onChange={(event) => setLocale(event.target.value as Locale)}
                aria-label={t('settings.languageLabel')}
              >
                {LOCALE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.sectionHead}>
            <h2>{t('settings.themeTitle')}</h2>
            <p>{t('settings.themeDescription')}</p>
          </div>

          <div className={styles.optionList}>
            {themeOptions.map((option) => {
              const active = theme === option.value;

              return (
                <label
                  key={option.value}
                  className={`${styles.optionCard} ${active ? styles.optionCardActive : ''}`}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={option.value}
                    checked={active}
                    onChange={() => setTheme(option.value)}
                    className={styles.radioInput}
                  />

                  <span className={styles.optionIcon}>{option.icon}</span>
                  <span className={styles.optionText}>
                    <span className={styles.optionName}>{option.label}</span>
                    <span className={styles.optionDescription}>{option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
