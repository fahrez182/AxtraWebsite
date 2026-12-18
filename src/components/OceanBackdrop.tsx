'use client';

import React, { useEffect, useRef } from 'react';
import type { TimeKey } from '@/i18n/types';
import { PALETTE, easeInOutCubic, lerp, lerpHex } from '@/lib/palette';
import { useTheme } from './ThemeProvider';

interface OceanPalette {
  topBg: string;
  midBg: string;
  deepBg: string;
  shimmer: string;
  ray: string;
  caustic: string;
  seabedBack: string;
  seabedFront: string;
  kelp: string;
  coralPrimary: string;
  coralSecondary: string;
  bubble: string;
  isLight: boolean;
}

const OCEAN_PALETTE: Record<TimeKey, OceanPalette> = {
  pagi: {
    topBg: '#DDE8F5',
    midBg: '#C9DCF0',
    deepBg: '#B3CDE8',
    shimmer: '#F59A3B',
    ray: '#4A8BD9',
    caustic: '#68A3E3',
    seabedBack: '#9DBBDC',
    seabedFront: '#82A7CE',
    kelp: '#2E7E80',
    coralPrimary: '#D47650',
    coralSecondary: '#4678A8',
    bubble: '#2E63C8',
    isLight: true,
  },
  siang: {
    topBg: '#C6E2F7',
    midBg: '#AFD5F2',
    deepBg: '#94C3E8',
    shimmer: '#FFFDF4',
    ray: '#2B81CE',
    caustic: '#2E83CC',
    seabedBack: '#7EB0DA',
    seabedFront: '#649ACA',
    kelp: '#237A86',
    coralPrimary: '#3A7CB5',
    coralSecondary: '#C97062',
    bubble: '#1B70C2',
    isLight: true,
  },
  sore: {
    topBg: '#120E22',
    midBg: '#0E0A1D',
    deepBg: '#090614',
    shimmer: '#FFB27A',
    ray: '#FF8A4C',
    caustic: '#D57C8F',
    seabedBack: '#1B1330',
    seabedFront: '#120C22',
    kelp: '#4E7D86',
    coralPrimary: '#B85F6B',
    coralSecondary: '#7C4E7A',
    bubble: '#FFBA8C',
    isLight: false,
  },
  malam: {
    topBg: '#070C1E',
    midBg: '#050918',
    deepBg: '#030612',
    shimmer: '#F4EFDF',
    ray: '#5B9BFF',
    caustic: '#7FAFFF',
    seabedBack: '#0C1633',
    seabedFront: '#070D21',
    kelp: '#3E8A8C',
    coralPrimary: '#2D5687',
    coralSecondary: '#4A7FA8',
    bubble: '#9AC0FF',
    isLight: false,
  },
};

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r},${g},${b},${a.toFixed(4)})`;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface ShimmerStreak {
  yFrac: number;
  width: number;
  offsetX: number;
  speed: number;
  phase: number;
  thickness: number;
  alpha: number;
}

interface RayBeam {
  xFrac: number;
  width: number;
  angle: number;
  speed: number;
  phase: number;
  alpha: number;
}

interface Bubble {
  xFrac: number;
  yFrac: number;
  r: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

interface KelpStrand {
  xFrac: number;
  height: number;
  width: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  layer: 0 | 1;
}

interface CoralCluster {
  xFrac: number;
  scale: number;
  kind: 'staghorn' | 'dome' | 'fan';
  seed: number;
  layer: 0 | 1;
}

const TRANSITION_MS = 720;

export function OceanBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kickRef = useRef<(() => void) | null>(null);
  const { time } = useTheme();
  const transitionRef = useRef<{ from: TimeKey; to: TimeKey; start: number }>({
    from: time,
    to: time,
    start: 0,
  });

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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, W <= 860 ? 1.5 : 2);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, W <= 860 ? 1.5 : 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Deterministic procedural scene geometry
    const r = seeded(1337);

    const streaks: ShimmerStreak[] = Array.from({ length: 58 }, (_, i) => {
      const yFrac = Math.pow(i / 57, 1.28);
      return {
        yFrac,
        width: (1 - yFrac * 0.58) * (24 + r() * 64),
        offsetX: (r() - 0.5) * (24 + yFrac * 150),
        speed: 0.7 + r() * 1.3,
        phase: r() * Math.PI * 2,
        thickness: 0.9 + (1 - yFrac) * 1.4,
        alpha: (0.14 + r() * 0.34) * (1 - yFrac * 0.72),
      };
    });

    const rays: RayBeam[] = [
      { xFrac: 0.22, width: 92, angle: -0.34, speed: 0.24, phase: 0.2, alpha: 0.055 },
      { xFrac: 0.42, width: 128, angle: -0.32, speed: 0.19, phase: 1.7, alpha: 0.07 },
      { xFrac: 0.58, width: 84, angle: -0.35, speed: 0.28, phase: 3.1, alpha: 0.06 },
      { xFrac: 0.74, width: 145, angle: -0.31, speed: 0.21, phase: 4.5, alpha: 0.075 },
      { xFrac: 0.89, width: 96, angle: -0.33, speed: 0.26, phase: 5.4, alpha: 0.055 },
    ];

    const bubbles: Bubble[] = Array.from({ length: 34 }, () => ({
      xFrac: r(),
      yFrac: r(),
      r: 1.1 + r() * 2.5,
      speed: 0.012 + r() * 0.024,
      swayAmp: 6 + r() * 16,
      swayFreq: 0.5 + r() * 0.9,
      phase: r() * Math.PI * 2,
      alpha: 0.12 + r() * 0.26,
    }));

    const kelps: KelpStrand[] = [
      { xFrac: 0.03, height: 112, width: 6, swayAmp: 14, swayFreq: 1.1, phase: 0.2, layer: 1 },
      { xFrac: 0.055, height: 78, width: 4.5, swayAmp: 10, swayFreq: 1.35, phase: 1.4, layer: 0 },
      { xFrac: 0.13, height: 64, width: 4, swayAmp: 9, swayFreq: 1.0, phase: 2.6, layer: 0 },
      { xFrac: 0.26, height: 52, width: 3.5, swayAmp: 7, swayFreq: 1.25, phase: 3.8, layer: 0 },
      { xFrac: 0.51, height: 48, width: 3.5, swayAmp: 8, swayFreq: 1.15, phase: 0.9, layer: 0 },
      { xFrac: 0.72, height: 68, width: 4.5, swayAmp: 10, swayFreq: 1.05, phase: 2.1, layer: 0 },
      { xFrac: 0.88, height: 84, width: 5, swayAmp: 11, swayFreq: 1.2, phase: 4.2, layer: 0 },
      { xFrac: 0.945, height: 122, width: 6.5, swayAmp: 15, swayFreq: 0.95, phase: 5.1, layer: 1 },
      { xFrac: 0.975, height: 86, width: 4.5, swayAmp: 11, swayFreq: 1.3, phase: 1.9, layer: 1 },
    ];

    const corals: CoralCluster[] = [
      { xFrac: 0.09, scale: 1.05, kind: 'staghorn', seed: 11, layer: 1 },
      { xFrac: 0.19, scale: 0.9, kind: 'dome', seed: 23, layer: 0 },
      { xFrac: 0.34, scale: 0.82, kind: 'fan', seed: 37, layer: 0 },
      { xFrac: 0.44, scale: 0.78, kind: 'dome', seed: 41, layer: 1 },
      { xFrac: 0.61, scale: 0.88, kind: 'staghorn', seed: 53, layer: 0 },
      { xFrac: 0.79, scale: 0.95, kind: 'fan', seed: 67, layer: 1 },
      { xFrac: 0.85, scale: 0.85, kind: 'dome', seed: 79, layer: 0 },
      { xFrac: 0.915, scale: 1.0, kind: 'staghorn', seed: 89, layer: 1 },
    ];

    const getScrollProgress = () => {
      const docH = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      const maxScroll = docH - window.innerHeight;
      if (maxScroll <= 120) return 0.5;
      return clamp01(window.scrollY / maxScroll);
    };

    let targetScroll = getScrollProgress();
    let smoothScroll = targetScroll;
    let lastNow = performance.now();
    let raf = 0;
    let paused = document.visibilityState === 'hidden';

    const drawStaghorn = (
      x: number,
      baseY: number,
      scale: number,
      color: string,
      t: number,
      phase: number
    ) => {
      const sway = Math.sin(t * 0.75 + phase) * 2.5 * scale;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const branches: [number, number, number, number, number][] = [
        [0, 0, -6 + sway * 0.4, -34, 6.5],
        [-5 + sway * 0.4, -22, -22 + sway, -44, 4.5],
        [-3 + sway * 0.4, -28, 4 + sway, -54, 4.8],
        [1 + sway * 0.3, -18, 18 + sway, -38, 4.5],
        [12 + sway * 0.7, -30, 26 + sway, -46, 3.2],
        [-14 + sway * 0.7, -34, -28 + sway, -50, 3.2],
      ];

      for (const [x1, y1, x2, y2, w] of branches) {
        ctx.lineWidth = w * scale;
        ctx.beginPath();
        ctx.moveTo(x + x1 * scale, baseY + y1 * scale);
        ctx.quadraticCurveTo(
          x + ((x1 + x2) * 0.5 + sway * 0.25) * scale,
          baseY + (y1 + y2) * 0.5 * scale,
          x + x2 * scale,
          baseY + y2 * scale
        );
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawDomeCoral = (x: number, baseY: number, scale: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, baseY + 4 * scale, 26 * scale, 18 * scale, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(
        x + 18 * scale,
        baseY + 6 * scale,
        15 * scale,
        11 * scale,
        0,
        Math.PI,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    };

    const drawFanCoral = (
      x: number,
      baseY: number,
      scale: number,
      color: string,
      t: number,
      phase: number
    ) => {
      const sway = Math.sin(t * 0.9 + phase) * 4 * scale;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        const spread = i * 8.5 * scale;
        const h = (42 - Math.abs(i) * 4.5) * scale;
        ctx.lineWidth = (2.6 - Math.abs(i) * 0.25) * scale;
        ctx.beginPath();
        ctx.moveTo(x, baseY + 2 * scale);
        ctx.quadraticCurveTo(
          x + spread * 0.45 + sway * 0.5,
          baseY - h * 0.55,
          x + spread + sway,
          baseY - h
        );
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawKelp = (
      k: KelpStrand,
      baseY: number,
      color: string,
      t: number,
      scale: number
    ) => {
      const x0 = k.xFrac * W;
      const h = k.height * scale;
      const segments = 6;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = k.width * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, baseY + 10);
      let prevX = x0;
      let prevY = baseY + 10;
      for (let i = 1; i <= segments; i++) {
        const u = i / segments;
        const sway =
          Math.sin(t * k.swayFreq + k.phase - u * 2.1) * k.swayAmp * u * u * scale;
        const nx = x0 + sway;
        const ny = baseY + 10 - h * u;
        const cx = (prevX + nx) * 0.5;
        const cy = (prevY + ny) * 0.5;
        ctx.quadraticCurveTo(prevX, prevY, cx, cy);
        prevX = nx;
        prevY = ny;
      }
      ctx.lineTo(prevX, prevY);
      ctx.stroke();
      ctx.restore();
    };

    const getHorizonScreenY = (): number | null => {
      const skyEl = document.querySelector<HTMLCanvasElement>('.hero > canvas, .status-hero > canvas');
      if (!skyEl) return null;
      const horAttr = Number(skyEl.dataset.horizon);
      const rect = skyEl.getBoundingClientRect();
      const horLocal = Number.isFinite(horAttr) && horAttr > 0 ? horAttr : rect.height;
      return rect.top + horLocal;
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const t = reduced ? 12 : now / 1000;

      if (reduced) {
        smoothScroll = targetScroll;
      } else {
        smoothScroll += (targetScroll - smoothScroll) * Math.min(1, dt * 5.2);
      }

      const tr = transitionRef.current;
      const rawMix =
        reduced || tr.from === tr.to ? 1 : clamp01((now - tr.start) / TRANSITION_MS);
      const mix = easeInOutCubic(rawMix);
      if (rawMix >= 1 && tr.from !== tr.to) {
        tr.from = tr.to;
      }

      const a = OCEAN_PALETTE[tr.from];
      const b = OCEAN_PALETTE[tr.to];
      const topBg = lerpHex(a.topBg, b.topBg, mix);
      const midBg = lerpHex(a.midBg, b.midBg, mix);
      const deepBg = lerpHex(a.deepBg, b.deepBg, mix);
      const shimmerCol = lerpHex(a.shimmer, b.shimmer, mix);
      const rayCol = lerpHex(a.ray, b.ray, mix);
      const causticCol = lerpHex(a.caustic, b.caustic, mix);
      const seabedBack = lerpHex(a.seabedBack, b.seabedBack, mix);
      const seabedFront = lerpHex(a.seabedFront, b.seabedFront, mix);
      const kelpCol = lerpHex(a.kelp, b.kelp, mix);
      const coral1 = lerpHex(a.coralPrimary, b.coralPrimary, mix);
      const coral2 = lerpHex(a.coralSecondary, b.coralSecondary, mix);
      const bubbleCol = lerpHex(a.bubble, b.bubble, mix);
      const lightFactor = lerp(a.isLight ? 1 : 0, b.isLight ? 1 : 0, mix);

      const pFrom = PALETTE[tr.from];
      const pTo = PALETTE[tr.to];
      const accCol = lerpHex(pFrom.acc, pTo.acc, mix);
      const lowCol = lerpHex(pFrom.low, pTo.low, mix);

      // Depth-shifted background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      const topShift = lerpHex(topBg, midBg, smoothScroll * 0.85);
      const botShift = lerpHex(midBg, deepBg, clamp01(smoothScroll * 1.15));
      bgGrad.addColorStop(0, topShift);
      bgGrad.addColorStop(0.55, lerpHex(topShift, botShift, 0.55));
      bgGrad.addColorStop(1, botShift);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Live horizon position (in viewport px) so water starts seamlessly at the sky line
      const horizonY = getHorizonScreenY();
      const waterTop = horizonY !== null ? Math.max(0, horizonY) : 0;

      // Zone visibility curves (wide, silky overlapping crossfades)
      const surfaceAlpha = 1 - smoothstep(0.08, 0.44, smoothScroll);
      const midAlpha =
        smoothstep(0.08, 0.42, smoothScroll) * (1 - smoothstep(0.74, 1.0, smoothScroll) * 0.42);
      const reefRaw = smoothstep(0.56, 0.98, smoothScroll);
      const reefEase = 1 - Math.pow(1 - reefRaw, 3);

      // Clip all underwater layers strictly below the horizon line
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, waterTop, W, Math.max(0, H - waterTop));
      ctx.clip();

      // Seamless sky-reflection band at the horizon so the sky melts naturally into the ocean
      if (horizonY !== null && horizonY > -220 && horizonY < H + 40) {
        const reflH = Math.min(180, H * 0.24);
        const reflAlpha = lightFactor > 0.5 ? 0.34 : 0.12;
        const reflGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + reflH);
        reflGrad.addColorStop(0, hexAlpha(lowCol, reflAlpha));
        reflGrad.addColorStop(1, hexAlpha(lowCol, 0));
        ctx.fillStyle = reflGrad;
        ctx.fillRect(0, horizonY, W, reflH);
      }

      // ------------------------------------------------------------------
      // 0. SEAMLESS DOWNWARD HORIZON BLOOM (replaces clipped glow in hero)
      // ------------------------------------------------------------------
      if (horizonY !== null && horizonY > -260 && horizonY < H + 60) {
        const bloomH = Math.min(260, H * 0.36);
        const bloomAlpha = lightFactor > 0.5 ? 0.24 : 0.28;
        const glow = ctx.createRadialGradient(W / 2, horizonY, 0, W / 2, horizonY, W * 0.55);
        glow.addColorStop(0, hexAlpha(accCol, bloomAlpha));
        glow.addColorStop(0.45, hexAlpha(accCol, bloomAlpha * 0.35));
        glow.addColorStop(1, hexAlpha(accCol, 0));

        ctx.save();
        ctx.translate(0, horizonY);
        ctx.scale(1, bloomH / (W * 0.55));
        ctx.translate(0, -horizonY);
        ctx.fillStyle = glow;
        ctx.fillRect(0, horizonY, W, W * 0.55);
        ctx.restore();
      }

      // ------------------------------------------------------------------
      // 1. SURFACE ZONE — Celestial reflection shimmer anchored to horizon
      // ------------------------------------------------------------------
      if (surfaceAlpha > 0.01) {
        const wide = W > 860;
        const rawBx = lerp(
          pFrom.body === 'moon' && wide ? 0.56 : wide ? pFrom.bx : 0.78,
          pTo.body === 'moon' && wide ? 0.56 : wide ? pTo.bx : 0.78,
          mix
        );
        const colX = W * rawBx;
        const startY = horizonY !== null ? horizonY + 4 : -smoothScroll * H * 0.35;
        const spanH = Math.min(H * 0.75, 580);

        if (startY + spanH > 0 && startY < H) {
          // Soft vertical reflection halo anchored right under the horizon
          const halo = ctx.createRadialGradient(
            colX,
            startY + spanH * 0.18,
            8,
            colX,
            startY + spanH * 0.32,
            Math.max(170, W * 0.2)
          );
          const haloStrength = (lightFactor > 0.5 ? 0.15 : 0.14) * surfaceAlpha;
          halo.addColorStop(0, hexAlpha(shimmerCol, haloStrength));
          halo.addColorStop(1, hexAlpha(shimmerCol, 0));
          ctx.fillStyle = halo;
          ctx.fillRect(0, Math.max(waterTop, startY), W, spanH + 80);

          // Horizontal shimmering moonlight/sunlight streaks
          const streakMul = (lightFactor > 0.5 ? 0.76 : 0.9) * surfaceAlpha;
          ctx.lineCap = 'round';
          for (const st of streaks) {
            const y = startY + st.yFrac * spanH;
            if (y < waterTop - 4 || y > H + 12) continue;
            const topFade = smoothstep(0.0, 0.06, st.yFrac);
            const botFade = 1 - smoothstep(0.68, 1.0, st.yFrac);
            const wave = Math.sin(t * st.speed + st.phase);
            const xCenter = colX + st.offsetX + wave * (8 + st.yFrac * 18);
            const halfW =
              st.width * (0.72 + 0.28 * Math.cos(t * st.speed * 0.8 + st.phase)) * 0.5;
            const aVal =
              st.alpha *
              topFade *
              botFade *
              (0.65 + 0.35 * Math.sin(t * st.speed * 1.4 + st.phase)) *
              streakMul;

            if (aVal <= 0.002) continue;

            const g = ctx.createLinearGradient(xCenter - halfW, y, xCenter + halfW, y);
            g.addColorStop(0, hexAlpha(shimmerCol, 0));
            g.addColorStop(0.5, hexAlpha(shimmerCol, aVal));
            g.addColorStop(1, hexAlpha(shimmerCol, 0));
            ctx.strokeStyle = g;
            ctx.lineWidth = st.thickness;
            ctx.beginPath();
            ctx.moveTo(xCenter - halfW, y);
            ctx.lineTo(xCenter + halfW, y);
            ctx.stroke();
          }
        }
      }

      // ------------------------------------------------------------------
      // 2. MID-OCEAN ZONE — Volumetric light shafts + caustics + bubbles
      // ------------------------------------------------------------------
      if (midAlpha > 0.01) {
        const rayMul = (lightFactor > 0.5 ? 0.78 : 0.95) * midAlpha;
        const rayOriginY = waterTop - 80;

        // Diagonal light shafts (god rays)
        ctx.save();
        for (const beam of rays) {
          const sway = Math.sin(t * beam.speed + beam.phase);
          const bx = beam.xFrac * W + sway * 34;
          const bw = beam.width * (W <= 860 ? 0.68 : 1);
          const rayLen = H * 1.35;
          const aBeam =
            beam.alpha * (0.72 + 0.28 * Math.sin(t * beam.speed * 1.3 + beam.phase)) * rayMul;

          ctx.save();
          ctx.translate(bx, rayOriginY);
          ctx.rotate(beam.angle + sway * 0.02);

          const rg = ctx.createLinearGradient(0, 0, 0, rayLen);
          rg.addColorStop(0, hexAlpha(rayCol, 0));
          rg.addColorStop(0.14, hexAlpha(rayCol, aBeam * 1.1));
          rg.addColorStop(0.6, hexAlpha(rayCol, aBeam * 0.45));
          rg.addColorStop(1, hexAlpha(rayCol, 0));

          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(-bw * 0.35, 0);
          ctx.lineTo(bw * 0.35, 0);
          ctx.lineTo(bw * 0.95, rayLen);
          ctx.lineTo(-bw * 0.95, rayLen);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // Subtle organic underwater caustic wave contours (faded at viewport edges)
        const causticBands = 7;
        const baseCausticAlpha = (lightFactor > 0.5 ? 0.06 : 0.052) * midAlpha;
        ctx.save();
        ctx.lineWidth = 1.6;
        for (let bIdx = 0; bIdx < causticBands; bIdx++) {
          const baseY =
            waterTop + ((bIdx + 0.5) / causticBands) * H * 0.72 - (smoothScroll - 0.38) * 70;
          const edgeEnv =
            smoothstep(waterTop + 10, waterTop + 110, baseY) *
            (1 - smoothstep(H - 160, H - 20, baseY));
          if (edgeEnv <= 0.02) continue;

          ctx.strokeStyle = hexAlpha(causticCol, baseCausticAlpha * edgeEnv);
          ctx.beginPath();
          const steps = 28;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const px = u * W;
            const py =
              baseY +
              Math.sin(u * 6.5 + t * 0.55 + bIdx * 1.15) * 18 +
              Math.cos(u * 11.0 - t * 0.4 + bIdx * 0.7) * 8;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Gently rising micro-bubbles across mid & deep water
      const bubbleZone = smoothstep(0.14, 0.42, smoothScroll);
      if (bubbleZone > 0.01) {
        const bubbleMul = (lightFactor > 0.5 ? 0.55 : 0.82) * bubbleZone;
        for (const bub of bubbles) {
          const yNorm = ((bub.yFrac - t * bub.speed - smoothScroll * 0.16) % 1 + 1) % 1;
          const bx = bub.xFrac * W + Math.sin(t * bub.swayFreq + bub.phase) * bub.swayAmp;
          const by = waterTop + yNorm * Math.max(1, H - waterTop);
          const edgeFade = Math.sin(yNorm * Math.PI);
          ctx.fillStyle = hexAlpha(bubbleCol, bub.alpha * edgeFade * bubbleMul);
          ctx.beginPath();
          ctx.arc(bx, by, bub.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ------------------------------------------------------------------
      // 3. SEABED / TERUMBU KARANG ZONE — Reef terrain, swaying kelp & coral
      // ------------------------------------------------------------------
      if (reefEase > 0.005) {
        const scale = W <= 860 ? 0.76 : 1;
        const riseOffset = (1 - reefEase) * 155 * scale;
        const reefAlpha =
          smoothstep(0.0, 0.55, reefRaw) * (lightFactor > 0.5 ? 0.72 : 0.94);

        ctx.save();
        ctx.globalAlpha = reefAlpha;

        // Back seabed ridge
        const backBaseY = H - 56 * scale + riseOffset;
        ctx.fillStyle = seabedBack;
        ctx.beginPath();
        ctx.moveTo(0, H + 20);
        ctx.lineTo(0, backBaseY);
        const ridgeSteps = 18;
        for (let i = 0; i <= ridgeSteps; i++) {
          const u = i / ridgeSteps;
          const rx = u * W;
          const ry =
            backBaseY -
            Math.sin(u * Math.PI * 2.3 + 0.6) * 20 * scale -
            Math.cos(u * Math.PI * 4.1) * 9 * scale;
          ctx.lineTo(rx, ry);
        }
        ctx.lineTo(W, H + 20);
        ctx.closePath();
        ctx.fill();

        // Back layer kelp & corals
        for (const k of kelps) {
          if (k.layer !== 0) continue;
          drawKelp(k, backBaseY + 12 * scale, hexAlpha(kelpCol, 0.58), t, scale * 0.9);
        }
        for (const c of corals) {
          if (c.layer !== 0) continue;
          const cx = c.xFrac * W;
          const cy = backBaseY + 8 * scale;
          const col = hexAlpha(c.kind === 'dome' ? coral2 : coral1, 0.62);
          if (c.kind === 'staghorn') drawStaghorn(cx, cy, c.scale * scale * 0.85, col, t, c.seed);
          else if (c.kind === 'dome') drawDomeCoral(cx, cy, c.scale * scale * 0.9, col);
          else drawFanCoral(cx, cy, c.scale * scale * 0.85, col, t, c.seed);
        }

        // Front seabed contour
        const frontBaseY = H - 28 * scale + riseOffset * 1.12;
        ctx.fillStyle = seabedFront;
        ctx.beginPath();
        ctx.moveTo(0, H + 20);
        ctx.lineTo(0, frontBaseY);
        for (let i = 0; i <= ridgeSteps; i++) {
          const u = i / ridgeSteps;
          const rx = u * W;
          const ry =
            frontBaseY -
            Math.sin(u * Math.PI * 2.8 + 2.1) * 14 * scale -
            Math.cos(u * Math.PI * 5.2 + 0.9) * 6 * scale;
          ctx.lineTo(rx, ry);
        }
        ctx.lineTo(W, H + 20);
        ctx.closePath();
        ctx.fill();

        // Front layer corals & swaying kelp
        for (const c of corals) {
          if (c.layer !== 1) continue;
          const cx = c.xFrac * W;
          const cy = frontBaseY + 6 * scale;
          const col = hexAlpha(c.kind === 'fan' ? coral2 : coral1, 0.86);
          if (c.kind === 'staghorn') drawStaghorn(cx, cy, c.scale * scale, col, t, c.seed);
          else if (c.kind === 'dome') drawDomeCoral(cx, cy, c.scale * scale, col);
          else drawFanCoral(cx, cy, c.scale * scale, col, t, c.seed);
        }
        for (const k of kelps) {
          if (k.layer !== 1) continue;
          drawKelp(k, frontBaseY + 8 * scale, hexAlpha(kelpCol, 0.88), t, scale);
        }

        ctx.restore();
      }

      // Restore water clip
      ctx.restore();
    };

    const loop = (now: number) => {
      if (paused) return;
      render(now);
      if (!reduced || transitionRef.current.from !== transitionRef.current.to) {
        raf = requestAnimationFrame(loop);
      }
    };

    const onScroll = () => {
      targetScroll = getScrollProgress();
      if (reduced) {
        render(performance.now());
      }
    };

    const onResize = () => {
      resize();
      targetScroll = getScrollProgress();
      render(performance.now());
    };

    const onVisibility = () => {
      paused = document.visibilityState === 'hidden';
      cancelAnimationFrame(raf);
      if (!paused) {
        lastNow = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const kick = () => {
      cancelAnimationFrame(raf);
      lastNow = performance.now();
      if (reduced || paused) render(lastNow);
      else raf = requestAnimationFrame(loop);
    };
    kickRef.current = kick;

    const onMotionChange = () => {
      reduced = mq.matches;
      kick();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onMotionChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onMotionChange);
    }

    if (!paused) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      kickRef.current = null;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onMotionChange);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(onMotionChange);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="ocean-canvas" aria-hidden="true" />;
}
