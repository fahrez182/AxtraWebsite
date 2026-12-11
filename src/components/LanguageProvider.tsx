'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Lang, LocaleBundle, LocaleData } from '@/i18n/types';

interface LanguageContextValue {
  lang: Lang;
  t: LocaleData;
  isSwitching: boolean;
  setLang: (next: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface Props {
  bundle: LocaleBundle;
  initialLang?: Lang;
  /** Which page sets the document title; the legal pages, Contact, and Licenses have their own. */
  page?: 'home' | 'privacy' | 'terms' | 'contact' | 'licenses' | 'developers' | 'plugins' | 'notFound';
  children: React.ReactNode;
}

export function LanguageProvider({ bundle, initialLang = 'id', page = 'home', children }: Props) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [isSwitching, setIsSwitching] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Respect saved preference or browser language on root visit (when no explicit ?lang= or /en path)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('lang');
    const pathPrefix = window.location.pathname.split('/')[1];

    if (fromQuery === 'id' || fromQuery === 'en') {
      if (fromQuery !== lang) setLangState(fromQuery);
      return;
    }
    if (pathPrefix === 'id' || pathPrefix === 'en') {
      if (pathPrefix !== lang) setLangState(pathPrefix);
      return;
    }

    try {
      const saved = localStorage.getItem('axtra-lang') || localStorage.getItem('lang');
      if (saved === 'id' || saved === 'en') {
        if (saved !== lang) setLangState(saved);
        return;
      }
    } catch {
      /* private mode */
    }

    const browserPrefersEn =
      typeof navigator !== 'undefined' &&
      !navigator.language.toLowerCase().startsWith('id') &&
      !navigator.language.toLowerCase().startsWith('ms');
    if (browserPrefersEn && initialLang === 'id') {
      setLangState('en');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const data = bundle[lang];
    document.documentElement.lang = lang;
    const titles = {
      home: data.meta.title,
      privacy: data.meta.privacyTitle,
      terms: data.meta.termsTitle,
      contact: data.meta.contactTitle,
      licenses: data.meta.licensesTitle,
      developers: data.meta.developersTitle,
      plugins: data.meta.pluginsTitle,
      notFound: data.meta.notFoundTitle,
    };
    document.title = titles[page];
  }, [bundle, page, lang]);

  useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const commit = () => {
        setLangState(next);
        try {
          localStorage.setItem('axtra-lang', next);
        } catch {
          /* private mode */
        }

        // Sync URL cleanly without triggering a reload
        const url = new URL(window.location.href);
        const segs = url.pathname.split('/').filter(Boolean);
        if (segs[0] === 'id' || segs[0] === 'en') {
          segs[0] = next;
          url.pathname = '/' + segs.join('/');
        } else {
          url.searchParams.set('lang', next);
        }
        window.history.replaceState(window.history.state, '', url.toString());
      };

      if (reduced) {
        commit();
        return;
      }

      if (timerRef.current != null) window.clearTimeout(timerRef.current);
      setIsSwitching(true);
      timerRef.current = window.setTimeout(() => {
        commit();
        requestAnimationFrame(() => {
          setIsSwitching(false);
        });
      }, 140);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, t: bundle[lang], isSwitching, setLang }}>
      <div className={isSwitching ? 'lang-stage switching' : 'lang-stage'}>{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
