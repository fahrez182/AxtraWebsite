'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { useLanguage } from '@/components/LanguageProvider';
import { useTheme } from '@/components/ThemeProvider';
import { FOCUS_DIM, clearLine, fillLine, getInkRgb, setLine, timeWords } from '@/lib/lyrics';
import { PALETTE } from '@/lib/palette';

const POEM: [string, string][] = [
  ['죽는 날까지 하늘을 우러러', 'jungneun nalkkaji haneureul ureoreo'],
  ['한 점 부끄럼이 없기를,', 'han jeom bukkeureomi eopgireul,'],
  ['잎새에 이는 바람에도', 'ipsaee ineun baramedo'],
  ['나는 괴로워했다.', 'naneun goerowohaetda.'],
];

const QUEUE_TRACKS = [
  { title: 'Senja di Utara', artist: 'Laut Pagi', dur: '4:05', a: '#f2a65a', b: '#5b3a8a' },
  { title: 'Rumah Kaca', artist: 'Sore Sendiri', dur: '4:02', a: '#c45b9b', b: '#2a1d5a' },
  { title: 'Daun Terakhir', artist: 'Halte 9', dur: '3:47', a: '#3aa58a', b: '#123a4a' },
  { title: 'Pelan-pelan Saja', artist: 'Laut Pagi', dur: '5:10', a: '#e6b450', b: '#7a3a2a' },
];

const MOOD_DEFS = [
  { name: 'Enthousiasmos', kind: 'clear' as const },
  { name: 'Thymos', kind: 'storm' as const },
  { name: 'Ataraxia', kind: 'calm' as const },
  { name: 'Melankholia', kind: 'mist' as const },
];

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function LyricsCard() {
  const { t } = useLanguage();
  const M = t.more.lyrics;
  const cardRef = useRef<HTMLElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const mouseHoverRef = useRef(false);
  const [activeHover, setActiveHover] = useState(false);

  useEffect(() => {
    const box = linesRef.current;
    if (!box) return;
    box.innerHTML = '';

    const rows = POEM.map(([orig, lat]) => {
      const row = document.createElement('div');
      row.className = 'ln';
      const o = document.createElement('div');
      o.className = 'orig';
      const l = document.createElement('div');
      l.className = 'lat';
      l.textContent = lat;
      row.append(o, l);
      box.append(row);
      return { row, words: setLine(o, orig) };
    });

    let acc = 0.4;
    const plan = rows.map((r) => {
      const w = timeWords(r.words, acc, 0.34);
      acc = w.end + 0.5;
      return w;
    });
    const LOOP = acc + 1.2;

    const place = (i: number, glide: boolean, instant = false) => {
      const anchor = box.clientHeight * 0.3 - rows[i].row.offsetTop;
      rows.forEach((r, k) => {
        r.row.style.transition = instant ? 'none' : '';
        const d = k - i;
        const rank = Math.min(6, Math.max(0, k - i + 1));
        r.row.style.transitionDelay = glide ? '0ms' : `${rank * 55}ms`;
        r.row.style.transform = `translate3d(0, ${anchor}px, 0)`;
        r.row.style.opacity = d === 0 ? '1' : String(FOCUS_DIM);
        const blur =
          d === 0 ? 0 : d === 1 ? 3 : 1.5 + 1.5 * Math.min(3, Math.max(1, d > 0 ? d - 1 : -d));
        r.row.style.filter = blur ? `blur(${blur}px)` : '';
        if (d !== 0) clearLine(r.words);
      });
      if (instant) {
        void box.offsetHeight;
        rows.forEach((r) => {
          r.row.style.transition = '';
        });
      }
    };

    const showStill = () => {
      place(1, true, true);
      fillLine(rows[1].words, plan[1].times, plan[1].times[1].end, getInkRgb());
    };

    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');

    if (reduced || !activeHover) {
      showStill();
      return;
    }

    let raf = 0;
    let activeIdx = -1;
    const t0 = performance.now();
    const loop = (now: number) => {
      const pos = Math.max(0, (now - t0) / 1000) % LOOP;
      let i = plan.findIndex((w) => pos < w.end + 0.5);
      if (i < 0) i = rows.length - 1;
      if (i !== activeIdx) {
        place(i, activeIdx === rows.length - 1 && i === 0, activeIdx === -1);
        activeIdx = i;
      }
      fillLine(rows[i].words, plan[i].times, pos, getInkRgb());
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeHover]);

  return (
    <article
      className={activeHover ? 't mini lyr active' : 't mini lyr'}
      ref={cardRef}
      data-demo="lyrics"
      data-motion="hover"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = true;
          setActiveHover(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = false;
          setActiveHover(false);
        }
      }}
      onClick={() => {
        if (!mouseHoverRef.current) setActiveHover((v) => !v);
      }}
    >
      <div className="lines" ref={linesRef} />
      <h3>
        <Icon name="focus" />
        {M.h}
      </h3>
      <ul>
        {M.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <small className="credit">
        <span lang="ko">{t.common.lyricsCreditName}</span>
        {t.common.lyricsCreditRest}
      </small>
    </article>
  );
}

function QueueCard() {
  const { t } = useLanguage();
  const M = t.more.library;
  const mouseHoverRef = useRef(false);
  const [activeHover, setActiveHover] = useState(false);
  const [shownCount, setShownCount] = useState(4);

  useEffect(() => {
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');
    if (reduced || !activeHover) {
      setShownCount(4);
      return;
    }

    setShownCount(1);
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const elapsed = Math.max(0, (now - t0) / 1000);
      const n = 1 + Math.min(3, Math.floor((elapsed % 8.4) / 1.5));
      setShownCount((prev) => (prev === n ? prev : n));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeHover]);

  return (
    <article
      className={activeHover ? 't mini active' : 't mini'}
      data-demo="mix"
      data-motion="hover"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = true;
          setActiveHover(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = false;
          setActiveHover(false);
        }
      }}
      onClick={() => {
        if (!mouseHoverRef.current) setActiveHover((v) => !v);
      }}
    >
      <div className="queue">
        {QUEUE_TRACKS.slice(0, shownCount).map((tr, i) => (
          <div key={tr.title} className={i === 0 ? 'qi now' : 'qi qi-in'}>
            <i
              className="cv"
              style={{ background: `linear-gradient(140deg, ${tr.a}, ${tr.b})` }}
            />
            <div>
              {tr.title}
              <small>{tr.artist}</small>
            </div>
            <span className="d">{tr.dur}</span>
          </div>
        ))}
        <div className="qi wait">
          <i className="cv" style={{ background: 'var(--hair)' }} />
          <div>
            {t.demo.queueWaitTitle}
            <small>{t.demo.queueWaitSub}</small>
          </div>
          <span />
        </div>
      </div>
      <h3>
        <Icon name="shuffle" />
        {M.h}
      </h3>
      <ul>
        {M.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

function WeatherCard() {
  const { t } = useLanguage();
  const { time } = useTheme();
  const M = t.more.sky;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseHoverRef = useRef(false);
  const [activeHover, setActiveHover] = useState(false);
  const [moodIdx, setMoodIdx] = useState(0);
  const timeRef = useRef(time);
  timeRef.current = time;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const SPAN = 4.2;
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');

    const draw = (rawElapsed: number, stillMode: boolean) => {
      const elapsed = Math.max(0, rawElapsed);
      const k = stillMode ? 0 : Math.floor(elapsed / SPAN) % MOOD_DEFS.length;
      const local = elapsed % SPAN;
      const kind = MOOD_DEFS[k].kind;
      setMoodIdx((prev) => (prev === k ? prev : k));

      const fade = stillMode ? 1 : Math.min(1, local / 0.65, (SPAN - local) / 0.65);
      const p = PALETTE[timeRef.current];
      const W = c.clientWidth;
      const H = c.clientHeight;
      if (!W || !H) return;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(W * d);
      const ph = Math.round(H * d);
      if (c.width !== pw || c.height !== ph) {
        c.width = pw;
        c.height = ph;
      }
      const x = c.getContext('2d');
      if (!x) return;
      x.setTransform(d, 0, 0, d, 0, 0);

      const hor = H * 0.74;
      const g = x.createLinearGradient(0, 0, 0, hor);
      g.addColorStop(0, p.top);
      g.addColorStop(0.55, p.mid);
      g.addColorStop(1, p.low);
      x.fillStyle = g;
      x.fillRect(0, 0, W, hor);
      x.fillStyle = p.base;
      x.fillRect(0, hor, W, H - hor);

      const r = rnd(4);
      if (p.stars) {
        for (let i = 0; i < 70; i++) {
          x.fillStyle = `rgba(255,255,255,${(0.2 + r() * 0.6) * (kind === 'clear' ? 1 : 0.4)})`;
          x.beginPath();
          x.arc(r() * W, r() * (hor - 10), 0.5 + r(), 0, Math.PI * 2);
          x.fill();
        }
      }

      const bcStr = p.bc.join(',');
      x.save();
      x.beginPath();
      x.rect(0, 0, W, hor);
      x.clip();
      x.globalAlpha = Math.max(0, fade);

      const bx = W * 0.72;
      const by = hor * 0.36;
      if (kind === 'clear') {
        x.save();
        x.translate(bx, by);
        x.rotate(elapsed * 0.08);
        for (let i = 0; i < 12; i++) {
          x.rotate(Math.PI / 6);
          x.fillStyle = `rgba(${bcStr},.10)`;
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(W, -18);
          x.lineTo(W, 18);
          x.fill();
        }
        x.restore();
        const s = x.createRadialGradient(bx, by, 1, bx, by, 70);
        s.addColorStop(0, `rgba(${bcStr},1)`);
        s.addColorStop(0.3, `rgba(${bcStr},.5)`);
        s.addColorStop(1, `rgba(${bcStr},0)`);
        x.fillStyle = s;
        x.beginPath();
        x.arc(bx, by, 70, 0, Math.PI * 2);
        x.fill();
      } else if (kind === 'storm') {
        x.fillStyle = 'rgba(14,16,32,.45)';
        x.fillRect(0, 0, W, hor);
        for (let i = 0; i < 4; i++) {
          const cx = ((i * 0.3 + elapsed * 0.012) % 1.3) * W - 0.15 * W;
          const cy = hor * (0.15 + 0.12 * (i % 2));
          x.fillStyle = 'rgba(40,44,70,.85)';
          x.beginPath();
          x.ellipse(cx, cy, 120, 34, 0, 0, Math.PI * 2);
          x.fill();
        }
        const mod = elapsed % 3.1;
        if (mod < 0.12 || (mod > 0.22 && mod < 0.3)) {
          x.fillStyle = 'rgba(220,230,255,.35)';
          x.fillRect(0, 0, W, hor);
          x.strokeStyle = 'rgba(240,245,255,.9)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(W * 0.3, hor * 0.2);
          x.lineTo(W * 0.27, hor * 0.45);
          x.lineTo(W * 0.31, hor * 0.47);
          x.lineTo(W * 0.26, hor * 0.8);
          x.stroke();
        }
      } else if (kind === 'calm') {
        for (let i = 0; i < 3; i++) {
          const cx = ((i * 0.37 + elapsed * 0.008) % 1.4) * W - 0.2 * W;
          const cy = hor * (0.3 + 0.18 * i);
          x.fillStyle = 'rgba(255,255,255,.22)';
          x.beginPath();
          x.ellipse(cx, cy, 170, 8, 0, 0, Math.PI * 2);
          x.fill();
        }
      } else if (kind === 'mist') {
        const fog = x.createLinearGradient(0, hor * 0.35, 0, hor);
        fog.addColorStop(0, 'rgba(200,205,220,0)');
        fog.addColorStop(1, 'rgba(200,205,220,.55)');
        x.fillStyle = fog;
        x.fillRect(0, 0, W, hor);
        x.strokeStyle = 'rgba(210,220,245,.45)';
        x.lineWidth = 1;
        const rr = rnd(12);
        for (let i = 0; i < 90; i++) {
          const dx = (rr() * W - elapsed * 40) % W;
          const ax = dx < 0 ? dx + W : dx;
          const ay = (rr() * hor + elapsed * 160) % hor;
          x.beginPath();
          x.moveTo(ax, ay);
          x.lineTo(ax - 3, ay + 9);
          x.stroke();
        }
      }
      x.restore();

      // Horizon wave
      const amp = 9;
      const lg = x.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, p.acc + '00');
      lg.addColorStop(0.5, p.acc);
      lg.addColorStop(1, p.acc + '00');
      x.strokeStyle = lg;
      x.lineWidth = 1.6;
      x.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const y = hor - amp * Math.exp(-((u - 0.5) ** 2) / 0.05) * Math.sin(u * 30 - elapsed * 2.5);
        if (i) x.lineTo(u * W, y);
        else x.moveTo(u * W, y);
      }
      x.stroke();
    };

    if (reduced || !activeHover) {
      draw(30, true);
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      draw(Math.max(0, (now - t0) / 1000), false);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [activeHover, time]);

  return (
    <article
      className={activeHover ? 't mini weather active' : 't mini weather'}
      data-demo="weather"
      data-motion="hover"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = true;
          setActiveHover(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          mouseHoverRef.current = false;
          setActiveHover(false);
        }
      }}
      onClick={() => {
        if (!mouseHoverRef.current) setActiveHover((v) => !v);
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="wlabel" key={moodIdx}>
        <b>{MOOD_DEFS[moodIdx]?.name}</b>
        <span>{t.demo.moods[moodIdx]}</span>
      </div>
      <h3>
        <Icon name="eye" />
        {M.h}
      </h3>
      <ul>
        {M.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

export function MoreDemos() {
  return (
    <div className="trio">
      <LyricsCard />
      <QueueCard />
      <WeatherCard />
    </div>
  );
}
