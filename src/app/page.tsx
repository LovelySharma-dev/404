import Link from 'next/link';
import { BoothBackdrop } from '@/components/BoothBackdrop';
import styles from './station.module.css';

export default function HomePage() {
  return (
    <div className={styles.booth}>
      <BoothBackdrop locked={false} />
      <main className={styles.desk}>
        <div className={styles.folio}>
          <header className={styles.topStrip}>
            <div className={styles.callsign}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span>K-404 RELAY · LIVE CARRIER · HTTP 200</span>
            </div>
            <span className={styles.freqStamp}>88.0 — 108.0 MHz</span>
          </header>

          <section className={styles.hero}>
            <p className={styles.kicker}>NIGHT OPERATOR DESK · TRANSMISSION 002</p>
            <h1 className={styles.title}>The Last Transmission</h1>
            <p className={styles.lead}>
              Active broadcast paths are logged below. Any unlisted address returns a real{' '}
              <code>HTTP 404</code> and opens the booth receiver tuned near the frequency where that
              channel went silent.
            </p>
          </section>

          <nav className={styles.bandIndex} aria-label="Active station bands">
            <Link href="/schedule" className={styles.bandRow}>
              <span className={styles.bandFreq}>91.4 MHz</span>
              <strong>/schedule</strong>
              <span className={styles.bandDesc}>Night-shift sign-off times and relay windows.</span>
            </Link>
            <Link href="/weather" className={styles.bandRow}>
              <span className={styles.bandFreq}>96.2 MHz</span>
              <strong>/weather</strong>
              <span className={styles.bandDesc}>Coastal fog readings and barometric logs.</span>
            </Link>
            <Link href="/archive" className={styles.bandRow}>
              <span className={styles.bandFreq}>101.8 MHz</span>
              <strong>/archive</strong>
              <span className={styles.bandDesc}>
                Cataloged magnetic reels recovered before shutdown.
              </span>
            </Link>
            <Link href="/about" className={styles.bandRow}>
              <span className={styles.bandFreq}>105.0 MHz</span>
              <strong>/about</strong>
              <span className={styles.bandDesc}>Receiver hardware notes and signal protocol.</span>
            </Link>
          </nav>

          <section className={styles.deadBands} aria-labelledby="dead-bands-heading">
            <h2 id="dead-bands-heading" className={styles.deadHeading}>
              Silent Frequencies (HTTP 404 Test Paths)
            </h2>
            <div className={styles.deadLinks}>
              <Link href="/weather/moon">/weather/moon</Link>
              <Link href="/ghost">/ghost</Link>
              <Link href="/deep/lost/page">/deep/lost/page</Link>
              <Link href="/archve">/archve</Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
