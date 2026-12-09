'use client';

import React, { useState } from 'react';
import { GRADLE, MANIFEST, SDK_REPO, SOURCE, type SourceLang } from '@/lib/sdk-snippets';
import { DocShell } from './DocShell';
import { renderInline } from './Inline';
import { useLanguage } from './LanguageProvider';

const TAB_LABELS: Record<SourceLang, string> = { kotlin: 'Kotlin', java: 'Java' };

/** One snippet in Kotlin or Java: the reader's pick, Kotlin first. */
function SourceTabs() {
  const [shown, setShown] = useState<SourceLang>('kotlin');
  return (
    <div className="codetabs">
      <div className="codetabs-bar" role="tablist">
        {(Object.keys(SOURCE) as SourceLang[]).map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={shown === l}
            className={shown === l ? 'on' : undefined}
            onClick={() => setShown(l)}
          >
            {TAB_LABELS[l]}
          </button>
        ))}
      </div>
      <pre className="code" role="tabpanel">{SOURCE[shown]}</pre>
    </div>
  );
}

export function DevelopersView() {
  const { t } = useLanguage();
  const D = t.developers;

  return (
    <DocShell>
      <article>
        <h1>{D.title}</h1>
        <p className="updated">{D.updated}</p>
        {D.intro.map((p) => (
          <p key={p}>{renderInline(p)}</p>
        ))}

        <h2>{D.howHeading}</h2>
        <ol>
          {D.how.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ol>

        <h2>{D.abilitiesHeading}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{D.colCan}</th>
                <th>{D.colCannot}</th>
              </tr>
            </thead>
            <tbody>
              {D.abilities.map((row) => (
                <tr key={row.can}>
                  <td>{renderInline(row.can)}</td>
                  <td>{renderInline(row.cannot)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{D.abilitiesNote}</p>

        <h2>{D.startHeading}</h2>
        <p>{D.startDeps}</p>
        <pre className="code">{GRADLE}</pre>
        <p>{renderInline(D.startSource)}</p>
        <SourceTabs />
        <p>{D.startManifest}</p>
        <pre className="code">{MANIFEST}</pre>
        <p>{renderInline(D.startTry)}</p>

        <h2>{D.limitsHeading}</h2>
        <div className="table-wrap">
          <table>
            <tbody>
              {D.limits.map((row) => (
                <tr key={row.what}>
                  <td>{row.what}</td>
                  <td>{row.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>{D.licenseHeading}</h2>
        <p>{D.licenseBody}</p>

        <h2>{D.moreHeading}</h2>
        <p>
          {D.moreBody}{' '}
          <a href={SDK_REPO} target="_blank" rel="noopener noreferrer">
            github.com/fahrez182/axtra-network
          </a>
          .
        </p>
      </article>
    </DocShell>
  );
}
