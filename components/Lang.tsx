'use client';

import { useEffect, useState } from 'react';
import { LANG_OPTIONS, Lang, loadLang, saveLang, translate } from '@/lib/i18n';
import { useTheme } from './Toast';

const I18nCtx = createContext<{ lang: Lang; t: (k: string) => string; setLang: (l: Lang) => void } | null>(null);

import { createContext, useContext } from 'react';

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => {
    setLangState(loadLang());
  }, []);
  function setLang(l: Lang) {
    setLangState(l);
    saveLang(l);
    try { document.documentElement.setAttribute('lang', l); } catch {}
  }
  const t = (k: string) => translate(lang, k);
  return <I18nCtx.Provider value={{ lang, t, setLang }}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nCtx);
  if (!ctx) {
    return {
      lang: 'en' as Lang,
      t: (k: string) => translate('en', k),
      setLang: () => {}
    };
  }
  return ctx;
}

export function LangSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div className="toggle" role="group" aria-label="Language">
      {LANG_OPTIONS.map((o) => (
        <button
          key={o.code}
          type="button"
          aria-pressed={lang === o.code}
          onClick={() => setLang(o.code)}
        >{o.label}</button>
      ))}
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  return (
    <button type="button" onClick={toggle} aria-label={t('theme')}>
      {theme === 'light' ? t('themeDark') : t('themeLight')}
    </button>
  );
}
