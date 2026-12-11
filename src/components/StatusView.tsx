'use client';

import React from 'react';
import Link from 'next/link';
import { LANGS, type Lang } from '@/i18n/types';
import { Icon } from './Icon';
import { Rising } from './Rising';
import { FooterShell, type FooterColumn } from './SiteChrome';
import { SkyCanvas } from './SkyCanvas';

export interface StatusAction {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: string;
}

export interface StatusLinkItem {
  label: string;
  href: string;
}

interface StatusViewProps {
  code: string;
  kicker: string;
  title: string;
  body: string;
  lang: Lang;
  langLabel: string;
  onLangChange?: (next: Lang) => void;
  signalKind?: 'flat' | 'broken';
  useSky?: boolean;
  hardLinks?: boolean;
  metaLabel?: string;
  metaValue?: string;
  primaryAction: StatusAction;
  secondaryAction?: StatusAction;
  quickLinksLabel?: string;
  quickLinks?: StatusLinkItem[];
  navLinks?: StatusLinkItem[];
  footer: {
    note: string;
    webBy: string;
    columns: FooterColumn[];
  };
}

function SignalGraphic({ kind }: { kind: 'flat' | 'broken' }) {
  if (kind === 'broken') {
    return (
      <svg className="status-signal" viewBox="0 0 240 36" fill="none" aria-hidden="true">
        <path
          d="M2 18 H44 L54 6 L64 30 L74 11 L82 18 H104"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M114 10 L126 26 M126 10 L114 26"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M136 18 H158 L166 25 L176 12 L184 18 H238"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="3 5"
          opacity="0.55"
        />
      </svg>
    );
  }

  return (
    <svg className="status-signal" viewBox="0 0 240 36" fill="none" aria-hidden="true">
      <path
        d="M2 18 H38 L48 7 L58 29 L68 10 L76 24 L84 18 H118"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M124 18 H238"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="2 6"
        opacity="0.45"
      />
      <circle cx="118" cy="18" r="2.5" fill="currentColor" />
    </svg>
  );
}

function ActionButton({
  action,
  variant,
  hardLinks,
}: {
  action: StatusAction;
  variant: 'primary' | 'ghost';
  hardLinks?: boolean;
}) {
  const cls = variant === 'primary' ? 'btn-primary' : 'btn-ghost';
  const content = (
    <>
      {action.icon ? <Icon name={action.icon} size={16} /> : null}
      <span>{action.label}</span>
    </>
  );

  if (action.onClick) {
    return (
      <button type="button" className={cls} onClick={action.onClick}>
        {content}
      </button>
    );
  }

  if (action.href) {
    if (hardLinks) {
      return (
        <a className={cls} href={action.href}>
          {content}
        </a>
      );
    }
    return (
      <Link className={cls} href={action.href}>
        {content}
      </Link>
    );
  }

  return null;
}

export function StatusView({
  code,
  kicker,
  title,
  body,
  lang,
  langLabel,
  onLangChange,
  signalKind = 'flat',
  useSky = true,
  hardLinks = false,
  metaLabel,
  metaValue,
  primaryAction,
  secondaryAction,
  quickLinksLabel,
  quickLinks,
  navLinks,
  footer,
}: StatusViewProps) {
  const activeIdx = LANGS.indexOf(lang);
  const homeHref = `/${lang}`;

  return (
    <div className="status-shell">
      <header className={useSky ? 'status-hero' : 'status-hero status-hero-flat'}>
        {useSky ? <SkyCanvas variant="status" /> : null}
        <div className="w">
          <nav className="nav">
            {hardLinks ? (
              <a className="brand" href={homeHref}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="" width={28} height={28} />
                Axtra MP
              </a>
            ) : (
              <Link className="brand" href={homeHref}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="" width={28} height={28} />
                Axtra MP
              </Link>
            )}

            <div className="nav-right">
              {navLinks && navLinks.length > 0 ? (
                <div className="nav-links">
                  {navLinks.map((item) =>
                    hardLinks ? (
                      <a key={item.href} className="nav-link" href={item.href}>
                        {item.label}
                      </a>
                    ) : (
                      <Link key={item.href} className="nav-link" href={item.href}>
                        {item.label}
                      </Link>
                    )
                  )}
                </div>
              ) : null}

              {onLangChange ? (
                <div className="lang" role="group" aria-label={langLabel}>
                  <span
                    className="lang-pill"
                    aria-hidden="true"
                    style={{ transform: `translateX(${activeIdx * 100}%)` }}
                  />
                  {LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onLangChange(l)}
                      aria-pressed={l === lang}
                      lang={l}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="status-hero-body">
            <Rising text={kicker} />
            <div className="status-code-row">
              <div className="status-code" aria-hidden="true">
                {code}
              </div>
              <SignalGraphic kind={signalKind} />
            </div>
            <h1>{title}</h1>
            <p>{body}</p>
            <div className="status-actions">
              <ActionButton action={primaryAction} variant="primary" hardLinks={hardLinks} />
              {secondaryAction ? (
                <ActionButton action={secondaryAction} variant="ghost" hardLinks={hardLinks} />
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main className="w status-main">
        <div className="status-panel">
          {metaLabel && metaValue ? (
            <div className="status-meta">
              <span className="status-meta-label">{metaLabel}</span>
              <code>{metaValue}</code>
            </div>
          ) : null}

          {quickLinks && quickLinks.length > 0 ? (
            <section className="status-links-wrap" aria-label={quickLinksLabel}>
              {quickLinksLabel ? <span className="status-links-label">{quickLinksLabel}</span> : null}
              <ul className="status-links">
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    {hardLinks ? (
                      <a href={item.href}>
                        <span>{item.label}</span>
                        <Icon name="arrowUpRight" size={15} />
                      </a>
                    ) : (
                      <Link href={item.href}>
                        <span>{item.label}</span>
                        <Icon name="arrowUpRight" size={15} />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </main>

      <FooterShell
        homeHref={homeHref}
        note={footer.note}
        webBy={footer.webBy}
        columns={footer.columns}
        hardLinks={hardLinks}
      />
    </div>
  );
}
