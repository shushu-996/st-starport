/**
 * 星港 · AI 人设编织运行时引擎（桥接星港副 API / API 保险箱、原生世界书、人设衣柜快照、开场白与楼层自动更新）。
 */
import { signal } from '@preact/signals';
import {
  assembleWeaverDiffBlocks,
  buildWeaverPromptMessages,
  computeNextAutoUpdateFloor,
  computeWeaverDiffBlocks,
  copyEligibleBranchSnapshots,
  DEFAULT_NPC_YAML_TEMPLATE,
  DEFAULT_USER_YAML_TEMPLATE,
  extractPersonaNamesFromYaml,
  extractYamlResultFromReply,
  formatFilteredChatHistory,
  generateMultiNpcKeywords,
  generateSmartWorldbookKeywords,
  MAX_WEAVER_HISTORY,
  MAX_WEAVER_SNAPSHOTS_PER_CHAT,
  migrateLegacyPersonaWeaverStorage,
  normalizePersonaWeaverConfig,
  parseOpeningSceneOptions,
  scanMessageXmlTags,
  shouldTriggerWeaverAutoUpdate,
  type PersonaWeaverConfig,
  type RawChatFloorInput,
  type WeaverAutoChatState,
  type WeaverAutoSnapshot,
  type WeaverAvatarRefImage,
  type WeaverDiffBlock,
  type WeaverHistoryRecord,
  type WeaverOperationKind,
  type WeaverPromptKey,
  type WeaverTargetMode,
} from '../../core/personaWeaver';
import { parseGreetingMetaAndBody, serializeGreetingMetaAndBody } from '../../core/greetings';
import { createPersona, currentPersona, personaDesc, personaImage, personaName, setPersonaDesc, switchUserAvatarSafely } from '../../st/personas';
import { APP_NAME, ctx, currentCharacter, flushSettingsNow, loaded, saveSettings, settings, toast, type Any } from '../../st/st';
import { archiveVersion, cardInfo, ensureFullCharacter, presetNames, worldNames } from '../cards/cards';
import { ecosystemTick, findActiveStandaloneExtension } from '../ecosystem';
import { refreshEnv } from '../env/env';
import { currentBookScopes } from '../flow/capture';
import { listSubApiChannelOptions, resolveSubApiEndpoint, type SubApiChannelOption } from '../illust/engine';
import { ensureApiVaultLoaded, readApiEntryKey, requestChatViaStProxy, verifyApiSecretBinding } from './apiVault';
import { jumpToGreetingSwipe, loadCurrentGreetings, saveCharacterGreetings, type GreetingItem } from './greetings';
import { idbGet, idbSet } from './idb';

const REF_IMAGES_IDB_KEY = 'stm_weaver_ref_images_v1';

export const weaverTick = signal(0);
export const weaverBusy = signal(false);
export const weaverLastDebugPrompt = signal('');
export const weaverRefImages = signal<WeaverAvatarRefImage[]>([]);

export interface WeaverAutoConfirmModalState {
  open: boolean;
  floor: number;
  activeTab: 'user' | 'npc';
  rerolling: boolean;
  applying: boolean;
  items: Partial<
    Record<
      'user' | 'npc',
      {
        oldText: string;
        newText: string;
        blocks: WeaverDiffBlock[];
      }
    >
  >;
}

export const weaverAutoConfirmState = signal<WeaverAutoConfirmModalState>({
  open: false,
  floor: 0,
  activeTab: 'user',
  rerolling: false,
  applying: false,
  items: {},
});

let loadedOnce = false;
let activeAbortCtrl: AbortController | null = null;
let autoUpdateRunning = false;

function bumpWeaver(): void {
  weaverTick.value++;
}

export function getWeaverConfig(): PersonaWeaverConfig {
  return normalizePersonaWeaverConfig(settings().personaWeaver);
}

export function updateWeaverConfig(
  updater: (prev: PersonaWeaverConfig) => PersonaWeaverConfig,
  opts?: { flush?: boolean },
): PersonaWeaverConfig {
  const prev = getWeaverConfig();
  const next = normalizePersonaWeaverConfig({
    ...updater(prev),
    migratedLegacy: true,
    updatedAt: new Date().toISOString(),
  });
  settings().personaWeaver = next;
  if (opts?.flush) void flushSettingsNow();
  else saveSettings();
  bumpWeaver();
  return next;
}

export async function ensurePersonaWeaverLoaded(): Promise<PersonaWeaverConfig> {
  void ensureApiVaultLoaded();
  const cur = settings().personaWeaver;
  if (!loadedOnce) {
    loadedOnce = true;
    const storedImgs = await idbGet<WeaverAvatarRefImage[]>(REF_IMAGES_IDB_KEY);
    if (Array.isArray(storedImgs)) {
      weaverRefImages.value = storedImgs;
    }

    if (!cur?.migratedLegacy && typeof localStorage !== 'undefined') {
      const migrated = migrateLegacyPersonaWeaverStorage(localStorage);
      if (migrated.foundLegacy) {
        const hasNewerServer = Boolean(cur?.updatedAt && (cur.history?.length || cur.userDraft?.result || cur.npcDraft?.result));
        if (!hasNewerServer) {
          settings().personaWeaver = migrated.config;
          saveSettings();
        } else {
          settings().personaWeaver = { ...normalizePersonaWeaverConfig(cur), migratedLegacy: true };
          saveSettings();
        }
        if (migrated.avatarImages.length > 0 && (!storedImgs || storedImgs.length === 0)) {
          weaverRefImages.value = migrated.avatarImages;
          await idbSet(REF_IMAGES_IDB_KEY, migrated.avatarImages);
        }
        bumpWeaver();
      } else if (!cur?.migratedLegacy) {
        settings().personaWeaver = { ...normalizePersonaWeaverConfig(cur), migratedLegacy: true };
      }
    }
  }
  return getWeaverConfig();
}

// ------------------------------------------------ 1. 参考图与头像读取 ---

async function compressDataUrlToJpeg(dataUrl: string, maxDim = 512, quality = 0.76): Promise<string> {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        const r = Math.min(maxDim / w, maxDim / h);
        w = Math.max(1, Math.round(w * r));
        h = Math.max(1, Math.round(h * r));
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext('2d');
      if (!g) {
        resolve(dataUrl);
        return;
      }
      g.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function addWeaverReferenceFiles(files: FileList | File[], modeTag: 'user' | 'npc'): Promise<number> {
  const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
  if (!arr.length) return 0;
  const added: WeaverAvatarRefImage[] = [];
  for (const file of arr) {
    const rawUrl = await new Promise<string>((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result ?? ''));
      fr.onerror = () => resolve('');
      fr.readAsDataURL(file);
    });
    if (!rawUrl.startsWith('data:image/')) continue;
    const compressed = await compressDataUrlToJpeg(rawUrl);
    added.push({
      id: `wimg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: file.name.replace(/\.[^.]+$/, '').slice(0, 32) || '参考图',
      dataUrl: compressed,
      tags: [modeTag],
      addedAt: Date.now(),
    });
  }
  if (!added.length) return 0;
  const next = [...added, ...weaverRefImages.value];
  weaverRefImages.value = next;
  await idbSet(REF_IMAGES_IDB_KEY, next);
  updateWeaverConfig((prev) => ({
    ...prev,
    selectedRefImageIds: [...new Set([...prev.selectedRefImageIds, ...added.map((a) => a.id)])],
  }));
  return added.length;
}

export async function removeWeaverReferenceImage(id: string): Promise<void> {
  const next = weaverRefImages.value.filter((x) => x.id !== id);
  weaverRefImages.value = next;
  await idbSet(REF_IMAGES_IDB_KEY, next);
  updateWeaverConfig((prev) => ({
    ...prev,
    selectedRefImageIds: prev.selectedRefImageIds.filter((x) => x !== id),
  }));
}

async function fetchPersonaAvatarDataUrl(avatarId: string): Promise<string | null> {
  if (!avatarId) return null;
  try {
    const url = personaImage(avatarId);
    if (!url || url.includes('user-default')) return null;
    if (url.startsWith('data:image/')) return compressDataUrlToJpeg(url);
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const raw = await new Promise<string>((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result ?? ''));
      fr.onerror = () => resolve('');
      fr.readAsDataURL(blob);
    });
    return raw.startsWith('data:image/') ? compressDataUrlToJpeg(raw) : null;
  } catch {
    return null;
  }
}

// ------------------------------------------------ 2. 角色、聊天、预设与世界书上下文收集 ---

export function listWeaverChannelOptions(): SubApiChannelOption[] {
  return listSubApiChannelOptions();
}

export function listWeaverPresetOptions(): { value: string; label: string }[] {
  const names = presetNames();
  return [
    { value: 'current', label: '跟随当前预设（含破限）' },
    { value: 'pure', label: '纯净模式（不受剧情续写预设干扰）' },
    ...names.map((n) => ({ value: n, label: `指定预设：${n}` })),
  ];
}

function resolvePresetSystemPrompt(strategy: string): string {
  if (strategy === 'pure') return '';
  const th = (window as unknown as { TavernHelper?: Any }).TavernHelper;
  const pickSystemPrompts = (prompts: unknown): string => {
    if (!Array.isArray(prompts)) return '';
    return prompts
      .filter((p: Any) => {
        if (!p || p.enabled === false) return false;
        const id = String(p.identifier ?? p.id ?? '');
        return (
          p.role === 'system' ||
          ['main', 'jailbreak', 'nsfw', 'jailbreak_prompt', 'main_prompt'].includes(id)
        );
      })
      .map((p: Any) => String(p.content ?? '').trim())
      .filter(Boolean)
      .join('\n\n');
  };

  if (strategy && strategy !== 'current') {
    try {
      const thPreset = th?.getPreset?.(strategy);
      const fromTh = pickSystemPrompts(thPreset?.prompts);
      if (fromTh) return fromTh;
    } catch { /* fallback */ }
    try {
      const stPreset = ctx().getPresetManager?.()?.getCompletionPresetByName?.(strategy);
      const fromSt = pickSystemPrompts(stPreset?.prompts);
      if (fromSt) return fromSt;
    } catch { /* fallback */ }
  }

  try {
    const thCur = th?.getPreset?.('in_use');
    const fromTh = pickSystemPrompts(thCur?.prompts);
    if (fromTh) return fromTh;
  } catch { /* fallback */ }

  try {
    const ccs = ctx().chatCompletionSettings;
    const fromCcs = pickSystemPrompts(ccs?.prompts);
    if (fromCcs) return fromCcs;
    const main = String(ccs?.main_prompt ?? '').trim();
    const jb = ccs?.jailbreak_toggle ? String(ccs?.jailbreak_prompt ?? '').trim() : '';
    return [main, jb].filter(Boolean).join('\n\n');
  } catch {
    return '';
  }
}

export async function readCurrentCharacterMaterial(): Promise<{
  charName: string;
  charAvatar: string;
  charInfoText: string;
  charPersonaText: string;
  greetings: { index: number; label: string; content: string }[];
}> {
  const ch = currentCharacter();
  if (!ch) {
    return { charName: '', charAvatar: '', charInfoText: '', charPersonaText: 'No Character Selected', greetings: [] };
  }
  const avatar = String(ch.avatar ?? '');
  const full = (avatar ? await ensureFullCharacter(avatar) : null) ?? ch;
  const data = full?.data ?? full ?? {};
  const charName = String(full?.name ?? ch.name ?? 'Char').trim() || 'Char';
  const desc = String(data.description ?? full?.description ?? '').trim();
  const pers = String(data.personality ?? full?.personality ?? '').trim();
  const scen = String(data.scenario ?? full?.scenario ?? '').trim();

  const infoParts: string[] = [];
  if (desc) infoParts.push(`Description:\n${desc}`);
  if (pers) infoParts.push(`Personality:\n${pers}`);
  if (scen) infoParts.push(`Scenario:\n${scen}`);

  const personaParts = [`Name: ${charName}`, ...infoParts];

  const greetings: { index: number; label: string; content: string }[] = [];
  const firstMes = String(data.first_mes ?? full?.first_mes ?? '');
  if (firstMes.trim()) {
    const parsed = parseGreetingMetaAndBody(firstMes);
    greetings.push({
      index: 0,
      label: parsed.title ? `#1 · ${parsed.title}` : '开场白 #1（主开场）',
      content: firstMes,
    });
  }
  const alts = Array.isArray(data.alternate_greetings) ? data.alternate_greetings : [];
  alts.forEach((raw: unknown, idx: number) => {
    const text = String(raw ?? '');
    if (!text.trim()) return;
    const parsed = parseGreetingMetaAndBody(text);
    greetings.push({
      index: idx + 1,
      label: parsed.title ? `#${idx + 2} · ${parsed.title}` : `开场白 #${idx + 2}`,
      content: text,
    });
  });

  return {
    charName,
    charAvatar: avatar,
    charInfoText: infoParts.join('\n\n'),
    charPersonaText: personaParts.join('\n\n'),
    greetings,
  };
}

export function readCurrentChatRawFloors(): RawChatFloorInput[] {
  try {
    const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
    return chat.map((m, idx) => ({
      floorId: idx,
      isUser: Boolean(m?.is_user),
      name: String(m?.name ?? (m?.is_user ? 'User' : 'Char')),
      text: String(m?.mes ?? ''),
    }));
  } catch {
    return [];
  }
}

export function scanCurrentChatXmlTags(limit = 30): { tag: string; count: number }[] {
  try {
    const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
    return scanMessageXmlTags(chat, limit);
  } catch {
    return [];
  }
}

export function detectContextWorldBookNames(extraBooks: readonly string[] = []): string[] {
  const out = new Set<string>();
  const ch = currentCharacter();
  if (ch) {
    const info = cardInfo(ch);
    if (info.world.state === 'ok' && info.world.name) out.add(info.world.name);
  }
  const scopes = currentBookScopes();
  for (const b of scopes.character) out.add(b);
  for (const b of scopes.chat) out.add(b);
  for (const b of scopes.persona) out.add(b);
  for (const b of extraBooks) {
    if (b && worldNames().includes(b)) out.add(b);
  }
  return [...out].filter(Boolean);
}

export interface WeaverWorldEntrySummary {
  uid: string;
  title: string;
  content: string;
  enabled: boolean;
  positionLabel: string;
}

function posShortLabel(pos: unknown, depth: unknown): string {
  const num = Number(pos);
  if (num === 0 || pos === 'before_character_definition') return '角前';
  if (num === 1 || pos === 'after_character_definition') return '角后';
  if (num === 2 || num === 3) return '示例';
  if (num === 4 || String(pos).includes('depth')) return `@D${Number(depth ?? 4)}`;
  return '常驻';
}

export async function loadWeaverWorldBookEntries(bookName: string): Promise<WeaverWorldEntrySummary[]> {
  const clean = bookName.trim();
  if (!clean) return [];
  try {
    const loader = loaded.worldInfo?.loadWorldInfo ?? ctx().loadWorldInfo;
    if (typeof loader === 'function') {
      const data = await loader(clean);
      const entriesObj = data?.entries;
      if (entriesObj && typeof entriesObj === 'object') {
        return Object.entries(entriesObj).map(([k, raw]: [string, Any]) => {
          const uid = String(raw?.uid ?? k);
          const keys = Array.isArray(raw?.key) ? raw.key.join(', ') : String(raw?.key ?? '');
          const title = String(raw?.comment || keys || `条目 #${uid}`).trim();
          return {
            uid,
            title,
            content: String(raw?.content ?? ''),
            enabled: !raw?.disable,
            positionLabel: posShortLabel(raw?.position, raw?.depth ?? raw?.extensions?.depth),
          };
        });
      }
    }
  } catch { /* fallback below */ }

  const th = (window as unknown as { TavernHelper?: Any }).TavernHelper;
  if (typeof th?.getLorebookEntries === 'function') {
    try {
      const list: Any[] = await th.getLorebookEntries(clean);
      return list.map((e) => ({
        uid: String(e.uid),
        title: String(e.comment || (Array.isArray(e.keys) ? e.keys.join(', ') : e.keys) || `条目 #${e.uid}`),
        content: String(e.content ?? ''),
        enabled: Boolean(e.enabled),
        positionLabel: posShortLabel(e.position?.type ?? e.position, e.depth),
      }));
    } catch { /* ignore */ }
  }
  return [];
}

async function collectSelectedWorldInfoText(
  cfg: PersonaWeaverConfig,
  charAvatar: string,
): Promise<string> {
  const books = detectContextWorldBookNames(cfg.extraWorldBooks).slice(0, 15);
  if (!books.length) return '';
  const charKey = charAvatar || '__global__';
  const savedMap = cfg.wiSelections[charKey] ?? {};
  const chunks: string[] = [];

  for (const book of books) {
    const entries = await loadWeaverWorldBookEntries(book);
    const savedUids = savedMap[book];
    const picked = Array.isArray(savedUids)
      ? entries.filter((e) => savedUids.includes(e.uid))
      : entries.filter((e) => e.enabled);
    for (const e of picked) {
      if (e.content.trim()) {
        chunks.push(`[DB:${book} · ${e.title}]\n${e.content.trim()}`);
      }
    }
  }
  return chunks.join('\n\n');
}

// ------------------------------------------------ 3. 大模型执行（自动兼容无 Prefill 重试 + 可中止） ---

export function abortWeaverGeneration(): void {
  if (activeAbortCtrl) {
    activeAbortCtrl.abort();
    activeAbortCtrl = null;
  }
}

async function dispatchWeaverMessages(
  channelId: string,
  messages: Array<{ role: string; content: unknown }>,
  signal: AbortSignal,
): Promise<string> {
  const endpoint = resolveSubApiEndpoint(channelId);
  if (endpoint) {
    let apiKey = endpoint.apiKey;
    if (!apiKey && endpoint.vaultEntry) {
      apiKey = await readApiEntryKey(endpoint.vaultEntry);
    }
    const customSecretId = !apiKey && endpoint.vaultEntry?.source === 'custom' ? endpoint.vaultEntry.secretId : undefined;
    if (customSecretId) await verifyApiSecretBinding('custom', customSecretId);
    return requestChatViaStProxy({
      rawUrl: endpoint.rawUrl,
      apiKey,
      customSecretId,
      model: endpoint.model,
      temperature: 0.95,
      maxTokens: 16384,
      reasoningEffort: endpoint.reasoningEffort,
      stream: endpoint.stream,
      messages,
      signal,
    });
  }

  // 走酒馆当前主聊天连接
  const th = (window as unknown as { TavernHelper?: Any }).TavernHelper;
  if (typeof th?.generateRaw === 'function') {
    const out = await th.generateRaw({
      user_input: '',
      ordered_prompts: messages,
      overrides: {
        world_info_before: '',
        world_info_after: '',
        persona_description: '',
        char_description: '',
        char_personality: '',
        scenario: '',
        dialogue_examples: '',
        chat_history: { prompts: [], with_depth_entries: false, author_note: '' },
      },
      injects: [],
      max_chat_history: 0,
    });
    if (typeof out === 'string' && out.trim()) return out;
  }

  const c = ctx();
  const flatMessages = messages.map((m) => ({
    role: m.role,
    content: Array.isArray(m.content)
      ? m.content
          .filter((b: Any) => b?.type === 'text')
          .map((b: Any) => String(b.text ?? ''))
          .join('\n\n')
      : String(m.content ?? ''),
  }));

  if (typeof c?.generateRaw === 'function') {
    const out = await c.generateRaw({ prompt: flatMessages, responseLength: 16384 });
    if (typeof out === 'string' && out.trim()) return out;
  }
  if (typeof c?.generateQuietPrompt === 'function') {
    const joined = flatMessages.map((m) => m.content).filter(Boolean).join('\n\n');
    const out = await c.generateQuietPrompt({ quietPrompt: joined });
    if (typeof out === 'string' && out.trim()) return out;
  }
  throw new Error('当前未连接可用的聊天模型，请先在「模型与API」连接主模型或选择一条副 API。');
}

export interface ExecuteWeaverParams {
  op: WeaverOperationKind;
  targetMode: 'user' | 'npc';
  targetPersonaAvatarId?: string;
  requestText: string;
  currentText?: string;
  greetingIndex?: number | null;
  chatInferOverride?: {
    enabled: boolean;
    preset?: WeaverChatHistoryFilterPreset;
    useManualTags?: boolean;
  };
}

type WeaverChatHistoryFilterPreset = '10' | '20' | '30' | '50' | 'all' | 'custom';

export async function executeWeaverGeneration(params: ExecuteWeaverParams): Promise<string> {
  await ensurePersonaWeaverLoaded();
  const cfg = getWeaverConfig();
  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;
  weaverBusy.value = true;

  try {
    const personaId = params.targetPersonaAvatarId || currentPersona();
    const userName = personaId ? personaName(personaId) : 'User';
    const userPersonaText = personaId ? personaDesc(personaId) : cfg.userDraft.result;

    const charMat = await readCurrentCharacterMaterial();
    const wiText = await collectSelectedWorldInfoText(cfg, charMat.charAvatar);

    let greetingsText = '';
    if (typeof params.greetingIndex === 'number' && params.greetingIndex >= 0) {
      greetingsText = charMat.greetings.find((g) => g.index === params.greetingIndex)?.content ?? '';
    } else if (params.greetingIndex === undefined && charMat.greetings.length > 0) {
      const activeSwipe = Number(ctx().chat?.[0]?.swipe_id ?? 0);
      greetingsText =
        charMat.greetings.find((g) => g.index === activeSwipe)?.content ?? charMat.greetings[0]?.content ?? '';
    }

    const chatInferEnabled = params.chatInferOverride
      ? params.chatInferOverride.enabled
      : cfg.chatFilter.enabled;
    let chatHistoryText = '';
    if (chatInferEnabled) {
      const floors = readCurrentChatRawFloors();
      const useTags = params.chatInferOverride?.useManualTags ?? true;
      const formatted = formatFilteredChatHistory(floors, {
        preset: params.chatInferOverride?.preset ?? cfg.chatFilter.preset,
        floorFrom: params.chatInferOverride ? '' : cfg.chatFilter.floorFrom,
        floorTo: params.chatInferOverride ? '' : cfg.chatFilter.floorTo,
        includeTags: useTags ? cfg.chatFilter.includeTags : [],
        excludeTags: useTags ? cfg.chatFilter.excludeTags : [],
      });
      chatHistoryText = formatted.text;
    }

    const refDataUrls: string[] = [];
    const isTemplateOrOpening =
      params.op === 'template_gen' ||
      params.op === 'template_refine' ||
      params.op === 'opening_gen' ||
      params.op === 'opening_refine';
    if (!isTemplateOrOpening) {
      if (params.targetMode === 'user' && cfg.useCurrentAvatarRef && personaId) {
        const curAv = await fetchPersonaAvatarDataUrl(personaId);
        if (curAv) refDataUrls.push(curAv);
      }
      for (const id of cfg.selectedRefImageIds) {
        const hit = weaverRefImages.value.find((img) => img.id === id && img.tags.includes(params.targetMode));
        if (hit?.dataUrl) refDataUrls.push(hit.dataUrl);
      }
    }

    const templateText = params.targetMode === 'npc' ? cfg.npcDraft.template : cfg.userDraft.template;
    const resolvedPresetSys = resolvePresetSystemPrompt(cfg.presetStrategy);

    const built = buildWeaverPromptMessages({
      op: params.op,
      targetMode: params.targetMode,
      userName,
      charName: charMat.charName || 'Char',
      charInfoText: charMat.charInfoText,
      charPersonaText: charMat.charPersonaText,
      userPersonaText,
      wiText,
      greetingsText,
      templateText,
      requestText: params.requestText,
      currentText: params.currentText ?? '',
      chatHistoryText,
      chatInferEnabled,
      presetStrategy: cfg.presetStrategy,
      resolvedPresetSystemPrompt: resolvedPresetSys,
      referenceImageDataUrls: refDataUrls,
      customPrompts: cfg.prompts,
    });

    weaverLastDebugPrompt.value = built.debugPreview;

    let rawReply = '';
    try {
      rawReply = await dispatchWeaverMessages(cfg.channelId, built.messages, ctrl.signal);
    } catch (err) {
      const msg = String((err as Error)?.message ?? err).toLowerCase();
      const canRetryNoPrefill =
        Boolean(built.prefill) &&
        !ctrl.signal.aborted &&
        (msg.includes('400') || msg.includes('bad request') || msg.includes('prefill') || msg.includes('assistant'));
      if (!canRetryNoPrefill) throw err;
      rawReply = await dispatchWeaverMessages(cfg.channelId, built.messagesWithoutPrefill, ctrl.signal);
    }

    if (!rawReply.trim()) {
      throw new Error('模型返回内容为空，请换一个模型渠道或切换到带破限的预设重试。');
    }

    if (params.op === 'opening_gen' || params.op === 'opening_refine') {
      return rawReply.trim();
    }
    return extractYamlResultFromReply(rawReply, built.prefill);
  } finally {
    if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
    weaverBusy.value = false;
  }
}

// ------------------------------------------------ 4. 历史记录管理 ---

export function recordWeaverHistory(entry: {
  title?: string;
  request: string;
  resultText: string;
  genType: WeaverHistoryRecord['genType'];
  openingSlides?: string[];
}): WeaverHistoryRecord {
  const chName = currentCharacter()?.name || '通用';
  const curPid = currentPersona();
  const uName = curPid ? personaName(curPid) : 'User';
  let autoTitle = entry.title?.trim() || '';
  if (!autoTitle) {
    if (entry.genType === 'opening') autoTitle = `定制开场白 · ${chName}`;
    else if (entry.genType === 'user_template') autoTitle = `User 模版 · ${chName}`;
    else if (entry.genType === 'npc_template') autoTitle = `NPC 模版 · ${chName}`;
    else if (entry.genType === 'npc_persona') {
      const names = extractPersonaNamesFromYaml(entry.resultText);
      autoTitle = `NPC：${names[0] || '角色'} @ ${chName}`;
    } else {
      autoTitle = `${uName} & ${chName}`;
    }
  }
  const rec: WeaverHistoryRecord = {
    id: `wh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: autoTitle,
    request: entry.request,
    resultText: entry.resultText,
    genType: entry.genType,
    timestamp: new Date().toLocaleString('zh-CN', { hour12: false }),
    ...(entry.openingSlides ? { openingSlides: entry.openingSlides } : {}),
  };
  updateWeaverConfig((prev) => ({
    ...prev,
    history: [rec, ...prev.history].slice(0, MAX_WEAVER_HISTORY),
  }));
  return rec;
}

export function deleteWeaverHistoryRecord(id: string): void {
  updateWeaverConfig((prev) => ({
    ...prev,
    history: prev.history.filter((h) => h.id !== id),
  }));
}

export function clearWeaverHistory(): void {
  updateWeaverConfig((prev) => ({ ...prev, history: [] }));
}

// ------------------------------------------------ 5. 落地保存：人设 / 新人设 / 衣柜快照 / 原生世界书 / 角色开场白 ---

export async function applyWeaverResultToPersona(
  text: string,
  targetAvatarId?: string,
  switchNow = false,
): Promise<boolean> {
  const trimmed = text.trim();
  if (!trimmed) {
    toast('warning', '生成结果为空，无法写入人设');
    return false;
  }
  const pid = targetAvatarId || currentPersona();
  if (!pid) {
    toast('warning', '当前尚未选中任何 User 人设，请使用「另存为新人设」');
    return false;
  }
  setPersonaDesc(pid, trimmed);
  if (switchNow && currentPersona() !== pid) {
    await switchUserAvatarSafely(pid);
  }
  archiveVersion.value++;
  ecosystemTick.value++;
  maybeUpdateAutoAnchorAfterManualSave('user', trimmed);
  toast('success', `已更新人设「${personaName(pid)}」的设定描述`, APP_NAME);
  return true;
}

export async function saveWeaverResultAsNewPersona(
  name: string,
  text: string,
  switchNow = true,
): Promise<string | null> {
  const cleanName = name.trim();
  const cleanText = text.trim();
  if (!cleanName || !cleanText) return null;
  const newId = await createPersona({ name: cleanName, description: cleanText });
  if (switchNow) {
    await switchUserAvatarSafely(newId);
  }
  archiveVersion.value++;
  ecosystemTick.value++;
  toast('success', `已新建人设「${cleanName}」${switchNow ? '并切换启用' : ''}`, APP_NAME);
  return newId;
}

export function saveWeaverResultAsWardrobeSnapshot(
  avatarId: string,
  snapshotName: string,
  text: string,
  applyLive = true,
): boolean {
  const cleanName = snapshotName.trim();
  const cleanText = text.trim();
  if (!avatarId || !cleanName || !cleanText) return false;
  const es = ctx().extensionSettings;
  const store = (es['st-persona-wardrobe'] ??= { enabled: true, groups: [], profiles: {} });
  store.profiles ??= {};
  const prof = (store.profiles[avatarId] ??= {
    favorite: false,
    groups: [],
    boundCharacters: [],
    note: '',
    extraWorldbooks: [],
    traits: [],
    presets: [],
    activePresetId: '',
  });
  if (!Array.isArray(prof.presets)) prof.presets = [];

  const snapId = `preset_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const lorebook = String(ctx().powerUserSettings?.persona_lore?.[avatarId] ?? '');
  prof.presets.push({
    id: snapId,
    name: cleanName,
    updatedAt: Date.now(),
    description: cleanText,
    lorebook,
    primaryEntryStates: {},
    extraWorldbooks: structuredClone(prof.extraWorldbooks ?? []),
    traits: structuredClone(prof.traits ?? []),
  });
  if (applyLive) {
    prof.activePresetId = snapId;
    setPersonaDesc(avatarId, cleanText);
  }
  saveSettings();
  ecosystemTick.value++;
  archiveVersion.value++;
  window.dispatchEvent(new CustomEvent('stm:resources-mutated'));
  toast('success', `已存入「${personaName(avatarId)}」的衣柜状态快照「${cleanName}」`, APP_NAME);
  return true;
}

export async function syncWeaverResultToWorldBook(params: {
  targetMode: 'user' | 'npc';
  content: string;
  preferredBookName?: string;
  preferredEntryUid?: string;
  fallbackName?: string;
}): Promise<{ ok: boolean; bookName?: string; entryTitle?: string; entryUid?: string }> {
  const content = params.content.trim();
  if (!content) {
    toast('warning', '内容为空，无法写入世界书');
    return { ok: false };
  }

  let targetBook = params.preferredBookName?.trim() || '';
  if (!targetBook || !worldNames().includes(targetBook)) {
    const detected = detectContextWorldBookNames(getWeaverConfig().extraWorldBooks);
    targetBook = detected[0] ?? '';
  }
  if (!targetBook) {
    toast('warning', '当前角色卡暂未绑定世界书，请先在「参考来源」指定一本世界书或给角色卡绑定世界书。', APP_NAME);
    return { ok: false };
  }

  const isNpc = params.targetMode === 'npc';
  let entryTitle = '';
  let entryKeys: string[] = [];

  if (isNpc) {
    const names = extractPersonaNamesFromYaml(content);
    if (!names.length) {
      const fb = params.fallbackName?.trim() || '剧情角色';
      names.push(fb);
    }
    entryTitle = `NPC:${names.join('&')}`;
    entryKeys = generateMultiNpcKeywords(names, content, ['NPC']);
  } else {
    const names = extractPersonaNamesFromYaml(content);
    const curPid = currentPersona();
    const userName = names[0] || params.fallbackName?.trim() || (curPid ? personaName(curPid) : 'User');
    entryTitle = `USER:${userName}`;
    entryKeys = generateSmartWorldbookKeywords(userName, content, ['User']);
  }

  // 1) 优先走酒馆原生 worldInfo 模块直接落盘并热刷原生面板（零插件依赖）
  const wi = loaded.worldInfo;
  if (typeof wi?.loadWorldInfo === 'function' && typeof wi?.saveWorldInfo === 'function') {
    try {
      const bookData = await wi.loadWorldInfo(targetBook);
      if (bookData && typeof bookData === 'object') {
        bookData.entries ??= {};
        const entries = bookData.entries as Record<string, Any>;
        let hitKey: string | undefined;

        if (params.preferredEntryUid && entries[params.preferredEntryUid]) {
          hitKey = params.preferredEntryUid;
        } else {
          hitKey = Object.keys(entries).find((k) => {
            const e = entries[k];
            if (!e) return false;
            if (params.preferredEntryUid && String(e.uid) === String(params.preferredEntryUid)) return true;
            return String(e.comment ?? '').trim() === entryTitle;
          });
        }

        let finalUid = '';
        if (hitKey && entries[hitKey]) {
          const entry = entries[hitKey];
          entry.comment = entryTitle;
          entry.content = content;
          entry.key = entryKeys;
          entry.disable = false;
          finalUid = String(entry.uid ?? hitKey);
        } else {
          let created: Any = null;
          if (typeof wi.createWorldInfoEntry === 'function') {
            created = wi.createWorldInfoEntry(targetBook, bookData);
          }
          if (!created) {
            const maxUid = Object.values(entries).reduce((mx, e: Any) => Math.max(mx, Number(e?.uid) || 0), -1);
            const nextUid = maxUid + 1;
            created = {
              uid: nextUid,
              key: [],
              keysecondary: [],
              comment: '',
              content: '',
              constant: false,
              selective: true,
               selectiveLogic: 0,
              addMemo: true,
              order: 100,
              position: 0,
              disable: false,
              excludeRecursion: false,
              preventRecursion: false,
              delayUntilRecursion: false,
              probability: 100,
              useProbability: true,
              depth: 4,
              group: '',
              groupOverride: false,
              groupWeight: 100,
              scanDepth: null,
              caseSensitive: null,
              matchWholeWords: null,
              useGroupScoring: null,
              automationId: '',
              role: 0,
              vectorized: false,
              extensions: { position: 0, exclude_recursion: false, display_index: nextUid, probability: 100, useProbability: true, depth: 4, selectiveLogic: 0, role: 0 },
            };
            entries[String(nextUid)] = created;
          }
          created.comment = entryTitle;
          created.content = content;
          created.key = entryKeys;
          created.selective = true;
          created.constant = false;
          created.disable = false;
          created.position = 0;
          if (created.extensions && typeof created.extensions === 'object') {
            created.extensions.position = 0;
          }
          finalUid = String(created.uid ?? '');
        }

        await wi.saveWorldInfo(targetBook, bookData, true);
        try { await wi.reloadEditor?.(targetBook, false); } catch { /* ignore */ }
        window.dispatchEvent(new CustomEvent('stm:resources-mutated'));
        refreshEnv();
        maybeUpdateAutoAnchorAfterManualSave(params.targetMode, content);
        toast('success', `已写入世界书「${targetBook}」条目「${entryTitle}」（触发词：${entryKeys.join('、')}）`, APP_NAME);
        return { ok: true, bookName: targetBook, entryTitle, entryUid: finalUid };
      }
    } catch (err) {
      console.warn('[StarPort] native worldInfo write fallback to TavernHelper:', err);
    }
  }

  // 2) 兜底：TavernHelper
  const th = (window as unknown as { TavernHelper?: Any }).TavernHelper;
  if (typeof th?.getLorebookEntries === 'function') {
    try {
      const list: Any[] = await th.getLorebookEntries(targetBook);
      const existing = list.find(
        (e) =>
          (params.preferredEntryUid && String(e.uid) === String(params.preferredEntryUid)) ||
          String(e.comment ?? '').trim() === entryTitle,
      );
      let finalUid = '';
      if (existing) {
        await th.setLorebookEntries(targetBook, [
          { uid: existing.uid, comment: entryTitle, content, keys: entryKeys, enabled: true },
        ]);
        finalUid = String(existing.uid);
      } else {
        const created = await th.createLorebookEntries(targetBook, [
          {
            comment: entryTitle,
            keys: entryKeys,
            content,
            enabled: true,
            selective: true,
            constant: false,
            position: { type: 'before_character_definition' },
          },
        ]);
        finalUid = String(created?.[0]?.uid ?? '');
      }
      window.dispatchEvent(new CustomEvent('stm:resources-mutated'));
      refreshEnv();
      maybeUpdateAutoAnchorAfterManualSave(params.targetMode, content);
      toast('success', `已写入世界书「${targetBook}」条目「${entryTitle}」`, APP_NAME);
      return { ok: true, bookName: targetBook, entryTitle, entryUid: finalUid };
    } catch (e) {
      toast('error', `写入世界书失败：${(e as Error).message}`, APP_NAME);
      return { ok: false };
    }
  }

  toast('error', '当前酒馆环境无法读写世界书，请稍后刷新页面重试。', APP_NAME);
  return { ok: false };
}

export async function addWeaverOpeningToCharacter(
  content: string,
  titleLabel?: string,
  jumpNow = false,
): Promise<boolean> {
  const cleanBody = content.trim();
  if (!cleanBody) return false;
  if (!currentCharacter()) {
    toast('warning', '请先打开一张角色卡，再将开场白加入卡片。', APP_NAME);
    return false;
  }
  const loadedGreetings = await loadCurrentGreetings();
  const title = titleLabel?.trim() || `AI 定制开场 #${loadedGreetings.items.length + 1}`;
  const raw = serializeGreetingMetaAndBody({ title, body: cleanBody });
  const newItem: GreetingItem = {
    index: loadedGreetings.items.length,
    raw,
    title,
    desc: '',
    group: 'AI 编织',
    body: cleanBody,
    modified: true,
  };
  const nextItems = [...loadedGreetings.items, newItem];
  const ok = await saveCharacterGreetings(nextItems);
  if (ok && jumpNow) {
    const allRaws = nextItems.map((it) => (it.modified ? serializeGreetingMetaAndBody(it) : it.raw));
    await jumpToGreetingSwipe(newItem.index, allRaws);
  }
  return ok;
}

// ------------------------------------------------ 6. 按聊天楼层自动更新人设与分支快照 ---

export function currentWeaverChatKey(): string {
  try {
    const c = ctx();
    const charId = c.characterId ?? 'none';
    const chatFile =
      c.getCurrentChatId?.() ||
      c.chatMetadata?.chat_file_name ||
      c.chatMetadata?.chat_id ||
      'default';
    return `${charId}_${chatFile}`;
  } catch {
    return 'unknown';
  }
}

export function currentWeaverFloorCount(): number {
  try {
    const chat = ctx().chat;
    return Array.isArray(chat) ? chat.length : 0;
  } catch {
    return 0;
  }
}

function ensureChatAutoState(
  chatStates: Record<string, WeaverAutoChatState>,
  chatKey: string,
): WeaverAutoChatState {
  const cur = chatStates[chatKey];
  if (cur) {
    return {
      lastUpdateFloor: cur.lastUpdateFloor ?? null,
      lastUpdateTime: cur.lastUpdateTime ?? null,
      userUpdateCount: Number(cur.userUpdateCount) || 0,
      npcUpdateCount: Number(cur.npcUpdateCount) || 0,
      snapshots: Array.isArray(cur.snapshots) ? [...cur.snapshots] : [],
    };
  }
  return {
    lastUpdateFloor: null,
    lastUpdateTime: null,
    userUpdateCount: 0,
    npcUpdateCount: 0,
    snapshots: [],
  };
}

function appendFloorSnapshot(
  snapshots: WeaverAutoSnapshot[],
  floor: number,
  mode: 'user' | 'npc',
  content: string,
): WeaverAutoSnapshot[] {
  const next = [...snapshots];
  const nowStr = new Date().toLocaleString('zh-CN', { hour12: false });
  const last = next[next.length - 1];
  if (last && last.floor === floor) {
    next[next.length - 1] = {
      ...last,
      time: nowStr,
      ...(mode === 'npc' ? { npc: content } : { user: content }),
    };
  } else {
    next.push({
      floor,
      time: nowStr,
      ...(mode === 'npc' ? { npc: content } : { user: content }),
    });
  }
  if (next.length > MAX_WEAVER_SNAPSHOTS_PER_CHAT) {
    next.splice(0, next.length - MAX_WEAVER_SNAPSHOTS_PER_CHAT);
  }
  return next;
}

function maybeUpdateAutoAnchorAfterManualSave(mode: 'user' | 'npc', content: string): void {
  const cfg = getWeaverConfig();
  if (!cfg.autoUpdate.enabled) return;
  const floor = currentWeaverFloorCount();
  if (floor <= 0) return;
  const chatKey = currentWeaverChatKey();
  updateWeaverConfig((prev) => {
    const chatState = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
    const wasNull = chatState.lastUpdateFloor === null;
    chatState.lastUpdateFloor = floor;
    chatState.lastUpdateTime = new Date().toLocaleString('zh-CN', { hour12: false });
    chatState.snapshots = appendFloorSnapshot(chatState.snapshots, floor, mode, content);
    if (wasNull) {
      toast('info', `已将人设自动更新锚点设为第 ${floor} 楼`, APP_NAME);
    }
    return {
      ...prev,
      autoUpdate: {
        ...prev.autoUpdate,
        chatStates: {
          ...prev.autoUpdate.chatStates,
          [chatKey]: chatState,
        },
      },
    };
  });
}

export function setCurrentFloorAsWeaverAnchor(): void {
  const floor = currentWeaverFloorCount();
  if (floor <= 0) {
    toast('warning', '当前还没有聊天楼层记录');
    return;
  }
  const chatKey = currentWeaverChatKey();
  updateWeaverConfig((prev) => {
    const st = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
    st.lastUpdateFloor = floor;
    st.lastUpdateTime = new Date().toLocaleString('zh-CN', { hour12: false });
    return {
      ...prev,
      autoUpdate: {
        ...prev.autoUpdate,
        chatStates: { ...prev.autoUpdate.chatStates, [chatKey]: st },
      },
    };
  });
  toast('success', `已将当前第 ${floor} 楼设为自动更新锚点`, APP_NAME);
}

export function resetCurrentChatAutoState(): void {
  const chatKey = currentWeaverChatKey();
  updateWeaverConfig((prev) => {
    const nextStates = { ...prev.autoUpdate.chatStates };
    delete nextStates[chatKey];
    return {
      ...prev,
      autoUpdate: { ...prev.autoUpdate, chatStates: nextStates },
    };
  });
  toast('success', '已重置当前存档的自动更新锚点与计数', APP_NAME);
}

async function runSingleAutoUpdateTarget(targetMode: 'user' | 'npc'): Promise<string> {
  const cfg = getWeaverConfig();
  const curPid = currentPersona();
  const currentText =
    targetMode === 'npc'
      ? cfg.npcDraft.result
      : (curPid ? personaDesc(curPid) : '') || cfg.userDraft.result;

  return executeWeaverGeneration({
    op: 'persona_refine',
    targetMode,
    requestText: '[基于最新聊天记录自动推断并更新设定]',
    currentText,
    greetingIndex: null,
    chatInferOverride: {
      enabled: true,
      preset: cfg.autoUpdate.contextRange === '80' ? '50' : cfg.autoUpdate.contextRange,
      useManualTags: cfg.autoUpdate.useManualTags,
    },
  });
}

export async function applyAutoUpdateFinalText(
  targetMode: 'user' | 'npc',
  finalText: string,
  floor: number,
): Promise<void> {
  const cfg = getWeaverConfig();
  const tConf = cfg.autoUpdate.targets[targetMode];

  if (targetMode === 'user') {
    if (cfg.autoUpdate.targets.user.applyPersona && currentPersona()) {
      setPersonaDesc(currentPersona(), finalText);
    }
    if (tConf.syncWorldBook) {
      const res = await syncWeaverResultToWorldBook({
        targetMode: 'user',
        content: finalText,
        preferredBookName: cfg.autoUpdate.targets.user.wiBookName,
        preferredEntryUid: cfg.autoUpdate.targets.user.wiEntryUid,
      });
      if (res.ok && res.bookName && res.entryUid) {
        updateWeaverConfig((prev) => ({
          ...prev,
          autoUpdate: {
            ...prev.autoUpdate,
            targets: {
              ...prev.autoUpdate.targets,
              user: {
                ...prev.autoUpdate.targets.user,
                wiBookName: res.bookName!,
                wiEntryUid: res.entryUid!,
              },
            },
          },
        }));
      }
    }
  } else if (tConf.syncWorldBook) {
    const res = await syncWeaverResultToWorldBook({
      targetMode: 'npc',
      content: finalText,
      preferredBookName: cfg.autoUpdate.targets.npc.wiBookName,
      preferredEntryUid: cfg.autoUpdate.targets.npc.wiEntryUid,
    });
    if (res.ok && res.bookName && res.entryUid) {
      updateWeaverConfig((prev) => ({
        ...prev,
        autoUpdate: {
          ...prev.autoUpdate,
          targets: {
            ...prev.autoUpdate.targets,
            npc: {
              ...prev.autoUpdate.targets.npc,
              wiBookName: res.bookName!,
              wiEntryUid: res.entryUid!,
            },
          },
        },
      }));
    }
  }

  const chatKey = currentWeaverChatKey();
  updateWeaverConfig((prev) => {
    const st = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
    st.lastUpdateFloor = floor;
    st.lastUpdateTime = new Date().toLocaleString('zh-CN', { hour12: false });
    if (targetMode === 'npc') st.npcUpdateCount += 1;
    else st.userUpdateCount += 1;
    st.snapshots = appendFloorSnapshot(st.snapshots, floor, targetMode, finalText);
    return {
      ...prev,
      ...(targetMode === 'npc'
        ? { npcDraft: { ...prev.npcDraft, result: finalText } }
        : { userDraft: { ...prev.userDraft, result: finalText } }),
      autoUpdate: {
        ...prev.autoUpdate,
        chatStates: { ...prev.autoUpdate.chatStates, [chatKey]: st },
      },
    };
  }, { flush: true });
}

export async function triggerWeaverAutoUpdateNow(manual = false): Promise<void> {
  if (autoUpdateRunning || weaverBusy.value) return;
  await ensurePersonaWeaverLoaded();
  const cfg = getWeaverConfig();
  const targets: ('user' | 'npc')[] = [];
  if (cfg.autoUpdate.targets.user.enabled) targets.push('user');
  if (cfg.autoUpdate.targets.npc.enabled) targets.push('npc');
  if (!targets.length) {
    if (manual) toast('warning', '请先至少勾选一个更新目标（User 人设或 NPC 人设）');
    return;
  }

  const floor = currentWeaverFloorCount();
  if (floor <= 0) {
    if (manual) toast('warning', '当前对话还没有楼层记录');
    return;
  }

  autoUpdateRunning = true;
  try {
    if (!manual && cfg.autoUpdate.confirmMode === 'notify') {
      toast('info', `已聊到第 ${floor} 楼，可在「人设衣柜 › AI 编织」根据最新剧情更新人设。`, 'AI 人设编织');
      const chatKey = currentWeaverChatKey();
      updateWeaverConfig((prev) => {
        const st = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
        st.lastUpdateFloor = Math.max(0, floor - prev.autoUpdate.delay);
        return {
          ...prev,
          autoUpdate: {
            ...prev.autoUpdate,
            chatStates: { ...prev.autoUpdate.chatStates, [chatKey]: st },
          },
        };
      });
      return;
    }

    const generated: Partial<Record<'user' | 'npc', string>> = {};
    for (const mode of targets) {
      try {
        const res = await runSingleAutoUpdateTarget(mode);
        if (res.trim().length >= 20) generated[mode] = res.trim();
      } catch (err) {
        toast('error', `${mode === 'user' ? 'User' : 'NPC'} 自动更新失败：${(err as Error).message}`, APP_NAME);
      }
    }

    const hitModes = Object.keys(generated) as ('user' | 'npc')[];
    if (!hitModes.length) return;

    if (!manual && cfg.autoUpdate.confirmMode === 'silent') {
      for (const m of hitModes) {
        await applyAutoUpdateFinalText(m, generated[m]!, floor);
      }
      toast('success', `已在第 ${floor} 楼自动更新 ${hitModes.map((m) => (m === 'user' ? 'User' : 'NPC')).join(' + ')} 设定`, APP_NAME);
      return;
    }

    const curPid = currentPersona();
    const items: WeaverAutoConfirmModalState['items'] = {};
    for (const m of hitModes) {
      const oldText =
        m === 'npc'
          ? cfg.npcDraft.result
          : (curPid ? personaDesc(curPid) : '') || cfg.userDraft.result;
      const newText = generated[m]!;
      items[m] = {
        oldText,
        newText,
        blocks: computeWeaverDiffBlocks(oldText, newText),
      };
    }
    weaverAutoConfirmState.value = {
      open: true,
      floor,
      activeTab: hitModes[0],
      rerolling: false,
      applying: false,
      items,
    };
  } finally {
    autoUpdateRunning = false;
  }
}

export async function rerollAutoConfirmActiveTab(): Promise<void> {
  const st = weaverAutoConfirmState.value;
  if (!st.open || st.rerolling) return;
  const tab = st.activeTab;
  weaverAutoConfirmState.value = { ...st, rerolling: true };
  try {
    const nextText = await runSingleAutoUpdateTarget(tab);
    if (nextText.trim().length < 20) {
      toast('warning', '重生成的文本过短，已保留当前对比结果');
      return;
    }
    const cur = weaverAutoConfirmState.value;
    const prevItem = cur.items[tab];
    const oldText = prevItem?.oldText ?? '';
    weaverAutoConfirmState.value = {
      ...cur,
      items: {
        ...cur.items,
        [tab]: {
          oldText,
          newText: nextText.trim(),
          blocks: computeWeaverDiffBlocks(oldText, nextText.trim()),
        },
      },
    };
  } catch (e) {
    toast('error', `重生成失败：${(e as Error).message}`, APP_NAME);
  } finally {
    weaverAutoConfirmState.value = { ...weaverAutoConfirmState.value, rerolling: false };
  }
}

export async function confirmWeaverAutoUpdateModal(): Promise<void> {
  const st = weaverAutoConfirmState.value;
  if (!st.open || st.applying) return;
  weaverAutoConfirmState.value = { ...st, applying: true };
  try {
    const modes = Object.keys(st.items) as ('user' | 'npc')[];
    for (const m of modes) {
      const item = st.items[m];
      if (!item) continue;
      const finalText = assembleWeaverDiffBlocks(item.blocks);
      await applyAutoUpdateFinalText(m, finalText, st.floor);
    }
    toast('success', `已应用第 ${st.floor} 楼人设更新`, APP_NAME);
    weaverAutoConfirmState.value = { ...weaverAutoConfirmState.value, open: false, applying: false };
  } catch (e) {
    toast('error', `应用更新失败：${(e as Error).message}`, APP_NAME);
    weaverAutoConfirmState.value = { ...weaverAutoConfirmState.value, applying: false };
  }
}

export function dismissWeaverAutoUpdateModal(advanceAnchor = true): void {
  const st = weaverAutoConfirmState.value;
  if (advanceAnchor && st.open && st.floor > 0) {
    const chatKey = currentWeaverChatKey();
    updateWeaverConfig((prev) => {
      const cs = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
      cs.lastUpdateFloor = Math.max(0, st.floor - prev.autoUpdate.delay);
      return {
        ...prev,
        autoUpdate: {
          ...prev.autoUpdate,
          chatStates: { ...prev.autoUpdate.chatStates, [chatKey]: cs },
        },
      };
    });
  }
  weaverAutoConfirmState.value = { ...st, open: false, applying: false, rerolling: false };
}

export async function restoreWeaverSnapshot(snapshot: WeaverAutoSnapshot): Promise<void> {
  const cfg = getWeaverConfig();
  const restored: string[] = [];
  if (snapshot.user) {
    if (cfg.autoUpdate.targets.user.applyPersona && currentPersona()) {
      setPersonaDesc(currentPersona(), snapshot.user);
    }
    if (cfg.autoUpdate.targets.user.syncWorldBook) {
      await syncWeaverResultToWorldBook({
        targetMode: 'user',
        content: snapshot.user,
        preferredBookName: cfg.autoUpdate.targets.user.wiBookName,
        preferredEntryUid: cfg.autoUpdate.targets.user.wiEntryUid,
      });
    }
    restored.push('User');
  }
  if (snapshot.npc) {
    if (cfg.autoUpdate.targets.npc.syncWorldBook) {
      await syncWeaverResultToWorldBook({
        targetMode: 'npc',
        content: snapshot.npc,
        preferredBookName: cfg.autoUpdate.targets.npc.wiBookName,
        preferredEntryUid: cfg.autoUpdate.targets.npc.wiEntryUid,
      });
    }
    restored.push('NPC');
  }

  if (restored.length > 0) {
    const chatKey = currentWeaverChatKey();
    updateWeaverConfig((prev) => {
      const cs = ensureChatAutoState(prev.autoUpdate.chatStates, chatKey);
      cs.lastUpdateFloor = snapshot.floor;
      cs.lastUpdateTime = new Date().toLocaleString('zh-CN', { hour12: false });
      return {
        ...prev,
        ...(snapshot.user ? { userDraft: { ...prev.userDraft, result: snapshot.user } } : {}),
        ...(snapshot.npc ? { npcDraft: { ...prev.npcDraft, result: snapshot.npc } } : {}),
        autoUpdate: {
          ...prev.autoUpdate,
          chatStates: { ...prev.autoUpdate.chatStates, [chatKey]: cs },
        },
      };
    }, { flush: true });
    toast('success', `已恢复第 ${snapshot.floor} 楼快照（${restored.join(' + ')}），锚点已重置`, APP_NAME);
  }
}

export function resetWeaverTemplateToDefault(mode: 'user' | 'npc'): void {
  updateWeaverConfig((prev) =>
    mode === 'npc'
      ? { ...prev, npcDraft: { ...prev.npcDraft, template: DEFAULT_NPC_YAML_TEMPLATE } }
      : { ...prev, userDraft: { ...prev.userDraft, template: DEFAULT_USER_YAML_TEMPLATE } },
  );
}

export function resetWeaverPromptToDefault(key: WeaverPromptKey): void {
  updateWeaverConfig((prev) => {
    const nextPrompts = { ...prev.prompts };
    delete nextPrompts[key];
    return { ...prev, prompts: nextPrompts };
  });
}

export function getWeaverNextAutoFloorSummary(): {
  currentFloor: number;
  anchorFloor: number | null;
  nextFloor: number | null;
  snapshotCount: number;
} {
  const cfg = getWeaverConfig();
  const currentFloor = currentWeaverFloorCount();
  const chatKey = currentWeaverChatKey();
  const st = cfg.autoUpdate.chatStates[chatKey];
  return {
    currentFloor,
    anchorFloor: st?.lastUpdateFloor ?? null,
    nextFloor: computeNextAutoUpdateFloor(st, cfg.autoUpdate),
    snapshotCount: st?.snapshots?.length ?? 0,
  };
}

let autoWatchInstalled = false;

export function installPersonaWeaverAutoWatch(): void {
  if (autoWatchInstalled) return;
  autoWatchInstalled = true;

  const es = ctx().eventSource;
  const et = ctx().eventTypes;
  if (!es || !et) return;

  const onMessageDone = () => {
    // 若旧独立版仍在启用，避免两边同时触发自动更新
    if (findActiveStandaloneExtension('st-persona-weaver')) return;
    const cfg = getWeaverConfig();
    if (!cfg.autoUpdate.enabled) return;
    const chatKey = currentWeaverChatKey();
    const chatState = cfg.autoUpdate.chatStates[chatKey];
    const floor = currentWeaverFloorCount();
    if (shouldTriggerWeaverAutoUpdate(chatState, floor, cfg.autoUpdate)) {
      setTimeout(() => {
        void triggerWeaverAutoUpdateNow(false);
      }, 600);
    }
  };

  const msgEvt = et.CHARACTER_MESSAGE_RENDERED || et.MESSAGE_RECEIVED;
  if (msgEvt) es.on(msgEvt, onMessageDone);

  if (et.CHAT_CHANGED) {
    es.on(et.CHAT_CHANGED, () => {
      if (findActiveStandaloneExtension('st-persona-weaver')) return;
      void ensurePersonaWeaverLoaded().then((cfg) => {
        const chatKey = currentWeaverChatKey();
        const charPrefix = String(ctx().characterId ?? 'none');
        const floor = currentWeaverFloorCount();
        const inherited = copyEligibleBranchSnapshots(
          cfg.autoUpdate.chatStates,
          charPrefix,
          chatKey,
          floor,
        );
        if (inherited.length > 0) {
          updateWeaverConfig((prev) => ({
            ...prev,
            autoUpdate: {
              ...prev.autoUpdate,
              chatStates: {
                ...prev.autoUpdate.chatStates,
                [chatKey]: {
                  ...ensureChatAutoState(prev.autoUpdate.chatStates, chatKey),
                  snapshots: inherited,
                },
              },
            },
          }));
        }
        bumpWeaver();
      });
    });
  }
}

export type { WeaverTargetMode };
