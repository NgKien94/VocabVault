'use client';

import Link from 'next/link';
import { ArrowLeft, Monitor, Moon, SunMedium } from 'lucide-react';
import { ThemeMode, useTheme } from '@/components/ThemeProvider';
import styles from './page.module.css';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  const themeOptions: Array<{ value: ThemeMode; label: string; description: string; icon: React.ReactNode }> = [
    { value: 'light', label: 'Sáng', description: 'Giao diện sáng', icon: <SunMedium size={18} /> },
    { value: 'dark', label: 'Tối', description: 'Giao diện tối', icon: <Moon size={18} /> },
    { value: 'system', label: 'Hệ thống', description: 'Theo cài đặt hệ thống', icon: <Monitor size={18} /> },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.titleWrap}>
              <Link href="/" className={styles.backLink} aria-label="Về trang chủ">
                <ArrowLeft size={18} />
              </Link>
              <div>
                <p className={styles.eyebrow}>Tùy chỉnh</p>
                <h1 className={styles.title}>Cài đặt</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <section className={styles.card}>
          <div className={styles.sectionHead}>
            <h2>Chủ đề</h2>
            <p>Chọn giao diện phù hợp với bạn.</p>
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
