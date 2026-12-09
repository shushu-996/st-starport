/** Stable display order without turning automatic groups into permanent groups. */
export function rankWardrobeGroups(names: string[], preferred: string[] = []): string[] {
  const remaining = new Set(names);
  return [...preferred.filter(name => remaining.delete(name)), ...remaining];
}

/** Move a root block or rearrange siblings in place. This never changes a group's path. */
export function dropWardrobeGroup(names: string[], source: string, target: string, after: boolean, parent = ''): string[] {
  if (source === target) return names;
  const root = (name: string) => name.split('/')[0];
  if (parent) {
    const siblings = names.filter(name => name !== parent && root(name) === parent);
    if (!siblings.includes(source) || !siblings.includes(target)) return names;
    const ordered = siblings.filter(name => name !== source);
    ordered.splice(ordered.indexOf(target) + Number(after), 0, source);
    let offset = 0;
    return names.map(name => name !== parent && root(name) === parent ? ordered[offset++] : name);
  }
  const blocks = new Map<string, string[]>();
  for (const name of names) {
    const key = root(name);
    if (!blocks.has(key)) blocks.set(key, []);
    blocks.get(key)!.push(name);
  }
  if (!blocks.has(source) || !blocks.has(target)) return names;
  const ordered = [...blocks.keys()].filter(key => key !== source);
  ordered.splice(ordered.indexOf(target) + Number(after), 0, source);
  return ordered.flatMap(key => blocks.get(key)!);
}
