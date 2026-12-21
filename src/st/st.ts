/**
 * Thin bridge to SillyTavern. Everything that touches ST internals lives here so
 * the rest of the code can stay testable and survive ST updates more easily.
 *
 * Two access paths:
 * - `SillyTavern.getContext()`: the stable public API.
 * - Dynamic imports of ST's own modules (/scripts/*.js). The browser module cache
 *   gives us the same live module instances ST uses (e.g. promptManager, selected_world_info).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import type { BgShade } from '../core/bgShade';
import { SIDE_EFFECT_MACRO } from '../core/macros';
import type { CardRecord, ModelChoice, RegexOwner, SourceRecord } from '../core/cards';
import type { RosterCharacterEntry } from '../core/charRoster';
import type { ChatSaveNote } from '../core/chatNotes';
import type { LookProfile, ThemeStudioSyncSnapshot } from '../core/lookProfile';
import type { MvuSnapshotRecord } from '../core/mvu';
import type { MemoItem, QuoteMarkItem } from '../core/notebook';
import type { PersonaWeaverConfig } from '../core/personaWeaver';
import type { OrbitGlobalConfig } from '../core/orbit';
import type { StarMemConfig } from '../core/starmem';
import type { GlobalTabPrefs } from '../core/tabPrefs';
import type { AvatarRotation } from '../core/avatarRotation';
import { APP_NAME } from '../core/name';

export type Any = any;

declare global {
  interface Window {
    SillyTavern?: { getContext: () => Any };
    toastr?: Any;
    jQuery?: Any;
  }
}

export function ctx(): Any {
  const st = window.SillyTavern;
  if (!st) throw new Error('SillyTavern context not available');
  return st.getContext();
}

const moduleCache = new Map<string, Promise<Any>>();

/** Import one of ST's modules by its public URL, e.g. '/scripts/openai.js'. Returns null if it fails. */
export async function stModule(url: string): Promise<Any | null> {
  if (!moduleCache.has(url)) {
    moduleCache.set(url, import(/* @vite-ignore */ url).catch((e) => {
      console.warn('[StarMap] failed to import', url, e);
      return null;
    }));
  }
  return moduleCache.get(url)!;
}

/**
 * 打开群聊（`chatId`：这个群的哪段聊天，不给就是它上次那段）。
 * 酒馆的 openGroupChat 只在已经选中这个群时换聊天，不会选中群，所以先用 openGroupById 选中群。
 */
export async function openGroup(groupId: string, chatId?: string): Promise<void> {
  if (!canSwitchChat('group')) return;
  const c = ctx();
  if (String(c.groupId ?? '') !== groupId) {
    const gc = await stModule('/scripts/group-chats.js');
    if (typeof gc?.openGroupById !== 'function') throw new Error('没找到酒馆打开群聊的功能');
    await gc.openGroupById(groupId);
  }
  // 酒馆没换过去（正在存档等）：不能接着换聊天，不然会把这个群的聊天开到别处
  if (String(ctx().groupId ?? '') !== groupId) return;
  const g = ctx().groups?.find((x: Any) => String(x.id) === groupId);
  if (chatId && g && g.chat_id !== chatId) await ctx().openGroupChat(groupId, chatId);
}

export const ST_MODULES = {
  openai: '/scripts/openai.js',
  worldInfo: '/scripts/world-info.js',
  extensions: '/scripts/extensions.js',
  regexEngine: '/scripts/extensions/regex/engine.js',
  powerUser: '/scripts/power-user.js',
  personas: '/scripts/personas.js',
} as const;

/** Preload modules once so later synchronous reads have them. */
export const loaded: { openai?: Any; worldInfo?: Any; extensions?: Any; regexEngine?: Any; personas?: Any } = {};

export async function preloadModules(): Promise<void> {
  const [openai, worldInfo, extensions, regexEngine, personas] = await Promise.all([
    stModule(ST_MODULES.openai),
    stModule(ST_MODULES.worldInfo),
    stModule(ST_MODULES.extensions),
    stModule(ST_MODULES.regexEngine),
    stModule(ST_MODULES.personas),
  ]);
  Object.assign(loaded, { openai, worldInfo, extensions, regexEngine, personas });
}

export function currentCharacter(): Any | null {
  const c = ctx();
  if (c.groupId) return null;
  const id = c.characterId;
  if (id === undefined || id === null || id === '') return null;
  return c.characters?.[Number(id)] ?? null;
}

/** ST uses the avatar file name without extension as a key for per-character lore (charLore). */
export function charaFileName(avatar: string | undefined): string {
  return (avatar ?? '').replace(/\.[^/.]+$/, '');
}

export interface ChatTask {
  id: string;
  avatar: string;
  chatId: string;
  state: 'running' | 'completed' | 'failed';
  unread: boolean;
}

interface ChatTaskHost {
  switchState(): 'idle' | 'saving' | 'editing' | 'managed' | 'busy';
  subscribe(listener: (tasks: readonly ChatTask[]) => void): () => void;
}

let taskHost: ChatTaskHost | undefined;

export async function watchChatTasks(listener: (tasks: readonly ChatTask[]) => void): Promise<void> {
  const host = (globalThis as { __ASTRA_HOST__?: {
    hasCapability(feature: string): boolean;
    getChatTasks(): Promise<ChatTaskHost>;
  } }).__ASTRA_HOST__;
  if (!host?.hasCapability('chat-tasks')) return;
  taskHost = await host.getChatTasks();
  taskHost.subscribe(listener);
}

/** 只有宿主已接手的单聊可以边生成边切换到其他单聊。 */
export function canSwitchChat(target: 'single' | 'group'): boolean {
  if (taskHost) {
    const state = taskHost.switchState();
    if (state === 'idle' || (state === 'managed' && target === 'single')) return true;
    if (state === 'editing') toast('info', '请先保存或取消正在编辑的消息。');
    else if (state === 'saving') toast('info', '正在保存聊天，请稍后再切换。');
    else if (state === 'managed') toast('info', '回复生成中，暂时只能切换到其他单聊。');
    else toast('info', '回复还在生成，请稍后再切换聊天。');
    return false;
  }
  const stop = document.getElementById('mes_stop');
  if (!stop || getComputedStyle(stop).display === 'none') return true;
  toast('info', '回复还在生成，写完才能换聊天。想马上换，先点停止。');
  return false;
}

export function chatBusy(): boolean {
  if (document.querySelector('#chat .edit_textarea')) return true;
  const stop = document.getElementById('mes_stop');
  return !!stop && getComputedStyle(stop).display !== 'none';
}

let reloadWaiting = false;
let redrawInFlight = false;
let redrawQueued = false;
let reloadDebounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 用内存里的聊天把消息重画一遍（让正则的显示效果马上生效）。不从磁盘重新读：
 * 酒馆重新读聊天时如果网络断一下，会把存档覆盖成只剩开场白（见 chatGuard.ts），也会取消还没到点的自动保存。
 * 串行化保护：避免连点多个开关时两次 printMessages 并发互相清空 DOM 造成屏幕连闪。
 */
async function redrawChat(): Promise<void> {
  if (redrawInFlight) {
    redrawQueued = true;
    return;
  }
  redrawInFlight = true;
  try {
    do {
      redrawQueued = false;
      const c = ctx();
      if (typeof c.printMessages === 'function') {
        // 先把现在的消息和「显示更多消息」都拿掉再画：点过「显示更多」时，前面多出来的消息不会被重画，按钮还会跑到中间
        document.querySelectorAll('#chat > .mes, #show_more_messages').forEach((el) => el.remove());
        await c.printMessages();
        // 告诉插件消息重新画过了：酒馆助手收到这个会把前端（状态栏、小手机这类）重新画出来。
        // 用的是酒馆点「显示更多消息」时发的事件；不发「这条消息画好了」，免得自动朗读这类插件当成新消息
        if (c.eventTypes?.MORE_MESSAGES_LOADED) await c.eventSource?.emit(c.eventTypes.MORE_MESSAGES_LOADED);
      } else {
        await c.reloadCurrentChat();
      }
    } while (redrawQueued);
  } finally {
    redrawInFlight = false;
  }
}

/**
 * 重画当前聊天的消息。正在生成或编辑时先不画：重画会把还没存下的回复、没保存的编辑冲掉。
 * 等结束后再画，并告诉玩家一声。
 */
export async function reloadChatSafe(): Promise<void> {
  const c = ctx();
  const id = c.getCurrentChatId?.();
  if (!id) return;
  if (!chatBusy()) { await redrawChat(); return; }
  if (reloadWaiting) return;
  reloadWaiting = true;
  toast('info', '刚才的改动要刷新聊天才能看到。等这条回复生成完或编辑保存后，会自动刷新。');
  try {
    while (chatBusy()) await new Promise((r) => setTimeout(r, 1000));
    if (ctx().getCurrentChatId?.() === id) await redrawChat();
  } finally {
    reloadWaiting = false;
  }
}

/**
 * 防抖合并重画：连续开关多条正则或思考折叠时，等停手后再统一重画一次聊天，避免连闪两次。
 */
export function scheduleReloadChatSafe(delayMs = 500): void {
  if (reloadDebounceTimer) clearTimeout(reloadDebounceTimer);
  reloadDebounceTimer = setTimeout(() => {
    reloadDebounceTimer = null;
    void reloadChatSafe();
  }, delayMs);
}

/** 带 {{setvar}}、{{random}} 这类宏的文字不替换（见 core/macros.ts）。 */
export function substitute(text: string): string {
  if (SIDE_EFFECT_MACRO.test(text)) return text;
  try {
    return ctx().substituteParams(text);
  } catch {
    return text;
  }
}

export async function runSlash(command: string): Promise<void> {
  const c = ctx();
  if (typeof c.executeSlashCommandsWithOptions === 'function') {
    await c.executeSlashCommandsWithOptions(command, { handleParserErrors: true, handleExecutionErrors: true });
  } else {
    await c.executeSlashCommands(command);
  }
}

/** Quote a value for STscript unnamed/named arguments. */
export function slashQuote(v: string): string {
  return `"${v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export { APP_NAME };

export function toast(kind: 'info' | 'success' | 'warning' | 'error', msg: string, title = APP_NAME, opts: Any = {}): void {
  window.toastr?.[kind]?.(msg, title, { closeButton: true, ...opts });
}

/** Escape text for HTML. ST's Popup renders its content as HTML, and names come from imported files. */
export function escHtml(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

// 公共弹窗只在此处与酒馆对接。优先用上下文，兼容仅提供 callGenericPopup 或模块的宿主。
// 调用后即使抛错也不再弹第二次，不把关闭、未知返回值或接口故障当成许可。
async function tavernPopup(
  kind: 'confirm' | 'input', title: string, html: string,
  options: { okButton: string; cancelButton: string | boolean; leftAlign?: boolean; placeholder?: string; rows?: number },
  value = '', host?: Any,
): Promise<unknown> {
  try {
    const c = host ?? ctx();
    const api = typeof c.Popup?.show?.[kind] === 'function' || typeof c.callGenericPopup === 'function'
      ? c : await stModule('/scripts/popup.js');
    const heading = escHtml(title);
    if (typeof api?.Popup?.show?.[kind] === 'function') {
      return kind === 'input'
        ? await api.Popup.show.input(heading, html, value, options)
        : await api.Popup.show.confirm(heading, html, options);
    }
    if (typeof api?.callGenericPopup === 'function') {
      const type = kind === 'input' ? (api.POPUP_TYPE?.INPUT ?? 3) : (api.POPUP_TYPE?.CONFIRM ?? 2);
      return await api.callGenericPopup(heading ? `<h3>${heading}</h3>${html}` : html, type, value, options);
    }
    throw new Error('Popup unavailable');
  } catch (error) {
    console.warn('[StarMap] 无法打开酒馆弹窗', error);
    if (typeof window !== 'undefined') toast('warning', '酒馆弹窗暂时不可用，已取消本次操作。');
    return null;
  }
}

function popupChoice(value: unknown): boolean | null {
  if (value === 1 || value === true) return true;
  if (value === 0 || value === false) return false;
  return null;
}

/** 只有明确按下第二个按钮才返回 false。关闭、Esc 和失败返回 null。 */
export async function chooseText(title: string, text: string, ok: string, cancel: string, host?: Any): Promise<boolean | null> {
  const html = text ? `<span class="stm-confirm-message">${escHtml(text)}</span>` : '';
  return popupChoice(await tavernPopup('confirm', title, html, { okButton: ok, cancelButton: cancel }, '', host));
}

export async function confirmBox(title: string, text: string, note: string, ok: string): Promise<boolean> {
  const html = `<div class="stn-confirm"><p>${escHtml(text)}</p><small>${escHtml(note)}</small></div>`;
  return popupChoice(await tavernPopup('confirm', title, html, { okButton: ok, cancelButton: true, leftAlign: true })) === true;
}

/** 按钮写会发生什么（「删除」「更新」），只有明确同意才继续。 */
export async function confirmText(title: string, text: string, ok: string, cancel = '取消'): Promise<boolean> {
  return (await chooseText(title, text, ok, cancel)) === true;
}

/** 取消返回 null。衣柜需要保留原始文本，由各调用方决定是否去掉空格。 */
export async function askText(
  title: string, value: string, ok: string,
  { subtitle = '', placeholder = '', trim = true } = {},
): Promise<string | null> {
  const r = await tavernPopup('input', title, escHtml(subtitle), { okButton: ok, cancelButton: '取消', placeholder, rows: 1 }, value);
  return typeof r === 'string' ? (trim ? r.trim() : r) : null;
}

/**
 * Whether Tavern Helper (酒馆助手) runs this character's own scripts. TH ≤4.3 keyed the list by
 * character name; TH 4.12 keys it by avatar file name (e.g. "回响之城.png"). Accept both.
 */
export function thCharacterScriptsEnabled(es: Any, char: Any): boolean {
  const list: unknown[] = es?.tavern_helper?.script?.enabled?.characters ?? [];
  return !!char && (list.includes(char.avatar) || list.includes(char.name));
}

const SETTINGS_KEY = 'starmap_tools';

export interface AppearanceAnchor {
  name: string;
  /** 主体标签，例如 '1girl' / '1boy' */
  subjectTag: string;
  /** 固定外貌特征（英文 Tag，逗号分隔） */
  tags: string;
  /** 可选常驻服装特征 */
  outfitTags?: string;
  /** 该角色专属负面词 */
  negativeTags?: string;
  enabled?: boolean;
  updatedAt: string;
}

export interface StyleBoundVibeParam {
  /** 该画师串下此 Vibe 的专属参考强度 [0, 1] */
  strength: number;
  /** 该画师串下此 Vibe 的专属信息提取度 [0.01, 1] */
  infoExtracted?: number;
}

export interface StyleBoundRecipe {
  sampler?: string;
  steps?: number;
  cfgScale?: number;
  directorModeId?: string;
  vibeGroup?: string;
  /** 直接勾选绑定的单张/多张 Vibe ID（与 VibeItem.boundStyleId 双向互通） */
  vibeIds?: string[];
  /** 每张绑定 Vibe 在该画师串下的独立参数快照（切换画师串时同时切换 Vibe 种类与每张 Vibe 的强度/提取度） */
  vibeParams?: Record<string, StyleBoundVibeParam>;
  /** 该画师串专属的多张 Vibe 强度归一化开关 */
  normalizeVibeStrength?: boolean;
}

export interface StylePreset {
  /** 首次加入本地画风库的时间，旧记录按原库顺序排列。 */
  addedAt?: number;
  id: string;
  /** Stable upstream reference, independent of local renaming and copy IDs. */
  catalogRef?: string;
  name: string;
  /** 给人看的简明中文风格说明（展示在卡片副标题，避免糊一脸英文 Tag） */
  descZh?: string;
  prefixTags: string;
  suffixTags?: string;
  negativeTags: string;
  previewPath?: string;
  /** 自由分类标签（如 `厚涂`、`平涂`、`水彩`、`漫画`、`光影`） */
  tags?: string[];
  /** 可选绑定专属配方：切到此画风时自动联动切换采样、步数、CFG、导演分镜模式或同名 Vibe 分组 */
  boundRecipe?: StyleBoundRecipe;
  source?: 'builtin' | 'custom' | 'baibai' | 'chatu8' | 'gpt';
  updatedAt: string;
}

export interface VibeItem {
  id: string;
  name: string;
  /** 数据文件路径：`/user/files/stn-vibe-xxx.json` 或本地回退 `idb:xxx` */
  dataPath: string;
  /** 列表卡片即刻展示的轻量缩略图地址或 Data URL */
  thumbnailPath?: string;
  /** 已具备编码的 `vibeModelKey` 列表（如 `['v4-5full', 'v4full']`） */
  modelKeys: string[];
  /** 是否包含原始参考图（支持 NAI V3 或跨模型补编码） */
  hasImage: boolean;
  /** 内容指纹（用于柏宝绘 / 智绘姬 / 文件导入自动去重） */
  fingerprint: string;
  /** 参考强度 `[0, 1]`，默认 `0.6` */
  strength: number;
  /** 信息提取度 `[0.01, 1]`，默认 `1` */
  infoExtracted?: number;
  /** 可选分组名（保留智绘姬 `vibeGroups` 与柏宝绘分组） */
  group?: string;
  /** 可选绑定的画师串/画风预设 ID（与 StylePreset.boundRecipe.vibeIds 双向互通） */
  boundStyleId?: string;
  source?: 'upload' | 'naiv4vibe' | 'baibai' | 'chatu8';
  /** 首次创建或导入时间（ISO 字符串，用于固定卡片展示顺序，避免调参更新 `updatedAt` 时卡片跳到首位） */
  createdAt?: string;
  updatedAt: string;
}

export type IllustBackendId = 'novelai' | 'sdwebui' | 'comfyui' | 'openai';

export type IllustOrientationMode = 'auto' | 'portrait' | 'landscape';
export type IllustDisplaySize = 'small' | 'medium' | 'large' | 'full';
export type IllustWideFitMode = 'compact' | 'ambient' | 'full-width' | 'cover' | 'stretch';
export type NaiUcPresetId = 'heavy' | 'light' | 'human_focus' | 'none';

/** 玩家在星港内自建保存的整套生图方案（一键切换通道、模型、采样、尺寸、画风与 Vibe） */
export interface IllustPresetProfile {
  id: string;
  name: string;
  backend: IllustBackendId;
  activeStyleId: string;
  orientationMode: IllustOrientationMode;
  portraitWidth: number;
  portraitHeight: number;
  landscapeWidth: number;
  landscapeHeight: number;
  steps: number;
  cfgScale: number;
  sampler: string;
  seed: number;
  naiApiRef?: string;
  naiMode?: 'st-proxy' | 'direct';
  naiApiUrl?: string;
  naiModel?: string;
  naiVarietyBoost?: boolean;
  naiUseCharPrompts?: boolean;
  naiNaturalLanguage?: boolean;
  naiCfgRescale?: number;
  naiNoiseSchedule?: string;
  naiQualityToggle?: boolean;
  naiUcPreset?: NaiUcPresetId;
  activeVibeIds?: string[];
  oaiApiRef?: string;
  oaiApiUrl?: string;
  oaiModel?: string;
  oaiProtocol?: 'auto' | 'images' | 'chat';
  oaiSizeMode?: 'square' | 'auto-gpt' | 'auto-dalle' | 'custom';
  oaiQuality?: string;
  oaiPromptMode?: 'auto' | 'natural' | 'tags';
  sdApiUrl?: string;
  sdMode?: 'st-proxy' | 'direct';
  sdModel?: string;
  comfyApiUrl?: string;
  extraPositiveTags?: string;
  extraNegativeTags?: string;
  directorCustomPrompt?: string;
  directorModeId?: string;
  enableJailbreak?: boolean;
  jailbreakPrompt?: string;
  enableNaiSpec?: boolean;
  naiSpecPrompt?: string;
  enableNaiThinking?: boolean;
  naiThinkingPrompt?: string;
  updatedAt: string;
}

export type DirectorPresetMode = 'independent' | 'current-preset' | 'named-preset';

export interface IllustConfig {
  sceneSettings?: import('../core/sceneRules').SceneSettings;
  enabled: boolean;
  autoGenerate: boolean;
  /** 手动临时暂停自动生图（保持 autoGenerate 开启状态，但收到新回复时暂不自动触发，一键即可恢复） */
  autoGeneratePaused?: boolean;
  autoDirectorThinking?: boolean;
  trackOutfits?: boolean;
  placement: 'inline' | 'bottom';
  backend: IllustBackendId;
  activeStyleId: string;
  directorSource: 'st' | 'custom';
  /** 导演提示词组装方式：independent = 星绘独立分层组装（省 Token 且命中前缀缓存）；current-preset = 使用酒馆当前对话预设；named-preset = 使用指定酒馆对话预设 */
  directorPresetMode?: DirectorPresetMode;
  /** 当 directorPresetMode === 'named-preset' 时选用的酒馆对话预设名称 */
  directorPresetName?: string;
  directorApiRef?: string;
  directorModelOverride?: string;
  directorApiUrl: string;
  directorApiKey: string;
  directorModel: string;
  /** 导演推理模型思考强度（reasoning_effort，如 '' 自动不传 / 'low' / 'medium' / 'high'；非空时走 custom_include_body 绕过酒馆白名单透传） */
  directorReasoningEffort?: string;
  /** 导演请求是否启用 SSE 流式接收（默认 false；部分中转站长思考请求需开启流式防网关超时） */
  directorStream?: boolean;
  /** 导演请求采样温度（默认 1.0，对齐柏宝绘与 DeepSeek 思考模型推荐值） */
  directorTemperature?: number;
  /** 当前生效导演副 API 的自定义请求头（支持每行 Key: Value 或 JSON 对象） */
  directorCustomHeaders?: string;
  /** 当前生效导演副 API 的附加请求体（标准 JSON 对象，如 {"route":"go"}） */
  directorCustomBody?: string;
  /** 当前生效导演副 API 是否合并 System 与 User 为严格交替轮次 */
  directorMergeSystemUser?: boolean;
  /** 导演副 API · ToolCall 工具包裹与末尾多角色预填传输层配置 */
  directorTransport?: import('../core/directorTransport').DirectorTransportConfig;
  orientationMode: IllustOrientationMode;
  portraitWidth: number;
  portraitHeight: number;
  landscapeWidth: number;
  landscapeHeight: number;
  displaySize: IllustDisplaySize;
  /** 宽屏聊天栏内插图横向排布与填满方式：compact=默认520px卡片 / ambient=满宽流光虚化底 / full-width=全宽原比例放大 / cover=满宽CG裁切填满 / stretch=满宽强制横向拉伸 */
  wideFitMode?: IllustWideFitMode;
  /** 画师串预设库视图模式：九宫格画廊 (grid) / 紧凑列表 (list) */
  styleViewMode?: 'grid' | 'list';
  autoCollapse: boolean;
  useBaiBaiBook: boolean;
  /** 快捷下载按钮是否默认执行三层去元数据纯净下载（防晒图被扒画师串与隐写参数） */
  cleanDownloadByDefault?: boolean;
  /** 单楼最少生成插图张数（0 = 允许平淡过渡楼层自动跳过不出图；手动点击与划线生图保底至少 1 张） */
  minImages?: number;
  /** 单楼最多生成插图张数（>= 1 不设硬上限，导演按不同高光场景拆解，不凑数） */
  maxImages?: number;
  /** 多图并发出图路数（1 ~ 4，默认 1；配合 1.5s 错峰闸门与 429 自动退避重试） */
  concurrency?: number;
  width: number;
  height: number;
  steps: number;
  cfgScale: number;
  sampler: string;
  seed: number;
  /** 全局发送偏好，切换接入点或角色方案时保持不变。naiMode 仅保留旧版接入点信息。 */
  naiTransport: 'auto' | 'server' | 'direct';
  /** 只存连接引用，连接库的密钥不写入星绘。 */
  naiApiRef?: string;
  naiMode: 'st-proxy' | 'direct';
  naiApiUrl: string;
  naiApiKey: string;
  naiModel: string;
  naiSmea: boolean;
  naiDyn: boolean;
  naiVarietyBoost: boolean;
  naiUseCharPrompts: boolean;
  naiNaturalLanguage: boolean;
  naiCfgRescale: number;
  naiNoiseSchedule: string;
  /** 当前启用叠加的 NovelAI Vibe ID 列表（顺序即叠加顺序） */
  activeVibeIds?: string[];
  /** 多张 Vibe 强度之和超过 1 时是否自动按比例归一化 */
  naiNormalizeVibeStrength?: boolean;
  /** 上传图片编码 Vibe 或导入 .naiv4vibe 时，是否自动从原图元数据提取/按同名匹配画师串并建立绑定（默认 true） */
  vibeAutoBindOnImport?: boolean;
  /** 点选已绑画师串的 Vibe 或切换已绑 Vibe 的画风预设时，是否自动联动切换另一侧（默认 true；false 时由按钮手动套用） */
  vibeAutoApplyBoundStyle?: boolean;
  /** 调整已绑定到当前画师串的 Vibe 强度/提取度时，是否自动将新参数同步保存到当前画师串（默认 true；false 时需点按钮手动覆盖保存） */
  vibeAutoSyncParamsToStyle?: boolean;
  baibaiImportedAt?: string;
  chatu8ImportedAt?: string;
  /** 是否在启动与切换聊天时自动跟随读取柏宝绘（画师串 / 角色库 / 本聊天角色）；false 时只在手动点同步时读取 */
  baibaiAutoSync?: boolean;
  /** 生图导演用的已保存 LLM 渠道（OpenAI 兼容），可一键切换 */
  directorChannels?: Array<{
    id: string;
    /** 从连接库选用时保留来源 ID；旧版和星绘私有渠道没有此字段。 */
    vaultEntryId?: string;
    /** 仅明确选择后才跟随，旧 vaultEntryId 仍是独立副本的来源记录。 */
    vaultRef?: string;
    modelOverride?: string;
    name: string;
    url: string;
    key: string;
    model: string;
    reasoningEffort?: string;
    stream?: boolean;
    temperature?: number;
    customHeaders?: string;
    customBody?: string;
    mergeSystemUser?: boolean;
    presetMode?: DirectorPresetMode;
    presetName?: string;
  }>;
  /** 当前选中的生图导演渠道 ID */
  activeDirectorChannelId?: string;
  sdMode: 'st-proxy' | 'direct';
  sdApiUrl: string;
  sdAuth: string;
  sdModel: string;
  sdScheduler: string;
  comfyApiUrl: string;
  comfyWorkflowJson: string;
  oaiApiRef?: string;
  oaiApiUrl: string;
  oaiApiKey: string;
  oaiModel: string;
  oaiProtocol?: 'auto' | 'images' | 'chat';
  oaiSizeMode?: 'square' | 'auto-gpt' | 'auto-dalle' | 'custom';
  oaiQuality?: string;
  oaiResolution?: string;
  oaiResponseFormat?: 'auto' | 'url' | 'b64_json' | 'none';
  oaiPromptMode?: 'auto' | 'natural' | 'tags';
  /** 新登场具名人物是否由 AI 导演在首次出图时自动提取五官特征建档锁脸（默认开启） */
  autoLockCharacters?: boolean;
  /** 对话式生图接口（`/chat/completions` 等多模态模型）下是否自动附带出镜角色的锁脸参考图（不支持时自动回退纯文本锁脸） */
  oaiSendRefImages?: boolean;
  /** 当前选中的星港自建整套生图方案 ID */
  activeProfileId?: string;
  /** NovelAI 官方质量词自动附加开关（默认开启，对齐官网 Add Quality Tags） */
  naiQualityToggle?: boolean;
  /** NovelAI 官方负面词预设档位（重度防崩 / 轻度 / 人体强化 / 关闭） */
  naiUcPreset?: NaiUcPresetId;
  /** NovelAI V4.5 / V5 精准参考（Precise Reference）垫图总开关（自动将本幕出镜角色的锁脸参考图按官方协议裁切垫图发送） */
  naiPreciseRefEnabled?: boolean;
  /** NovelAI 精准参考锁定维度（character / character&style / style / costume） */
  naiPreciseRefType?: import('../core/naiPreciseRef').NaiPreciseRefType;
  /** NovelAI V5 精准参考是否同时优先保留参考图原服装（默认 false，仅锁五官允许随剧情换装） */
  naiPreciseRefPreferOutfit?: boolean;
  /** NovelAI 精准参考强度（V4.5 为 0.05~1，V5 为 0.05~5，默认 1） */
  naiPreciseRefStrength?: number;
  /** NovelAI V4.5 精准参考还原忠实度 Fidelity（0~1，默认 1） */
  naiPreciseRefFidelity?: number;
  /** 全局常驻附加正向提示词（叠加在所有画师串与场景之上，免逐个改画师串） */
  extraPositiveTags?: string;
  /** 全局常驻附加负面屏蔽词（如屏蔽现代物品、特定崩坏词） */
  extraNegativeTags?: string;
  /** 玩家自定义 AI 导演分镜要求与画面风格指令（留空使用内置标准导演规则） */
  directorCustomPrompt?: string;
  /** 模块化多导演分镜模式与绑定思维链配置（默认叙事 / 漫画分镜 / 张力凝视·通用 / 第一视角·凝视角色 / 第一视角·凝视主控 + 自定义模式） */
  directorPresets?: import('../core/directorModes').DirectorPresetsConfig;
  /** 是否在导演请求顶部挂载前置破限模块（降低副 API 道德说教与拒答率，默认开启） */
  enableJailbreak?: boolean;
  /** 自定义导演前置破限词（留空使用内置默认 DEFAULT_DIRECTOR_JAILBREAK） */
  jailbreakPrompt?: string;
  /** NovelAI 通道下是否注入「NAI 规范」（Base 与角色分区硬边界、强制表情视线词、施受标签与景别对齐，默认开启） */
  enableNaiSpec?: boolean;
  /** 自定义 NAI 规范文本（支持 {{#nl}}…{{/nl}} 与 {{^nl}}…{{/nl}} 宏，留空使用内置默认） */
  naiSpecPrompt?: string;
  /** NovelAI 通道下是否启用「NAI 思维链」（三层 <thinking> 清点服装时间线与槽位后再落 JSON，默认开启） */
  enableNaiThinking?: boolean;
  /** 自定义 NAI 思维链文本（支持 {{#nl}}…{{/nl}} 与 {{^nl}}…{{/nl}} 宏，留空使用内置默认） */
  naiThinkingPrompt?: string;
  /** 是否在聊天正文划词悬浮胶囊中显示「🎨 生图」快捷按钮（默认 true；双装其他生图插件时可按需单独关闭） */
  selectionPillEnabled?: boolean;
  /** 点击「划线生图 / 为此段生图」时是否先通过副 API 生成生图词草稿并打开预览微调弹窗（默认 true，0 生图点数消耗） */
  selectionPreviewMode?: boolean;
  /** 划线生词专用的副 API 渠道选择（'' / 'auto-sub' 默认自动优先走副 API，可指定具体渠道 ID 或 'st-main'） */
  selectionChannelId?: string;
  /** 星绘 · 番外特典盲盒系统配置与自建特典主题词库 */
  bonus?: Partial<import('../core/illustBonus').BonusSettings>;
  /** 最近一次手动修改全局生图配置的时间戳（ISO 字符串，用于双份存档与本地防抖镜像按最新时间合并） */
  updatedAt?: string;
}

export interface CardFaceLockPrefs {
  /** 是否直接把当前角色卡封面原图 (`/characters/<avatar>`) 作为主角锁脸参考图（免上传，换卡面自动跟随） */
  useCardAvatarRef: boolean;
  /** 卡面对应的角色姓名（单人卡留空即默认跟随卡名；群像/多男主卡可指定封面画的是哪一位角色） */
  cardAvatarMatchName?: string;
  /** 是否在本卡按需开启 User 锁脸（关闭时不向生图注入 User 固定脸；开启时锁定 User 五官） */
  enableUserLock: boolean;
  /** 开启 User 锁脸时，是否同时直接把当前穿戴的 User 头像作为参考图垫图 */
  useUserAvatarRef?: boolean;
  updatedAt: string;
}

export interface StnSettings {
  geminiThinking?: import('../core/geminiThinking').ThinkingOptions;
  shellThemePair?: { native:string; shell:string };
  floatingQrReleased?: Pick<import('../tools/floatingTargets').Ball,'selector'|'label'|'displayName'|'icon'|'activation'>[];
  floatingQr?: import('../tools/floatingTargets').Ball[];
  composer?: import('../core/composer').ComposerPrefs;
  toastOnCardSwitch: boolean;
  /** 三栏外壳（左栏 + 导航条）是否开启。只在宽于 1000px 的屏幕上生效。 */
  shellEnabled: boolean;
  shopBackup?: boolean;
  shopReceipts?: Record<string,{hash:string;version?:string}>;
  themeExtras?: Record<string,{css:string;enabled:boolean}>;
  pauseExternalAvatar?: boolean;
  pauseExternalThought?: boolean;
  compass?: import('../core/compass').CompassPrefs;
  /** 手机上重排消息（头像到名字旁边、按钮到正文下面）。没设过 = 开。 */
  phoneMesLayout?: boolean;
  /** 已经提醒过「这个美化改了消息排版」的主题名（每个主题只提醒一次） */
  mesLayoutTipThemes?: string[];
  /** 电脑上已经提醒过「推荐用星航适配美化」的主题名 */
  lookTipThemes?: string[];
  profiles: Record<string, EnvProfile>;
  /** 进卡前的原值（见 Baseline）。 */
  baseline?: Baseline;
  /** 0.6.52 工具箱另记的全局模型。现在全局模型就是 API 面板里的，升级时换上一次后删掉（migrateGlobalModel）。 */
  globalModel?: ModelChoice;
  /** 角色档案: hand-filled info per card avatar. */
  cards: Record<string, CardRecord>;
  /** 星港角色分类文件夹的自定义名称与排序列表 */
  charFolders?: string[];
  /** 角色档案: which extension / card / preset a global regex script belongs to, by script id. */
  regexOwners: Record<string, RegexOwner>;
  /** Import a card's embedded lorebook automatically when its bound world file is missing. */
  autoImportWorld: boolean;
  /** Older builds materialized both defaults even if nobody touched the controls. */
  chosenChatOptions?: Partial<Record<'autoImportWorld' | 'thinkFold', true>>;
  /** Author + links per preset name. */
  presetInfo: Record<string, SourceRecord>;
  /** Author + links per plugin folder name (on top of what its manifest says). */
  pluginInfo: Record<string, SourceRecord>;
  /** Author + links + series per worldbook name. */
  worldSources: Record<string, SourceRecord>;
  /** Author + links + series per ST UI theme (美化) name. */
  themeInfo: Record<string, SourceRecord>;
  /** When records were deleted, so a merge with an older copy does not bring them back (see core/store). */
  deleted: Partial<Record<string, Record<string, string>>>;
  /** StarMap 美化 (look.css) on/off, and its accent colour id. */
  look: boolean;
  accent?: string;
  themeColors?: Record<string, { accent: string; quote: string | null }>;
  colorSchemes?: import('../core/readingPalette').ColorScheme[];
  /** Which built-in look: dark / light / warm. */
  lookId?: string;
  /** 星航自带美化里对白（引号里的话）的颜色 id（core/quote.ts）。没有 = 不上色。 */
  quoteColor?: string;
  /** 电脑上正文多宽（星航适配美化）：适中（默认，一行约 44 字）/ 宽（约 60 字）/ 铺满 */
  readWidth?: 'normal' | 'wide' | 'full';
  /** 背景图调暗：自动或手动，旧版预设继续兼容。 */
  bgShade?: BgShade;
  bgShadePercent?: number;
  /** Don't warn again before switching to someone else's look. */
  themeWarnOff?: boolean;
  /** 「可能是同一系列」的提示里点了「不是」的：按种类（preset / world / theme）记下那个词，以后不再提。 */
  seriesNoSuggest?: Record<string, string[]>;
  /** 收起回复开头的思考过程：只改显示和发给 AI 的那份，消息原文和酒馆设置都不动（见 tools/thinkFold.ts）。 */
  thinkFold: boolean;
  /** 原版界面也记录每轮用量和提示词分析（默认关闭）。 */
  recordNativeUsage?: boolean;
  /** 点按正文段落局部编辑/AI 重写的触发手势：划选触发 (select，默认最稳) / 双击段落 (dblclick) / 三击段落 (triple) / 关闭 (off)。 */
  paraEditTrigger?: 'select' | 'dblclick' | 'triple' | 'off';
  /** 段落精修（划线局部重写）使用的 LLM 渠道选择（'' / 'auto-sub' 默认优先走副 API，可指定具体副 API 渠道 ID 或 'st-main'） */
  paraEditChannelId?: string;
  /** 聊天里显示每条回复的花费（信息流 › 在聊天里显示）。没设过 = 开；没有花费数据时开着也什么都不显示。 */
  showCost?: boolean;
  /** 自带美化：每楼名字下的生成用时与回复 Token，默认显示。 */
  showFloorDuration?: boolean;
  /** 独立于酒馆原生开关，仅在手账实际显示时使用。 */
  paperFloorDisplay?: Partial<Record<'number' | 'timestamp' | 'timer' | 'tokens', boolean>>;
  floorDisplay?: Partial<Record<'number' | 'timestamp' | 'timer' | 'tokens', boolean>>;
  thoughtDesign?: string;
  thoughtOptions?: import('../look/thoughtDesign').ThoughtOptions;
  showFloorTokens?: boolean;
  /** 最新一楼底下的星航状态栏那一行（生成进度和写完的结果）。没设过 = 开。 */
  showBird?: boolean;
  /** 当作思考的标签名；没有就用默认名单（core/think.ts）。 */
  thinkTags?: string[];
  /** Lorebook backups written to data/<user>/user/files before overwriting. */
  worldBackups: { file: string; world: string; at: string }[];
  /** 每张卡里自带的几样东西，看到完整的卡时记下（见 cards.ts cardFacts）。不进 starmap-tools.json：丢了下次打开卡再记。 */
  cardFacts?: Record<string, CardFacts>;
  /** 剧情文生图全局配置 */
  illust?: Partial<IllustConfig>;
  /** 星声（TTS 剧情配音朗读）全局配置 */
  tts?: Partial<import('../core/tts').TtsConfig>;
  /** 星声自定义音色收藏夹（键：voice id） */
  ttsVoices: Record<string, import('../core/tts').TtsVoiceEntry>;
  /** 按角色卡保存的群像多角色配音映射表（键：`character.avatar`） */
  cardTtsCast: Record<string, { rules: import('../core/tts').TtsCastRule[]; updatedAt: string }>;
  /** 角色外貌锚点库（键：character.avatar 文件名） */
  charAppearances: Record<string, AppearanceAnchor>;
  /** 按角色卡记忆的 User 默认外貌底包（键：character.avatar 文件名；供同卡新开聊天自动继承） */
  charUserAppearances: Record<string, AppearanceAnchor>;
  /** 旧版按 User 人设 avatarId 存的外貌锚点库（保留兼容读取与清理） */
  personaAppearances: Record<string, AppearanceAnchor>;
  /** 每个 User 人设各自的头像轮换设置和图片池。 */
  personaAvatarRotations?: Record<string, AvatarRotation>;
  /** 每张 CHAR 角色卡各自的头像轮换设置和图片池。 */
  characterAvatarRotations?: Record<string, AvatarRotation>;
  /** 跨聊天复用的全局角色锁脸库（键：`rc_*` 稳定角色 ID；同名时允许按卡或按聊天覆盖） */
  charRoster: Record<string, RosterCharacterEntry>;
  /** 按角色卡共用的角色锁脸库（键：`${charAvatar}::${entryId}`，同一角色卡下所有聊天存档自动共享同一套锁脸库） */
  cardRoster: Record<string, RosterCharacterEntry>;
  /** 按角色卡保存的「卡面直连锁脸 + 按需开 User 脸」开关配置（键：`character.avatar`） */
  cardLockPrefs: Record<string, CardFaceLockPrefs>;
  /** 画师串与画风预设库（键：preset id） */
  stylePresets: Record<string, StylePreset>;
  styleShortcuts?: import('../core/styleShortcuts').StyleShortcuts;
  /** 星港自建整套生图方案库（键：profile id） */
  illustProfiles: Record<string, IllustPresetProfile>;
  /** 星港自建美化方案库（键：profile id） */
  lookProfiles: Record<string, LookProfile>;
  /** 当前选中的星航美化方案（仅用于方案栏高亮） */
  activeLookProfileId?: string;
  /** 主题美化实时排版、云端字体与实验室参数的轻量服务端同步快照（切链接/换域名/换设备自动恢复） */
  themeStudioSync?: ThemeStudioSyncSnapshot;
  /** 百楼防卡防烫与第 0 楼美化 <style> 驻留守护（默认开启） */
  perfEngineEnabled?: boolean;
  /** 关闭三栏时是否继续运行已勾选的性能项。 */
  perfNativeEnabled?: boolean;
  perfLoadLimitEnabled?: boolean;
  perfStreamLimitEnabled?: boolean;
  perfFirstStyleEnabled?: boolean;
  performanceTools?: import('../tools/perfControls').PerfOptions;
  /** 屏外历史楼层按需渲染（不改酒馆的楼层数和帧率） */
  perfFloorWindowEnabled?: boolean;
  /** 轻触聊天正文空白处进入纯享阅读（默认关闭，按需开启） */
  tapPureReading?: boolean;
  /** 删除聊天消息后自动锁定在最新楼层底部（修复 TT iOS 等移动端删楼跳回第 1 楼的问题，默认开启） */
  lockLatestOnDelete?: boolean;
  /** 粘贴/选图自动防 413 压缩、多模态识图提示与缩略图预览（默认开启） */
  chatVisionEnabled?: boolean;
  /** 快捷回复弹窗显示发图片按钮，沿用原输入栏图标的显隐设置。 */
  chatVisionQuickBtn?: boolean;
  /** 用户在「同类与重复插件体检」中选择保留不再提示的插件目录名 */
  ignoredOverlapPlugins?: string[];
  /** 许愿池收信中转接口地址（留空时使用内置默认 Cloudflare Worker 地址） */
  wishEndpointUrl?: string;
  /** 星航台页签显示开关与自定义排序偏好 */
  globalTabPrefs?: GlobalTabPrefs;
  /** 开启后保留三栏界面，但左栏与顶栏状态条入口改为唤出酒馆原版抽屉（默认 false，直达星航台） */
  useNativeStDrawers?: boolean;
  /** 聊天存档中文备注别名与分支置顶记录（键：`char:<avatar>::<chatId>` 或 `group:<id>::<chatId>`） */
  chatNotes: Record<string, ChatSaveNote>;
  /** 手账 · 小剧场与常用指令备忘录（键：memo id） */
  memos: Record<string, MemoItem>;
  /** 手账 · 自定义备忘分组列表 */
  memoGroups?: string[];
  /** 手账 · 划线金句摘录本（键：quote id） */
  quoteMarks: Record<string, QuoteMarkItem>;
  /** NovelAI Vibe 氛围参考库（键：vibe id；编码正文存 `/user/files/` 或本地 IndexedDB） */
  vibes: Record<string, VibeItem>;
  vibeGroupPrefs?: {names: string[]; pinned: string[]; recent: string[]};
  /** 全局正则自定义分组（服务端同步，键：全局正则 id，值：分组名） */
  regexGroups?: Record<string, string>;
  /** 按聊天存档保存的 MVU 变量 SL 快照点（键：`char:<avatar>::<chatId>` 或 `group:<id>::<chatId>`） */
  mvuSnapshots?: Record<string, MvuSnapshotRecord[]>;
  /** AI 人设编织（Persona Weaver 内置版）模版、提示词、历史与按楼层自动更新配置 */
  personaWeaver?: Partial<PersonaWeaverConfig>;
  /** 星忆（StarMem）叙事记忆全局渠道、记账策略与分卡开关配置 */
  starMem?: Partial<StarMemConfig>;
  /** 星轨（StarTrack）离场推演全局副 API、步频与预算限额配置 */
  orbit?: Partial<OrbitGlobalConfig>;
}

/**
 * 酒馆开了「懒加载角色」（config.yaml 的 lazyLoadCharacters）时，没打开过的卡只有名字等几项，
 * 读不到卡里的正则、脚本和世界书。key = 酒馆算的卡数据大小（data_size，不含正则、脚本、世界书）+ 卡的版本号，
 * 对不上 = 卡换过了。
 */
export interface CardFacts {
  key: string;
  regex: number;
  regexOn: number;
  scripts: number;
  /** 卡里世界书的条目数；卡里没有世界书 = null */
  book: number | null;
  bookName: string;
}

/**
 * 一张卡的「本卡专用」：只存和全局不一样的那几项，没有这一项 = 用全局（酒馆当前的设置）。
 * 在角色档案里改了就存进来（见 tools/env/setup.ts）。
 */
export interface EnvProfile {
  cardName: string;
  updatedAt?: string;
  preset?: { api: string; name: string };
  model?: ModelChoice;
  /** 本卡专用 API 快切站点 id（联动 st-api-switcher） */
  apiStation?: string;
  /** 本卡专用生图画风或整套方案（`style:<id>` 或 `plan:<id>`） */
  illustTarget?: string;
  /** 仅保存本卡导演连接 ID，缺省跟随星绘全局。随角色档案一起改名、移除、恢复。 */
  directorChoice?: string;
  /** 本卡专用主角色配音音色 ID（对应 `TtsVoiceEntry.id`） */
  ttsVoice?: string;
  /** 本卡专用人设衣柜状态快照（`<avatarId>::<presetId>`） */
  wardrobeSnap?: string;
  /** 本卡专用「龙血玄黄·数据库」表格模板预设名（仅注入当前聊天，不污染全局） */
  acuTemplate?: string;
  /** 本卡专用「龙血玄黄·数据库」剧情推进预设名（仅注入当前聊天，不污染全局） */
  acuPlot?: string;
  /** 卡的美化：和这张卡聊天时整个界面换成这套酒馆主题（见 look/cardLook.ts）。 */
  theme?: string;
  /** 全局世界书在这张卡和默认不一样时：停用（false）/ 启用（true），按书名。只给这张卡用的书挂成附加世界书，不记在这里。 */
  worlds?: Record<string, boolean>;
  /** 全局正则在这张卡和默认不一样时：停用 / 启用（按正则 id）。 */
  regex?: Record<string, boolean>;
  /** 格式版本：2 = 0.6.19 起（worlds 只记和默认不一样的）。没有 = 更早的，读到时迁移。 */
  v?: number;
  /** 旧版「记住的配套」（整份清单），读到就转成上面两项（见 setup.ts migrate）。 */
  globalWorlds?: string[];
  globalRegexEnabled?: string[];
  savedAt?: string;
}

/**
 * 进卡前被换掉的那几项原来是什么（before）、换成了什么（after）。离卡时：还是 after 的换回 before；
 * 玩家在酒馆面板里改过的是新的全局，不动。存在设置里，刷新页面后还在。
 * 键：preset / model / w:书名 / r:正则 id。
 */
export interface Baseline {
  avatar: string;
  items: Record<string, { before: unknown; after: unknown }>;
}

/** Read without materializing defaults, e.g. during prompt-counter dry runs. */
export function peekSettings(): Readonly<Partial<StnSettings>> {
  return ctx().extensionSettings?.[SETTINGS_KEY] ?? {};
}

export function settings(): StnSettings {
  const es = ctx().extensionSettings;
  const s = (es[SETTINGS_KEY] ??= {});
  s.toastOnCardSwitch ??= true;
  // 新装的人先用酒馆原来的界面 + 工具箱；三栏界面在设置里或 /stm shell 打开
  s.shellEnabled ??= false;
  s.profiles ??= {};
  s.cards ??= {};
  s.regexOwners ??= {};
  s.regexGroups ??= {};
  s.autoImportWorld ??= true;
  s.thinkFold ??= true;
  s.worldBackups ??= [];
  s.presetInfo ??= {};
  s.pluginInfo ??= {};
  s.worldSources ??= {};
  s.themeInfo ??= {};
  s.charAppearances ??= {};
  s.charUserAppearances ??= {};
  s.personaAppearances ??= {};
  s.charRoster ??= {};
  s.cardRoster ??= {};
  s.cardLockPrefs ??= {};
  s.stylePresets ??= {};
  s.illustProfiles ??= {};
  s.lookProfiles ??= {};
  s.vibes ??= {};
  s.mvuSnapshots ??= {};
  s.chatNotes ??= {};
  s.memos ??= {};
  s.quoteMarks ??= {};
  s.illust ??= {};
  s.tts ??= {};
  s.ttsVoices ??= {};
  s.cardTtsCast ??= {};
  s.deleted ??= {};
  // 美化默认开着；已经在用别人的美化（酒馆主题带自定义 CSS）的，默认不开，免得两套打架
  if (s.look === undefined) {
    const css = String(ctx().powerUserSettings?.custom_css ?? '');
    s.look = !css.trim() || css.includes('StarMap Dark');
  }
  return s as StnSettings;
}

let afterSave: (() => void) | null = null;
/** store.ts hooks in here to mirror the toolbox data into its own file. */
export function onSaveSettings(fn: () => void): void {
  afterSave = fn;
}

export function saveSettings(): void {
  ctx().saveSettingsDebounced();
  afterSave?.();
}

let flushTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * 关键配置（如切换生图通道/模型）修改后尽快落盘到酒馆 `settings.json`，
 * 避免用户切换后 1 秒内立刻刷新页面或重启酒馆导致 `saveSettingsDebounced` 尚未发出请求而丢失改动。
 */
export async function flushSettingsNow(immediate: boolean | 'confirmed' = false): Promise<void> {
  const requireSave = immediate === 'confirmed';
  clearTimeout(flushTimer);
  const run = async () => {
    let acknowledged = false;
    try {
      const c = ctx();
      const host = typeof c.saveSettings === 'function' ? c : await stModule('/script.js');
      if (typeof host?.saveSettings !== 'function') throw new Error();
      const result = await host.saveSettings(0, { onSaved: () => { acknowledged = true; } });
      if (result === false || result?.ok === false ||
          (requireSave && (globalThis as Any).Luker && !acknowledged && result?.ok !== true)) {
        acknowledged = false;
        throw new Error();
      }
    } catch {
      // Luker 确认写入后还会调用其他插件，后续监听器异常不代表写入失败。
      if (!acknowledged) {
        if (requireSave) throw new Error('酒馆未确认保存，请检查连接后重试。');
        try { ctx().saveSettingsDebounced?.(); } catch { /* ignore */ }
      }
    } finally {
      afterSave?.();
    }
  };
  if (immediate) {
    await run();
    return;
  }
  flushTimer = setTimeout(() => { void run(); }, 180);
}
