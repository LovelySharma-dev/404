'use client';

import { useEffect, useRef } from 'react';
import styles from './Hero404Header.module.css';

interface Hero404HeaderProps {
  stationId: string;
  targetFreqMhz: number;
  pathname: string;
  lockStrength: number;
  locked: boolean;
  plainExplain: string;
}

export function Hero404Header({
  stationId,
  targetFreqMhz,
  pathname,
  lockStrength,
  locked,
  plainExplain,
}: Hero404HeaderProps) {
  const waveRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = waveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let phase = 0;

    const renderWave = (animate: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rect.width * dpr));
      const h = Math.max(72, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.strokeStyle = locked ? '#f05a4e' : '#c94c42';
      ctx.lineWidth = 1.8 * dpr;
      ctx.shadowColor = 'rgba(240, 90, 78, 0.75)';
      ctx.shadowBlur = 8 * dpr;

      for (let x = 0; x <= w; x += 2 * dpr) {
        const u = x / w;
        const env = Math.sin(u * Math.PI);
        const carrier =
          Math.sin(u * 26 + phase) * (locked ? 0.42 : 0.25) +
          Math.sin(u * 68 - phase * 1.9) * (locked ? 0.12 : 0.45);
        const y = h * 0.5 + carrier * env * (h * 0.42) * (0.45 + lockStrength * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (animate) {
        phase += 0.08;
        rafId = window.requestAnimationFrame(() => renderWave(true));
      }
    };

    if (mq.matches) renderWave(false);
    else renderWave(true);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lockStrength, locked]);

  return (
    <header className={styles.hero}>
      <div className={styles.overline}>
        <span className={styles.flare} aria-hidden="true" />
        <span>The Last Transmission</span>
        <span className={styles.flare} aria-hidden="true" />
      </div>
      <p className={styles.stationLine}>
        {stationId} · {targetFreqMhz.toFixed(1)} MHz · <code>{pathname}</code>
      </p>

      <div className={styles.numeralStage}>
        <canvas ref={waveRef} className={styles.waveCanvas} aria-hidden="true" />
        <div className={styles.numeral404} aria-label="404">
          <span>4</span>
          <span className={styles.zeroTower}>
            0
            <svg viewBox="0 0 60 90" className={styles.towerInsideZero} aria-hidden="true">
              <path
                d="M17 86 L30 22 L43 86 M21 66 L39 66 M24 48 L36 48 M21 66 L36 48 M39 66 L24 48"
                stroke="currentColor"
                strokeWidth="2.4"
                fill="none"
              />
              <circle cx="30" cy="18" r="3.4" fill="#f05a4e" />
              <circle
                cx="30"
                cy="18"
                r="10"
                fill="none"
                stroke="#f05a4e"
                strokeWidth="1.2"
                opacity="0.65"
              />
            </svg>
          </span>
          <span>4</span>
        </div>
      </div>

      <h1 id="receiver-heading" className={styles.silentTitle}>
        {locked ? 'Signal recovered on the worn mark...' : 'This frequency is silent...'}
      </h1>
      <p className={styles.explain}>{plainExplain}</p>
    </header>
  );
}
