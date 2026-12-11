import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginDetailView } from '@/components/PluginDetailView';
import { getLocaleBundle } from '@/i18n/xml';
import { fetchPluginDetail, pickLocalized } from '@/lib/plugin-registry';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const plugin = await fetchPluginDetail(id);
  if (!plugin) return {};
  return {
    title: `${plugin.name} — Axtra MP`,
    description: pickLocalized(plugin.summary, 'id'),
  };
}

export default async function PluginDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plugin = await fetchPluginDetail(id);
  if (!plugin) {
    notFound();
  }

  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="plugins">
      <PluginDetailView plugin={plugin} />
    </LanguageProvider>
  );
}
