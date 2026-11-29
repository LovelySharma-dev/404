import Link from 'next/link';
import styles from '../station.module.css';

export default function AboutPage() {
  return (
    <main className={styles.desk}>
      <div className={styles.chassis}>
        <Link href="/" className={styles.backHome}>
          ← Return to Live Signal
        </Link>
        <header className={styles.topStrip}>
          <span>K-404 · 105.0 MHz · /about</span>
          <span>HTTP 200</span>
        </header>
        <section className={styles.hero}>
          <h1 className={styles.title}>Receiver Manual & Protocol</h1>
          <p className={styles.lead}>
            Built for the haX.baby 404 Hackathon (Transmission 002 — Haunted). Zero external
            trackers, silent by default, real HTTP 404 status on every missing frequency.
          </p>
        </section>
      </div>
    </main>
  );
}
