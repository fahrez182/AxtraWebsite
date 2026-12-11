import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocale } from '@/i18n/xml';
import { getPageMetaContent, type PageKey } from '@/lib/metadata';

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

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawLang = searchParams.get('lang');
  const lang: Lang = LANGS.includes(rawLang as Lang) ? (rawLang as Lang) : 'id';

  const rawPage = searchParams.get('page');
  const page: PageKey = VALID_PAGES.has(rawPage as PageKey) ? (rawPage as PageKey) : 'home';

  const locale = getLocale(lang);
  const meta = getPageMetaContent(page, lang);
  const iconSrc = getIconDataUri();

  const headline =
    page === 'home'
      ? `${locale.common.heroLine1} ${locale.common.heroLine2}`
      : meta.title.replace(/\s*[—–-]\s*Axtra MP$/i, '');

  const subtitle = page === 'home' ? locale.common.body : meta.ogDescription;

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
            <span>Android · Offline Audio · No Ads</span>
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
