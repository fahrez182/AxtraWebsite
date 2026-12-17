'use client';

import React, { useEffect, useState } from 'react';
import type { Lang } from '@/i18n/types';
import { CLIENT_STATUS_COPY, detectClientLang } from '@/lib/status-copy';
import { LoadingBars } from './LoadingBars';

export function PageLoader() {
  const [lang, setLang] = useState<Lang>('id');
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setLang(detectClientLang());

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setHidden(true);
      return;
    }

    let minDone = false;
    let loadDone = document.readyState === 'complete';
    let hideTimer: number | undefined;

    const tryClose = () => {
      if (!minDone || !loadDone) return;
      setFading(true);
      hideTimer = window.setTimeout(() => setHidden(true), 280);
    };

    const minTimer = window.setTimeout(() => {
      minDone = true;
      tryClose();
    }, 280);

    const onLoad = () => {
      loadDone = true;
      tryClose();
    };

    if (!loadDone) {
      window.addEventListener('load', onLoad, { once: true });
    }

    // Safety fallback so the overlay never gets stuck if an external asset stalls
    const maxTimer = window.setTimeout(() => {
      minDone = true;
      loadDone = true;
      tryClose();
    }, 2500);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      window.removeEventListener('load', onLoad);
    };
  }, []);

  if (hidden) return null;

  const copy = CLIENT_STATUS_COPY[lang];

  return (
    <div
      className={fading ? 'page-loader done' : 'page-loader'}
      aria-hidden={fading}
      aria-busy={!fading}
      aria-live="polite"
    >
      <div className="loading-card">
        <div className="loading-mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" width={28} height={28} />
          <span>Axtra MP</span>
        </div>
        <LoadingBars />
        <p className="loading-text">{copy.loadingLabel}</p>
      </div>
    </div>
  );
}
