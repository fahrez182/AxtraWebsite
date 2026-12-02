import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { TermsView } from '@/components/TermsView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.termsTitle,
    description: t.meta.termsDesc,
  };
}

export default function TermsPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="terms">
      <TermsView />
    </LanguageProvider>
  );
}
