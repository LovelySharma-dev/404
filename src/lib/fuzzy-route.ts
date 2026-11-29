import { distance } from 'fastest-levenshtein';
import { normalizePathname } from './transmission-engine';

export interface KnownRoute {
  path: string;
  freqMhz: number;
  label: string;
}

export const VALID_ROUTES: KnownRoute[] = [
  { path: '/', freqMhz: 88.0, label: 'Main Broadcast Desk' },
  { path: '/schedule', freqMhz: 91.4, label: 'Broadcast Schedule' },
  { path: '/weather', freqMhz: 96.2, label: 'Station Weather Log' },
  { path: '/archive', freqMhz: 101.8, label: 'Recovered Reel Archive' },
  { path: '/about', freqMhz: 105.0, label: 'Receiver Manual' },
];

export interface FuzzyMatch {
  route: KnownRoute;
  editDistance: number;
}

export function suggestClosestRoute(rawPathname: string): FuzzyMatch | null {
  const pathname = normalizePathname(rawPathname).toLowerCase();
  if (pathname === '/') return null;

  const leaf = pathname.split('/').filter(Boolean).pop() ?? '';
  let best: FuzzyMatch | null = null;

  for (const route of VALID_ROUTES) {
    if (route.path === '/') continue;
    const targetSlug = route.path.slice(1);
    const fullDist = distance(pathname, route.path);
    const slugDist = leaf ? distance(leaf, targetSlug) : fullDist;
    const editDistance = Math.min(fullDist, slugDist);

    if (editDistance <= 3 && (!best || editDistance < best.editDistance)) {
      best = { route, editDistance };
    }
  }

  return best;
}
