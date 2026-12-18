'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { LANGS, type Lang } from '@/i18n/types';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';

const LANG_NAMES: Record<Lang, string> = {
  id: 'Indonesia',
  en: 'English',
};

function FlagIcon({ lang }: { lang: Lang }) {
  const clipId = useId();
  if (lang === 'id') {
    return (
      <svg className="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <rect width="18" height="12" rx="2" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="18" height="6" fill="#CE1126" />
          <rect y="6" width="18" height="6" fill="#FFFFFF" />
        </g>
        <rect
          x="0.35"
          y="0.35"
          width="17.3"
          height="11.3"
          rx="1.8"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  return (
    <svg className="lang-flag" viewBox="0 0 18 12" width="18" height="12" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect width="18" height="12" rx="2" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="18" height="12" fill="#012169" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.2" />
        <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2" />
      </g>
      <rect
        x="0.35"
        y="0.35"
        width="17.3"
        height="11.3"
        rx="1.8"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.7"
      />
    </svg>
  );
}

interface LangDropdownProps {
  lang: Lang;
  label: string;
  onChange: (lang: Lang) => void;
}

export function LangDropdown({ lang, label, onChange }: LangDropdownProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const usePointer = typeof window.PointerEvent !== 'undefined';
    if (usePointer) {
      document.addEventListener('pointerdown', onDown);
    } else {
      document.addEventListener('touchstart', onDown, { passive: true });
      document.addEventListener('mousedown', onDown);
    }
    document.addEventListener('keydown', onKey);
    return () => {
      if (usePointer) {
        document.removeEventListener('pointerdown', onDown);
      } else {
        document.removeEventListener('touchstart', onDown);
        document.removeEventListener('mousedown', onDown);
      }
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="lang-wrap" ref={wrapRef}>
      <button
        type="button"
        className={open ? 'lang-trigger open' : 'lang-trigger'}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <FlagIcon lang={lang} />
        <span>{lang.toUpperCase()}</span>
        <Icon name="chevronDown" size={13} className={open ? 'chev rot' : 'chev'} />
      </button>

      <div className={open ? 'lang-menu open' : 'lang-menu'} role="menu" aria-label={label}>
        {LANGS.map((l, idx) => (
          <button
            key={l}
            type="button"
            role="menuitemradio"
            aria-checked={l === lang}
            lang={l}
            className={l === lang ? 'lang-option on' : 'lang-option'}
            style={{ '--stagger': idx } as React.CSSProperties}
            onClick={() => {
              onChange(l);
              setOpen(false);
            }}
          >
            <span className="lang-option-left">
              <FlagIcon lang={l} />
              <span>{LANG_NAMES[l]}</span>
            </span>
            {l === lang && <Icon name="check" size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LangToggle() {
  const { lang, t, setLang } = useLanguage();
  return <LangDropdown lang={lang} label={t.common.langLabel} onChange={setLang} />;
}
