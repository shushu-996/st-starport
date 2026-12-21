import type { Any } from '../../st/st';

/** Only rescan on library changes. A known filename always wins over a
 * concurrent import. A legacy host must yield one unambiguous new avatar. */
export async function waitForImportedAvatar(context: () => Any, before: Set<string>, expected: string): Promise<string | null> {
  const find = (chars: Any[]) => {
    if (expected) return chars.some(ch => ch?.avatar === expected) ? expected : null;
    let added: string | null = null;
    for (const ch of chars) {
      if (!ch?.avatar || before.has(ch.avatar)) continue;
      if (added) return null;
      added = ch.avatar;
    }
    return added;
  };
  let previous = context().characters ?? [];
  let length = previous.length;
  let id = find(previous);
  const deadline = Date.now() + 12_000;
  while (!id && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 250));
    const c = context();
    const chars = c.characters;
    if (!chars) continue;
    if (expected && chars[c.characterId]?.avatar === expected) return expected;
    if (chars === previous && chars.length === length) continue;
    previous = chars;
    length = chars.length;
    id = find(chars);
  }
  if (id) return id;
  // Covers hosts that replace an entry in place without changing the length.
  const late = find(context().characters ?? []);
  if (late) return late;
  await context().getCharacters?.();
  return find(context().characters ?? []);
}
