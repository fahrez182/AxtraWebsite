import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PluginsView } from '@/components/PluginsView';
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

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('plugins', 'id', { path: '/plugins' });
}

export default async function PluginsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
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
    <LanguageProvider bundle={bundle} initialLang="id" page="plugins">
      <PluginsView
        catalog={catalog}
        latestSdk={latestSdk}
        initialCategory={category}
        initialSearch={search}
      />
    </LanguageProvider>
  );
}
