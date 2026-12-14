import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginsView } from '@/components/PluginsView';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';
import { fetchLatestAxtraNetworkSdk, fetchPluginCatalog } from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';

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
  return buildPageMetadata('plugins', lang as Lang);
}

export default async function LangPluginsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const bundle = getLocaleBundle();
  const [catalog, latestSdk] = await Promise.all([
    fetchPluginCatalog(),
    fetchLatestAxtraNetworkSdk(),
  ]);
  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang} page="plugins">
      <PluginsView catalog={catalog} latestSdk={latestSdk} />
    </LanguageProvider>
  );
}
