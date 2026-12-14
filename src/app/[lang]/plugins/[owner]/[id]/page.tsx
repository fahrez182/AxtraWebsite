import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginDetailView } from '@/components/PluginDetailView';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPluginDetailMetadata } from '@/lib/metadata';
import {
  fetchLatestAxtraNetworkSdk,
  fetchPluginDetailByOwner,
} from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; owner: string; id: string }>;
}): Promise<Metadata> {
  const { lang, owner, id } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const plugin = await fetchPluginDetailByOwner(owner, id);
  if (!plugin) return {};
  return buildPluginDetailMetadata(plugin, lang as Lang);
}

export default async function LangPluginOwnerDetailPage({
  params,
}: {
  params: Promise<{ lang: string; owner: string; id: string }>;
}) {
  const { lang, owner, id } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const [plugin, latestSdk] = await Promise.all([
    fetchPluginDetailByOwner(owner, id),
    fetchLatestAxtraNetworkSdk(),
  ]);
  if (!plugin) {
    notFound();
  }

  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang} page="plugins">
      <PluginDetailView plugin={plugin} latestSdk={latestSdk} />
    </LanguageProvider>
  );
}
