'use client';

import { useEffect, useRef } from 'react';
import styles from './VuMeterCanvas.module.css';

interface VuMeterCanvasProps {
  lockStrength: number;
  locked: boolean;
}

export function VuMeterCanvas({ lockStrength, locked }: VuMeterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let tick = 0;
    let currentNorm = lockStrength;

    const renderMeter = (animate: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width * dpr));
      const h = Math.max(104, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);

      // Warm backlit amber-ivory meter paper background
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.92, 6, w * 0.5, h * 0.72, w * 0.68);
      grad.addColorStop(0, locked ? 'rgba(239, 91, 79, 0.26)' : 'rgba(232, 184, 109, 0.22)');
      grad.addColorStop(0.6, 'rgba(34, 28, 20, 0.88)');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 1.06;
      const radius = h * 0.84;
      const startAng = -Math.PI * 0.78;
      const endAng = -Math.PI * 0.22;

      // Scale arc (-20 to 0 bone-white, 0 to +3 red zone)
      const splitAng = startAng + (endAng - startAng) * 0.72;
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = 'rgba(237, 230, 214, 0.72)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng, splitAng);
      ctx.stroke();

      ctx.strokeStyle = '#ef5b4f';
      ctx.lineWidth = 2.6 * dpr;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, splitAng, endAng);
      ctx.stroke();

      // Tick marks & markings
      const marks = ['-20', '-10', '-5', '0', '+3'];
      for (let i = 0; i <= 16; i += 1) {
        const u = i / 16;
        const a = startAng + u * (endAng - startAng);
        const isMajor = i % 4 === 0;
        const rInner = radius - (isMajor ? 9 : 5) * dpr;
        const rOuter = radius + 1 * dpr;
        ctx.strokeStyle = u >= 0.72 ? '#ef5b4f' : 'rgba(237, 230, 214, 0.75)';
        ctx.lineWidth = (isMajor ? 1.6 : 1) * dpr;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
        ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
        ctx.stroke();

        if (isMajor) {
          const label = marks[i / 4] ?? '';
          const rTxt = radius - 19 * dpr;
          ctx.fillStyle = u >= 0.72 ? '#ef5b4f' : '#ede6d6';
          ctx.font = `${9.5 * dpr}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, cx + Math.cos(a) * rTxt, cy + Math.sin(a) * rTxt);
        }
      }

      // Label "SIGNAL dB"
      ctx.fillStyle = 'rgba(237, 230, 214, 0.52)';
      ctx.font = `${8.5 * dpr}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(locked ? 'CARRIER LOCK' : 'SIGNAL / VU', cx, h * 0.73);

      // Physical needle bounce
      const microJitter = animate
        ? (Math.sin(tick * 0.21) * 0.025 + Math.cos(tick * 0.53) * 0.015) * (1 - lockStrength * 0.7)
        : 0;
      const target = Math.max(0.06, Math.min(0.95, 0.14 + lockStrength * 0.74 + microJitter));
      currentNorm = animate ? currentNorm + (target - currentNorm) * 0.16 : target;

      const needleAngle = startAng + currentNorm * (endAng - startAng);

      // Needle shadow
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2.4 * dpr;
      ctx.beginPath();
      ctx.moveTo(cx + 2 * dpr, cy + 2 * dpr);
      ctx.lineTo(
        cx + 2 * dpr + Math.cos(needleAngle) * (radius + 4 * dpr),
        cy + 2 * dpr + Math.sin(needleAngle) * (radius + 4 * dpr),
      );
      ctx.stroke();

      // Physical crimson/ivory needle
      ctx.strokeStyle = locked ? '#ff5f52' : '#ede6d6';
      ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(needleAngle) * (radius + 4 * dpr),
        cy + Math.sin(needleAngle) * (radius + 4 * dpr),
      );
      ctx.stroke();

      if (animate) {
        tick += 1;
        rafId = window.requestAnimationFrame(() => renderMeter(true));
      }
    };

    if (mq.matches) {
      renderMeter(false);
    } else {
      renderMeter(true);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lockStrength, locked]);

  return (
    <div className={styles.meterFrame} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.glassBevel} />
    </div>
  );
}
