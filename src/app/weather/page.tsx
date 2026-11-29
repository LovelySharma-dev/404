import Link from 'next/link';
import styles from '../station.module.css';

export default function WeatherPage() {
  return (
    <main className={styles.desk}>
      <div className={styles.chassis}>
        <Link href="/" className={styles.backHome}>
          ← Return to Live Signal
        </Link>
        <header className={styles.topStrip}>
          <span>K-404 · 96.2 MHz · /weather</span>
          <span>HTTP 200</span>
        </header>
        <section className={styles.hero}>
          <h1 className={styles.title}>Station Weather Log</h1>
          <p className={styles.lead}>
            Barometer steady at 1009 hPa. Low coastal fog across outer markers. For the discontinued
            lunar broadcast, dial <Link href="/weather/moon">/weather/moon</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
