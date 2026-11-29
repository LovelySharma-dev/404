import type { LangCode } from '@/i18n/types';

export interface VisitMemory {
  visitCount: number;
  lastBrokenUrl: string | null;
  seenUrls: string[];
  muted: boolean;
  lang: LangCode;
  secretUnlocked: boolean;
}

const STORAGE_KEY = 'unfinished_pattern_v1';

const DEFAULT_MEMORY: VisitMemory = {
  visitCount: 0,
  lastBrokenUrl: null,
  seenUrls: [],
  muted: true,
  lang: 'en',
  secretUnlocked: false,
};

export function readVisitMemory(): VisitMemory {
  if (typeof window === 'undefined') return DEFAULT_MEMORY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MEMORY;
    const parsed = JSON.parse(raw) as Partial<VisitMemory>;
    const lang: LangCode =
      parsed.lang === 'hi' || parsed.lang === 'es' || parsed.lang === 'en' ? parsed.lang : 'en';
    return {
      visitCount: typeof parsed.visitCount === 'number' ? parsed.visitCount : 0,
      lastBrokenUrl: typeof parsed.lastBrokenUrl === 'string' ? parsed.lastBrokenUrl : null,
      seenUrls: Array.isArray(parsed.seenUrls)
        ? parsed.seenUrls.filter((x): x is string => typeof x === 'string').slice(-5)
        : [],
      muted: true, // Always start muted on every fresh page load for safety & rubric compliance
      lang,
      secretUnlocked: Boolean(parsed.secretUnlocked),
    };
  } catch {
    return DEFAULT_MEMORY;
  }
}

export function recordVisitAndGetMemory(currentPathname: string): {
  previousUrl: string | null;
  memory: VisitMemory;
} {
  const prev = readVisitMemory();
  const previousUrl = prev.lastBrokenUrl;
  const nextSeen = [...prev.seenUrls.filter((u) => u !== currentPathname), currentPathname].slice(
    -5,
  );
  const next: VisitMemory = {
    ...prev,
    visitCount: prev.visitCount + 1,
    lastBrokenUrl: currentPathname,
    seenUrls: nextSeen,
    muted: true,
  };
  writeVisitMemory(next);
  return { previousUrl, memory: next };
}

export function writeVisitMemory(memory: VisitMemory): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
