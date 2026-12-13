'use client';

import React, { useEffect, useState } from 'react';
import { formatBytes } from '@/lib/github-releases';
import {
  DEFAULT_LATEST_AXTRA_SDK,
  formatAxtraNetworkRequirement,
  getAxtraNetworkCompatibility,
  pickLocalized,
  type AxtraNetworkSdkInfo,
  type PluginDetail,
} from '@/lib/plugin-registry';
import { DocShell } from './DocShell';
import { Icon, VerifiedBadge } from './Icon';
import { useLanguage } from './LanguageProvider';

interface PluginDetailViewProps {
  plugin: PluginDetail;
  latestSdk?: AxtraNetworkSdkInfo;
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

function renderReleaseInline(text: string): React.ReactNode[] {
  const tokenPattern =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+|\([0-9a-f]{7,10}\))/g;
  const parts = text.split(tokenPattern);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    const mdLink = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
    if (mdLink) {
      return (
        <a key={idx} href={mdLink[2]} target="_blank" rel="noopener noreferrer">
          {mdLink[1]}
        </a>
      );
    }
    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      const display = part.replace(/^https?:\/\/github\.com\//, '');
      return (
        <a key={idx} href={part} target="_blank" rel="noopener noreferrer">
          {display}
        </a>
      );
    }
    if (/^\([0-9a-f]{7,10}\)$/.test(part)) {
      return (
        <code key={idx} className="plugin-commit">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function PluginReleaseNotes({ body }: { body: string }) {
  const lines = body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\t+/g, ' ').trim());

  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key}>
        {listItems.map((item, i) => (
          <li key={i}>{renderReleaseInline(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.replace(/\s{2,}/g, ' ');
    if (!line) {
      flushList(`ul-${idx}`);
      return;
    }

    const listMatch = /^[-*]\s+(.+)$/.exec(line);
    if (listMatch) {
      listItems.push(listMatch[1].trim());
      return;
    }

    flushList(`ul-${idx}`);

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2].trim();
      if (level <= 2) {
        blocks.push(
          <h3 key={`h-${idx}`} className="plugin-notes-title">
            {renderReleaseInline(content)}
          </h3>
        );
      } else {
        blocks.push(
          <h4 key={`h-${idx}`} className="plugin-notes-sub">
            {renderReleaseInline(content)}
          </h4>
        );
      }
      return;
    }

    blocks.push(<p key={`p-${idx}`}>{renderReleaseInline(line)}</p>);
  });

  flushList('ul-end');
  if (blocks.length === 0) return null;

  return <div className="plugin-notes">{blocks}</div>;
}

export function PluginDetailView({
  plugin,
  latestSdk = DEFAULT_LATEST_AXTRA_SDK,
}: PluginDetailViewProps) {
  const { t, lang } = useLanguage();
  const P = t.plugins;

  const summary = pickLocalized(plugin.summary, lang);
  const description = pickLocalized(plugin.description, lang);
  const categoryLabel = pickLocalized(plugin.categoryLabel, lang);
  const release = plugin.release;
  const apk = release.primaryApk;
  const publishedDate = formatDate(release.publishedAt, lang);
  const sdkRequirement = formatAxtraNetworkRequirement(
    plugin.minAxtraNetwork,
    plugin.minAxtraVersion
  );
  const sdkStatus = getAxtraNetworkCompatibility(
    sdkRequirement?.versionCode,
    latestSdk.versionCode
  );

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
              <span className="plugin-author">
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
                {plugin.is_verified_publisher === true ? (
                  <VerifiedBadge label={P.verifiedPublisher} size={16} />
                ) : null}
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
                {P.installSteps.map((step, idx) => (
                  <li key={step}>
                    <span className="plugin-install-num" aria-hidden="true">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="plugin-install-copy">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {release.body ? (
              <section className="plugin-section">
                <h2>{P.releaseNotes}</h2>
                <PluginReleaseNotes body={release.body} />
              </section>
            ) : null}

            {release.assets.length > 0 ? (
              <section className="plugin-section">
                <h2>{P.availableFiles}</h2>
                <ul className="plugin-assets-list">
                  {release.assets.map((asset) => (
                    <li key={asset.id}>
                      <a href={asset.downloadUrl}>
                        <span className="plugin-asset-info">
                          <span className="plugin-asset-name">{asset.name}</span>
                          <span className="plugin-asset-meta">
                            {formatBytes(asset.size)} · {asset.downloadCount} {P.downloadsUnit}
                          </span>
                        </span>
                        <Icon name="download" size={16} className="plugin-asset-ico" />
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
                        <span className="plugin-asset-info">
                          <span className="plugin-asset-name">{old.name || old.tagName}</span>
                          <span className="plugin-asset-meta">
                            {formatDate(old.publishedAt, lang) ?? old.tagName}
                            {old.primaryApk ? ` · ${formatBytes(old.primaryApk.size)}` : ''}
                          </span>
                        </span>
                        <Icon
                          name={old.primaryApk ? 'download' : 'arrowUpRight'}
                          size={16}
                          className="plugin-asset-ico"
                        />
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
              {sdkRequirement ? (
                <div className="plugin-spec-row">
                  <span>{P.minAxtra}</span>
                  <code>
                    {sdkRequirement.versionCode != null
                      ? `${sdkRequirement.versionName}+ (code ${sdkRequirement.versionCode})`
                      : `${sdkRequirement.versionName}+`}
                  </code>
                  {sdkStatus === 'unsupported' ? (
                    <span
                      className="plugin-sdk-note unsupported"
                      title={`${P.sdkUnsupportedHint} (${latestSdk.versionName})`}
                    >
                      {P.sdkUnsupported}
                    </span>
                  ) : sdkStatus === 'deprecated' ? (
                    <span className="plugin-sdk-note deprecated" title={P.sdkDeprecatedHint}>
                      {P.sdkDeprecated}
                    </span>
                  ) : sdkStatus === 'outdated' ? (
                    <span
                      className="plugin-sdk-note outdated"
                      title={`${P.sdkOutdatedHint} (${latestSdk.versionName})`}
                    >
                      {P.sdkOutdated}
                    </span>
                  ) : null}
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
