/**
 * Luker exposes read/list/delete-by-name, not its live theme manager.
 * Never switch themes, click native buttons, modify overrides, or auto-reload.
 * No automatic restore: /save is an unconditional overwrite, even after reimport.
 */
import { confirmText, ctx, toast } from '../st/st';
import { saveSingleBlob } from '../st/saveFile';

export const THEME_BATCH_CONFIRM = '删除前将自动备份，不影响当前美化。删除后可通过导入备份恢复，但无法一键撤销。删除完成后，请刷新酒馆页面。';

export interface ThemeCopy { name: string; data: Record<string, unknown> }
interface Directory { user: Set<string>; builtin: Set<string> }
export interface ThemeResult {
  removed: string[];
  skipped: Map<string, string>;
  failed: Map<string, string>;
  copies: ThemeCopy[];
  file: string;
}
const select = () => document.querySelector<HTMLSelectElement>('#themes');
export function supportsNamedThemeQueue(): boolean {
  // Standard SillyTavern has neither source-stamped options nor this directory.
  return Array.from(select()?.options ?? []).some(o => o.dataset.themeSource === 'user' || o.dataset.themeSource === 'builtin');
}

function eligible(name: string, dir: Directory): string {
  if (!name || name !== name.trim() || !dir.user.has(name) || dir.builtin.has(name)) return '内置、同名或不在个人主题库';
  const list = select();
  const active = list?.selectedOptions[0]?.dataset.themeName;
  const current = ctx().powerUserSettings?.theme;
  if (!current || !active || current !== active) return '无法确认当前主题';
  if (current === name) return '正在使用';
  const matches = Array.from(list?.options ?? []).filter(o => (o.dataset.themeName || o.value) === name);
  if (matches.length !== 1 || matches[0].disabled || matches[0].dataset.themeSource !== 'user') return '主题来源不明确';
  return '';
}

// Only display messages generated here. Never surface a server body, URL or account.
export class ThemeBatchError extends Error {}
function detail(error: unknown, fallback: string) {
  return error instanceof ThemeBatchError ? error.message : fallback;
}
async function read(path: string, stage: string) {
  try {
    const res = await fetch(path, { credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new ThemeBatchError(stage + '失败（HTTP ' + res.status + '），请刷新酒馆并确认登录状态');
    return await res.json();
  } catch (e) {
    if (e instanceof ThemeBatchError) throw e;
    throw new ThemeBatchError(stage + '失败，请检查网络和酒馆版本');
  }
}

// Luker's private resource GETs require the current session handle, even in
// single-user mode. Keep it local to one run; never guess a default handle.
export async function currentAccount(expected?: string): Promise<string> {
  const { account } = await read('/api/bootstrap/metadata', '读取酒馆账号') ?? {};
  if (typeof account !== 'string' || !account.trim() || (expected !== undefined && account !== expected)) {
    throw new ThemeBatchError('酒馆账号已变化或无法确认，请刷新页面后重试');
  }
  return account;
}

export async function directory(account: string): Promise<Directory> {
  const result = await read('/api/themes/list?' + new URLSearchParams({ account }), '读取主题目录');
  const names = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
  if (!names(result?.user) || !names(result?.builtin)) throw new ThemeBatchError('无法核实主题来源，请检查酒馆版本');
  return { user: new Set(result.user), builtin: new Set(result.builtin) };
}

export async function snapshot(name: string, account: string): Promise<ThemeCopy | undefined> {
  const data = await read('/api/themes/get?' + new URLSearchParams({ name, source: 'user', account }), '读取主题内容');
  if (!data || Array.isArray(data) || data.name !== name || data._summary || data.builtin || data.source === 'builtin') return;
  if (Object.keys(data).every(key => ['name', '_summary', 'source', 'builtin', 'builtin_stylesheet'].includes(key))) return;
  return { name, data };
}

/** Only 200s verified absent in a fresh directory can be removed from the selection. */
export async function runThemeBatch(
  names: string[], backup: (copies: ThemeCopy[]) => Promise<string>, protectedNames: string[] = [],
): Promise<ThemeResult | null> {
  const skipped = new Map<string, string>();
  const failed = new Map<string, string>();
  const copies: ThemeCopy[] = [];
  for (const name of protectedNames) skipped.set(name, '正在使用或酒馆内置');
  const result: ThemeResult = { skipped, failed, removed: [], copies, file: '' };
  const account = await currentAccount();
  const dir = await directory(account);
  for (const name of new Set(names)) {
    if (skipped.has(name)) continue;
    const reason = eligible(name, dir);
    if (reason) { skipped.set(name, reason); continue; }
    const copy = await snapshot(name, account).catch(e => {
      skipped.set(name, detail(e, '读取主题失败'));
      return undefined;
    });
    if (copy) copies.push(copy);
    else if (!skipped.has(name)) skipped.set(name, '未取得完整备份');
  }
  if (!copies.length) return result;
  if (!await confirmText('删除 ' + copies.length + ' 套美化？', THEME_BATCH_CONFIRM, '备份并删除')) return null;
  await currentAccount(account);
  try { result.file = await backup(copies); }
  catch (e) {
    if (e instanceof ThemeBatchError) throw e;
    throw new ThemeBatchError('备份上传失败，请检查酒馆文件上传权限和空间');
  }
  if (!result.file) throw new ThemeBatchError('未能确认备份，请检查酒馆文件上传权限');
  const live = await directory(account);
  const successes: string[] = [];
  for (const { name, data } of copies) {
    // Detect changes made during the confirmation or queue. Luker has no
    // atomic compare-and-delete; never retry an ambiguous write.
    let latest: ThemeCopy | undefined;
    try {
      latest = await snapshot(name, account);
      await currentAccount(account);
    } catch (e) {
      skipped.set(name, detail(e, '未能复核主题或账号'));
      continue;
    }
    let reason: string;
    try { reason = eligible(name, live); }
    catch { reason = '无法确认当前主题'; }
    if (reason) { skipped.set(name, reason); continue; }
    if (!latest || JSON.stringify(latest.data) !== JSON.stringify(data)) {
      skipped.set(name, '内容已变化或无法复核');
      continue;
    }
    try {
      const response = await fetch('/api/themes/delete', {
        method: 'POST', headers: ctx().getRequestHeaders(), redirect: 'error', signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ name, source: 'user' }),
      });
      if (response.status === 200) successes.push(name);
      else failed.set(name, '请求失败 ' + response.status);
    } catch { failed.set(name, '结果未知，请刷新核对'); }
  }
  const final = await directory(account).catch(() => null);
  for (const name of successes) {
    if (!final) failed.set(name, '无法复核，请刷新核对');
    else if (final.user.has(name)) failed.set(name, '同名主题仍在，已保留');
    else result.removed.push(name);
  }
  return result;
}

/** Render literal theme names. Backups are regular importable JSON, not a save request. */
export async function showThemeBatchResult(r: ThemeResult): Promise<void> {
  const success = r.removed.length > 0 && r.removed.length === r.copies.length && !r.skipped.size && !r.failed.size;
  const summary = success ? '已自动备份，请刷新页面以同步更改。'
    : '已删除 ' + r.removed.length + ' 套，跳过 ' + r.skipped.size + ' 套，失败或待核对 ' + r.failed.size + ' 套。'
      + (r.file ? '请刷新酒馆页面。' : '');
  const box = document.createElement('div');
  box.style.cssText = 'text-align:left;overflow-wrap:anywhere';
  const paragraph = (message: string) => {
    const p = document.createElement('p');
    p.textContent = message;
    box.append(p);
  };
  if (success) {
    const title = document.createElement('h3');
    title.textContent = '删除完成';
    box.append(title);
  }
  paragraph(summary);
  for (const [name, why] of r.skipped) paragraph('跳过「' + name + '」：' + why);
  for (const [name, why] of r.failed) paragraph('未确认「' + name + '」：' + why);
  if (r.copies.length) {
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
    const downloads = document.createElement('div');
    downloads.hidden = true;
    downloads.style.cssText = 'max-height:40dvh;overflow:auto';
    const toggle = document.createElement('button');
    const refresh = document.createElement('button');
    for (const b of [toggle, refresh]) {
      b.type = 'button';
      b.className = 'menu_button';
      b.style.cssText = 'width:auto;min-height:40px;padding:6px 12px';
      actions.append(b);
    }
    toggle.textContent = '查看备份';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.onclick = (e) => {
      e.stopPropagation();
      downloads.hidden = !downloads.hidden;
      toggle.setAttribute('aria-expanded', String(!downloads.hidden));
      toggle.textContent = downloads.hidden ? '查看备份' : '收起备份';
    };
    refresh.textContent = '立即刷新';
    refresh.onclick = async (e) => {
      e.stopPropagation();
      if (refresh.disabled) return;
      refresh.disabled = true;
      try {
        if (await confirmText('立即刷新', '请先保存未保存的更改。现在刷新酒馆？', '立即刷新')) window.location.reload();
      } finally {
        refresh.disabled = false;
      }
    };
    box.append(actions, downloads);
    const removed = new Set(r.removed);
    for (const { name, data } of r.copies) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'menu_button';
      button.style.cssText = 'width:100%;white-space:normal;overflow-wrap:anywhere';
      button.textContent = (removed.has(name) ? '已删除 · ' : '') + '下载「' + name + '」';
      button.onclick = (e) => {
        e.stopPropagation();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        void saveSingleBlob(blob, name + '.json', 'json').catch(() => toast('error', '下载失败，备份仍在酒馆文件夹中。'));
      };
      downloads.append(button);
    }
  }
  try {
    const c = ctx();
    await new c.Popup(box, c.POPUP_TYPE.TEXT, '', { okButton: '知道了', cancelButton: false }).show();
  } catch {
    toast(success ? 'success' : 'warning', summary, success ? '删除完成' : '主题整理', { timeOut: 0, escapeHtml: true });
  }
}
