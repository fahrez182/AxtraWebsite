import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginDetailView } from '@/components/PluginDetailView';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocaleBundle } from '@/i18n/xml';
import { fetchPluginDetail, pickLocalized } from '@/lib/plugin-registry';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const plugin = await fetchPluginDetail(id);
  if (!plugin) return {};
  return {
    title: `${plugin.name} — Axtra MP`,
    description: pickLocalized(plugin.summary, lang as Lang),
  };
}

export default async function LangPluginDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const plugin = await fetchPluginDetail(id);
  if (!plugin) {
    notFound();
  }

  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang} page="plugins">
      <PluginDetailView plugin={plugin} />
    </LanguageProvider>
  );
}
