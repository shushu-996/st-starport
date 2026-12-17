/**
 * 全局工具箱里的删除（单个和批量）：预设、世界书、美化、全局正则。
 *
 * 新版 Luker 可按名称直接删除美化。其他资源和旧版宿主沿用备份流程：
 * 1. 把要删的东西整份备份成一个文件，放在 data/<用户>/user/files（备份失败就不删）；
 * 2. 再用酒馆自己的功能删除（和在酒馆面板里删一样，列表、下拉框都会跟着更新）。
 * 删除完成后，可点通知撤销。
 *
 * 正在用的预设和美化不能删（界面上也不让选）。
 */
import { ctx, loaded, reloadChatSafe, saveSettings, toast, type Any } from '../st/st';
import { setStGlobalWorldBook } from '../st/worldInfoGlobal';
import { loadThemeDocument } from '../look/themeCatalog';
import { loadThemes, stThemes, type StTheme } from '../look/look';
import { archiveVersion } from './cards/cards';
import { refreshEnv } from './env/env';
import { sourceFor, updateSource } from './sources';
import { currentAccount, snapshot, ThemeBatchError, runThemeBatch, showThemeBatchResult, supportsLiveThemeDelete, supportsNamedThemeQueue } from './lukerThemeBatch';
import { prepareThemeBackupIndex } from './themeBackup';
import { isTrtHost, runTrtThemeBatch } from './trtThemeBatch';
import { deleteNativeTheme, withThemeDeleteLock, importNativeThemeBackup, isBuiltinOnlyTheme } from './nativeThemeTrash';
import { showThemeUndo } from '../ui/themeUndoNotice';

export type TrashKind = 'preset' | 'world' | 'theme' | 'regex';

export const TRASH_LABEL: Record<TrashKind, string> = { preset: '预设', world: '世界书', theme: '美化', regex: '正则' };

interface Removed {
  kind: TrashKind;
  /** 预设 / 世界书 / 美化的名字，正则的 id */
  id: string;
  name: string;
  data: Any;
  /** 世界书：删之前是不是全局开着；正则：原来在列表里的位置 */
  wasGlobal?: boolean;
  index?: number;
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function backup(kind: TrashKind, items: Removed[], verify: boolean | 'trt' = false, at = new Date().toISOString()): Promise<string> {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+$/, '').replace('T', '-');
  const suffix = verify ? '-' + crypto.getRandomValues(new Uint32Array(2)).join('-') : '';
  const file = `stn-deleted-${kind}-${stamp}${suffix}.json`;
  const body = JSON.stringify({ stnDeleted: kind, at, items: items.map(({ name, data, wasGlobal, index }) => ({ name, data, wasGlobal, index })) }, null, 2);
  const res = await fetch('/api/files/upload', {
    method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: file, data: toBase64(body) }),
    ...(verify === 'trt' ? { credentials: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(30000) } as const : {}),
  });
  if (verify && !res.ok) throw new ThemeBatchError(`备份上传失败（HTTP ${res.status}），请检查酒馆文件上传权限和空间`);
  if (!res.ok) throw new Error(`错误 ${res.status}`);
  if (verify) {
    const path = (await res.json())?.path;
    if (res.redirected || typeof path !== 'string' || !path.endsWith('/' + file) || (verify === 'trt' && path !== '/user/files/' + file)) throw new ThemeBatchError('无法确认备份路径，请检查酒馆文件上传设置');
  }
  return file;
}

const presetManager = (): Any => ctx().getPresetManager?.();
const globalWorlds = (): string[] => (loaded.worldInfo?.selected_world_info ?? []) as string[];
const REGEX_GLOBAL = 0;

/** 先读出要删的东西（备份和撤销都用它）。读不到的跳过。 */
async function collect(kind: TrashKind, ids: string[], account?: string): Promise<Removed[]> {
  const out: Removed[] = [];
  if (kind === 'preset') {
    for (const name of ids) {
      const data = presetManager()?.getCompletionPresetByName?.(name);
      if (data) out.push({ kind, id: name, name, data: structuredClone(data) });
    }
  } else if (kind === 'world') {
    for (const name of ids) {
      const data = await loaded.worldInfo?.loadWorldInfo?.(name);
      if (data) out.push({ kind, id: name, name, data: structuredClone(data), wasGlobal: globalWorlds().includes(name) });
    }
  } else if (kind === 'theme') {
    for (const name of ids) {
      if (isBuiltinOnlyTheme(name) || ctx().powerUserSettings?.theme === name) continue;
      const t = stThemes.value.find((x: StTheme) => x.name === name && x.source !== 'builtin');
      if (!t) continue;
      let data = t;
      if (account) {
        const full = await snapshot(name, account);
        if (!full) continue;
        out.push({kind, id:name, name, data:full.data});
        continue;
      }
      if (t._summary === true && !t.source) {
        const full = await loadThemeDocument(t);
        if (!full) continue;
        data = full;
      } else if (t._summary === true || t.source === 'user') {
        const res = await fetch(`/api/themes/get?name=${encodeURIComponent(name)}&source=user`, { cache: 'no-store' }).catch(() => null);
        if (!res?.ok) continue;
        try { data = await res.json(); } catch { continue; }
        if (data?.name !== name || data._summary === true) continue;
      }
      // A name-only fallback row is neither a theme nor a reversible backup.
      if (Object.keys(data).every((key) => key === 'name')) continue;
      out.push({ kind, id: name, name, data: structuredClone(data) });
    }
  } else {
    const list: Any[] = loaded.regexEngine?.getScriptsByType?.(REGEX_GLOBAL) ?? [];
    list.forEach((s, index) => { if (ids.includes(s.id)) out.push({ kind, id: s.id, name: s.scriptName || '(未命名正则)', data: structuredClone(s), index }); });
  }
  return out;
}

async function remove(items: Removed[], outcome: { cancelled: boolean }): Promise<Removed[]> {
  const done: Removed[] = [];
  const kind = items[0]?.kind;
  if (kind === 'regex') {
    const re = loaded.regexEngine;
    const ids = new Set(items.map((i) => i.id));
    const list: Any[] = re?.getScriptsByType?.(REGEX_GLOBAL) ?? [];
    await re?.saveScriptsByType?.(list.filter((s) => !ids.has(s.id)), REGEX_GLOBAL);
    saveSettings();
    return items;
  }
  for (const it of items) {
    try {
      if (kind === 'preset') {
        if (await presetManager()?.deletePreset?.(it.id)) done.push(it);
      } else if (kind === 'world') {
        if (await loaded.worldInfo?.deleteWorldInfo?.(it.id)) done.push(it);
      } else if (kind === 'theme') {
        const result = await deleteNativeTheme(it.id);
        if (result === 'cancelled') { outcome.cancelled = true; break; }
        if (result === 'failed') break;
        done.push(it);
      }
    } catch (e) {
      console.error('[StarMap] delete failed', it.name, e);
    }
  }
  return done;
}

async function restore(items: Removed[]): Promise<string[]> {
  const kind = items[0]?.kind;
  if (kind === 'regex') {
    const re = loaded.regexEngine;
    const list: Any[] = [...(re?.getScriptsByType?.(REGEX_GLOBAL) ?? [])];
    for (const it of [...items].sort((a, b) => (a.index ?? 0) - (b.index ?? 0))) list.splice(Math.min(it.index ?? list.length, list.length), 0, it.data);
    await re?.saveScriptsByType?.(list, REGEX_GLOBAL);
    saveSettings();
    return items.map((item) => item.id);
  }
  const restored: string[] = [];
  for (const it of items) {
    if (kind === 'preset') await presetManager()?.savePreset?.(it.name, it.data);
    else if (kind === 'world') {
      await loaded.worldInfo?.saveWorldInfo?.(it.name, it.data, true);
      await loaded.worldInfo?.updateWorldInfoList?.();
      if (it.wasGlobal) await setStGlobalWorldBook(it.name, true);
    } else if (kind === 'theme') {
      if (!await importNativeThemeBackup(it.name, it.data)) continue;
    }
    restored.push(it.id);
  }
  if (kind === 'theme') await loadThemes(true);
  return restored;
}

function after(kind: TrashKind): void {
  archiveVersion.value++;
  refreshEnv();
  // 只有正则会改消息的显示；预设、世界书、美化不用重新载入聊天
  if (kind === 'regex') void reloadChatSafe();
}

function offerThemeUndo(done: Removed[], what: string, failed: number) {
  const previousSources = new Map(done.map((item) => [item.id, sourceFor('theme', item.id)]));
  for (const [id, v] of previousSources) {
    if (v.importedAt) updateSource('theme', id, { importedAt: undefined });
  }
  showThemeUndo(what, failed, async () => {
    try {
      const restored = await restore(done);
      for (const id of restored) {
        const v = previousSources.get(id);
        if (v) updateSource('theme', id, { importedAt: v.importedAt, author: v.author, links: v.links, series: v.series, version: v.versionIsAuto ? '' : v.version, notes: v.notes });
      }
      after('theme');
      if (restored.length === done.length) toast('success', `已恢复${what}。`, '撤销删除');
      else toast('warning', `恢复了 ${restored.length} 项；其余未恢复，不会覆盖已有同名主题。备份仍在文件里。`, '撤销删除');
    } catch (error) {
      toast('error', `没能撤销删除，备份仍在文件里。（${(error as Error).message}）`, '撤销删除');
    }
  });
}

/** New Luker owns live removal. Other hosts still use their native single-delete confirmation. */
export async function trash(kind: TrashKind, ids: string[], onRemoved?: (ids: string[]) => void): Promise<number> {
  if (kind === 'theme' && !isTrtHost() && supportsLiveThemeDelete()) {
    return deleteNamedThemes(ids, onRemoved, [], false, ids.length === 1);
  }
  const label = TRASH_LABEL[kind];
  // Luker scopes private GETs to its session handle. Keep the native
  // single-delete confirmation and undo flow after the verified backup.
  let account: string | undefined;
  let items: Removed[];
  try {
    if (kind === 'theme' && !isTrtHost() && supportsNamedThemeQueue()) account = await currentAccount();
    items = await collect(kind, ids, account);
    if (account) await currentAccount(account);
  } catch (error) {
    if (kind !== 'theme') throw error;
    toast('error', (error instanceof ThemeBatchError ? error.message : '主题读取失败') + '，未删除。', '删除');
    return 0;
  }
  if (!items.length) {
    if (kind === 'theme') toast('warning', '没有取得可删除主题的完整备份，未删除任何主题。', '删除');
    return 0;
  }
  let file = '';
  const classic = kind === 'theme' && !isTrtHost() && !supportsNamedThemeQueue();
  const at = new Date().toISOString();
  const index = classic ? await prepareThemeBackupIndex().catch(() => null) : null;
  try {
    file = await backup(kind, items, !!account || classic, at);
    if (account) {
      for (const item of items) {
        const latest = await snapshot(item.name, account);
        if (!latest || JSON.stringify(latest.data) !== JSON.stringify(item.data))
          throw new ThemeBatchError('主题内容已变化，请刷新后再试');
      }
      await currentAccount(account);
    }
  } catch (e) {
    toast('error', `备份或核验失败，未删除。请再试一次。（${(e as Error).message}）`, '删除');
    return 0;
  }
  const outcome = { cancelled: false };
  const done = await remove(items, outcome);
  if (kind !== 'theme') after(kind);
  if (!done.length && outcome.cancelled) return 0;
  if (!done.length) {
    toast('error', kind === 'theme'
      ? '酒馆没有确认删除主题。请在「用户设置 › 界面主题」里核对。'
      : `没能删除${label}。请刷新页面再试一次。`, '删除');
    return 0;
  }
  const failed = (kind === 'theme' ? ids.length : items.length) - done.length;
  const what = done.length === 1 ? `「${done[0].name}」` : `${done.length} 个${label}`;
  if (kind === 'theme') {
    offerThemeUndo(done, what, failed);
    if (classic) {
      const warn = () => toast('warning', '备份已保存到酒馆 user/files/' + file + '，可从备份管理导入。', '美化备份');
      if (index) void index(file, items.length, at).catch(warn);
      else warn();
    }
    const removed = new Set(done.map((item) => item.id));
    // Native deletion has already succeeded. Neither a slow settings response
    // nor refreshing auxiliary views should hold up the undo bar or the button.
    stThemes.value = stThemes.value.filter((theme) => theme.source === 'builtin' || !removed.has(theme.name));
    void loadThemes(true);
    try { after(kind); } catch (error) { console.warn('[StarMap] post-delete view refresh', error); }
    onRemoved?.(done.map((item) => item.id));
    return done.length;
  }

  onRemoved?.(done.map((it) => it.id));
  let undone = false;
  toast('success', `已删除${what}${failed ? `，另有 ${failed} 个没删掉` : ''}。备份在 data/你的用户名/user/files 里。点这里撤销。`, '删除', {
    timeOut: 15000,
    extendedTimeOut: 8000,
    onclick: async () => {
      if (undone) return;
      undone = true;
      const restored = await restore(done);
      after(kind);
      if (restored.length === done.length) toast('success', `已恢复${what}。`, '删除');
      else toast('warning', `恢复了 ${restored.length} 项；其余未恢复，已存在的同名主题不会覆盖。备份仍在文件里。`, '撤销删除');
    },
  });
  return done.length;
}

/** Organize mode only. Never fall back to native clicks after a by-name attempt. */
export async function trashOrganizedThemes(names: string[], onRemoved: (removed: string[]) => void, protectedNames: string[] = []) {
  const trt = isTrtHost();
  if (!trt && !supportsNamedThemeQueue()) {
    const allowed = names.filter(name => !protectedNames.includes(name));
    const count = await trash('theme', allowed, onRemoved);
    if (count) toast('info', '请刷新酒馆页面。', '主题整理');
    return count;
  }
  return deleteNamedThemes(names, onRemoved, protectedNames, trt, false);
}

async function deleteNamedThemes(names: string[], onRemoved: ((ids: string[]) => void) | undefined,
  protectedNames: string[], trt: boolean, single: boolean): Promise<number> {
  let count = 0;
  const acquired = await withThemeDeleteLock(async () => {
    const run = trt ? runTrtThemeBatch : runThemeBatch;
    let pendingIndex: Promise<Awaited<ReturnType<typeof prepareThemeBackupIndex>> | null> = Promise.resolve(null);
    let timestamp = '';
    const result = await run(names, async copies => {
      pendingIndex = prepareThemeBackupIndex().catch(() => null);
      timestamp = new Date().toISOString();
      return backup('theme', copies.map(item => ({ ...item, id: item.name, kind: 'theme' })), trt ? 'trt' : true, timestamp);
    }, protectedNames, single).catch((error: unknown) => {
      const why = error instanceof ThemeBatchError ? error.message : '整理中断，请刷新酒馆核对列表';
      toast('error', why + (error instanceof ThemeBatchError ? '。本次未删除。' : '。'), '主题整理');
      return null;
    });
    if (!result) return;
    count = result.removed.length;
    let indexWarning = '';
    if (result.file) {
      const record = pendingIndex.then(index => {
        if (!index) throw new Error();
        return index(result.file, result.copies.length, timestamp);
      });
      // Single-delete undo uses the in-memory copy. Don't hold up the UI
      // for the host's full settings flush and read-back.
      if (single && count) {
        void record.catch(() => toast('warning', '未能加入备份记录，文件已保存到酒馆 user/files/' + result.file, '美化备份'));
      } else {
        try { await record; }
        catch {
          indexWarning = '备份已保存，但未能加入记录，请在结果页下载留存。';
          toast('warning', indexWarning, '美化备份');
        }
      }
    }
    try {
      if (result.removed.length) {
        const removed = new Set(result.removed);
        stThemes.value = stThemes.value.filter(t => t.source === 'builtin' || !removed.has(t.name));
        if (single && result.file) {
          const done = result.copies.map(item => ({ ...item, id: item.name, kind: 'theme' as const }));
          offerThemeUndo(done, '「' + result.removed[0] + '」', 0);
        }
        onRemoved?.(result.removed);
        void loadThemes(!result.liveDelete);
      }
      if (single && count) {
        if (!result.file) updateSource('theme', result.removed[0], { importedAt: undefined });
        try { after('theme'); } catch (error) { console.warn('[StarMap] post-delete view refresh', error); }
      }
    } finally {
      const complete = result.liveDelete && count > 0 && !result.failed.size && !result.skipped.size;
      if (!complete || indexWarning || (!single && result.file)) await showThemeBatchResult(result, indexWarning);
      else if (!result.file) toast('success', '已删除 ' + count + ' 套美化，未保存备份。');
    }
  });
  if (!acquired) toast('info', '已有主题正在删除，请稍候。');
  return count;
}
