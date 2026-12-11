import { notFound, permanentRedirect } from 'next/navigation';
import { fetchPluginDetail, getPluginPath } from '@/lib/plugin-registry';

export const revalidate = 60;

export default async function LegacyPluginDetailRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plugin = await fetchPluginDetail(id);
  if (!plugin) {
    notFound();
  }
  permanentRedirect(getPluginPath(plugin));
}
