import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginsView } from '@/components/PluginsView';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';
import { fetchLatestAxtraNetworkSdk, fetchPluginCatalog } from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('plugins', 'id', { path: '/plugins' });
}

export default async function PluginsPage() {
  const bundle = getLocaleBundle();
  const [catalog, latestSdk] = await Promise.all([
    fetchPluginCatalog(),
    fetchLatestAxtraNetworkSdk(),
  ]);
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="plugins">
      <PluginsView catalog={catalog} latestSdk={latestSdk} />
    </LanguageProvider>
  );
}
