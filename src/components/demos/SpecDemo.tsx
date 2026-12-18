'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';

interface ShapeDef {
  nyq: number;
  cut: number | null;
  used: number;
}

const SHAPES: ShapeDef[] = [
  { nyq: 24, cut: 20.3, used: 24 },
  { nyq: 48, cut: null, used: 24 },
  { nyq: 48, cut: 22.05, used: 16 },
  { nyq: 48, cut: null, used: 16 },
];

const STOPS = [
  [0, 0, 0],
  [20, 20, 90],
  [110, 30, 140],
  [200, 40, 60],
  [240, 120, 30],
  [250, 220, 60],
  [255, 255, 255],
];

const GLIMPSES = 48;
const PER = 3;
const ROWS = 90;
const COLS = GLIMPSES * PER;
const G = 2.4;
const S = 1.3;
const B = 0.9;
const V = 3.6;
const SPAN = G + S + B + V;

function rnd(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function rampColor(v: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, v)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(clamped));
  const f = clamped - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

// Pre-render each case's full spectrogram once into an offscreen canvas (144x90 pixels)
// so 60fps animation only blits a cropped slice instead of calling fillRect 12,960 times/frame.
function buildSpecBuffer(caseIndex: number): HTMLCanvasElement {
  const sh = SHAPES[caseIndex];
  const buf = document.createElement('canvas');
  buf.width = COLS;
  buf.height = ROWS;
  const ctx = buf.getContext('2d');
  if (!ctx) return buf;

  const img = ctx.createImageData(COLS, ROWS);
  const data = img.data;
  const r = rnd(9 + caseIndex * 31);

  for (let g = 0; g < GLIMPSES; g++) {
    for (let p = 0; p < PER; p++) {
      const i = g * PER + p;
      const loud = 0.55 + 0.3 * Math.sin(i / 9) * Math.sin(i / 23) + r() * 0.15;
      for (let j = 0; j < ROWS; j++) {
        const f = 1 - j / ROWS;
        const hz = f * sh.nyq;
        const v =
          sh.cut != null && hz > sh.cut
            ? r() * 0.035
            : sh.cut != null
              ? loud * (1 - f * 0.7) + (r() - 0.5) * 0.16
              : loud * Math.max(0, 1 - Math.pow(f, 0.8) * 1.05) + (r() - 0.5) * 0.12;
        const [rr, gg, bb] = rampColor(v);
        const idx = (j * COLS + i) * 4;
        data[idx] = rr;
        data[idx + 1] = gg;
        data[idx + 2] = bb;
        data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return buf;
}

export function SpecDemo() {
  const { t } = useLanguage();
  const Q = t.proof;
  const specText = t.demo.spec;

  const cardRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [caseIdx, setCaseIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [filledBits, setFilledBits] = useState(0);

  const stateRef = useRef({
    caseIdx: 0,
    caseStart: 0,
    manualLockUntil: 0,
    specText,
    checking: t.demo.checking,
  });

  stateRef.current.specText = specText;
  stateRef.current.checking = t.demo.checking;

  const selectCase = (idx: number) => {
    const now = performance.now();
    stateRef.current.caseIdx = idx;
    stateRef.current.caseStart = now;
    stateRef.current.manualLockUntil = now + SPAN * 1000 + 6000;
    setCaseIdx(idx);
    setStep(0);
    setFilledBits(0);
  };

  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas) return;

    const buffers = SHAPES.map((_, idx) => buildSpecBuffer(idx));
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      new URLSearchParams(window.location.search).has('still');

    const css = (name: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    let visible = false;
    let raf = 0;
    let lastStep = -1;
    let lastBits = -1;
    stateRef.current.caseStart = performance.now();

    const drawFrame = (localSec: number, k: number) => {
      const sh = SHAPES[k];
      const st = stateRef.current.specText;
      const curStep = localSec < G ? 0 : localSec < G + S ? 2 : localSec < G + S + B ? 3 : 4;

      if (curStep !== lastStep) {
        lastStep = curStep;
        setStep(curStep);
      }

      const bits =
        curStep < 3
          ? 0
          : curStep === 3
            ? Math.round(sh.used * Math.min(1, (localSec - G - S) / B))
            : sh.used;
      if (bits !== lastBits) {
        lastBits = bits;
        setFilledBits(bits);
      }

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

      const axis = 36;
      const strip = 18;
      const top = 4;
      const bottom = H - strip - 6;
      const plotW = W - axis;
      const plotH = bottom - top;

      // Background
      x.fillStyle = '#05060b';
      x.fillRect(axis, top, plotW, plotH);

      // Smoothly reveal spectrogram columns from offscreen buffer
      const progress = curStep === 0 ? Math.min(1, localSec / G) : 1;
      const glimpses = Math.floor(GLIMPSES * progress);
      if (progress > 0) {
        const srcW = Math.max(1, Math.round(COLS * progress));
        const dstW = plotW * (srcW / COLS);
        x.imageSmoothingEnabled = false;
        x.drawImage(buffers[k], 0, 0, srcW, ROWS, axis, top, dstW, plotH);
        x.imageSmoothingEnabled = true;
      }

      // Frequency axis
      const sub = css('--sub') || '#A3B0CF';
      const hair = css('--hair') || 'rgba(255,255,255,0.1)';
      const acc = css('--acc') || '#5B9BFF';
      x.font = '10px Inter, sans-serif';
      x.fillStyle = sub;
      x.textAlign = 'right';
      for (const kHz of [sh.nyq, sh.nyq / 2, 0]) {
        const label = `${String(kHz).replace('.', st.decimal)}k`;
        x.fillText(label, axis - 6, top + (1 - kHz / sh.nyq) * plotH + 4);
      }
      x.textAlign = 'left';

      // Timeline of 48 glimpses
      const ty = H - strip / 2 - 2;
      x.strokeStyle = hair;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(axis, ty);
      x.lineTo(W, ty);
      x.stroke();
      for (let g = 0; g < GLIMPSES; g++) {
        const gx = axis + ((g + 0.5) * plotW) / GLIMPSES;
        x.fillStyle = g < glimpses ? acc : hair;
        x.fillRect(gx - 1, ty - 4, 2, 8);
      }

      // Top-edge sweep line
      if (curStep >= 2) {
        const edge = sh.cut != null ? sh.cut / sh.nyq : 0.985;
        const sweep = curStep === 2 ? Math.min(1, (localSec - G) / S) : 1;
        const yEdge = top + (1 - edge) * plotH;
        const y = top + sweep * (yEdge - top);
        x.strokeStyle = 'rgba(255,255,255,0.88)';
        x.lineWidth = 1.25;
        if (curStep === 2 && sweep < 1) {
          x.beginPath();
          x.moveTo(axis, y);
          x.lineTo(W, y);
          x.stroke();
        } else {
          x.setLineDash([4, 3]);
          x.beginPath();
          x.moveTo(axis, yEdge);
          x.lineTo(W, yEdge);
          x.stroke();
          x.setLineDash([]);
          x.font = '600 11px Inter, sans-serif';
          x.fillStyle = '#fff';
          x.textAlign = 'right';
          const text =
            sh.cut != null
              ? st.wall.replace('%s', String(sh.cut).replace('.', st.decimal))
              : st.fade.replace('%s', String(sh.nyq));
          x.fillText(text, W - 6, yEdge + (sh.cut != null ? -6 : 14));
          x.textAlign = 'left';
        }
      }
    };

    if (reduced) {
      drawFrame(G + S + B + 0.5, 0);
      return;
    }

    const loop = (now: number) => {
      if (!visible) return;
      const st = stateRef.current;
      let localSec = (now - st.caseStart) / 1000;
      if (localSec >= SPAN) {
        if (now > st.manualLockUntil) {
          st.caseIdx = (st.caseIdx + 1) % SHAPES.length;
          setCaseIdx(st.caseIdx);
        }
        st.caseStart = now;
        localSec = 0;
        lastStep = -1;
        lastBits = -1;
      }
      drawFrame(localSec, st.caseIdx);
      raf = requestAnimationFrame(loop);
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(raf);
            if (visible) {
              stateRef.current.caseStart = performance.now();
              raf = requestAnimationFrame(loop);
            }
          })
        : null;
    if (io) {
      io.observe(card);
    } else {
      visible = true;
      stateRef.current.caseStart = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  const cs = specText.cases[caseIdx] ?? specText.cases[0];
  const sh = SHAPES[caseIdx] ?? SHAPES[0];
  const currentSteps = step === 0 ? [0, 1] : step === 4 ? [] : [step];
  const finishedCount = step === 0 ? 0 : step === 4 ? 4 : step;

  return (
    <article className="t lead" ref={cardRef} data-demo="spec">
      <div className="spec-top">
        <div className="steps">
          {Q.steps.map((label, i) => {
            const isOn = currentSteps.includes(i);
            const isDone = i < finishedCount && !isOn;
            return (
              <span key={label} className={isOn ? 'on' : isDone ? 'done' : undefined}>
                <i>{i + 1}</i>
                {label}
              </span>
            );
          })}
        </div>
        <div className="seg compact" role="tablist" aria-label={t.release.interactiveHint}>
          {specText.cases.map((c, idx) => (
            <button
              key={c.short}
              type="button"
              role="tab"
              aria-selected={caseIdx === idx}
              className={caseIdx === idx ? 'on' : undefined}
              onClick={() => selectCase(idx)}
            >
              {c.short}
            </button>
          ))}
        </div>
      </div>

      <div className="verdict">
        <b>
          {step < 4 ? (
            t.demo.checking
          ) : (
            <>
              {cs.verdict}
              {cs.plate && <span className="plate sm">Hi-Res · {cs.plate}</span>}
            </>
          )}
        </b>
        <span>{cs.fmt}</span>
      </div>

      <canvas ref={canvasRef} className="spec" aria-hidden="true" />

      <div className="bits">
        <span className="lbl">{Q.bits}</span>
        <div className="cells">
          {Array.from({ length: 24 }, (_, i) => {
            const cls = i < filledBits ? 'on' : step >= 3 && i >= sh.used ? 'pad' : undefined;
            return <i key={i} className={cls} />;
          })}
        </div>
        <span className="val">{step < 3 ? '–' : `${filledBits} / 24`}</span>
      </div>

      <p className="reason">{step < 4 ? specText.working[Math.min(step, 3)] : cs.reason}</p>
    </article>
  );
}
