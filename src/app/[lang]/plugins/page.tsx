import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginsView } from '@/components/PluginsView';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';
import {
  DEFAULT_PLUGINS_PER_PAGE,
  fetchLatestAxtraNetworkSdk,
  fetchPluginCatalog,
  parsePositiveInt,
} from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

type SearchParams = {
  page?: string | string[];
  limit?: string | string[];
  category?: string | string[];
  search?: string | string[];
  q?: string | string[];
};

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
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
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const sp = await searchParams;
  const page = parsePositiveInt(firstParam(sp.page), 1);
  const limit = parsePositiveInt(firstParam(sp.limit), DEFAULT_PLUGINS_PER_PAGE);
  const category = firstParam(sp.category)?.trim() || 'all';
  const search = (firstParam(sp.search) ?? firstParam(sp.q))?.trim() || '';

  const bundle = getLocaleBundle();
  const [catalog, latestSdk] = await Promise.all([
    fetchPluginCatalog({ page, limit, category, search }),
    fetchLatestAxtraNetworkSdk(),
  ]);
  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang} page="plugins">
      <PluginsView
        catalog={catalog}
        latestSdk={latestSdk}
        initialCategory={category}
        initialSearch={search}
      />
    </LanguageProvider>
  );
}
