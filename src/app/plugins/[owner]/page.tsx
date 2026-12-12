import { notFound, permanentRedirect } from 'next/navigation';
import { fetchPluginDetail, getPluginPath } from '@/lib/plugin-registry';

export const revalidate = 60;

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
