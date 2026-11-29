import Link from 'next/link';
import styles from '../station.module.css';

export default function ArchivePage() {
  return (
    <main className={styles.desk}>
      <div className={styles.chassis}>
        <Link href="/" className={styles.backHome}>
          ← Return to Live Signal
        </Link>
        <header className={styles.topStrip}>
          <span>K-404 · 101.8 MHz · /archive</span>
          <span>HTTP 200</span>
        </header>
        <section className={styles.hero}>
          <h1 className={styles.title}>Recovered Reel Archive</h1>
          <p className={styles.lead}>
            Quarter-inch magnetic tape logs cataloged prior to carrier shutdown. Missing reels are
            reconstructed from residual carrier noise on their assigned frequency.
          </p>
        </section>
      </div>
    </main>
  );
}
