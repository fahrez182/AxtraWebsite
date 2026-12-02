'use client';

import React from 'react';
import { DocShell } from './DocShell';
import { useLanguage } from './LanguageProvider';

export function TermsView() {
  const { t } = useLanguage();
  const T = t.terms;

  return (
    <DocShell>
      <article>
        <h1>{T.title}</h1>
        <p className="updated">{T.updated}</p>
        <p>{T.intro}</p>
        {T.sections.map((sec) => (
          <React.Fragment key={sec.heading}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
          </React.Fragment>
        ))}
      </article>
    </DocShell>
  );
}
