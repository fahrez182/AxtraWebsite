import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginDetailView } from '@/components/PluginDetailView';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPluginDetailMetadata } from '@/lib/metadata';
import {
  fetchLatestAxtraNetworkSdk,
  fetchPluginDetailByOwner,
  getPluginOwnerSlug,
} from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ owner: string; id: string }>;
}): Promise<Metadata> {
  const { owner, id } = await params;
  const plugin = await fetchPluginDetailByOwner(owner, id);
  if (!plugin) return {};
  const ownerSlug = getPluginOwnerSlug(plugin);
  return buildPluginDetailMetadata(plugin, 'id', {
    path: `/plugins/${ownerSlug}/${plugin.id}`,
  });
}

export default async function PluginOwnerDetailPage({
  params,
}: {
  params: Promise<{ owner: string; id: string }>;
}) {
  const { owner, id } = await params;
  const [plugin, latestSdk] = await Promise.all([
    fetchPluginDetailByOwner(owner, id),
    fetchLatestAxtraNetworkSdk(),
  ]);
  if (!plugin) {
    notFound();
  }

  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="plugins">
      <PluginDetailView plugin={plugin} latestSdk={latestSdk} />
    </LanguageProvider>
  );
}
