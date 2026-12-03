import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { LicensesView } from '@/components/LicensesView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.licensesTitle,
    description: t.meta.licensesDesc,
  };
}

export default function LicensesPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="licenses">
      <LicensesView />
    </LanguageProvider>
  );
}
