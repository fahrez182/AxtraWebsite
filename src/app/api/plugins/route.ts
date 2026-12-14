import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_PLUGINS_PER_PAGE,
  fetchPluginCatalog,
  parsePositiveInt,
} from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = parsePositiveInt(sp.get('page'), 1);
  const limit = parsePositiveInt(sp.get('limit'), DEFAULT_PLUGINS_PER_PAGE);
  const category = sp.get('category')?.trim() || undefined;
  const search = (sp.get('search') ?? sp.get('q'))?.trim() || undefined;

  const catalog = await fetchPluginCatalog({ page, limit, category, search });
  return NextResponse.json(catalog, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      Pragma: 'no-cache',
    },
  });
}
