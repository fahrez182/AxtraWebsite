import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { ContactView } from '@/components/ContactView';
import { getLocale, getLocaleBundle } from '@/i18n/xml';

export async function generateMetadata(): Promise<Metadata> {
  const t = getLocale('id');
  return {
    title: t.meta.contactTitle,
    description: t.meta.contactDesc,
  };
}

export default function ContactPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="contact">
      <ContactView />
    </LanguageProvider>
  );
}
