/**
 * 工具箱数据的第二份存档：data/<用户>/user/files/starmap-tools.json。
 *
 * 为什么要有：工具箱的数据本来存在酒馆的 settings.json 里，但酒馆每次保存都是整份覆盖——
 * 开着的另一个（旧）页面一保存，就会用它内存里的旧数据把你刚填的东西盖掉。
 * 这份文件每次写之前先读回来，按每条记录的修改时间合并（谁新留谁，删除也记着），
 * 所以哪个页面后保存都不会丢东西。打开酒馆时也会先用它把 settings.json 里旧了的部分补回来。
 */
import { mergeStores, sameStore, STORE_SECTIONS, type StoreSection, type StoreSnapshot } from '../core/store';
import { toBase64Utf8 } from '../tools/diag';
import { ctx, onSaveSettings, settings } from './st';

const FILE = 'starmap-tools.json';
const FORMAT = 'starmap-tools-store';
/** 一个请求最多等这么久：网慢时不能让同步一直挂着（挂着的话之后的保存都不会再同步）。 */
const FETCH_MS = 10000;
const deadline = (): AbortSignal | undefined => (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(FETCH_MS) : undefined);

function localSnapshot(): StoreSnapshot {
  const s = settings() as unknown as Record<string, unknown>;
  const data: StoreSnapshot['data'] = {};
  for (const sec of STORE_SECTIONS) data[sec] = (s[sec] ?? {}) as Record<string, Record<string, unknown>>;
  const rawIllust = s.illust && typeof s.illust === 'object' && Object.keys(s.illust as object).length > 0
    ? { ...(s.illust as Record<string, unknown>) }
    : undefined;
  if (rawIllust?.naiApiRef) delete rawIllust.naiApiKey;
  let rawTts: Record<string, unknown> | undefined;
  if (s.tts && typeof s.tts === 'object' && Object.keys(s.tts as object).length > 0) {
    rawTts = { ...(s.tts as Record<string, unknown>) };
    delete rawTts.apiKey;
  }
  const rawThemeStudioSync = s.themeStudioSync && typeof s.themeStudioSync === 'object' && Object.keys(s.themeStudioSync as object).length > 0
    ? { ...(s.themeStudioSync as Record<string, unknown>) }
    : undefined;
  const rawPersonaWeaver = s.personaWeaver && typeof s.personaWeaver === 'object' && Object.keys(s.personaWeaver as object).length > 0
    ? { ...(s.personaWeaver as Record<string, unknown>) }
    : undefined;
  const rawStarMem = s.starMem && typeof s.starMem === 'object' && Object.keys(s.starMem as object).length > 0
    ? { ...(s.starMem as Record<string, unknown>) }
    : undefined;
  const rawOrbit = s.orbit && typeof s.orbit === 'object' && Object.keys(s.orbit as object).length > 0
    ? { ...(s.orbit as Record<string, unknown>) }
    : undefined;
  return {
    data,
    deleted: (s.deleted ?? {}) as StoreSnapshot['deleted'],
    ...(rawIllust ? { illust: rawIllust } : {}),
    ...(rawTts ? { tts: rawTts } : {}),
    ...(rawThemeStudioSync ? { themeStudioSync: rawThemeStudioSync } : {}),
    ...(rawPersonaWeaver ? { personaWeaver: rawPersonaWeaver } : {}),
    ...(rawStarMem ? { starMem: rawStarMem } : {}),
    ...(rawOrbit ? { orbit: rawOrbit } : {}),
  };
}

function applySnapshot(snap: StoreSnapshot): void {
  const s = settings() as unknown as Record<string, unknown>;
  for (const sec of STORE_SECTIONS) s[sec] = snap.data[sec] ?? {};
  if (snap.illust && typeof snap.illust === 'object' && Object.keys(snap.illust).length > 0) {
    const curIllust = s.illust as Record<string, unknown> | undefined;
    const curStamp = typeof curIllust?.updatedAt === 'string' ? curIllust.updatedAt : '';
    const snapStamp = typeof snap.illust.updatedAt === 'string' ? snap.illust.updatedAt : '';
    if (!curIllust || Object.keys(curIllust).length === 0 || snapStamp >= curStamp) {
      s.illust = { ...snap.illust };
    }
  }
  if (snap.tts && typeof snap.tts === 'object' && Object.keys(snap.tts).length > 0) {
    const curTts = s.tts as Record<string, unknown> | undefined;
    const curStamp = typeof curTts?.updatedAt === 'string' ? curTts.updatedAt : '';
    const snapStamp = typeof snap.tts.updatedAt === 'string' ? snap.tts.updatedAt : '';
    if (!curTts || Object.keys(curTts).length === 0 || snapStamp >= curStamp) {
      const preservedKey = typeof curTts?.apiKey === 'string' ? curTts.apiKey : '';
      s.tts = {
        ...snap.tts,
        ...(preservedKey ? { apiKey: preservedKey } : {}),
      };
    }
  }
  if (snap.themeStudioSync && typeof snap.themeStudioSync === 'object' && Object.keys(snap.themeStudioSync).length > 0) {
    const curSync = s.themeStudioSync as Record<string, unknown> | undefined;
    const curStamp = typeof curSync?.updatedAt === 'string' ? curSync.updatedAt : '';
    const snapStamp = typeof snap.themeStudioSync.updatedAt === 'string' ? snap.themeStudioSync.updatedAt : '';
    if (!curSync || Object.keys(curSync).length === 0 || snapStamp >= curStamp) {
      s.themeStudioSync = { ...snap.themeStudioSync };
    }
  }
  if (snap.personaWeaver && typeof snap.personaWeaver === 'object' && Object.keys(snap.personaWeaver).length > 0) {
    const curPw = s.personaWeaver as Record<string, unknown> | undefined;
    const curStamp = typeof curPw?.updatedAt === 'string' ? curPw.updatedAt : '';
    const snapStamp = typeof snap.personaWeaver.updatedAt === 'string' ? snap.personaWeaver.updatedAt : '';
    if (!curPw || Object.keys(curPw).length === 0 || snapStamp >= curStamp) {
      s.personaWeaver = { ...snap.personaWeaver };
    }
  }
  if (snap.starMem && typeof snap.starMem === 'object' && Object.keys(snap.starMem).length > 0) {
    const curSm = s.starMem as Record<string, unknown> | undefined;
    const curStamp = typeof curSm?.updatedAt === 'string' ? curSm.updatedAt : '';
    const snapStamp = typeof snap.starMem.updatedAt === 'string' ? snap.starMem.updatedAt : '';
    if (!curSm || Object.keys(curSm).length === 0 || snapStamp >= curStamp) {
      s.starMem = { ...snap.starMem };
    }
  }
  if (snap.orbit && typeof snap.orbit === 'object' && Object.keys(snap.orbit).length > 0) {
    const curOb = s.orbit as Record<string, unknown> | undefined;
    const curStamp = typeof curOb?.updatedAt === 'string' ? curOb.updatedAt : '';
    const snapStamp = typeof snap.orbit.updatedAt === 'string' ? snap.orbit.updatedAt : '';
    if (!curOb || Object.keys(curOb).length === 0 || snapStamp >= curStamp) {
      s.orbit = { ...snap.orbit };
    }
  }
  settings().deleted = snap.deleted as Record<string, Record<string, string>>;
}

async function readFile(): Promise<StoreSnapshot | null> {
  try {
    const res = await fetch(`/user/files/${FILE}?t=${Date.now()}`, { cache: 'no-store', signal: deadline() });
    if (!res.ok) return null;
    const j = await res.json();
    if (j?.format !== FORMAT) return null;
    const illust = j.illust && typeof j.illust === 'object' && Object.keys(j.illust).length > 0 ? j.illust : undefined;
    const tts = j.tts && typeof j.tts === 'object' && Object.keys(j.tts).length > 0 ? j.tts : undefined;
    const themeStudioSync = j.themeStudioSync && typeof j.themeStudioSync === 'object' && Object.keys(j.themeStudioSync).length > 0
      ? j.themeStudioSync
      : undefined;
    const personaWeaver = j.personaWeaver && typeof j.personaWeaver === 'object' && Object.keys(j.personaWeaver).length > 0
      ? j.personaWeaver
      : undefined;
    const starMem = j.starMem && typeof j.starMem === 'object' && Object.keys(j.starMem).length > 0
      ? j.starMem
      : undefined;
    const orbit = j.orbit && typeof j.orbit === 'object' && Object.keys(j.orbit).length > 0
      ? j.orbit
      : undefined;
    return {
      data: j.data ?? {},
      deleted: j.deleted ?? {},
      ...(illust ? { illust } : {}),
      ...(tts ? { tts } : {}),
      ...(themeStudioSync ? { themeStudioSync } : {}),
      ...(personaWeaver ? { personaWeaver } : {}),
      ...(starMem ? { starMem } : {}),
      ...(orbit ? { orbit } : {}),
    };
  } catch {
    return null;
  }
}

async function writeFile(snap: StoreSnapshot): Promise<void> {
  const body = JSON.stringify({ name: FILE, data: toBase64Utf8(JSON.stringify({ format: FORMAT, version: 1, savedAt: new Date().toISOString(), ...snap })) });
  const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body, signal: deadline() });
  if (!res.ok) throw new Error(`${res.status}`);
}

let running: Promise<void> | null = null;
let again = false;
/** What the file held after the last sync; a save that did not touch any of it needs no request. */
let lastSynced = '';

/**
 * Read the file, merge it with what this page has, keep the result here and write it back.
 * `authoritative`: this page's data replaces the file (after 导入并覆盖).
 */
export async function syncStore(authoritative = false): Promise<boolean> {
  if (running) { again = true; await running; return false; }
  let changed = false;
  running = (async () => {
    try {
      const remote = authoritative ? null : await readFile();
      const local = localSnapshot();
      const merged = remote ? mergeStores(local, remote) : local;
      if (!sameStore(merged, local)) {
        applySnapshot(merged);
        changed = true;
        // Bring settings.json up to date too (without re-triggering this sync).
        ctx().saveSettingsDebounced();
      }
      const syncedSnapshot = JSON.stringify(localSnapshot());
      if (!remote || !sameStore(merged, remote) || JSON.stringify(merged.deleted) !== JSON.stringify(remote.deleted)) await writeFile(merged);
      // 和 scheduleSync 比的是本页的快照，所以这里也记本页的（merged 里的 deleted 总是七类都在，和本页的永远不相等）
      lastSynced = syncedSnapshot;
    } catch (e) {
      console.warn('[StarMap] could not sync starmap-tools.json', e);
    }
  })();
  await running;
  running = null;
  if (again) { again = false; await syncStore(); }
  return changed;
}

let timer: ReturnType<typeof setTimeout> | undefined;
function scheduleSync(): void {
  clearTimeout(timer);
  // 酒馆设置经常保存，但大多数时候我们存的东西没变：没变就不发请求；变了攒 1.2 秒同步，避免切完就关页来不及备份
  timer = setTimeout(() => {
    const check = () => {
      if (timer !== scheduled) return;
      if (JSON.stringify(localSnapshot()) !== lastSynced) void syncStore();
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(check, { timeout: 300 });
    else check();
  }, 1200);
  const scheduled = timer;
}

/** Remember that a record was deleted (call right where it is deleted). */
export function markDeleted(section: StoreSection, key: string): void {
  const d = settings().deleted;
  (d[section] ??= {})[key] = new Date().toISOString();
}

/** On startup: pull in anything newer from the file, then keep it in sync after every save. */
export async function installStore(): Promise<boolean> {
  const changed = await syncStore();
  onSaveSettings(scheduleSync);
  return changed;
}
