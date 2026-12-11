import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocale } from '@/i18n/xml';
import { getPageMetaContent, type PageKey } from '@/lib/metadata';
import {
  fetchPluginDetail,
  fetchPluginDetailByOwner,
  pickLocalized,
  type PluginDetail,
} from '@/lib/plugin-registry';

export const runtime = 'nodejs';

const VALID_PAGES = new Set<PageKey>([
  'home',
  'privacy',
  'terms',
  'contact',
  'licenses',
  'developers',
  'plugins',
  'notFound',
]);

let cachedIconDataUri: string | null = null;

function getIconDataUri(): string | null {
  if (cachedIconDataUri) return cachedIconDataUri;
  try {
    const iconPath = path.join(process.cwd(), 'public', 'icon.png');
    const buf = fs.readFileSync(iconPath);
    cachedIconDataUri = `data:image/png;base64,${buf.toString('base64')}`;
    return cachedIconDataUri;
  } catch {
    return null;
  }
}

async function fetchRemoteImageDataUri(url: string | null): Promise<string | null> {
  if (!url || !/^https:\/\//i.test(url)) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AxtraWebsite-OG' },
    });
    if (!res.ok) return null;
    const rawType = res.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
    const contentType = rawType.startsWith('image/')
      ? rawType
      : url.toLowerCase().endsWith('.svg')
        ? 'image/svg+xml'
        : url.toLowerCase().endsWith('.png')
          ? 'image/png'
          : '';
    if (!contentType) return null;
    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 512 * 1024) return null;
    const base64 = Buffer.from(arrayBuf).toString('base64');
    return `data:${contentType};base64,${base64}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function renderPluginOg(plugin: PluginDetail, lang: Lang, appIconSrc: string | null) {
  const locale = getLocale(lang);
  const pluginIconSrc = await fetchRemoteImageDataUri(plugin.icon);
  const summary = pickLocalized(plugin.summary, lang);
  const categoryLabel = pickLocalized(plugin.categoryLabel, lang);
  const versionTag = plugin.release.tagName;
  const initials = plugin.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const byText = `${locale.plugins.byAuthor} ${plugin.author.name}`;
  const downloadsText = `${plugin.stats.totalDownloads} ${locale.plugins.downloadsUnit}`;
  const footerLeft = `${lang === 'id' ? 'Plugin Axtra' : 'Axtra Plugin'} · ${plugin.packageName}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 72px',
          background: 'linear-gradient(165deg, #04071A 0%, #0B1533 52%, #132856 100%)',
          color: '#EEF2FF',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-140px',
            right: '-100px',
            width: '540px',
            height: '540px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(91, 155, 255, 0.24) 0%, rgba(91, 155, 255, 0) 68%)',
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {appIconSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={appIconSrc}
                alt=""
                width={44}
                height={44}
                style={{ borderRadius: '11px' }}
              />
            ) : null}
            <span
              style={{
                fontSize: '26px',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: '#EEF2FF',
              }}
            >
              Axtra MP
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 18px',
              borderRadius: '9999px',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              background: 'rgba(16, 24, 52, 0.65)',
              fontSize: '17px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#A3B0CF',
            }}
          >
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '9999px',
                background: '#5B9BFF',
              }}
            />
            <span>{`${locale.common.plugins} · ${categoryLabel}`}</span>
          </div>
        </div>

        {/* Center plugin identity */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '34px',
            width: '100%',
          }}
        >
          {pluginIconSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pluginIconSrc}
              alt=""
              width={132}
              height={132}
              style={{
                borderRadius: '28px',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: '132px',
                height: '132px',
                borderRadius: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '46px',
                fontWeight: 700,
                color: '#5B9BFF',
                background: 'rgba(91, 155, 255, 0.16)',
                border: '1px solid rgba(91, 155, 255, 0.35)',
                flexShrink: 0,
              }}
            >
              {initials || 'P'}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              maxWidth: '880px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: plugin.name.length > 24 ? '48px' : '58px',
                  fontWeight: 600,
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                  color: '#EEF2FF',
                }}
              >
                {plugin.name}
              </span>
              {versionTag ? (
                <span
                  style={{
                    fontSize: '22px',
                    fontWeight: 600,
                    color: '#5B9BFF',
                    background: 'rgba(91, 155, 255, 0.16)',
                    border: '1px solid rgba(91, 155, 255, 0.35)',
                    borderRadius: '9999px',
                    padding: '6px 16px',
                  }}
                >
                  {versionTag}
                </span>
              ) : null}
            </div>

            <div
              style={{
                fontSize: '24px',
                lineHeight: 1.42,
                color: '#C7D3EE',
              }}
            >
              {summary.length > 135 ? `${summary.slice(0, 132)}…` : summary}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                fontSize: '20px',
                color: '#94A6CC',
              }}
            >
              <span>{byText}</span>
              <span>·</span>
              <span>{downloadsText}</span>
              {plugin.minAxtraVersion ? (
                <>
                  <span>·</span>
                  <span>{`Axtra v${plugin.minAxtraVersion}+`}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom horizon bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            width: '100%',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '2px',
              background:
                'linear-gradient(90deg, rgba(91,155,255,0) 0%, #5B9BFF 50%, rgba(91,155,255,0) 100%)',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '19px',
              color: '#A3B0CF',
            }}
          >
            <span>{footerLeft}</span>
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                letterSpacing: '0.08em',
                color: '#5B9BFF',
              }}
            >
              {lang.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawLang = searchParams.get('lang');
  const lang: Lang = LANGS.includes(rawLang as Lang) ? (rawLang as Lang) : 'id';

  const rawPage = searchParams.get('page');
  const iconSrc = getIconDataUri();

  // Dynamic Plugin Detail OG card
  if (rawPage === 'plugin') {
    const id = searchParams.get('id')?.trim() ?? '';
    const owner = searchParams.get('owner')?.trim() ?? '';
    const plugin = owner
      ? await fetchPluginDetailByOwner(owner, id)
      : await fetchPluginDetail(id);
    if (plugin) {
      return renderPluginOg(plugin, lang, iconSrc);
    }
  }

  const page: PageKey = VALID_PAGES.has(rawPage as PageKey) ? (rawPage as PageKey) : 'home';

  const locale = getLocale(lang);
  const meta = getPageMetaContent(page, lang);

  const headline =
    page === 'home'
      ? `${locale.common.heroLine1} ${locale.common.heroLine2}`
      : meta.title.replace(/\s*[—–-]\s*Axtra MP$/i, '');

  const subtitle = page === 'home' ? locale.common.body : meta.ogDescription;
  const footerTagline =
    lang === 'id'
      ? 'Android · Audio Offline · Tanpa Iklan'
      : 'Android · Offline Audio · No Ads';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(165deg, #04071A 0%, #0B1533 52%, #132856 100%)',
          color: '#EEF2FF',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle ambient moon/horizon glow */}
        <div
          style={{
            position: 'absolute',
            top: '-140px',
            right: '-100px',
            width: '520px',
            height: '520px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(91, 155, 255, 0.24) 0%, rgba(91, 155, 255, 0) 68%)',
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {iconSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={iconSrc}
                alt=""
                width={48}
                height={48}
                style={{ borderRadius: '12px' }}
              />
            ) : null}
            <span
              style={{
                fontSize: '28px',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: '#EEF2FF',
              }}
            >
              Axtra MP
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 16px',
              borderRadius: '9999px',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              background: 'rgba(16, 24, 52, 0.65)',
              fontSize: '18px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#A3B0CF',
            }}
          >
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '9999px',
                background: '#5B9BFF',
              }}
            />
            <span>{meta.sectionLabel}</span>
          </div>
        </div>

        {/* Center copy */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
            maxWidth: '960px',
          }}
        >
          <div
            style={{
              fontSize: headline.length > 42 ? '54px' : '64px',
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: '-0.032em',
              color: '#EEF2FF',
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: '26px',
              lineHeight: 1.45,
              color: '#A3B0CF',
              maxWidth: '860px',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom horizon bar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            width: '100%',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '2px',
              background:
                'linear-gradient(90deg, rgba(91,155,255,0) 0%, #5B9BFF 50%, rgba(91,155,255,0) 100%)',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '19px',
              color: '#A3B0CF',
            }}
          >
            <span>{footerTagline}</span>
            <span
              style={{
                fontSize: '16px',
                fontWeight: 600,
                letterSpacing: '0.08em',
                color: '#5B9BFF',
              }}
            >
              {lang.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    }
  );
}
