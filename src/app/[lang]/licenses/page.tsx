import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { LicensesView } from '@/components/LicensesView';
import { LANGS, type Lang } from '@/i18n/types';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) return {};
  const t = getLocale(lang as Lang);
  return {
    title: t.meta.licensesTitle,
    description: t.meta.licensesDesc,
  };
}

export default async function LangLicensesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) {
    notFound();
  }

  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang={lang as Lang} page="licenses">
      <LicensesView />
    </LanguageProvider>
  );
}
