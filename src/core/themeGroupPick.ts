// The caller passes the *filtered* members. Never infer scope from expanded DOM rows.
export function themeGroupState(members: readonly string[], selected: ReadonlySet<string>): boolean | 'mixed' {
  let count = 0;
  for (const name of members) if (selected.has(name)) count++;
  return count === 0 ? false : count === members.length ? true : 'mixed';
}

export function toggleThemeGroup(current: string[], members: readonly string[]): string[] {
  if (!members.length) return current;
  const next = new Set(current);
  const clear = themeGroupState(members, next) === true;
  for (const name of members) {
    if (clear) next.delete(name);
    else next.add(name);
  }
  return [...next];
}

// Resolve once before starting a batch. A stale selection must never expand to all themes.
export function selectedThemes<T extends {name:string}>(byName: ReadonlyMap<string,T>, names: readonly string[]): T[] | undefined {
  if (!names.length) return;
  const result:T[] = [];
  for (const name of new Set(names)) {
    const theme = byName.get(name);
    if (!theme) return;
    result.push(theme);
  }
  return result;
}
