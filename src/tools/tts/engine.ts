/**
 * 星声（StarVoice）运行时语音调度与播放引擎：
 * - 对接 OpenAI 兼容 `/v1/audio/speech`（优先经酒馆服务端 `/api/openai/custom/generate-voice` 免跨域代发，兼容本机/内网中转与硅基流动 CosyVoice2，带浏览器直连自动回退）及浏览器原生 `speechSynthesis` 兜底；
 * - 支持「仅读引号台词 / 全文朗读 / 旁白+对话分音色」三档实时切换、单卡专属音色自动跟随、群像多角色按名分音色；
 * - 内置 1 句前瞻预合成（Prefetch）与最近 18 段音频内存环状缓存，句间衔接零卡顿，重复回听零额外开销。
 */
import { fetchDirectApi } from '../../core/tavernProxyAuth';
import { signal } from '@preact/signals';
import { isErroredOrRateLimitedFloorMessage, isStoryChatMessage } from '../../core/illust';
import { VOICE_NAME } from '../../core/name';
import {
  apiCatalog, deviceVoiceId, exactVoice, systemCatalog, unavailableVoiceText, type VoiceAssignments, type VoiceCatalog,
} from '../../core/ttsBrowserVoice';
import { devicePrefs, deviceVoices, saveDevicePrefs, systemSupported } from './device';
import { fingerprintApiKey } from '../../core/oaiImageProxy';
import {
  buildOpenAiSpeechEndpointUrl,
  clampTtsSpeed,
  clampTtsVolume,
  mergeTtsVoices,
  normalizeTtsCastRule,
  normalizeTtsVoiceEntry,
  parseTtsVoicesBackup,
  resolveTtsConfig,
  segmentStoryForTts,
  serializeTtsVoicesBackup,
  type TtsCastRule,
  type TtsConfig,
  type TtsPlayableChunk,
  type TtsVoiceEntry,
} from '../../core/tts';
import { openStarVoice } from '../../ui/views';
import { markDeleted } from '../../st/store';
import {
  ctx,
  currentCharacter,
  flushSettingsNow,
  saveSettings,
  settings,
  toast,
  type Any,
} from '../../st/st';
import { personaName, currentPersona } from '../../st/personas';
import { ensureApiVaultLoaded, type ApiVaultEntry } from '../studio/apiVault';
import { sharedEntry, resolveSharedApi, sharedUrl, vaultRef } from '../studio/sharedApi';

export const ttsTick = signal(0);

export type TtsPlayStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface TtsPlaybackSnapshot {
  status: TtsPlayStatus;
  /** 正在朗读的楼层号（试听或独立文本时为 -1） */
  mesId: number;
  /** 来源短标签，如 `#12 楼`、`划词朗读`、`音色试听` */
  sourceLabel: string;
  chunkIndex: number;
  totalChunks: number;
  currentSpeaker: string;
  currentVoiceId: string;
  currentVoiceName: string;
  currentText: string;
  error: string;
}

const IDLE_SNAPSHOT: TtsPlaybackSnapshot = {
  status: 'idle',
  mesId: -1,
  sourceLabel: '',
  chunkIndex: 0,
  totalChunks: 0,
  currentSpeaker: '',
  currentVoiceId: '',
  currentVoiceName: '',
  currentText: '',
  error: '',
};

export const ttsPlaybackState = signal<TtsPlaybackSnapshot>({ ...IDLE_SNAPSHOT });

export function bumpTts(): void {
  ttsTick.value++;
}

const LOCAL_TTS_PREFS_KEY = 'stn-tts-prefs-v1';
const SAFE_TTS_MIRROR_KEYS: (keyof TtsConfig)[] = [
  'enabled',
  'provider',
  'transportMode',
  'apiRef',
  'apiUrl',
  'model',
  'responseFormat',
  'speed',
  'volume',
  'readMode',
  'savedApiVoiceIds',
  'defaultCharVoiceId',
  'narratorVoiceId',
  'userVoiceId',
  'readUserMessages',
  'autoPlay',
  'autoPlayPaused',
  'showFloorBtn',
  'selectionPillEnabled',
  'includeInnerQuotes',
  'updatedAt',
];

function writeLocalTtsMirror(cfg: Partial<TtsConfig>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const snap: Record<string, unknown> = {};
    for (const k of SAFE_TTS_MIRROR_KEYS) {
      if (cfg[k] !== undefined) snap[k] = cfg[k];
    }
    localStorage.setItem(LOCAL_TTS_PREFS_KEY, JSON.stringify(snap));
  } catch { /* ignore */ }
}

let hydratedTtsLocal = false;

function ensureLocalTtsHydrated(): void {
  if (hydratedTtsLocal) return;
  hydratedTtsLocal = true;
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(LOCAL_TTS_PREFS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<TtsConfig>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.updatedAt !== 'string' || !parsed.updatedAt) return;
    const s = settings();
    const curStamp = typeof s.tts?.updatedAt === 'string' ? s.tts.updatedAt : '';
    if (parsed.updatedAt > curStamp) {
      const preservedKey = parsed.apiUrl === s.tts?.apiUrl ? s.tts?.apiKey : '';
      s.tts = { ...(s.tts ?? {}), ...parsed, apiKey: preservedKey || '' };
      saveSettings();
      void flushSettingsNow();
    }
  } catch { /* ignore */ }
}

export function getTtsConfig(): TtsConfig {
  ensureLocalTtsHydrated();
  const cfg = resolveTtsConfig(settings().tts);
  if (cfg.apiRef) {
    void ensureApiVaultLoaded();
    const entry = sharedEntry(cfg.apiRef, 'voice');
    cfg.apiUrl = entry ? sharedUrl(entry, 'voice') : '';
    cfg.apiKey = '';
  }
  return cfg;
}

export function updateTtsConfig(
  patch: Partial<TtsConfig>,
  opts: { fromAutoApply?: boolean } = {},
): void {
  const s = settings();
  const normalizedPatch: Partial<TtsConfig> =
    'autoPlay' in patch && patch.autoPlay !== undefined && !('autoPlayPaused' in patch)
      ? { ...patch, autoPlayPaused: false }
      : patch;
  const stamp = opts.fromAutoApply ? (s.tts?.updatedAt ?? '') : new Date().toISOString();
  const previous = getTtsConfig();
  const next: TtsConfig = {
    ...previous,
    ...(patch.apiUrl !== undefined && patch.apiUrl !== previous.apiUrl ? { apiKey: '' } : {}),
    ...('apiUrl' in patch || 'apiKey' in patch ? { apiRef:'' } : {}),
    ...normalizedPatch,
    updatedAt: stamp,
  };
  if (next.apiRef) next.apiKey = '';
  // 不把 resolveTtsConfig 填的旧占位值当成用户手动保存的声线。
  const saved = new Set(previous.savedApiVoiceIds);
  for (const field of ['defaultCharVoiceId', 'narratorVoiceId', 'userVoiceId'] as const) {
    if (patch[field]) saved.add(patch[field]);
  }
  next.savedApiVoiceIds = [...saved].filter(id => [next.defaultCharVoiceId, next.narratorVoiceId, next.userVoiceId].includes(id));
  if (next.provider !== previous.provider) stopTtsPlayback();
  s.tts = next;
  if (!opts.fromAutoApply) {
    writeLocalTtsMirror(next);
  }
  // 正在播放时实时响应音量变化
  if ('volume' in patch && sharedAudio) {
    sharedAudio.volume = clampTtsVolume(next.volume);
  }
  saveSettings();
  void flushSettingsNow();
  ttsTick.value++;
}

export function listAllTtsVoices(): TtsVoiceEntry[] {
  void ttsTick.value;
  return mergeTtsVoices(settings().ttsVoices);
}

/** 所有面板与播放器共享同一个当前目录。设备 ID 永远不写入 API 角色配置。 */
export function activeVoiceCatalog(avatar?: string): VoiceCatalog {
  const cfg = getTtsConfig();
  if (cfg.provider === 'browser') return systemCatalog(cfg, deviceVoices(), devicePrefs(), systemSupported());
  const key = avatar ?? currentCharacter()?.avatar;
  const bound = getCardTtsCastRules(key).map(r => r.voiceId);
  const role = key ? settings().profiles?.[key]?.ttsVoice : '';
  if (role) bound.push(role);
  return apiCatalog(cfg, listAllTtsVoices(), bound);
}

export function assignVoice(patch: Partial<VoiceAssignments>) {
  if (getTtsConfig().provider === 'browser') {
    saveDevicePrefs(patch);
    bumpTts();
  } else updateTtsConfig(patch);
}

export function setDeviceCardVoice(avatar: string, id: string | null) {
  if (!avatar) return;
  saveDevicePrefs({ voiceId: id || '' }, avatar);
  bumpTts();
}

export function upsertCustomTtsVoice(input: Partial<TtsVoiceEntry> & { name: string; voice: string }): TtsVoiceEntry {
  const id = input.id?.trim() || `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const normalized = normalizeTtsVoiceEntry({
    ...input,
    id,
    source: 'custom',
    updatedAt: new Date().toISOString(),
  });
  if (!normalized) {
    throw new Error('请完整填写音色显示名称与接口 Voice ID');
  }
  const s = settings();
  s.ttsVoices[normalized.id] = normalized;
  saveSettings();
  void flushSettingsNow();
  ttsTick.value++;
  return normalized;
}

export function deleteCustomTtsVoice(id: string): void {
  const clean = String(id ?? '').trim();
  if (!clean) return;
  const s = settings();
  if (!(clean in s.ttsVoices)) return;
  delete s.ttsVoices[clean];
  markDeleted('ttsVoices', clean);
  saveSettings();
  void flushSettingsNow();
  ttsTick.value++;
}

export function getCardTtsCastRules(avatar?: string, apiOnly = false): TtsCastRule[] {
  void ttsTick.value;
  const key = (avatar ?? currentCharacter()?.avatar ?? '').trim();
  if (!key) return [];
  if (!apiOnly && getTtsConfig().provider === 'browser') return devicePrefs(key).rules ?? [];
  const raw = settings().cardTtsCast?.[key]?.rules;
  if (!Array.isArray(raw)) return [];
  return raw.map((r) => normalizeTtsCastRule(r)).filter((r): r is TtsCastRule => Boolean(r));
}

export function setCardTtsCastRules(rules: readonly TtsCastRule[], avatar?: string, apiOnly = false): void {
  const key = (avatar ?? currentCharacter()?.avatar ?? '').trim();
  if (!key) return;
  const cleanRules = rules
    .map((r) => normalizeTtsCastRule(r))
    .filter((r): r is TtsCastRule => Boolean(r));
  if (!apiOnly && getTtsConfig().provider === 'browser') {
    saveDevicePrefs({ rules: cleanRules }, key);
    bumpTts();
    return;
  }
  const s = settings();
  if (cleanRules.length === 0) {
    delete s.cardTtsCast[key];
    markDeleted('cardTtsCast', key);
  } else {
    s.cardTtsCast[key] = {
      rules: cleanRules,
      updatedAt: new Date().toISOString(),
    };
  }
  saveSettings();
  void flushSettingsNow();
  ttsTick.value++;
}

export function upsertCardTtsCastRule(
  rule: Partial<TtsCastRule> & { characterName: string; voiceId: string },
  avatar?: string,
): void {
  const existing = getCardTtsCastRules(avatar);
  const normName = rule.characterName.trim().toLowerCase();
  const hitIdx = existing.findIndex(
    (r) => (rule.id && r.id === rule.id) || r.characterName.trim().toLowerCase() === normName,
  );
  const entry = normalizeTtsCastRule({
    ...(hitIdx >= 0 ? existing[hitIdx] : {}),
    ...rule,
    id: rule.id?.trim() || (hitIdx >= 0 ? existing[hitIdx].id : `cast_${Date.now().toString(36)}`),
  });
  if (!entry) return;
  const next = [...existing];
  if (hitIdx >= 0) next[hitIdx] = entry;
  else next.push(entry);
  setCardTtsCastRules(next, avatar);
}

export function removeCardTtsCastRule(ruleId: string, avatar?: string): void {
  const existing = getCardTtsCastRules(avatar);
  setCardTtsCastRules(existing.filter((r) => r.id !== ruleId), avatar);
}

/** 供「本卡配套」与 `autoapply.ts` 读取当前全局生效的主角色音色 ID */
export function currentLiveTtsVoiceId(): string {
  return getTtsConfig().defaultCharVoiceId;
}

export function ttsVoiceLabel(voiceId: string | undefined | null): string {
  if (!voiceId) return '跟随全局音色';
  const entry = exactVoice(listAllTtsVoices(), voiceId);
  return (getTtsConfig().provider === 'browser' ? '接口配置：' : '') + (entry?.name || '音色已失效');
}

/** 供「本卡配套」换卡自动套用/离卡恢复主角色音色 */
export function applyTtsVoiceTarget(
  voiceId: string,
  silent = false,
  opts: { fromAutoApply?: boolean } = {},
): boolean {
  const clean = String(voiceId ?? '').trim();
  if (!clean) return false;
  if (getTtsConfig().provider === 'browser') return false;
  const found = exactVoice(listAllTtsVoices(), clean);
  if (!found) return false;
  updateTtsConfig({ defaultCharVoiceId: found.id }, { fromAutoApply: opts.fromAutoApply });
  if (!silent) {
    toast('info', `已切换角色配音为「${found.name}」`, VOICE_NAME);
  }
  return true;
}

/** 只有用户在语音入口明确选用才关联 V5，不把文字模型/默认声线带过来。 */
export async function applyTtsEndpointFromVaultEntry(entry: ApiVaultEntry): Promise<void> {
  const apiRef = entry.nativeProfileId ? vaultRef(entry) : '';
  const url = apiRef ? sharedUrl(entry, 'voice') : entry.url.trim();
  if (!url) throw new Error('此连接没有可用的语音接口地址。');
  updateTtsConfig({ provider: 'openai', apiUrl: url, apiRef, apiKey: apiRef ? '' : entry.apiKey });
  toast('success', apiRef ? '已跟随副 API「' + entry.name + '」，语音模型不变' : '已带入接口设置', VOICE_NAME);
}

export function exportTtsVoicesAsJson(avatar?: string): void {
  const json = serializeTtsVoicesBackup({
    voices: listAllTtsVoices(),
    castRules: getCardTtsCastRules(avatar, true),
  });
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `星港-星声音色包-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 180_000);
}

export function importTtsVoicesFromJson(rawText: string, avatar?: string): { voices: number; rules: number } {
  const parsed = parseTtsVoicesBackup(rawText);
  const s = settings();
  for (const v of parsed.voices) {
    s.ttsVoices[v.id] = { ...v, source: 'custom', updatedAt: new Date().toISOString() };
  }
  saveSettings();
  if (parsed.castRules.length > 0 && (avatar ?? currentCharacter()?.avatar)) {
    const existing = getCardTtsCastRules(avatar, true);
    const mergedMap = new Map<string, TtsCastRule>();
    for (const r of existing) mergedMap.set(r.characterName.toLowerCase(), r);
    for (const r of parsed.castRules) mergedMap.set(r.characterName.toLowerCase(), r);
    setCardTtsCastRules([...mergedMap.values()], avatar, true);
  } else {
    void flushSettingsNow();
    ttsTick.value++;
  }
  return { voices: parsed.voices.length, rules: parsed.castRules.length };
}

// ------------------------------------------------ 音频合成缓存与服务端免跨域代发 ---

const MAX_AUDIO_CACHE = 18;
const audioBlobCache = new Map<string, Blob>();

function rememberAudioBlob(key: string, blob: Blob): void {
  if (audioBlobCache.has(key)) {
    audioBlobCache.delete(key);
  }
  audioBlobCache.set(key, blob);
  while (audioBlobCache.size > MAX_AUDIO_CACHE) {
    const oldest = audioBlobCache.keys().next().value;
    if (oldest === undefined) break;
    audioBlobCache.delete(oldest);
  }
}

let lastSyncedTtsSecretFp = '';

async function ensureServerTtsSecretSynced(apiKey: string): Promise<boolean> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) return true;
  const fp = fingerprintApiKey(cleanKey);
  if (fp && fp === lastSyncedTtsSecretFp) return true;
  const c = ctx();
  if (typeof c?.getRequestHeaders !== 'function') return false;
  try {
    const res = await fetch('/api/secrets/write', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({
        key: 'api_key_custom_openai_tts',
        value: cleanKey,
      }),
    });
    if (res.ok) {
      lastSyncedTtsSecretFp = fp;
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

async function synthesizeViaOpenAiCompatible(
  text: string,
  voiceEntry: TtsVoiceEntry,
  cfg: TtsConfig,
  signal: AbortSignal,
): Promise<Blob> {
  if (cfg.apiRef) {
    if (cfg.transportMode === 'server') throw new Error('服务端转发需要另存语音密钥。跟随副 API 时请选自动或浏览器直连。');
    const { url, apiKey } = await resolveSharedApi(cfg.apiRef, 'voice', false, signal);
    cfg = { ...cfg, apiUrl:url, apiKey };
  }
  const endpointUrl = buildOpenAiSpeechEndpointUrl(cfg.apiUrl);
  if (!endpointUrl) {
    throw new Error('尚未填写语音 API 地址，请先在「星声 › 语音接口」填写或从 API 保险箱一键带入');
  }

  const effModel = voiceEntry.model?.trim() || cfg.model.trim() || 'tts-1';
  const effSpeed = clampTtsSpeed(voiceEntry.speed ?? cfg.speed);
  const instructions = voiceEntry.instructions?.trim() || '';
  const cacheKey = `${cfg.apiRef || ''}|${fingerprintApiKey(cfg.apiKey)}|${endpointUrl}|${effModel}|${voiceEntry.voice}|${effSpeed}|${cfg.responseFormat}|${instructions}|${text}`;
  const cached = audioBlobCache.get(cacheKey);
  if (cached) return cached;

  const c = ctx();
  const canTryServer =
    cfg.transportMode !== 'browser' &&
    // 自动模式不要把共用的 Key 写进酒馆另一处全局密钥槽。
    !cfg.apiRef &&
    !instructions &&
    typeof c?.getRequestHeaders === 'function';

  // 服务端只有一个 TTS 密钥槽，禁止在空密钥或同步失败时借用上一个站点的密钥。
  const synced = canTryServer && Boolean(cfg.apiKey.trim()) && await ensureServerTtsSecretSynced(cfg.apiKey);
  if (canTryServer && !synced && cfg.transportMode === 'server') {
    throw new Error('无法同步语音密钥。无密钥接口请使用浏览器直连。');
  }
  if (synced) {
    try {
      const serverRes = await fetch('/api/openai/custom/generate-voice', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify({
          provider_endpoint: endpointUrl,
          model: effModel,
          voice: voiceEntry.voice,
          input: text,
          speed: effSpeed,
          response_format: cfg.responseFormat,
        }),
        signal,
      });

      if (serverRes.ok) {
        const ct = (serverRes.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('text/html') && !ct.includes('application/json')) {
          const blob = await serverRes.blob();
          if (blob.size > 32) {
            rememberAudioBlob(cacheKey, blob);
            return blob;
          }
        }
      } else if (serverRes.status !== 404 && serverRes.status !== 405) {
        const errTxt = (await serverRes.text().catch(() => '')).trim();
        throw new Error(formatTtsErrorText(serverRes.status, errTxt));
      } else if (cfg.transportMode === 'server') {
        throw new Error(`当前酒馆服务端不支持 /api/openai/custom/generate-voice (HTTP ${serverRes.status})，请将连接方式切为「自动」或「浏览器直连」`);
      }
    } catch (e) {
      if (signal.aborted) throw e;
      if (cfg.transportMode === 'server' || (e instanceof Error && e.message.startsWith('语音接口报错'))) {
        throw e;
      }
      // auto 模式下若服务端路由不可用，平滑回退浏览器直连
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (cfg.apiKey.trim()) {
    headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
  }

  const directRes = await fetchDirectApi(endpointUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: effModel,
      input: text,
      voice: voiceEntry.voice,
      speed: effSpeed,
      response_format: cfg.responseFormat,
      ...(instructions ? { instructions } : {}),
    }),
    signal,
  });

  if (!directRes.ok) {
    const errTxt = (await directRes.text().catch(() => '')).trim();
    throw new Error(formatTtsErrorText(directRes.status, errTxt));
  }

  const blob = await directRes.blob();
  if (!blob.size) {
    throw new Error('语音接口返回了空音频数据，请检查模型名与音色 ID 是否匹配');
  }
  rememberAudioBlob(cacheKey, blob);
  return blob;
}

function formatTtsErrorText(status: number, rawBody: string): string {
  let msg = rawBody;
  if (rawBody.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawBody) as { error?: { message?: string } | string; message?: string };
      if (typeof parsed.error === 'string') msg = parsed.error;
      else if (parsed.error && typeof parsed.error.message === 'string') msg = parsed.error.message;
      else if (typeof parsed.message === 'string') msg = parsed.message;
    } catch { /* keep raw */ }
  }
  const clean = msg.replace(/\s+/g, ' ').trim().slice(0, 160);
  return `语音接口报错 (HTTP ${status})${clean ? `：${clean}` : ''}`;
}

// ------------------------------------------------ 队列播放器与前瞻预加载 ---

let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeSessionId = 0;
let activeAbort: AbortController | null = null;
let activeChunks: TtsPlayableChunk[] = [];
let activeMesId = -1;
let activeSourceLabel = '';
let browserPaused = false;

function ensureSharedAudio(): HTMLAudioElement {
  if (!sharedAudio && typeof Audio !== 'undefined') {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio!;
}

function revokeActiveObjectUrl(): void {
  if (activeObjectUrl) {
    try { URL.revokeObjectURL(activeObjectUrl); } catch { /* ignore */ }
    activeObjectUrl = null;
  }
}

export function stopTtsPlayback(): void {
  activeSessionId++;
  if (activeAbort) {
    try { activeAbort.abort(); } catch { /* ignore */ }
    activeAbort = null;
  }
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.removeAttribute('src');
    } catch { /* ignore */ }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  browserPaused = false;
  revokeActiveObjectUrl();
  activeChunks = [];
  activeMesId = -1;
  activeSourceLabel = '';
  if (ttsPlaybackState.value.status !== 'idle') {
    ttsPlaybackState.value = { ...IDLE_SNAPSHOT };
  }
}

export function togglePauseTtsPlayback(): void {
  const cur = ttsPlaybackState.value;
  if (cur.status !== 'playing' && cur.status !== 'paused') return;
  const cfg = getTtsConfig();

  if (cfg.provider === 'browser' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (cur.status === 'playing') {
      window.speechSynthesis.pause();
      browserPaused = true;
      ttsPlaybackState.value = { ...cur, status: 'paused' };
    } else {
      window.speechSynthesis.resume();
      browserPaused = false;
      ttsPlaybackState.value = { ...cur, status: 'playing' };
    }
    return;
  }

  if (!sharedAudio) return;
  if (cur.status === 'playing') {
    sharedAudio.pause();
    ttsPlaybackState.value = { ...cur, status: 'paused' };
  } else {
    void sharedAudio.play().then(() => {
      ttsPlaybackState.value = { ...ttsPlaybackState.value, status: 'playing' };
    }).catch((err) => {
      ttsPlaybackState.value = { ...ttsPlaybackState.value, status: 'error', error: (err as Error).message };
    });
  }
}

export function stepTtsChunk(delta: -1 | 1): void {
  if (!activeChunks.length) return;
  const nextIdx = ttsPlaybackState.value.chunkIndex + delta;
  if (nextIdx < 0 || nextIdx >= activeChunks.length) return;
  void playFromChunkIndex(nextIdx);
}

function speakChunkViaBrowserSpeech(
  chunk: TtsPlayableChunk,
  voiceEntry: TtsVoiceEntry,
  cfg: TtsConfig,
  sessionId: number,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      reject(new Error('当前浏览器不支持系统内置语音，请切换为 OpenAI 兼容语音接口'));
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(chunk.text);
    utter.rate = clampTtsSpeed(voiceEntry.speed ?? cfg.speed);
    utter.volume = clampTtsVolume(cfg.volume);
    const matched = deviceVoices().find(v => deviceVoiceId(v) === voiceEntry.id);
    if (!matched) {
      reject(new Error('已选的系统声音不在当前列表中，请重新选择。'));
      return;
    }
    utter.voice = matched;
    utter.lang = matched.lang;
    utter.onstart = () => {
      if (sessionId !== activeSessionId) return;
      ttsPlaybackState.value = {
        ...ttsPlaybackState.value,
        status: 'playing',
      };
    };
    utter.onend = () => resolve();
    utter.onerror = (ev) => {
      if (sessionId !== activeSessionId || ev.error === 'canceled' || ev.error === 'interrupted') {
        resolve();
        return;
      }
      reject(new Error(`系统语音播报失败：${ev.error}`));
    };
    window.speechSynthesis.speak(utter);
  });
}

async function playFromChunkIndex(startIdx: number): Promise<void> {
  const chunks = activeChunks;
  if (!chunks.length || startIdx < 0 || startIdx >= chunks.length) {
    stopTtsPlayback();
    return;
  }

  const sessionId = ++activeSessionId;
  if (activeAbort) {
    try { activeAbort.abort(); } catch { /* ignore */ }
  }
  const controller = new AbortController();
  activeAbort = controller;

  const catalog = activeVoiceCatalog();
  const { cfg, voices } = catalog;
  const prefetched = new Map<number, Promise<Blob>>();

  const getChunkBlob = (idx: number): Promise<Blob> => {
    const existing = prefetched.get(idx);
    if (existing) return existing;
    const target = chunks[idx];
    const vEntry = exactVoice(voices, target.voiceId);
    if (!vEntry) return Promise.reject(new Error(unavailableVoiceText(catalog)));
    const p = synthesizeViaOpenAiCompatible(target.text, vEntry, cfg, controller.signal);
    prefetched.set(idx, p);
    return p;
  };

  for (let i = startIdx; i < chunks.length; i++) {
    if (sessionId !== activeSessionId || controller.signal.aborted) return;
    const chunk = chunks[i];
    const voiceEntry = exactVoice(voices, chunk.voiceId);
    if (!voiceEntry) return reportMissingVoice(catalog);

    ttsPlaybackState.value = {
      status: 'loading',
      mesId: activeMesId,
      sourceLabel: activeSourceLabel,
      chunkIndex: i,
      totalChunks: chunks.length,
      currentSpeaker: chunk.speakerName,
      currentVoiceId: voiceEntry.id,
      currentVoiceName: voiceEntry.name,
      currentText: chunk.text,
      error: '',
    };

    try {
      if (cfg.provider === 'browser') {
        await speakChunkViaBrowserSpeech(chunk, voiceEntry, cfg, sessionId);
        continue;
      }

      const blobPromise = getChunkBlob(i);
      // 提前并发预合成下一句，消除句与句之间的网络等待空白
      if (i + 1 < chunks.length) {
        void getChunkBlob(i + 1).catch(() => { /* 错误留到真正播到那一句时处理 */ });
      }
      const blob = await blobPromise;
      if (sessionId !== activeSessionId || controller.signal.aborted) return;

      const audio = ensureSharedAudio();
      revokeActiveObjectUrl();
      const objUrl = URL.createObjectURL(blob);
      activeObjectUrl = objUrl;
      audio.src = objUrl;
      audio.volume = clampTtsVolume(cfg.volume);

      await new Promise<void>((resolve, reject) => {
        const onEnded = () => {
          cleanup();
          resolve();
        };
        const onError = () => {
          cleanup();
          reject(new Error('音频解码播放失败，请尝试在星声将输出格式切换为 MP3 或 WAV'));
        };
        const onAbort = () => {
          cleanup();
          resolve();
        };
        const cleanup = () => {
          audio.removeEventListener('ended', onEnded);
          audio.removeEventListener('error', onError);
          controller.signal.removeEventListener('abort', onAbort);
        };
        audio.addEventListener('ended', onEnded, { once: true });
        audio.addEventListener('error', onError, { once: true });
        controller.signal.addEventListener('abort', onAbort, { once: true });

        void audio.play().then(() => {
          if (sessionId === activeSessionId) {
            ttsPlaybackState.value = {
              ...ttsPlaybackState.value,
              status: 'playing',
            };
          }
        }).catch((playErr) => {
          cleanup();
          reject(playErr instanceof Error ? playErr : new Error(String(playErr)));
        });
      });
    } catch (err) {
      if (sessionId !== activeSessionId || controller.signal.aborted) return;
      const msg = err instanceof Error ? err.message : String(err);
      ttsPlaybackState.value = {
        ...ttsPlaybackState.value,
        status: 'error',
        error: msg,
      };
      toast('error', msg, VOICE_NAME);
      return;
    }
  }

  if (sessionId === activeSessionId) {
    stopTtsPlayback();
  }
}

function ensureProviderReadyOrPrompt(cfg: TtsConfig, isAutoTrigger = false): boolean {
  if (cfg.provider === 'browser') return true;
  if (cfg.apiUrl.trim()) return true;
  if (!isAutoTrigger) {
    toast('info', '请先在「星声」填写 OpenAI 兼容语音 API 地址（或从 API 保险箱一键带入，也可切为系统内置免费语音）', VOICE_NAME, {
      timeOut: 4200,
    });
    openStarVoice('conn');
  }
  return false;
}

function resolveEffectiveCardPrimaryVoiceId(cfg: TtsConfig): string {
  const char = currentCharacter();
  if (cfg.provider === 'browser') return (char?.avatar && devicePrefs(char.avatar).voiceId) || cfg.defaultCharVoiceId;
  const cardBound = char?.avatar ? settings().profiles?.[char.avatar]?.ttsVoice : undefined;
  return cardBound?.trim() || cfg.defaultCharVoiceId;
}

/**
 * 朗读指定聊天楼层（若当前正在播放同一楼层则一键停止）。
 */
export async function toggleSpeakChatFloor(
  mesId: number,
  opts?: { isAutoTrigger?: boolean },
): Promise<void> {
  const cur = ttsPlaybackState.value;
  if (!opts?.isAutoTrigger && cur.mesId === mesId && (cur.status === 'playing' || cur.status === 'loading' || cur.status === 'paused')) {
    stopTtsPlayback();
    return;
  }

  const c = ctx();
  const msg: Any = c?.chat?.[mesId];
  if (!isStoryChatMessage(msg)) return;
  if (opts?.isAutoTrigger) {
    if (msg.is_user && !getTtsConfig().readUserMessages) return;
    if (isErroredOrRateLimitedFloorMessage(msg, settings().thinkTags, 'tts').blocked) return;
  }

  const catalog = activeVoiceCatalog();
  const { cfg } = catalog;
  if (!ensureProviderReadyOrPrompt(cfg, opts?.isAutoTrigger)) return;
  if (!catalog.voices.length) {
    if (!opts?.isAutoTrigger) reportMissingVoice(catalog);
    return;
  }

  const curUserId = currentPersona();
  const curUserName = (curUserId ? personaName(curUserId) : c?.name1) || '玩家';
  const char = currentCharacter();
  const floorSpeaker = String(msg.name || char?.name || c?.name2 || '角色').trim();
  const primaryVoiceId = resolveEffectiveCardPrimaryVoiceId(cfg);
  const castRules = getCardTtsCastRules(char?.avatar);

  const chunks = segmentStoryForTts(String(msg.mes ?? ''), {
    readMode: cfg.readMode,
    includeInnerQuotes: cfg.includeInnerQuotes,
    defaultCharName: floorSpeaker,
    userName: curUserName,
    isUserMessage: Boolean(msg.is_user),
    castRules,
    defaultCharVoiceId: primaryVoiceId,
    narratorVoiceId: cfg.narratorVoiceId,
    userVoiceId: cfg.userVoiceId,
    extraThinkTags: settings().thinkTags,
  });

  if (!chunks.length) {
    if (!opts?.isAutoTrigger) {
      toast(
        'info',
        cfg.readMode === 'dialogue'
          ? '本楼没有检测到引号内的对话台词（如需朗读旁白可在星声切换为「全文朗读」或「旁白+对话分音色」）'
          : '本楼没有可朗读的正文内容',
        VOICE_NAME,
      );
    }
    return;
  }

  // 在用户点击的同步栈内预先触发一次空音频解锁移动端自动连播权限
  if (!opts?.isAutoTrigger) {
    ensureSharedAudio();
  }

  activeChunks = chunks;
  activeMesId = mesId;
  activeSourceLabel = `#${mesId} 楼`;
  await playFromChunkIndex(0);
}

/** 划词悬浮胶囊一键朗读框选文字 */
export async function speakSelectedPassage(
  text: string,
  opts?: { mesId?: number; charName?: string; isUser?: boolean },
): Promise<void> {
  const catalog = activeVoiceCatalog();
  const { cfg } = catalog;
  if (!ensureProviderReadyOrPrompt(cfg, false)) return;
  if (!catalog.voices.length) return reportMissingVoice(catalog);

  const c = ctx();
  const curUserId = currentPersona();
  const curUserName = (curUserId ? personaName(curUserId) : c?.name1) || '玩家';
  const char = currentCharacter();
  const primaryVoiceId = resolveEffectiveCardPrimaryVoiceId(cfg);
  const castRules = getCardTtsCastRules(char?.avatar);

  const chunks = segmentStoryForTts(text, {
    readMode: cfg.readMode,
    includeInnerQuotes: cfg.includeInnerQuotes,
    defaultCharName: opts?.charName?.trim() || char?.name || '角色',
    userName: curUserName,
    isUserMessage: opts?.isUser,
    isManualSelection: true,
    castRules,
    defaultCharVoiceId: primaryVoiceId,
    narratorVoiceId: cfg.narratorVoiceId,
    userVoiceId: cfg.userVoiceId,
    extraThinkTags: settings().thinkTags,
  });

  if (!chunks.length) {
    toast('info', '所选文字没有可朗读的内容', VOICE_NAME);
    return;
  }

  ensureSharedAudio();
  activeChunks = chunks;
  activeMesId = typeof opts?.mesId === 'number' ? opts.mesId : -1;
  activeSourceLabel = activeMesId >= 0 ? `#${activeMesId} 楼划词` : '划词朗读';
  await playFromChunkIndex(0);
}

function reportMissingVoice(catalog: VoiceCatalog) {
  stopTtsPlayback();
  const error = unavailableVoiceText(catalog);
  ttsPlaybackState.value = { ...IDLE_SNAPSHOT, status: 'error', error };
  toast('error', error, VOICE_NAME);
}

/** 音色库一键试听指定声线 */
export async function auditionTtsVoice(voiceId: string, customSampleText?: string): Promise<void> {
  const catalog = activeVoiceCatalog();
  if (!ensureProviderReadyOrPrompt(catalog.cfg, false)) return;
  const entry = exactVoice(catalog.voices, voiceId);
  if (!entry) return reportMissingVoice(catalog);
  const sample = (customSampleText ?? '').trim() || `你好，我是${entry.name.split('·')[0].trim()}。星港长夜漫漫，愿我的声音能陪你走过这一程故事。`;

  ensureSharedAudio();
  activeChunks = [{
    index: 0,
    kind: 'dialogue',
    text: sample,
    speakerName: entry.name,
    voiceId: entry.id,
  }];
  activeMesId = -1;
  activeSourceLabel = '音色试听';
  await playFromChunkIndex(0);
}
