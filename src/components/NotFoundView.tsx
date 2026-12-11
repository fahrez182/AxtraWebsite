'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import { StatusView } from './StatusView';

export function NotFoundView() {
  const { lang, t, setLang } = useLanguage();
  const pathname = usePathname();

  const navLinks = [
    { label: t.common.plugins, href: `/${lang}/plugins` },
    { label: t.common.dev, href: `/${lang}/developers` },
  ];

  const footerColumns = [
    {
      heading: t.common.footerExplore,
      links: [
        { label: t.common.plugins, href: `/${lang}/plugins` },
        { label: t.common.developers, href: `/${lang}/developers` },
        { label: t.common.contact, href: `/${lang}/contact` },
      ],
    },
    {
      heading: t.common.footerLegal,
      links: [
        { label: t.common.privacy, href: `/${lang}/privacy` },
        { label: t.common.terms, href: `/${lang}/terms` },
        { label: t.common.licenses, href: `/${lang}/licenses` },
      ],
    },
  ];

  const quickLinks = [
    { label: t.common.plugins, href: `/${lang}/plugins` },
    { label: t.common.developers, href: `/${lang}/developers` },
    { label: t.common.contact, href: `/${lang}/contact` },
    { label: t.common.privacy, href: `/${lang}/privacy` },
  ];

  return (
    <StatusView
      code="404"
      kicker={t.status.notFoundKicker}
      title={t.status.notFoundTitle}
      body={t.status.notFoundBody}
      lang={lang}
      langLabel={t.common.langLabel}
      onLangChange={setLang}
      signalKind="flat"
      metaLabel={t.status.pathLabel}
      metaValue={pathname || '/'}
      primaryAction={{
        label: t.common.backHome,
        href: `/${lang}`,
        icon: 'home',
      }}
      secondaryAction={{
        label: t.common.contact,
        href: `/${lang}/contact`,
      }}
      quickLinksLabel={t.status.quickLinksLabel}
      quickLinks={quickLinks}
      navLinks={navLinks}
      footer={{
        note: t.common.footerNote,
        webBy: t.common.webBy,
        columns: footerColumns,
      }}
    />
  );
}
