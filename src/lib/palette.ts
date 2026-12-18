import type { TimeKey } from '@/i18n/types';

export interface PaletteEntry {
  top: string;
  mid: string;
  haze: string;
  low: string;
  base: string;
  text: string;
  sky: string;
  sub: string;
  acc: string;
  glass: string;
  hair: string;
  stars: number;
  body: 'sun' | 'moon';
  bx: number;
  by: number;
  br: number;
  bc: [number, number, number];
}

export const TIME_KEYS: TimeKey[] = ['pagi', 'siang', 'sore', 'malam'];

export const PALETTE: Record<TimeKey, PaletteEntry> = {
  pagi: {
    top: '#5C8FE3',
    mid: '#9CC0F0',
    haze: '#F2CFC2',
    low: '#FFB970',
    base: '#EDF3FA',
    text: '#0E1A33',
    sky: '#0D1933',
    sub: '#40516E',
    acc: '#E87B17',
    glass: 'rgba(248,251,255,.78)',
    hair: 'rgba(14,26,51,.10)',
    stars: 0,
    body: 'sun',
    bx: 0.21,
    by: 0.86,
    br: 36,
    bc: [255, 232, 178],
  },
  siang: {
    top: '#4693E3',
    mid: '#76B9F2',
    haze: '#AAD7F8',
    low: '#D4ECFC',
    base: '#EBF4FC',
    text: '#0D1D33',
    sky: '#0A1A30',
    sub: '#354C69',
    acc: '#1B78CF',
    glass: 'rgba(244,250,255,.78)',
    hair: 'rgba(13,29,51,.10)',
    stars: 0,
    body: 'sun',
    bx: 0.723,
    by: 0.36,
    br: 30,
    bc: [255, 248, 220],
  },
  sore: {
    top: '#1B1437',
    mid: '#5B2B5F',
    haze: '#9E4C54',
    low: '#E06F49',
    base: '#120E22',
    text: '#F6EEF2',
    sky: '#F6EEF2',
    sub: '#C2AFC0',
    acc: '#FF8A4C',
    glass: 'rgba(34,22,48,.78)',
    hair: 'rgba(255,255,255,.08)',
    stars: 40,
    body: 'sun',
    bx: 0.5,
    by: 1.0,
    br: 40,
    bc: [255, 178, 122],
  },
  malam: {
    top: '#04071A',
    mid: '#0B1533',
    haze: '#11234D',
    low: '#173168',
    base: '#070C1E',
    text: '#EEF2FF',
    sky: '#EEF2FF',
    sub: '#A3B0CF',
    acc: '#5B9BFF',
    glass: 'rgba(16,24,52,.72)',
    hair: 'rgba(255,255,255,.08)',
    stars: 220,
    body: 'moon',
    bx: 0.744,
    by: 0.42,
    br: 24,
    bc: [244, 239, 223],
  },
};

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ];
}

export function rgbToHex([r, g, b]: [number, number, number]): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function lerpHex(a: string, b: string, t: number): string {
  return rgbToHex(lerpRgb(hexToRgb(a), hexToRgb(b), t));
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function timeForHour(hour: number): TimeKey {
  if (hour >= 5 && hour <= 10) return 'pagi';
  if (hour >= 11 && hour <= 14) return 'siang';
  if (hour >= 15 && hour <= 18) return 'sore';
  return 'malam';
}

export function isTimeKey(v: string | null | undefined): v is TimeKey {
  return v === 'pagi' || v === 'siang' || v === 'sore' || v === 'malam';
}
