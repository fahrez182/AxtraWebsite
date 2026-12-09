import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { NotFoundView } from '@/components/NotFoundView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.notFoundTitle,
    description: t.meta.notFoundDesc,
    robots: { index: false, follow: false },
  };
}

export default function NotFoundPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="notFound">
      <NotFoundView />
    </LanguageProvider>
  );
}
