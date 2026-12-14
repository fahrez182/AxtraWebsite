import { notFound, permanentRedirect } from 'next/navigation';
import { fetchPluginDetail, getPluginPath } from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export default async function LegacyPluginDetailRedirect({
  params,
}: {
  params: Promise<{ owner: string }>;
}) {
  const { owner: legacyId } = await params;
  const plugin = await fetchPluginDetail(legacyId);
  if (!plugin) {
    notFound();
  }
  permanentRedirect(getPluginPath(plugin));
}
