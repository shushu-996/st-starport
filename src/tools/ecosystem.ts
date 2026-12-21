/**
 * 全工具箱生态桥接层（运行时连接各已装兄弟扩展，未安装时自动优雅隐藏）：
 * 1. `st-persona-wardrobe`（User 人设衣柜）：读取两级分组、状态快照、游玩时长，一键应用状态快照或唤起衣柜面板；
 * 2. `st-prompt-stitcher`（预设与世界书缝合管理）：一键跳往预设缝合、预设自由拖排、世界书缝合、世界书 Order 拖排；
 * 3. `st-api-switcher`（API 快切）：读取已存站点列表，支持按角色卡自动切换 API 站点 + 离卡自动还原；
 * 4. `ST-BaiBai-Book`（柏宝书）：按楼层读取故事时间、地点、主角穿搭伤势、NPC 内心/外在好感与物品台账；
 * 5. Luker 专属人设识别与 TauriTavern 移动端物理/侧滑返回手势拦截桥接。
 */
import { signal } from '@preact/signals';
import { groupWardrobeFolders, formatPlayDuration, type WardrobeFolderNode } from '../core/ecosystem';
import { switchUserAvatarSafely } from '../st/personas';
import { ctx, loaded, saveSettings, stModule, toast, type Any } from '../st/st';
import { registerStitcherCommand } from '../bundled/stitcherCommand';
import { openGlobal } from '../ui/views';

export const ecosystemTick = signal(0);

function findActiveHostExtensionId(suffix: string): string | null {
  try {
    const c = ctx();
    const disabled: string[] = c.extensionSettings?.disabledExtensions ?? [];
    for (const cand of [`third-party/${suffix}`, suffix]) {
      if (disabled.includes(cand)) return null;
    }
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"], script[src]'));
    for (const el of links) {
      const url = el.getAttribute('href') || el.getAttribute('src') || '';
      const m = url.match(new RegExp(`/scripts/extensions/((?:third-party/)?${suffix})/`));
      if (m && !disabled.includes(m[1])) return m[1];
    }
  } catch { /* ignore */ }
  return null;
}

export function findActiveStandaloneExtension(suffix: string): string | null {
  return findActiveHostExtensionId(suffix);
}

export function activeStandaloneCompanionExts(): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  const pw = findActiveHostExtensionId('st-persona-wardrobe');
  if (pw) out.push({ id: pw, label: '人设衣柜' });
  const ps = findActiveHostExtensionId('st-prompt-stitcher');
  if (ps) out.push({ id: ps, label: '预设/世界书缝合管理' });
  const weaver = findActiveHostExtensionId('st-persona-weaver');
  if (weaver) out.push({ id: weaver, label: 'Persona Weaver (AI人设编织)' });
  return out;
}

export async function takeoverStandaloneCompanions(): Promise<void> {
  const active = activeStandaloneCompanionExts();
  if (!active.length) {
    toast('info', '旧独立插件已经停用，当前由星港统一内置运行。');
    return;
  }
  try {
    for (const item of active) {
      if (typeof loaded.extensions?.disableExtension === 'function') {
        await loaded.extensions.disableExtension(item.id, false);
      } else {
        const es = ctx().extensionSettings;
        es.disabledExtensions ??= [];
        if (!es.disabledExtensions.includes(item.id)) es.disabledExtensions.push(item.id);
      }
    }
    const mainScript = await stModule('/script.js');
    if (typeof mainScript?.saveSettings === 'function') await mainScript.saveSettings();
    else {
      saveSettings();
      await new Promise((r) => setTimeout(r, 900));
    }
    location.reload();
  } catch (e) {
    toast('error', `自动停用失败，请在「扩展 › 管理扩展程序」手动取消勾选旧插件后刷新。（${(e as Error).message}）`);
  }
}

export function installBundledCompanionsIdleBoot(): void {
  setTimeout(() => {
    const standaloneWardrobeOn = Boolean(findActiveHostExtensionId('st-persona-wardrobe'));
    if (!standaloneWardrobeOn) {
      void import('../bundled/wardrobeRuntime').then((m) => m.ensureBundledWardrobeInitialized({ backgroundHooks: true })).catch((e) => {
        console.warn('[StarNav] bundled wardrobe idle boot skipped:', e);
      });
    }
    const standaloneStitcherOn = Boolean(findActiveHostExtensionId('st-prompt-stitcher'));
    if (!standaloneStitcherOn) {
      registerStitcherCommand();
      const c = ctx();
      const ready = c.eventTypes?.APP_READY ?? c.event_types?.APP_READY;
      if (ready) c.eventSource?.once?.(ready, registerStitcherCommand);
    }
  }, 1500);
}

// ------------------------------------------------ 2. 内置 User 人设衣柜 & Luker 专属人设 ---

export interface WardrobeSnapshotPreset {
  id: string;
  name: string;
  updatedAt: number;
  description?: string;
  lorebook?: string;
  extraWorldbooks?: unknown[];
  traits?: unknown[];
}

export interface WardrobePersonaMeta {
  favorite: boolean;
  groups: string[];
  boundCharacters: string[];
  note: string;
  presets: WardrobeSnapshotPreset[];
  activePresetId: string;
  durationText: string;
  chatCount: number;
}

export function wardrobeAvailable(): boolean {
  return true;
}

export async function openPersonaWardrobe(): Promise<void> {
  openGlobal('personas');
}

export function wardrobeFolders(): WardrobeFolderNode[] {
  const store = ctx().extensionSettings?.['st-persona-wardrobe'];
  return groupWardrobeFolders(store?.groups);
}

export function wardrobeMetaOf(avatarId: string): WardrobePersonaMeta | null {
  if (!avatarId) return null;
  const store = ctx().extensionSettings?.['st-persona-wardrobe'];
  const raw = store?.profiles?.[avatarId];
  if (!raw || typeof raw !== 'object') return null;
  const groups = Array.isArray(raw.groups)
    ? raw.groups.map((x: unknown) => String(x || '').trim()).filter(Boolean)
    : raw.group
      ? [String(raw.group).trim()]
      : [];
  const presets: WardrobeSnapshotPreset[] = Array.isArray(raw.presets)
    ? raw.presets
        .filter((p: Any) => p && typeof p === 'object' && p.id && p.name)
        .map((p: Any) => ({
          id: String(p.id),
          name: String(p.name),
          updatedAt: Number(p.updatedAt ?? 0),
          description: typeof p.description === 'string' ? p.description : undefined,
          lorebook: typeof p.lorebook === 'string' ? p.lorebook : undefined,
          extraWorldbooks: Array.isArray(p.extraWorldbooks) ? p.extraWorldbooks : undefined,
          traits: Array.isArray(p.traits) ? p.traits : undefined,
        }))
    : [];
  const boundCharacters = Array.isArray(raw.boundCharacters)
    ? raw.boundCharacters.map((x: unknown) => String(x || '').trim()).filter(Boolean)
    : [];
  const stats = raw.usageStats ?? {};
  return {
    favorite: Boolean(raw.favorite),
    groups,
    boundCharacters,
    note: String(raw.note ?? '').trim(),
    presets,
    activePresetId: String(raw.activePresetId ?? ''),
    durationText: formatPlayDuration(stats.totalDurationMs ?? stats.durationMs ?? 0),
    chatCount: Number(stats.chatCount ?? stats.chats ?? 0) || 0,
  };
}

export function currentWardrobeSnapKey(): string {
  const avatarId = String(loaded.personas?.user_avatar ?? '');
  if (!avatarId) return '';
  const meta = wardrobeMetaOf(avatarId);
  if (!meta?.activePresetId) return '';
  return `${avatarId}::${meta.activePresetId}`;
}

export async function applyWardrobeSnapshot(avatarId: string, presetId: string, quiet = false, switchAvatar = true): Promise<boolean> {
  const c = ctx();
  const store = c.extensionSettings?.['st-persona-wardrobe'];
  const rawMeta = store?.profiles?.[avatarId];
  if (!rawMeta || !Array.isArray(rawMeta.presets)) return false;
  const preset = rawMeta.presets.find((p: Any) => String(p?.id) === presetId);
  if (!preset) return false;

  if (Array.isArray(preset.extraWorldbooks)) rawMeta.extraWorldbooks = JSON.parse(JSON.stringify(preset.extraWorldbooks));
  if (Array.isArray(preset.traits)) rawMeta.traits = JSON.parse(JSON.stringify(preset.traits));
  rawMeta.activePresetId = preset.id;

  const pu = c.powerUserSettings;
  if (pu) {
    pu.persona_descriptions ??= {};
    const entry = (pu.persona_descriptions[avatarId] ??= {});
    if (typeof preset.description === 'string') {
      entry.description = preset.description;
      if (String(loaded.personas?.user_avatar ?? '') === avatarId) {
        pu.persona_description = preset.description;
      }
    }
    if (typeof preset.lorebook === 'string') {
      entry.lorebook = preset.lorebook;
    }
  }

  // 若当前聊天已显式锁定到别的人设（chat_metadata.persona），绝不越权换掉当前聊天的人设
  const chatLocked = String(c.chatMetadata?.persona ?? '');
  if (switchAvatar && (!chatLocked || chatLocked === avatarId) && String(loaded.personas?.user_avatar ?? '') !== avatarId) {
    await switchUserAvatarSafely(avatarId);
  }
  c.saveSettingsDebounced?.();
  ecosystemTick.value++;
  if (!quiet) toast('success', `已套用人设状态快照「${preset.name}」`);
  return true;
}

export interface LukerDedicatedPersona {
  name: string;
  description: string;
}

/** 识别 Luker 宿主写在角色卡 `data.extensions.luker.dedicated_personas` 里的卡内专属人设 */
export function readLukerDedicatedPersonas(char: Any): LukerDedicatedPersona[] {
  const list = char?.data?.extensions?.luker?.dedicated_personas;
  if (!Array.isArray(list)) return [];
  return list
    .filter((item: Any) => item && typeof item === 'object' && (item.name || item.title))
    .map((item: Any) => ({
      name: String(item.name || item.title || '专属人设').trim(),
      description: String(item.description || item.desc || '').trim(),
    }));
}

// ------------------------------------------------ 3. API 站点快切 (st-api-switcher) ---

export interface ApiStationItem {
  id: string;
  name: string;
  url: string;
  model: string;
  models: string[];
  group: string;
  favorite: boolean;
  apiFormat: string;
}

const API_FORMAT_TO_SOURCE: Record<string, string> = {
  openai_compat: 'custom',
  openai_responses: 'custom_openai_responses',
  claude_messages: 'custom_claude_messages',
  gemini_generate_content: 'custom_gemini_generate_content',
  gemini_interactions: 'custom_gemini_interactions',
};

function normStationUrl(u: unknown): string {
  return String(u ?? '')
    .trim()
    .replace(/\/+(?:chat\/completions|models|responses)\/?$/i, '')
    .replace(/\/+$/, '');
}

export function readApiSwitcherStations(): ApiStationItem[] {
  const profiles = ctx().extensionSettings?.st_api_switcher?.profiles;
  if (!Array.isArray(profiles)) return [];
  return profiles
    .filter((p: Any) => p && typeof p === 'object' && p.id && p.url)
    .map((p: Any) => ({
      id: String(p.id),
      name: String(p.name || normStationUrl(p.url) || '未命名站点').trim(),
      url: normStationUrl(p.url),
      model: String(p.model ?? '').trim(),
      models: Array.isArray(p.models) ? p.models.map((m: unknown) => String(m).trim()).filter(Boolean) : [],
      group: String(p.group ?? '').trim(),
      favorite: Boolean(p.favorite),
      apiFormat: String(p.apiFormat || 'openai_compat'),
    }));
}

export function currentApiStationId(): string {
  const stations = readApiSwitcherStations();
  if (!stations.length) return '';
  const oai = loaded.openai?.oai_settings;
  const curSource = String(oai?.chat_completion_source ?? '');
  if (!curSource.startsWith('custom')) return '';
  const curUrl = normStationUrl(oai?.custom_url ?? (document.getElementById('custom_api_url_text') as HTMLInputElement | null)?.value ?? '');
  if (!curUrl) return '';
  const exact = stations.find((s) => s.url === curUrl && (API_FORMAT_TO_SOURCE[s.apiFormat] ?? 'custom') === curSource);
  return (exact ?? stations.find((s) => s.url === curUrl))?.id ?? '';
}

export async function switchApiStationById(stationId: string, quiet = false): Promise<boolean> {
  if (!stationId) return false;
  const profiles: Any[] = ctx().extensionSettings?.st_api_switcher?.profiles ?? [];
  const raw = profiles.find((p) => String(p?.id) === stationId);
  if (!raw) return false;

  const targetUrl = normStationUrl(raw.url);
  const targetSource = API_FORMAT_TO_SOURCE[String(raw.apiFormat || 'openai_compat')] ?? 'custom';
  const targetModel = String(raw.model || (Array.isArray(raw.models) ? raw.models[0] : '') || '').trim();
  const key = String(raw.key ?? '');

  // 1) 优先复用 st-api-switcher 已挂载在页面里的站点卡片按钮（完整保留其内部 TT 密钥轮换与最近使用状态）
  const cards = [...document.querySelectorAll<HTMLElement>('.aqs-card')];
  const matchedCard = cards.find((el) => {
    const n = el.querySelector('.aqs-card-name')?.textContent?.trim();
    const u = normStationUrl(el.querySelector('.aqs-card-url')?.textContent ?? '');
    return n === String(raw.name ?? '').trim() && u === targetUrl;
  });
  const useBtn = matchedCard?.querySelector<HTMLButtonElement>('.aqs-btn-primary');
  if (useBtn) {
    useBtn.click();
    await new Promise((r) => setTimeout(r, 300));
    ecosystemTick.value++;
    return true;
  }

  // 2) 当站点位于折叠组或未渲染分页时，按 st-api-switcher 同款安全协议直接写入密钥并触发连接
  try {
    const c = ctx();
    const setSelect = (id: string, val: string) => {
      const el = document.getElementById(id) as HTMLSelectElement | null;
      if (!el || el.value === val) return;
      if (![...el.options].some((o) => o.value === val)) return;
      el.value = val;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const setInput = (id: string, val: string) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (!el) return;
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };

    const doConfigure = async () => {
      setSelect('main_api', 'openai');
      setSelect('chat_completion_source', targetSource);
      if (key) {
        await fetch('/api/secrets/write', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify({ key: 'api_key_custom', value: key, label: 'API 快切' }),
        });
      } else if (raw.nativeKeyId) {
        await fetch('/api/secrets/rotate', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify({ key: 'api_key_custom', id: raw.nativeKeyId }),
        }).catch(() => {});
      }
      setInput('custom_api_url_text', targetUrl);
      if (targetModel) setInput('custom_model_id', targetModel);
      setInput('api_key_custom', '');
      return document.getElementById('api_button_openai') as HTMLElement | null;
    };

    let connectBtn: HTMLElement | null = null;
    if ((window as Any).__TAURITAVERN__ || (window as Any).__TAURI_RUNNING__) {
      const mainMod = await stModule('/script.js');
      if (typeof mainMod?.withConnectionValidationSuspended === 'function') {
        connectBtn = await mainMod.withConnectionValidationSuspended('星港', doConfigure);
      } else {
        connectBtn = await doConfigure();
      }
    } else {
      connectBtn = await doConfigure();
    }
    connectBtn?.click();
    await new Promise((r) => setTimeout(r, 350));
    ecosystemTick.value++;
    if (!quiet) toast('success', `已切换 API 站点至「${raw.name}」`);
    return true;
  } catch (e) {
    console.warn('[StarMap] switchApiStationById failed', e);
    if (!quiet) toast('error', `切换 API 站点失败：${(e as Error).message}`);
    return false;
  }
}

// ------------------------------------------------ 4. 柏宝书 (ST-BaiBai-Book) 完整剧情台账读取 ---

export interface BaiBaiBookViewData {
  available: boolean;
  floor: number | null;
  time: string;
  location: string;
  protagonist: {
    gender: string;
    identity: string;
    appearance: string;
    outfit: string;
    condition: string;
  } | null;
  npcs: {
    id: string;
    name: string;
    gender: string;
    title: string;
    relation: string;
    desc: string;
    outfit: string;
    condition: string;
    location: string;
    important: boolean;
    affinityInner: number | null;
    affinityOuter: number | null;
    affinityNote: string;
  }[];
  items: {
    id: string;
    name: string;
    desc: string;
    qty: number | null;
    carried: boolean;
    location: string;
  }[];
  vars: Record<string, unknown>;
}

export function readBaiBaiBookFullLedger(floor?: number | null): BaiBaiBookViewData | null {
  const api = (window as Any).STBaiBaiBook;
  if (typeof api?.getSnapshot !== 'function') return null;
  try {
    const snap = floor !== null && floor !== undefined
      ? api.getSnapshot({ floor, at: 'after' })
      : api.getSnapshot();
    if (!snap) return null;

    const st = snap.state ?? {};
    const time = String(st.time ?? '').trim();
    const locPath = Array.isArray(st.locationPath) ? st.locationPath.filter(Boolean).join(' › ') : '';
    const location = locPath || String(st.location ?? '').trim();

    const p = snap.protagonist;
    const protagonist = p && (p.identity || p.appearance || p.outfit || p.condition || p.gender)
      ? {
          gender: String(p.gender ?? '').trim(),
          identity: String(p.identity ?? '').trim(),
          appearance: String(p.appearance ?? '').trim(),
          outfit: String(p.outfit ?? '').trim(),
          condition: String(p.condition ?? '').trim(),
        }
      : null;

    const npcs = (Array.isArray(snap.npcs) ? snap.npcs : [])
      .filter((n: Any) => n && typeof n === 'object' && n.name)
      .map((n: Any) => ({
        id: String(n.id || n.name),
        name: String(n.name).trim(),
        gender: String(n.gender ?? '').trim(),
        title: String(n.title ?? '').trim(),
        relation: String(n.relation ?? '').trim(),
        desc: String(n.desc ?? '').trim(),
        outfit: String(n.outfit ?? '').trim(),
        condition: String(n.condition ?? '').trim(),
        location: String(n.location ?? '').trim(),
        important: Boolean(n.important),
        affinityInner: n.affinityInner === null || n.affinityInner === undefined ? null : Number(n.affinityInner),
        affinityOuter: n.affinityOuter === null || n.affinityOuter === undefined ? null : Number(n.affinityOuter),
        affinityNote: String(n.affinityNote ?? '').trim(),
      }));

    const items = (Array.isArray(snap.items) ? snap.items : [])
      .filter((it: Any) => it && typeof it === 'object' && it.name)
      .map((it: Any) => ({
        id: String(it.id || it.name),
        name: String(it.name).trim(),
        desc: String(it.desc ?? '').trim(),
        qty: typeof it.qty === 'number' && Number.isFinite(it.qty) ? it.qty : null,
        carried: it.carried !== false,
        location: String(it.location ?? '').trim(),
      }));

    const vars = snap.vars && typeof snap.vars === 'object' && !Array.isArray(snap.vars)
      ? (snap.vars as Record<string, unknown>)
      : {};

    return {
      available: true,
      floor: snap.point?.floor ?? null,
      time,
      location,
      protagonist,
      npcs,
      items,
      vars,
    };
  } catch {
    return null;
  }
}

export function subscribeBaiBaiBook(onChange: () => void): () => void {
  let unsub: (() => void) | null = null;
  const bind = () => {
    const api = (window as Any).STBaiBaiBook;
    if (!unsub && typeof api?.subscribe === 'function') {
      try { unsub = api.subscribe(() => onChange()); } catch { /* ignore */ }
    }
  };
  bind();
  const onReady = () => { bind(); onChange(); };
  window.addEventListener('st-baibai-book:ready', onReady);
  return () => {
    window.removeEventListener('st-baibai-book:ready', onReady);
    try { unsub?.(); } catch { /* ignore */ }
  };
}

// ------------------------------------------------ 5. 龙血玄黄·数据库 (AlbusKen/shujuku · AutoCardUpdaterAPI) 联动桥接 ---

import {
  formatAcuLiveDirectorContext,
  parseAcuTableSnapshot,
  type AcuParsedLedger,
} from '../core/ecosystem';

export type { AcuParsedLedger };

/** 检测「龙血玄黄·数据库 (`AutoCardUpdaterAPI`)」公开 API 是否已挂载在线 */
export function hasAcuDatabaseAvailable(): boolean {
  const api = (window as Any).AutoCardUpdaterAPI;
  return Boolean(api && typeof api.exportTableAsJson === 'function');
}

/** 同步读取龙血玄黄·数据库当前合并表格快照并解析为结构化台账 */
export function readAcuFullLedger(): AcuParsedLedger | null {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (typeof api?.exportTableAsJson !== 'function') return null;
  try {
    const raw = api.exportTableAsJson();
    return parseAcuTableSnapshot(raw);
  } catch {
    return null;
  }
}

/** 读取龙血玄黄·数据库的实时导演防穿帮上下文 */
export function readAcuLiveDirectorContext(charName: string, userName: string): string {
  return formatAcuLiveDirectorContext(readAcuFullLedger(), charName, userName);
}

/** 订阅龙血玄黄·数据库填表完成事件（支持延迟挂载） */
export function subscribeAcuDatabase(onChange: () => void): () => void {
  let registered = false;
  const cb = () => onChange();
  const tryBind = () => {
    const api = (window as Any).AutoCardUpdaterAPI;
    if (!registered && typeof api?.registerTableUpdateCallback === 'function') {
      try {
        api.registerTableUpdateCallback(cb);
        registered = true;
      } catch { /* ignore */ }
    }
  };
  tryBind();
  const timer = window.setInterval(() => {
    if (!registered) tryBind();
    else window.clearInterval(timer);
  }, 2500);
  return () => {
    window.clearInterval(timer);
    if (registered) {
      try {
        (window as Any).AutoCardUpdaterAPI?.unregisterTableUpdateCallback?.(cb);
      } catch { /* ignore */ }
    }
  };
}

/** 有些版本只提供表格读取，不能据此假定它也能打开原生窗口。 */
function acuPanelMethod(api: Any) {
  return (['openVisualizer', 'open', 'openSettings'] as const).find(name => typeof api?.[name] === 'function');
}

export function canOpenAcuVisualizer(): boolean {
  return !!acuPanelMethod((window as Any).AutoCardUpdaterAPI);
}

/** 仅调用插件提供的看表 / 主面板入口，不接管第三方的 DOM、样式或编辑事件。 */
export function openAcuVisualizer(): boolean {
  const api = (window as Any).AutoCardUpdaterAPI;
  const method = acuPanelMethod(api);
  if (!method) return false;
  try {
    const result = api[method]();
    if (result === false) return false;
    void Promise.resolve(result).catch(() => toast('warning', '龙血面板未能打开，请在数据库插件里查看。'));
    return true;
  } catch { return false; }
}

/** 获取龙血玄黄·数据库的全局表格模板预设名称列表 */
export function readAcuTemplatePresetNames(): string[] {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (typeof api?.getTemplatePresetNames !== 'function') return [];
  try {
    const list = api.getTemplatePresetNames();
    return Array.isArray(list) ? list.map((x) => String(x ?? '').trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/** 获取龙血玄黄·数据库的剧情推进预设名称列表 */
export function readAcuPlotPresetNames(): string[] {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (typeof api?.getPlotPresetNames !== 'function') return [];
  try {
    const list = api.getPlotPresetNames();
    return Array.isArray(list) ? list.map((x) => String(x ?? '').trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/** 获取龙血玄黄·数据库当前正在生效的剧情推进预设名 */
export function currentAcuPlotPresetName(): string {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (typeof api?.getCurrentPlotPreset !== 'function') return '';
  try {
    return String(api.getCurrentPlotPreset() ?? '').trim();
  } catch {
    return '';
  }
}

/**
 * 将指定的龙血表格模板预设仅注入当前聊天（不污染全局默认模板；传空串恢复当前聊天默认快照）。
 */
export async function injectAcuTemplatePresetToCurrentChat(presetName: string): Promise<boolean> {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (!api) return false;
  const clean = String(presetName ?? '').trim();
  try {
    if (typeof api.injectTemplatePresetToCurrentChat === 'function') {
      const res = await api.injectTemplatePresetToCurrentChat(clean);
      return typeof res === 'object' && res !== null ? Boolean((res as Any).success) : Boolean(res);
    }
    if (typeof api.switchTemplatePreset === 'function') {
      const res = await api.switchTemplatePreset(clean, { scope: 'chat' });
      return typeof res === 'object' && res !== null ? Boolean((res as Any).success) : Boolean(res);
    }
  } catch (e) {
    console.warn('[StarPort] injectAcuTemplatePresetToCurrentChat failed', e);
  }
  return false;
}

/**
 * 将指定的龙血剧情推进预设仅注入当前聊天（不修改全局 lastUsedPresetName；传空串恢复跟随全局）。
 */
export function injectAcuPlotPresetToCurrentChat(presetName: string): boolean {
  const api = (window as Any).AutoCardUpdaterAPI;
  if (typeof api?.injectPlotPresetToCurrentChat !== 'function') return false;
  try {
    return Boolean(api.injectPlotPresetToCurrentChat(String(presetName ?? '').trim()));
  } catch (e) {
    console.warn('[StarPort] injectAcuPlotPresetToCurrentChat failed', e);
    return false;
  }
}
