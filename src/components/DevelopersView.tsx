'use client';

import React, { useState } from 'react';
import { GRADLE, MANIFEST, SDK_REPO, SOURCE, type GradleLang, type SourceLang } from '@/lib/sdk-snippets';
import { DocShell } from './DocShell';
import { renderInline } from './Inline';
import { useLanguage } from './LanguageProvider';

const SOURCE_LABELS: Record<SourceLang, string> = { kotlin: 'Kotlin', java: 'Java' };
const GRADLE_LABELS: Record<GradleLang, string> = { kts: 'Kotlin DSL', groovy: 'Groovy' };

/** The SDK repository's documents, each under its label in this page's language. */
const DOCS = [
  ['docs/plugin-guide.md', 'docGuide'],
  ['docs/reference.md', 'docReference'],
  ['docs/troubleshooting.md', 'docTroubleshooting'],
] as const;

/** One snippet in the reader's pick of languages, the first one shown first. */
function CodeTabs<K extends string>({ code, labels }: { code: Record<K, string>; labels: Record<K, string> }) {
  const keys = Object.keys(code) as K[];
  const [shown, setShown] = useState<K>(keys[0]);
  return (
    <div className="codetabs">
      <div className="codetabs-bar" role="tablist">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={shown === k}
            className={shown === k ? 'on' : undefined}
            onClick={() => setShown(k)}
          >
            {labels[k]}
          </button>
        ))}
      </div>
      <pre className="code" role="tabpanel">{code[shown]}</pre>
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
        <CodeTabs code={GRADLE} labels={GRADLE_LABELS} />
        <p>{renderInline(D.startSource)}</p>
        <CodeTabs code={SOURCE} labels={SOURCE_LABELS} />
        <p>{D.startManifest}</p>
        <pre className="code">{MANIFEST}</pre>
        <p>{renderInline(D.startTry)}</p>

        <h2>{D.versionsHeading}</h2>
        <ul>
          {D.versions.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>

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
          :
        </p>
        <ul>
          {DOCS.map(([file, label]) => (
            <li key={file}>
              <a href={`${SDK_REPO}/blob/main/${file}`} target="_blank" rel="noopener noreferrer">
                {D[label]}
              </a>
            </li>
          ))}
        </ul>
      </article>
    </DocShell>
  );
}
