import Link from 'next/link';
import styles from '../station.module.css';

export default function SchedulePage() {
  return (
    <main className={styles.desk}>
      <div className={styles.chassis}>
        <Link href="/" className={styles.backHome}>
          ← Return to Live Signal
        </Link>
        <header className={styles.topStrip}>
          <span>K-404 · 91.4 MHz · /schedule</span>
          <span>HTTP 200</span>
        </header>
        <section className={styles.hero}>
          <h1 className={styles.title}>Broadcast Schedule</h1>
          <p className={styles.lead}>
            Daylight relays operate 06:00–22:00 UTC. Overnight frequencies go unattended after
            00:00; unlisted routes default to silent receiver recovery.
          </p>
        </section>
      </div>
    </main>
  );
}
