'use client';

import React from 'react';
import { DocShell } from './DocShell';
import { useLanguage } from './LanguageProvider';

export function PrivacyView() {
  const { t } = useLanguage();
  const P = t.privacy;

  return (
    <DocShell>
      <article>
        <h1>{P.title}</h1>
        <p className="updated">{P.updated}</p>
        <p>{P.intro}</p>

        <h2>{P.onDevice.heading}</h2>
        <p>{P.onDevice.p1}</p>
        <p>{P.onDevice.p2}</p>

        <h2>{P.sentOut.heading}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{P.sentOut.colService}</th>
                <th>{P.sentOut.colData}</th>
                <th>{P.sentOut.colWhen}</th>
              </tr>
            </thead>
            <tbody>
              {P.sentOut.rows.map((row) => (
                <tr key={row.service}>
                  <td>
                    <strong>{row.service}</strong>
                    {row.serviceNote}
                  </td>
                  <td>{row.data}</td>
                  <td>{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {P.sentOut.googleNoteBefore}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            {P.sentOut.googleLinkText}
          </a>
          {P.sentOut.googleNoteAfter}
        </p>

        <h2>{P.permissions.heading}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{P.permissions.colPermission}</th>
                <th>{P.permissions.colPurpose}</th>
              </tr>
            </thead>
            <tbody>
              {P.permissions.rows.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>{row.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {P.sections.map((sec) => (
          <React.Fragment key={sec.heading}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
          </React.Fragment>
        ))}
      </article>
    </DocShell>
  );
}
