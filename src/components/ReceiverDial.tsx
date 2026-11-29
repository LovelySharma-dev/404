'use client';

import { useRef } from 'react';
import styles from './ReceiverDial.module.css';

interface ReceiverDialProps {
  freqMhz: number;
  targetFreqMhz: number;
  dialGlow: string;
  wearRadiusPx: number;
  locked: boolean;
  onChangeFreq: (nextFreq: number) => void;
}

const MIN_FREQ = 88.0;
const MAX_FREQ = 108.0;
const MAJOR_TICKS = [88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108];

function toPercent(freq: number): number {
  return Math.max(0, Math.min(100, ((freq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 100));
}

export function ReceiverDial({
  freqMhz,
  targetFreqMhz,
  dialGlow,
  wearRadiusPx,
  locked,
  onChangeFreq,
}: ReceiverDialProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pad = window.innerWidth <= 520 ? 12 : 22;
    const usableWidth = Math.max(1, rect.width - pad * 2);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / usableWidth));
    const next = Number((MIN_FREQ + ratio * (MAX_FREQ - MIN_FREQ)).toFixed(1));
    onChangeFreq(next);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const needlePct = toPercent(freqMhz);
  const wornPct = toPercent(targetFreqMhz);

  return (
    <div className={styles.dialWell}>
      <div className={styles.dialTopMeta}>
        <span className={styles.scaleLegend}>MC · SHORTWAVE / FM RECEIVER SCALE</span>
        <span className={styles.freqReadout}>
          <strong>{freqMhz.toFixed(1)}</strong> MHz
        </span>
      </div>

      <div
        ref={trackRef}
        className={styles.glassWindow}
        style={{ ['--dial-glow' as string]: dialGlow }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Warm incandescent edge lamps */}
        <span className={styles.bulbLeft} aria-hidden="true" />
        <span className={styles.bulbRight} aria-hidden="true" />

        {/* Horizontal guide rail */}
        <span className={styles.guideRail} aria-hidden="true" />

        <div className={styles.scaleGrid} aria-hidden="true">
          {/* Worn-smooth matte finger smudge & scuffed mark at exact dead frequency */}
          <div
            className={styles.wornPatch}
            style={{
              left: `${wornPct}%`,
              width: `${wearRadiusPx * 2.2}px`,
              height: `${wearRadiusPx * 2.2}px`,
            }}
          />
          <div className={styles.wornScuff} style={{ left: `${wornPct}%` }} />

          {MAJOR_TICKS.map((mhz) => {
            const pct = toPercent(mhz);
            return (
              <div key={mhz} className={styles.majorTick} style={{ left: `${pct}%` }}>
                <span className={styles.tickLine} />
                <span className={styles.tickLabel}>{mhz}</span>
              </div>
            );
          })}
          {Array.from({ length: 41 }).map((_, idx) => {
            const f = MIN_FREQ + idx * 0.5;
            if (idx % 4 === 0) return null;
            return (
              <span key={f} className={styles.minorTick} style={{ left: `${toPercent(f)}%` }} />
            );
          })}

          {/* Sliding carriage & crimson recording needle */}
          <div
            className={`${styles.needle} ${locked ? styles.needleLocked : ''}`}
            style={{ left: `${needlePct}%` }}
          >
            <span className={styles.carriage} />
          </div>
        </div>

        <div className={styles.glassGlare} aria-hidden="true" />
      </div>

      {/* Screen-reader & keyboard accessible range control (visually hidden so no generic HTML slider shows) */}
      <label htmlFor="freq-slider" className="sr-only">
        Receiver frequency dial in MHz (target worn mark at {targetFreqMhz.toFixed(1)} MHz)
      </label>
      <input
        id="freq-slider"
        type="range"
        min={MIN_FREQ}
        max={MAX_FREQ}
        step={0.1}
        value={freqMhz}
        onChange={(e) => onChangeFreq(Number(e.target.value))}
        className="sr-only"
        aria-valuetext={`${freqMhz.toFixed(1)} megahertz${locked ? ', locked onto worn mark' : ''}`}
      />
    </div>
  );
}
