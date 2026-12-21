import { characterByAvatar } from '../../st/characterIndex';
import { cachedPreset, ensurePresetReady } from '../../st/presetSlots';
/**
 * 酒馆助手（JS-Slash-Runner）脚本：读、开关。
 *
 * 三组脚本：全局（所有聊天都跑）、预设带的、角色卡带的。每组有一个「允许运行」总开关，
 * 组里还可以有文件夹；一个脚本真正在跑 = 组允许 && 所在文件夹开着 && 它自己开着。
 *
 * 改法：
 * - 当前预设 / 当前卡 / 全局：用酒馆助手公开的 TavernHelper.updateScriptTreesWith 改脚本开关；
 *   组的总开关用它内部的 Pinia store（`<种类>_scripts`.enabled），改了马上生效，它自己会存。
 * - 别的预设：脚本开关直接写进那个预设文件（酒馆的 writePresetExtensionField），换到它时酒馆助手照常读；
 *   总开关是酒馆助手设置里的预设名单。
 * - 别的卡：只读（老卡的脚本可能是另一种存法，直接改容易写坏），总开关可以改（头像文件名名单）。
 */
import { signal } from '@preact/signals';
import { ctx, settings, toast, type Any } from '../../st/st';
import { cachedCardFacts } from '../cards/cards';

export type ThKind = 'global' | 'preset' | 'character';

export interface ThScript {
  type: 'script';
  id: string;
  name: string;
  enabled: boolean;
  info: string;
  /** 这个脚本在输入框上方放的按钮上的字 */
  buttons: string[];
  /** 脚本代码（用来猜有没有前端） */
  content: string;
}
export interface ThFolder {
  type: 'folder';
  id: string;
  name: string;
  enabled: boolean;
  scripts: ThScript[];
}
export type ThNode = ThScript | ThFolder;

/** 酒馆助手的脚本或开关变了就加一（界面跟着重画）。 */
export const thTick = signal(0);

function TH(): Any | null {
  return (window as unknown as { TavernHelper?: Any }).TavernHelper ?? null;
}

function pinia(): Any | null {
  try {
    return (document.getElementById('tavern_helper') as Any)?.__vue_app__?.config?.globalProperties?.$pinia ?? null;
  } catch {
    return null;
  }
}

function store(id: string): Any | null {
  return pinia()?._s?.get?.(id) ?? null;
}

/** 装了酒馆助手、并且能拿到它的脚本接口。 */
export function thInstalled(): boolean {
  return !!TH()?.getScriptTrees;
}

function toScript(s: Any): ThScript {
  // 仅截取前 64KB 供前端探测使用，避免在渲染时拷贝数 MB 的内联前端源码阻塞主线程
  const rawContent = typeof s?.content === 'string' ? s.content : '';
  return {
    type: 'script',
    id: String(s?.id ?? ''),
    name: String(s?.name ?? '（没有名字）'),
    enabled: !!s?.enabled,
    info: String(s?.info ?? ''),
    buttons: Array.isArray(s?.button?.buttons) && s?.button?.enabled !== false
      ? s.button.buttons.filter((b: Any) => b?.visible !== false && String(b?.name ?? '').trim()).map((b: Any) => String(b.name).trim())
      : [],
    content: rawContent.length > 65536 ? rawContent.slice(0, 65536) : rawContent,
  };
}

/** 轻量统计原始脚本数组个数，不构造对象也不拷贝脚本正文 */
function rawCountScripts(raw: unknown): number {
  if (!Array.isArray(raw)) return 0;
  let total = 0;
  for (const n of raw) {
    if (!n || typeof n !== 'object' || Array.isArray(n)) continue;
    if ((n as Any).type === 'folder') {
      total += Array.isArray((n as Any).scripts) ? (n as Any).scripts.length : 0;
    } else {
      total += 1;
    }
  }
  return total;
}

/** 酒馆助手的脚本树 → 我们用的样子。老格式（键值对数组）读不懂就当没有。 */
export function parseTrees(raw: unknown): ThNode[] {
  if (!Array.isArray(raw)) return [];
  const out: ThNode[] = [];
  for (const n of raw) {
    if (!n || typeof n !== 'object' || Array.isArray(n)) continue;
    const t = n as Any;
    if (t.type === 'folder') {
      out.push({ type: 'folder', id: String(t.id ?? ''), name: String(t.name ?? '文件夹'), enabled: !!t.enabled, scripts: (Array.isArray(t.scripts) ? t.scripts : []).map(toScript) });
    } else out.push(toScript(t));
  }
  return out;
}

export function countScripts(nodes: ThNode[]): number {
  return nodes.reduce((n, x) => n + (x.type === 'folder' ? x.scripts.length : 1), 0);
}

/** 在跑的脚本数（组允许时）。 */
export function countRunning(nodes: ThNode[], allowed: boolean): number {
  if (!allowed) return 0;
  return nodes.reduce((n, x) => n + (x.type === 'folder' ? (x.enabled ? x.scripts.filter((s) => s.enabled).length : 0) : x.enabled ? 1 : 0), 0);
}

function enabledLists(): { global: boolean; presets: string[]; characters: string[] } {
  const e = store('global_settings')?.settings?.script?.enabled;
  const fromSettings = ctx().extensionSettings?.tavern_helper?.script?.enabled;
  const src = e ?? fromSettings ?? {};
  return { global: src.global !== false, presets: [...(src.presets ?? [])].map(String), characters: [...(src.characters ?? [])].map(String) };
}

// ------------------------------------------------------- 现在的三组 ---

export interface ThGroup {
  kind: ThKind;
  /** 预设名 / 卡的头像文件名（全局为空） */
  key: string;
  /** 给人看的名字：预设名 / 卡名 */
  label: string;
  allowed: boolean;
  nodes: ThNode[];
  /** 能不能在这里开关单个脚本（别的卡不行） */
  editable: boolean;
}

/** 酒馆助手的预设脚本只认「对话补全」（OpenAI 那一类）的预设，不管现在用的是哪种 API。 */
export function oaiPresets(): Any | null {
  try { return ctx().getPresetManager?.('openai') ?? null; } catch { return null; }
}

function currentPreset(): string {
  try { return String(oaiPresets()?.getSelectedPresetName?.() ?? ''); } catch { return ''; }
}

function currentChar(): Any | null {
  const c = ctx();
  if (c.groupId) return null;
  const id = c.characterId;
  return id === undefined || id === null || id === '' ? null : c.characters?.[Number(id)] ?? null;
}

/** 全局、当前预设、当前卡这三组（没有脚本的组也返回，界面决定显不显示）。 */
export function currentGroups(only?: ThKind): ThGroup[] {
  void thTick.value;
  const th = TH();
  if (!th) return [];
  const lists = enabledLists();
  const read = (kind: ThKind) => { try { return parseTrees(th.getScriptTrees({ type: kind })); } catch { return []; } };
  const out: ThGroup[] = [];
  if (!only || only === 'global') out.push({ kind: 'global', key: '', label: '全局', allowed: store('global_scripts')?.enabled ?? lists.global, nodes: read('global'), editable: true });
  const preset = !only || only === 'preset' ? currentPreset() : '';
  if (preset) out.push({ kind: 'preset', key: preset, label: preset, allowed: store('preset_scripts')?.enabled ?? lists.presets.includes(preset), nodes: read('preset'), editable: true });
  const ch = !only || only === 'character' ? currentChar() : null;
  if (ch) out.push({ kind: 'character', key: String(ch.avatar), label: String(ch.name ?? ''), allowed: store('character_scripts')?.enabled ?? lists.characters.includes(String(ch.avatar)), nodes: read('character'), editable: true });
  return out;
}

// ------------------------------------------------------ 某个预设 / 某张卡 ---

// 提示只需数量，优先读取酒馆助手已计算的列表，避免复制脚本正文和变量。
export function runningPresetScriptCount(name: string): number {
  if (name === currentPreset()) {
    const running = store('preset_scripts')?.enabled_scripts;
    if (Array.isArray(running)) return running.length;
  }
  const group = presetGroup(name);
  return countRunning(group.nodes, group.allowed);
}

/** 某个预设带的脚本（是当前预设时读酒馆助手里的最新状态）。 */
export function presetGroup(name: string): ThGroup {
  void thTick.value;
  if (name === currentPreset()) {
    const g = currentGroups('preset')[0];
    if (g) return g;
  }
  let raw: unknown = [];
  try { raw = oaiPresets()?.readPresetExtensionField?.({ name, path: 'tavern_helper.scripts' }) ?? []; } catch { /* ignore */ }
  return { kind: 'preset', key: name, label: name, allowed: enabledLists().presets.includes(name), nodes: parseTrees(raw), editable: true };
}

/** 卡里存的脚本树。酒馆助手有时把 tavern_helper 存成 [键, 值] 数组，也认。 */
function cardScriptsRaw(ch: Any): unknown {
  const ext = ch?.data?.extensions ?? {};
  let th = ext.tavern_helper;
  if (Array.isArray(th)) { try { th = Object.fromEntries(th); } catch { th = null; } }
  return th?.scripts ?? ext.TavernHelper_scripts ?? [];
}

/** 某张卡带的脚本。不是正在聊的卡时只读。 */
export function cardGroup(avatar: string): ThGroup | null {
  void thTick.value;
  const ch = characterByAvatar(ctx(), avatar);
  if (!ch) return null;
  if (currentChar()?.avatar === avatar) {
    const g = currentGroups('character')[0];
    if (g) return g;
  }
  const raw = cardScriptsRaw(ch);
  return { kind: 'character', key: avatar, label: String(ch.name ?? ''), allowed: enabledLists().characters.includes(avatar), nodes: parseTrees(raw), editable: false };
}

/** 所有带脚本的预设（一次性读取底层预设表计数，零 DOM 查询与零源码拷贝）。 */
export function presetsWithScripts(): { name: string; count: number | null; allowed: boolean }[] {
  void thTick.value;
  const pm = oaiPresets();
  if (!pm) return [];
  let rawList: Any = null;
  try { rawList = pm.getPresetListRaw?.() ?? pm.getPresetList?.(); } catch { return []; }
  if (!rawList) return [];
  const presets: Any[] = Array.isArray(rawList.presets) ? rawList.presets : [];
  const pNames = rawList.preset_names ?? {};
  const selectedName = currentPreset();
  const entries: ReadonlyArray<readonly [string, number]> = Array.isArray(pNames)
    ? pNames.map((name, i) => [name, i] as const)
    : Object.entries(pNames);
  const allowed = new Set(enabledLists().presets);
  const out: { name: string; count: number | null; allowed: boolean }[] = [];
  for (const [name, i] of entries) {
    const body = name === selectedName && rawList.settings ? rawList.settings : cachedPreset(presets, i);
    const count = body ? rawCountScripts(body.extensions?.tavern_helper?.scripts) : null;
    out.push({ name, count, allowed: allowed.has(name) });
  }
  return out;
}

/** 所有带脚本的卡，浅加载的角色只读取已有计数。 */
export function cardsWithScripts(): { avatar: string; name: string; count: number; allowed: boolean }[] {
  void thTick.value;
  const allowed = new Set(enabledLists().characters);
  const facts = settings().cardFacts ?? {};
  const out: { avatar: string; name: string; count: number; allowed: boolean }[] = [];
  for (const ch of ctx().characters ?? []) {
    const count = ch.shallow ? cachedCardFacts(ch, facts)?.scripts ?? 0 : rawCountScripts(cardScriptsRaw(ch));
    if (count) out.push({ avatar: String(ch.avatar), name: String(ch.name ?? ''), count, allowed: allowed.has(String(ch.avatar)) });
  }
  return out;
}

// ------------------------------------------------------------- 开关 ---

function bump(): void {
  thTick.value++;
}

function toggleManyIn(trees: Any[], ids: Set<string>, on: boolean): Any[] {
  const toggle = (t: Any) => ids.has(String(t?.id ?? '')) && t?.enabled !== on ? { ...t, enabled: on } : t;
  return trees.map((t) => {
    if (t?.type !== 'folder' || ids.has(String(t.id ?? ''))) return toggle(t);
    const scripts = t.scripts ?? [];
    if (!scripts.some((s: Any) => ids.has(String(s?.id ?? '')) && s?.enabled !== on)) return t;
    return { ...t, scripts: scripts.map(toggle) };
  });
}

function isCurrentGroup(g: ThGroup): boolean {
  return (
    g.kind === 'global' ||
    (g.kind === 'preset' && g.key === currentPreset()) ||
    (g.kind === 'character' && g.key === String(currentChar()?.avatar ?? ''))
  );
}

/** 读取未截断的完整原始脚本正文（避免 `ThScript.content` 的 64KB 探测截断破坏前端脚本）。 */
export function readScriptTree(g: ThGroup): Any[] {
  let rawTrees: unknown = [];
  try {
    const th = TH();
    if (isCurrentGroup(g) && th?.getScriptTrees) {
      rawTrees = th.getScriptTrees({ type: g.kind });
    } else if (g.kind === 'preset') {
      rawTrees = oaiPresets()?.readPresetExtensionField?.({ name: g.key, path: 'tavern_helper.scripts' }) ?? [];
    } else if (g.kind === 'character') {
      const ch = (ctx().characters ?? []).find((x: Any) => x.avatar === g.key);
      rawTrees = ch ? cardScriptsRaw(ch) : [];
    }
  } catch {
    rawTrees = [];
  }
  return Array.isArray(rawTrees) ? rawTrees : [];
}

export function readFullScriptContent(g: ThGroup, id: string): string {
  const rawTrees = readScriptTree(g);
  for (const node of rawTrees) {
    if (!node || typeof node !== 'object') continue;
    if ((node as Any).type === 'folder' && Array.isArray((node as Any).scripts)) {
      const hit = (node as Any).scripts.find((s: Any) => String(s?.id ?? '') === id);
      if (hit) return typeof hit.content === 'string' ? hit.content : '';
    } else if (String((node as Any).id ?? '') === id) {
      return typeof (node as Any).content === 'string' ? (node as Any).content : '';
    }
  }
  return '';
}

async function mutateGroupTrees(g: ThGroup, updater: (trees: Any[]) => Any[]): Promise<boolean> {
  const th = TH();
  if (isCurrentGroup(g) && th?.updateScriptTreesWith) {
    try {
      await th.updateScriptTreesWith((trees: Any[]) => {
        if (!Array.isArray(trees)) throw new Error('无法读取脚本列表');
        return updater(trees);
      }, { type: g.kind });
      bump();
      return true;
    } catch (e) {
      console.error('[StarMap] updateScriptTreesWith failed', e);
      toast('error', `保存脚本失败：${(e as Error).message}`);
      return false;
    }
  }
  if (g.kind === 'preset') {
    const pm = oaiPresets();
    try {
      if (!pm?.readPresetExtensionField || !pm?.writePresetExtensionField) throw new Error('预设接口不可用');
      await ensurePresetReady(pm, g.key);
      const raw = pm.readPresetExtensionField({ name: g.key, path: 'tavern_helper.scripts' });
      if (raw != null && !Array.isArray(raw)) throw new Error('无法读取脚本列表');
      const base = raw ?? [];
      const next = updater(base);
      await pm.writePresetExtensionField({ name: g.key, path: 'tavern_helper.scripts', value: next });
      bump();
      return true;
    } catch (e) {
      console.error('[StarMap] saving preset scripts failed', e);
      toast('error', `没能保存到预设「${g.key}」。请再试一次。`);
      return false;
    }
  }
  toast('warning', '请先打开该角色卡后再编辑、新建或排序脚本。');
  return false;
}

/** 原子批量开启或停用多个脚本（单次写入，避免逐条触发竞态）。 */
export async function batchSetScriptsEnabled(g: ThGroup, ids: string[], on: boolean): Promise<boolean> {
  if (!ids.length) return false;
  const set = new Set(ids);
  return mutateGroupTrees(g, (trees) => toggleManyIn(trees, set, on));
}

/** 编辑单个脚本的名称、简介、完整脚本内容与所属文件夹（保留原按钮与数据字段）。 */
export async function updateScriptDetails(
  g: ThGroup,
  id: string,
  patch: { name: string; info: string; content: string; folderName?: string },
): Promise<boolean> {
  return mutateGroupTrees(g, (trees) => {
    let found: Any | null = null;
    let currentFolderName = '';
    const stripped: Any[] = [];

    for (const node of trees) {
      if (!node || typeof node !== 'object') continue;
      if (node.type === 'folder') {
        const scripts: Any[] = Array.isArray(node.scripts) ? node.scripts : [];
        const hit = scripts.find((s: Any) => String(s?.id ?? '') === id);
        if (hit) {
          found = hit;
          currentFolderName = String(node.name ?? '');
        }
        stripped.push(
          hit ? { ...node, scripts: scripts.filter((s: Any) => String(s?.id ?? '') !== id) } : node,
        );
      } else if (String(node.id ?? '') === id) {
        found = node;
      } else {
        stripped.push(node);
      }
    }
    if (!found) return trees;

    const updated = {
      ...found,
      name: patch.name.trim() || '（没有名字）',
      info: patch.info,
      content: patch.content,
    };
    const nextFolder = patch.folderName !== undefined ? patch.folderName.trim() : currentFolderName;

    // 文件夹没变时保持原位置不变，避免编辑后顺序跳动
    if (nextFolder === currentFolderName) {
      return trees.map((node) => {
        if (!node || typeof node !== 'object') return node;
        if (node.type === 'folder') {
          return {
            ...node,
            scripts: (node.scripts ?? []).map((s: Any) => (String(s?.id ?? '') === id ? updated : s)),
          };
        }
        return String(node.id ?? '') === id ? updated : node;
      });
    }

    if (!nextFolder) {
      return [...stripped, updated];
    }
    const targetIdx = stripped.findIndex((n) => n?.type === 'folder' && String(n.name ?? '').trim() === nextFolder);
    if (targetIdx >= 0) {
      return stripped.map((n, i) =>
        i === targetIdx ? { ...n, scripts: [...(n.scripts ?? []), updated] } : n,
      );
    }
    return [
      ...stripped,
      { type: 'folder', id: newId(), name: nextFolder, enabled: true, scripts: [updated] },
    ];
  });
}

/** 在指定脚本组中新建脚本。 */
export async function createScriptInGroup(
  g: ThGroup,
  data: { name: string; info: string; content: string; folderName?: string; enabled?: boolean },
): Promise<boolean> {
  const created = fileScript(
    { name: data.name.trim() || '新脚本', info: data.info, content: data.content },
    data.enabled ?? true,
  );
  const folderName = (data.folderName ?? '').trim();
  return mutateGroupTrees(g, (trees) => {
    if (!folderName) return [created, ...trees];
    const idx = trees.findIndex((n) => n?.type === 'folder' && String(n.name ?? '').trim() === folderName);
    if (idx >= 0) {
      return trees.map((n, i) => (i === idx ? { ...n, scripts: [created, ...(n.scripts ?? [])] } : n));
    }
    return [{ type: 'folder', id: newId(), name: folderName, enabled: true, scripts: [created] }, ...trees];
  });
}

/** 从指定脚本组中删除单个脚本。 */
export async function deleteScriptInGroup(g: ThGroup, id: string): Promise<boolean> {
  return deleteScriptsInGroup(g,[id]);
}

export async function moveScriptsToFolder(g:ThGroup, ids:string[], folder:string) {
  if(!g.editable || !ids.length)return false;
  const picked=new Set(ids);
  return mutateGroupTrees(g, trees=>{
    const moved:Any[]=[];
    function keep(script:Any) {
      if(!picked.has(String(script.id)))return true;
      moved.push(script);
      return false;
    }
    const next:Any[]=[];
    for(const node of trees){
      if(node.type==='folder')next.push({...node,scripts:node.scripts.filter(keep)});
      else if(keep(node))next.push(node);
    }
    if(moved.length!==picked.size)throw Error('脚本列表已变更，请重新选择');
    if(!folder)return [...next,...moved];
    const target=next.find(n=>n.type==='folder' && n.name===folder);
    if(target)target.scripts.push(...moved);
    else next.push({type:'folder',id:newId(),name:folder,enabled:true,scripts:moved});
    return next;
  });
}

export async function deleteScriptsInGroup(g: ThGroup, ids:string[]): Promise<boolean> {
  const picked = new Set(ids);
  return mutateGroupTrees(g, (trees) =>
    trees
      .filter((n) => !(n?.type !== 'folder' && picked.has(String(n?.id ?? ''))))
      .map((n) =>
        n?.type === 'folder'
          ? { ...n, scripts: (n.scripts ?? []).filter((s: Any) => !picked.has(String(s?.id ?? ''))) }
          : n,
      ),
  );
}

/** 在所属列表（根目录或所在文件夹）内将脚本上移或下移一位。 */
export async function moveScriptInGroup(g: ThGroup, id: string, dir: -1 | 1): Promise<boolean> {
  return mutateGroupTrees(g, (trees) => {
    const rootIdx = trees.findIndex((n) => n?.type !== 'folder' && String(n?.id ?? '') === id);
    if (rootIdx >= 0) {
      const target = rootIdx + dir;
      if (target < 0 || target >= trees.length) return trees;
      const next = [...trees];
      const [moved] = next.splice(rootIdx, 1);
      next.splice(target, 0, moved);
      return next;
    }
    return trees.map((n) => {
      if (n?.type !== 'folder' || !Array.isArray(n.scripts)) return n;
      const idx = n.scripts.findIndex((s: Any) => String(s?.id ?? '') === id);
      if (idx < 0) return n;
      const target = idx + dir;
      if (target < 0 || target >= n.scripts.length) return n;
      const scripts = [...n.scripts];
      const [moved] = scripts.splice(idx, 1);
      scripts.splice(target, 0, moved);
      return { ...n, scripts };
    });
  });
}

/** 一整组「允许运行」。 */
export function setGroupAllowed(g: ThGroup, on: boolean): void {
  const isCurrent = g.kind === 'global' || (g.kind === 'preset' && g.key === currentPreset()) || (g.kind === 'character' && g.key === String(currentChar()?.avatar ?? ''));
  const s = store(`${g.kind}_scripts`);
  if (isCurrent && s) {
    s.enabled = on;
  } else {
    const gs = store('global_settings')?.settings?.script?.enabled;
    const list: string[] | undefined = g.kind === 'preset' ? gs?.presets : g.kind === 'character' ? gs?.characters : undefined;
    if (!list) { toast('warning', '酒馆助手还没加载好，请过一会儿再试。'); bump(); return; }
    const i = list.indexOf(g.key);
    if (on && i < 0) list.push(g.key);
    if (!on && i >= 0) list.splice(i, 1);
  }
  bump();
}

/** 一个脚本或一个文件夹。 */
export async function setNodeEnabled(g: ThGroup, id: string, on: boolean): Promise<void> {
  await batchSetScriptsEnabled(g, [id], on);
}

function newId(): string {
  try { return crypto.randomUUID(); } catch { /* 不是 https 时没有 */ }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16); });
}

/** 文件里的一个脚本 → 酒馆助手的脚本（旧格式 name + content + buttons 也认）。 */
function fileScript(x: Any, run: boolean): Any {
  if (x?.type === 'script') return { ...x, id: newId(), enabled: run };
  return {
    type: 'script', id: newId(), enabled: run, name: String(x?.name ?? '脚本'), content: String(x?.content ?? ''), info: String(x?.info ?? ''),
    button: { enabled: true, buttons: Array.isArray(x?.buttons) ? x.buttons : [] }, data: x?.data ?? {}, export_with: { data: true, button: true },
  };
}

function importedScriptNodes(list: Any[], run: boolean): Any[] {
  return list.map((x) => (x?.type === 'folder'
    ? { ...x, id: newId(), enabled: run, scripts: (Array.isArray(x.scripts) ? x.scripts : []).map((y: Any) => fileScript(y, run)) }
    : fileScript(x, run)));
}

export async function appendGroupScripts(g: ThGroup, list: Any[], folderName?:string): Promise<boolean> {
  if (!g.editable || !list.length) return false;
  // 新文件夹内所有脚本都关闭，文件夹本身放行，方便直接开启其中一条。
  const nodes = importedScriptNodes(list, false);
  for (const node of nodes) if (node.type === 'folder') node.enabled = true;
  return mutateGroupTrees(g, trees => {
    if(!folderName)return [...trees,...nodes];
    const index=trees.findIndex(n=>n.type==='folder' && n.name===folderName);
    if(index<0)throw Error('文件夹已变更，请重新选择。');
    const scripts=nodes.flatMap(n=>n.type==='folder'?n.scripts:[n]);
    return trees.map((n,i)=>i===index ? {...n,scripts:[...n.scripts,...scripts]} : n);
  });
}

/**
 * 「导入文件」里的酒馆助手脚本：放进全局脚本，和酒馆助手自己导入一样换新的 id。
 * `run` 为 false 时先关着（酒馆助手自己导入也是先关着）。返回脚本名，没导进去返回 null。
 */
export async function importThScripts(raw: unknown, run: boolean): Promise<string | null> {
  const th = TH();
  if (!th?.updateScriptTreesWith) {
    toast('error', '脚本没有导入。请先安装酒馆助手插件。', '导入');
    return null;
  }
  const nodes = importedScriptNodes(Array.isArray(raw) ? raw : [raw], run);
  if (!nodes.length) return null;
  await th.updateScriptTreesWith((trees: Any[]) => [...trees, ...nodes], { type: 'global' });
  if (run && store('global_scripts')?.enabled === false) toast('warning', '脚本已导入，但还不会运行，因为酒馆助手的全局脚本没有打开。请到「全局工具箱 › 脚本」里打开。', '导入', { timeOut: 10000 });
  bump();
  return nodes.map((n) => n.name).join('、');
}

let watching = false;

/** 跟着酒馆助手自己的改动（在它的面板里拨开关、换预设、换卡）刷新。 */
export function installThWatch(tries = 0): void {
  if (watching) return;
  const ids = ['global_settings', 'preset_settings', 'character_setttings', 'character_settings', 'global_scripts', 'preset_scripts', 'character_scripts'];
  const stores = ids.map(store).filter(Boolean);
  if (!stores.length) {
    if (tries < 30) setTimeout(() => installThWatch(tries + 1), 2000);
    return;
  }
  watching = true;
  let queued = false;
  const later = () => { if (queued) return; queued = true; setTimeout(() => { queued = false; bump(); }, 200); };
  for (const s of stores) { try { s.$subscribe?.(later, { detached: true }); } catch { /* ignore */ } }
  const c = ctx();
  for (const ev of [c.eventTypes?.CHAT_CHANGED, c.eventTypes?.OAI_PRESET_CHANGED_AFTER, c.eventTypes?.SETTINGS_UPDATED]) if (ev) c.eventSource.on(ev, later);
}
