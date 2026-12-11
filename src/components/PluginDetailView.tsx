'use client';

import React from 'react';
import Link from 'next/link';
import { formatBytes } from '@/lib/github-releases';
import { pickLocalized, type PluginDetail } from '@/lib/plugin-registry';
import { DocShell } from './DocShell';
import { Icon } from './Icon';
import { useLanguage } from './LanguageProvider';

interface PluginDetailViewProps {
  plugin: PluginDetail;
}

function formatDate(iso: string | null, lang: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

export function PluginDetailView({ plugin }: PluginDetailViewProps) {
  const { t, lang } = useLanguage();
  const P = t.plugins;

  const summary = pickLocalized(plugin.summary, lang);
  const description = pickLocalized(plugin.description, lang);
  const categoryLabel = pickLocalized(plugin.categoryLabel, lang);
  const release = plugin.release;
  const apk = release.primaryApk;
  const publishedDate = formatDate(release.publishedAt, lang);

  const initials = plugin.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <DocShell>
      <div className="plugin-detail">
        <Link className="plugin-store-back" href={`/${lang}/plugins`}>
          <Icon name="arrowLeft" size={15} />
          <span>{P.backToStore}</span>
        </Link>

        <header className="plugin-detail-head">
          {plugin.icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="plugin-avatar-img lg" src={plugin.icon} alt="" width={64} height={64} />
          ) : (
            <span className="plugin-avatar-fallback lg" aria-hidden="true">
              {initials || 'P'}
            </span>
          )}

          <div className="plugin-detail-title">
            <div className="plugin-card-row">
              <h1>{plugin.name}</h1>
              {release.tagName ? (
                <span className="plugin-ver">{release.tagName}</span>
              ) : (
                <span className="plugin-ver muted">{P.noReleaseYet}</span>
              )}
            </div>
            <p className="plugin-detail-summary">{summary}</p>
            <div className="plugin-card-meta">
              <span>
                {P.byAuthor}{' '}
                {plugin.author.url ? (
                  <a href={plugin.author.url} target="_blank" rel="noopener noreferrer">
                    {plugin.author.name}
                  </a>
                ) : (
                  plugin.author.name
                )}
              </span>
              <span>·</span>
              <span>{categoryLabel}</span>
              <span>·</span>
              <span>
                {plugin.stats.stars} {P.starsUnit}
              </span>
              <span>·</span>
              <span>
                {plugin.stats.totalDownloads} {P.downloadsUnit}
              </span>
            </div>
          </div>
        </header>

        <section className="plugin-download-bar">
          <div className="plugin-download-info">
            <span className="k">{P.latestRelease}</span>
            <strong>
              {release.hasRelease
                ? `${release.name || release.tagName}${publishedDate ? ` · ${publishedDate}` : ''}`
                : P.noReleaseYet}
            </strong>
            {apk ? (
              <span className="plugin-download-file">
                {apk.name} · {formatBytes(apk.size)}
              </span>
            ) : null}
          </div>
          <div className="plugin-download-actions">
            {apk ? (
              <a className="btn-primary" href={apk.downloadUrl}>
                <Icon name="download" size={16} />
                <span>{P.downloadApk}</span>
              </a>
            ) : null}
            <a
              className="btn-ghost"
              href={release.htmlUrl || plugin.releasesPageUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              <Icon name="arrowUpRight" size={15} />
            </a>
          </div>
        </section>

        {description ? (
          <section className="plugin-section">
            <p className="plugin-desc-text">{description}</p>
          </section>
        ) : null}

        <section className="plugin-meta-grid">
          <div>
            <span>{P.packageLabel}</span>
            <code>{plugin.packageName}</code>
          </div>
          {plugin.scheme ? (
            <div>
              <span>{P.schemeLabel}</span>
              <code>{plugin.scheme}://</code>
            </div>
          ) : null}
          {plugin.minAxtraVersion ? (
            <div>
              <span>{P.minAxtra}</span>
              <code>versionCode {plugin.minAxtraVersion}+</code>
            </div>
          ) : null}
          {plugin.license ? (
            <div>
              <span>{P.licenseLabel}</span>
              <code>{plugin.license}</code>
            </div>
          ) : null}
          <div>
            <span>{P.repoLabel}</span>
            <a href={plugin.repoUrl} target="_blank" rel="noopener noreferrer">
              {plugin.repo}
            </a>
          </div>
        </section>

        <section className="plugin-section">
          <h2>{P.installHeading}</h2>
          <ol className="plugin-install-list">
            {P.installSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {release.body ? (
          <section className="plugin-section">
            <h2>{P.releaseNotes}</h2>
            <pre className="plugin-notes">{release.body}</pre>
          </section>
        ) : null}

        {release.assets.length > 0 ? (
          <section className="plugin-section">
            <h2>{P.availableFiles}</h2>
            <ul className="plugin-assets-list">
              {release.assets.map((asset) => (
                <li key={asset.id}>
                  <a href={asset.downloadUrl}>
                    <span className="plugin-asset-name">{asset.name}</span>
                    <span className="plugin-asset-meta">
                      {formatBytes(asset.size)} · {asset.downloadCount} {P.downloadsUnit}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {release.olderReleases.length > 0 ? (
          <section className="plugin-section">
            <h2>{P.olderVersions}</h2>
            <ul className="plugin-assets-list">
              {release.olderReleases.map((old) => (
                <li key={old.id}>
                  <a
                    href={old.primaryApk?.downloadUrl ?? old.htmlUrl}
                    target={old.primaryApk ? undefined : '_blank'}
                    rel={old.primaryApk ? undefined : 'noopener noreferrer'}
                  >
                    <span className="plugin-asset-name">{old.name || old.tagName}</span>
                    <span className="plugin-asset-meta">
                      {formatDate(old.publishedAt, lang) ?? old.tagName}
                      {old.primaryApk ? ` · ${formatBytes(old.primaryApk.size)}` : ''}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </DocShell>
  );
}
