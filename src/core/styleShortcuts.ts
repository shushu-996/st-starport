import type { StyleGroup, StyleOrder } from './styleLibrary';
export type StyleShortcuts = { favorites: string[]; recent: string[]; groups?: StyleGroup[]; order?: StyleOrder };

export function shortList<T extends { id: string }>(visible: T[], { favorites, recent }: StyleShortcuts) {
  const byId = new Map(visible.map(p => [p.id, p]));
  // Backend filters can temporarily hide a saved style. Keep its original rank.
  const ranked = [...new Set([...favorites, ...recent])].flatMap(id => byId.get(id) ?? []);
  return (ranked.length ? ranked : visible).slice(0, 6);
}

export function rememberStyle(recent: string[], id: string) {
  return [id, ...recent.filter(x => x !== id)].slice(0, 100);
}
