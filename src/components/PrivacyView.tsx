'use client';

import React from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';
import { LangToggle } from './LangToggle';

export function PrivacyView() {
  const { t, lang } = useLanguage();
  const P = t.privacy;

  return (
    <>
      <header className="top">
        <div className="w">
          <nav className="nav">
            <Link className="brand" href={`/${lang}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" width={28} height={28} />
              Axtra MP
            </Link>
            <LangToggle />
          </nav>
        </div>
      </header>

      <main className="w doc">
        <Link className="back-link" href={`/${lang}`}>
          <Icon name="arrowLeft" size={16} />
          <span>{t.common.backHome}</span>
        </Link>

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
      </main>

      <footer>
        <div className="w">
          <span>
            Axtra MP · {t.common.webBy}{' '}
            <a
              href="https://github.com/ShirokamiRyzen"
              target="_blank"
              rel="noopener noreferrer"
            >
              ShirokamiRyzen
            </a>
          </span>
          <span>
            <Link href={`/${lang}/privacy`}>{t.common.privacy}</Link> · {t.common.font} (
            <a href="/licenses/Inter-OFL.txt">SIL OFL</a>)
          </span>
        </div>
      </footer>
    </>
  );
}
