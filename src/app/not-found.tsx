import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { NotFoundView } from '@/components/NotFoundView';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('notFound', 'id', { noIndex: true });
}

export default function NotFoundPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="notFound">
      <NotFoundView />
    </LanguageProvider>
  );
}
