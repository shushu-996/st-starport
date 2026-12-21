import { characterByAvatar } from '../../st/characterIndex';
import { signal } from '@preact/signals';
import { computeSmartFolderSuggestions, normalizeFolderName, type SmartFolderSuggestion } from '../../core/charFolders';
import { charsTick, listCharacters } from '../../shell/characters';
import { ctx, saveSettings, settings, toast, type Any } from '../../st/st';
import { archiveVersion } from './cards';

export const charFoldersTick = signal(0);

export interface CharFolderSummary {
  name: string;
  count: number;
  avatars: Set<string>;
}

function bump(): void {
  charFoldersTick.value++;
  charsTick.value++;
  archiveVersion.value++;
}

function ensureCardRecord(avatar: string, nameOf: (avatar: string) => string | undefined) {
  const s = settings();
  if (!s.cards) s.cards = {};
  if (!s.cards[avatar]) {
    s.cards[avatar] = {
      cardName: nameOf(avatar) || avatar,
      links: [],
      notes: '',
      extensions: [],
      folders: [],
      updatedAt: new Date().toISOString(),
    };
  }
  return s.cards[avatar];
}

export function foldersOfCard(avatar: string, cards = settings().cards): string[] {
  const raw = cards?.[avatar]?.folders;
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeFolderName).filter(Boolean);
}

// Single-card picker never needs the full unclassified population. Read
// assignments from the archive and retain counts for existing cards only.
export function pickerFolders() {
  const c = ctx();
  const s = settings();
  const buckets = new Map<string, Set<string>>();
  for (const name of s.charFolders ?? []) {
    const clean = normalizeFolderName(name);
    if (clean) buckets.set(clean, new Set());
  }
  for (const avatar of Object.keys(s.cards)) {
    const names = foldersOfCard(avatar, s.cards);
    if (!names.length || !characterByAvatar(c, avatar, false)) continue;
    for (const name of names) {
      if (!buckets.has(name)) buckets.set(name, new Set());
      buckets.get(name)!.add(avatar);
    }
  }
  return { folders: Array.from(buckets, ([name, avatars]) => ({ name, count: avatars.size, avatars })), uncategorizedCount: 0 };
}

export function listCharFolders(): {
  folders: CharFolderSummary[];
  uncategorizedCount: number;
  totalChars: number;
} {
  void charFoldersTick.value;
  void archiveVersion.value;
  const s = settings();
  const defs = Array.isArray(s.charFolders) ? s.charFolders.map(normalizeFolderName).filter(Boolean) : [];
  const orderMap = new Map<string, Set<string>>();
  for (const f of defs) {
    if (!orderMap.has(f)) orderMap.set(f, new Set());
  }

  const rawChars: Any[] = ctx().characters ?? [];
  let uncategorizedCount = 0;
  for (const ch of rawChars) {
    const av = String(ch?.avatar ?? '');
    if (!av) continue;
    const fs = foldersOfCard(av, s.cards);
    if (!fs.length) {
      uncategorizedCount++;
      continue;
    }
    for (const f of fs) {
      let set = orderMap.get(f);
      if (!set) {
        set = new Set();
        orderMap.set(f, set);
      }
      set.add(av);
    }
  }

  const folders: CharFolderSummary[] = [...orderMap.entries()].map(([name, avatars]) => ({
    name,
    count: avatars.size,
    avatars,
  }));

  return {
    folders,
    uncategorizedCount,
    totalChars: rawChars.length,
  };
}

export function createCharFolder(rawName: string): string | null {
  const name = normalizeFolderName(rawName);
  if (!name) return null;
  const s = settings();
  const cur = Array.isArray(s.charFolders) ? s.charFolders.map(normalizeFolderName).filter(Boolean) : [];
  const exists = cur.find((x) => x.toLowerCase() === name.toLowerCase());
  if (exists) return exists;
  s.charFolders = [...cur, name];
  saveSettings();
  bump();
  return name;
}

export function renameCharFolder(oldName: string, rawNew: string): boolean {
  const nextName = normalizeFolderName(rawNew);
  if (!nextName || nextName === oldName) return false;
  const s = settings();
  const defs = Array.isArray(s.charFolders) ? [...s.charFolders] : listCharFolders().folders.map((f) => f.name);
  s.charFolders = [...new Set(defs.map((x) => (x === oldName ? nextName : x)).filter(Boolean))];

  const now = new Date().toISOString();
  for (const rec of Object.values(s.cards ?? {})) {
    if (Array.isArray(rec.folders) && rec.folders.includes(oldName)) {
      rec.folders = [...new Set(rec.folders.map((x) => (x === oldName ? nextName : x)))];
      rec.updatedAt = now;
    }
  }
  saveSettings();
  bump();
  toast('success', `已将分类重命名为「${nextName}」`);
  return true;
}

export function deleteCharFolder(folderName: string): void {
  const s = settings();
  if (Array.isArray(s.charFolders)) {
    s.charFolders = s.charFolders.filter((x) => x !== folderName);
  }
  const now = new Date().toISOString();
  for (const rec of Object.values(s.cards ?? {})) {
    if (Array.isArray(rec.folders) && rec.folders.includes(folderName)) {
      rec.folders = rec.folders.filter((x) => x !== folderName);
      rec.updatedAt = now;
    }
  }
  saveSettings();
  bump();
  toast('info', `已移除分类「${folderName}」（角色卡本身完好保留）`);
}

export function moveCharFolderOrder(folderName: string, dir: -1 | 1): void {
  const list = listCharFolders().folders.map((f) => f.name);
  const idx = list.indexOf(folderName);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= list.length) return;
  const copy = [...list];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  setCharFolderOrder(copy);
}

export function setCharFolderOrder(orderedNames: string[]): void {
  settings().charFolders = [...new Set(orderedNames.map(normalizeFolderName).filter(Boolean))];
  saveSettings();
  bump();
}

export function setCardsFolderMembership(avatars: string[], folderName: string, add: boolean): void {
  const cleanFolder = normalizeFolderName(folderName);
  if (!cleanFolder || !avatars.length) return;
  if (add) createCharFolder(cleanFolder);
  const now = new Date().toISOString();
  const c = ctx();
  const records = settings().cards;
  const nameOf = (avatar: string) => characterByAvatar(c, avatar, false)?.name;
  let changed = false;
  for (const av of avatars) {
    if (!av) continue;
    const set = new Set(foldersOfCard(av, records));
    if (set.has(cleanFolder) === add) continue;
    const rec = ensureCardRecord(av, nameOf);
    if (add) set.add(cleanFolder);
    else set.delete(cleanFolder);
    rec.folders = [...set];
    rec.updatedAt = now;
    changed = true;
  }
  if (changed) {
    saveSettings();
    bump();
  }
}

export function toggleSingleCardFolder(avatar: string, folderName: string): void {
  const has = foldersOfCard(avatar).includes(folderName);
  setCardsFolderMembership([avatar], folderName, !has);
}

export function getSmartFolderRecommendations(): SmartFolderSuggestion[] {
  const all = listCharacters().filter((x) => x.kind === 'character');
  const existing = listCharFolders().folders.map((f) => f.name);
  return computeSmartFolderSuggestions(
    all.map((c) => ({
      avatar: c.key.slice(2),
      name: c.name,
      tags: c.tags.map((t) => t.name),
    })),
    existing,
  );
}
