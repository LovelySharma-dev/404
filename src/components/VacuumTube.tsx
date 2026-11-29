'use client';

import styles from './VacuumTube.module.css';

interface VacuumTubeProps {
  locked: boolean;
  lockStrength: number;
}

export function VacuumTube({ locked, lockStrength }: VacuumTubeProps) {
  const glowOpacity = 0.35 + lockStrength * 0.65;

  return (
    <div className={styles.tubeMount} aria-hidden="true">
      <div className={styles.glassDome}>
        <div
          className={`${styles.filamentGlow} ${locked ? styles.filamentHot : ''}`}
          style={{ opacity: glowOpacity }}
        />
        <div className={styles.micaPlate} />
        <div className={styles.coil} />
        <div className={styles.glassSpecular} />
      </div>
      <div className={styles.steelCollar} />
    </div>
  );
}
