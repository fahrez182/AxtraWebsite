import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { HomeView } from '@/components/HomeView';
import { LanguageProvider } from '@/components/LanguageProvider';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocaleBundle } from '@/i18n/xml';
import {
  fetchLatestRelease,
  getPlayStoreReleaseLink,
  SHOW_GITHUB_RELEASES,
} from '@/lib/github-releases';
import { buildPageMetadata } from '@/lib/metadata';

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
  return buildPageMetadata('home', lang as Lang);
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
    SHOW_GITHUB_RELEASES ? fetchLatestRelease() : Promise.resolve(null),
  ]);
  const playstoreUrl = getPlayStoreReleaseLink();

  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang}>
      <HomeView release={release} playstoreUrl={playstoreUrl} />
    </LanguageProvider>
  );
}
