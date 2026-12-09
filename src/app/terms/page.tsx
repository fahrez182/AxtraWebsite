import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { TermsView } from '@/components/TermsView';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('terms', 'id', { path: '/terms' });
}

export default function TermsPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="terms">
      <TermsView />
    </LanguageProvider>
  );
}
