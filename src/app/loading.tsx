'use client';

import React, { useEffect, useState } from 'react';
import type { Lang } from '@/i18n/types';
import { CLIENT_STATUS_COPY, detectClientLang } from '@/lib/status-copy';

export default function Loading() {
  const [lang, setLang] = useState<Lang>('id');

  useEffect(() => {
    setLang(detectClientLang());
  }, []);

  const copy = CLIENT_STATUS_COPY[lang];

  return (
    <main className="loading-screen" aria-busy="true" aria-live="polite">
      <div className="loading-card">
        <div className="loading-mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" width={28} height={28} />
          <span>Axtra MP</span>
        </div>
        <div className="loading-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <p className="loading-text">{copy.loadingLabel}</p>
      </div>
    </main>
  );
}
