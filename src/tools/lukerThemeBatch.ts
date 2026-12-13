/**
 * Luker exposes read/list/delete-by-name, not its live theme manager.
 * Never switch themes, click native buttons, modify overrides, or auto-reload.
 * No automatic restore: /save is an unconditional overwrite, even after reimport.
 */
import { confirmText, ctx, toast } from '../st/st';
import { saveSingleBlob } from '../st/saveFile';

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
async function currentAccount(expected?: string): Promise<string> {
  const { account } = await read('/api/bootstrap/metadata', '读取酒馆账号') ?? {};
  if (typeof account !== 'string' || !account.trim() || (expected !== undefined && account !== expected)) {
    throw new ThemeBatchError('酒馆账号已变化或无法确认，请刷新页面后重试');
  }
  return account;
}

async function directory(account: string): Promise<Directory> {
  const result = await read('/api/themes/list?' + new URLSearchParams({ account }), '读取主题目录');
  const names = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
  if (!names(result?.user) || !names(result?.builtin)) throw new ThemeBatchError('无法核实主题来源，请检查酒馆版本');
  return { user: new Set(result.user), builtin: new Set(result.builtin) };
}

async function snapshot(name: string, account: string): Promise<ThemeCopy | undefined> {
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
  const shown = copies.map(({ name }) => '「' + name + '」').join('、');
  const note = skipped.size ? '另有 ' + skipped.size + ' 套受保护或读取失败，已跳过。' : '';
  if (!await confirmText('删除 ' + copies.length + ' 套第三方主题？',
    shown + '。' + note + '先备份到酒馆 user/files，再逐套删除，不切换美化。结果页可下载单套备份，刷新后可手动导入；此操作不能一键撤销。',
    '备份并删除')) return null;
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
  const summary = '已删除 ' + r.removed.length + ' 套，跳过 ' + r.skipped.size + ' 套，失败或待核对 ' + r.failed.size + ' 套';
  const hint = r.file ? '请先保存手头的更改，再手动刷新一次酒馆同步列表。备份：user/files/' + r.file : '没有可安全删除的主题。';
  const box = document.createElement('div');
  box.style.cssText = 'text-align:left;overflow-wrap:anywhere';
  const paragraph = (message: string) => {
    const p = document.createElement('p');
    p.textContent = message;
    box.append(p);
  };
  paragraph(summary);
  paragraph(hint);
  for (const [name, why] of r.skipped) paragraph('跳过「' + name + '」：' + why);
  for (const [name, why] of r.failed) paragraph('未确认「' + name + '」：' + why);
  if (r.copies.length) {
    paragraph('可下载单套备份，刷新后手动导入。请勿覆盖新导入的同名美化。');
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
      box.append(button);
    }
  }
  try {
    const c = ctx();
    await new c.Popup(box, c.POPUP_TYPE.TEXT, '', { okButton: '知道了', cancelButton: false }).show();
  } catch {
    toast('warning', summary + '。' + hint, '主题整理', { timeOut: 0, escapeHtml: true });
  }
}
