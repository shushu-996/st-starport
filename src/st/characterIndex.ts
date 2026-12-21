import type { Any } from './st';

// The host can replace, reorder or lazily hydrate characters in place. Cache
// positions, never snapshots, and verify a hit before using its index.
type Directory = { length: number; positions: Map<string, number> };
let directories = new WeakMap<Any[], Directory>();

export function invalidateCharacterIndex() {
  directories = new WeakMap();
}

export function rememberCharacterPositions(chars: Any[], positions: Map<string, number>) {
  directories.set(chars, { length: chars.length, positions });
}

export function characterIndex(c: Any, avatar: string, verifyMiss = true): number {
  const list: Any[] = c.characters ?? [];
  if (!avatar) return -1;
  const current = Number(c.characterId ?? -1);
  if (list[current]?.avatar === avatar) return current;
  const cached = directories.get(list);
  if (cached?.length === list.length) {
    const hit = cached.positions.get(avatar);
    if (hit != null && list[hit]?.avatar === avatar) return hit;
    if (hit == null) {
      if (!verifyMiss) return -1;
      const i = list.findIndex(ch => ch?.avatar === avatar);
      if (i >= 0) cached.positions.set(avatar, i);
      return i;
    }
  }
  const positions = new Map<string, number>();
  for (let i = 0; i < list.length; ++i) {
    const id = list[i]?.avatar;
    if (id && !positions.has(id)) positions.set(id, i);
  }
  directories.set(list, { length: list.length, positions });
  return positions.get(avatar) ?? -1;
}

export function characterByAvatar(c: Any, avatar: string, verifyMiss = true): Any | undefined {
  return c.characters?.[characterIndex(c, avatar, verifyMiss)];
}
