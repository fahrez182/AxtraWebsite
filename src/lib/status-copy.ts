import type { Lang } from '@/i18n/types';

export interface ClientStatusCopy {
  langLabel: string;
  backHome: string;
  webBy: string;
  privacy: string;
  terms: string;
  contact: string;
  licenses: string;
  developers: string;
  dev: string;
  plugins: string;
  footerNote: string;
  footerExplore: string;
  footerLegal: string;
  errorTitleDoc: string;
  errorKicker: string;
  errorTitle: string;
  errorBody: string;
  globalKicker: string;
  globalTitle: string;
  globalBody: string;
  tryAgain: string;
  reportIssue: string;
  digestLabel: string;
  quickLinksLabel: string;
  loadingLabel: string;
}

export const CLIENT_STATUS_COPY: Record<Lang, ClientStatusCopy> = {
  id: {
    langLabel: 'Bahasa',
    backHome: 'Kembali ke beranda',
    webBy: 'Web oleh',
    privacy: 'Kebijakan privasi',
    terms: 'Persyaratan layanan',
    contact: 'Kontak',
    licenses: 'Lisensi',
    developers: 'Pengembang',
    dev: 'Dev',
    plugins: 'Plugin',
    footerNote: 'Pemutar musik lokal offline untuk Android.',
    footerExplore: 'Jelajahi',
    footerLegal: 'Legal',
    errorTitleDoc: '500 · Terjadi kesalahan — Axtra MP',
    errorKicker: '500 · Sinyal terputus',
    errorTitle: 'Ada gangguan di sisi kami.',
    errorBody:
      'Halaman gagal dimuat karena kesalahan tak terduga. Coba muat ulang sebentar lagi, atau laporkan kalau terus berulang.',
    globalKicker: '500 · Gangguan sistem',
    globalTitle: 'Situs gagal dimuat.',
    globalBody:
      'Terjadi kesalahan tak terduga saat menyiapkan tampilan. Coba muat ulang halaman atau kembali ke beranda.',
    tryAgain: 'Coba lagi',
    reportIssue: 'Laporkan masalah',
    digestLabel: 'Kode referensi',
    quickLinksLabel: 'Halaman lain',
    loadingLabel: 'Memuat halaman…',
  },
  en: {
    langLabel: 'Language',
    backHome: 'Back to home',
    webBy: 'Web by',
    privacy: 'Privacy policy',
    terms: 'Terms of service',
    contact: 'Contact',
    licenses: 'Licenses',
    developers: 'Developers',
    dev: 'Dev',
    plugins: 'Plugins',
    footerNote: 'Offline local music player for Android.',
    footerExplore: 'Explore',
    footerLegal: 'Legal',
    errorTitleDoc: '500 · Something went wrong — Axtra MP',
    errorKicker: '500 · Signal interrupted',
    errorTitle: 'Something went wrong on our side.',
    errorBody:
      'This page failed to load due to an unexpected error. Try reloading in a moment, or let us know if it keeps happening.',
    globalKicker: '500 · System error',
    globalTitle: 'Unable to load this view.',
    globalBody:
      'An unexpected error occurred while preparing the page. Try reloading or return to the home page.',
    tryAgain: 'Try again',
    reportIssue: 'Report issue',
    digestLabel: 'Reference ID',
    quickLinksLabel: 'Other pages',
    loadingLabel: 'Loading page…',
  },
};

export function detectClientLang(): Lang {
  if (typeof window === 'undefined') return 'id';
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('lang');
  if (fromQuery === 'id' || fromQuery === 'en') return fromQuery;

  const pathPrefix = window.location.pathname.split('/')[1];
  if (pathPrefix === 'id' || pathPrefix === 'en') return pathPrefix;

  try {
    const saved = localStorage.getItem('axtra-lang') || localStorage.getItem('lang');
    if (saved === 'id' || saved === 'en') return saved;
  } catch {
    /* private mode */
  }

  if (
    typeof navigator !== 'undefined' &&
    !navigator.language.toLowerCase().startsWith('id') &&
    !navigator.language.toLowerCase().startsWith('ms')
  ) {
    return 'en';
  }

  return 'id';
}
