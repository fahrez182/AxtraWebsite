export interface ReleaseAsset {
  id: number;
  name: string;
  size: number;
  downloadUrl: string;
  downloadCount: number;
  contentType: string;
  isApk: boolean;
}

export interface ReleaseEntry {
  id: number;
  tagName: string;
  name: string;
  body: string | null;
  htmlUrl: string;
  publishedAt: string | null;
  prerelease: boolean;
  primaryApk: ReleaseAsset | null;
  assets: ReleaseAsset[];
}

export interface GitHubReleaseInfo {
  repo: string;
  releasesPageUrl: string;
  hasRelease: boolean;
  tagName: string | null;
  name: string | null;
  body: string | null;
  htmlUrl: string | null;
  publishedAt: string | null;
  prerelease: boolean;
  primaryApk: ReleaseAsset | null;
  assets: ReleaseAsset[];
  olderReleases: ReleaseEntry[];
}

interface RawGitHubAsset {
  id: number;
  name: string;
  size: number;
  browser_download_url: string;
  download_count: number;
  content_type: string;
}

interface RawGitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  html_url: string;
  published_at: string | null;
  prerelease: boolean;
  draft: boolean;
  assets?: RawGitHubAsset[];
}

const DEFAULT_REPO = 'fahrez182/AxMusicPlayer';

export const SHOW_GITHUB_RELEASES = false;

export function getPlayStoreReleaseLink(): string | null {
  const raw = process.env.PLAYSTORE_RELEASE_LINK?.trim();
  if (!raw) return null;
  return /^https?:\/\//i.test(raw) ? raw : null;
}

export function getReleaseRepo(): string {
  const raw = process.env.GITHUB_RELEASE_REPO?.trim();
  if (!raw) return DEFAULT_REPO;
  const cleaned = raw
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/releases.*$/i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  return /^[^/]+\/[^/]+$/.test(cleaned) ? cleaned : DEFAULT_REPO;
}

function getRevalidateSeconds(): number {
  const parsed = Number.parseInt(process.env.GITHUB_RELEASE_REVALIDATE_SECONDS ?? '60', 10);
  return Number.isFinite(parsed) && parsed >= 10 ? parsed : 60;
}

function mapEntry(raw: RawGitHubRelease): ReleaseEntry {
  const assets: ReleaseAsset[] = (raw.assets ?? []).map((a) => ({
    id: a.id,
    name: a.name,
    size: a.size,
    downloadUrl: a.browser_download_url,
    downloadCount: a.download_count,
    contentType: a.content_type,
    isApk: a.name.toLowerCase().endsWith('.apk'),
  }));

  const primaryApk =
    assets.find((a) => a.isApk && /universal|arm64/i.test(a.name)) ??
    assets.find((a) => a.isApk) ??
    null;

  return {
    id: raw.id,
    tagName: raw.tag_name,
    name: raw.name || raw.tag_name,
    body: raw.body?.trim() || null,
    htmlUrl: raw.html_url,
    publishedAt: raw.published_at,
    prerelease: Boolean(raw.prerelease),
    primaryApk,
    assets,
  };
}

function emptyRelease(repo: string): GitHubReleaseInfo {
  return {
    repo,
    releasesPageUrl: `https://github.com/${repo}/releases`,
    hasRelease: false,
    tagName: null,
    name: null,
    body: null,
    htmlUrl: null,
    publishedAt: null,
    prerelease: false,
    primaryApk: null,
    assets: [],
    olderReleases: [],
  };
}

export async function fetchLatestRelease(): Promise<GitHubReleaseInfo> {
  const repo = getReleaseRepo();
  const revalidate = getRevalidateSeconds();
  const includePrereleases =
    (process.env.GITHUB_INCLUDE_PRERELEASES ?? 'true').toLowerCase() !== 'false';
  const token = process.env.GITHUB_TOKEN?.trim();

  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'AxtraWebsite-NextJS',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const fetchInit: RequestInit & { next?: { revalidate: number } } =
      process.env.NODE_ENV === 'development'
        ? { headers, cache: 'no-store' }
        : { headers, next: { revalidate } };

    const listRes = await fetch(
      `https://api.github.com/repos/${repo}/releases?per_page=15`,
      fetchInit
    );

    if (!listRes.ok) {
      return emptyRelease(repo);
    }

    const rawList = (await listRes.json()) as RawGitHubRelease[];
    const valid = rawList.filter((r) => !r.draft && (includePrereleases || !r.prerelease));

    if (valid.length === 0) {
      return emptyRelease(repo);
    }

    // Prefer newest stable release as "latest"; fall back to newest prerelease if none are stable.
    const latestIdx = valid.findIndex((r) => !r.prerelease);
    const chosenIdx = latestIdx >= 0 ? latestIdx : 0;
    const latest = mapEntry(valid[chosenIdx]);
    const olderReleases = valid.filter((_, i) => i !== chosenIdx).map(mapEntry);

    return {
      repo,
      releasesPageUrl: `https://github.com/${repo}/releases`,
      hasRelease: true,
      tagName: latest.tagName,
      name: latest.name,
      body: latest.body,
      htmlUrl: latest.htmlUrl,
      publishedAt: latest.publishedAt,
      prerelease: latest.prerelease,
      primaryApk: latest.primaryApk,
      assets: latest.assets,
      olderReleases,
    };
  } catch {
    return emptyRelease(repo);
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = bytes;
  let i = 0;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i += 1;
  }
  return `${val >= 10 || i === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[i]}`;
}
