'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { formatBytes } from '@/lib/github-releases';
import {
  DEFAULT_LATEST_AXTRA_SDK,
  formatAxtraNetworkRequirement,
  getAxtraNetworkCompatibility,
  getPluginPath,
  pickLocalized,
  type AxtraNetworkSdkInfo,
  type PluginCatalogResponse,
  type PluginSummary,
} from '@/lib/plugin-registry';
import { DocShell } from './DocShell';
import { Icon, VerifiedBadge } from './Icon';
import { useLanguage } from './LanguageProvider';

interface PluginsViewProps {
  catalog: PluginCatalogResponse;
  latestSdk?: AxtraNetworkSdkInfo;
}

type SortKey = 'latest' | 'popular' | 'name';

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

function PluginAvatar({ plugin }: { plugin: PluginSummary }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (plugin.icon && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="plugin-avatar-img"
        src={plugin.icon}
        alt=""
        width={48}
        height={48}
        onError={() => setImgFailed(true)}
      />
    );
  }
  const letters = plugin.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <span className="plugin-avatar-fallback" aria-hidden="true">
      {letters || 'P'}
    </span>
  );
}

export function PluginsView({
  catalog,
  latestSdk = DEFAULT_LATEST_AXTRA_SDK,
}: PluginsViewProps) {
  const { t, lang } = useLanguage();
  const P = t.plugins;

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('latest');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.plugins.filter((plugin) => {
      if (selectedCategory !== 'all' && plugin.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const summary = pickLocalized(plugin.summary, lang).toLowerCase();
      return (
        plugin.name.toLowerCase().includes(q) ||
        plugin.id.toLowerCase().includes(q) ||
        plugin.author.name.toLowerCase().includes(q) ||
        summary.includes(q) ||
        plugin.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        const dlDiff = (b.stats.totalDownloads ?? 0) - (a.stats.totalDownloads ?? 0);
        if (dlDiff !== 0) return dlDiff;
        return (b.stats.stars ?? 0) - (a.stats.stars ?? 0);
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      const timeA = a.latestRelease?.publishedAt ? Date.parse(a.latestRelease.publishedAt) : 0;
      const timeB = b.latestRelease?.publishedAt ? Date.parse(b.latestRelease.publishedAt) : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.name.localeCompare(b.name);
    });
  }, [catalog.plugins, lang, query, selectedCategory, sortBy]);

  const syncedDate = formatDate(catalog.generatedAt, lang);
  const hasFilters = query.trim().length > 0 || selectedCategory !== 'all';

  return (
    <DocShell wide>
      <div className="plugins-page">
        <header className="plugins-head">
          <div className="plugins-head-copy">
            <div className="k">{P.kicker}</div>
            <h1>{P.title}</h1>
            <p className="plugins-sub">{P.subtitle}</p>
          </div>
          <div className="plugins-head-side">
            <div className="plugins-actions">
              <a
                className="btn-primary"
                href={catalog.registryRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{P.submitPlugin}</span>
                <Icon name="arrowUpRight" size={16} />
              </a>
              <Link className="btn-ghost" href={`/${lang}/developers`}>
                <span>{P.sdkGuide}</span>
              </Link>
            </div>
            {syncedDate ? (
              <span className="plugins-synced">
                {P.syncedPrefix} · {syncedDate}
              </span>
            ) : null}
          </div>
        </header>

        <div className="plugins-toolbar">
          <div className="plugins-toolbar-top">
            <label className="plugins-search">
              <Icon name="search" size={16} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={P.searchPlaceholder}
                aria-label={P.searchPlaceholder}
              />
              {query ? (
                <button
                  type="button"
                  className="plugins-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              ) : null}
            </label>

            <div className="plugins-sort" role="tablist" aria-label="Sort">
              {(
                [
                  ['latest', P.sortLatest],
                  ['popular', P.sortPopular],
                  ['name', P.sortName],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={sortBy === key}
                  className={sortBy === key ? 'plugins-sort-btn on' : 'plugins-sort-btn'}
                  onClick={() => setSortBy(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {catalog.categories.length > 0 ? (
            <div className="plugins-cats" role="tablist" aria-label={P.allCategories}>
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                className={selectedCategory === 'all' ? 'plugin-cat on' : 'plugin-cat'}
                onClick={() => setSelectedCategory('all')}
              >
                {P.allCategories}
                <span>{catalog.plugins.length}</span>
              </button>
              {catalog.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.id}
                  className={
                    selectedCategory === cat.id
                      ? 'plugin-cat on'
                      : cat.count === 0
                        ? 'plugin-cat empty'
                        : 'plugin-cat'
                  }
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {pickLocalized(cat.label, lang)}
                  <span>{cat.count}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {catalog.plugins.length === 0 ? (
          <div className="plugins-empty">
            <h2>{P.noPluginsTitle}</h2>
            <p>{P.noPluginsBody}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="plugins-empty">
            <p>{P.noSearchResults}</p>
            {hasFilters ? (
              <button
                type="button"
                className="btn-ghost plugins-reset-btn"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('all');
                }}
              >
                {P.clearFilters}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="plugins-grid">
            {filtered.map((plugin) => {
              const summary = pickLocalized(plugin.summary, lang);
              const categoryLabel = pickLocalized(plugin.categoryLabel, lang);
              const apk = plugin.latestRelease?.primaryApk ?? null;
              const versionTag = plugin.latestRelease?.tagName ?? null;
              const detailHref = getPluginPath(plugin, lang);
              const sdkReq = formatAxtraNetworkRequirement(
                plugin.minAxtraNetwork,
                plugin.minAxtraVersion
              );
              const sdkStatus = getAxtraNetworkCompatibility(
                sdkReq?.versionCode,
                latestSdk.versionCode
              );

              return (
                <article className="plugin-card" key={plugin.id}>
                  <div className="plugin-card-top">
                    <Link className="plugin-avatar-link" href={detailHref}>
                      <PluginAvatar plugin={plugin} />
                    </Link>
                    <div className="plugin-card-title">
                      <div className="plugin-card-row">
                        <h2>
                          <Link href={detailHref}>{plugin.name}</Link>
                        </h2>
                        {versionTag ? (
                          <span className="plugin-ver">{versionTag}</span>
                        ) : (
                          <span className="plugin-ver muted">{P.noReleaseYet}</span>
                        )}
                      </div>
                      <div className="plugin-card-meta">
                        <span className="plugin-author">
                          <span>
                            {P.byAuthor}{' '}
                            {plugin.author.url ? (
                              <a
                                href={plugin.author.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {plugin.author.name}
                              </a>
                            ) : (
                              plugin.author.name
                            )}
                          </span>
                          {plugin.is_verified_publisher === true ? (
                            <VerifiedBadge label={P.verifiedPublisher} size={15} />
                          ) : null}
                        </span>
                        <span>·</span>
                        <span>{categoryLabel}</span>
                        {sdkStatus === 'unsupported' ? (
                          <>
                            <span>·</span>
                            <span
                              className="plugin-sdk-note unsupported"
                              title={P.sdkUnsupportedHint}
                            >
                              {P.sdkUnsupported}
                            </span>
                          </>
                        ) : sdkStatus === 'deprecated' ? (
                          <>
                            <span>·</span>
                            <span
                              className="plugin-sdk-note deprecated"
                              title={P.sdkDeprecatedHint}
                            >
                              {P.sdkDeprecated}
                            </span>
                          </>
                        ) : sdkStatus === 'outdated' ? (
                          <>
                            <span>·</span>
                            <span
                              className="plugin-sdk-note outdated"
                              title={`${P.sdkOutdatedHint} (${latestSdk.versionName})`}
                            >
                              {P.sdkOutdated}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <p className="plugin-card-summary">{summary}</p>

                  {plugin.tags.length > 0 ? (
                    <div className="plugin-tags">
                      {plugin.tags.map((tag) => (
                        <button
                          type="button"
                          className="plugin-tag"
                          key={tag}
                          onClick={() => setQuery(tag)}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div className="plugin-card-stats">
                    <span>
                      <Icon name="star" size={14} />
                      {plugin.stats.stars}
                    </span>
                    <span>
                      <Icon name="download" size={14} />
                      {plugin.stats.totalDownloads} {P.downloadsUnit}
                    </span>
                    {apk ? <span>{formatBytes(apk.size)}</span> : null}
                  </div>

                  <div className="plugin-card-foot">
                    {apk ? (
                      <a className="btn-primary plugin-btn" href={apk.downloadUrl}>
                        <Icon name="download" size={15} />
                        <span>{P.downloadApk}</span>
                      </a>
                    ) : (
                      <a
                        className="btn-ghost plugin-btn"
                        href={plugin.releasesPageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>GitHub</span>
                        <Icon name="arrowUpRight" size={15} />
                      </a>
                    )}
                    <Link
                      className="btn-ghost plugin-btn"
                      href={detailHref}
                    >
                      <span>{P.details}</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DocShell>
  );
}
