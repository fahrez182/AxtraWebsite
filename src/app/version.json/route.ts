import { NextResponse } from 'next/server';
import { fetchLatestRelease } from '@/lib/github-releases';

/**
 * What the web edition of the app reads (SupportNudge): {"web": versionCode, "play": versionCode}.
 * web = the latest GitHub release, whose tag is its versionCode. play = PLAY_VERSION_CODE, set
 * by hand once a Play release is live, so the app never points at one still in review.
 * Either may be null; the app then stays silent.
 */

export const revalidate = 300;

function code(value: string | null | undefined): number | null {
  const match = /^\D*(\d+)$/.exec(value?.trim() ?? '');
  return match ? Number(match[1]) : null;
}

export async function GET() {
  const release = await fetchLatestRelease();
  const body = {
    web: release.hasRelease ? code(release.tagName) : null,
    play: code(process.env.PLAY_VERSION_CODE),
  };
  return NextResponse.json(body, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  });
}
