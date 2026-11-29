'use client';

import { useRef } from 'react';
import styles from './TuningKnob.module.css';

interface TuningKnobProps {
  freqMhz: number;
  locked: boolean;
  lockBtnLabel: string;
  resetBtnLabel: string;
  onChangeFreq: (nextFreq: number) => void;
  onLockTarget: () => void;
  onReset: () => void;
}

export function TuningKnob({
  freqMhz,
  locked,
  lockBtnLabel,
  resetBtnLabel,
  onChangeFreq,
  onLockTarget,
  onReset,
}: TuningKnobProps) {
  const dragStartRef = useRef<{ x: number; startFreq: number } | null>(null);

  const clampFreq = (val: number) => Number(Math.max(88.0, Math.min(108.0, val)).toFixed(1));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, startFreq: freqMhz };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    onChangeFreq(clampFreq(dragStartRef.current.startFreq + dx * 0.06));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    onChangeFreq(clampFreq(freqMhz + delta));
  };

  const rotationDeg = (freqMhz - 88.0) * 14 - 140;

  return (
    <div className={styles.controlCluster}>
      <div className={styles.flywheelWrap}>
        <div
          className={styles.knobWell}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          role="presentation"
          title="Drag or scroll flywheel to tune"
        >
          <div className={styles.knobOuter}>
            <div className={styles.knobFace} style={{ transform: `rotate(${rotationDeg}deg)` }}>
              <span className={styles.dimple} />
              <span className={styles.indexMark} />
            </div>
          </div>
        </div>
        <span className={styles.flywheelLabel}>TUNING FLYWHEEL</span>
      </div>

      <div className={styles.switchBank}>
        <div className={styles.fineRow}>
          <button
            type="button"
            className={styles.metalKey}
            onClick={() => onChangeFreq(clampFreq(freqMhz - 0.1))}
            aria-label="Decrease frequency by 0.1 megahertz"
          >
            − 0.1
          </button>
          <button
            type="button"
            className={styles.metalKey}
            onClick={() => onChangeFreq(clampFreq(freqMhz + 0.1))}
            aria-label="Increase frequency by 0.1 megahertz"
          >
            + 0.1
          </button>
        </div>

        <button
          type="button"
          className={`${styles.metalKey} ${styles.lockKey} ${locked ? styles.lockKeyDone : ''}`}
          onClick={onLockTarget}
          disabled={locked}
        >
          {lockBtnLabel}
        </button>

        <button type="button" className={styles.metalKey} onClick={onReset}>
          {resetBtnLabel}
        </button>
      </div>
    </div>
  );
}
