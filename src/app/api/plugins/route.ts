import { NextResponse } from 'next/server';
import { fetchPluginCatalog } from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';

export async function GET() {
  const catalog = await fetchPluginCatalog();
  return NextResponse.json(catalog, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
