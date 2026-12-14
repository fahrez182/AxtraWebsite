import { notFound, permanentRedirect } from 'next/navigation';
import { LANGS, type Lang } from '@/i18n/types';
import { fetchPluginDetail, getPluginPath } from '@/lib/plugin-registry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export default async function LegacyLangPluginDetailRedirect({
  params,
}: {
  params: Promise<{ lang: string; owner: string }>;
}) {
  const { lang, owner: legacyId } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }
  const plugin = await fetchPluginDetail(legacyId);
  if (!plugin) {
    notFound();
  }
  permanentRedirect(getPluginPath(plugin, lang as Lang));
}
