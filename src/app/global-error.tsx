'use client';

import React, { useEffect, useState } from 'react';
import { StatusView } from '@/components/StatusView';
import type { Lang } from '@/i18n/types';
import { PALETTE, timeForHour } from '@/lib/palette';
import { CLIENT_STATUS_COPY, detectClientLang } from '@/lib/status-copy';
import './globals.css';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const [lang, setLangState] = useState<Lang>('id');

  useEffect(() => {
    setLangState(detectClientLang());

    const key = timeForHour(new Date().getHours());
    const p = PALETTE[key];
    const root = document.documentElement;
    root.dataset.time = key;
    root.style.setProperty('--base', p.base);
    root.style.setProperty('--text', p.text);
    root.style.setProperty('--sub', p.sub);
    root.style.setProperty('--acc', p.acc);
    root.style.setProperty('--skytext', p.sky);
    root.style.setProperty('--glass', p.glass);
    root.style.setProperty('--hair', p.hair);
  }, []);

  useEffect(() => {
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
    <html lang={lang}>
      <body>
        <StatusView
          code="500"
          kicker={copy.globalKicker}
          title={copy.globalTitle}
          body={copy.globalBody}
          lang={lang}
          langLabel={copy.langLabel}
          onLangChange={setLang}
          signalKind="broken"
          useSky={false}
          hardLinks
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
      </body>
    </html>
  );
}
