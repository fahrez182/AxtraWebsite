import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import React from 'react';
import { SeasonalEffect } from '@/components/SeasonalEffect';
import { ThemeProvider } from '@/components/ThemeProvider';
import { getLocale } from '@/i18n/xml';
import { PALETTE } from '@/lib/palette';
import './globals.css';

const inter = localFont({
  src: '../assets/inter.woff',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
});

function getMetadataBase(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return new URL(`https://${vercel}`);
  return new URL('http://localhost:3000');
}

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    metadataBase: getMetadataBase(),
    title: t.meta.title,
    description: t.meta.desc,
    icons: {
      icon: '/icon.png',
    },
    openGraph: {
      title: t.meta.title,
      description: t.meta.og,
      images: ['/icon.png'],
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#04071A',
};

const PRE_PAINT_PALETTE = Object.fromEntries(
  Object.entries(PALETTE).map(([k, v]) => [
    k,
    {
      top: v.top,
      base: v.base,
      text: v.text,
      sub: v.sub,
      acc: v.acc,
      sky: v.sky,
      glass: v.glass,
      hair: v.hair,
    },
  ])
);

const prePaintScript = `
(function(){
  try {
    var P = ${JSON.stringify(PRE_PAINT_PALETTE)};
    var asked = new URLSearchParams(location.search).get('time');
    var h = new Date().getHours();
    var k = (asked && P[asked]) ? asked : (h >= 5 && h <= 10 ? 'pagi' : h >= 11 && h <= 14 ? 'siang' : h >= 15 && h <= 18 ? 'sore' : 'malam');
    var p = P[k], r = document.documentElement, s = r.style;
    r.dataset.time = k;
    s.setProperty('--base', p.base);
    s.setProperty('--text', p.text);
    s.setProperty('--sub', p.sub);
    s.setProperty('--acc', p.acc);
    s.setProperty('--skytext', p.sky);
    s.setProperty('--glass', p.glass);
    s.setProperty('--hair', p.hair);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', p.top);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
      </head>
      <body>
        <ThemeProvider>
          <SeasonalEffect />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
