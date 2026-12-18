'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const MODE_LOOK: ReadonlyArray<{ kind: 'skip' | 'on'; badge: string }> = [
  { kind: 'skip', badge: 'mixer' },
  { kind: 'on', badge: '48k' },
  { kind: 'skip', badge: 'usb' },
];

export function PathDemo() {
  const { t } = useLanguage();
  const P = t.path.lead;
  const states = t.demo.path;

  const containerRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [mode, setMode] = useState(0);
  const manualUntilRef = useRef(0);

  const selectMode = (idx: number) => {
    setMode(idx);
    // Pause auto-cycling for 12s after user interaction
    manualUntilRef.current = performance.now() + 12000;
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');
    if (reduced) return;

    let raf = 0;
    let visible = false;
    const t0 = performance.now();

    const loop = (now: number) => {
      if (!visible) return;
      const elapsed = Math.max(0, (now - t0) / 1000);
      // Smooth 60fps pulse along the 4 links
      const step = (elapsed / 0.45) % 6;
      linkRefs.current.forEach((s, i) => {
        if (!s) return;
        const k = step - i;
        s.style.transform =
          k >= 0 && k <= 1
            ? `translate3d(${-40 + 140 * k}%, 0, 0)`
            : 'translate3d(-100%, 0, 0)';
        s.style.opacity = k >= 0 && k <= 1 ? '1' : '0';
      });
      nodeRefs.current.forEach((n, i) => {
        if (!n) return;
        n.classList.toggle('lit', Math.abs(step - i) < 0.52);
      });

      if (now > manualUntilRef.current) {
        const autoIdx = Math.floor(elapsed / 4.5) % states.length;
        setMode((prev) => (prev === autoIdx ? prev : autoIdx));
      }

      raf = requestAnimationFrame(loop);
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(raf);
            if (visible) raf = requestAnimationFrame(loop);
          })
        : null;
    if (io) {
      io.observe(el);
    } else {
      visible = true;
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [states.length]);

  const current = states[mode] ?? states[0];
  const mixerLook = MODE_LOOK[mode] ?? MODE_LOOK[0];

  const nodes = [
    { badge: '96k', label: P.nodes[0], meta: P.measured, measured: true, cls: 'on' },
    {
      badge: mixerLook.badge,
      label: current.label,
      meta: P.measured,
      measured: true,
      cls: mixerLook.kind,
    },
    { badge: 'ADSP', label: P.nodes[2], meta: P.read, measured: false, cls: 'on' },
    { badge: 'AW882', label: P.nodes[3], meta: P.read, measured: false, cls: 'on' },
    { badge: '◖◗', label: P.nodes[4], meta: P.read, measured: false, cls: 'on' },
  ];

  return (
    <article className="t lead" ref={containerRef} data-demo="path">
      <div className="lead-top">
        <div>
          <h3>{P.h}</h3>
          <p>{P.p}</p>
        </div>
        <div className="seg" role="tablist" aria-label={t.release.interactiveHint}>
          {P.modes.map((label, idx) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={mode === idx}
              className={mode === idx ? 'on' : undefined}
              onClick={() => selectMode(idx)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="chain">
        {nodes.map((node, i) => (
          <React.Fragment key={i}>
            <div
              className={`node ${node.cls}`}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
            >
              <i>{node.badge}</i>
              <b>{node.label}</b>
              <small className={node.measured ? 'm' : undefined}>{node.meta}</small>
            </div>
            {i < nodes.length - 1 && (
              <div className="link">
                <s
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="qline">
        <span className="q-k">{P.now}</span>
        <span className="q-v" key={mode}>
          <em>{current.accent}</em>
          {current.rest}
        </span>
      </div>
    </article>
  );
}
