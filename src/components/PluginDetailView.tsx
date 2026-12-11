'use client';

import React, { useEffect, useState } from 'react';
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

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const ver = release.tagName ? ` (${release.tagName})` : '';
    document.title = `${plugin.name}${ver} — Axtra MP`;
  }, [plugin.name, release.tagName, lang]);

  const initials = plugin.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <DocShell wide backHref={`/${lang}/plugins`} backLabel={P.backToStore}>
      <div className="plugin-detail">
        <header className="plugin-detail-head">
          {plugin.icon && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="plugin-avatar-img lg"
              src={plugin.icon}
              alt=""
              width={68}
              height={68}
              onError={() => setImgFailed(true)}
            />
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

        <div className="plugin-detail-layout">
          <div className="plugin-detail-main">
            {description ? (
              <section className="plugin-section">
                <h2>{P.aboutHeading}</h2>
                <p className="plugin-desc-text">{description}</p>
              </section>
            ) : null}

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

          <aside className="plugin-detail-aside">
            <div className="plugin-aside-card">
              <span className="k">{P.latestRelease}</span>
              <strong className="plugin-aside-ver">
                {release.hasRelease
                  ? `${release.tagName}${publishedDate ? ` · ${publishedDate}` : ''}`
                  : P.noReleaseYet}
              </strong>
              {apk ? (
                <span className="plugin-download-file">
                  {apk.name} ({formatBytes(apk.size)})
                </span>
              ) : null}

              <div className="plugin-aside-actions">
                {apk ? (
                  <a className="btn-primary plugin-aside-btn" href={apk.downloadUrl}>
                    <Icon name="download" size={16} />
                    <span>{P.downloadApk}</span>
                  </a>
                ) : null}
                <a
                  className="btn-ghost plugin-aside-btn"
                  href={release.htmlUrl || plugin.releasesPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>GitHub</span>
                  <Icon name="arrowUpRight" size={15} />
                </a>
              </div>
            </div>

            <div className="plugin-aside-card plugin-specs-card">
              <div className="plugin-spec-row">
                <span>{P.packageLabel}</span>
                <code>{plugin.packageName}</code>
              </div>
              {plugin.scheme ? (
                <div className="plugin-spec-row">
                  <span>{P.schemeLabel}</span>
                  <code>{plugin.scheme}://</code>
                </div>
              ) : null}
              {plugin.minAxtraVersion ? (
                <div className="plugin-spec-row">
                  <span>{P.minAxtra}</span>
                  <code>versionCode {plugin.minAxtraVersion}+</code>
                </div>
              ) : null}
              {plugin.license ? (
                <div className="plugin-spec-row">
                  <span>{P.licenseLabel}</span>
                  <code>{plugin.license}</code>
                </div>
              ) : null}
              <div className="plugin-spec-row">
                <span>{P.repoLabel}</span>
                <a href={plugin.repoUrl} target="_blank" rel="noopener noreferrer">
                  {plugin.repo}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DocShell>
  );
}
