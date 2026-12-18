'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SectionId } from '@/i18n/types';
import { useLanguage } from './LanguageProvider';

export function ChapterNav() {
  const { t, lang } = useLanguage();
  const [activeId, setActiveId] = useState<SectionId | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pill, setPill] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.chap[id]'));
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id as SectionId);
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    let active = true;
    const update = () => {
      if (!active) return;
      if (!activeId) {
        setPill((p) => (p.visible ? { ...p, visible: false } : p));
        return;
      }
      const el = linkRefs.current[activeId];
      if (!el) return;
      setPill({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
    };
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', update);
    if (document.fonts) {
      document.fonts.ready.then(update).catch(() => {});
    }
    return () => {
      active = false;
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [activeId, lang]);

  return (
    <nav className="chapnav" ref={navRef} aria-label={t.common.chapNav}>
      <span
        className={pill.visible ? 'chapnav-pill show' : 'chapnav-pill'}
        aria-hidden="true"
        style={{
          transform: `translateX(${pill.left}px)`,
          width: pill.width,
        }}
      />
      {t.common.nav.map((item, i) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          ref={(el) => {
            linkRefs.current[item.id] = el;
          }}
          className={activeId === item.id ? 'on' : undefined}
          onClick={() => setActiveId(item.id)}
        >
          <span>0{i + 1}</span>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
