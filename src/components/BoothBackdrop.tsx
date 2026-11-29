'use client';

import { useEffect, useRef } from 'react';
import styles from './BoothBackdrop.module.css';

interface BoothBackdropProps {
  locked: boolean;
}

export function BoothBackdrop({ locked }: BoothBackdropProps) {
  const mistRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = mistRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let t = 0;

    const particles = Array.from({ length: 28 }).map((_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.9 + (i % 3) * 0.65,
      speed: 0.00018 + (i % 5) * 0.00006,
      alpha: 0.14 + (i % 4) * 0.08,
    }));

    const draw = (animate: boolean) => {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      ctx.clearRect(0, 0, w, h);

      // Soft drifting mist banks across lower desk
      for (let i = 0; i < 4; i += 1) {
        const cx = w * (0.18 + i * 0.24) + (animate ? Math.sin(t * 0.4 + i) * 35 : 0);
        const cy = h * (0.76 + (i % 2) * 0.08);
        const rad = Math.max(w, h) * 0.34;
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rad);
        g.addColorStop(0, locked ? 'rgba(180, 62, 52, 0.08)' : 'rgba(205, 195, 180, 0.06)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Floating moonlight dust motes
      for (const p of particles) {
        const px = ((p.x + (animate ? t * p.speed : 0)) % 1) * w;
        const py = ((p.y + (animate ? Math.sin(t * 0.5 + p.x * 8) * 0.015 : 0)) % 1) * h;
        ctx.fillStyle = `rgba(237, 227, 207, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (animate) {
        t += 0.016;
        rafId = window.requestAnimationFrame(() => draw(true));
      }
    };

    if (mq.matches) {
      draw(false);
    } else {
      draw(true);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [locked]);

  return (
    <div className={styles.stage} aria-hidden="true">
      {/* Moonlit paned booth window + distant crimson beacon tower */}
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className={styles.sceneSvg}>
        <defs>
          <radialGradient id="moonHalo" cx="16%" cy="22%" r="30%">
            <stop offset="0%" stopColor={locked ? '#f0826c' : '#efe7d6'} stopOpacity="0.34" />
            <stop offset="42%" stopColor={locked ? '#6b221e' : '#3a3b42'} stopOpacity="0.14" />
            <stop offset="100%" stopColor="#070607" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonDisc" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#fff9eb" />
            <stop offset="72%" stopColor="#cfc5b2" />
            <stop offset="100%" stopColor="#8d8373" />
          </radialGradient>
          <linearGradient id="shaft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#efe7d6" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#efe7d6" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="#070607" />
        <rect width="1440" height="900" fill="url(#moonHalo)" />

        {/* Paned wooden window frame on upper-left */}
        <g opacity="0.88">
          <rect
            x="48"
            y="42"
            width="320"
            height="440"
            fill="#0b0c10"
            stroke="#1b1715"
            strokeWidth="14"
          />
          {/* Full moon */}
          <circle cx="198" cy="182" r="68" fill="url(#moonDisc)" opacity="0.92" />
          <circle cx="176" cy="166" r="14" fill="#a89e8c" opacity="0.28" />
          <circle cx="222" cy="198" r="20" fill="#9a907f" opacity="0.22" />
          <circle cx="195" cy="215" r="9" fill="#9a907f" opacity="0.24" />

          {/* Distant treeline ridge & lattice radio transmission tower */}
          <path
            d="M48 425 L95 402 L145 415 L210 388 L268 410 L320 392 L368 418 L368 482 L48 482 Z"
            fill="#09090c"
          />
          <g stroke="#1b1a1f" strokeWidth="2.2" fill="none">
            <path d="M266 398 L286 226 L306 398" />
            <path d="M271 360 L301 360 M274 324 L298 324 M278 288 L294 288 M282 254 L290 254" />
            <path d="M271 360 L298 324 M301 360 L274 324 M274 324 L294 288 M298 324 L278 288" />
          </g>
          {/* Tower crimson beacon + radiating waves */}
          <circle cx="286" cy="222" r="4.5" fill="#f05a4e" className={styles.beacon} />
          <circle
            cx="286"
            cy="222"
            r="26"
            fill="none"
            stroke="#f05a4e"
            strokeWidth="1.2"
            opacity="0.45"
            className={styles.waveRing}
          />
          <circle
            cx="286"
            cy="222"
            r="54"
            fill="none"
            stroke="#f05a4e"
            strokeWidth="1"
            opacity="0.22"
            className={styles.waveRingSlow}
          />

          {/* Window mullions */}
          <line x1="208" y1="42" x2="208" y2="482" stroke="#161311" strokeWidth="10" />
          <line x1="48" y1="262" x2="368" y2="262" stroke="#161311" strokeWidth="10" />
        </g>

        {/* Diagonal moonlight shaft across the darkroom */}
        <polygon points="60,80 360,80 960,880 340,880" fill="url(#shaft)" />

        {/* Distant vintage ribbon microphone silhouette on right desk */}
        <g transform="translate(1220, 470)" opacity="0.52">
          <rect x="26" y="135" width="48" height="12" rx="4" fill="#171413" stroke="#2d2622" />
          <rect x="46" y="88" width="8" height="48" fill="#1b1817" />
          <rect
            x="28"
            y="16"
            width="44"
            height="72"
            rx="22"
            fill="#151314"
            stroke="#3c342e"
            strokeWidth="2"
          />
          <line x1="32" y1="34" x2="68" y2="34" stroke="#2c2623" strokeWidth="2" />
          <line x1="30" y1="46" x2="70" y2="46" stroke="#2c2623" strokeWidth="2" />
          <line x1="30" y1="58" x2="70" y2="58" stroke="#2c2623" strokeWidth="2" />
          <line x1="32" y1="70" x2="68" y2="70" stroke="#2c2623" strokeWidth="2" />
        </g>

        {/* Wooden desk horizon */}
        <rect x="0" y="690" width="1440" height="210" fill="#090707" opacity="0.82" />
        <line x1="0" y1="690" x2="1440" y2="690" stroke="rgba(216,204,180,0.09)" strokeWidth="1" />
      </svg>

      <canvas ref={mistRef} className={styles.mistCanvas} />
      <div className={styles.vignette} />
    </div>
  );
}
