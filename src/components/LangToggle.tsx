'use client';

import React from 'react';
import { LANGS } from '@/i18n/types';
import { useLanguage } from './LanguageProvider';

export function LangToggle() {
  const { lang, t, setLang } = useLanguage();
  const activeIdx = LANGS.indexOf(lang);

  return (
    <div className="lang" role="group" aria-label={t.common.langLabel}>
      <span
        className="lang-pill"
        aria-hidden="true"
        style={{ transform: `translateX(${activeIdx * 100}%)` }}
      />
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={l === lang}
          lang={l}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
