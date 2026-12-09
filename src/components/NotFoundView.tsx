'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import { StatusView } from './StatusView';

export function NotFoundView() {
  const { lang, t, setLang } = useLanguage();
  const pathname = usePathname();

  const footerLinks = [
    { label: t.common.privacy, href: `/${lang}/privacy` },
    { label: t.common.terms, href: `/${lang}/terms` },
    { label: t.common.contact, href: `/${lang}/contact` },
    { label: t.common.licenses, href: `/${lang}/licenses` },
    { label: t.common.developers, href: `/${lang}/developers` },
  ];

  const quickLinks = [
    { label: t.common.developers, href: `/${lang}/developers` },
    { label: t.common.contact, href: `/${lang}/contact` },
    { label: t.common.privacy, href: `/${lang}/privacy` },
    { label: t.common.licenses, href: `/${lang}/licenses` },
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
      footer={{
        webBy: t.common.webBy,
        links: footerLinks,
      }}
    />
  );
}
