'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { renderInline } from '@/components/Inline';
import { useLanguage } from '@/components/LanguageProvider';
import {
  formatBytes,
  SHOW_GITHUB_RELEASES,
  type GitHubReleaseInfo,
  type ReleaseEntry,
} from '@/lib/github-releases';

function formatDate(iso: string | null, lang: 'id' | 'en'): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function ReleaseNotes({ body, compact = false }: { body: string | null; compact?: boolean }) {
  if (!body) return null;
  const lines = body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd());

  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key}>
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(`ul-${idx}`);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
      return;
    }
    flushList(`ul-${idx}`);
    if (/^#{1,4}\s+/.test(line)) {
      blocks.push(<h4 key={`h-${idx}`}>{renderInline(line.replace(/^#{1,4}\s+/, ''))}</h4>);
    } else {
      blocks.push(<p key={`p-${idx}`}>{renderInline(line)}</p>);
    }
  });
  flushList('ul-end');

  if (blocks.length === 0) return null;
  return <div className={compact ? 'release-notes compact' : 'release-notes'}>{blocks}</div>;
}

function OlderReleaseRow({ entry, lang }: { entry: ReleaseEntry; lang: 'id' | 'en' }) {
  const { t } = useLanguage();
  const R = t.release;
  const published = formatDate(entry.publishedAt, lang);
  const href = entry.primaryApk?.downloadUrl ?? entry.htmlUrl;

  return (
    <li className="older-item">
      <div className="older-row-top">
        <div className="older-info">
          <div className="older-title">
            <b>{entry.name || entry.tagName}</b>
            <span className="tag">{entry.tagName}</span>
            {entry.prerelease && <span className="tag">{R.prereleaseBadge}</span>}
          </div>
          {published && (
            <small className="older-date">
              {R.publishedPrefix} {published}
            </small>
          )}
        </div>
        <a
          className="older-dl"
          href={href}
          target={entry.primaryApk ? undefined : '_blank'}
          rel="noopener noreferrer"
        >
          <Icon name={entry.primaryApk ? 'download' : 'arrowUpRight'} size={15} />
          <span>
            {entry.primaryApk
              ? `${R.downloadApk} · ${formatBytes(entry.primaryApk.size)}`
              : R.viewOnGithub}
          </span>
        </a>
      </div>
      <ReleaseNotes body={entry.body} compact />
    </li>
  );
}

export function HeroReleaseBar({
  release,
  playstoreUrl,
}: {
  release?: GitHubReleaseInfo | null;
  playstoreUrl?: string | null;
}) {
  const { t, lang } = useLanguage();
  const R = t.release;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const usePointer = typeof window.PointerEvent !== 'undefined';
    if (usePointer) {
      document.addEventListener('pointerdown', onDown);
    } else {
      document.addEventListener('touchstart', onDown, { passive: true });
      document.addEventListener('mousedown', onDown);
    }
    document.addEventListener('keydown', onKey);
    return () => {
      if (usePointer) {
        document.removeEventListener('pointerdown', onDown);
      } else {
        document.removeEventListener('touchstart', onDown);
        document.removeEventListener('mousedown', onDown);
      }
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!SHOW_GITHUB_RELEASES || !release?.hasRelease) {
    return (
      <div className="hero-actions">
        {playstoreUrl && (
          <a
            className="playstore-badge-link"
            href={playstoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={R.playStore}
          >
            <img
              src="/get-it-on-google-play-badge-en.svg"
              alt={R.playStore}
              className="playstore-badge"
              width={128}
              height={38}
            />
          </a>
        )}
        <a className="btn-ghost" href="#path">
          <span>{R.readMore}</span>
          <Icon name="chevronDown" size={15} />
        </a>
      </div>
    );
  }

  const latestHref = release.primaryApk?.downloadUrl ?? release.htmlUrl ?? release.releasesPageUrl;

  return (
    <div className="hero-actions" ref={wrapRef}>
      <a
        className="btn-primary"
        href={latestHref}
        target={release.primaryApk ? undefined : '_blank'}
        rel="noopener noreferrer"
      >
        <Icon name={release.primaryApk ? 'download' : 'arrowUpRight'} size={16} />
        <span>
          {release.primaryApk ? `${R.downloadApk} ${release.tagName}` : `${R.viewReleases} · ${release.tagName}`}
        </span>
        {release.primaryApk && <small>{formatBytes(release.primaryApk.size)}</small>}
      </a>

      {playstoreUrl && (
        <a
          className="playstore-badge-link"
          href={playstoreUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={R.playStore}
        >
          <img
            src="/get-it-on-google-play-badge-en.svg"
            alt={R.playStore}
            className="playstore-badge"
            width={128}
            height={38}
          />
        </a>
      )}

      <div className="ver-menu-wrap">
        <button
          type="button"
          className={open ? 'btn-ghost open' : 'btn-ghost'}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{R.otherVersions}</span>
          <Icon name="chevronDown" size={15} className={open ? 'chev rot' : 'chev'} />
        </button>

        <div className={open ? 'ver-popover open' : 'ver-popover'} role="menu">
          {release.olderReleases.length > 0 ? (
            <ul className="ver-popover-list">
              {release.olderReleases.map((entry, idx) => {
                const href = entry.primaryApk?.downloadUrl ?? entry.htmlUrl;
                const dt = formatDate(entry.publishedAt, lang);
                return (
                  <li key={entry.id} style={{ '--stagger': idx } as React.CSSProperties}>
                    <a
                      href={href}
                      role="menuitem"
                      target={entry.primaryApk ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                    >
                      <span className="vp-left">
                        <b>{entry.tagName}</b>
                        {dt && <small>{dt}</small>}
                      </span>
                      <span className="vp-right">
                        {entry.primaryApk ? formatBytes(entry.primaryApk.size) : 'GitHub'}
                        <Icon name={entry.primaryApk ? 'download' : 'arrowUpRight'} size={14} />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="ver-popover-empty">{R.noOlderVersions}</p>
          )}
          <a
            className="ver-popover-foot"
            href="#releases"
            onClick={() => setOpen(false)}
          >
            <span>{R.allReleases}</span>
            <Icon name="chevronDown" size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}

export function ReleaseSection({
  release,
  playstoreUrl,
}: {
  release?: GitHubReleaseInfo | null;
  playstoreUrl?: string | null;
}) {
  const { t, lang } = useLanguage();
  const R = t.release;
  const [showOlder, setShowOlder] = useState(false);

  if (!SHOW_GITHUB_RELEASES || !release) return null;

  const published = formatDate(release.publishedAt, lang);

  const latestHref = release.primaryApk?.downloadUrl ?? release.htmlUrl ?? release.releasesPageUrl;

  return (
    <section className="release-strip" id="releases" aria-label={R.kicker} data-reveal="">
      <div className="release-head">
        <div>
          <div className="k">{R.kicker}</div>
          <h2>{release.hasRelease ? release.name || release.tagName : R.noReleaseTitle}</h2>
        </div>

        <div className="release-head-actions">
          {release.hasRelease && (
            <a
              className="btn-primary compact"
              href={latestHref}
              target={release.primaryApk ? undefined : '_blank'}
              rel="noopener noreferrer"
            >
              <Icon name={release.primaryApk ? 'download' : 'arrowUpRight'} size={15} />
              <span>
                {release.primaryApk
                  ? `${R.downloadApk} ${release.tagName}`
                  : R.viewOnGithub}
              </span>
              {release.primaryApk && <small>{formatBytes(release.primaryApk.size)}</small>}
            </a>
          )}
          {playstoreUrl && (
            <a
              className="playstore-badge-link compact"
              href={playstoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={R.playStore}
            >
              <img
                src="/get-it-on-google-play-badge-en.svg"
                alt={R.playStore}
                className="playstore-badge"
                width={115}
                height={34}
              />
            </a>
          )}
          <span className="release-status-pill">
            <Icon name={release.hasRelease ? 'phone' : 'clock'} size={15} />
            <span>{release.hasRelease ? R.officialBadge : R.comingSoonBadge}</span>
          </span>
        </div>
      </div>

      {release.hasRelease ? (
        <div className="release-body">
          <div className="release-meta">
            <span className={release.prerelease ? 'tag' : 'tag acc'}>
              {release.prerelease ? R.prereleaseBadge : R.latestBadge}
            </span>
            {release.tagName && <span className="tag">{release.tagName}</span>}
            <span className="tag">Android</span>
            {published && (
              <span className="release-date">
                {R.publishedPrefix} {published}
              </span>
            )}
          </div>

          {release.body && (
            <div className="release-changelog">
              <div className="release-notes-label">{R.notesLabel}</div>
              <ReleaseNotes body={release.body} />
            </div>
          )}

          {release.assets.length > 0 && (
            <ul className="release-assets" aria-label={R.packagesLabel}>
              {release.assets.map((asset) => (
                <li key={asset.id}>
                  <a href={asset.downloadUrl} rel="noopener noreferrer">
                    <span className="asset-name">
                      <Icon name="download" size={16} />
                      <b>{asset.name}</b>
                    </span>
                    <span className="asset-meta">
                      <span>{formatBytes(asset.size)}</span>
                      {asset.downloadCount > 0 && (
                        <span>
                          · {asset.downloadCount.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}{' '}
                          {R.downloadsUnit}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="older-wrap">
            <button
              type="button"
              className={showOlder ? 'older-toggle open' : 'older-toggle'}
              aria-expanded={showOlder}
              onClick={() => setShowOlder((v) => !v)}
            >
              <span>{R.previousVersions}</span>
              <span className="older-count">{release.olderReleases.length}</span>
              <Icon name="chevronDown" size={15} className={showOlder ? 'chev rot' : 'chev'} />
            </button>

            <div className={showOlder ? 'older-drawer open' : 'older-drawer'}>
              <div className="older-drawer-inner">
                {release.olderReleases.length > 0 ? (
                  <ul className="older-list">
                    {release.olderReleases.map((entry) => (
                      <OlderReleaseRow key={entry.id} entry={entry} lang={lang} />
                    ))}
                  </ul>
                ) : (
                  <p className="older-empty">{R.noOlderVersions}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="release-empty">{R.noReleaseBody}</p>
      )}
    </section>
  );
}
