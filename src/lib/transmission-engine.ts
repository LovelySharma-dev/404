import { fnv1aHash, mulberry32 } from './prng';

export interface BroadcastFragment {
  index: number;
  timestamp: string;
  segment: string;
  label: string;
  transcript: string;
  isOperatorFinal?: boolean;
  isHidden?: boolean;
}

export interface ReceiverTheme {
  id: 'bakelite-crimson' | 'slate-vermilion' | 'obsidian-scarlet' | 'graphite-ruby';
  dialGlow: string;
  phosphor: string;
  wearRadiusPx: number;
}

export interface GeneratedTransmission {
  seed: number;
  stationId: string;
  relayName: string;
  pathname: string;
  segments: string[];
  targetFreqMhz: number;
  initialFreqMhz: number;
  theme: ReceiverTheme;
  fragments: BroadcastFragment[];
  lastHeaderLine: string;
}

const THEMES: ReceiverTheme[] = [
  {
    id: 'bakelite-crimson',
    dialGlow: 'rgba(226, 164, 75, 0.22)',
    phosphor: '#e2a44b',
    wearRadiusPx: 34,
  },
  {
    id: 'slate-vermilion',
    dialGlow: 'rgba(217, 56, 46, 0.2)',
    phosphor: '#e8dfd0',
    wearRadiusPx: 42,
  },
  {
    id: 'obsidian-scarlet',
    dialGlow: 'rgba(214, 180, 122, 0.18)',
    phosphor: '#d9382e',
    wearRadiusPx: 28,
  },
  {
    id: 'graphite-ruby',
    dialGlow: 'rgba(196, 185, 168, 0.18)',
    phosphor: '#ede6d6',
    wearRadiusPx: 38,
  },
];

const RELAY_NAMES = [
  'NORTH BREAKWATER RELAY',
  'SUB-BASEMENT CARRIER B',
  'OLD CAUSEWAY BEACON',
  'SALT FLATS REPEATER',
  'EAST HARBOR TOWER 04',
  'WEATHER POST K-404',
];

const SEGMENT_LOGS = [
  'Carrier detected briefly at "{seg}", then dropped 14 dB below the noise floor.',
  'Reel splice labeled "{seg}" repeats three seconds of empty room tone.',
  'Auxiliary mic at "{seg}" picked up footsteps crossing the gravel outside the booth.',
  'Time-signal tone skipped twice on sector "{seg}". Nobody reset the clock.',
  'Tape speed drifted down during "{seg}". The breathing behind the glass stopped.',
  'Transmitter key stayed pressed for 19 seconds on "{seg}" with no voice modulation.',
];

const OPERATOR_FINALS = [
  'Night operator: I turned the booth lamp off. The red REC meter stayed lit on its own.',
  'Night operator: Do not retune to this mark after 03:00. Something answered the test tone.',
  'Night operator: I left the patch cable on Home. If you hear your own breathing, step back.',
  'Night operator: The reel ran out ten minutes ago, yet the capstan is still turning.',
];

export function normalizePathname(pathname: string): string {
  const cleaned = pathname.split('?')[0]?.split('#')[0]?.trim() || '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function splitSegments(pathname: string): string[] {
  return normalizePathname(pathname)
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getParentPaths(pathname: string): string[] {
  const segments = splitSegments(pathname);
  const parents: string[] = [];
  for (let i = segments.length - 1; i >= 1; i -= 1) {
    parents.push(`/${segments.slice(0, i).join('/')}`);
  }
  parents.push('/');
  return parents;
}

export function generateTransmission(rawPathname: string): GeneratedTransmission {
  const pathname = normalizePathname(rawPathname);
  const segments = splitSegments(pathname);
  const seed = fnv1aHash(pathname);
  const rng = mulberry32(seed);

  const theme = THEMES[Math.floor(rng() * THEMES.length)] ?? THEMES[0];
  const relayName = RELAY_NAMES[Math.floor(rng() * RELAY_NAMES.length)] ?? RELAY_NAMES[0];
  const stationId = `K-${(100 + (seed % 899)).toString()}`;

  // Organizer reference route: /weather/moon gets a dedicated lunar broadcast at 96.8 MHz
  const isMoonWeather = pathname.toLowerCase() === '/weather/moon';
  const targetFreqMhz = isMoonWeather ? 96.8 : Number((89.2 + rng() * 17.8).toFixed(1));

  const offsetSign = rng() > 0.5 ? 1 : -1;
  const rawInitial = targetFreqMhz + offsetSign * (2.6 + rng() * 2.2);
  const initialFreqMhz = Number(Math.max(88.2, Math.min(107.8, rawInitial)).toFixed(1));

  let fragments: BroadcastFragment[];
  if (isMoonWeather) {
    fragments = [
      {
        index: 1,
        timestamp: '02:58 UTC',
        segment: 'weather',
        label: 'LUNAR FORECAST · SECTOR 01',
        transcript: 'Clear sky over the sea wall. Tide gauge reads zero despite high water.',
      },
      {
        index: 2,
        timestamp: '03:11 UTC',
        segment: 'moon',
        label: 'LUNAR FORECAST · FINAL ENTRY',
        transcript:
          'Night operator: Do not correct the lunar chart for Thursday. There was no moon above the antenna, only a reflection in the dial glass.',
        isOperatorFinal: true,
      },
    ];
  } else {
    const effective = segments.length > 0 ? segments : ['static'];
    const baseHour = 1 + Math.floor(rng() * 3);
    const baseMin = 10 + Math.floor(rng() * 35);

    fragments = effective.map((seg, idx) => {
      const safeSeg = seg.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 26) || 'void';
      const tpl =
        SEGMENT_LOGS[(idx + Math.floor(rng() * SEGMENT_LOGS.length)) % SEGMENT_LOGS.length];
      const mm = String((baseMin + idx * 7) % 60).padStart(2, '0');
      const hh = String(baseHour + Math.floor((baseMin + idx * 7) / 60)).padStart(2, '0');
      return {
        index: idx + 1,
        timestamp: `${hh}:${mm} UTC`,
        segment: safeSeg,
        label: `TAPE FRAGMENT 0${idx + 1} · /${safeSeg}`,
        transcript: (tpl ?? SEGMENT_LOGS[0]).replace('{seg}', safeSeg),
      };
    });

    const finalMsg =
      OPERATOR_FINALS[Math.floor(rng() * OPERATOR_FINALS.length)] ?? OPERATOR_FINALS[0];
    const lastSeg = effective[effective.length - 1] ?? 'void';
    fragments.push({
      index: fragments.length + 1,
      timestamp: '03:17 UTC',
      segment: lastSeg,
      label: 'FINAL ENTRY · NIGHT OPERATOR',
      transcript: finalMsg,
      isOperatorFinal: true,
    });
  }

  const last = fragments[fragments.length - 1];
  const lastHeaderLine =
    `[${stationId} ${targetFreqMhz.toFixed(1)} MHz] ${last?.transcript ?? 'Carrier silent.'}`
      .replace(/[^\x20-\x7E]/g, '')
      .slice(0, 140);

  return {
    seed,
    stationId,
    relayName,
    pathname,
    segments,
    targetFreqMhz,
    initialFreqMhz,
    theme,
    fragments,
    lastHeaderLine,
  };
}
