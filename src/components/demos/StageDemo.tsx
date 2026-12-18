'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

const BANDS = 24;
const LOW = 50;
const HIGH = 16000;
const TRAIL = 3;
const PULL = [0, 0.35, 0.62];

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const bandY = (hz: number) =>
  Math.min(1, Math.max(0, ((Math.log10(hz / LOW) / Math.log10(HIGH / LOW)) * BANDS - 0.5) / (BANDS - 1)));
const hzOf = (b: number) => LOW * Math.pow(HIGH / LOW, (b + 0.5) / BANDS);

export function StageDemo() {
  const { t } = useLanguage();
  const D = t.dsp.lead;
  const stageText = t.demo.stage;

  const cardRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [level, setLevel] = useState(0);
  const ctrlRef = useRef({
    level: 0,
    manualUntil: 0,
    center: D.center,
    below: stageText.below,
  });

  ctrlRef.current.center = D.center;
  ctrlRef.current.below = stageText.below;

  const selectLevel = (lv: number) => {
    ctrlRef.current.level = lv;
    ctrlRef.current.manualUntil = performance.now() + 12000;
    setLevel(lv);
  };

  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas) return;

    const r = rnd(21);
    const base = Array.from({ length: BANDS }, (_, b) => {
      const hz = hzOf(b);
      if (hz < 140) return (r() - 0.5) * 0.5;
      if (hz < 700) return (b % 2 ? 1 : -1) * (0.45 + r() * 0.35);
      if (hz < 3000) return (r() - 0.5) * 0.35;
      return (b % 2 ? 1 : -1) * (0.55 + r() * 0.4);
    });
    const phase = base.map(() => r() * 6.28);

    const trail: { t: number; pre: number[]; heard: number[]; energy: number[] }[] = [];
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');

    const css = (name: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    let smoothK = reduced ? PULL[2] : 0;
    let lastTime = performance.now();
    const t0 = lastTime;
    let visible = false;
    let raf = 0;

    const draw = (t: number, dt: number) => {
      const targetK = PULL[ctrlRef.current.level] ?? 0;
      // Exponential damping so crossfeed pull glides smoothly like a real filter settling
      smoothK += (targetK - smoothK) * Math.min(1, dt * 5.5);

      const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.9)), 6);
      const frame = { t, pre: [] as number[], heard: [] as number[], energy: [] as number[] };
      for (let b = 0; b < BANDS; b++) {
        const hz = hzOf(b);
        const pre = Math.max(-1, Math.min(1, base[b] + 0.08 * Math.sin(t * 0.7 + phase[b])));
        const low = hz < 250 ? 1 : hz < 1200 ? 1 - Math.log10(hz / 250) / Math.log10(1200 / 250) : 0;
        frame.pre.push(pre);
        frame.heard.push(pre * (1 - smoothK * low));
        const e =
          hz < 140
            ? 0.35 + 0.65 * beat
            : 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(t * (1.3 + b * 0.07) + phase[b]));
        frame.energy.push(e);
      }
      trail.push(frame);
      while (trail.length && t - trail[0].t > TRAIL) trail.shift();

      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(W * d);
      const ph = Math.round(H * d);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      const x = canvas.getContext('2d');
      if (!x) return;
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);

      const text = css('--text') || '#EEF2FF';
      const acc = css('--acc') || '#5B9BFF';
      const sub = css('--sub') || '#A3B0CF';

      const vpY = 20;
      const front = H - 26;
      const cx = W / 2;
      const halfW = W / 2 - 6;
      const rise = H * 0.52;
      const px = (pan: number, depthVal: number) => cx + (pan * 0.94 * halfW) / depthVal;
      const edgeX = (side: number, depthVal: number) => cx + (side * halfW) / depthVal;
      const py = (y: number, depthVal: number) => vpY + (front - vpY) / depthVal - (y * rise) / depthVal;
      const depth = (z: number) => 1 + z * 1.7;

      // Perspective floor
      x.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        x.strokeStyle = text + (i === 0 ? '2e' : '12');
        x.beginPath();
        x.moveTo(edgeX(i / 4, 1), py(0, 1));
        x.lineTo(edgeX(i / 4, 2.7), py(0, 2.7));
        x.stroke();
      }
      for (let j = 0; j <= 4; j++) {
        const dp = depth(j / 4);
        x.strokeStyle = text + '12';
        x.beginPath();
        x.moveTo(edgeX(-1, dp), py(0, dp));
        x.lineTo(edgeX(1, dp), py(0, dp));
        x.stroke();
      }

      x.font = '11px Inter, sans-serif';
      x.fillStyle = sub + 'bf';
      const guides: [number, string][] = [
        [100, '100 Hz'],
        [700, '700'],
        [5000, '5 kHz'],
      ];
      for (const [hz, label] of guides) {
        const y = py(bandY(hz), 1);
        x.strokeStyle = text + '0f';
        x.beginPath();
        x.moveTo(edgeX(-1, 1) + 40, y);
        x.lineTo(edgeX(1, 1), y);
        x.stroke();
        x.fillText(label, edgeX(-1, 1) + 2, y - 5);
      }
      x.fillStyle = sub;
      x.textAlign = 'left';
      x.fillText('L', 4, front + 18);
      x.textAlign = 'center';
      x.fillText(ctrlRef.current.center, cx, front + 18);
      x.textAlign = 'right';
      x.fillText('R', W - 4, front + 18);
      x.textAlign = 'left';

      // Receding trails
      const nowFrame = trail[trail.length - 1];
      x.strokeStyle = acc + '38';
      for (let b = 0; b < BANDS; b++) {
        const y = b / (BANDS - 1);
        x.beginPath();
        for (let i = trail.length - 1; i >= 0; i--) {
          const f = trail[i];
          const dp = depth(Math.min(1, (nowFrame.t - f.t) / TRAIL));
          const X = px(f.heard[b], dp);
          const Y = py(y, dp);
          if (i === trail.length - 1) x.moveTo(X, Y);
          else x.lineTo(X, Y);
        }
        x.stroke();
      }

      // Present bands: original ring, pull line, heard dot
      for (let b = 0; b < BANDS; b++) {
        const y = py(b / (BANDS - 1), 1);
        const rad = 2 + 3.4 * nowFrame.energy[b];
        const hx = px(nowFrame.heard[b], 1);
        const bx = px(nowFrame.pre[b], 1);
        if (Math.abs(bx - hx) > rad) {
          x.strokeStyle = acc + 'd9';
          x.lineWidth = 1.6;
          x.beginPath();
          x.moveTo(bx, y);
          x.lineTo(hx, y);
          x.stroke();
        }
        x.strokeStyle = text + 'b3';
        x.lineWidth = 1.3;
        x.beginPath();
        x.arc(bx, y, rad, 0, Math.PI * 2);
        x.stroke();
        x.fillStyle = acc + '38';
        x.beginPath();
        x.arc(hx, y, rad * 2.2, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = acc;
        x.beginPath();
        x.arc(hx, y, rad, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#ffffff4d';
        x.beginPath();
        x.arc(hx, y, rad, 0, Math.PI * 2);
        x.fill();
      }

      // Bracket over bass band when crossfeed is active
      if (smoothK > 0.04) {
        const y0 = py(0, 1);
        const y1 = py(bandY(700), 1);
        const bxr = W - 10;
        x.save();
        x.globalAlpha = Math.min(1, smoothK / 0.25);
        x.strokeStyle = acc;
        x.lineWidth = 1.4;
        x.beginPath();
        x.moveTo(bxr - 6, y0);
        x.lineTo(bxr, y0);
        x.lineTo(bxr, y1);
        x.lineTo(bxr - 6, y1);
        x.stroke();
        x.font = '600 11px Inter, sans-serif';
        x.fillStyle = acc;
        x.textAlign = 'right';
        x.fillText(ctrlRef.current.below, bxr - 10, y1 + 4);
        x.textAlign = 'left';
        x.restore();
      }
      x.lineWidth = 1;
    };

    if (reduced) {
      ctrlRef.current.level = 2;
      setLevel(2);
      for (let i = 0; i <= 45; i++) draw(i / 15, 1 / 15);
      return;
    }

    const loop = (now: number) => {
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = Math.max(0, (now - t0) / 1000);

      if (now > ctrlRef.current.manualUntil) {
        const autoLv = Math.floor(elapsed / 3.8) % PULL.length;
        if (autoLv !== ctrlRef.current.level) {
          ctrlRef.current.level = autoLv;
          setLevel(autoLv);
        }
      }

      draw(elapsed, dt);
      raf = requestAnimationFrame(loop);
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(raf);
            if (visible) {
              lastTime = performance.now();
              raf = requestAnimationFrame(loop);
            }
          })
        : null;
    if (io) {
      io.observe(card);
    } else {
      visible = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  return (
    <article className="t lead stagecard" ref={cardRef} data-demo="stage">
      <h3>{D.h}</h3>
      <p>{D.p}</p>
      <canvas ref={canvasRef} className="stage" aria-hidden="true" />
      <div className="xf" role="tablist" aria-label={D.crossfeed}>
        <span className="xf-k">{D.crossfeed}</span>
        {D.levels.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={level === i}
            className={level === i ? 'on' : undefined}
            onClick={() => selectLevel(i)}
          >
            {label}
          </button>
        ))}
        <span className="legend">
          <i className="ring" />
          {D.legendOriginal}
          <i className="dot" />
          {D.legendHeard}
        </span>
      </div>
      <p className="xf-note" key={level}>
        {stageText.notes[level]}
      </p>
    </article>
  );
}
