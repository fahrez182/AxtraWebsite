'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import { LangToggle } from './LangToggle';

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: FooterLinkItem[];
}

interface FooterShellProps {
  homeHref: string;
  note: string;
  columns: FooterColumn[];
  webBy: string;
  hardLinks?: boolean;
}

/** Shared top navigation bar: brand on the left, Plugins + Dev + language switch on the right. */
export function SiteNav() {
  const { t, lang } = useLanguage();
  const pathname = usePathname() || '';

  const isPlugins =
    pathname === `/${lang}/plugins` ||
    pathname.startsWith(`/${lang}/plugins/`) ||
    pathname === '/plugins' ||
    pathname.startsWith('/plugins/');

  const isDev =
    pathname === `/${lang}/developers` ||
    pathname.startsWith(`/${lang}/developers/`) ||
    pathname === '/developers' ||
    pathname.startsWith('/developers/');

  return (
    <nav className="nav">
      <Link className="brand" href={`/${lang}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="" width={26} height={26} />
        <span>Axtra MP</span>
      </Link>

      <div className="nav-right">
        <div className="nav-links">
          <Link
            className={isPlugins ? 'nav-link active' : 'nav-link'}
            href={`/${lang}/plugins`}
            aria-current={isPlugins ? 'page' : undefined}
          >
            {t.common.plugins}
          </Link>
          <Link
            className={isDev ? 'nav-link active' : 'nav-link'}
            href={`/${lang}/developers`}
            aria-label={t.common.developers}
            aria-current={isDev ? 'page' : undefined}
          >
            {t.common.dev}
          </Link>
        </div>
        <LangToggle />
      </div>
    </nav>
  );
}

/** Presentational 2-tier footer shared across standard pages and status/error views. */
export function FooterShell({
  homeHref,
  note,
  columns,
  webBy,
  hardLinks = false,
}: FooterShellProps) {
  return (
    <footer className="site-footer">
      <div className="w">
        <div className="footer-top">
          <div className="footer-brand">
            {hardLinks ? (
              <a className="footer-mark" href={homeHref}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="" width={20} height={20} />
                <span>Axtra MP</span>
              </a>
            ) : (
              <Link className="footer-mark" href={homeHref}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="" width={20} height={20} />
                <span>Axtra MP</span>
              </Link>
            )}
            <p className="footer-note">{note}</p>
          </div>

          <div className="footer-cols">
            {columns.map((col) => (
              <div className="footer-col" key={col.heading}>
                <span className="footer-heading">{col.heading}</span>
                <ul>
                  {col.links.map((item) => (
                    <li key={item.href}>
                      {hardLinks ? (
                        <a href={item.href}>{item.label}</a>
                      ) : (
                        <Link href={item.href}>{item.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            {webBy}{' '}
            <a
              href="https://github.com/ShirokamiRyzen"
              target="_blank"
              rel="noopener noreferrer"
            >
              ShirokamiRyzen
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

/** Standard localized footer used by HomeView and DocShell. */
export function SiteFooter() {
  const { t, lang } = useLanguage();

  return (
    <FooterShell
      homeHref={`/${lang}`}
      note={t.common.footerNote}
      webBy={t.common.webBy}
      columns={[
        {
          heading: t.common.footerExplore,
          links: [
            { label: t.common.plugins, href: `/${lang}/plugins` },
            { label: t.common.developers, href: `/${lang}/developers` },
            { label: t.common.contact, href: `/${lang}/contact` },
          ],
        },
        {
          heading: t.common.footerLegal,
          links: [
            { label: t.common.privacy, href: `/${lang}/privacy` },
            { label: t.common.terms, href: `/${lang}/terms` },
            { label: t.common.licenses, href: `/${lang}/licenses` },
          ],
        },
      ]}
    />
  );
}
