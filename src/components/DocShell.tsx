'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { LangToggle } from './LangToggle';

/** Header, back link and footer shared by Privacy, Terms, Contact, Licenses and Developers. */
export function DocShell({ children }: { children: React.ReactNode }) {
  const { t, lang } = useLanguage();

  return (
    <>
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

      <main className="w doc">
        <Link className="back-link" href={`/${lang}`}>
          <Icon name="arrowLeft" size={16} />
          <span>{t.common.backHome}</span>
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
    </>
  );
}

/** Privacy · Terms · Contact · Licenses · Developers: the same row on every page's footer. */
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
