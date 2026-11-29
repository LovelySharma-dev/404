'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import enDict from '@/i18n/en.json';
import hiDict from '@/i18n/hi.json';
import esDict from '@/i18n/es.json';
import type { Dictionary, LangCode } from '@/i18n/types';
import { radioAudio } from '@/lib/audio-engine';
import { applySignalFavicon } from '@/lib/favicon';
import type { FuzzyMatch } from '@/lib/fuzzy-route';
import type { BroadcastFragment, GeneratedTransmission } from '@/lib/transmission-engine';
import { readVisitMemory, recordVisitAndGetMemory, writeVisitMemory } from '@/lib/visit-memory';
import { BoothBackdrop } from './BoothBackdrop';
import { EscapeBar } from './EscapeBar';
import { Hero404Header } from './Hero404Header';
import { PinnedLog } from './PinnedLog';
import { ReceiverDial } from './ReceiverDial';
import { TapeReels } from './TapeReels';
import { TuningKnob } from './TuningKnob';
import { VacuumTube } from './VacuumTube';
import { VuMeterCanvas } from './VuMeterCanvas';
import styles from './ReceiverConsole.module.css';

interface ReceiverConsoleProps {
  transmission: GeneratedTransmission;
  parentPaths: string[];
  fuzzyMatch: FuzzyMatch | null;
}

const DICTS: Record<LangCode, Dictionary> = {
  en: enDict,
  hi: hiDict,
  es: esDict,
};

export function ReceiverConsole({ transmission, parentPaths, fuzzyMatch }: ReceiverConsoleProps) {
  const [lang, setLang] = useState<LangCode>('en');
  const [muted, setMuted] = useState<boolean>(true);
  const [freqMhz, setFreqMhz] = useState<number>(transmission.targetFreqMhz);
  const [visitCount, setVisitCount] = useState<number>(1);
  const [previousUrl, setPreviousUrl] = useState<string | null>(null);
  const [secretUnlocked, setSecretUnlocked] = useState<boolean>(false);

  const prevLockedRef = useRef<boolean>(false);
  const keyBufferRef = useRef<string>('');
  const dict = DICTS[lang];

  const locked = Math.abs(freqMhz - transmission.targetFreqMhz) <= 0.25;
  const lockStrength = Math.max(0, 1 - Math.abs(freqMhz - transmission.targetFreqMhz) / 2.4);

  useEffect(() => {
    let active = true;
    const { previousUrl: prevUrl, memory } = recordVisitAndGetMemory(transmission.pathname);

    queueMicrotask(() => {
      if (!active) return;
      setLang(memory.lang);
      setVisitCount(memory.visitCount);
      setPreviousUrl(prevUrl);
      setSecretUnlocked(memory.secretUnlocked);
      setFreqMhz(transmission.initialFreqMhz);
    });

    document.documentElement.lang = memory.lang;
    applySignalFavicon(false);

    const originalTitle = `404 · ${transmission.stationId} (${transmission.targetFreqMhz.toFixed(1)} MHz)`;
    document.title = originalTitle;

    const onVisibility = () => {
      document.title = document.hidden ? DICTS[memory.lang].hiddenTabTitle : originalTitle;
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      radioAudio.stop();
    };
  }, [
    transmission.pathname,
    transmission.stationId,
    transmission.targetFreqMhz,
    transmission.initialFreqMhz,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.length === 1) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-8);
        if (keyBufferRef.current.endsWith('404') || keyBufferRef.current.endsWith('tune')) {
          setSecretUnlocked(true);
          const cur = readVisitMemory();
          writeVisitMemory({ ...cur, secretUnlocked: true });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    applySignalFavicon(locked);
    if (!muted) {
      radioAudio.updateTuning(freqMhz, lockStrength);
    }
    if (locked && !prevLockedRef.current && !muted) {
      radioAudio.playLockPing();
      const lastFrag = transmission.fragments[transmission.fragments.length - 1];
      if (lastFrag) {
        radioAudio.speak(lastFrag.transcript, lang);
      }
    }
    prevLockedRef.current = locked;
  }, [freqMhz, lockStrength, locked, muted, lang, transmission.fragments]);

  const memoryFragments: BroadcastFragment[] = useMemo(() => {
    const extra: BroadcastFragment[] = [];
    if (visitCount >= 2 && previousUrl) {
      extra.push({
        index: 90,
        timestamp: 'AUX',
        segment: 'memory',
        label: 'MEMORY BUFFER · VISIT 2',
        transcript: dict.visit2Echo.replace('{prev}', previousUrl),
        isHidden: true,
      });
    }
    if (visitCount >= 3) {
      extra.push({
        index: 91,
        timestamp: 'SHIFT',
        segment: 'operator',
        label: 'NIGHT SHIFT · VISIT 3',
        transcript: dict.visit3Operator,
        isHidden: true,
      });
      extra.push({
        index: 92,
        timestamp: 'SUB',
        segment: 'carrier',
        label: 'HIDDEN CARRIER · UNLOCKED',
        transcript: dict.visit3Hidden,
        isHidden: true,
      });
    }
    if (secretUnlocked) {
      extra.push({
        index: 99,
        timestamp: 'CAL',
        segment: 'secret',
        label: 'CALIBRATION SCREW · SECRET',
        transcript: dict.secretEntry,
        isHidden: true,
      });
    }
    return extra;
  }, [visitCount, previousUrl, secretUnlocked, dict]);

  const handleToggleMute = useCallback(() => {
    if (muted) {
      radioAudio.start(lockStrength);
      setMuted(false);
      if (locked) {
        const lastFrag = transmission.fragments[transmission.fragments.length - 1];
        if (lastFrag) radioAudio.speak(lastFrag.transcript, lang);
      }
    } else {
      radioAudio.stop();
      setMuted(true);
    }
  }, [muted, lockStrength, locked, transmission.fragments, lang]);

  const handleLangChange = (nextLang: LangCode) => {
    setLang(nextLang);
    document.documentElement.lang = nextLang;
    const cur = readVisitMemory();
    writeVisitMemory({ ...cur, lang: nextLang });
  };

  const handleUnlockSecret = () => {
    setSecretUnlocked(true);
    const cur = readVisitMemory();
    writeVisitMemory({ ...cur, secretUnlocked: true });
  };

  return (
    <div className={styles.booth}>
      <BoothBackdrop locked={locked} />

      <div className={styles.foreground}>
        <EscapeBar
          stationId={`${transmission.stationId} · ${transmission.targetFreqMhz.toFixed(1)} MHz`}
          bindHomeLabel={dict.bindHome}
          lang={lang}
          muted={muted}
          locked={locked}
          audioMutedLabel={dict.audioMuted}
          audioActiveLabel={dict.audioActive}
          onLangChange={handleLangChange}
          onToggleMute={handleToggleMute}
        />

        <main className={styles.desk}>
          <Hero404Header
            stationId={transmission.stationId}
            targetFreqMhz={transmission.targetFreqMhz}
            pathname={transmission.pathname}
            lockStrength={lockStrength}
            locked={locked}
            plainExplain={dict.plain404}
          />

          <div className={styles.boothStage}>
            {/* Left: Vintage weathered vacuum-tube receiver */}
            <section className={styles.tubeRadio} aria-label="Shortwave vacuum-tube receiver">
              <div className={styles.radioShoulder}>
                <VacuumTube locked={locked} lockStrength={lockStrength} />
                <div className={styles.radioPlate}>
                  <span className={styles.relayTag}>
                    {transmission.relayName} · VISIT {visitCount}
                  </span>
                  <div className={styles.onAirBadge}>
                    <span
                      className={`${styles.onAirLed} ${locked ? styles.onAirLedLit : ''}`}
                      aria-hidden="true"
                    />
                    <span>{locked ? 'ON AIR · LOCKED' : 'STANDBY'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.calScrew}
                  onClick={handleUnlockSecret}
                  aria-label="Calibration screw"
                  title="Calibration screw"
                />
              </div>

              <ReceiverDial
                freqMhz={freqMhz}
                targetFreqMhz={transmission.targetFreqMhz}
                dialGlow={transmission.theme.dialGlow}
                wearRadiusPx={transmission.theme.wearRadiusPx}
                locked={locked}
                onChangeFreq={setFreqMhz}
              />

              <div className={styles.radioLower}>
                <div className={styles.metersPair}>
                  <VuMeterCanvas lockStrength={lockStrength} locked={locked} />
                  <TapeReels spinning={locked} />
                </div>

                <TuningKnob
                  freqMhz={freqMhz}
                  locked={locked}
                  lockBtnLabel={dict.lockBtn}
                  resetBtnLabel={dict.resetBtn}
                  onChangeFreq={setFreqMhz}
                  onLockTarget={() => setFreqMhz(transmission.targetFreqMhz)}
                  onReset={() => setFreqMhz(transmission.initialFreqMhz)}
                />
              </div>
            </section>

            {/* Right: Pinned aged parchment "Last Log" note */}
            <PinnedLog
              freqMhz={freqMhz}
              targetFreqMhz={transmission.targetFreqMhz}
              locked={locked}
              fragments={transmission.fragments}
              memoryFragments={memoryFragments}
              tuneHint={dict.tuneHint.replace('{freq}', transmission.targetFreqMhz.toFixed(1))}
            />
          </div>

          <nav className={styles.recoveryBar} aria-label="Parent frequency routes">
            <span className={styles.recoveryLabel}>{dict.relayHeading}:</span>
            <div className={styles.relayLinks}>
              {parentPaths.map((parentPath) => (
                <a key={parentPath} href={parentPath} className={styles.relayLink}>
                  ↑ {parentPath === '/' ? '/ (Live Desk)' : parentPath}
                </a>
              ))}
            </div>

            {fuzzyMatch && (
              <p className={styles.fuzzyLine}>
                {dict.fuzzyPrefix}{' '}
                <Link href={fuzzyMatch.route.path} className={styles.fuzzyTarget}>
                  {fuzzyMatch.route.path} ({fuzzyMatch.route.freqMhz.toFixed(1)} MHz)
                </Link>
              </p>
            )}
          </nav>
        </main>
      </div>
    </div>
  );
}
