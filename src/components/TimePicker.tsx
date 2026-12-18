'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { TIME_KEYS } from '@/lib/palette';
import { useLanguage } from './LanguageProvider';
import { useTheme } from './ThemeProvider';

export function TimePicker() {
  const { t, lang } = useLanguage();
  const { time, setTime } = useTheme();
  const groupRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    let active = true;
    const update = () => {
      if (!active) return;
      const idx = TIME_KEYS.indexOf(time);
      const btn = btnRefs.current[idx];
      const group = groupRef.current;
      if (!btn || !group) return;
      setPill({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && groupRef.current) ro.observe(groupRef.current);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    if (document.fonts) {
      document.fonts.ready.then(update).catch(() => {});
    }
    return () => {
      active = false;
      ro?.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, [time, lang]);

  return (
    <div className="times" ref={groupRef} role="group" aria-label={t.common.timesLabel}>
      <span
        className={pill.ready ? 'times-pill ready' : 'times-pill'}
        aria-hidden="true"
        style={{
          transform: `translateX(${pill.left}px)`,
          width: pill.width,
        }}
      />
      {TIME_KEYS.map((key, idx) => (
        <button
          key={key}
          ref={(el) => {
            btnRefs.current[idx] = el;
          }}
          type="button"
          aria-pressed={time === key}
          onClick={() => setTime(key)}
        >
          {t.common.times[key]}
        </button>
      ))}
    </div>
  );
}
