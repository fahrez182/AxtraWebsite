'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { SiteFooter, SiteNav } from './SiteChrome';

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
          <SiteNav />
        </div>
      </header>

      <main className={wide ? 'w doc doc-wide' : 'w doc'}>
        <Link className="back-link" href={resolvedBackHref}>
          <Icon name="arrowLeft" size={16} />
          <span>{resolvedBackLabel}</span>
        </Link>
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}
