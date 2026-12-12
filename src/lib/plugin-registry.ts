import type { Lang } from '@/i18n/types';
import type { GitHubReleaseInfo, ReleaseAsset } from './github-releases';

export interface LocalizedText {
  en: string;
  id: string;
}

export interface PluginAuthor {
  name: string;
  github: string | null;
  url: string | null;
}

export interface PluginStats {
  stars: number;
  forks: number;
  totalDownloads: number;
  archived: boolean;
  pushedAt: string | null;
}

export interface PluginLatestRelease {
  tagName: string | null;
  name: string | null;
  htmlUrl: string | null;
  publishedAt: string | null;
  prerelease: boolean;
  primaryApk: ReleaseAsset | null;
}

export interface PluginSummary {
  id: string;
  packageName: string;
  name: string;
  summary: LocalizedText;
  author: PluginAuthor;
  is_verified_publisher?: boolean;
  repo: string;
  repoUrl: string;
  releasesPageUrl: string;
  scheme: string | null;
  category: string;
  categoryLabel: LocalizedText;
  tags: string[];
  icon: string | null;
  license: string | null;
  minAxtraNetwork?: string | number | null;
  minAxtraVersion?: number | null;
  stats: PluginStats;
  latestRelease: PluginLatestRelease | null;
}

export interface PluginDetail {
  id: string;
  packageName: string;
  name: string;
  summary: LocalizedText;
  description: LocalizedText | null;
  author: PluginAuthor;
  is_verified_publisher?: boolean;
  repo: string;
  repoUrl: string;
  releasesPageUrl: string;
  scheme: string | null;
  category: string;
  categoryLabel: LocalizedText;
  tags: string[];
  icon: string | null;
  screenshots: string[];
  license: string | null;
  homepage: string | null;
  minAxtraNetwork?: string | number | null;
  minAxtraVersion?: number | null;
  includePrereleases: boolean;
  stats: PluginStats;
  release: GitHubReleaseInfo;
  syncStatus?: string;
}

export interface PluginCategory {
  id: string;
  label: LocalizedText;
  count: number;
}

export interface PluginCatalogResponse {
  version: number;
  locales: string[];
  defaultLocale: string;
  generatedAt: string | null;
  count: number;
  plugins: PluginSummary[];
  categories: PluginCategory[];
  registryRepoUrl: string;
}

const DEFAULT_REGISTRY_URL = 'https://shirokamiryzen.github.io/Axtra-Plugin-BE';
export const PLUGIN_REGISTRY_REPO_URL = 'https://github.com/ShirokamiRyzen/Axtra-Plugin-BE';

export function getPluginRegistryBaseUrl(): string {
  const raw = process.env.AXTRA_PLUGIN_REGISTRY_URL?.trim();
  const base = raw && /^https?:\/\//i.test(raw) ? raw : DEFAULT_REGISTRY_URL;
  return base.replace(/\/+$/, '');
}

function getRevalidateSeconds(): number {
  const parsed = Number.parseInt(process.env.AXTRA_PLUGIN_REVALIDATE_SECONDS ?? '60', 10);
  return Number.isFinite(parsed) && parsed >= 10 ? parsed : 60;
}

function getFetchInit(): RequestInit & { next?: { revalidate: number } } {
  const headers: HeadersInit = {
    Accept: 'application/json',
    'User-Agent': 'AxtraWebsite-NextJS',
  };
  return process.env.NODE_ENV === 'development'
    ? { headers, cache: 'no-store' }
    : { headers, next: { revalidate: getRevalidateSeconds() } };
}

export function pickLocalized(
  value: LocalizedText | string | null | undefined,
  lang: Lang
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.en || value.id || '';
}

/**
 * Formats an axtra-network SDK minimum requirement into both semver and SDK versionCode.
 * Follows the SDK formula documented on /developers: versionCode = major*100 + minor*10 + patch
 * (e.g. 0.1.0 = 10, 0.1.1 = 11, 1.2.3 = 123).
 */
export function formatAxtraNetworkRequirement(
  minAxtraNetwork?: string | number | null,
  minAxtraVersion?: number | null
): { versionName: string; versionCode: number | null } | null {
  const raw = minAxtraNetwork ?? minAxtraVersion;
  if (raw == null || raw === '') return null;

  if (typeof raw === 'number' && Number.isInteger(raw) && raw > 0) {
    const major = Math.floor(raw / 100);
    const minor = Math.floor((raw % 100) / 10);
    const patch = raw % 10;
    return {
      versionName: `${major}.${minor}.${patch}`,
      versionCode: raw,
    };
  }

  const trimmed = String(raw).trim().replace(/^v/i, '');
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const code = Number.parseInt(trimmed, 10);
    if (code > 0) {
      const major = Math.floor(code / 100);
      const minor = Math.floor((code % 100) / 10);
      const patch = code % 10;
      return {
        versionName: `${major}.${minor}.${patch}`,
        versionCode: code,
      };
    }
  }

  const semver = /^(\d+)\.(\d+)\.(\d+)$/.exec(trimmed);
  if (semver) {
    const major = Number.parseInt(semver[1], 10);
    const minor = Number.parseInt(semver[2], 10);
    const patch = Number.parseInt(semver[3], 10);
    return {
      versionName: `${major}.${minor}.${patch}`,
      versionCode: major * 100 + minor * 10 + patch,
    };
  }

  return { versionName: trimmed, versionCode: null };
}

export function getPluginOwner(plugin: Pick<PluginSummary, 'author' | 'repo'>): string {
  const fromAuthor = plugin.author?.github?.trim();
  if (fromAuthor) return fromAuthor;
  const fromRepo = plugin.repo?.split('/')[0]?.trim();
  return fromRepo || 'community';
}

export function getPluginOwnerSlug(plugin: Pick<PluginSummary, 'author' | 'repo'>): string {
  return getPluginOwner(plugin).toLowerCase();
}

export function getPluginPath(
  plugin: Pick<PluginSummary, 'id' | 'author' | 'repo'>,
  lang?: Lang
): string {
  const ownerSlug = getPluginOwnerSlug(plugin);
  return lang ? `/${lang}/plugins/${ownerSlug}/${plugin.id}` : `/plugins/${ownerSlug}/${plugin.id}`;
}

export async function fetchPluginCatalog(): Promise<PluginCatalogResponse> {
  const base = getPluginRegistryBaseUrl();
  const init = getFetchInit();

  try {
    const [pluginsRes, categoriesRes] = await Promise.all([
      fetch(`${base}/v1/plugins.json`, init),
      fetch(`${base}/v1/categories.json`, init),
    ]);

    if (!pluginsRes.ok) {
      return {
        version: 1,
        locales: ['en', 'id'],
        defaultLocale: 'en',
        generatedAt: null,
        count: 0,
        plugins: [],
        categories: [],
        registryRepoUrl: PLUGIN_REGISTRY_REPO_URL,
      };
    }

    const catalog = (await pluginsRes.json()) as {
      version?: number;
      locales?: string[];
      defaultLocale?: string;
      generatedAt?: string;
      count?: number;
      plugins?: PluginSummary[];
    };

    const categoriesData = categoriesRes.ok
      ? ((await categoriesRes.json()) as { categories?: PluginCategory[] })
      : null;

    const plugins = Array.isArray(catalog.plugins) ? catalog.plugins : [];

    return {
      version: catalog.version ?? 1,
      locales: catalog.locales ?? ['en', 'id'],
      defaultLocale: catalog.defaultLocale ?? 'en',
      generatedAt: catalog.generatedAt ?? null,
      count: catalog.count ?? plugins.length,
      plugins,
      categories: Array.isArray(categoriesData?.categories) ? categoriesData.categories : [],
      registryRepoUrl: PLUGIN_REGISTRY_REPO_URL,
    };
  } catch {
    return {
      version: 1,
      locales: ['en', 'id'],
      defaultLocale: 'en',
      generatedAt: null,
      count: 0,
      plugins: [],
      categories: [],
      registryRepoUrl: PLUGIN_REGISTRY_REPO_URL,
    };
  }
}

export async function fetchPluginDetail(id: string): Promise<PluginDetail | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) return null;

  const base = getPluginRegistryBaseUrl();
  const init = getFetchInit();

  try {
    const res = await fetch(`${base}/v1/plugins/${encodeURIComponent(id)}.json`, init);
    if (!res.ok) return null;
    const data = (await res.json()) as { plugin?: PluginDetail };
    return data.plugin ?? null;
  } catch {
    return null;
  }
}

export async function fetchPluginDetailByOwner(
  owner: string,
  id: string
): Promise<PluginDetail | null> {
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(owner)) return null;
  const plugin = await fetchPluginDetail(id);
  if (!plugin) return null;
  if (getPluginOwnerSlug(plugin) !== owner.toLowerCase()) return null;
  return plugin;
}
