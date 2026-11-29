import { headers } from 'next/headers';
import { ReceiverConsole } from '@/components/ReceiverConsole';
import { suggestClosestRoute } from '@/lib/fuzzy-route';
import { generateTransmission, getParentPaths } from '@/lib/transmission-engine';

export default async function NotFound() {
  const headerStore = await headers();
  const pathname = headerStore.get('x-pathname') ?? '/missing';
  const transmission = generateTransmission(pathname);
  const parentPaths = getParentPaths(transmission.pathname);
  const fuzzyMatch = suggestClosestRoute(transmission.pathname);

  return (
    <ReceiverConsole
      transmission={transmission}
      parentPaths={parentPaths}
      fuzzyMatch={fuzzyMatch}
    />
  );
}
