'use client';

import type { BroadcastFragment } from '@/lib/transmission-engine';
import styles from './PinnedLog.module.css';

interface PinnedLogProps {
  freqMhz: number;
  targetFreqMhz: number;
  locked: boolean;
  fragments: BroadcastFragment[];
  memoryFragments: BroadcastFragment[];
  tuneHint: string;
}

export function PinnedLog({
  freqMhz,
  targetFreqMhz,
  locked,
  fragments,
  memoryFragments,
  tuneHint,
}: PinnedLogProps) {
  return (
    <aside className={styles.parchment} aria-label="Pinned night operator log" aria-live="polite">
      <span className={styles.brassPin} aria-hidden="true" />
      <div className={styles.paperHeader}>
        <span className={styles.logTitle}>Last Log · {targetFreqMhz.toFixed(1)} MHz</span>
        <span className={styles.stamp}>{locked ? 'RECOVERED' : 'STATIC'}</span>
      </div>

      {memoryFragments.length > 0 && (
        <ol className={styles.entries}>
          {memoryFragments.map((item) => (
            <li key={item.index} className={`${styles.entry} ${styles.memoryEntry}`}>
              <span className={styles.meta}>
                {item.timestamp} · {item.label}
              </span>
              <p className={styles.prose}>{item.transcript}</p>
            </li>
          ))}
        </ol>
      )}

      {locked ? (
        <ol className={styles.entries}>
          {fragments.map((frag) => (
            <li
              key={frag.index}
              className={`${styles.entry} ${frag.isOperatorFinal ? styles.operatorEntry : ''}`}
            >
              <span className={styles.meta}>
                {frag.timestamp} · {frag.label}
              </span>
              <p className={styles.prose}>{frag.transcript}</p>
              {frag.isOperatorFinal && (
                <p className={styles.signature}>
                  <span>— Night Operator</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className={styles.fadedNote}>
          <p className={styles.drift}>
            ··· carrier drift {(freqMhz - targetFreqMhz).toFixed(1)} MHz ···
          </p>
          <p className={styles.fadedLine}>{tuneHint}</p>
        </div>
      )}
    </aside>
  );
}
