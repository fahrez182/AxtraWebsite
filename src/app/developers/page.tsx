import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { DevelopersView } from '@/components/DevelopersView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.developersTitle,
    description: t.meta.developersDesc,
  };
}

export default function DevelopersPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="developers">
      <DevelopersView />
    </LanguageProvider>
  );
}
