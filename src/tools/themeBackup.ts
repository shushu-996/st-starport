/** StarPort's own deleted-theme envelopes. No directory scan, runtime apply or automatic retry. */
import { ctx, confirmText, flushSettingsNow } from '../st/st';
import { currentAccount, directory, snapshot, ThemeBatchError, type ThemeCopy } from './lukerThemeBatch';
import { isTrtHost, begin as trtSession, fileKey, normalName, builtins } from './trtThemeBatch';
import { withThemeDeleteLock } from './nativeThemeTrash';
import { classicTheme, isClassicThemeHost } from './classicThemes';
import { updateSource } from './sources';

export interface ThemeBackup { stnDeleted: 'theme'; at: string; items: ThemeCopy[]; invalid?: string[] }
export interface ThemeBackupRef { file: string; at: string; count: number }
export interface ThemeRestoreResult { restored: string[]; skipped: Map<string, string>; failed: Map<string, string> }
const indexKey = 'stn-theme-backups-v1';
const filename = /^stn-deleted-theme-\d{8}-\d{6}(?:-\d{1,10}-\d{1,10})?\.json$/;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const timestamp = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) && Number.isFinite(Date.parse(v));
const unsupported = () => new ThemeBatchError('无法确认当前酒馆或账号，请刷新后再试');
const missing = () => new ThemeBatchError('这份备份已不存在或无法读取，请选择其他备份，或导入本地文件');
const unsafe = (name: string) => !name || !normalName(name) || ['.', '..', '__proto__', 'constructor', 'prototype'].includes(name);
function validData(name: string, d: unknown): d is Record<string, unknown> {
  if (!object(d) || d.name !== name || d._summary || d.builtin || (d.source != null && d.source !== 'user')) return false;
  if (['custom_css','main_text_color','blur_tint_color'].some(k => k in d && typeof d[k] !== 'string')) return false;
  return [d.custom_css,d.main_text_color,d.blur_tint_color].some(v => typeof v === 'string')
    && !/"(?:__proto__|constructor|prototype)"\s*:/.test(JSON.stringify(d));
}

export function parseThemeBackup(raw: unknown): ThemeBackup {
  if (!object(raw) || raw.stnDeleted !== 'theme' || !timestamp(raw.at) || !Array.isArray(raw.items) || !raw.items.length) {
    throw new ThemeBatchError('请选择星港的美化删除备份文件');
  }
  const counts = new Map<string, number>();
  for (const item of raw.items) {
    if (!object(item) || typeof item.name !== 'string') continue;
    const key = fileKey(item.name);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const items: ThemeCopy[] = [], invalid: string[] = [];
  raw.items.forEach((item, i) => {
    const name = object(item) && typeof item.name === 'string' ? item.name : '';
    if (unsafe(name) || counts.get(fileKey(name)) !== 1 || !validData(name, item.data)) {
      invalid.push(name || '第 ' + (i + 1) + ' 项');
    } else items.push({ name, data: item.data });
  });
  if (!items.length) throw new ThemeBatchError('备份中没有可恢复的美化，请检查格式、名称和重复项');
  return { stnDeleted: 'theme', at: raw.at, items, invalid };
}

// accountStorage belongs to the logged-in host user. Never fall back to shared localStorage.
const owners = new WeakMap<object, string>();
const bindings = new WeakMap<ThemeBackup, () => Promise<void>>();
async function scope(localRestore = false) {
  const c = ctx(), store = c.accountStorage;
  const trt = isTrtHost();
  const classic = isClassicThemeHost();
  // An older ST host may have no accountStorage. A user-selected local
  // backup still belongs to the current session and needs no server index.
  if (classic && localRestore && !store) {
    const power = c.powerUserSettings;
    const check = async () => {
      if (!isClassicThemeHost() || ctx().powerUserSettings !== power || ctx().accountStorage !== store) throw unsupported();
    };
    return { store, check, list: (): ThemeBackupRef[] => [], trt, classic, account: '' };
  }
  if (!store || typeof store !== 'object') throw unsupported();
  const owner = classic ? 'native' : trt ? 'trt' : 'luker:' + await currentAccount();
  if (trt) trtSession().check();
  if (store !== ctx().accountStorage || (owners.has(store) && owners.get(store) !== owner)) throw unsupported();
  owners.set(store, owner);
  const check = async () => {
    if (classic !== isClassicThemeHost()) throw unsupported();
    if (!trt && !classic) await currentAccount(owner.slice(6));
    if (trt !== isTrtHost() || ctx().accountStorage !== store) throw unsupported();
  };
  const list = (): ThemeBackupRef[] => {
    const rows = JSON.parse(store.getItem(indexKey) || '[]');
    if (!Array.isArray(rows)) throw unsupported();
    return rows.filter(r => object(r) && typeof r.file === 'string' && filename.test(r.file) && timestamp(r.at)
      && typeof r.count === 'number' && Number.isSafeInteger(r.count) && r.count > 0);
  };
  return { store, check, list, trt, classic, account: owner.slice(6) };
}

export async function listThemeBackups(): Promise<ThemeBackupRef[]> {
  return (await scope()).list();
}

// Bind before upload, write only after the host has verified the backup and finished all revision checks.
export async function prepareThemeBackupIndex() {
  const s = await scope();
  return async (file: string, count: number, at: string) => {
    if (!filename.test(file) || !count || !timestamp(at)) throw missing();
    await s.check();
    const rows = [{ file, count, at }, ...s.list().filter(r => r.file !== file)];
    s.store.setItem(indexKey, JSON.stringify(rows));
    if (!s.list().some(r => r.file === file)) throw missing();
    // accountStorage.setItem only schedules a debounced save. The result page
    // offers an immediate reload, so verify the record on disk before returning.
    await flushSettingsNow(true);
    await s.check();
    const response = await fetch('/api/settings/get', {
      method: 'POST', headers: ctx().getRequestHeaders(), credentials: 'same-origin', cache: 'no-store',
      redirect: 'error', signal: AbortSignal.timeout(15000), body: '{}',
    });
    if (response.status !== 200 || response.redirected) throw missing();
    const saved = (await response.json())?.settings;
    const disk = typeof saved === 'string' ? JSON.parse(saved) : saved;
    const records = JSON.parse(disk?.accountStorage?.[indexKey] || '[]');
    if (!Array.isArray(records) || !records.some(r => r?.file === file && r.at === at && r.count === count)) throw missing();
    await s.check();
  };
}

export async function readThemeBackup(file: string): Promise<ThemeBackup> {
  const s = await scope();
  const row = s.list().find(r => r.file === file);
  if (!row) throw missing();
  try {
    const response = await fetch('/user/files/' + row.file, {
      credentials: 'same-origin', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(30000),
    });
    if (response.status !== 200 || response.redirected) throw missing();
    const raw = await response.json();
    if (raw?.items?.length !== row.count || raw.at !== row.at) throw missing();
    const parsed = parseThemeBackup(raw);
    await s.check();
    bindings.set(parsed, s.check);
    return parsed;
  } catch { throw missing(); }
}

// Rust settings serialization may reorder object fields, but never accept dropped values or modified CSS.
export function canonical(v: unknown): string {
  return JSON.stringify(v, (_, x) => object(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
}

export async function restoreThemeBackup(bundle: ThemeBackup, selected?: string[], beforeWrite?: () => void): Promise<ThemeRestoreResult> {
  const out: ThemeRestoreResult = { restored: [], skipped: new Map(), failed: new Map() };
  const acquired = await withThemeDeleteLock(async () => {
    await bindings.get(bundle)?.();
    const s = await scope(!bindings.has(bundle));
    const parsed = parseThemeBackup(JSON.parse(JSON.stringify(bundle)));
    const wanted = selected && new Set(selected);
    const rows = parsed.items.filter(r => !wanted || wanted.has(r.name));
    for (const name of [...(parsed.invalid ?? []), ...(bundle.invalid ?? [])]) out.skipped.set(name, '名称冲突或格式不完整');
    const active = ctx().powerUserSettings?.theme;
    if (!s.classic && (!active || typeof active !== 'string')) throw unsupported();
    const trt = s.trt ? trtSession() : null;
    const external = rows.some(r => typeof r.data.custom_css === 'string' && /@import/i.test(r.data.custom_css));
    if (external && !await confirmText('部分美化包含外部样式', '启用后可能从外部网站加载资源。只恢复你信任的美化。', '继续恢复')) {
      for (const r of rows) out.skipped.set(r.name, '已取消恢复');
      return;
    }
    const check = () => {
      trt?.check();
      if (s.store !== ctx().accountStorage || ctx().powerUserSettings?.theme !== active ||
          s.trt !== isTrtHost() || s.classic !== isClassicThemeHost()) throw unsupported();
    };
    for (const [i, {name, data}] of rows.entries()) {
      let sent = false;
      try {
        if (!trt) {
          // Luker strips these private catalogue flags on save. Compare the document it actually keeps.
          for (const k of ['source', '_summary', 'builtin', 'builtin_stylesheet']) delete data[k];
        }
        const key = fileKey(name);
        let taken: boolean;
        if (s.classic) {
          await s.check();
          const existing = await classicTheme(name);
          taken = !!existing || Array.from(document.querySelector<HTMLSelectElement>('#themes')?.options ?? [])
            .some(o => fileKey(o.value) === key);
        } else if (trt) {
          const live = await trt.read();
          taken = builtins.some(n => fileKey(n) === key) || live.docs.has(key);
        } else {
          await s.check();
          const live = await directory(s.account);
          taken = [...live.user, ...live.builtin].some(n => fileKey(n) === key);
        }
        check();
        if (taken || (typeof active === 'string' && fileKey(active) === key)) {
          out.skipped.set(name, '内置、正在使用或已有同名美化');
          continue;
        }
        // Hosts expose only an upsert. Keep the last fresh directory check
        // adjacent to the dispatch, never overwrite deliberately and never retry.
        beforeWrite?.();
        sent = true;
        const res = await fetch('/api/themes/save', {
          method: 'POST', headers: ctx().getRequestHeaders(), credentials: 'same-origin', cache: 'no-store',
          redirect: 'error', signal: AbortSignal.timeout(30000), body: JSON.stringify(data),
        });
        if (res.status !== 200 || res.redirected || (trt && (await res.json())?.ok !== true)) throw unsupported();
        const saved = s.classic ? await classicTheme(name)
          : trt ? (await trt.read()).docs.get(key) : (await snapshot(name, s.account))?.data;
        check();
        if (!saved || canonical(saved) !== canonical(data)) throw unsupported();
        out.restored.push(name);
      } catch {
        if (sent) out.failed.set(name, '未能核实保存结果，请刷新后查看');
        for (const row of rows.slice(sent ? i + 1 : i)) out.skipped.set(row.name, '无法继续核对账号或主题，已停止');
        break;
      }
    }
    // Do not mutate settings while TRT's revision guard is active.
    if (out.restored.length) {
      try {
        await s.check();
        check();
        for (const name of out.restored) updateSource('theme', name, { importedAt: Date.now() });
        await flushSettingsNow(true);
      } catch { /* The verified documents still exist even if optional sorting metadata cannot be updated. */ }
    }
  });
  if (!acquired) throw new ThemeBatchError('已有美化正在整理，请稍后再试');
  return out;
}
