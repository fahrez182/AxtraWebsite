'use client';

import React from 'react';
import type { LicenseComponentRow } from '@/i18n/types';
import { LICENSE_TEXTS } from '@/lib/licenses';
import { DocShell } from './DocShell';
import { useLanguage } from './LanguageProvider';

function ComponentTable({
  colComponent,
  colLicense,
  colPurpose,
  rows,
}: {
  colComponent: string;
  colLicense: string;
  colPurpose: string;
  rows: LicenseComponentRow[];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{colComponent}</th>
            <th>{colLicense}</th>
            <th>{colPurpose}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <strong>
                  {row.url ? (
                    <a href={row.url} target="_blank" rel="noopener noreferrer">
                      {row.name}
                    </a>
                  ) : (
                    row.name
                  )}
                </strong>
                {(row.version || row.author) && (
                  <span className="license-meta">
                    {[row.version, row.author].filter(Boolean).join(' · ')}
                  </span>
                )}
              </td>
              <td>
                <span className="license-badge">{row.license}</span>
              </td>
              <td>{row.purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LicensesView() {
  const { t } = useLanguage();
  const L = t.licenses;

  return (
    <DocShell>
      <article>
        <h1>{L.title}</h1>
        <p className="updated">{L.updated}</p>
        <p>{L.intro}</p>

        <h2>{L.runtime.heading}</h2>
        <ComponentTable
          colComponent={L.colComponent}
          colLicense={L.colLicense}
          colPurpose={L.colPurpose}
          rows={L.runtime.rows}
        />

        <h2>{L.tooling.heading}</h2>
        <ComponentTable
          colComponent={L.colComponent}
          colLicense={L.colLicense}
          colPurpose={L.colPurpose}
          rows={L.tooling.rows}
        />

        <h2>{L.assets.heading}</h2>
        <ComponentTable
          colComponent={L.colComponent}
          colLicense={L.colLicense}
          colPurpose={L.colPurpose}
          rows={L.assets.rows}
        />

        <h2>{L.textsHeading}</h2>
        <p>{L.textsNote}</p>

        <div className="license-list">
          {LICENSE_TEXTS.map((entry) => (
            <details key={entry.id} className="license-box">
              <summary>
                <span className="license-box-title">{entry.name}</span>
                <span className="license-box-holders">{entry.holders}</span>
              </summary>
              <div className="license-box-body">
                {entry.rawHref && (
                  <p className="license-raw">
                    <a href={entry.rawHref} target="_blank" rel="noopener noreferrer">
                      {L.rawOflLink}
                    </a>
                  </p>
                )}
                <pre className="license-pre">{entry.body}</pre>
              </div>
            </details>
          ))}
        </div>
      </article>
    </DocShell>
  );
}
