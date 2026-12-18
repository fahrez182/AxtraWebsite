'use client';

import React, { useEffect, useRef } from 'react';
import { fillLine, getInkRgb, setLine, timeWords, type WordTiming } from '@/lib/lyrics';
import { useLanguage } from './LanguageProvider';
import { SkyCanvas } from './SkyCanvas';

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function PhoneMockup() {
  const { t, lang } = useLanguage();
  const song = t.demo.phone;
  const coverRef = useRef<HTMLCanvasElement>(null);
  const lyricBoxRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);

  // Paint generative abstract album art once
  useEffect(() => {
    const c = coverRef.current;
    if (!c) return;
    const paintCover = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const W = c.clientWidth;
      const H = c.clientHeight;
      if (!W || !H) return;
      c.width = Math.round(W * d);
      c.height = Math.round(H * d);
      const x = c.getContext('2d');
      if (!x) return;
      x.setTransform(d, 0, 0, d, 0, 0);
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#f2a65a');
      g.addColorStop(1, '#5b3a8a');
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      const r = rnd(3);
      for (let i = 0; i < 5; i++) {
        x.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.08})`;
        x.beginPath();
        x.arc(r() * W, r() * H, W * (0.15 + r() * 0.35), 0, Math.PI * 2);
        x.fill();
      }
    };
    paintCover();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paintCover) : null;
    ro?.observe(c);
    window.addEventListener('resize', paintCover);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', paintCover);
    };
  }, []);

  // Letter-by-letter sung poem animation (re-syncs cleanly when language switches)
  useEffect(() => {
    const el = lyricBoxRef.current;
    if (!el) return;

    const lines = song.lines;
    const nextEl = el.querySelector<HTMLDivElement>('.next');
    if (!nextEl) return;

    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');

    let timeAcc = 0.3;
    const plan = lines.map((text) => {
      const n = [...text.replace(/ /g, '')].length;
      const start = timeAcc;
      timeAcc += n * 0.075 + 1.3;
      return { text, start, end: timeAcc };
    });
    const LOOP = timeAcc + 0.6;

    // Reset existing cur elements cleanly on lang change
    el.querySelectorAll('.cur').forEach((node) => node.remove());

    let cur: HTMLDivElement | null = null;
    let words: HTMLSpanElement[][] = [];
    let times: WordTiming[] = [];
    let at = -1;
    const timeouts: number[] = [];

    const show = (i: number, animate: boolean) => {
      const line = document.createElement('div');
      line.className = 'cur';
      words = setLine(line, plan[i].text);
      times = timeWords(words, plan[i].start, 0.075, 0.5).times;
      const old = cur;
      cur = line;
      el.prepend(line);
      if (old) {
        if (animate) {
          old.classList.add('out');
          timeouts.push(window.setTimeout(() => old.remove(), 220));
          line.classList.add('in');
          requestAnimationFrame(() => requestAnimationFrame(() => line.classList.remove('in')));
        } else {
          old.remove();
        }
      }
      nextEl.textContent = plan[(i + 1) % plan.length].text;
    };

    if (reduced) {
      show(0, false);
      fillLine(words, times, plan[0].start + 1.2, getInkRgb());
      return;
    }

    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const loop = (now: number) => {
      if (!visible) return;
      const s = Math.max(0, (now - t0) / 1000);
      const pos = s % LOOP;
      let i = plan.findIndex((p) => pos < p.end);
      if (i < 0) i = plan.length - 1;
      if (i !== at) {
        show(i, at !== -1);
        at = i;
      }
      fillLine(words, times, pos, getInkRgb());
      if (barRef.current) {
        const pct = 32 + (pos / LOOP) * 24;
        barRef.current.style.width = `${pct.toFixed(2)}%`;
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
    io?.observe(el);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [lang, song.lines]);

  return (
    <div className="phone" aria-hidden="true">
      <div className="screen">
        <SkyCanvas variant="phone" id="phonesky" />
        <div className="np">
          <div className="cover">
            <canvas ref={coverRef} id="cover" />
            <span className="hires">
              <span>Hi-Res</span>
              <span>24/96</span>
            </span>
          </div>
          <div className="np-title">{song.title}</div>
          <div className="np-sub">{song.artist}</div>
          <div className="np-lyric" ref={lyricBoxRef}>
            <div className="cur">{song.lines[0]}</div>
            <div className="next">{song.lines[1]}</div>
          </div>
          <div className="bar">
            <i ref={barRef} />
          </div>
          <div className="ql">
            <span>1:32</span>
            <span>
              <b>Direct</b> · 96 kHz · 24-bit
            </span>
            <span>4:05</span>
          </div>
        </div>
      </div>
    </div>
  );
}
