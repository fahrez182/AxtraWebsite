import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { HomeView } from '@/components/HomeView';
import { LanguageProvider } from '@/components/LanguageProvider';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocale, getLocaleBundle } from '@/i18n/xml';
import { fetchLatestRelease } from '@/lib/github-releases';

export const revalidate = 60;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const t = getLocale(lang as Lang);
  return {
    title: t.meta.title,
    description: t.meta.desc,
    openGraph: {
      title: t.meta.title,
      description: t.meta.og,
      images: ['/icon.png'],
    },
  };
}

export default async function LangHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const [bundle, release] = await Promise.all([
    Promise.resolve(getLocaleBundle()),
    fetchLatestRelease(),
  ]);

  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang}>
      <HomeView release={release} />
    </LanguageProvider>
  );
}
