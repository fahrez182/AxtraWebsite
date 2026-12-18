'use client';

import React, { useEffect, useRef } from 'react';
import type { TimeKey } from '@/i18n/types';
import { PALETTE, easeInOutCubic, lerp, lerpHex, lerpRgb } from '@/lib/palette';
import { useTheme } from './ThemeProvider';

type CloudKind = 'cumulus' | 'small' | 'stratus';
type CloudSpec = [CloudKind, number, number, number, number, number, number | null];

const CLOUD_D: Record<CloudKind, [string, number, number]> = {
  cumulus: [
    'M14 58Q4 58 6 48Q8 38 22 40Q22 24 40 24Q48 8 68 12Q82 0 98 12Q116 8 120 26Q140 24 144 40Q156 42 154 52Q152 58 142 58Z',
    160,
    70 / 160,
  ],
  small: [
    'M10 42Q2 42 4 34Q6 28 16 30Q18 16 34 18Q42 6 58 10Q72 4 80 18Q96 16 98 30Q108 32 106 38Q104 42 96 42Z',
    110,
    50 / 110,
  ],
  stratus: [
    'M6 12Q30 4 70 8Q110 2 150 8Q186 6 196 12Q170 16 120 14Q70 18 6 12Z',
    200,
    20 / 200,
  ],
};

const CLOUDS: Record<TimeKey, CloudSpec[]> = {
  pagi: [
    ['cumulus', 0.2, 130, 4, 0.45, 0xf0ffffff, 0xfff3d8c0],
    ['small', 0.45, 80, 6, 0.05, 0xd0ffffff, 0xfff5dec8],
  ],
  siang: [
    ['cumulus', 0.18, 150, 3, 0.3, 0xffffffff, 0xffc6ddf2],
    ['small', 0.5, 105, 4.5, 0.55, 0xeeffffff, 0xffcde2f5],
    ['small', 0.68, 75, 5.5, 0.15, 0xccffffff, 0xffd4e6f7],
  ],
  sore: [
    ['stratus', 0.55, 180, 5, 0.0, 0xaaff9e72, null],
    ['stratus', 0.38, 130, 3.5, 0.45, 0x88d57c8f, null],
    ['small', 0.15, 100, 4, 0.55, 0xfff3a07c, 0xff8a3f63],
  ],
  malam: [
    ['stratus', 0.62, 190, 3, 0.05, 0x556b7bb0, null],
    ['stratus', 0.36, 120, 4, 0.55, 0x668a96c0, null],
  ],
};

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const seeded = (k: number) => rnd(((k * 7919 + 17) % 2147483646) + 1);

function argb(v: number, alphaMul = 1): string {
  const a = (((v >>> 24) & 255) / 255) * alphaMul;
  return `rgba(${(v >>> 16) & 255},${(v >>> 8) & 255},${v & 255},${a})`;
}

interface Star {
  x: number;
  y: number;
  rad: number;
  a: number;
  speed: number;
  phase: number;
}

interface SkyCanvasProps {
  variant: 'hero' | 'phone' | 'status';
  id?: string;
}

const TRANSITION_MS = 720;

export function SkyCanvas({ variant, id }: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kickRef = useRef<(() => void) | null>(null);
  const { time } = useTheme();
  const transitionRef = useRef<{
    from: TimeKey;
    to: TimeKey;
    start: number;
  }>({ from: time, to: time, start: 0 });

  useEffect(() => {
    const cur = transitionRef.current;
    if (cur.to !== time) {
      transitionRef.current = {
        from: cur.to,
        to: time,
        start: performance.now(),
      };
      kickRef.current?.();
    }
  }, [time]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const paths: Record<CloudKind, Path2D> = {
      cumulus: new Path2D(CLOUD_D.cumulus[0]),
      small: new Path2D(CLOUD_D.small[0]),
      stratus: new Path2D(CLOUD_D.stratus[0]),
    };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    const t0 = performance.now();
    let visible = true;
    let raf = 0;
    let stars: Star[] = [];
    let starsKey = '';

    // Offscreen moon buffer so crescent cut-out never punches through the sky
    const moonCanvas = document.createElement('canvas');

    const computeHorizon = (W: number, H: number): number => {
      if (variant === 'phone') return H * 0.42;
      if (variant === 'status') return Math.max(240, H - 2);
      const phone = document.querySelector('.phone');
      const copy = document.querySelector('.hero .copy');
      const rectTop = canvas.getBoundingClientRect().top;
      const wide = window.innerWidth > 860;
      const underCopy = copy ? copy.getBoundingClientRect().bottom - rectTop + 48 : 0;
      const underCover = phone && wide ? phone.getBoundingClientRect().top - rectTop + 330 : 0;
      const hor = Math.max(underCopy, underCover) || H * 0.8;
      return Math.min(hor, H - 2);
    };

    const getBodyPos = (key: TimeKey, W: number, hor: number) => {
      const p = PALETTE[key];
      const wide = window.innerWidth > 860;
      const bodyScale = variant === 'phone' ? 0.6 : wide ? 1 : 0.78;
      let bx = p.bx;
      let by = p.by;
      if (variant === 'hero' || variant === 'status') {
        if (p.body === 'moon') {
          if (wide) {
            bx = variant === 'status' ? 0.78 : 0.56;
            by = variant === 'status' ? 0.24 : 0.2;
          } else {
            return { cx: W * 0.86, cy: Math.min(hor * 0.21, 102), r: p.br * bodyScale };
          }
        } else if (!wide) {
          bx = 0.86;
        }
      } else if (p.body === 'moon') {
        by = 0.16;
      }
      return { cx: W * bx, cy: hor * by, r: p.br * bodyScale };
    };

    const drawClouds = (
      x: CanvasRenderingContext2D,
      key: TimeKey,
      t: number,
      W: number,
      hor: number,
      scale: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      for (const c of CLOUDS[key]) {
        const [kind, y, width, speed, start, top, belly] = c;
        const [, view, aspect] = CLOUD_D[kind];
        const w = width * scale;
        const travel = W + w;
        const cx = ((start * travel + speed * scale * t) % travel) - w;
        const s = w / view;
        x.save();
        x.translate(cx, y * hor);
        x.scale(s, s);
        x.fillStyle = argb(top, alpha);
        x.fill(paths[kind]);
        if (belly != null) {
          x.save();
          x.beginPath();
          x.rect(0, view * aspect * 0.78, view, view);
          x.clip();
          x.fillStyle = argb(belly, alpha);
          x.fill(paths[kind]);
          x.restore();
        }
        x.restore();
      }
    };

    const drawBirds = (x: CanvasRenderingContext2D, t: number, W: number, hor: number, alpha: number) => {
      if (alpha <= 0.01 || reduced) return;
      const cycle = 26;
      const crossing = 15;
      const k = Math.floor(t / cycle);
      const local = t - k * cycle;
      if (local > crossing) return;
      const r = seeded(k);
      const y = hor * (0.25 + r() * 0.3);
      const x0 = -40 + ((W + 80) * local) / crossing;
      x.strokeStyle = argb(0xcc24324d, alpha);
      x.lineWidth = 1.6;
      x.lineCap = 'round';
      const n = 2 + Math.floor(r() * 2);
      for (let i = 0; i < n; i++) {
        const bx = x0 - i * 22;
        const by = y + (i % 2 ? 8 : 0) + Math.sin(local * 1.3 + i) * 3;
        const flap = Math.sin(local * 9 + i * 1.7);
        const span = 7;
        const lift = span * (0.35 + 0.35 * flap);
        x.beginPath();
        x.moveTo(bx - span, by - lift * 0.4);
        x.quadraticCurveTo(bx - span / 2, by - lift, bx, by);
        x.quadraticCurveTo(bx + span / 2, by - lift, bx + span, by - lift * 0.4);
        x.stroke();
      }
    };

    const drawShootingStar = (x: CanvasRenderingContext2D, t: number, W: number, hor: number, alpha: number) => {
      if (alpha <= 0.01 || reduced) return;
      const cycle = 11;
      const k = Math.floor(t / cycle);
      const local = t - k * cycle - 3;
      const life = 0.9;
      if (local < 0 || local > life) return;
      const r = seeded(k * 7 + 3);
      const sx = W * (0.1 + r() * 0.6);
      const sy = hor * (0.05 + r() * 0.3);
      const run = 140;
      const hx = sx + (run * local) / life;
      const hy = sy + (0.42 * run * local) / life;
      const tx = hx - 60;
      const ty = hy - 0.42 * 60;
      const fade = Math.sin((Math.PI * local) / life) * alpha;
      const g = x.createLinearGradient(tx, ty, hx, hy);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, `rgba(255,255,255,${0.9 * fade})`);
      x.strokeStyle = g;
      x.lineWidth = 1.6;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(tx, ty);
      x.lineTo(hx, hy);
      x.stroke();
    };

    const drawCelestial = (
      x: CanvasRenderingContext2D,
      key: TimeKey,
      W: number,
      H: number,
      hor: number,
      d: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      const p = PALETTE[key];
      const { cx, cy, r } = getBodyPos(key, W, hor);
      const bcStr = p.bc.join(',');

      x.save();
      x.globalAlpha = alpha;
      if (p.body === 'sun') {
        const s = x.createRadialGradient(cx, cy, 1, cx, cy, r * 3.2);
        s.addColorStop(0, `rgba(${bcStr},1)`);
        s.addColorStop(0.3, `rgba(${bcStr},.55)`);
        s.addColorStop(1, `rgba(${bcStr},0)`);
        x.beginPath();
        x.rect(0, 0, W, hor);
        x.clip();
        x.fillStyle = s;
        x.beginPath();
        x.arc(cx, cy, r * 3.2, 0, Math.PI * 2);
        x.fill();
      } else {
        const mw = Math.ceil(r * 4);
        const mh = Math.ceil(r * 4);
        if (moonCanvas.width !== Math.round(mw * d) || moonCanvas.height !== Math.round(mh * d)) {
          moonCanvas.width = Math.round(mw * d);
          moonCanvas.height = Math.round(mh * d);
        }
        const mx = moonCanvas.getContext('2d');
        if (mx) {
          mx.setTransform(d, 0, 0, d, 0, 0);
          mx.clearRect(0, 0, mw, mh);
          mx.globalCompositeOperation = 'source-over';
          mx.fillStyle = `rgb(${bcStr})`;
          mx.beginPath();
          mx.arc(mw / 2, mh / 2, r, 0, Math.PI * 2);
          mx.fill();
          mx.globalCompositeOperation = 'destination-out';
          mx.beginPath();
          mx.arc(mw / 2 + r * 0.45, mh / 2 - r * 0.32, r * 0.9, 0, Math.PI * 2);
          mx.fill();
          x.shadowColor = `rgba(${bcStr},.55)`;
          x.shadowBlur = 28;
          x.drawImage(moonCanvas, cx - mw / 2, cy - mh / 2, mw, mh);
        }
      }
      x.restore();
    };

    const drawWave = (
      x: CanvasRenderingContext2D,
      phase: number,
      W: number,
      hor: number,
      amount: number,
      acc: string,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      const amp = 12 * amount;
      const steps = 120;
      const g = x.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, acc + '00');
      g.addColorStop(0.25, acc);
      g.addColorStop(0.75, acc);
      g.addColorStop(1, acc + '00');
      x.save();
      x.globalAlpha = alpha;
      x.strokeStyle = g;
      x.lineWidth = 1.6;
      x.lineCap = 'round';
      x.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const env = Math.exp(-((u - 0.5) ** 2) / 0.05);
        const y = hor - amp * env * Math.sin(u * 30 - phase);
        if (i) x.lineTo(u * W, y);
        else x.moveTo(u * W, y);
      }
      x.stroke();
      x.restore();
    };

    const render = (now: number) => {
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

      const hor = computeHorizon(W, H);
      if (variant !== 'phone') {
        canvas.dataset.horizon = String(Math.round(hor));
      }
      const tr = transitionRef.current;
      const rawP = reduced || tr.from === tr.to ? 1 : Math.min(1, (now - tr.start) / TRANSITION_MS);
      const mix = easeInOutCubic(rawP);
      if (rawP >= 1 && tr.from !== tr.to) {
        tr.from = tr.to;
      }

      const pFrom = PALETTE[tr.from];
      const pTo = PALETTE[tr.to];

      const topCol = lerpHex(pFrom.top, pTo.top, mix);
      const midCol = lerpHex(pFrom.mid, pTo.mid, mix);
      const hazeCol = lerpHex(pFrom.haze, pTo.haze, mix);
      const lowCol = lerpHex(pFrom.low, pTo.low, mix);
      const baseCol = lerpHex(pFrom.base, pTo.base, mix);
      const accCol = lerpHex(pFrom.acc, pTo.acc, mix);

      // Sky gradient + ground base (transparent below horizon on hero/status so OceanBackdrop shines through)
      x.clearRect(0, 0, W, H);
      const g = x.createLinearGradient(0, 0, 0, hor);
      g.addColorStop(0, topCol);
      g.addColorStop(0.42, midCol);
      g.addColorStop(0.76, hazeCol);
      g.addColorStop(1, lowCol);
      x.fillStyle = g;
      x.fillRect(0, 0, W, hor);

      if (variant === 'phone') {
        x.fillStyle = baseCol;
        x.fillRect(0, hor, W, H - hor);
      }

      const t = (now - t0) / 1000 + 40;
      const wide = window.innerWidth > 860;
      const scale = variant === 'phone' ? 0.45 : 1;
      const starScale = variant === 'phone' ? 0.25 : wide ? 1 : 0.5;
      const seed = variant === 'phone' ? 9 : 7;

      // Seed max stars once per size so stars fade in/out seamlessly during transitions
      const nextKey = `${Math.round(W)}x${Math.round(hor)}:${starScale}`;
      if (nextKey !== starsKey) {
        const r = rnd(seed);
        const maxN = Math.round(220 * starScale);
        stars = Array.from({ length: maxN }, () => ({
          x: r() * W,
          y: r() * Math.max(16, hor - 16),
          rad: 0.4 + r() * 1.1,
          a: 0.2 + r() * 0.7,
          speed: r() * 2 + 0.6,
          phase: r() * 6.28,
        }));
        starsKey = nextKey;
      }

      // Celestial bodies (crossfaded cleanly)
      if (tr.from === tr.to) {
        drawCelestial(x, tr.to, W, H, hor, d, 1);
      } else {
        drawCelestial(x, tr.from, W, H, hor, d, 1 - mix);
        drawCelestial(x, tr.to, W, H, hor, d, mix);
      }

      // Living sky clipped above horizon
      x.save();
      x.beginPath();
      x.rect(0, 0, W, hor);
      x.clip();

      // Twinkling stars
      const starCount = lerp(pFrom.stars, pTo.stars, mix) * starScale;
      if (starCount > 0.5) {
        const count = Math.min(stars.length, Math.ceil(starCount));
        for (let i = 0; i < count; i++) {
          const st = stars[i];
          const edgeFade = Math.min(1, starCount - i);
          const twinkle = 0.55 + 0.45 * Math.sin(t * st.speed + st.phase);
          x.fillStyle = `rgba(255,255,255,${st.a * twinkle * edgeFade})`;
          x.beginPath();
          x.arc(st.x, st.y, st.rad, 0, Math.PI * 2);
          x.fill();
        }
      }

      // Shooting star (night)
      const nightAlpha = (tr.from === 'malam' ? 1 - mix : 0) + (tr.to === 'malam' ? mix : 0);
      drawShootingStar(x, t, W, hor, nightAlpha);

      // Drifting clouds (crossfaded during time change)
      if (tr.from === tr.to) {
        drawClouds(x, tr.to, t, W, hor, scale, 1);
      } else {
        drawClouds(x, tr.from, t, W, hor, scale, 1 - mix);
        drawClouds(x, tr.to, t, W, hor, scale, mix);
      }

      // Morning birds
      const morningAlpha = (tr.from === 'pagi' ? 1 - mix : 0) + (tr.to === 'pagi' ? mix : 0);
      drawBirds(x, t, W, hor, morningAlpha);

      x.restore();

      // Horizon glow (clipped above horizon on hero/status so it never hard-clips at .hero bottom;
      // the downward water bloom is drawn seamlessly by OceanBackdrop)
      const glow = x.createRadialGradient(W / 2, hor, 0, W / 2, hor, W * 0.55);
      glow.addColorStop(0, accCol + '66');
      glow.addColorStop(1, accCol + '00');
      x.save();
      if (variant !== 'phone') {
        x.beginPath();
        x.rect(0, 0, W, hor);
        x.clip();
      }
      x.translate(0, hor);
      x.scale(1, 0.2);
      x.translate(0, -hor);
      x.fillStyle = glow;
      x.fillRect(0, hor - W * 0.55, W, W * 1.1);
      x.restore();

      const lg = x.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, accCol + '00');
      lg.addColorStop(0.5, accCol);
      lg.addColorStop(1, accCol + '00');
      x.fillStyle = lg;
      x.fillRect(0, hor, W, 1.5);

      // Breathing horizon wave in evening & night
      const waveAlpha =
        (tr.from === 'sore' || tr.from === 'malam' ? 1 - mix : 0) +
        (tr.to === 'sore' || tr.to === 'malam' ? mix : 0);
      if (waveAlpha > 0.01) {
        const waveAcc = rgbToCssHex(
          lerpRgb(
            [Number.parseInt(pFrom.acc.slice(1, 3), 16), Number.parseInt(pFrom.acc.slice(3, 5), 16), Number.parseInt(pFrom.acc.slice(5, 7), 16)],
            [Number.parseInt(pTo.acc.slice(1, 3), 16), Number.parseInt(pTo.acc.slice(3, 5), 16), Number.parseInt(pTo.acc.slice(5, 7), 16)],
            mix
          )
        );
        drawWave(x, (t * 2 * Math.PI * 1.6) / 4, W, hor, 0.35 + 0.15 * Math.sin(t * 0.7), waveAcc, waveAlpha);
      }
    };

    const loop = (now: number) => {
      if (!visible) return;
      render(now);
      if (!reduced || transitionRef.current.from !== transitionRef.current.to) {
        raf = requestAnimationFrame(loop);
      }
    };

    const kick = () => {
      cancelAnimationFrame(raf);
      if (reduced || !visible) {
        render(performance.now());
      } else {
        raf = requestAnimationFrame(loop);
      }
    };
    kickRef.current = kick;

    const onMotionChange = () => {
      reduced = mq.matches;
      kick();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onMotionChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onMotionChange);
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(raf);
            if (visible) raf = requestAnimationFrame(loop);
          })
        : null;
    io?.observe(canvas);

    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      render(performance.now());
    };
    window.addEventListener('resize', onResize);
    if (document.fonts) {
      document.fonts.ready.then(() => render(performance.now())).catch(() => {});
    }

    raf = requestAnimationFrame(loop);
    return () => {
      kickRef.current = null;
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onMotionChange);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(onMotionChange);
      }
    };
  }, [variant]);

  return <canvas ref={canvasRef} id={id} aria-hidden="true" />;
}

function rgbToCssHex([r, g, b]: [number, number, number]): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}
