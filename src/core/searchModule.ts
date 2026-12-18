import type { GlobalSearchKind, ShortcutActionId } from './globalSearch';
import type { Kind as DrawerKind } from './drawerSearch';
import type { GlobalTab } from '../ui/views';

// The two search engines use different resource names. Both resolve to the
// same module identifiers as the navigation rail, launcher and shortcuts.
type SearchKind = GlobalSearchKind | DrawerKind;
const owner = {
  card:'cards', chat:'card', preset:'presets', prompt:'presets', world:'worlds', entry:'worlds',
  regex:'regex', plugins:'plugins', plugin:'plugins', scripts:'scripts', theme:'looks', persona:'personas',
} satisfies Record<Exclude<SearchKind, 'feature'|'module'|'shortcut'>, GlobalTab | 'card'>;

export function searchModule(kind: SearchKind, tab?: GlobalTab, shortcut?: ShortcutActionId) {
  if (kind === 'module' || kind === 'feature' || kind === 'shortcut') {
    return tab ?? shortcut?.split(':',1)[0] ?? 'find';
  }
  return owner[kind];
}
