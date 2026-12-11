'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { LangToggle } from './LangToggle';

interface DocShellProps {
  children: React.ReactNode;
  wide?: boolean;
  backHref?: string;
  backLabel?: string;
}

/** Header, single back link and sticky bottom footer shared by secondary pages. */
export function DocShell({ children, wide = false, backHref, backLabel }: DocShellProps) {
  const { t, lang } = useLanguage();
  const resolvedBackHref = backHref ?? `/${lang}`;
  const resolvedBackLabel = backLabel ?? t.common.backHome;

  return (
    <div className="doc-shell">
      <header className="top">
        <div className="w">
          <nav className="nav">
            <Link className="brand" href={`/${lang}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" width={28} height={28} />
              Axtra MP
            </Link>
            <div className="nav-right">
              <Link className="nav-link" href={`/${lang}/plugins`}>
                {t.common.plugins}
              </Link>
              <LangToggle />
            </div>
          </nav>
        </div>
      </header>

      <main className={wide ? 'w doc doc-wide' : 'w doc'}>
        <Link className="back-link" href={resolvedBackHref}>
          <Icon name="arrowLeft" size={16} />
          <span>{resolvedBackLabel}</span>
        </Link>
        {children}
      </main>

      <footer>
        <div className="w">
          <span>
            Axtra MP · {t.common.webBy}{' '}
            <a href="https://github.com/ShirokamiRyzen" target="_blank" rel="noopener noreferrer">
              ShirokamiRyzen
            </a>
          </span>
          <LegalLinks />
        </div>
      </footer>
    </div>
  );
}

/** Privacy · Terms · Contact · Licenses · Plugins · Developers: the same row on every page's footer. */
export function LegalLinks() {
  const { t, lang } = useLanguage();
  return (
    <span>
      <Link href={`/${lang}/privacy`}>{t.common.privacy}</Link> ·{' '}
      <Link href={`/${lang}/terms`}>{t.common.terms}</Link> ·{' '}
      <Link href={`/${lang}/contact`}>{t.common.contact}</Link> ·{' '}
      <Link href={`/${lang}/licenses`}>{t.common.licenses}</Link> ·{' '}
      <Link href={`/${lang}/plugins`}>{t.common.plugins}</Link> ·{' '}
      <Link href={`/${lang}/developers`}>{t.common.developers}</Link>
    </span>
  );
}
