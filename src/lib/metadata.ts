import type { Metadata } from 'next';
import type { Lang } from '@/i18n/types';
import { getLocale } from '@/i18n/xml';
import {
  getPluginOwnerSlug,
  pickLocalized,
  type PluginDetail,
} from '@/lib/plugin-registry';

export type PageKey =
  | 'home'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'licenses'
  | 'developers'
  | 'plugins'
  | 'notFound';

export const PAGE_SLUGS: Record<Exclude<PageKey, 'notFound'>, string> = {
  home: '',
  privacy: '/privacy',
  terms: '/terms',
  contact: '/contact',
  licenses: '/licenses',
  developers: '/developers',
  plugins: '/plugins',
};

const PRODUCTION_SITE_URL = 'https://axtramp.app';

export function getMetadataBase(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit);

  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) return new URL(`https://${prodHost}`);

  if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') {
    return new URL(PRODUCTION_SITE_URL);
  }

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return new URL(`https://${vercel}`);

  return new URL('http://localhost:3000');
}

export function getPageMetaContent(page: PageKey, lang: Lang): {
  title: string;
  description: string;
  ogDescription: string;
  sectionLabel: string;
} {
  const t = getLocale(lang);
  switch (page) {
    case 'home':
      return {
        title: t.meta.title,
        description: t.meta.desc,
        ogDescription: t.meta.og,
        sectionLabel: t.common.soon,
      };
    case 'privacy':
      return {
        title: t.meta.privacyTitle,
        description: t.meta.privacyDesc,
        ogDescription: t.meta.privacyDesc,
        sectionLabel: t.common.privacy,
      };
    case 'terms':
      return {
        title: t.meta.termsTitle,
        description: t.meta.termsDesc,
        ogDescription: t.meta.termsDesc,
        sectionLabel: t.common.terms,
      };
    case 'contact':
      return {
        title: t.meta.contactTitle,
        description: t.meta.contactDesc,
        ogDescription: t.meta.contactDesc,
        sectionLabel: t.common.contact,
      };
    case 'licenses':
      return {
        title: t.meta.licensesTitle,
        description: t.meta.licensesDesc,
        ogDescription: t.meta.licensesDesc,
        sectionLabel: t.common.licenses,
      };
    case 'developers':
      return {
        title: t.meta.developersTitle,
        description: t.meta.developersDesc,
        ogDescription: t.meta.developersDesc,
        sectionLabel: t.common.developers,
      };
    case 'plugins':
      return {
        title: t.meta.pluginsTitle,
        description: t.meta.pluginsDesc,
        ogDescription: t.meta.pluginsDesc,
        sectionLabel: t.common.plugins,
      };
    case 'notFound':
      return {
        title: t.meta.notFoundTitle,
        description: t.meta.notFoundDesc,
        ogDescription: t.meta.notFoundDesc,
        sectionLabel: t.status.notFoundKicker,
      };
  }
}

interface BuildPageMetadataOptions {
  /** Override the canonical/OG URL path (e.g. `/` or `/en/developers`). */
  path?: string;
  /** Set `noindex, nofollow` for non-indexable pages such as 404. */
  noIndex?: boolean;
}

export function buildPageMetadata(
  page: PageKey,
  lang: Lang,
  options: BuildPageMetadataOptions = {}
): Metadata {
  const { title, description, ogDescription } = getPageMetaContent(page, lang);
  const ogImageUrl = `/api/og?page=${page}&lang=${lang}`;
  const ogLocale = lang === 'en' ? 'en_US' : 'id_ID';
  const alternateLocale = lang === 'en' ? ['id_ID'] : ['en_US'];

  const isIndexablePage = page !== 'notFound';
  const slug = isIndexablePage ? PAGE_SLUGS[page] : '';
  const resolvedPath = options.path ?? (isIndexablePage ? `/${lang}${slug}` : undefined);

  return {
    title,
    description,
    ...(options.noIndex ? { robots: { index: false, follow: false } } : {}),
    ...(isIndexablePage
      ? {
          alternates: {
            canonical: resolvedPath,
            languages: {
              id: `/id${slug}`,
              en: `/en${slug}`,
              'x-default': slug || '/',
            },
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      siteName: 'Axtra MP',
      title,
      description: ogDescription,
      ...(resolvedPath ? { url: resolvedPath } : {}),
      locale: ogLocale,
      alternateLocale,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: ogDescription,
      images: [ogImageUrl],
    },
  };
}

export function buildPluginDetailMetadata(
  plugin: PluginDetail,
  lang: Lang,
  options: BuildPageMetadataOptions = {}
): Metadata {
  const ownerSlug = getPluginOwnerSlug(plugin);
  const versionSuffix = plugin.release.tagName ? ` (${plugin.release.tagName})` : '';
  const title = `${plugin.name}${versionSuffix} — Axtra MP`;
  const description = pickLocalized(plugin.summary, lang);
  const slug = `/plugins/${ownerSlug}/${plugin.id}`;
  const resolvedPath = options.path ?? `/${lang}${slug}`;
  const ogImageUrl = `/api/og?page=plugin&owner=${encodeURIComponent(ownerSlug)}&id=${encodeURIComponent(plugin.id)}&lang=${lang}`;
  const ogLocale = lang === 'en' ? 'en_US' : 'id_ID';
  const alternateLocale = lang === 'en' ? ['id_ID'] : ['en_US'];

  return {
    title,
    description,
    alternates: {
      canonical: resolvedPath,
      languages: {
        id: `/id${slug}`,
        en: `/en${slug}`,
        'x-default': slug,
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Axtra MP',
      title,
      description,
      url: resolvedPath,
      locale: ogLocale,
      alternateLocale,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
