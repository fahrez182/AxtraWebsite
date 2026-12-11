'use client';

import React, { useEffect, useState } from 'react';
import { StatusView } from '@/components/StatusView';
import type { Lang } from '@/i18n/types';
import { CLIENT_STATUS_COPY, detectClientLang } from '@/lib/status-copy';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const [lang, setLangState] = useState<Lang>('id');

  useEffect(() => {
    setLangState(detectClientLang());
  }, []);

  useEffect(() => {
    const copy = CLIENT_STATUS_COPY[lang];
    document.documentElement.lang = lang;
    document.title = copy.errorTitleDoc;
  }, [lang]);

  useEffect(() => {
    // Log unexpected runtime errors for debugging without exposing internals in the UI.
    console.error(error);
  }, [error]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('axtra-lang', next);
    } catch {
      /* private mode */
    }
  };

  const copy = CLIENT_STATUS_COPY[lang];

  return (
    <StatusView
      code="500"
      kicker={copy.errorKicker}
      title={copy.errorTitle}
      body={copy.errorBody}
      lang={lang}
      langLabel={copy.langLabel}
      onLangChange={setLang}
      signalKind="broken"
      metaLabel={error.digest ? copy.digestLabel : undefined}
      metaValue={error.digest}
      primaryAction={{
        label: copy.tryAgain,
        onClick: () => reset(),
        icon: 'refresh',
      }}
      secondaryAction={{
        label: copy.backHome,
        href: `/${lang}`,
        icon: 'home',
      }}
      quickLinksLabel={copy.quickLinksLabel}
      quickLinks={[
        { label: copy.reportIssue, href: `/${lang}/contact` },
        { label: copy.developers, href: `/${lang}/developers` },
        { label: copy.privacy, href: `/${lang}/privacy` },
        { label: copy.terms, href: `/${lang}/terms` },
      ]}
      navLinks={[
        { label: copy.plugins, href: `/${lang}/plugins` },
        { label: copy.dev, href: `/${lang}/developers` },
      ]}
      footer={{
        note: copy.footerNote,
        webBy: copy.webBy,
        columns: [
          {
            heading: copy.footerExplore,
            links: [
              { label: copy.plugins, href: `/${lang}/plugins` },
              { label: copy.developers, href: `/${lang}/developers` },
              { label: copy.contact, href: `/${lang}/contact` },
            ],
          },
          {
            heading: copy.footerLegal,
            links: [
              { label: copy.privacy, href: `/${lang}/privacy` },
              { label: copy.terms, href: `/${lang}/terms` },
              { label: copy.licenses, href: `/${lang}/licenses` },
            ],
          },
        ],
      }}
    />
  );
}
