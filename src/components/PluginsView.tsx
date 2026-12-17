'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { formatBytes } from '@/lib/github-releases';
import {
  DEFAULT_LATEST_AXTRA_SDK,
  DEFAULT_PLUGINS_PER_PAGE,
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
import { LoadingBars } from './LoadingBars';

interface PluginsViewProps {
  catalog: PluginCatalogResponse;
  latestSdk?: AxtraNetworkSdkInfo;
  initialCategory?: string;
  initialSearch?: string;
}

type SortKey = 'latest' | 'popular' | 'name';

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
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
  initialCategory = 'all',
  initialSearch = '',
}: PluginsViewProps) {
  const { t, lang } = useLanguage();
  const P = t.plugins;

  const [data, setData] = useState<PluginCatalogResponse>(catalog);
  const [query, setQuery] = useState(initialSearch);
  const [debouncedQuery, setDebouncedQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [page, setPage] = useState<number>(catalog.pagination.page || 1);
  const [sortBy, setSortBy] = useState<SortKey>('latest');
  const [isLoading, setIsLoading] = useState(false);

  const limit = catalog.pagination.limit || DEFAULT_PLUGINS_PER_PAGE;
  const isFirstRender = useRef(true);
  const pageTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setData(catalog);
    setPage(catalog.pagination.page || 1);
  }, [catalog]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === debouncedQuery) return;
    const timer = window.setTimeout(() => {
      setPage(1);
      setDebouncedQuery(trimmed);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, debouncedQuery]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const apiParams = new URLSearchParams();
    apiParams.set('page', String(page));
    apiParams.set('limit', String(limit));
    if (selectedCategory !== 'all') apiParams.set('category', selectedCategory);
    if (debouncedQuery) apiParams.set('search', debouncedQuery);

    const urlParams = new URLSearchParams();
    if (page > 1) urlParams.set('page', String(page));
    if (limit !== DEFAULT_PLUGINS_PER_PAGE) urlParams.set('limit', String(limit));
    if (selectedCategory !== 'all') urlParams.set('category', selectedCategory);
    if (debouncedQuery) urlParams.set('search', debouncedQuery);
    const nextUrl = `${window.location.pathname}${urlParams.toString() ? `?${urlParams.toString()}` : ''}`;
    window.history.replaceState(null, '', nextUrl);

    setIsLoading(true);
    fetch(`/api/plugins?${apiParams.toString()}`, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<PluginCatalogResponse>) : null))
      .then((nextCatalog) => {
        if (!nextCatalog) return;
        setData(nextCatalog);
        if (nextCatalog.pagination.page !== page) {
          setPage(nextCatalog.pagination.page);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [page, limit, selectedCategory, debouncedQuery]);

  const sortedPlugins = useMemo(() => {
    return [...data.plugins].sort((a, b) => {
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
  }, [data.plugins, sortBy]);

  const syncedDate = formatDate(data.generatedAt, lang);
  const hasFilters = debouncedQuery.length > 0 || selectedCategory !== 'all';
  const totalAllPlugins =
    data.categories.reduce((sum, cat) => sum + cat.count, 0) || data.total;
  const totalPages = Math.max(1, data.pagination.totalPages);
  const currentPage = Math.min(Math.max(1, data.pagination.page), totalPages);
  const pageNumbers = useMemo(
    () => buildPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const handleCategoryChange = (nextCategory: string) => {
    if (nextCategory === selectedCategory) return;
    setPage(1);
    setSelectedCategory(nextCategory);
  };

  const handleSearchImmediate = (nextValue: string) => {
    setQuery(nextValue);
    setPage(1);
    setDebouncedQuery(nextValue.trim());
  };

  const handleResetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelectedCategory('all');
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage || isLoading) {
      return;
    }
    setPage(nextPage);
    pageTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <DocShell wide>
      <div className="plugins-page" ref={pageTopRef}>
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
                href={data.registryRepoUrl}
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
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchImmediate(query);
                  }
                }}
                placeholder={P.searchPlaceholder}
                aria-label={P.searchPlaceholder}
              />
              {query ? (
                <button
                  type="button"
                  className="plugins-search-clear"
                  onClick={() => handleSearchImmediate('')}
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

          {data.categories.length > 0 ? (
            <div className="plugins-cats" role="tablist" aria-label={P.allCategories}>
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                className={selectedCategory === 'all' ? 'plugin-cat on' : 'plugin-cat'}
                onClick={() => handleCategoryChange('all')}
              >
                {P.allCategories}
                <span>{totalAllPlugins}</span>
              </button>
              {data.categories.map((cat) => (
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
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {pickLocalized(cat.label, lang)}
                  <span>{cat.count}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!hasFilters && totalAllPlugins === 0 && sortedPlugins.length === 0 ? (
          <div className="plugins-empty">
            <h2>{P.noPluginsTitle}</h2>
            <p>{P.noPluginsBody}</p>
          </div>
        ) : sortedPlugins.length === 0 && isLoading ? (
          <div className="plugins-loading-state" role="status" aria-live="polite">
            <LoadingBars />
            <span>{P.loadingPlugins}</span>
          </div>
        ) : sortedPlugins.length === 0 ? (
          <div className="plugins-empty">
            <p>{P.noSearchResults}</p>
            {hasFilters ? (
              <button
                type="button"
                className="btn-ghost plugins-reset-btn"
                onClick={handleResetFilters}
              >
                {P.clearFilters}
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {isLoading && (
              <div className="plugins-loading-banner" role="status" aria-live="polite">
                <LoadingBars size="sm" />
                <span>{P.loadingPlugins}</span>
              </div>
            )}
            <div
              className={isLoading ? 'plugins-grid loading' : 'plugins-grid'}
              aria-busy={isLoading}
            >
              {sortedPlugins.map((plugin) => {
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
                          onClick={() => handleSearchImmediate(tag)}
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

            {totalPages > 1 ? (
              <nav className="plugins-pagination" aria-label="Pagination">
                <button
                  type="button"
                  className="plugins-page-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1 || isLoading}
                >
                  <Icon name="chevronLeft" size={15} />
                  <span>{P.prevPage}</span>
                </button>

                <div className="plugins-page-numbers">
                  {pageNumbers.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="plugins-page-ellipsis"
                        aria-hidden="true"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className={
                          item === currentPage
                            ? 'plugins-page-num on'
                            : 'plugins-page-num'
                        }
                        aria-current={item === currentPage ? 'page' : undefined}
                        onClick={() => handlePageChange(item)}
                        disabled={isLoading}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="plugins-page-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages || isLoading}
                >
                  <span>{P.nextPage}</span>
                  <Icon name="chevronRight" size={15} />
                </button>

                <span className="plugins-page-info">
                  {isLoading ? (
                    <span className="plugins-page-loading">
                      <LoadingBars size="sm" />
                      <span>{P.loadingPlugins}</span>
                    </span>
                  ) : (
                    `${P.pagePrefix} ${currentPage} ${P.ofConnector} ${totalPages}`
                  )}
                </span>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </DocShell>
  );
}
