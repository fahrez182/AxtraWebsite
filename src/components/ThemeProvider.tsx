'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { TimeKey } from '@/i18n/types';
import { PALETTE, isTimeKey, timeForHour } from '@/lib/palette';

interface ThemeContextValue {
  time: TimeKey;
  setTime: (next: TimeKey) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyPaletteToDocument(time: TimeKey) {
  const p = PALETTE[time];
  const root = document.documentElement;
  const s = root.style;
  root.dataset.time = time;
  s.setProperty('--base', p.base);
  s.setProperty('--text', p.text);
  s.setProperty('--sub', p.sub);
  s.setProperty('--acc', p.acc);
  s.setProperty('--skytext', p.sky);
  s.setProperty('--glass', p.glass);
  s.setProperty('--hair', p.hair);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', p.top);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [time, setTimeState] = useState<TimeKey>('malam');
  const timeRef = useRef<TimeKey>('malam');

  useEffect(() => {
    const fromDom = document.documentElement.dataset.time;
    const fromQuery = new URLSearchParams(window.location.search).get('time');
    const resolved: TimeKey = isTimeKey(fromQuery)
      ? fromQuery
      : isTimeKey(fromDom)
        ? fromDom
        : timeForHour(new Date().getHours());

    timeRef.current = resolved;
    setTimeState(resolved);
    applyPaletteToDocument(resolved);

    const id = window.setTimeout(() => {
      document.documentElement.classList.add('settled');
    }, 120);
    return () => window.clearTimeout(id);
  }, []);

  const setTime = useCallback((next: TimeKey) => {
    if (timeRef.current === next) return;
    timeRef.current = next;
    applyPaletteToDocument(next);
    setTimeState(next);
  }, []);

  return <ThemeContext.Provider value={{ time, setTime }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
