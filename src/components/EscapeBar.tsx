import Link from 'next/link';
import type { LangCode } from '@/i18n/types';
import styles from './EscapeBar.module.css';

interface EscapeBarProps {
  stationId: string;
  bindHomeLabel: string;
  lang: LangCode;
  muted: boolean;
  locked: boolean;
  audioMutedLabel: string;
  audioActiveLabel: string;
  onLangChange?: (lang: LangCode) => void;
  onToggleMute?: () => void;
}

const LANGS: LangCode[] = ['en', 'hi', 'es'];

export function EscapeBar({
  stationId,
  bindHomeLabel,
  lang,
  muted,
  locked,
  audioMutedLabel,
  audioActiveLabel,
  onLangChange,
  onToggleMute,
}: EscapeBarProps) {
  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        <Link href="/" className={styles.homeLink}>
          <span className={styles.amberDot} aria-hidden="true" />
          <span>{bindHomeLabel}</span>
        </Link>
        <span className={styles.statusMeta} aria-label="HTTP status 404">
          <span
            className={`${styles.recDot} ${locked ? styles.recDotLit : ''}`}
            aria-hidden="true"
          />
          HTTP 404 · {stationId}
        </span>
      </div>

      <div className={styles.right}>
        {onToggleMute && (
          <button
            type="button"
            className={`${styles.ghostBtn} ${!muted ? styles.ghostBtnActive : ''}`}
            aria-pressed={!muted}
            onClick={onToggleMute}
          >
            {muted ? audioMutedLabel : audioActiveLabel}
          </button>
        )}

        {onLangChange && (
          <div className={styles.langGroup} role="group" aria-label="Language">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                className={styles.langBtn}
                aria-pressed={lang === code}
                onClick={() => onLangChange(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
