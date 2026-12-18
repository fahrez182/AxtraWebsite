'use client';

import React, { useEffect, useRef, useState } from 'react';

type Season = 'winter' | 'spring';

interface Particle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  rot: number;
  rotSpeed: number;
  color: string;
}

const PETAL_COLORS = ['#FFB7C5', '#FFD1DC', '#FFC2D1', '#FFE4EC'];

function resolveSeason(): Season | null {
  const param = new URLSearchParams(window.location.search).get('season')?.toLowerCase();
  if (param === 'winter' || param === 'snow') return 'winter';
  if (param === 'spring' || param === 'sakura') return 'spring';
  if (param === 'off' || param === 'none') return null;

  const month = new Date().getMonth();
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  return null;
}

function createParticle(season: Season, width: number, height: number, randomY: boolean): Particle {
  const isWinter = season === 'winter';
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -16,
    size: isWinter ? 1.4 + Math.random() * 2.2 : 5 + Math.random() * 4,
    vy: isWinter ? 0.55 + Math.random() * 0.85 : 0.7 + Math.random() * 0.9,
    vx: isWinter ? (Math.random() - 0.5) * 0.25 : 0.35 + Math.random() * 0.45,
    swayAmp: isWinter ? 0.35 + Math.random() * 0.5 : 0.6 + Math.random() * 0.7,
    swayFreq: 0.7 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: isWinter ? 0.45 + Math.random() * 0.4 : 0.6 + Math.random() * 0.3,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.03,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
  };
}

export function SeasonalEffect() {
  const [season, setSeason] = useState<Season | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setSeason(mq.matches ? null : resolveSeason());
    };
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(sync);
    }
    return () => {
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', sync);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(sync);
      }
    };
  }, []);

  useEffect(() => {
    if (!season) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width <= 860 ? 20 : 38;
    const particles: Particle[] = Array.from({ length: count }, () =>
      createParticle(season, width, height, true)
    );

    let raf = 0;
    let paused = document.visibilityState === 'hidden';
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      if (paused) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const step = dt * 60;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.vy * step;
        p.x += (p.vx + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * step;
        p.rot += p.rotSpeed * step;

        if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -16;
        else if (p.x < -16) p.x = width + 16;

        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (season === 'winter') {
          ctx.shadowColor = 'rgba(160, 195, 245, 0.45)';
          ctx.shadowBlur = 4;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const flutter = 0.45 + 0.55 * Math.abs(Math.sin(t * p.swayFreq + p.phase));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, flutter);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.4, p.size * 0.7, p.size * 0.6, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.6, -p.size * 0.8, -p.size * 0.4, 0, -p.size);
          ctx.fill();
        }

        ctx.restore();
      }

      raf = requestAnimationFrame(drawFrame);
    };

    const onVisibility = () => {
      paused = document.visibilityState === 'hidden';
      cancelAnimationFrame(raf);
      if (!paused) {
        lastTime = performance.now();
        raf = requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) {
      raf = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [season]);

  if (!season) return null;
  return <canvas ref={canvasRef} className="seasonal-canvas" aria-hidden="true" />;
}
