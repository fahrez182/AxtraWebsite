import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { PrivacyView } from '@/components/PrivacyView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.privacyTitle,
    description: t.meta.privacyDesc,
  };
}

export default function PrivacyPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="privacy">
      <PrivacyView />
    </LanguageProvider>
  );
}
