import { shellActive } from '../../ui/views';
import { computed, effect, signal } from '@preact/signals';
import { currentStTheme, lookOn } from '../../look/look';
import { toast, type Any } from '../../st/st';
import { currentGroups, setNodeEnabled, thInstalled, thTick } from '../scripts/th';

const BIND_KEY = 'stm-theme-script-binds-v1';
export const themeBindTick = signal(0);

export interface GlobalScriptOption {
  id: string;
  name: string;
  folderName: string;
  enabled: boolean;
}

function readRawMap(): Record<string, string[]> {
  try {
    const raw = JSON.parse(localStorage.getItem(BIND_KEY) || '{}') as Record<string, unknown>;
    const out: Record<string, string[]> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (Array.isArray(v)) {
        const clean = [...new Set(v.map((x) => String(x || '').trim()).filter(Boolean))];
        if (clean.length) out[k] = clean;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeRawMap(map: Record<string, string[]>): void {
  const clean: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(map)) {
    const uniq = [...new Set(v.filter(Boolean))];
    if (uniq.length) clean[k] = uniq;
  }
  try { localStorage.setItem(BIND_KEY, JSON.stringify(clean)); } catch { /* ignore */ }
  themeBindTick.value++;
}

export function listGlobalScriptOptions(): GlobalScriptOption[] {
  if (!thInstalled()) return [];
  const g = currentGroups().find((x) => x.kind === 'global');
  if (!g) return [];
  const out: GlobalScriptOption[] = [];
  for (const n of g.nodes) {
    if (n.type === 'script') {
      out.push({ id: n.id, name: n.name, folderName: '', enabled: n.enabled });
    } else {
      for (const s of n.scripts) {
        out.push({ id: s.id, name: s.name, folderName: n.name, enabled: n.enabled && s.enabled });
      }
    }
  }
  return out;
}

/** 自动清理已从全局脚本库删除的失效 ID，防止绑定计数残留。 */
export function getPrunedThemeBindMap(): Record<string, string[]> {
  const map = readRawMap();
  if (!thInstalled()) return map;
  const catalog = listGlobalScriptOptions();
  if (!catalog.length) return map;
  const validIds = new Set(catalog.map((s) => s.id));
  let changed = false;
  const next: Record<string, string[]> = {};
  for (const [theme, ids] of Object.entries(map)) {
    const kept = ids.filter((id) => validIds.has(id));
    if (kept.length !== ids.length) changed = true;
    if (kept.length) next[theme] = kept;
  }
  if (changed) writeRawMap(next);
  return next;
}

export function getBoundScriptsForTheme(themeName: string): string[] {
  const map = getPrunedThemeBindMap();
  return map[themeName] ?? [];
}

export function toggleThemeScriptBinding(themeName: string, scriptId: string): void {
  const map = getPrunedThemeBindMap();
  const cur = new Set(map[themeName] ?? []);
  if (cur.has(scriptId)) cur.delete(scriptId);
  else cur.add(scriptId);
  map[themeName] = [...cur];
  writeRawMap(map);

  const activeTheme = shellActive.peek() && lookOn.peek() ? '' : currentStTheme();
  if (activeTheme === themeName) {
    void syncBoundScriptsForTheme(activeTheme, true);
  }
}

export async function syncBoundScriptsForTheme(activeThemeName: string, silent = false): Promise<void> {
  if (!thInstalled()) return;
  const map = getPrunedThemeBindMap();
  const controlled = new Set<string>();
  for (const ids of Object.values(map)) {
    for (const id of ids) controlled.add(id);
  }
  if (!controlled.size) return;

  const shouldEnable = new Set(activeThemeName ? (map[activeThemeName] ?? []) : []);
  const catalog = listGlobalScriptOptions();
  let toggled = 0;

  // 优选单次树批量更新减少抖动，不可用时逐个调用 setScriptEnabled
  const th: Any = (window as Any).TavernHelper;
  if (typeof th?.updateScriptTreesWith === 'function') {
    try {
      await th.updateScriptTreesWith((trees: Any[]) => {
        if (!Array.isArray(trees)) return trees;
        for (const node of trees) {
          if (node?.type === 'script' && controlled.has(String(node.id))) {
            const target = shouldEnable.has(String(node.id));
            if (Boolean(node.enabled) !== target) {
              node.enabled = target;
              toggled++;
            }
          } else if (node?.type === 'folder' && Array.isArray(node.scripts)) {
            let folderNeedsOn = false;
            for (const sc of node.scripts) {
              if (sc?.type === 'script' && controlled.has(String(sc.id))) {
                const target = shouldEnable.has(String(sc.id));
                if (target) folderNeedsOn = true;
                if (Boolean(sc.enabled) !== target) {
                  sc.enabled = target;
                  toggled++;
                }
              }
            }
            if (folderNeedsOn && node.enabled === false) {
              node.enabled = true;
            }
          }
        }
        return trees;
      }, { type: 'global' });
      if (toggled > 0) {
        thTick.value++;
        if (!silent) toast('info', `已同步美化「${activeThemeName}」绑定的 ${shouldEnable.size} 个配套脚本`);
      }
      return;
    } catch { /* fallback below */ }
  }

  const globalGrp = currentGroups().find((x) => x.kind === 'global');
  if (globalGrp) {
    for (const s of catalog) {
      if (!controlled.has(s.id)) continue;
      const want = shouldEnable.has(s.id);
      if (s.enabled !== want) {
        await setNodeEnabled(globalGrp, s.id, want);
        toggled++;
      }
    }
  }
  if (toggled > 0 && !silent) {
    toast('info', `已同步美化「${activeThemeName}」配套脚本`);
  }
}

let watchInstalled = false;
export function installThemeScriptBindWatch(): void {
  if (watchInstalled) return;
  watchInstalled = true;

  let previous: string | undefined;
  const theme = computed(() => shellActive.value && lookOn.value ? '' : currentStTheme());
  let previousShell = shellActive.peek();
  effect(() => {
    const name = theme.value;
    const shell = shellActive.value;
    // Changing layout alone must never toggle anyone's scripts.
    if (shell !== previousShell || previous === undefined) {
      previousShell = shell;
      previous = name;
      return;
    }
    if (name === previous) return;
    previous = name;
    const timer = window.setTimeout(() => {
      if (name === theme.peek() && Object.keys(readRawMap()).length) {
        void syncBoundScriptsForTheme(name, true);
      }
    }, 220);
    return () => clearTimeout(timer);
  });
}
