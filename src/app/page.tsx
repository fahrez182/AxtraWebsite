import React from 'react';
import { HomeView } from '@/components/HomeView';
import { LanguageProvider } from '@/components/LanguageProvider';
import { getLocaleBundle } from '@/i18n/xml';
import { fetchLatestRelease } from '@/lib/github-releases';

export const revalidate = 60;

export default async function HomePage() {
  const [bundle, release] = await Promise.all([
    Promise.resolve(getLocaleBundle()),
    fetchLatestRelease(),
  ]);

  return (
    <LanguageProvider bundle={bundle} initialLang="id">
      <HomeView release={release} />
    </LanguageProvider>
  );
}
