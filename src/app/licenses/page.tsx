import type { Metadata } from 'next';
import React from 'react';
import { LanguageProvider } from '@/components/LanguageProvider';
import { LicensesView } from '@/components/LicensesView';
import { getLocaleBundle } from '@/i18n/xml';
import { buildPageMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata('licenses', 'id', { path: '/licenses' });
}

export default function LicensesPage() {
  const bundle = getLocaleBundle();
  return (
    <LanguageProvider bundle={bundle} initialLang="id" page="licenses">
      <LicensesView />
    </LanguageProvider>
  );
}
