/**
 * 新版本提醒（红鸟式丝滑一键更新，同时兼容公开仓库与私有 Git 仓库）：
 * 1. 通过酒馆原生 `/api/extensions/version` 比较当前安装的 Git 远端与分支。
 * 2. 该分支有新提交时，尝试读取同一分支的公开 manifest 来显示版本与更新内容：
 *    - 左栏品牌旁版本号自动亮起红点胶囊「有更新 🔴」；
 *    - 右下角主动弹出「星港有更新 · 点击一键更新」提示（按远端版本/提交 SHA 去重，同天多次发版也能每次准时提醒，同一提交不重复打扰）；
 *    - 点一下直接调用酒馆更新接口拉取最新代码，完成后询问是否立即刷新页面。
 */
import { signal } from '@preact/signals';
import { extensionIdFromModuleUrl, manifestUrlForGitBranch, resolveRemoteUpdate, shouldPopUpdateToast, type GitRemoteCandidate, type ManifestRemoteCandidate, type ResolvedUpdate } from '../core/version';
import { readCompatWhatsNew } from '../core/legacyCompat';
import { APP_NAME, confirmText, ctx, flushSettingsNow, loaded, stModule, toast } from '../st/st';

const NOTIFIED_REF_KEY = 'stm-update-notified-ref';
const SKIP_KEY = 'stm-update-skip';
const ownModuleUrl = import.meta.url;
const ownExtensionId = extensionIdFromModuleUrl(ownModuleUrl);
let ownManifest: { version: string; homePage?: string } | null = null;

/** This extension's id as ST loaded it, e.g. 'third-party/st-starport' (folder names differ between installs). */
export function installedId(): string | null {
  if (ownExtensionId) return ownExtensionId;
  const names: string[] = loaded.extensions?.extensionNames ?? [];
  const disabled: string[] = ctx().extensionSettings?.disabledExtensions ?? [];
  const matches: string[] = [];
  for (const n of names) {
    if (!n.startsWith('third-party/') || disabled.includes(n)) continue;
    try {
      const m = loaded.extensions?.getExtensionManifest?.(n);
      if (
        m &&
        (m.display_name === APP_NAME ||
          m.display_name === '星航仪' ||
          m.generate_interceptor === 'stmThinkInterceptor' ||
          String(m.homePage ?? '').includes('st-starmap-tools') ||
          String(m.homePage ?? '').includes('st-starport'))
      ) {
        matches.push(n);
      }
    } catch { /* ignore */ }
  }
  return matches.length === 1 ? matches[0] : null;
}

/** This extension's manifest as ST loaded it. */
export function installedManifest(): { version: string; homePage?: string } | null {
  if (ownExtensionId && ownManifest) return ownManifest;
  const id = installedId();
  try { return id ? loaded.extensions?.getExtensionManifest?.(id) ?? null : null; } catch { return null; }
}

/** The host's public manifest lookup is case-insensitive. Read this installation's exact file. */
export async function loadInstalledManifest(): Promise<void> {
  if (!ownExtensionId) return;
  try {
    const response = await fetch(new URL('../manifest.json', ownModuleUrl), { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (response.ok) ownManifest = await response.json();
  } catch { /* The extension can still run without version information. */ }
}

export function installedVersion(): string {
  return installedManifest()?.version ?? '';
}

export interface UpdateInfo { current: string; latest: string; whatsNew: string }

export type Latest = ResolvedUpdate;

/** 远端比本地装着的更新的版本（没有就是 null）。启动自动检查与手动检查都会同步更新它，驱动左栏红点胶囊、星航台与设置页。 */
export const newVersion = signal<Latest | null>(null);
/** 正在检查更新中（供界面按钮显示加载态） */
export const checkingUpdate = signal(false);

async function fetchManifestLatest(git: GitRemoteCandidate): Promise<ManifestRemoteCandidate | null> {
  const url = manifestUrlForGitBranch(git);
  if (!url) return null;
  try {
    const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const m = await res.json();
    return m?.version ? { version: String(m.version), whatsNew: readCompatWhatsNew(m) } : null;
  } catch {
    return null;
  }
}

async function fetchGitLatest(): Promise<GitRemoteCandidate | null> {
  const id = installedId()?.replace(/^third-party\//, '');
  if (!id) return null;
  try {
    const res = await fetch('/api/extensions/version', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ extensionName: id, global: isGlobal(id) }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? (data as GitRemoteCandidate) : null;
  } catch {
    return null;
  }
}

function openManager(): void {
  document.getElementById('extensions_details')?.click();
}

/** 插件是给所有用户装的（global）还是只给自己装的；更新、查版本时酒馆要知道。 */
const isGlobal = (id: string): boolean => loaded.extensions?.extensionTypes?.[`third-party/${id}`] === 'global';

/**
 * 更新一个插件：调用酒馆自己的更新接口（git pull），和在「管理扩展程序」里点更新一样。
 * `id` 是插件的文件夹名（不带 third-party/）。
 */
export async function updateExtension(id: string): Promise<{ ok: true; upToDate: boolean } | { ok: false; why: string }> {
  try {
    const res = await fetch('/api/extensions/update', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ extensionName: id, global: isGlobal(id) }),
    });
    if (!res.ok) return { ok: false, why: res.status === 403 ? '仅管理员可更新为所有用户安装的插件。' : (await res.text()).slice(0, 160) || `错误 ${res.status}` };
    const data = await res.json().catch(() => ({}));
    return { ok: true, upToDate: !!data?.isUpToDate };
  } catch (e) {
    return { ok: false, why: (e as Error).message };
  }
}

/** 刷新页面后新版本才生效：问一句要不要现在刷新。 */
export async function askReload(): Promise<void> {
  if (await confirmText(`${APP_NAME}更新已安装`, '刷新页面后即可启用最新版本。现在刷新吗？', '立即刷新', '稍后')) location.reload();
  else toast('info', '下次刷新页面时将自动启用新版本。', APP_NAME);
}

let updating = false;

/** 一键更新自身。更新完问要不要刷新页面；失败时说清原因，并给出手动更新的入口。 */
export async function updateNow(): Promise<void> {
  if (updating) return;
  const id = installedId();
  if (!id) { openManager(); return; }
  updating = true;
  toast('info', `正在拉取最新${APP_NAME}版本…`, APP_NAME, { timeOut: 4500 });
  try {
    const r = await updateExtension(id.replace(/^third-party\//, ''));
    if (!r.ok) { toast('error', `没能自动更新${APP_NAME}，点此打开「管理扩展」手动更新。（${r.why}）`, APP_NAME, { onclick: openManager, timeOut: 12000 }); return; }
    newVersion.value = null;
    if (r.upToDate) { toast('success', '已经是最新版本。', APP_NAME); return; }
    await askReload();
  } finally {
    updating = false;
  }
}

// ---------------------------------------------------------- 别的插件 ---

/** 每个插件的更新状态。插件页打开时查一遍（每次打开页面最多查一次，酒馆每查一个都要去 Git 仓库拉一次）。 */
export type PluginState = 'new' | 'updating' | 'updated';
export const pluginStates = signal<Record<string, PluginState>>({});
let pluginsChecked = false;

export function checkPluginUpdates(ids: string[]): void {
  if (pluginsChecked) return;
  pluginsChecked = true;
  for (const id of ids) {
    void (async () => {
      try {
        const res = await fetch('/api/extensions/version', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ extensionName: id, global: isGlobal(id) }) });
        const data = res.ok ? await res.json() : null;
        if (data && data.isUpToDate === false) pluginStates.value = { ...pluginStates.value, [id]: 'new' };
      } catch { /* 查不到就当没有新版本 */ }
    })();
  }
}

/** 更新这些插件（一个接一个），全部做完后问一次要不要刷新。 */
export async function updatePlugins(list: { id: string; name: string }[]): Promise<void> {
  const set = (id: string, st: PluginState | undefined) => {
    const next = { ...pluginStates.value };
    if (st) next[id] = st; else delete next[id];
    pluginStates.value = next;
  };
  let done = 0;
  for (const { id, name } of list) {
    set(id, 'updating');
    const r = await updateExtension(id);
    if (r.ok) { set(id, 'updated'); done++; } else { set(id, 'new'); toast('error', `没能更新「${name}」。请在「管理扩展程序」里手动更新。（${r.why}）`, APP_NAME, { timeOut: 12000 }); }
  }
  if (done) await askReload();
}

/**
 * 删除一个插件：先问一句，再用酒馆自己的删除（和「管理扩展程序」里点删除一样，会先跑插件自己的 delete 钩子），
 * 删完酒馆自己刷新页面。给所有用户装的插件只有管理员能删，酒馆的删除不报错，所以先拦下。
 */
export async function deletePlugin(id: string, name: string): Promise<void> {
  const selfId = installedId()?.replace(/^third-party\//, '');
  if (selfId && selfId === id) {
    toast('warning', `不能在这里卸载${APP_NAME}自身，如需移除请前往酒馆原生「管理扩展程序」。`, APP_NAME);
    return;
  }
  const ext = loaded.extensions;
  if (!ext?.deleteExtension) { openManager(); return; }
  if (isGlobal(id) && (await stModule('/scripts/user.js'))?.isAdmin?.() === false) {
    toast('error', `没能删除「${name}」。仅管理员可删除为所有用户安装的插件。`, APP_NAME, { timeOut: 10000 });
    return;
  }
  if (!(await confirmText(`删除插件「${name}」？`, '将删除插件文件，无法撤销。删除后页面会刷新。', '删除'))) return;
  await ext.deleteExtension(`/${id}`);
}

/**
 * 批量启用或停用扩展（写入完成后先立刻 flush settings.json 再询问刷新，
 * 避免酒馆原版防抖保存未落盘前被 location.reload() 打断）。
 */
export async function batchSetPluginsEnabled(ids: string[], enabled: boolean): Promise<boolean> {
  const selfId = installedId()?.replace(/^third-party\//, '');
  const safeIds = !enabled && selfId ? ids.filter((id) => id !== selfId) : [...ids];
  if (!enabled && selfId && ids.includes(selfId)) {
    toast('info', `已自动跳过${APP_NAME}自身，避免误停用后失去星航台入口。`, APP_NAME);
  }
  if (!safeIds.length) return false;
  const ext = loaded.extensions;
  const es = ctx().extensionSettings;
  for (const id of safeIds) {
    const fullName = `third-party/${id}`;
    if (enabled && typeof ext?.enableExtension === 'function') {
      await ext.enableExtension(fullName, false);
    } else if (!enabled && typeof ext?.disableExtension === 'function') {
      await ext.disableExtension(fullName, false);
    } else if (es) {
      es.disabledExtensions ??= [];
      const idx = es.disabledExtensions.indexOf(fullName);
      if (enabled && idx >= 0) es.disabledExtensions.splice(idx, 1);
      if (!enabled && idx < 0) es.disabledExtensions.push(fullName);
    }
  }
  await flushSettingsNow(true);
  if (
    await confirmText(
      `已${enabled ? '启用' : '停用'} ${safeIds.length} 个扩展`,
      '刷新页面后更改正式生效，现在刷新吗？',
      '立即刷新',
      '稍后',
    )
  ) {
    location.reload();
  }
  return true;
}

/**
 * 批量卸载扩展：显式传 `reload = false` 给酒馆 `deleteExtension`，
 * 防止删完第 1 个就刷新中断后续卸载；全部删完后统一询问刷新。
 */
export async function batchDeletePlugins(list: { id: string; name: string }[]): Promise<number> {
  const selfId = installedId()?.replace(/^third-party\//, '');
  const targets = selfId ? list.filter((x) => x.id !== selfId) : [...list];
  if (selfId && list.some((x) => x.id === selfId)) {
    toast('warning', `已自动排除${APP_NAME}自身，不能在此批量卸载星港。`, APP_NAME);
  }
  if (!targets.length) return 0;

  const ext = loaded.extensions;
  if (!ext?.deleteExtension) {
    toast('warning', '当前酒馆版本不支持批量卸载接口，请前往原生扩展面板操作。', APP_NAME);
    openManager();
    return 0;
  }
  const isAdmin = (await stModule('/scripts/user.js'))?.isAdmin?.() !== false;
  const blockedGlobals = !isAdmin ? targets.filter((t) => isGlobal(t.id)) : [];
  if (blockedGlobals.length > 0) {
    toast(
      'error',
      `「${blockedGlobals.map((b) => b.name).join('、')}」为全局扩展，当前账号无管理员卸载权限。`,
      APP_NAME,
      { timeOut: 9000 },
    );
    return 0;
  }
  const preview =
    targets.length <= 5
      ? targets.map((t) => `「${t.name}」`).join('、')
      : `${targets.slice(0, 5).map((t) => `「${t.name}」`).join('、')} 等 ${targets.length} 个`;
  if (
    !(await confirmText(
      `永久卸载 ${targets.length} 个扩展？`,
      `将从服务器删除 ${preview} 的插件目录，无法撤销。确定继续吗？`,
      '确认卸载',
    ))
  ) {
    return 0;
  }

  let deleted = 0;
  for (const item of targets) {
    try {
      const ok = await ext.deleteExtension(`/${item.id}`, false);
      if (ok !== false) deleted++;
    } catch (e) {
      toast('error', `卸载「${item.name}」失败：${(e as Error).message}`, APP_NAME);
    }
  }
  if (deleted > 0) {
    if (
      await confirmText(
        `已卸载 ${deleted} 个扩展`,
        '刷新页面后彻底移除残留脚本，现在刷新吗？',
        '立即刷新',
        '稍后',
      )
    ) {
      location.reload();
    }
  }
  return deleted;
}

/** 问一句要不要更新到这个版本，点「立即更新」就一键拉取。 */
export async function askUpdate(latest: Latest): Promise<void> {
  const desc = latest.whatsNew ? `\n\n更新内容：${latest.whatsNew}` : '';
  if (await confirmText(`发现${APP_NAME} ${latest.version}`, `当前已装版本 v${installedVersion()}。${desc}\n\n现在一键拉取更新吗？`, '立即更新', '稍后')) {
    await updateNow();
  }
}

/**
 * `force`: 手动点击「检查更新」时总给出明确反馈；
 * `force = false`: 启动后自动静默检查，兼容私有仓库与公开仓库，发现新提交立即点亮左栏红点并弹提示。
 */
export async function checkForUpdate(force = false): Promise<UpdateInfo | null> {
  const current = installedVersion();
  if (!current) return null;
  checkingUpdate.value = true;
  try {
    const git = await fetchGitLatest();
    let manifest: ManifestRemoteCandidate | null = null;
    if (git?.isUpToDate === false) {
      manifest = await fetchManifestLatest(git);
    } else if (!git?.currentBranchName) {
      const fallbackHome = String(installedManifest()?.homePage ?? '').trim();
      if (fallbackHome.includes('st-starport')) {
        manifest = await fetchManifestLatest({ remoteUrl: fallbackHome, currentBranchName: 'main' });
      }
    }
    const latest =
      git?.isUpToDate === false
        ? resolveRemoteUpdate(current, manifest, git)
        : !git?.currentBranchName && manifest
          ? resolveRemoteUpdate(current, manifest, null)
          : null;
    newVersion.value = latest;

    if (!latest) {
      if (force) {
        if ((git?.currentBranchName && git.isUpToDate === true) || (!git?.currentBranchName && manifest)) {
          toast('success', `已经是最新版本（v${current}）。`, APP_NAME);
        } else {
          toast('info', `当前版本 v${current}（未检测到 Git 远端分支信息）。`, APP_NAME);
        }
      }
      return null;
    }

    const info: UpdateInfo = { current, latest: latest.version, whatsNew: latest.whatsNew };
    if (force) {
      await askUpdate(latest);
      return info;
    }

    let shouldToast = true;
    try {
      const id = installedId();
      const notificationKey = `${NOTIFIED_REF_KEY}:${id}`;
      const lastRef = localStorage.getItem(notificationKey);
      const skipRef = localStorage.getItem(`${SKIP_KEY}:${id}`);
      shouldToast = shouldPopUpdateToast(latest.refKey, lastRef, skipRef);
      if (shouldToast) localStorage.setItem(notificationKey, latest.refKey);
    } catch { /* 隐私模式下照常弹提示 */ }

    if (shouldToast) {
      const note = latest.whatsNew ? `${latest.whatsNew} ` : '';
      toast('info', `发现 ${latest.version}（当前 v${current}）。${note}点此一键更新！`, `${APP_NAME}有新版本`, {
        onclick: () => { void updateNow(); },
        timeOut: 18000,
        extendedTimeOut: 10000,
      });
    }
    return info;
  } finally {
    checkingUpdate.value = false;
  }
}

/** 页面就绪后约 4.5 秒检查一次远端版本，并在标签页长时间挂机回到前台时（间隔 ≥30 分钟）顺手复查。 */
export function installUpdateCheck(): void {
  let lastCheckAt = 0;
  const runIfDue = (minGapMs: number) => {
    const now = Date.now();
    if (now - lastCheckAt < minGapMs) return;
    lastCheckAt = now;
    void checkForUpdate(false);
  };
  const c = ctx();
  if (c.eventTypes?.APP_READY) {
    c.eventSource.on(c.eventTypes.APP_READY, () => setTimeout(() => runIfDue(5_000), 4500));
  }
  setTimeout(() => runIfDue(5_000), 25_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      runIfDue(30 * 60 * 1000);
    }
  });
}
