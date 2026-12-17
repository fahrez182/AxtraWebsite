import type { Metadata } from 'next';
import React from 'react';
import { HomeView } from '@/components/HomeView';
import { LanguageProvider } from '@/components/LanguageProvider';
import { getLocaleBundle } from '@/i18n/xml';
import { fetchLatestRelease, getPlayStoreReleaseLink } from '@/lib/github-releases';
import { buildPageMetadata } from '@/lib/metadata';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('home', 'id', { path: '/' });
}

export default async function HomePage() {
  const [bundle, release] = await Promise.all([
    Promise.resolve(getLocaleBundle()),
    fetchLatestRelease(),
  ]);
  const playstoreUrl = getPlayStoreReleaseLink();

  return (
    <LanguageProvider bundle={bundle} initialLang="id">
      <HomeView release={release} playstoreUrl={playstoreUrl} />
    </LanguageProvider>
  );
}
