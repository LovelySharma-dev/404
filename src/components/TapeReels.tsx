'use client';

import styles from './TapeReels.module.css';

interface TapeReelsProps {
  spinning: boolean;
}

export function TapeReels({ spinning }: TapeReelsProps) {
  return (
    <div className={styles.bay} aria-hidden="true">
      <div className={styles.tapeRibbon} />
      <div className={`${styles.reel} ${spinning ? styles.reelSpin : ''}`}>
        <div className={styles.spokeRing} />
        <div className={styles.hub} />
      </div>
      <div className={styles.headBlock}>
        <span className={styles.capstan} />
      </div>
      <div className={`${styles.reel} ${spinning ? styles.reelSpinSlow : ''}`}>
        <div className={styles.spokeRing} />
        <div className={styles.hub} />
      </div>
    </div>
  );
}
