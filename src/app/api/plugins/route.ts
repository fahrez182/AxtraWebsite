import { NextResponse } from 'next/server';
import { fetchPluginCatalog } from '@/lib/plugin-registry';

export const revalidate = 300;

export async function GET() {
  const catalog = await fetchPluginCatalog();
  return NextResponse.json(catalog, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
