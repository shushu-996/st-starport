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
