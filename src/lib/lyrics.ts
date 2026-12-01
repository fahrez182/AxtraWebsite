// SungFill & FocusRow engine: letter-by-letter fill with lift, feather, hold, and soft glow.

export const FOCUS_DIM = 0.32;
const LIFT = 2.5;
const FEATHER = 0.6;
const HELD = 0.9;
const GLOW = 8;
const GLOW_ALPHA = 0.5;

const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

export interface WordTiming {
  start: number;
  end: number;
}

export function setLine(el: HTMLElement, text: string): HTMLSpanElement[][] {
  el.textContent = '';
  const words: HTMLSpanElement[][] = [];
  text.split(' ').forEach((word, i) => {
    if (i) el.append(' ');
    const w = document.createElement('span');
    w.className = 'lw';
    const letters = [...word].map((ch) => {
      const l = document.createElement('span');
      l.className = 'ch';
      l.textContent = ch;
      w.append(l);
      return l;
    });
    el.append(w);
    words.push(letters);
  });
  return words;
}

export function timeWords(
  words: HTMLSpanElement[][],
  start: number,
  perLetter: number,
  held = 1.1
): { times: WordTiming[]; end: number } {
  let t = start;
  const times = words.map((letters, i) => {
    const d = Math.max(0.28, letters.length * perLetter) + (i === words.length - 1 ? held : 0);
    const w = { start: t, end: t + d };
    t += d + 0.06;
    return w;
  });
  return { times, end: t };
}

export function fillLine(
  words: HTMLSpanElement[][],
  times: WordTiming[],
  now: number,
  inkRgb: string
): void {
  words.forEach((letters, i) => {
    const w = times[i];
    if (!w) return;
    const f = Math.min(1, Math.max(0, (now - w.start) / Math.max(0.001, w.end - w.start)));
    const n = letters.length;
    const edge = -FEATHER + (n + 2 * FEATHER) * f;
    const hold = now >= w.start && w.end - w.start >= HELD ? 0.8 * Math.sin(Math.PI * f) : 0;
    letters.forEach((l, k) => {
      const q = Math.min(1, Math.max(0, (edge + FEATHER - k) / (1 + 2 * FEATHER)));
      l.style.opacity = String(FOCUS_DIM + (1 - FOCUS_DIM) * q);
      l.style.transform = q ? `translate3d(0, ${-LIFT * easeOut(q) * (1 + hold)}px, 0)` : '';
      l.style.textShadow = q ? `0 0 ${GLOW}px rgba(${inkRgb},${GLOW_ALPHA * q})` : '';
    });
  });
}

export function clearLine(words: HTMLSpanElement[][]): void {
  words.forEach((letters) =>
    letters.forEach((l) => {
      l.style.opacity = '';
      l.style.transform = '';
      l.style.textShadow = '';
    })
  );
}

export function getInkRgb(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
  const m = v.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);
  return m ? m.slice(1).map((h) => Number.parseInt(h, 16)).join(',') : '238,242,255';
}
