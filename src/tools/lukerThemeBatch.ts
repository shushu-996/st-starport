import './themeDeleteResult.css';
/**
 * Use the host theme lifecycle when exposed; older Luker needs a reload.
 * Never switch themes, click native buttons, modify overrides, or auto-reload.
 * No automatic restore: /save is an unconditional overwrite, even after reimport.
 */
import { ctx, toast } from '../st/st';
import { confirmThemeDelete, rememberDeleteChoice } from './themeDeleteConfirm';
import { saveSingleBlob } from '../st/saveFile';

export interface ThemeCopy { name: string; data: Record<string, unknown> }
interface Directory { user: Set<string>; builtin: Set<string> }
export interface ThemeResult {
  removed: string[];
  skipped: Map<string, string>;
  failed: Map<string, string>;
  copies: ThemeCopy[];
  file: string;
  /** The host owns synchronizing the native theme list on successful deletion. */
  liveDelete?: boolean;
}
const select = () => document.querySelector<HTMLSelectElement>('#themes');
export function supportsNamedThemeQueue(): boolean {
  // Standard SillyTavern has neither source-stamped options nor this directory.
  return supportsLiveThemeDelete() || Array.from(select()?.options ?? []).some(o => o.dataset.themeSource === 'user' || o.dataset.themeSource === 'builtin');
}

interface ThemeIdentity { name: string; source: 'user' | 'builtin'; }
interface LiveThemeAPI {
  list(): unknown;
  getActive(): unknown;
  delete(name: string): Promise<unknown>;
}
function identity(value: unknown): value is ThemeIdentity {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<ThemeIdentity>;
  return typeof row.name === 'string' && !!row.name && (row.source === 'user' || row.source === 'builtin');
}
function liveThemeAPI(): LiveThemeAPI | undefined {
  // Both builds can report the same version. Detect the context capability.
  const api = ctx().themes as Partial<LiveThemeAPI> | undefined;
  if (typeof api?.list === 'function' && typeof api.getActive === 'function' && typeof api.delete === 'function') {
    return api as LiveThemeAPI;
  }
}
export function supportsLiveThemeDelete(): boolean {
  return !!liveThemeAPI();
}
function liveEntries(api: LiveThemeAPI): ThemeIdentity[] {
  const rows = api.list();
  if (!Array.isArray(rows) || !rows.every(identity)) throw new Error('Invalid theme directory');
  return rows;
}
// One index per synchronous check. Never reuse an active selection across awaits.
function liveCheck(api: LiveThemeAPI) {
  const active = api.getActive();
  const rows = liveEntries(api);
  const known = identity(active) && active.name === ctx().powerUserSettings?.theme &&
    rows.some(row => row.name === active.name && row.source === active.source);
  const users = new Set<string>();
  const ambiguous = new Set<string>();
  for (const row of rows) {
    if (row.source !== 'user' || users.has(row.name)) ambiguous.add(row.name);
    else users.add(row.name);
  }
  return (name: string) => {
    if (!known) return '无法确认当前主题';
    if (active.name === name) return '正在使用';
    return users.has(name) && !ambiguous.has(name) ? '' : '主题来源不明确';
  };
}

function eligible(name: string, dir: Directory, check?: (name: string) => string): string {
  if (!name || name !== name.trim() || !dir.user.has(name) || dir.builtin.has(name)) return '内置、同名或不在个人主题库';
  if (check) return check(name);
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

// Limit simultaneous document reads on mobile. Legacy hosts need copies before confirmation.
async function collectCopies(names: string[], account: string, result: ThemeResult) {
  for (let i = 0; i < names.length; i += 4) {
    const copies = await Promise.all(names.slice(i, i + 4).map(async name => {
      try {
        const copy = await snapshot(name, account);
        if (!copy) result.skipped.set(name, '未取得完整备份');
        return copy;
      } catch (e) { result.skipped.set(name, detail(e, '读取主题失败')); }
    }));
    for (const copy of copies) if (copy) result.copies.push(copy);
  }
}

/** Only verified deletions can be removed from the selection. */
export async function runThemeBatch(
  names: string[], backup: (copies: ThemeCopy[]) => Promise<string>, protectedNames: string[] = [],
  single = false,
): Promise<ThemeResult | null> {
  const api = liveThemeAPI();
  if (single && !api) throw new ThemeBatchError('酒馆的主题接口已变化，请刷新后重试');
  const skipped = new Map<string, string>();
  const failed = new Map<string, string>();
  const copies: ThemeCopy[] = [];
  for (const name of protectedNames) skipped.set(name, '正在使用或酒馆内置');
  const result: ThemeResult = { skipped, failed, removed: [], copies, file: '', liveDelete: Boolean(api) };
  const store = ctx().accountStorage;
  let candidates = [...new Set(names)].filter(name => !skipped.has(name));
  const filter = (reasonFor: (name: string) => string) => candidates.filter(name => {
    const reason = reasonFor(name);
    if (reason) skipped.set(name, reason);
    return !reason;
  });

  // Use the in-memory list immediately. Check the actual account and directory
  // again after the dialog, before any destructive work.
  if (api) candidates = filter(liveCheck(api));
  if (!candidates.length) return result;
  const accountAtOpen = currentAccount().catch(() => null);
  const choice = api ? await confirmThemeDelete(candidates, single ? 'single' : 'batch', skipped.size) : null;
  if (api && !choice) return null;
  const account = await accountAtOpen;
  if (!account) throw new ThemeBatchError('读取酒馆账号失败，请刷新后重试');
  const [identityCheck, catalogue] = await Promise.allSettled([choice ? currentAccount(account) : undefined, directory(account)]);
  if (identityCheck.status === 'rejected') throw identityCheck.reason;
  if (catalogue.status === 'rejected') throw catalogue.reason;
  const dir = catalogue.value;
  if (store !== ctx().accountStorage) throw new ThemeBatchError('酒馆账号已变化，请刷新后重试');
  if (choice) rememberDeleteChoice(choice);
  const check = api && liveCheck(api);
  candidates = filter(name => eligible(name, dir, check));
  if (!candidates.length) return result;

  if (choice?.backup !== false) {
    await collectCopies(candidates, account, result);
    if (!copies.length) return result;
    if (!api && !await confirmThemeDelete(copies.map(c => c.name), 'legacy', skipped.size)) return null;
    await currentAccount(account);
    try { result.file = await backup(copies); }
    catch (e) {
      if (e instanceof ThemeBatchError) throw e;
      throw new ThemeBatchError('备份上传失败，请检查酒馆文件上传权限和空间');
    }
    if (!result.file) throw new ThemeBatchError('未能确认备份，请检查酒馆文件上传权限');
  }
  const live = result.file ? await directory(account) : dir;
  const successes: string[] = [];
  const queue = result.file ? copies.map(c => c.name) : candidates;
  for (const [i, name] of queue.entries()) {
    // A no-backup operation needs no document request. Still check the
    // account and live active theme immediately before each named delete.
    try {
      if (result.file) {
        const latest = await snapshot(name, account);
        if (!latest || JSON.stringify(latest.data) !== JSON.stringify(copies[i].data)) {
          skipped.set(name, '内容已变化或无法复核');
          continue;
        }
      }
      await currentAccount(account);
      if (store !== ctx().accountStorage) throw new ThemeBatchError('账号已变化');
    } catch (e) {
      skipped.set(name, detail(e, '未能复核主题或账号'));
      continue;
    }
    let reason: string;
    try { reason = eligible(name, live, api && liveCheck(api)); }
    catch { reason = '无法确认当前主题'; }
    if (reason) { skipped.set(name, reason); continue; }
    try {
      if (api) {
        const value = await api.delete(name) as { deleted?: boolean; name?: string; wasActive?: boolean; fallbackError?: unknown } | null;
        if (value?.deleted === true && value.name === name && value.wasActive === false &&
            value.fallbackError === null) successes.push(name);
        else failed.set(name, '宿主未确认主题已安全删除，请核对列表');
        continue;
      }
      const response = await fetch('/api/themes/delete', {
        method: 'POST', headers: ctx().getRequestHeaders(), redirect: 'error', signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ name, source: 'user' }),
      });
      if (response.status === 200) successes.push(name);
      else failed.set(name, '请求失败 ' + response.status);
    } catch { failed.set(name, api ? '结果未知，请核对主题列表' : '结果未知，请刷新核对'); }
  }
  const final = await directory(account).catch(() => null);
  let currentEntries: ThemeIdentity[] | undefined;
  if (api) {
    try { currentEntries = liveEntries(api); } catch { /* No unverified success. */ }
  }
  for (const name of successes) {
    if (!final || (api && !currentEntries)) failed.set(name, api ? '无法复核，请核对主题列表' : '无法复核，请刷新核对');
    else if (currentEntries?.some(row => row.name === name && row.source === 'user')) failed.set(name, '酒馆列表仍有同名主题，请核对');
    else if (final.user.has(name)) failed.set(name, '同名主题仍在，已保留');
    else result.removed.push(name);
  }
  return result;
}

/** Render literal theme names. Backups are regular importable JSON, not a save request. */
export async function showThemeBatchResult(r: ThemeResult, indexWarning = ''): Promise<void> {
  const success = r.removed.length > 0 && (!r.file || r.removed.length === r.copies.length) && !r.skipped.size && !r.failed.size;
  const needsReload = !r.liveDelete && Boolean(r.file);
  const summary = success ? (r.liveDelete ? '已经删除成功了' : '已自动备份，请刷新页面以同步更改。')
    : '已删除 ' + r.removed.length + ' 套，跳过 ' + r.skipped.size + ' 套，失败或待核对 ' + r.failed.size + ' 套。'
      + (needsReload ? '请刷新酒馆页面。' : '');
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'dialog');
  dialog.id = 'stm-theme-delete-result';
  dialog.setAttribute('aria-labelledby', 'stm-td-title');
  dialog.setAttribute('aria-describedby', 'stm-td-summary');
  // Only fixed markup here. Theme names and host messages are text, never HTML.
  dialog.innerHTML = `
    <div class="td-head">
      <svg class="td-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12l5 5L20 6.5"/></svg>
      <strong id="stm-td-title"></strong>
      <button type="button" class="td-close" data-stn-part="icon" aria-label="关闭" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg></button>
    </div>
    <div class="td-body">
      <p id="stm-td-summary"></p>
      <div class="td-details"></div>
      <div id="stm-td-files" hidden></div>
    </div>
    <div class="td-actions">
      <button type="button" data-stn-action="secondary" aria-controls="stm-td-files" aria-expanded="false">查看备份</button>
      <button type="button" data-stn-action="primary">知道了</button>
    </div>`;
  const get = (s: string) => dialog.querySelector<HTMLElement>(s)!;
  const title = get('#stm-td-title');
  const message = get('#stm-td-summary');
  const details = get('.td-details');
  const files = get('#stm-td-files');
  const body = get('.td-body');
  const close = get('.td-close');
  const toggle = get('.td-actions button:first-child');
  const refresh = get('.td-actions button:last-child');
  const addReason = (text: string) => {
    const line = document.createElement('p');
    line.textContent = text;
    details.append(line);
  };
  if (indexWarning) addReason(indexWarning);
  for (const [name, why] of r.skipped) addReason('跳过「' + name + '」：' + why);
  for (const [name, why] of r.failed) addReason('未确认「' + name + '」：' + why);
  toggle.hidden = !r.file || !r.copies.length;
  let confirming = false;
  let readyAt = 0;
  function state(confirm: boolean) {
    confirming = confirm;
    get('.td-mark').toggleAttribute('hidden', !success || confirm);
    title.textContent = confirm ? '刷新页面？' : success ? '删除完成' : '主题整理结果';
    message.textContent = confirm ? '请先保存未保存的更改。现在刷新酒馆？' : summary;
    details.hidden = confirm;
    files.hidden = true;
    body.scrollTop = 0;
    toggle.textContent = confirm ? '取消' : '查看备份';
    if (confirm) toggle.removeAttribute('aria-expanded');
    else toggle.setAttribute('aria-expanded', 'false');
    refresh.textContent = confirm ? '确认刷新' : needsReload ? '立即刷新' : '知道了';
  }
  state(false);
  function cancel() {
    if (!confirming) return dialog.close();
    state(false);
    refresh.focus({preventScroll: true});
  }
  close.onclick = cancel;
  dialog.oncancel = e => { e.preventDefault(); cancel(); };
  const outside = (event: MouseEvent) => {
    const b = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom);
  };
  let startedOutside = false;
  dialog.onpointerdown = e => { startedOutside = outside(e); };
  dialog.onclick = e => {
    e.stopPropagation();
    if (startedOutside && outside(e)) cancel();
    startedOutside = false;
  };
  toggle.onclick = () => {
    if (confirming) return cancel();
    if (!files.childElementCount) {
      const removed = new Set(r.removed);
      for (const {name, data} of r.copies) {
        const row = document.createElement('div');
        row.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4"/></svg>
          <span></span><button data-stn-intent="download" type="button">下载<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg></button>`;
        row.querySelector('span')!.textContent = (!success && removed.has(name) ? '已删除 · ' : '') + name;
        const button = row.querySelector('button')!;
        button.setAttribute('aria-label', '下载「' + name + '」');
        button.onclick = () => {
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          void saveSingleBlob(blob, name + '.json', 'json').catch(() => toast('error', '下载失败，备份仍在酒馆文件夹中。'));
        };
        files.append(row);
      }
    }
    files.hidden = !files.hidden;
    toggle.setAttribute('aria-expanded', String(!files.hidden));
    toggle.textContent = files.hidden ? '查看备份' : '收起备份';
    body.scrollTop = files.hidden ? 0 : Math.max(0, files.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop);
  };
  refresh.onclick = e => {
    if (!needsReload) return dialog.close();
    if (confirming) {
      // Do not interpret the second click of a double-click as confirmation.
      if (performance.now() >= readyAt && e.detail < 2) window.location.reload();
      else toggle.focus({preventScroll: true});
      return;
    }
    readyAt = performance.now() + 350;
    state(true);
    toggle.focus({preventScroll: true});
  };
  // A completed deletion can remove or disable the original focus target.
  const done = Array.from(document.querySelectorAll<HTMLElement>('.stm-org-done-push'))
    .find(el => el.getClientRects().length);
  try {
    document.body.append(dialog);
    // Pick the higher-contrast foreground for custom accents as well as built-ins.
    const rgb = getComputedStyle(refresh).backgroundColor.match(/[\d.]+/g)?.slice(0, 3).map(Number);
    if (rgb?.length === 3) {
      const [red, green, blue] = rgb.map(c => c <= 10 ? c / 3294.6 : ((c / 255 + .055) / 1.055) ** 2.4);
      dialog.style.setProperty('--td-on', red * .2126 + green * .7152 + blue * .0722 > .179 ? '#100e11' : '#fffdfa');
    }
    dialog.showModal();
    await new Promise<void>(resolve => dialog.addEventListener('close', () => resolve(), {once:true}));
  } catch {
    toast(success ? 'success' : 'warning', summary, success ? '删除完成' : '主题整理', { timeOut: 0, escapeHtml: true });
  } finally {
    dialog.remove();
    if (document.activeElement === document.body && done?.isConnected) done.focus({preventScroll: true});
  }
}
