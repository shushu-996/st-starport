import { filterKnowingForPresent, resolveCanonicalCharacterName, type StarMemArchive } from './starmem';
import type { Orbit } from './orbitTypes';

export function playerMemories(archive: StarMemArchive, player: string, staleFrom: number | null) {
  if (!resolveCanonicalCharacterName(archive, player)) return [];
  const known = filterKnowingForPresent(archive.knowing, [player], '', archive.knowing.length, { archive });
  return known
    .filter(k => k.certainty === '确知' && k.floor >= 0 && k.floor <= archive.lastRecordedFloor &&
      (staleFrom === null || k.floor < staleFrom) && k.fact.trim())
    .map(k => ({ floor: k.floor, text: k.fact }))
    .sort((a, b) => b.floor - a.floor);
}

// A confirmation points to a passage the player can re-read. It never authorizes the underlying NPC record.
export function surfacedFloors(state: Orbit, stampAt: (floor: number) => number) {
  const floors = new Set<number>();
  for (const fact of state.facts ?? []) {
    const floor = fact.confirmedFloor;
    if (fact.lifecycle !== 'confirmed' || fact.isSecret !== false || fact.origin === 'starmem' ||
        floor === undefined || floor < fact.floor || !fact.confirmedStamp || !fact.stamp) continue;
    if (stampAt(floor) === fact.confirmedStamp && stampAt(fact.floor) === fact.stamp) floors.add(floor);
  }
  return [...floors].sort((a, b) => b - a);
}
