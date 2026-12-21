import { chatOption } from '../chatFeatures';
import { fetchDirectApi } from '../../core/tavernProxyAuth';
import { planMemoryLayout, type PlacedMemory } from '../../core/starmemPlacement';
import { detectStarMemDetailTitles } from '../../core/starmemDetailFilter';
/**
 * 星港 · 星忆（StarMem）运行时引擎：
 * - 双写持久化：本地 IndexedDB 秒级读写 + 自动同步酒馆服务端 `/user/files/stn-mem-<hash>.json`（跨链接、换设备不丢记忆）；
 * - 模型调度：复用星港「模型与 API 连接库（V5） / 星绘副 API / 当前酒馆主插头」，支持按在场角色数自动并发分片记账；
 * - 定稿晚一拍与删楼防穿越：默认在玩家发出下一条消息定稿后异步记账上一楼（Swipe 重刷零消耗），删楼或开分支自动对齐快照裁剪未来记忆；
 * - 保前缀缓存注入：`starmem_static`（顶部冻结周期块，连续多轮不变）+ `starmem_dynamic`（聊天末尾 `@Depth` 浅层动态现场与 BM25 召回）。
 */

import { bindStarMemFilter, relinkStarMemFilterCard, starMemFilterCardKey, resolveStarMemFilter, starMemFilterPresetKey, starMemFilterFingerprint, type StarMemFilterRules } from '../../core/starmemFilters';
import { clearStarMemAlgoRecallCache } from '../../core/starmem';
import { estimateTokens } from '../../core/text';
import { signal } from '@preact/signals';
import { makeChatNoteKey } from '../../core/chatNotes';
import { normalizeOpenAiBaseUrl } from '../../core/illust';
import { MEMORY_NAME } from '../../core/name';
import {
  DEFAULT_SJC_STORY_CLOCK_PROMPT,
  QUERY_SYSTEM_PROMPT,
  memoryRequestPrompt,
  applyFloorStoryTimesToArchive,
  applyStarMemDreamOutput,
  applyStarMemScribeOutput,
  buildDefaultClassicSummaryPrompt,
  buildProtagonistWeaverRequest,
  buildStarMemDreamMessages,
  buildStarMemFileName,
  buildStarMemInjectionPrompts,
  buildStarMemLlmRecallCatalog,
  buildStarMemLlmRecallMessages,
  buildStarMemScribeMessages,
  buildStarMemVectorCollectionId,
  characterMatchesNormalizedText,
  chunkExplicitStarMemBatches,
  cleanCharacterName,
  cleanFloorProseForScribe,
  clearStarMemWindowForRerun,
  collectStarMemVectorDocs,
  strictStarMemView,
  combineWeightedQueryVectors,
  computeQuerySegmentWeights,
  computeStarMemArchiveSeamDepth,
  resolveStarMemStateExtensionPlacement,
  computeStarMemHideCutoffFloor,
  computeStarMemVectorHash,
  containsStandaloneClassicSummaryDirective,
  convertLegacyMemorySourcesToStarMem,
  horaePromptView,
  createEmptyStarMemArchive,
  createStarMemSerialQueue,
  decodeInt8VectorToUnit,
  describeStarMemVisibleFloorWindow,
  detectCustomTagsInMessages,
  diffStarMemVectorHashes,
  filterBranchVectorStoreItems,
  filterStarMemVectorDocsForScene,
  planManualStarMemBatches,
  starMemProcessedThrough,
  forkStarMemArchiveForBranch,
  formatFloorStoryEventTime,
  formatProtagonistWardrobeSyncBlock,
  formatStarMemReadableMarkdown,
  fuseAlgoAndVectorScores,
  fuseStarMemMultiEngineScores,
  hasAnyStarMemContent,
  hasPeerStoryClockInFloors,
  inspectPresetStarMemEntries,
  inspectStarMemDreamCandidates,
  isStarMemEffectiveForCard,
  keepOnlyStarMemBlocks,
  mergeProtagonistSyncIntoPersonaDesc,
  mergeStarMemCharacterInto,
  normalizeClassicSummaryTag,
  normalizeStarMemArchive,
  normalizeStarMemConfig,
  normalizeRerankRelevanceScore,
  parseSjcTimeMarkers,
  parseStarMemLlmRecallResponse,
  planPendingStarMemBatches,
  planStarMemScribeSlices,
  planTargetedStarMemRetrySlice,
  pruneChatMessagesForClassicSummary,
  quantizeFloatVectorToInt8,
  reconcileStarMemWithChatFloor,
  removeStarMemPresetEntries,
  repairConcatenatedTimelineEvents,
  repairGhostStarMemWatermark,
  resetUnlockedStarMemForFullRebuild,
  resolveCanonicalCharacterName,
  rollbackStarMemToSnapshot,
  runDeterministicStarMemHygiene,
  runStarMemHybridAlgoRecall,
  shouldAutoTriggerStarMemDream,
  shouldSkipExternalVectorRecall,
  summarizeStarMemDocPlainText,
  summarizeStarMemInjectedSections,
  syncClassicSummariesIntoArchive,
  syncManagedPresetSeamDepth,
  takeStarMemSnapshot,
  upsertStarMemPresetEntries,
  type AssembledStarMemInjection,
  type ChatFloorLite,
  type LegacyMemoryImportResult,
  type LegacyMemoryRawSources,
  type QuantizedInt8Vector,
  type RawClassicFloorInput,
  type StarMemAlgoQueryTurn,
  type StarMemArchive,
  type StarMemCardPolicy,
  type StarMemCharacterRecord,
  type StarMemConfig,
  type StarMemDimensionExtractStatus,
  type StarMemDimensionKey,
  type StarMemDynamicSplitMode,
  type StarMemFloorBatch,
  type StarMemFloorVisibilitySummary,
  type StarMemInjectedSectionChip,
  type StarMemLastExtractSummary,
  type StarMemPresetInspection,
  type StarMemPresetLayoutKind,
  type StarMemScribeSlice,
  type StarMemSeamPlacement,
  type StarMemVectorDoc,
} from '../../core/starmem';
import { currentPersona, personaDesc, personaName } from '../../st/personas';
import { effectiveThinkTags } from '../../core/messageReplay';
import { installPromptReplay } from './promptReplay';
import { classicCoverage, readClassicHistory } from './classicHistory';
import { describeExclusions, isStarMemExcluded, markStarMemExclusion, type ExclusionSource } from '../../core/starMemExclusions';
import { ctx, currentCharacter, peekSettings, flushSettingsNow, loaded, saveSettings, settings, toast, type Any } from '../../st/st';
import { currentChatOwnerTarget } from '../chatNotes';
import { archiveAccount, memoryAccount, memoryRequest } from './astraMemory';
import { decideRecall } from './decisions';
import { reconcileMemory, type MemoryDivergence } from '../../core/starMemMerge';
import { toBase64Utf8 } from '../diag';
import { listSubApiChannelOptions, resolveSubApiEndpoint, type SubApiChannelOption } from '../illust/engine';
import {
  auxiliaryApiEntries,
  ensureApiVaultLoaded,
  readApiEntryKey,
  requestChatViaStProxy,
  subApiAuth,
  type ApiVaultEntry,
} from '../studio/apiVault';
import { idbDel, idbGet, idbSet } from '../studio/idb';
import { asksForHistory, continueStory, historyLimit, privatePassage, requestedQuoteFloor } from '../../core/starMemCare';
import { eventFingerprint } from '../../core/starMemGraph';
import { applyMemoryChanges, reviewMemory, reviewTools, type ReviewCheckpoint, type ReviewRequest, type ReviewTurn } from '../../core/starMemReview';
import { applyVaultEdits, type VaultEdit } from '../../core/starMemVault';
import { saveWeaverResultAsWardrobeSnapshot, updateWeaverConfig } from '../studio/personaWeaver';
import { refreshClassicSummaryFold, thinkTags } from '../thinkFold';
import { startRequestAudit } from '../../core/requestAudit';

const IDB_PREFIX = 'stm_starmem_v1:';
const IDB_VEC_PREFIX = 'stm_starmem_vec_v1:';
const EXT_KEY_STATIC = 'starmem_static';
const EXT_KEY_STATE = 'starmem_state';
const EXT_KEY_RECALL = 'starmem_recall';
const EXT_KEY_DYNAMIC = 'starmem_dynamic';
const EXT_KEY_CLOCK = 'starmem_story_clock';
const EXT_KEY_CLASSIC = 'starmem_classic_summary';
/** 挂在酒馆消息根节点上的自动隐藏归属标记（不放 extra，避免切换 swipe 时丢失） */
export const STN_MEM_HIDDEN_KEY = 'stn_mem_hidden';
export { STN_MEM_OMIT_KEY } from '../../core/starMemExclusions';
const ST_POS_IN_PROMPT = 0;
const ST_POS_IN_CHAT = 1;
const ST_ROLE_SYSTEM = 0;
const ST_ROLE_USER = 1;
const SERVER_SYNC_TIMEOUT_MS = 10_000;

export const starMemTick = signal(0);
export const starMemBusy = signal(false);
export const starMemStatusText = signal('');
export const starMemWork = signal<{chatKey:string; done:number; total:number} | null>(null);
export const memoryTiming=signal<{work:typeof starMemWork.value;start:number;first?:number}|null>(null);
export const starMemLastError = signal('');
export const starMemActiveArchive = signal<StarMemArchive | null>(null);
/** 当玩家对已入档楼层执行 Swipe 换页或编辑消息正文后，记录最早发生变更的楼层号供一键重修 */
export const starMemStaleFromFloor = signal<number | null>(null);
/** 语义向量索引状态文案（供设置页单行摘要与手动重建反馈展示） */
export const starMemVectorStatus = signal<string>('');
export const starMemVectorBusy = signal<boolean>(false);
export const starMemVectorIndexedCount = signal<number>(0);
export const starMemVectorProgress = signal<{ done: number; total: number } | null>(null);

let activeLoadToken = 0;
let readyArchiveKey = '';
let activeAbortCtrl: AbortController | null = null;
let activeVectorAbortCtrl: AbortController | null = null;
const serverUploadTimers = new Map<string, ReturnType<typeof setTimeout>>();
const uploads = new Map<string, Promise<boolean>>();
// 宿主文件接口没有条件写入。按聊天记录最后读到的云端版本，写前发现分歧就停下。
const serverRevisions = new Map<string, string | null>();
const baseKey = (key:string) => 'starmem.common.' + buildStarMemFileName(key);
const revisionOf = (a:StarMemArchive) => a.revision ?? a.updatedAt;
export const pendingMerge = signal<MemoryDivergence|null>(null);

async function queueMerge(remote:StarMemArchive) {
  const key=remote.chatKey;
  const base=await idbGet<StarMemArchive>(baseKey(key));
  if (pendingMerge.value?.remote.revision!==remote.revision || !remote.revision) await preserveVersion(remote,'其他设备的云端版本');
  if(currentStarMemChatKey()===key) {
    pendingMerge.value={base:base?.chatKey===key ? base : undefined,remote};
    starMemLastError.value='云端版本已变化，请在「本机时光机」核对差异。';
  }
}

export async function resolveMemoryMerge(source:StarMemArchive, pending:MemoryDivergence, cloud:Set<string>) {
  const key=source.chatKey;
  const {archive}=reconcileMemory(source,pending,cloud);
  await preserveVersion(source,'合并云端前');
  if (pending!==pendingMerge.value || currentStarMemChatKey()!==key || starMemActiveArchive.value!==source || uploads.has(key)) {
    throw new Error('档案已更新或正在上传，请重新核对。');
  }
  await saveActiveStarMemArchive({...archive,revision:source.revision},{immediateServer:true,against:revisionOf(pending.remote)});
  if(pendingMerge.value===pending) pendingMerge.value=null;
  starMemLastError.value='';
}
let vectorSyncTimer: ReturnType<typeof setTimeout> | null = null;
let idleDreamTimer: ReturnType<typeof setTimeout> | null = null;
/** 只能借用主模型时，把「定稿晚一拍」的记录推迟到正文生成结束后再跑 */
let deferredUntilGenerationEnds = false;

function bumpStarMem(): void {
  starMemTick.value++;
}

function serverDeadline(): AbortSignal | undefined {
  return typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
    ? AbortSignal.timeout(SERVER_SYNC_TIMEOUT_MS)
    : undefined;
}

export function getStarMemConfig(): StarMemConfig {
  return normalizeStarMemConfig(settings().starMem);
}

export function currentStarMemFilterPreset(): { key: string; name: string } {
  try {
    const c = ctx();
    const name = c.getPresetManager?.()?.getSelectedPresetName?.() ?? '';
    return { key: starMemFilterPresetKey(c.mainApi, name), name };
  } catch {
    return { key: '', name: '' };
  }
}

export function currentStarMemFilterCard() {
  try {
    const group = ctx().groupId;
    if (group != null && group !== '' && group !== false) return { key: '', name: '群聊' };
    const card = currentCharacter();
    return { key: starMemFilterCardKey(card?.avatar), name: String(card?.name || card?.avatar || '') };
  } catch {
    return { key: '', name: '' };
  }
}

export function getActiveStarMemFilter(cfg = getStarMemConfig()) {
  return resolveStarMemFilter(cfg, currentStarMemFilterPreset().key, currentStarMemFilterCard().key);
}

function activeFilterFingerprint(cfg = getStarMemConfig()): string {
  return starMemFilterFingerprint(getActiveStarMemFilter(cfg));
}

let filterEpoch = 0;
function invalidateStarMemFilterRecall(cfg: StarMemConfig) {
  filterEpoch++;
  activeSemanticResult = null;
  semanticInflight?.controller.abort();
  semanticInflight = null;
  // A settings change invalidates future search, not the last emitted report.
  clearStarMemAlgoRecallCache();
  if (cfg.vectorEnabled && cfg.vectorIndexRawText) {
    abortStarMemVectorSync();
    scheduleStarMemVectorSync();
  }
}

export function updateStarMemConfig(
  updater: (prev: StarMemConfig) => StarMemConfig,
  opts: { flush?: boolean } = {},
): StarMemConfig {
  const prev = getStarMemConfig();
  const next = normalizeStarMemConfig({
    ...updater(prev),
    updatedAt: new Date().toISOString(),
  });
  settings().starMem = next;
  if ((prev.enabled !== next.enabled || JSON.stringify(prev.cardPolicies) !== JSON.stringify(next.cardPolicies)) && watchInstalled &&
      isStarMemActiveNow() && !starMemActiveArchive.peek()) {
    void loadCurrentChatStarMemArchive();
    void restoreRecallReport();
  }
  if (prev.recordEngine !== next.recordEngine) {
    abortStarMemAccounting();
    starMemLastError.value = '';
    starMemStaleFromFloor.value = null;
    deferredUntilGenerationEnds = false;
    classicScan.value = null;
  }
  if (prev.strictPov !== next.strictPov) abortStarMemVectorSync();
  if (prev.strictPov !== next.strictPov || activeFilterFingerprint(prev) !== activeFilterFingerprint(next) || prev.vectorIndexRawText !== next.vectorIndexRawText) {
    invalidateStarMemFilterRecall(next);
  }
  if (opts.flush) void flushSettingsNow();
  else saveSettings();
  if (
    prev.systemTemplates.queryInstruction !== next.systemTemplates.queryInstruction ||
    prev.systemTemplates.recallInstruction !== next.systemTemplates.recallInstruction ||
    prev.queryInstruction !== next.queryInstruction ||
    prev.recallInstruction !== next.recallInstruction ||
    prev.llmRecallEnabled !== next.llmRecallEnabled ||
    prev.conditionalRecall !== next.conditionalRecall ||
    prev.decisionsRecall !== next.decisionsRecall ||
    prev.llmRecallChannelId !== next.llmRecallChannelId ||
    prev.llmRecallCandidateLimit !== next.llmRecallCandidateLimit ||
    (next.llmRecallEnabled && !next.llmRecallChannelId && prev.channelId !== next.channelId)
  ) {
    activeSemanticResult = null;
    starMemLlmRecallStatus.value = '';
    starMemLlmRecallHealth.value = 'idle';
  }
  if (!next.vectorEnabled) {
    if (!next.llmRecallEnabled) activeSemanticResult = null;
    starMemVectorStatus.value = '';
    starMemVectorHealth.value = 'idle';
  } else if (
    !prev.vectorEnabled ||
    prev.strictPov !== next.strictPov ||
    prev.vectorChannelId !== next.vectorChannelId ||
    prev.vectorCustomModel !== next.vectorCustomModel ||
    prev.vectorCustomUrl !== next.vectorCustomUrl ||
    prev.vectorSiliconModel !== next.vectorSiliconModel ||
    prev.vectorSiliconSite !== next.vectorSiliconSite ||
    prev.vectorSiliconKey !== next.vectorSiliconKey ||
    prev.vectorIndexRawText !== next.vectorIndexRawText ||
    prev.rawUnknownPresencePolicy !== next.rawUnknownPresencePolicy
  ) {
    activeSemanticResult = null;
    if (prev.vectorSiliconKey !== next.vectorSiliconKey || prev.vectorChannelId !== next.vectorChannelId) {
      starMemVectorHealth.value = 'idle';
      starMemVectorStatus.value = '';
    }
    if (starMemActiveArchive.value) {
      scheduleStarMemVectorSync(starMemActiveArchive.value);
    }
  }
  if (
    prev.injectionRole !== next.injectionRole ||
    prev.dynamicDepth !== next.dynamicDepth ||
    prev.dynamicSplitMode !== next.dynamicSplitMode
  ) {
    const placement = inspectActivePresetStarMem();
    if (
      placement.managedLayout === 'seam' ||
      placement.managedLayout === 'split' ||
      placement.managedLayout === 'combined'
    ) {
      const targetLayout: StarMemPresetLayoutKind =
        placement.managedLayout === 'combined'
          ? 'combined'
          : prev.dynamicSplitMode !== next.dynamicSplitMode
            ? next.dynamicSplitMode === 'merged-tail'
              ? 'split'
              : 'seam'
            : placement.managedLayout;
      const seamNow = getCurrentStarMemSeamPlacement();
      try {
        const c = ctx();
        const oai = c?.chatCompletionSettings as Record<string, unknown> | undefined;
        if (oai) {
          upsertStarMemPresetEntries(oai, targetLayout, {
            role: next.injectionRole,
            dynamicDepth: next.dynamicDepth,
            seamDepth: seamNow.effectiveExtensionDepth,
          });
          const pm = loaded.openai?.promptManager ?? (c as Any)?.promptManager;
          if (pm?.serviceSettings && typeof pm.serviceSettings === 'object' && pm.serviceSettings !== oai) {
            upsertStarMemPresetEntries(pm.serviceSettings as Record<string, unknown>, targetLayout, {
              role: next.injectionRole,
              dynamicDepth: next.dynamicDepth,
              seamDepth: seamNow.effectiveExtensionDepth,
            });
          }
          flushPresetPromptManagerChanges(false);
        }
      } catch { /* ignore */ }
    }
  }
  syncStarMemExtensionPrompts();
  syncStarMemHiddenFloors();
  if (
    prev.recordEngine !== next.recordEngine ||
    prev.classicFoldInChat !== next.classicFoldInChat ||
    prev.classicSummaryTag !== next.classicSummaryTag ||
    prev.enabled !== next.enabled ||
    JSON.stringify(prev.cardPolicies) !== JSON.stringify(next.cardPolicies)
  ) {
    refreshClassicSummaryFold(prev.classicSummaryTag);
  }
  if (
    next.recordEngine === 'classic-summary' &&
    (prev.recordEngine !== 'classic-summary' || prev.classicSummaryTag !== next.classicSummaryTag)
  ) {
    void syncCurrentChatClassicSummariesNow();
  }
  if (prev.autoDream !== next.autoDream || prev.dreamIdleMinutes !== next.dreamIdleMinutes ||
      prev.dreamFloorInterval !== next.dreamFloorInterval) {
    scheduleIdleStarMemDream();
  }
  bumpStarMem();
  return next;
}

export function setCardStarMemPolicy(cardAvatar: string, policy: StarMemCardPolicy): void {
  const key = String(cardAvatar || '').trim();
  if (!key) return;
  updateStarMemConfig((prev) => {
    const nextPolicies = { ...prev.cardPolicies };
    if (policy === 'inherit') delete nextPolicies[key];
    else nextPolicies[key] = policy;
    return { ...prev, cardPolicies: nextPolicies };
  }, { flush: true });
}

export function isStarMemActiveNow(): boolean {
  const cfg = getStarMemConfig();
  const c = ctx();
  if (!c?.getCurrentChatId?.()) return false;
  const char = currentCharacter();
  return isStarMemEffectiveForCard(cfg, char?.avatar ?? (c.groupId ? `group:${c.groupId}` : null));
}

export function listStarMemChannelOptions(): SubApiChannelOption[] {
  return listSubApiChannelOptions();
}

const STARMEM_DIMENSION_LABELS: Record<StarMemDimensionKey, string> = {
  stage: '舞台现场',
  timeline: '事件时间线',
  characters: '人物档案',
  knowing: '知情边界',
  threads: '伏笔线索',
};

export function formatStarMemDimensionNames(dims: readonly StarMemDimensionKey[]): string {
  return dims.map((d) => STARMEM_DIMENSION_LABELS[d] || d).join('、');
}

/** 返回当前生效的星忆提取模型易读名称（供首页状态栏展示） */
export function getActiveStarMemModelLabel(cfg = getStarMemConfig()): string {
  if (cfg.recordEngine === 'classic-summary') {
    return `同楼尾随摘要 (<${cfg.classicSummaryTag}>)`;
  }
  const ep = resolveSubApiEndpoint(cfg.channelId);
  if (ep) {
    const label = ep.label || '独立副模型';
    return ep.model && !label.endsWith(ep.model) ? [label, ep.model].join(' · ') : label;
  }
  const opts = listSubApiChannelOptions();
  const matched = opts.find((o) => o.id === cfg.channelId) ?? opts[0];
  return matched?.label ? matched.label.replace(/^\[[^\]]+\]\s*/, '') : '当前对话主模型';
}

export interface StarMemAuxChannelOption {
  id: string;
  label: string;
}

export function listStarMemVectorChannelOptions(): StarMemAuxChannelOption[] {
  const opts: StarMemAuxChannelOption[] = [
    { id: 'siliconflow', label: '硅基流动（推荐 · 向量与重排共用密钥）' },
  ];
  for (const entry of auxiliaryApiEntries.value) {
    if (entry.mode === 'embed') {
      opts.push({
        id: `vault:${entry.id}`,
        label: `[连接库·向量] ${entry.name}${entry.model ? ` · ${entry.model}` : ''}`,
      });
    }
  }
  opts.push({ id: 'custom-openai', label: '自定义 OpenAI 兼容 Embedding 接口' });
  opts.push({ id: 'st-native', label: '跟随酒馆原生「向量存储」当前配置' });
  opts.push({ id: 'st-transformers', label: '酒馆本地模型（仅英文，不推荐中文卡）' });
  return opts;
}

export function listStarMemRerankChannelOptions(): StarMemAuxChannelOption[] {
  const opts: StarMemAuxChannelOption[] = [{ id: 'siliconflow', label: '硅基流动（共用上方密钥）' }];
  for (const entry of auxiliaryApiEntries.value) {
    if (entry.mode === 'rerank') {
      opts.push({
        id: `vault:${entry.id}`,
        label: `[连接库·重排] ${entry.name}${entry.model ? ` · ${entry.model}` : ''}`,
      });
    }
  }
  opts.push({ id: 'custom-rerank', label: '自定义重排接口 (/v1/rerank)' });
  return opts;
}

export function currentStarMemChatKey(): string {
  const target = currentChatOwnerTarget();
  if (!target.chatId || (!target.avatar && !target.group)) return '';
  return makeChatNoteKey(target);
}

function currentCardDisplayName(): string {
  const c = ctx();
  if (c.groupId) {
    const g = (c.groups ?? []).find((x: Any) => String(x.id) === String(c.groupId));
    return String(g?.name || '群聊');
  }
  return String(currentCharacter()?.name || c.name2 || '');
}

// ------------------------------------------------ 1. 本地 IDB + 服务端 /user/files 双写持久化 ---

// 只有明确的 404 代表空档，连接失败时不能按新分支继承并回写。
type ServerRead = StarMemArchive | null | undefined;
function fetchServerArchive(fileName: string): Promise<ServerRead>;
function fetchServerArchive(fileName: string, expected: string | null): Promise<ServerRead | 'unchanged'>;
async function fetchServerArchive(fileName: string, expected?: string | null): Promise<ServerRead | 'unchanged'> {
  try {
    // 新档把版本号放在文件开头。连续补记时通常只需核对约百字节，不必逐批下载完整快照。
    const prefix = expected && /^\d+-\d+-\d+$/.test(expected) ? `{"revision":"${expected}",` : '';
    const res = await fetch(`/user/files/${fileName}?t=${Date.now()}`, {
      ...(prefix ? { headers: { Range: `bytes=0-${prefix.length - 1}` } } : {}),
      cache: 'no-store',
      signal: serverDeadline(),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (res.status === 206 && prefix) {
      if (await res.text() === prefix) return 'unchanged';
      return fetchServerArchive(fileName);
    }
    const raw = await res.json();
    if (!raw || raw.schemaVersion !== 1 || !raw.chatKey) throw new Error('星忆档案格式异常');
    return normalizeStarMemArchive(raw);
  } catch (error) {
    console.warn('[星忆] 读取服务端档案失败', error);
    return undefined;
  }
}

function pushServerArchiveNow(archive: StarMemArchive, against?:string): Promise<boolean> {
  const key = archive.chatKey;
  const pending = uploads.get(key);
  const job = pending ? pending.then(() => uploadArchive(archive,against)) : uploadArchive(archive,against);
  uploads.set(key, job);
  return job.finally(() => {
    if (uploads.get(key) === job) uploads.delete(key);
  });
}

async function uploadArchive(archive: StarMemArchive, against?:string): Promise<boolean> {
  if (!archive.chatKey) return false;
  const fileName = buildStarMemFileName(archive.chatKey);
  try {
    const base = against ?? serverRevisions.get(archive.chatKey);
    if (base !== undefined) {
      const remote = await fetchServerArchive(fileName, base);
      if (remote === undefined) throw new Error('无法核对云端版本，已停止上传');
      if (remote !== 'unchanged' && remote && remote.chatKey !== archive.chatKey) throw new Error('云端档案不属于当前聊天');
      if (remote !== 'unchanged' && (remote?.revision ?? remote?.updatedAt ?? null) !== base) {
        if (remote) await queueMerge(remote);
        throw new Error('云端版本已变化，未覆盖。请在本机时光机核对。');
      }
    }
    const handle = await archiveAccount();
    const headers = new Headers(ctx().getRequestHeaders());
    if(handle) headers.set('X-Astra-Account',encodeURIComponent(handle));
    const payload = handle ? JSON.stringify({name:fileName,expected:base ?? null,archive}) : JSON.stringify({
      name: fileName,
      data: toBase64Utf8(JSON.stringify({ revision: archive.revision, ...archive })),
    });
    const res = await fetch(handle ? '/api/astra/memory/archive' : '/api/files/upload', {
      method: 'POST',
      headers,
      body: payload,
      signal: serverDeadline(),
    });
    if (res.status===409) {
      const remote=await fetchServerArchive(fileName);
      if(remote?.chatKey===archive.chatKey) await queueMerge(remote);
      throw new Error('云端版本或登录账户已变化，已停止写入。请重新核对。');
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (base !== undefined) {
      serverRevisions.set(archive.chatKey, archive.revision!);
      await idbSet(baseKey(archive.chatKey), archive, ()=>{});
    }
    return true;
  } catch (error) {
    if (currentStarMemChatKey() === archive.chatKey) starMemLastError.value = `已保存到本机，上传失败：${String(error)}`;
    console.warn('[星忆] 同步失败', error);
    return false;
  }
}

function scheduleServerArchiveSync(archive: StarMemArchive): void {
  const snapshot = normalizeStarMemArchive(archive);
  serverUploadTimers.set(snapshot.chatKey, setTimeout(() => {
    serverUploadTimers.delete(snapshot.chatKey);
    void pushServerArchiveNow(snapshot);
  }, 600));
}

export interface MemoryVersion { label: string; at: string; archive: StarMemArchive; starred?:boolean }

export async function memoryVersions(key: string): Promise<MemoryVersion[]> {
  const versions = await idbGet<MemoryVersion[]>('starmem.versions.' + buildStarMemFileName(key));
  return (versions ?? []).filter(v => v.archive.chatKey === key);
}

async function preserveVersion(archive: StarMemArchive, label: string) {
  const previous = await memoryVersions(archive.chatKey);
  const at = new Date(Math.max(Date.now(),(Date.parse(previous[0]?.at ?? '')||0)+1)).toISOString();
  await writeVersions(archive.chatKey,previous,[{label,at,archive},...previous]);
}

export async function starMemoryVersion(v:MemoryVersion) {
  const key=v.archive.chatKey;
  const previous=await memoryVersions(key);
  if(!previous.some(row=>row.at===v.at && row.starred===v.starred)) throw new Error('备份已更新，请重新打开时光机。');
  await writeVersions(key,previous,previous.map(row=>row.at===v.at ? {...row,starred:!v.starred}:row));
}

async function writeVersions(key:string,previous:MemoryVersion[],rows:MemoryVersion[]) {
  let ordinary=0;
  const versions=rows.filter(v=>v.starred || ++ordinary<=3);
  const stamp=(list:MemoryVersion[])=>JSON.stringify(list.map(v=>[v.at,v.starred,revisionOf(v.archive)]));
  await idbSet('starmem.versions.'+buildStarMemFileName(key),versions,stored=>{
    if(stamp(stored??[])!==stamp(previous)) throw new Error('另一窗口刚更新了备份，请重新打开档案管理。');
  });
}

export async function saveActiveStarMemArchive(
  archive: StarMemArchive,
  opts: { immediateServer?: boolean; against?:string } = {},
): Promise<void> {
  if (!archive.chatKey) return;
  const current = starMemActiveArchive.value;
  const expected = current?.chatKey === archive.chatKey ? current : null;
  if (expected && archive.revision && archive.revision !== expected.revision) {
    throw new Error('星忆档案已经更新，已保留最新版本。请重新打开后再操作。');
  }
  const normalized = normalizeStarMemArchive(archive);
  normalized.updatedAt = new Date(Math.max(Date.now(), (Date.parse(expected?.updatedAt ?? '') || 0) + 1)).toISOString();
  normalized.revision = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
  if (currentStarMemChatKey() === normalized.chatKey) {
    starMemActiveArchive.value = normalized;
  }
  const fileName = buildStarMemFileName(normalized.chatKey);
  try {
    await idbSet(`${IDB_PREFIX}${fileName}`, normalized, stored => {
      if (stored && (!expected || stored.chatKey !== normalized.chatKey ||
          stored.revision !== expected.revision || stored.updatedAt > expected.updatedAt)) {
        throw new Error('本地已有其他版本，已停止覆盖。请重新打开聊天核对星忆。');
      }
    });
  } catch (error) {
    if (starMemActiveArchive.value === normalized) {
      starMemActiveArchive.value = current;
      starMemLastError.value = String(error);
      bumpStarMem();
    }
    throw error;
  }
  archive.updatedAt = normalized.updatedAt;
  archive.revision = normalized.revision;
  clearTimeout(serverUploadTimers.get(normalized.chatKey));
  syncStarMemExtensionPrompts();
  syncStarMemHiddenFloors();
  scheduleStarMemVectorSync(normalized);
  bumpStarMem();
  if (opts.immediateServer) {
    serverUploadTimers.delete(normalized.chatKey);
    const uploaded = await pushServerArchiveNow(normalized,opts.against);
    if (!uploaded) throw new Error(starMemLastError.value || '本地已保存，未能同步云端');
  } else {
    scheduleServerArchiveSync(normalized);
  }
}

export function mutateActiveStarMemArchive(
  mutator: (draft: StarMemArchive) => void,
  opts: { immediateServer?: boolean } = {},
): StarMemArchive | null {
  const chatKey = currentStarMemChatKey();
  const draft = freshActiveArchive(chatKey);
  if (!draft) return null;
  mutator(draft);
  void saveActiveStarMemArchive(draft, opts).catch(error => toast('error', String(error), MEMORY_NAME));
  return draft;
}

/**
 * 若当前打开的是刚分叉出的新分支聊天（本地与服务端均无该 chatKey 的记忆文件，但主聊天存在记忆），
 * 自动从主聊天继承不超过当前最大楼层的干净历史记忆。
 */
async function tryInheritBranchArchive(chatKey: string, maxFloor: number): Promise<StarMemArchive | null> {
  if (maxFloor <= 1) return null;
  try {
    const c = ctx();
    const mainChatFile = String(c.chatMetadata?.main_chat ?? '').replace(/\.jsonl$/i, '').trim();
    if (!mainChatFile) return null;
    const parentTarget = currentChatOwnerTarget(mainChatFile);
    const parentKey = makeChatNoteKey(parentTarget);
    if (!parentKey || parentKey === chatKey) return null;

    const parentFile = buildStarMemFileName(parentKey);
    const localParent = await idbGet<StarMemArchive>(`${IDB_PREFIX}${parentFile}`);
    const parentArch = localParent ?? (await fetchServerArchive(parentFile));
    if (!parentArch || parentArch.chatKey !== parentKey || parentArch.lastRecordedFloor <= 0 ||
        currentStarMemChatKey() !== chatKey) return null;

    const forked = forkStarMemArchiveForBranch(parentArch, chatKey, maxFloor);
    await trySeedBranchVectorStoreFromParent(chatKey, forked, parentFile).catch(() => null);
    return forked;
  } catch {
    return null;
  }
}

export function playerArchive() {
  const archive = starMemActiveArchive.value;
  if (!readyArchiveKey || currentStarMemChatKey() !== readyArchiveKey || archive?.chatKey !== readyArchiveKey ||
    isStarMemQueueBusy() || starMemBusy.value || archive.lastRecordedFloor > currentMaxValidChatFloor()) return null;
  return archive;
}

export async function loadCurrentChatStarMemArchive(): Promise<StarMemArchive | null> {
  readyArchiveKey = '';
  pendingMerge.value=null;
  const token = ++activeLoadToken;
  const chatKey = currentStarMemChatKey();
  if (!chatKey || starMemActiveArchive.value?.chatKey !== chatKey) {
    starMemActiveArchive.value = null;
    clearStarMemExtensionPrompts();
    bumpStarMem();
  }
  if (!chatKey) return null;

  const isCurrent = () => token === activeLoadToken && chatKey === currentStarMemChatKey();
  await ensureApiVaultLoaded().catch(() => {});
  if (!isCurrent()) return null;
  const fileName = buildStarMemFileName(chatKey);
  const idbKey = `${IDB_PREFIX}${fileName}`;
  const cardName = currentCardDisplayName();

  const localRaw = await idbGet<StarMemArchive>(idbKey);
  if (!isCurrent()) return null;
  if (localRaw?.chatKey && localRaw.chatKey !== chatKey) {
    starMemActiveArchive.value = null;
    clearStarMemExtensionPrompts();
    starMemLastError.value = '本地星忆档案与当前聊天不匹配，已暂停加载，请先备份并核对存档。';
    return null;
  }
  let chosen = localRaw ? normalizeStarMemArchive(localRaw, chatKey, cardName) : null;

  if (chosen) {
    // 首次云端核对期间也允许编辑本机快照，上传前须核对快照的原版本。
    if (!serverRevisions.has(chatKey)) serverRevisions.set(chatKey, chosen.revision ?? chosen.updatedAt);
    // 先展示快照副本，但不提前改写 chosen.updatedAt，确保后续与服务端时间戳公平比对并在末尾统一自愈落盘
    const earlyView = normalizeStarMemArchive(chosen, chatKey, cardName);
    repairGhostStarMemWatermark(earlyView);
    repairConcatenatedTimelineEvents(earlyView);
    if (getStarMemConfig().recordEngine !== 'classic-summary') {
      reconcileStarMemWithChatFloor(earlyView, currentMaxValidChatFloor());
      applyFloorStoryTimesToArchive(earlyView, collectCleanChatFloors({ includeHiddenFloors: true }));
    }
    starMemActiveArchive.value = earlyView;
    syncStarMemExtensionPrompts();
    bumpStarMem();
  }

  const useEditedArchive = () => {
    const live = starMemActiveArchive.value;
    if (live?.chatKey === chatKey) readyArchiveKey = chatKey;
    return live;
  };
  const beforeFetch = starMemActiveArchive.value;
  const remote = await fetchServerArchive(fileName);
  if (!isCurrent()) return null;
  if (starMemActiveArchive.value !== beforeFetch) return useEditedArchive();
  if (remote === undefined && !chosen) {
    starMemLastError.value = '未能核对服务端星忆档案，已暂停新建与继承。请检查连接后重新打开聊天。';
    return null;
  }
  if (remote?.chatKey && remote.chatKey !== chatKey) {
    starMemLastError.value = '服务端星忆档案与当前聊天不匹配，已暂停加载，请先备份并核对存档。';
    starMemActiveArchive.value = null;
    clearStarMemExtensionPrompts();
    return null;
  }

  const common=localRaw ? await idbGet<StarMemArchive>(baseKey(chatKey)) : undefined;
  if(!isCurrent()) return null;
  if(starMemActiveArchive.value!==beforeFetch) return useEditedArchive();
  const known=common?.chatKey===chatKey ? revisionOf(common) : undefined;
  const conflict=remote && chosen && revisionOf(remote)!==revisionOf(chosen) &&
    known!==revisionOf(chosen) && known!==revisionOf(remote) && hasAnyStarMemContent(chosen);
  if(conflict && remote) {
    serverRevisions.set(chatKey,known ?? revisionOf(chosen!));
    await queueMerge(remote);
    if(!isCurrent()) return null;
    if(starMemActiveArchive.value!==beforeFetch) return useEditedArchive();
  } else if(remote!==undefined) serverRevisions.set(chatKey,remote ? revisionOf(remote) : null);
  if (remote) {
    if (!chosen || (!conflict && known!==revisionOf(remote) && revisionOf(remote)!==revisionOf(chosen))) {
      chosen = normalizeStarMemArchive(remote, chatKey, cardName);
      if (localRaw && hasAnyStarMemContent(localRaw)) await preserveVersion(localRaw, '云端同步前');
      if (!isCurrent()) return null;
      if (starMemActiveArchive.value !== beforeFetch) return useEditedArchive();
      await idbSet(idbKey, chosen, stored => {
        if (stored?.updatedAt !== localRaw?.updatedAt || stored?.revision !== localRaw?.revision) throw new Error('读档期间本地记录已更新，已停止覆盖。');
      });
      if (!isCurrent()) return null;
      if (starMemActiveArchive.value !== beforeFetch) return useEditedArchive();
    }
    if(!conflict && known!==revisionOf(remote)) {
      await idbSet(baseKey(chatKey),remote,()=>{});
      if(!isCurrent()) return null;
      if(starMemActiveArchive.value!==beforeFetch) return useEditedArchive();
    }
  } else if (!chosen) {
    const inherited = await tryInheritBranchArchive(chatKey, currentMaxValidChatFloor());
    if (!isCurrent()) return null;
    if (inherited) {
      chosen = inherited;
      await saveActiveStarMemArchive(chosen);
    }
  }

  if (!chosen) {
    chosen = createEmptyStarMemArchive(chatKey, cardName);
  }

  // 自愈修复「幽灵假水位」与单块粘连时间线，检查删楼回退裁剪，并用原始 SJC 时间戳校准时间树与舞台日期
  const cfgNow = getStarMemConfig();
  const classic = cfgNow.recordEngine === 'classic-summary';
  const beforeScan = starMemActiveArchive.value;
  const rows = classic ? await prepareClassicFloors(chatKey) : null;
  if (!isCurrent()) return null;
  if (starMemActiveArchive.value !== beforeScan) return useEditedArchive();
  if (classic && !rows) {
    // 未核对楼号前禁止按局部消息数裁剪或回写。并发同步已完成时保留更新的档案。
    const live = starMemActiveArchive.value;
    if (live?.chatKey === chatKey && live.updatedAt > chosen.updatedAt) return live;
    starMemActiveArchive.value = chosen;
    syncStarMemExtensionPrompts();
    bumpStarMem();
    return chosen;
  }
  const floorLimit = rows ? rows.length - 1 : currentMaxValidChatFloor();
  if (chosen.lastRecordedFloor > floorLimit) {
    await preserveVersion(chosen, '校正楼层前');
    if (!isCurrent()) return null;
    if (starMemActiveArchive.value !== beforeScan) return useEditedArchive();
  }
  const healedGhost = repairGhostStarMemWatermark(chosen);
  const splitJammed = repairConcatenatedTimelineEvents(chosen);
  const reconciled = reconcileStarMemWithChatFloor(chosen, floorLimit);
  const syncedClassic = rows ? syncClassicSummariesIntoArchive(chosen, rows, cfgNow.classicSummaryTag).changed : false;
  const syncedClock = applyFloorStoryTimesToArchive(chosen, rows ?? collectCleanChatFloors({ includeHiddenFloors: true }));
  starMemActiveArchive.value = chosen;
  if (healedGhost || splitJammed || reconciled || syncedClassic || syncedClock) {
    await saveActiveStarMemArchive(chosen, { immediateServer: healedGhost || splitJammed });
    if (healedGhost && isStarMemActiveNow() && cfgNow.recordEngine !== 'classic-summary') {
      setTimeout(() => {
        void runPendingStarMemAccounting({ isBeforeNewUserGeneration: false });
      }, 350);
    }
  } else {
    syncStarMemExtensionPrompts();
    syncStarMemHiddenFloors();
    scheduleStarMemVectorSync(chosen);
    bumpStarMem();
  }
  if (cfgNow.recordEngine === 'classic-summary' && cfgNow.classicFoldInChat) {
    setTimeout(() => refreshClassicSummaryFold(), 50);
  }
  if (token === activeLoadToken && chatKey === currentStarMemChatKey()) readyArchiveKey = chatKey;
  return chosen;
}

// ------------------------------------------------ 2. 聊天楼层双层剥壳清洗、番外忽略与旧楼层安全滑窗隐藏 ---

function saveHostChatSafely(): void {
  try {
    const c = ctx() as Any;
    if (typeof c?.saveChatDebounced === 'function') c.saveChatDebounced();
    else if (typeof c?.saveChatConditional === 'function') void c.saveChatConditional();
    else if (typeof c?.saveChat === 'function') void c.saveChat();
  } catch { /* ignore */ }
}

function syncMessageDomSystemState(mesId: number, hidden: boolean): void {
  if (typeof document === 'undefined') return;
  const el = document.querySelector<HTMLElement>(`#chat .mes[mesid="${mesId}"]`);
  if (el) el.setAttribute('is_system', hidden ? 'true' : 'false');
}

export function isMessageOmittedForStarMem(m: Any): boolean {
  if (!m || typeof m !== 'object') return false;
  if (isStarMemExcluded(m) || m.extra?.bbs_omit === true) return true;
  const extraType = String(m.extra?.type ?? '').toLowerCase();
  if (extraType === 'narrator' || extraType === 'comment' || extraType === 'system') return true;
  if (m.extra?.api_Warning) return true;
  if (!String(m.mes ?? '').trim() && m.extra?.tool_invocations) return true;
  return false;
}

export function currentStarMemExclusions() {
  const chat = ctx()?.chat;
  return describeExclusions(Array.isArray(chat) ? chat : []);
}

export function listOmittedStarMemFloors(): number[] {
  return currentStarMemExclusions().floors;
}

function afterExclusionChange(firstChanged: number) {
  saveHostChatSafely();
  const cfg = getStarMemConfig();
  invalidateStarMemFilterRecall(cfg);
  const archive = starMemActiveArchive.value;
  const recorded = archive && archive.chatKey === currentStarMemChatKey() &&
    hasAnyStarMemContent(archive) && firstChanged <= archive.lastRecordedFloor;
  if (cfg.recordEngine === 'classic-summary') {
    void syncCurrentChatClassicSummariesNow();
  } else if (recorded) {
    starMemStaleFromFloor.value = Math.min(starMemStaleFromFloor.value ?? firstChanged, firstChanged);
  }
  syncStarMemExtensionPrompts();
  bumpStarMem();
  return recorded && cfg.recordEngine !== 'classic-summary';
}

export function setOmittedStarMemFloors(floors: readonly number[], source: ExclusionSource = 'archive'): number {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  const targets = new Set(floors.filter(n => Number.isInteger(n) && n >= 0 && n < chat.length));
  const at = new Date().toISOString();
  let firstChanged: number | undefined;
  chat.forEach((m, i) => {
    if (m && typeof m === 'object' && markStarMemExclusion(m, targets.has(i), source, at)) {
      firstChanged ??= i;
    }
  });
  if (firstChanged !== undefined) afterExclusionChange(firstChanged);
  return targets.size;
}

export function isFloorManuallyOmittedForStarMem(mesId: number): boolean {
  return isStarMemExcluded(ctx()?.chat?.[mesId]);
}

export function toggleOmitStarMemFloor(mesId: number, source: ExclusionSource = 'toolbar'): boolean {
  const m = ctx()?.chat?.[mesId];
  if (!Number.isInteger(mesId) || mesId < 0 || !m || typeof m !== 'object') return false;
  const excluded = !isStarMemExcluded(m);
  markStarMemExclusion(m, excluded, source, new Date().toISOString());
  const stale = afterExclusionChange(mesId);
  const result = excluded ? `已从星忆排除第 #${mesId} 楼` : `已恢复第 #${mesId} 楼计入星忆`;
  toast('info', stale ? result + '，可重修这段已入档的剧情' : result, MEMORY_NAME);
  return excluded;
}

const MES_OMIT_BTN_CLS = 'stm-mem-mes-omit-btn';
const MES_OMIT_BADGE_CLS = 'stm-mem-mes-omit-badge';

function ensureStarMemFloorControls(mesEl: Element): void {
  const rawId = mesEl.getAttribute('mesid');
  const mesId = rawId !== null ? Number(rawId) : NaN;
  const existingBtn = mesEl.querySelector<HTMLElement>(`.${MES_OMIT_BTN_CLS}`);
  const existingBadge = mesEl.querySelector<HTMLButtonElement>(`.${MES_OMIT_BADGE_CLS}`);
  const isSysNotice = mesEl.classList.contains('smallSysMes') || Boolean(mesEl.getAttribute('type'));
  const msg: Any = Number.isInteger(mesId) && mesId >= 0 ? ctx()?.chat?.[mesId] : null;
  const active = !isSysNotice && Boolean(msg && typeof msg === 'object');

  if (!active) {
    existingBtn?.remove();
    existingBadge?.remove();
    return;
  }

  const omitted = isStarMemExcluded(msg);

  let btn = existingBtn;
  if (!btn) {
    const extraHost = mesEl.querySelector('.mes_buttons > .extraMesButtons') ?? mesEl.querySelector('.extraMesButtons');
    if (extraHost) {
      btn = document.createElement('div');
      btn.className = `mes_button ${MES_OMIT_BTN_CLS} fa-solid fa-eye-slash interactable`;
      btn.tabIndex = 0;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = Number(btn!.dataset.mesid);
        if (Number.isInteger(id) && id >= 0) toggleOmitStarMemFloor(id);
        setTimeout(() => (globalThis as Any).jQuery?.(document).trigger('click'), 0);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          btn!.click();
        }
      });
      extraHost.appendChild(btn);
    }
  }
  if (btn) {
    btn.dataset.mesid = String(mesId);
    btn.classList.toggle('stm-is-omitted', omitted);
    btn.title = omitted ? `星忆已排除第 #${mesId} 楼，点击恢复计入` : `从星忆排除第 #${mesId} 楼，跳过后续总结与原文召回`;
    btn.setAttribute('aria-label', btn.title);
  }

  if (omitted) {
    let badge = existingBadge;
    if (!badge) {
      const nameHost =
        mesEl.querySelector(':scope > .mes_block > .ch_name .alignItemsBaseline') ??
        mesEl.querySelector(':scope > .mes_block > .ch_name');
      if (nameHost) {
        badge = document.createElement('button');
        badge.type = 'button';
        badge.className = MES_OMIT_BADGE_CLS;
        badge.textContent = '星忆已排除';
        badge.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = Number(badge!.dataset.mesid);
          if (Number.isInteger(id) && id >= 0) toggleOmitStarMemFloor(id);
        });
        const anchor = nameHost.querySelector(':scope > .stn-mes-meta, :scope > .timestamp');
        if (anchor) nameHost.insertBefore(badge, anchor);
        else nameHost.appendChild(badge);
      }
    }
    if (badge) {
      badge.dataset.mesid = String(mesId);
      badge.title = `第 #${mesId} 楼已从星忆排除，点击恢复计入`;
    }
  } else {
    existingBadge?.remove();
  }
}

function removeFloorControls() {
  document.querySelectorAll('#chat .'+MES_OMIT_BTN_CLS+', #chat .'+MES_OMIT_BADGE_CLS).forEach(node => node.remove());
}

let floorControlsMounted = false;
let floorControlsTimer: ReturnType<typeof setTimeout> | null = null;
export function syncStarMemFloorControlsSoon(delay = 30): void {
  if (typeof document === 'undefined') return;
  if (floorControlsTimer) clearTimeout(floorControlsTimer);
  const stored = peekSettings().starMem;
  if (!stored?.enabled && !stored?.cardPolicies) {
    floorControlsTimer = null;
    if (floorControlsMounted) { removeFloorControls(); floorControlsMounted = false; }
    return;
  }
  floorControlsTimer = setTimeout(() => {
    floorControlsTimer = null;
    if (!isStarMemActiveNow()) { removeFloorControls(); floorControlsMounted = false; return; }
    floorControlsMounted = true;
    document.querySelectorAll('#chat > .mes').forEach(ensureStarMemFloorControls);
  }, delay);
}

export function countStarMemHiddenFloors(): number {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  let count = 0;
  for (const m of chat) {
    if (m?.is_system && m?.[STN_MEM_HIDDEN_KEY] === true) count++;
  }
  return count;
}

export function getCurrentStarMemSeamPlacement(): StarMemSeamPlacement {
  const c = ctx();
  const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  const cfg = getStarMemConfig();
  const archive = starMemActiveArchive.value;
  const archiveMatches = Boolean(archive && archive.chatKey === currentStarMemChatKey());
  return computeStarMemArchiveSeamDepth({
    messages: chat.map((m) => ({ is_system: Boolean(m?.is_system) })),
    lastRecordedFloor: archiveMatches ? archive!.lastRecordedFloor : 0,
    fallbackDepth: cfg.dynamicDepth,
  });
}

export function getCurrentStarMemFloorVisibility(): StarMemFloorVisibilitySummary {
  const c = ctx();
  const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  const cfg = getStarMemConfig();
  const active = isStarMemActiveNow();
  const archive = starMemActiveArchive.value;
  const archiveMatches = Boolean(archive && archive.chatKey === currentStarMemChatKey());
  return describeStarMemVisibleFloorWindow({
    messages: chat.map((m) => ({
      is_system: Boolean(m?.is_system),
      stn_mem_hidden: m?.[STN_MEM_HIDDEN_KEY] === true,
      isOmittedSystem: isMessageOmittedForStarMem(m),
    })),
    autoHideEnabled: active && archiveMatches && cfg.autoHideOldFloors,
    lastRecordedFloor: archiveMatches ? archive!.lastRecordedFloor : 0,
    keepVisibleFloors: cfg.keepVisibleFloors,
    floorInterval: cfg.floorInterval,
  });
}

/**
 * 安全同步旧楼层自动隐藏状态：
 * - 仅对 `<= cutoff` 且原本未隐藏的已记录楼层打上 `is_system = true` + `stn_mem_hidden = true`；
 * - 玩家手动隐藏（`is_system = true` 但无 `stn_mem_hidden`）的楼层永远归玩家所有，星忆绝不擅自恢复；
 * - 关闭开关、停用本卡星忆、删楼回退或清空档案时，`cutoff` 回缩甚至变为 `-1`，所有带 `stn_mem_hidden` 的楼层立刻精准恢复可见。
 */
export function syncStarMemHiddenFloors(): number {
  const c = ctx();
  const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  if (!c?.getCurrentChatId?.() || chat.length === 0) return 0;

  const cfg = getStarMemConfig();
  const active = isStarMemActiveNow();
  const archive = starMemActiveArchive.value;
  const archiveMatches = Boolean(archive && archive.chatKey === currentStarMemChatKey());
  const cutoff = computeStarMemHideCutoffFloor({
    enabled: active && archiveMatches && cfg.autoHideOldFloors,
    lastRecordedFloor: archiveMatches ? archive!.lastRecordedFloor : 0,
    totalFloors: chat.length,
    keepVisibleFloors: cfg.keepVisibleFloors,
    floorInterval: cfg.floorInterval,
  });

  let changed = 0;
  for (let id = 0; id < chat.length; id++) {
    const m = chat[id];
    if (!m || typeof m !== 'object') continue;
    if (id <= cutoff) {
      if (isHostCurrentlyStreaming() && id === chat.length - 1) continue;
      if (m.is_system) continue;
      m.is_system = true;
      m[STN_MEM_HIDDEN_KEY] = true;
      syncMessageDomSystemState(id, true);
      changed++;
    } else {
      if (m[STN_MEM_HIDDEN_KEY] !== true) continue;
      delete m[STN_MEM_HIDDEN_KEY];
      if (m.is_system) {
        m.is_system = false;
        syncMessageDomSystemState(id, false);
      }
      changed++;
    }
  }

  if (changed > 0) {
    saveHostChatSafely();
  }
  return changed;
}

function cleanChatMessageBody(
  rawMes: unknown,
  isUser: boolean,
  cfg = getStarMemConfig(),
  rules: StarMemFilterRules = getActiveStarMemFilter(cfg),
  forRecall = false,
): string {
  const excludeTags =
    !isUser && cfg.recordEngine === 'classic-summary'
      ? [rules.excludeTags, cfg.classicSummaryTag].filter(Boolean).join(', ')
      : rules.excludeTags;
  return cleanFloorProseForScribe(rawMes, {
    extraThinkTags: isUser ? undefined : thinkTags(),
    excludeTags,
    extractTags: isUser ? undefined : rules.extractTags,
    excludeRegex: rules.excludeRegex,
    excludeDetailTitles: isUser ? undefined : rules.excludeDetailTitles,
    stripHtmlShell: true,
    // 召回查询与原文切片额外剥干净状态栏，防止「好感度：60」一类面板把历代状态栏全捎上来
    stripStatusPanels: forRecall,
  });
}

/**
 * 区分真正的「非对话系统提示楼层（如 isSmallSys 小字提示、空开场占位）」与「仅为了省上下文被酒馆/小白X/柏宝书设为 is_system=true 隐藏的正常对话楼层」。
 */
function isNonDialogueSystemFloor(m: Any, idx: number, includeHiddenFloors: boolean): boolean {
  if (!m || typeof m !== 'object') return true;
  if (m.extra?.isSmallSys === true) return true;
  if (!m.is_system) return false;
  if (m[STN_MEM_HIDDEN_KEY] === true) return false;
  if (idx === 0 && !String(m.mes ?? '').trim()) return true;
  return !includeHiddenFloors;
}

/**
 * 自动扫描当前聊天最近 AI 回复中出现过的自定义闭合标签（如预设水印、正文容器、状态栏、小剧场），供设置页一键点选。
 */
export function detectCurrentChatCustomTags(): string[] {
  const chat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
  const includeHidden = getStarMemConfig().includeHiddenFloors;
  const recentAiRaw: string[] = [];
  for (let i = chat.length - 1; i >= 0 && recentAiRaw.length < 10; i--) {
    const m = chat[i];
    if (!m || m.is_user || isNonDialogueSystemFloor(m, i, includeHidden)) continue;
    const raw = String(m.mes ?? '');
    if (raw.trim()) recentAiRaw.push(raw);
  }
  return detectCustomTagsInMessages(recentAiRaw);
}

/**
 * 预览当前聊天最新一层 AI 回复经星忆正文清洗规则（内置剥壳 + 自定义仅提取标签 / 排除标签 / 排除正则）处理后的实际送检文本。
 */
function latestRawAiFloor(): {floor:number;raw:string} | null {
  const chat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
  const includeHidden = getStarMemConfig().includeHiddenFloors;
  for (let i=chat.length-1; i>=0; i--) {
    const m=chat[i];
    if (!m || m.is_user || isNonDialogueSystemFloor(m,i,includeHidden) || isMessageOmittedForStarMem(m)) continue;
    const raw=String(m.mes ?? '');
    if (raw.trim()) return {floor:i,raw};
  }
  return null;
}

export function detectLatestAiFloorDetailTitles(): {floor:number;titles:string[]} | null {
  const hit=latestRawAiFloor();
  return hit ? {floor:hit.floor,titles:detectStarMemDetailTitles(hit.raw)} : null;
}

export function previewLatestAiFloorCleaned(): {
  floor: number;
  rawLength: number;
  cleanedLength: number;
  cleanedText: string;
} | null {
  const hit=latestRawAiFloor();
  if (!hit) return null;
  const cleaned=cleanChatMessageBody(hit.raw,false);
  return {floor:hit.floor,rawLength:hit.raw.length,cleanedLength:cleaned.length,cleanedText:cleaned};
}

export function collectCleanChatFloors(opts: { includeHiddenFloors?: boolean; forRecall?: boolean } = {}, history?: Any[]): ChatFloorLite[] {
  const c = ctx();
  const chat: Any[] = history ?? (Array.isArray(c.chat) ? c.chat : []);
  const userFallback = String(c.name1 || '玩家');
  const charFallback = currentCardDisplayName() || '角色';
  const cfg = getStarMemConfig();
  const rules = getActiveStarMemFilter(cfg);
  const includeHidden = opts.includeHiddenFloors ?? cfg.includeHiddenFloors;

  return chat.map((m, idx) => {
    const trulySystem = isNonDialogueSystemFloor(m, idx, includeHidden);
    const storyTime = parseSjcTimeMarkers(String(m?.mes ?? ''));
    return {
      floor: idx,
      isUser: Boolean(m?.is_user),
      isSystem: trulySystem,
      omitted: isMessageOmittedForStarMem(m),
      name: m?.is_user ? String(m?.name || userFallback) : String(m?.name || charFallback),
      text: cleanChatMessageBody(m?.mes, Boolean(m?.is_user), cfg, rules, Boolean(opts.forRecall)),
      ...(storyTime ? { storyTime } : {}),
    };
  });
}

function currentMaxValidChatFloor(): number {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  return Math.max(0, chat.length - 1);
}

function latestUserInputFromChat(overrideChat?: Any[]): string {
  const list = Array.isArray(overrideChat) ? overrideChat : (Array.isArray(ctx().chat) ? ctx().chat : []);
  for (let i = list.length - 1; i >= 0; i--) {
    const m = list[i];
    const hiddenByUser = Boolean(m?.is_system) && m?.[STN_MEM_HIDDEN_KEY] !== true;
    if (m?.is_user && !hiddenByUser && !isMessageOmittedForStarMem(m)) {
      return cleanChatMessageBody(m.mes, true);
    }
  }
  return '';
}

// ------------------------------------------------ 3. 保前缀缓存提示词注入 ---

export function collectRawClassicFloors(includeHidden = true, chat: Any[] = ctx()?.chat ?? []): RawClassicFloorInput[] {
  return Array.from(chat, (m, idx) => {
    const rawMes = String(m?.mes ?? '');
    const storyTime = parseSjcTimeMarkers(rawMes);
    return {
      floor: idx,
      isUser: Boolean(m?.is_user),
      isSystem: isNonDialogueSystemFloor(m, idx, includeHidden),
      omitted: isMessageOmittedForStarMem(m),
      rawMes,
      ...(storyTime ? { storyTime } : {}),
    };
  });
}

const classicScan = signal<{ key: string; tag: string; coverage: ReturnType<typeof classicCoverage>; offset: number; first: unknown } | null>(null);
let scanId = 0;
const historyWarning = '未能核对完整聊天，已保留原档。请等聊天加载完毕再点「同步摘要」。';

async function prepareClassicFloors(chatKey: string): Promise<RawClassicFloorInput[] | null> {
  const id = ++scanId;
  const chat = ctx()?.chat;
  const size = chat?.length;
  const valid = () => id === scanId && currentStarMemChatKey() === chatKey &&
    getStarMemConfig().recordEngine === 'classic-summary';
  try {
    if (!Array.isArray(chat) || !size) {
      classicScan.value = null;
      return null;
    }
    const current = (window as Any).__TAURITAVERN__?.api?.chat?.current;
    const messages = await readClassicHistory(chat, current);
    if (!valid()) return null;
    if (chat.length !== size || ctx()?.chat !== chat) throw new Error('聊天已变化');
    const rows = collectRawClassicFloors(true, messages);
    const tag = getStarMemConfig().classicSummaryTag;
    classicScan.value = { key: chatKey, tag, coverage: classicCoverage(rows, tag), offset: messages.length - size, first: chat[0] };
    if (starMemLastError.value === historyWarning) starMemLastError.value = '';
    return rows;
  } catch {
    if (valid()) {
      classicScan.value = null;
      starMemLastError.value = historyWarning;
    }
    return null;
  }
}

export function currentClassicCoverage() {
  const tag = getStarMemConfig().classicSummaryTag;
  const scan = classicScan.value;
  return scan && scan.key === currentStarMemChatKey() && scan.tag === tag
    ? scan.coverage : classicCoverage(collectRawClassicFloors(), tag);
}

export function countCurrentChatClassicSummaryFloors(): number {
  return currentClassicCoverage().count;
}

/** 零 API 消耗：扫描当前聊天的全部 `<summary>` 块并同步写入星忆时间树。 */
export async function syncCurrentChatClassicSummariesNow(
  opts: { toastWhenManual?: boolean } = {},
): Promise<number> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey) return 0;
  if (!starMemActiveArchive.value || starMemActiveArchive.value.chatKey !== chatKey) {
    await loadCurrentChatStarMemArchive();
  }
  if (currentStarMemChatKey() !== chatKey || getStarMemConfig().recordEngine !== 'classic-summary') return 0;
  const rows = await prepareClassicFloors(chatKey);
  const cur = starMemActiveArchive.value;
  if (!rows || !cur || cur.chatKey !== chatKey || currentStarMemChatKey() !== chatKey) return 0;
  const tag = normalizeClassicSummaryTag(getStarMemConfig().classicSummaryTag);
  const next = normalizeStarMemArchive(cur);
  const reconciled = reconcileStarMemWithChatFloor(next, rows.length - 1);
  const { changed, syncedCount } = syncClassicSummariesIntoArchive(next, rows, tag);
  const clockChanged = applyFloorStoryTimesToArchive(next, rows);
  if (changed || clockChanged || reconciled) {
    await saveActiveStarMemArchive(next, { immediateServer: Boolean(opts.toastWhenManual) });
  }
  if (opts.toastWhenManual && currentStarMemChatKey() === chatKey && getStarMemConfig().recordEngine === 'classic-summary') {
    toast(
      syncedCount > 0 ? 'success' : 'info',
      syncedCount > 0
        ? `已识别 ${syncedCount} 层 <${tag}> 摘要，已同步时间树与当前剧情（未调用总结模型）`
        : `未找到独立的 <${tag}> 摘要。请核对原文和摘要标签，古法同步不会生成缺失的摘要。`,
      MEMORY_NAME,
    );
  }
  return syncedCount;
}

// Slots are bounded by the number of modules, not by the user's depth. Clear unused
// slots on every shrink, including chat switches, macro-only mode and silent requests.
let activeSlotCount = 0;
function syncModuleSlots(c: Any, parts: readonly PlacedMemory[], role: number): void {
  const slots = parts.filter(part => !part.macro);
  for (let i = 0; i < Math.max(activeSlotCount, slots.length); i++) {
    const slot = slots[i];
    c.setExtensionPrompt('starmem_slot_' + i, slot?.text ?? '', slot?.position ?? ST_POS_IN_CHAT, slot?.depth ?? 0, false, role);
  }
  activeSlotCount = slots.length;
}

export function clearStarMemExtensionPrompts(): void {
  try {
    const c = ctx();
    if (typeof c?.setExtensionPrompt === 'function') {
      syncModuleSlots(c, [], ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_STATIC, '', ST_POS_IN_PROMPT, 0, false, ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_STATE, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_RECALL, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_DYNAMIC, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_CLOCK, '', ST_POS_IN_CHAT, 0, false, ST_ROLE_SYSTEM);
      c.setExtensionPrompt(EXT_KEY_CLASSIC, '', ST_POS_IN_CHAT, 0, false, ST_ROLE_SYSTEM);
    }
  } catch { /* ignore */ }
}

/** 检测当前激活预设或角色卡提示词中是否已自带 `<summary>`（或对应古法标签）指令，存在则自动避让不重复注入。 */
export function isPresetProvidingClassicSummaryTag(tagName = getStarMemConfig().classicSummaryTag): boolean {
  try {
    const tag = normalizeClassicSummaryTag(tagName);
    const c = ctx();
    const prompts: Any[] = Array.isArray(c?.chatCompletionSettings?.prompts) ? c.chatCompletionSettings.prompts : [];
    for (const p of prompts) {
      if (
        p &&
        p.enabled !== false &&
        typeof p.content === 'string' &&
        containsStandaloneClassicSummaryDirective(p.content, tag)
      ) {
        return true;
      }
    }
    const ch = currentCharacter();
    const cardFields = [ch?.data?.post_history_instructions, ch?.data?.system_prompt];
    for (const f of cardFields) {
      if (typeof f === 'string' && containsStandaloneClassicSummaryDirective(f, tag)) return true;
    }
  } catch { /* ignore */ }
  return false;
}

function resolveClassicSummaryPromptForHost(cfg: StarMemConfig): string {
  if (cfg.recordEngine !== 'classic-summary' || cfg.injectionMode === 'macro-only') return '';
  if (cfg.classicCustomPrompt.trim()) return cfg.classicCustomPrompt.trim();
  if (isPresetProvidingClassicSummaryTag(cfg.classicSummaryTag)) return '';
  return buildDefaultClassicSummaryPrompt(cfg.classicSummaryTag);
}

export function isPresetProvidingStoryClock(): boolean {
  try {
    const c = ctx();
    const prompts: Any[] = Array.isArray(c?.chatCompletionSettings?.prompts) ? c.chatCompletionSettings.prompts : [];
    for (const p of prompts) {
      if (p && p.enabled !== false && typeof p.content === 'string') {
        if (/<time-tracking[\s>]|(?:SJC|SDC|QQJ)-start/i.test(p.content)) return true;
      }
    }
    const ch = currentCharacter();
    const cardFields = [ch?.data?.post_history_instructions, ch?.data?.system_prompt];
    for (const f of cardFields) {
      if (typeof f === 'string' && /<time-tracking[\s>]|(?:SJC|SDC|QQJ)-start/i.test(f)) return true;
    }
  } catch { /* ignore */ }
  return false;
}

export function resolveStoryClockPromptText(cfg = getStarMemConfig()): string {
  return cfg.storyClockCustomPrompt.trim() || DEFAULT_SJC_STORY_CLOCK_PROMPT;
}

function shouldInjectHostStoryClock(cfg: StarMemConfig): boolean {
  if (!cfg.storyClockEnabled || cfg.injectionMode === 'macro-only') return false;
  try {
    const c = ctx();
    const ext = c?.extensionSettings as Record<string, Any> | undefined;
    const disabled: string[] = Array.isArray(ext?.disabledExtensions) ? ext!.disabledExtensions : [];
    const peerActive = (key: string, suffix: string) => {
      const st = ext?.[key];
      if (!st || st.pluginEnabled === false || st.storyClockEnabled === false) return false;
      return !disabled.some((name) => String(name).endsWith(suffix));
    };
    if (peerActive('qianqianjie', 'ST-MyriadKnots') || peerActive('sevendayscal', 'ST-SevenDaysCal')) {
      return false;
    }
    if (isPresetProvidingStoryClock()) return false;
    if (hasPeerStoryClockInFloors(collectCleanChatFloors({ includeHiddenFloors: true }))) {
      return false;
    }
  } catch { /* ignore */ }
  return true;
}

/** 从宿主聊天末尾提取近 2 轮非系统对话（自动跳过末尾与本轮玩家输入相同的楼层），供零 LLM 混合算法做指代消解。 */
function extractRecentAlgoTurnsFromChat(chat: Any[], latestUserInput: string): StarMemAlgoQueryTurn[] {
  if (!Array.isArray(chat) || chat.length === 0) return [];
  const normLatest = String(latestUserInput ?? '').trim();
  const usable = (m: Any) => m && !isMessageOmittedForStarMem(m) && !(m.is_system && m[STN_MEM_HIDDEN_KEY] !== true);
  let endIdx = chat.length - 1;
  while (endIdx >= 0) {
    const m = chat[endIdx];
    if (usable(m) && m.is_user) {
      const cleaned = cleanChatMessageBody(m.mes, true).trim();
      if (!normLatest || cleaned === normLatest) {
        endIdx--;
      }
      break;
    }
    endIdx--;
  }
  const picked: StarMemAlgoQueryTurn[] = [];
  for (let i = endIdx; i >= 0 && picked.length < 2; i--) {
    const m = chat[i];
    if (!usable(m)) continue;
    const isUser = Boolean(m.is_user);
    const cleaned = cleanChatMessageBody(m.mes, isUser, undefined, undefined, true).trim();
    if (!cleaned) continue;
    picked.unshift({ role: isUser ? 'user' : 'assistant', text: isUser ? cleaned.slice(-400) : cleaned.slice(-800) });
  }
  return picked;
}

export function computeCurrentStarMemPreview(latestUserOverride?: string): AssembledStarMemInjection {
  const archive = starMemActiveArchive.value;
  const cfg = getStarMemConfig();
  const c = ctx();
  if (!archive || archive.chatKey !== currentStarMemChatKey()) {
    return {
      staticPrompt: '',
      statePrompt: '',
      recallPrompt: '',
      dynamicPrompt: '',
      staticTokens: 0,
      stateTokens: 0,
      recallTokens: 0,
      dynamicTokens: 0,
      activeCharacterNames: [],
    };
  }
  const hostChat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  const view = horaePromptView(archive, hostChat, cfg.horaeLive, (globalThis as Any).Horae);
  const latestUserInput = latestUserOverride ?? latestUserInputFromChat();
  const sem =
    (cfg.vectorEnabled || cfg.llmRecallEnabled) &&
    activeSemanticResult &&
    activeSemanticResult.chatKey === archive.chatKey &&
    activeSemanticResult.filterFingerprint === semanticFilterFingerprint(cfg, archive) &&
    activeSemanticResult.latestUser === String(latestUserInput ?? '').trim()
      ? activeSemanticResult
      : null;

  const hiddenFloors = new Set<number>();
  for (let i = 0; i < hostChat.length; i++) {
    if (hostChat[i]?.is_system) hiddenFloors.add(i);
  }
  const recentTurns = cfg.algoRecallEnabled ? extractRecentAlgoTurnsFromChat(hostChat, latestUserInput) : undefined;
  const localAlgoDocs =
    !sem && (cfg.recordEngine === 'classic-summary' || cfg.moduleSend.recall) && cfg.algoRecallEnabled && hasAnyStarMemContent(view) && latestUserInput.trim()
      ? currentStarMemVectorDocs(view)
      : undefined;

  const floor = cfg.directQuote ? requestedQuoteFloor(latestUserInput) : undefined;
  let quote: {floor: number; text: string} | undefined;
  if (floor !== undefined && floor <= archive.lastRecordedFloor) {
    const scan = classicScan.value;
    const windowed = (window as Any).__TAURITAVERN__?.api?.chat?.current?.windowInfo;
    const offset = !windowed ? 0 : cfg.recordEngine === 'classic-summary' && scan?.key === archive.chatKey && scan.first === hostChat[0]
      ? scan.offset : undefined;
    const message = offset === undefined ? undefined : hostChat[floor - offset];
    if (message?.[STN_MEM_HIDDEN_KEY] && message.is_system && !isMessageOmittedForStarMem(message) &&
        !isNonDialogueSystemFloor(message, floor, false)) {
      const text = cleanChatMessageBody(message.mes, Boolean(message.is_user), cfg, getActiveStarMemFilter(cfg), true).trim();
      const canonical = (name: string) => resolveCanonicalCharacterName(archive, name);
      const scene = archive.timeline.filter(t => t.floor === floor).flatMap(t => t.present).map(canonical);
      const present = (archive.stage.present.length ? archive.stage.present : [currentCardDisplayName()])
        .map(canonical).filter(n => n && n !== canonical(String(c.name1 || '')));
      const witnessed = present.length > 0 && present.every(n => scene.includes(n));
      if(cfg.strictPov) {
        const events=archive.timeline.filter(t=>t.floor===floor);
        const line=events.length===1 && events[0]!.publicLine;
        if(witnessed && line && /^(?:“[^“”\n]+”|「[^「」\n]+」|"[^"\n]+")$/.test(line) &&
            text.includes(line) && !privatePassage(text)) quote={floor,text:line};
      } else if (witnessed && text && !privatePassage(text)) {
        const chars = Array.from(text);
        quote = { floor, text: chars.length > 240 ? chars.slice(0, 239).join('') + '…' : text };
      }
    }
  }
  return buildStarMemInjectionPrompts(view, {
    quote,
    config: cfg,
    layout: cfg.moduleLayout.enabled
      ? planMemoryLayout(cfg, getCurrentStarMemSeamPlacement(), inspectActivePresetStarMem()) : undefined,
    userName: String(c.name1 || '玩家'),
    mainCharName: currentCardDisplayName(),
    latestUserInput,
    recentTurns,
    latestChatFloor: currentMaxValidChatFloor(),
    hiddenFloors,
    ...(sem
      ? { semanticScores: sem.scores, semanticComplete: sem.complete, semanticDocs: view === archive ? sem.docs : sem.docs.filter(d => !d.docKey.startsWith('tl:tl_horae_')) }
      : localAlgoDocs
        ? { semanticDocs: localAlgoDocs }
        : {}),
  });
}

export interface ActiveStarMemPresetPlacement extends StarMemPresetInspection {
  isChatCompletion: boolean;
  presetName: string;
  cardCoversStatic: boolean;
  cardCoversState: boolean;
  cardCoversRecall: boolean;
  cardCoversDynamic: boolean;
}

export function inspectActivePresetStarMem(): ActiveStarMemPresetPlacement {
  try {
    const c = ctx();
    const isChatCompletion = (c?.mainApi ?? 'openai') === 'openai';
    const oai = c?.chatCompletionSettings as Record<string, unknown> | undefined;
    const presetSel = document.getElementById('settings_preset_openai') as HTMLSelectElement | null;
    const selectedOpt = presetSel?.selectedOptions?.[0];
    const presetName = String(
      selectedOpt?.textContent?.trim() ||
        (oai?.preset_settings_openai as string | undefined) ||
        '',
    ).trim();
    const base = isChatCompletion
      ? inspectPresetStarMemEntries(oai, { activeCharacterId: c?.characterId })
      : {
          entries: [],
          enabledEntries: [],
          coversStatic: false,
          coversState: false,
          coversRecall: false,
          coversDynamic: false,
          hasManagedEntries: false,
          managedLayout: 'none' as const,
        };

    let cardCoversStatic = false;
    let cardCoversState = false;
    let cardCoversRecall = false;
    const ch = currentCharacter();
    for (const rawField of [ch?.data?.system_prompt, ch?.data?.post_history_instructions]) {
      if (typeof rawField !== 'string' || !rawField) continue;
      if (/\{\{\s*starmem\s*\}\}/i.test(rawField)) {
        cardCoversStatic = true;
        cardCoversState = true;
        cardCoversRecall = true;
      }
      if (/\{\{\s*starmem_static\s*\}\}/i.test(rawField)) cardCoversStatic = true;
      if (/\{\{\s*starmem_state\s*\}\}/i.test(rawField)) cardCoversState = true;
      if (/\{\{\s*starmem_recall\s*\}\}/i.test(rawField)) cardCoversRecall = true;
      if (/\{\{\s*starmem_dynamic\s*\}\}/i.test(rawField)) {
        cardCoversState = true;
        cardCoversRecall = true;
      }
    }
    const cardCoversDynamic = cardCoversState && cardCoversRecall;
    const coversState = base.coversState || cardCoversState;
    const coversRecall = base.coversRecall || cardCoversRecall;

    return {
      ...base,
      coversStatic: base.coversStatic || cardCoversStatic,
      coversState,
      coversRecall,
      coversDynamic: coversState && coversRecall,
      isChatCompletion,
      presetName,
      cardCoversStatic,
      cardCoversState,
      cardCoversRecall,
      cardCoversDynamic,
    };
  } catch {
    return {
      entries: [],
      enabledEntries: [],
      coversStatic: false,
      coversState: false,
      coversRecall: false,
      coversDynamic: false,
      hasManagedEntries: false,
      managedLayout: 'none',
      isChatCompletion: true,
      presetName: '',
      cardCoversStatic: false,
      cardCoversState: false,
      cardCoversRecall: false,
      cardCoversDynamic: false,
    };
  }
}

function flushPresetPromptManagerChanges(saveToPresetFile: boolean): void {
  const c = ctx();
  const pm = loaded.openai?.promptManager ?? (c as Any)?.promptManager;
  try {
    pm?.render?.();
  } catch { /* ignore */ }
  try {
    if (typeof pm?.saveServiceSettings === 'function') {
      void pm.saveServiceSettings();
    } else {
      c?.saveSettingsDebounced?.();
    }
  } catch {
    c?.saveSettingsDebounced?.();
  }
  if (saveToPresetFile && typeof document !== 'undefined') {
    const saveBtn = document.getElementById('update_oai_preset');
    if (saveBtn && !saveBtn.matches(':disabled, [aria-disabled="true"]')) {
      try {
        saveBtn.click();
      } catch { /* ignore */ }
    }
  }
}

/**
 * 一键在当前激活的 Chat Completion 预设中创建或更新星忆可见注入点条目，并同步写回当前预设：
 * - 写入后玩家可在原生预设列表中直观看到星忆条目、实时 Token 数并自由拖拽位置；
 * - 自动注入引擎检测到启用中的预设注入点后会自动避让，绝不双倍重复注入。
 */
export function applyStarMemPresetInjectionPoints(layout: StarMemPresetLayoutKind): boolean {
  const c = ctx();
  if ((c?.mainApi ?? 'openai') !== 'openai' || !c?.chatCompletionSettings) {
    toast('warning', '当前主接口不是 Chat Completion 模式，预设条目注入点仅适用于对话补全预设', MEMORY_NAME);
    return false;
  }
  const cfg = getStarMemConfig();
  const seamNow = getCurrentStarMemSeamPlacement();
  const oai = c.chatCompletionSettings as Record<string, unknown>;
  upsertStarMemPresetEntries(oai, layout, {
    role: cfg.injectionRole,
    dynamicDepth: cfg.dynamicDepth,
    seamDepth: seamNow.effectiveExtensionDepth,
  });
  const pm = loaded.openai?.promptManager ?? (c as Any)?.promptManager;
  if (pm?.serviceSettings && typeof pm.serviceSettings === 'object' && pm.serviceSettings !== oai) {
    upsertStarMemPresetEntries(pm.serviceSettings as Record<string, unknown>, layout, {
      role: cfg.injectionRole,
      dynamicDepth: cfg.dynamicDepth,
      seamDepth: seamNow.effectiveExtensionDepth,
    });
  }
  flushPresetPromptManagerChanges(true);
  syncStarMemExtensionPrompts();
  bumpStarMem();
  toast(
    'success',
    layout === 'seam'
      ? '已写入长期记忆、剧情与人物近况、本轮相关往事。近况会放在已总结的聊天后面。'
      : layout === 'split'
        ? '已在当前预设写入「【星忆】长期记忆归档」与「【星忆】本局现场与召回」两个可见注入点（打开预设列表即可查看与拖拽）'
        : '已在当前预设聊天记录上方写入「【星忆】记忆档案」可见注入点（打开预设列表即可查看与拖拽）',
    MEMORY_NAME,
  );
  return true;
}

export function clearStarMemPresetInjectionPoints(): boolean {
  const c = ctx();
  if (!c?.chatCompletionSettings) return false;
  const oai = c.chatCompletionSettings as Record<string, unknown>;
  let removed = removeStarMemPresetEntries(oai);
  const pm = loaded.openai?.promptManager ?? (c as Any)?.promptManager;
  if (pm?.serviceSettings && typeof pm.serviceSettings === 'object' && pm.serviceSettings !== oai) {
    removed += removeStarMemPresetEntries(pm.serviceSettings as Record<string, unknown>);
  }
  if (removed === 0) {
    toast('info', '当前预设中没有星忆一键创建的注入点条目', MEMORY_NAME);
    return false;
  }
  if (getStarMemConfig().injectionMode === 'macro-only') {
    const after = inspectActivePresetStarMem();
    if (!after.coversStatic && !after.coversState && !after.coversRecall) {
      updateStarMemConfig((p) => ({ ...p, injectionMode: 'auto' }), { flush: true });
    }
  }
  flushPresetPromptManagerChanges(true);
  syncStarMemExtensionPrompts();
  bumpStarMem();
  toast('success', '已从当前预设移除星忆注入点条目，已自动切回免配深度注入', MEMORY_NAME);
  return true;
}

export function getCurrentStarMemInjectedSectionChips(
  preview: Pick<AssembledStarMemInjection, 'staticPrompt' | 'dynamicPrompt'>,
): StarMemInjectedSectionChip[] {
  return summarizeStarMemInjectedSections(preview.staticPrompt, preview.dynamicPrompt);
}

export function syncStarMemExtensionPrompts(latestUserOverride?: string): void {
  const c = ctx();
  if (typeof c?.setExtensionPrompt !== 'function') return;
  if (!isStarMemActiveNow() || !starMemActiveArchive.value) {
    clearStarMemExtensionPrompts();
    return;
  }
  const cfg = getStarMemConfig();
  const seam = getCurrentStarMemSeamPlacement();

  // 若当前预设启用了三点交界受管条目（starmem_preset_state），无论自动模式还是仅宏模式均同步其交界深度
  try {
    const oai = c?.chatCompletionSettings as Record<string, unknown> | undefined;
    let seamSynced = syncManagedPresetSeamDepth(oai, seam.effectiveExtensionDepth);
    const pm = loaded.openai?.promptManager ?? (c as Any)?.promptManager;
    if (pm?.serviceSettings && typeof pm.serviceSettings === 'object' && pm.serviceSettings !== oai) {
      seamSynced = syncManagedPresetSeamDepth(pm.serviceSettings as Record<string, unknown>, seam.effectiveExtensionDepth) || seamSynced;
    }
    if (seamSynced) {
      try {
        pm?.render?.();
      } catch { /* ignore */ }
    }
  } catch { /* ignore */ }

  if (cfg.injectionMode === 'macro-only') {
    clearStarMemExtensionPrompts();
    return;
  }
  const presetPlacement = inspectActivePresetStarMem();
  const role = cfg.injectionRole === 'user' ? ST_ROLE_USER : ST_ROLE_SYSTEM;
  const built = computeCurrentStarMemPreview(latestUserOverride);
  const safeRecallDepth =
    seam.totalVisibleCount > 0 ? Math.min(cfg.dynamicDepth, seam.totalVisibleCount) : Math.min(cfg.dynamicDepth, 32);

  syncModuleSlots(c, built.placedMemory ?? [], role);
  c.setExtensionPrompt(
    EXT_KEY_STATIC,
    built.placedMemory || presetPlacement.coversStatic ? '' : built.staticPrompt,
    ST_POS_IN_PROMPT,
    0,
    false,
    role,
  );
  if (built.placedMemory) {
    for (const key of [EXT_KEY_STATE, EXT_KEY_RECALL, EXT_KEY_DYNAMIC]) {
      c.setExtensionPrompt(key, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
    }
  } else if (cfg.dynamicSplitMode === 'merged-tail') {
    c.setExtensionPrompt(EXT_KEY_STATE, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
    c.setExtensionPrompt(EXT_KEY_RECALL, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
    c.setExtensionPrompt(
      EXT_KEY_DYNAMIC,
      presetPlacement.coversDynamic ? '' : built.dynamicPrompt,
      ST_POS_IN_CHAT,
      safeRecallDepth,
      false,
      role,
    );
  } else {
    c.setExtensionPrompt(EXT_KEY_DYNAMIC, '', ST_POS_IN_CHAT, 1, false, ST_ROLE_SYSTEM);
    // A preset/card macro remains authoritative; the extension must not send its own copy.
    const statePlacement = resolveStarMemStateExtensionPlacement(cfg, seam);
    // 先注册归档状态快照、再注册本轮实时召回：即使刚记录完首轮二者同在 @Depth 1，状态快照也必排在实时召回上方
    c.setExtensionPrompt(
      EXT_KEY_STATE,
      presetPlacement.coversState ? '' : built.statePrompt,
      statePlacement.position,
      statePlacement.depth,
      false,
      role,
    );
    c.setExtensionPrompt(
      EXT_KEY_RECALL,
      presetPlacement.coversRecall ? '' : built.recallPrompt,
      ST_POS_IN_CHAT,
      safeRecallDepth,
      false,
      role,
    );
  }
  c.setExtensionPrompt(
    EXT_KEY_CLOCK,
    shouldInjectHostStoryClock(cfg) ? resolveStoryClockPromptText(cfg) : '',
    ST_POS_IN_CHAT,
    0,
    false,
    ST_ROLE_SYSTEM,
  );
  c.setExtensionPrompt(
    EXT_KEY_CLASSIC,
    resolveClassicSummaryPromptForHost(cfg),
    ST_POS_IN_CHAT,
    0,
    false,
    role,
  );
}

// ------------------------------------------------ 4. 后台记录执行器（单行任务队列 + 分片并发） ---

/**
 * 星忆所有后台任务（记录批次、睡眠整理）都经过这条单行队列，一个接一个执行：
 * 任务开始时才规划要处理的楼层，写入时只把模型结果应用到「那一刻最新的档案」上，
 * 因此不会出现两个任务各拿一份旧副本、后存的覆盖先存的；记录期间你在面板上的手改也不会被冲掉。
 */
let starMemTaskQueue = createStarMemSerialQueue();

function enqueueStarMemTask<T>(task: () => Promise<T>): Promise<T> {
  return starMemTaskQueue.enqueue(task);
}

export function isStarMemQueueBusy(): boolean {
  return starMemTaskQueue.pending() > 0;
}

/** 当前档案的最新可写副本；若期间已切换聊天则返回 null。 */
function freshActiveArchive(chatKey: string): StarMemArchive | null {
  if (currentStarMemChatKey() !== chatKey) return null;
  const cur = starMemActiveArchive.value;
  if (!cur || cur.chatKey !== chatKey) return null;
  return normalizeStarMemArchive(cur);
}

let hostGenerating = false;

function isHostCurrentlyStreaming(): boolean {
  const sp = ctx()?.streamingProcessor;
  return hostGenerating || Boolean(sp && !sp.isFinished && !sp.isStopped);
}

/** 只能借用主模型时，等酒馆正文生成结束再发请求，避免和正文同时抢主连接。 */
async function waitForHostIdle(signal: AbortSignal, maxMs = 180_000): Promise<void> {
  const started = Date.now();
  while (isHostCurrentlyStreaming() && Date.now() - started < maxMs) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    await sleepWithAbort(500, signal);
  }
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
}

/** 当前设置下是否没有独立副 API、只能借用酒馆主模型来提取记忆。 */
export function starMemUsesMainModel(channelId = getStarMemConfig().channelId): boolean {
  return !resolveSubApiEndpoint(channelId);
}

function parseOptionalJsonObject<T extends Record<string, unknown>>(raw?: string): T | undefined {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return undefined;
  try {
    const parsed = JSON.parse(trimmed);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as T) : undefined;
  } catch {
    return undefined;
  }
}

/** 记录拒绝 `reasoning_effort` 参数的非推理接口，后续请求直接跳过附加该参数，避免重复 400 往返 */
const unsupportedLowEffortEndpoints = new Set<string>();

function isReasoningEffortParamRejected(err: unknown): boolean {
  const msg = String((err as Error)?.message || err || '');
  if (!msg) return false;
  if (/reasoning_effort|reasoningEffort|thinking/i.test(msg)) return true;
  return /HTTP\s*(?:400|422)\b/i.test(msg) && /unknown|unrecognized|unsupported|invalid|extra_forbidden|unexpected/i.test(msg);
}

export const lastMemoryRequest = signal<{chatKey:string; task:string; input:number; output:number} | null>(null);

async function dispatchScribeRequest(
  channelId: string,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  abort: AbortSignal,
  task: '总结' | '睡眠整理' | 'LLM 召回' | '扩展检索词' | '连接测试' = '总结',
  retryWithSafeParams = false,
): Promise<string> {
  const chatKey = currentStarMemChatKey();
  const cfg = getStarMemConfig();
  const request = task==='连接测试' ? messages : messages.map(m => m.role !== 'system' ? m : {
    ...m, content: memoryRequestPrompt(cfg,task,m.content),
  });
  const result = await requestMemoryModel(channelId, request, abort, task === '总结', retryWithSafeParams);
  if (!abort.aborted && task !== '连接测试' && currentStarMemChatKey() === chatKey) {
    lastMemoryRequest.value = { chatKey, task, input: estimateTokens(request.map(m => m.content).join('\n')), output: estimateTokens(result) };
  }
  return result;
}

async function requestMemoryModel(
  channelId: string,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  signal: AbortSignal,
  managedRetries: boolean,
  retryWithSafeParams: boolean,
  agent?:{turns:ReviewTurn[];tools:boolean},
): Promise<string> {
  const work=starMemWork.value;
  if(work && memoryTiming.value?.work!==work) memoryTiming.value={work,start:Date.now()};
  const endpoint = resolveSubApiEndpoint(channelId);
  if (endpoint) {
    const auth = await subApiAuth(endpoint, signal);
    const outboundMessages = endpoint.mergeSystemUser
      ? [
          {
            role: 'user',
            content: messages
              .map((m) => m.content.trim())
              .filter(Boolean)
              .join('\n\n'),
          },
        ]
      : messages;
    const customHeaders = parseOptionalJsonObject<Record<string, string>>(endpoint.customHeaders);
    const customBody = parseOptionalJsonObject<Record<string, unknown>>(endpoint.customBody);
    const explicitEffort = String(endpoint.reasoningEffort ?? '').trim();
    const hasCustomThinking = Boolean(customBody && ('reasoning_effort' in customBody || 'thinking' in customBody));
    const epKey = `${endpoint.rawUrl}|${endpoint.model}`;
    const autoLowEffort =
      !explicitEffort &&
      !hasCustomThinking &&
      getStarMemConfig().lowReasoningEffort &&
      !unsupportedLowEffortEndpoints.has(epKey);
    const audit = startRequestAudit({
      task: '星忆副 API',
      channel: channelId,
      model: endpoint.model,
      stream: agent ? false : endpoint.stream,
    });

    const baseReq = {
      rawUrl: endpoint.rawUrl,
      ...auth,
      model: endpoint.model,
      temperature: 0.3,
      // 深度推理模型的 max_tokens 同时计入内部思考链，留足 16384 上限防截断（普通模型写完几百字会自动停止）
      maxTokens: retryWithSafeParams ? 4096 : 16384,
      allowParamRetry: !managedRetries,
      stream: agent ? false : endpoint.stream,
      onStreamText:(text:string)=>{
        const clock=memoryTiming.value;
        if(work && clock?.work===work && clock.first===undefined && text) memoryTiming.value={...clock,first:Date.now()-clock.start};
      },
      customHeaders,
      customBody,
      messages: agent ? [...outboundMessages,...agent.turns] : outboundMessages,
      ...(agent?.tools ? {tools:reviewTools,rawToolCalls:true}:{}),
      signal,
    };

    try {
      const result = await requestChatViaStProxy({
        ...baseReq,
        reasoningEffort: retryWithSafeParams ? undefined : explicitEffort || (autoLowEffort ? 'low' : undefined),
        auditSession: audit,
      });
      audit.complete(result.length);
      return result;
    } catch (err) {
      if (signal.aborted || (err as Error)?.name === 'AbortError') {
        audit.abort();
        throw err;
      }
      if (autoLowEffort && isReasoningEffortParamRejected(err)) {
        unsupportedLowEffortEndpoints.add(epKey);
        if (!managedRetries) {
          try {
            const result = await requestChatViaStProxy({ ...baseReq, auditSession: audit });
            audit.complete(result.length);
            return result;
          } catch (retryErr) {
            if (signal.aborted || (retryErr as Error)?.name === 'AbortError') audit.abort();
            else audit.fail(retryErr instanceof Error ? retryErr.name || 'Error' : 'UnknownError');
            throw retryErr;
          }
        }
      }
      audit.fail(err instanceof Error ? err.name || 'Error' : 'UnknownError');
      throw err;
    }
  }

  // 没有独立副 API：等正文生成结束后，临时屏蔽星忆自身注入提示词再借用酒馆主连接静默提取，避免自我回声污染
  const c = ctx();
  if (typeof c.generateRaw === 'function') {
    await waitForHostIdle(signal);
    const audit = startRequestAudit({ task: '星忆主模型', route: 'tavern-generate-raw', stream: false });
    const sys = messages.find((m) => m.role === 'system')?.content ?? '';
    const usr = messages.find((m) => m.role === 'user')?.content ?? '';
    clearStarMemExtensionPrompts();
    try {
      audit.beginAttempt({ route: 'tavern-generate-raw', stream: false });
      // 部分宿主的 generateRaw 不接受 signal。停止后立刻释放队列，晚到的结果不得写入。
      const res = await new Promise<unknown>((resolve, reject) => {
        const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
        signal.addEventListener('abort', onAbort, { once: true });
        Promise.resolve().then(() => {
          if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
          return c.generateRaw({ systemPrompt: sys, prompt: usr, quietToLoud: false, trimNames: false });
        }).then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
      });
      const result = String(res ?? '');
      audit.markParsed(result.length);
      audit.complete(result.length);
      return result;
    } catch (err) {
      if (signal.aborted || (err as Error)?.name === 'AbortError') audit.abort();
      else audit.fail(err instanceof Error ? err.name || 'Error' : 'UnknownError');
      throw err;
    } finally {
      syncStarMemExtensionPrompts();
    }
  }
  throw new Error('未找到可用的星忆提取 API 渠道，请在「星忆 › 记忆与注入设置」中选择连接');
}

async function runConcurrentSlices<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const limit = Math.max(1, Math.min(concurrency, items.length));
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: limit }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]!);
    }
  });
  await Promise.all(runners);
  return results;
}

function detectAppearedCharactersForFloor(
  archive: StarMemArchive,
  aiText: string,
  userText: string,
  mainCharName: string,
  userName: string,
): string[] {
  const combined = `${userText}\n${aiText}`;
  const userClean = cleanCharacterName(userName);
  const candidates = new Set<string>();
  if (userClean) candidates.add(userClean);
  const mainClean = cleanCharacterName(mainCharName);
  if (mainClean) candidates.add(mainClean);
  for (const p of archive.stage.present) {
    const clean = resolveCanonicalCharacterName(archive, p);
    if (clean) candidates.add(clean);
  }
  const normCombined = combined.normalize('NFKC').toLowerCase();
  for (const rec of Object.values(archive.characters)) {
    if (characterMatchesNormalizedText(rec, normCombined)) {
      candidates.add(rec.name);
    }
  }
  return [...candidates];
}

export function abortStarMemAccounting(): void {
  if (activeAbortCtrl) {
    activeAbortCtrl.abort();
    activeAbortCtrl = null;
  }
}

function reviewHistoryStamp() {
  return computeStarMemVectorHash(JSON.stringify(ctx().chat.map((m: Any) =>
    [m.mes, m.name, m.is_user, m.is_system, isMessageOmittedForStarMem(m)])));
}

export async function vaultHistory(source:StarMemArchive) {
  const stamp=reviewHistoryStamp();
  const history=await readClassicHistory(ctx().chat,(window as Any).__TAURITAVERN__?.api?.chat?.current);
  if(starMemActiveArchive.value!==source || source.chatKey!==currentStarMemChatKey() || stamp!==reviewHistoryStamp())
    throw new Error('导出期间档案或聊天已变化，请重试。');
  return collectCleanChatFloors({forRecall:true},history);
}

export interface ReviewSession {
  id:string; chatKey:string; request:ReviewRequest; stamp:number; version:string; history:number;
  point?:ReviewCheckpoint; finished?:boolean; updated:number;
}
const sessionKey=(key:string)=>'starmem.reviews.'+buildStarMemFileName(key);
export async function reviewSessions(key:string) {
  return ((await idbGet<ReviewSession[]>(sessionKey(key)))??[]).filter(s=>s.chatKey===key);
}
export async function updateReviewSession(session:ReviewSession,remove=false) {
  const items=await reviewSessions(session.chatKey);
  const rest=items.filter(s=>s.id!==session.id);
  const stamp=(list:ReviewSession[])=>JSON.stringify(list.map(s=>[s.id,s.updated]));
  await idbSet(sessionKey(session.chatKey),remove?rest:[session,...rest],stored=>{
    if(stamp(stored??[])!==stamp(items)) throw new Error('另一窗口正在修改维护会话，请重新打开。');
  });
}

export function previewMemoryReview(request: ReviewRequest, previous?:ReviewSession) {
  const source = starMemActiveArchive.value;
  if (!source || source.chatKey !== currentStarMemChatKey()) throw new Error('请先打开当前聊天的星忆档案。');
  if (starMemBusy.value || isStarMemQueueBusy() || isHostCurrentlyStreaming()) throw new Error('请等当前生成或记忆任务结束。');
  if (!Number.isSafeInteger(request.batchSize) || request.batchSize < 0) throw new Error('每批楼数应为非负整数。');
  if (request.searches!==undefined && (!Number.isSafeInteger(request.searches) || request.searches<0)) throw new Error('追加查证次数应为非负整数。');
  const cfg = getStarMemConfig();
  const stamp = reviewHistoryStamp();
  if(previous && (previous.chatKey!==source.chatKey || previous.stamp!==stamp || previous.version!==revisionOf(source))) {
    throw new Error('续跑前聊天或档案已变化，请新建会话重新核对。');
  }
  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;
  const check = () => {
    ctrl.signal.throwIfAborted();
    if (source !== starMemActiveArchive.value || source.chatKey !== currentStarMemChatKey() || stamp !== reviewHistoryStamp()) {
      throw new Error('聊天或档案已变化，请重新核对。');
    }
  };
  return enqueueStarMemTask(async () => {
    starMemBusy.value = true;
    starMemStatusText.value = '正在核对聊天楼层…';
    starMemWork.value = {chatKey:source.chatKey,done:0,total:0};
    try {
      check();
      const messages = await readClassicHistory(ctx().chat, (window as Any).__TAURITAVERN__?.api?.chat?.current);
      check();
      const floors = collectCleanChatFloors({ forRecall: true }, messages);
      const history=computeStarMemVectorHash(JSON.stringify(floors));
      if(previous && previous.history!==history) throw new Error('历史楼层或过滤规则已变化，请重新核对。');
      const session:ReviewSession=previous ? {...previous} : {
        id:Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-'),chatKey:source.chatKey,
        stamp,version:revisionOf(source),request,history,updated:Date.now(),
      };
      const save=async(point?:ReviewCheckpoint)=>{
        check();
        session.point=point;
        session.updated=Math.max(Date.now(),session.updated+1);
        if(request.persist) await updateReviewSession({...session});
      };
      if(!previous) await save();
      const task = request.person || request.allPeople ? '重塑画像' : '记忆维护';
      let native=!!request.nativeTools && !!resolveSubApiEndpoint(cfg.channelId);
      const changes = await reviewMemory(source, request, floors, async (system, input, current, total, round, turns, allowTools) => {
        check();
        starMemWork.value = {chatKey:source.chatKey,done:current-1,total};
        starMemStatusText.value = task + ' · 第 ' + current + ' / ' + total + ' 批' + (round ? ' · 追加查证 '+round : '');
        const prompt=[
          {role:'system',content:system}, {role:'user',content:input},
        ] as const;
        const agent=native && (allowTools||turns.length) ? {turns,tools:allowTools}:undefined;
        let reply:string;
        try {
          reply=await requestMemoryModel(cfg.channelId,[...prompt],ctrl.signal,false,false,agent);
        } catch(error) {
          if(!agent || turns.length || !/\b(400|422|501)\b.*(tools?|function.call)/i.test(String(error))) throw error;
          native=false;
          starMemStatusText.value='当前连接不支持原生工具，改用 JSON 查证';
          check();
          reply=await requestMemoryModel(cfg.channelId,[...prompt],ctrl.signal,false,false);
        }
        check();
        lastMemoryRequest.value = {chatKey:source.chatKey,task,input:estimateTokens(system+input+JSON.stringify(turns)),output:estimateTokens(reply)};
        return reply;
      },{resume:previous?.point,save});
      session.finished=true;
      await save(session.point);
      check();
      return { source, changes, person:request.person, stamp,session };
    } finally {
      if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
      starMemBusy.value = false;
      starMemWork.value = null;
      starMemStatusText.value = '';
      bumpStarMem();
    }
  });
}

export type MemoryReview = Awaited<ReturnType<typeof previewMemoryReview>>;

export function commitMemoryReview(review: MemoryReview, selected: ReadonlySet<string>) {
  const {source,person,stamp} = review;
  return commitReviewedArchive(source, person ? '重塑画像前' : '记忆维护前', draft=>{
    const changes = review.changes.filter(c => selected.has(c.key));
    if (!changes.length) throw new Error('请先选择要应用的修改。');
    applyMemoryChanges(draft, person, changes);
  }, stamp);
}

export function commitMemoryVault(source: StarMemArchive, edits: VaultEdit[]) {
  return commitReviewedArchive(source,'导入笔记前',draft=>applyVaultEdits(draft,edits));
}

function commitReviewedArchive(source: StarMemArchive, label:string, apply:(draft:StarMemArchive)=>void, stamp?:number) {
  return enqueueStarMemTask(async () => {
    const check = () => {
      if (currentStarMemChatKey() !== source.chatKey || starMemActiveArchive.value !== source || (stamp!==undefined && reviewHistoryStamp() !== stamp)) {
        throw new Error('预览后聊天或档案已更新，请重新核对。');
      }
    };
    check();
    const draft = normalizeStarMemArchive(source);
    apply(draft);
    await preserveVersion(source,label);
    check();
    await saveActiveStarMemArchive(draft, {immediateServer:true});
  });
}

export interface StarMemBatchRunOptions {
  silentToast?: boolean;
  /** 本次重修总结的特别修正叮嘱 */
  repairHint?: string;
  /** 是否在首批次落盘前先清空全部未锁定的自动生成项（用于「全量从头重修」） */
  fullRebuild?: boolean;
  /** 是否强制读取被酒馆或其他插件隐藏的历史对话楼层 */
  includeHiddenFloors?: boolean;
  /** 重修前预先拍好的快照文案（提供则在首批次落盘前先保存一份整体重修前快照） */
  preRepairSnapshotLabel?: string;
  /** 定向补记缺失维度时仅请求并校验指定维度，避免重复提取已成功板块 */
  onlyDimensions?: readonly StarMemDimensionKey[];
  /** 手动续记时，失败批次进入待补列表，后续批次仍独立保存。 */
  continueOnFailure?: boolean;
  leadEnd?: number | null;
}

export interface StarMemRepairOptions {
  startFloor: number;
  endFloor: number;
  fullRebuild?: boolean;
  repairHint?: string;
  includeHiddenFloors?: boolean;
}

async function sleepWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * 按合并楼层批次执行后台记录或重修总结（只能在队列任务内部调用）。
 * 每个批次打包进单次请求（多人可并发，只重试失败分片与缺失板块）；
 * 拿到结果后应用到最新档案上，并先拍「记录前/重修前快照」。
 */
async function runStarMemBatchesNow(
  plannedBatches: readonly StarMemFloorBatch[],
  opts: StarMemBatchRunOptions,
): Promise<{ okBatches: StarMemFloorBatch[]; error?: string }> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey) return { okBatches: [] };
  if (!starMemActiveArchive.value || starMemActiveArchive.value.chatKey !== chatKey) {
    await loadCurrentChatStarMemArchive();
  }
  if (!freshActiveArchive(chatKey)) return { okBatches: [] };

  const cfg = getStarMemConfig();
  if (cfg.recordEngine === 'classic-summary') return { okBatches: [] };
  const allFloors = collectCleanChatFloors({
    includeHiddenFloors: opts.includeHiddenFloors ?? cfg.includeHiddenFloors,
  });
  const byFloor = new Map(allFloors.map((f) => [f.floor, f]));
  const c = ctx();
  const userName = String(c.name1 || '玩家');
  const mainCharName = currentCardDisplayName();

  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;
  starMemBusy.value = true;
  starMemLastError.value = '';
  bumpStarMem();

  const okBatches: StarMemFloorBatch[] = [];
  let error: string | undefined;
  let fullRebuildApplied = false;
  let preRepairSnapTaken = false;
  const incomplete: string[] = [];
  let lastFailure = '';
  const summaryAcc: StarMemLastExtractSummary = {
    at: new Date().toISOString(),
    startFloor: Number.POSITIVE_INFINITY,
    endFloor: 0,
    eventsAdded: 0,
    charactersUpdated: 0,
    relationsAdded: 0,
    knowingAdded: 0,
    threadsUpdated: 0,
    stageUpdated: false,
    dimensionStatuses: {},
    retriedDimensions: [],
  };
  const actionWord = opts.repairHint || opts.fullRebuild || opts.preRepairSnapshotLabel ? '重修' : '记录';
  const validBatches=[...plannedBatches];

  try {
    for (let idx = 0; idx < validBatches.length; idx++) {
      const batch = validBatches[idx]!;
      if (ctrl.signal.aborted) break;
      if (getStarMemConfig().recordEngine !== cfg.recordEngine) break;
      const liveForPrompt = freshActiveArchive(chatKey);
      if (!liveForPrompt) break;

      const firstBatchStart = validBatches[0]!.startFloor;
      const promptArchive = normalizeStarMemArchive(liveForPrompt);
      if (opts.fullRebuild && !fullRebuildApplied) {
        resetUnlockedStarMemForFullRebuild(promptArchive, firstBatchStart);
      }

      const batchFloors = allFloors.filter(
        (f) => f.floor >= batch.startFloor && f.floor <= batch.endFloor && !f.isSystem && !f.omitted && f.text.trim(),
      );
      const hasAiReply = batchFloors.some((f) => !f.isUser);
      if (batchFloors.length === 0 || !hasAiReply) continue;

      const actualStart = batchFloors[0]!.floor;
      const actualEnd = batchFloors[batchFloors.length - 1]!.floor;
      const storyTimeByFloor = new Map<number, string>();
      for (const fl of batchFloors) {
        if (fl.storyTime) {
          const evTime = formatFloorStoryEventTime(fl.storyTime);
          if (evTime) storyTimeByFloor.set(fl.floor, evTime);
        }
      }

      // 找批次起点之前的最近一条 AI 回复尾部作为前情衔接
      let prevAiSnippet = '';
      for (let k = actualStart - 1; k >= Math.max(0, actualStart - 4); k--) {
        const prev = byFloor.get(k);
        if (prev && !prev.isSystem && !prev.omitted && !prev.isUser && prev.text.trim()) {
          prevAiSnippet = prev.text.slice(-900);
          break;
        }
      }

      const combinedAiText = batchFloors.filter((f) => !f.isUser).map((f) => f.text).join('\n');
      const combinedUserText = batchFloors.filter((f) => f.isUser).map((f) => f.text).join('\n');
      const appeared = detectAppearedCharactersForFloor(promptArchive, combinedAiText, combinedUserText, mainCharName, userName);

      const matchingGap =
        !opts.fullRebuild && !opts.repairHint && !opts.preRepairSnapshotLabel
          ? (liveForPrompt.pendingGaps ?? []).find(
              (g) => g.startFloor === actualStart && g.endFloor === actualEnd && g.failedDimensions.length > 0,
            )
          : undefined;
      const fullGap = matchingGap && ['stage','timeline','characters'].every(d =>
        matchingGap.failedDimensions.includes(d as StarMemDimensionKey));
      const scopedDims: StarMemDimensionKey[] | null =
        opts.onlyDimensions && opts.onlyDimensions.length > 0
          ? [...opts.onlyDimensions]
          : matchingGap && !fullGap
            ? [...matchingGap.failedDimensions]
            : null;

      const requiredDims: StarMemDimensionKey[] = scopedDims
        ? scopedDims
        : appeared.length > 0
          ? ['stage', 'timeline', 'characters']
          : ['stage', 'timeline'];

      const scopedSlice = scopedDims ? planTargetedStarMemRetrySlice(scopedDims, appeared) : null;
      const slices: StarMemScribeSlice[] = scopedSlice ? [scopedSlice] : planStarMemScribeSlices(appeared);

      const rangeText = actualStart < actualEnd ? `#${actualStart}~#${actualEnd}` : `#${actualEnd}`;
      const progressTag = validBatches.length > 1 ? `（第 ${idx + 1}/${validBatches.length} 批）` : '';
      starMemWork.value = {chatKey,done:idx,total:validBatches.length};
      starMemStatusText.value = scopedDims
        ? `正在补记 ${rangeText} 楼缺失板块（${formatStarMemDimensionNames(scopedDims)}）${progressTag}…`
        : `正在${actionWord} ${rangeText} 楼${progressTag}${slices.length > 1 ? ` · ${slices.length} 片并发` : ''}…`;
      bumpStarMem();

      // 同一分片的网络错误、空响应和定向补提共用重试额度。只保留已经校验成功的结果。
      const retriedDimsThisBatch = new Set<StarMemDimensionKey>();
      const replies=batchFloors.filter(row=>!row.isUser);
      const splitAt=replies[Math.floor(replies.length/2)-1]?.floor;
      let tooLarge=false;
      const sliceOutputs = await runConcurrentSlices(slices, cfg.maxConcurrency, async (initial) => {
        const expected = initial.expectedDimensions ?? requiredDims;
        let slice = initial;
        let output = '';
        let failure = '';
        let retryWithSafeParams = false;
        for (let attempt = 0; attempt <= cfg.maxRecordRetries; attempt++) {
          if (ctrl.signal.aborted) throw new DOMException('Aborted', 'AbortError');
          if (attempt > 0) {
            for (const d of slice.expectedDimensions ?? expected) retriedDimsThisBatch.add(d);
            const seconds = Math.min(30, 2 ** attempt);
            starMemStatusText.value = `${rangeText} 楼${progressTag} · ${failure}，${seconds} 秒后重试 ${attempt}/${cfg.maxRecordRetries}`;
            await sleepWithAbort(seconds * 1000, ctrl.signal);
            if (ctrl.signal.aborted || currentStarMemChatKey() !== chatKey) throw new DOMException('Aborted', 'AbortError');
            starMemStatusText.value = `${rangeText} 楼${progressTag} · 正在重试 ${attempt}/${cfg.maxRecordRetries}`;
          }
          const messages = buildStarMemScribeMessages({
            floor: actualEnd, startFloor: actualStart, userName, charName: mainCharName,
            batchFloors, prevContextSnippet: prevAiSnippet, archive: promptArchive, slice,
            detailLevel: cfg.detailLevel, customScribePrompt: cfg.customScribePrompt, repairHint: opts.repairHint,
          });
          let raw: string;
          try {
            raw = await dispatchScribeRequest(cfg.channelId, messages, ctrl.signal, '总结', retryWithSafeParams);
          } catch (err) {
            if (ctrl.signal.aborted) throw err;
            if(splitAt!==undefined && /\b413\b|context[_ ]length|context window|too many (?:input )?tokens|maximum context|上下文.{0,8}(?:超|长)/i.test(String(err))) {
              tooLarge=true;
              return {output:'',failure:'上下文超限'};
            }
            const status = String((err as Error)?.message ?? err).match(/\b[45]\d\d\b/)?.[0];
            if ((status === '400' || status === '422') && /max_tokens|max_completion_tokens|range|invalid_request|InvalidParameter|reasoning_effort|thinking/i.test(String(err))) {
              retryWithSafeParams = true;
            }
            failure = status ? `接口错误 ${status}` : '请求失败';
            continue;
          }
          if (ctrl.signal.aborted) throw new DOMException('Aborted', 'AbortError');
          const kept = keepOnlyStarMemBlocks(raw, slice.allow, slice.deny);
          if (!kept.trim()) {
            failure = '未识别到有效内容';
            continue;
          }
          const candidate = [output, kept].filter(Boolean).join('\n\n');
          const probe = applyStarMemScribeOutput(normalizeStarMemArchive(promptArchive), candidate, {
            floor: actualEnd, startFloor: actualStart, userName, sanitizeCliches: cfg.sanitizeCliches,
            enableStaticEpoch: false, expectedDimensions: expected, storyTimeByFloor,
          });
          const missing = probe.failedRequiredDimensions;
          if (!missing.length) return { output: candidate, failure: '' };
          failure = `缺${formatStarMemDimensionNames(missing)}`;
          const retry = planTargetedStarMemRetrySlice(missing, initial.targetCharacters ?? appeared);
          if (retry) {
            // 不把解析失败的块带入下次，保留本次已提取的可选知情和伏笔。
            output = keepOnlyStarMemBlocks(candidate, initial.allow, [...initial.deny, ...retry.allow]);
            slice = { ...retry, deny: [...retry.deny, ...initial.deny] };
          }
        }
        return { output, failure };
      });
      if (ctrl.signal.aborted) break;
      if(tooLarge && splitAt!==undefined) {
        validBatches.splice(idx,1,{startFloor:batch.startFloor,endFloor:splitAt},{startFloor:splitAt+1,endFloor:batch.endFloor});
        idx--;
        continue;
      }
      const mergedOutput = sliceOutputs.map(s => s.output).filter(Boolean).join('\n\n');
      const failedSlice = sliceOutputs.find(s => s.failure);
      const incompleteCharacters = slices.length > 2 && sliceOutputs.some((s,i) =>
        s.failure && slices[i]?.expectedDimensions?.includes('characters'));

      // 应用到此刻最新的档案（包含期间面板上的手改），同步完成，没有覆盖窗口
      const live = freshActiveArchive(chatKey);
      if (!live) break;
      if (live.updatedAt !== liveForPrompt.updatedAt) throw new Error('提取期间档案已修改，保留手改内容，请重新记录本批。');
      // 等待期间这批楼层被删掉了：放弃本批结果，交给删楼回滚处理
      if (actualEnd > currentMaxValidChatFloor()) break;
      const isRerun = !opts.continueOnFailure && !scopedDims && live.lastRecordedFloor > 0 && actualStart <= live.lastRecordedFloor;
      const saveProgress = async (draft: StarMemArchive) => {
        if (opts.leadEnd != null && batch.startFloor <= opts.leadEnd) {
          const next = Math.max(batch.endFloor + 1, draft.remainingLead?.startFloor ?? 0);
          draft.remainingLead = next <= opts.leadEnd ? { startFloor: next, endFloor: opts.leadEnd } : null;
        } else if (batch.startFloor === 0 && !draft.remainingLead) {
          draft.remainingLead = null;
        }
        await saveActiveStarMemArchive(draft, { immediateServer: Boolean(opts.preRepairSnapshotLabel || opts.continueOnFailure) });
      };
      const rememberFailure = async () => {
        const reason = failedSlice?.failure || '未识别到有效内容';
        if (!opts.continueOnFailure) throw new Error(`${rangeText} 楼${reason}，已用完本次重试次数`);
        // 对原档登记缺口，绝不提交验证或清理过的试算副本。
        applyStarMemScribeOutput(live, '', {
          floor: actualEnd, startFloor: actualStart, userName, expectedDimensions: requiredDims,
          enableStaticEpoch: false,
        });
        const gap = live.pendingGaps?.find(g => g.startFloor === actualStart && g.endFloor === actualEnd);
        if (gap) gap.reason = reason;
        incomplete.push(rangeText);
        lastFailure = reason;
        await saveProgress(live);
      };
      if (!mergedOutput.trim()) {
        await rememberFailure();
        continue;
      }

      // 按维度事务校验：先探明本次真正通过校验的维度，重修/重算时仅替换已验证维度，未通过维度完整保留旧数据防静默丢失
      const verifyProbe = normalizeStarMemArchive(live);
      const verifyRes = applyStarMemScribeOutput(verifyProbe, mergedOutput, {
        floor: actualEnd,
        startFloor: actualStart,
        userName,
        sanitizeCliches: cfg.sanitizeCliches,
        enableStaticEpoch: false,
        expectedDimensions: requiredDims,
        incompleteCharacters,
        storyTimeByFloor,
      });
      const isSatisfiedStatus = (st: StarMemDimensionExtractStatus) =>
        st === 'extracted' || st === 'unchanged' || st === 'locked_skip';
      const verifiedDims = new Set<StarMemDimensionKey>();
      for (const dim of ['stage', 'timeline', 'characters'] as const) {
        if (isSatisfiedStatus(verifyRes.dimensionStatuses[dim])) verifiedDims.add(dim);
      }
      const logSliceIncluded = slices.some((s) => s.allow.includes('知情') || s.allow.includes('伏笔'));
      if (isSatisfiedStatus(verifyRes.dimensionStatuses.knowing) || (logSliceIncluded && verifiedDims.has('timeline') && verifyRes.dimensionStatuses.knowing !== 'parse_error')) {
        verifiedDims.add('knowing');
      }
      if (isSatisfiedStatus(verifyRes.dimensionStatuses.threads) || (logSliceIncluded && verifiedDims.has('timeline') && verifyRes.dimensionStatuses.threads !== 'parse_error')) {
        verifiedDims.add('threads');
      }

      const trial = normalizeStarMemArchive(live);
      if (opts.fullRebuild && !fullRebuildApplied) {
        resetUnlockedStarMemForFullRebuild(trial, firstBatchStart, verifiedDims);
      } else if (isRerun) {
        clearStarMemWindowForRerun(trial, actualStart, actualEnd, verifiedDims);
      }
      const applied = applyStarMemScribeOutput(trial, mergedOutput, {
        floor: actualEnd,
        startFloor: actualStart,
        userName,
        sanitizeCliches: cfg.sanitizeCliches,
        enableStaticEpoch: cfg.enableStaticEpoch,
        epochSize: cfg.epochSize,
        expectedDimensions: requiredDims,
        incompleteCharacters,
        storyTimeByFloor,
      });
      applyFloorStoryTimesToArchive(trial, allFloors);
      for(const t of trial.timeline) {
        if(t.floor<actualStart || t.floor>actualEnd || t.locked) continue;
        if(t.publicLine && !byFloor.get(t.floor)?.text.includes(t.publicLine)) delete t.publicLine;
        if(!isRerun) continue;
        const matches=live.timeline.filter(old=>old.floor===t.floor && eventFingerprint(old.floor,old.summary)===eventFingerprint(t.floor,t.summary));
        if(matches.length===1 && !trial.timeline.some(other=>other.id===matches[0]!.id)) t.id=matches[0]!.id;
      }
      const anySatisfied =
        applied.updatedSections.length > 0 ||
        Object.values(applied.dimensionStatuses).some((st) => st === 'unchanged' || st === 'locked_skip');
      if (!anySatisfied) {
        await rememberFailure();
        continue;
      }

      summaryAcc.at = new Date().toISOString();
      summaryAcc.startFloor = Math.min(summaryAcc.startFloor, actualStart);
      summaryAcc.endFloor = Math.max(summaryAcc.endFloor, actualEnd);
      summaryAcc.eventsAdded += applied.counts.eventsAdded;
      summaryAcc.charactersUpdated += applied.counts.charactersUpdated;
      summaryAcc.relationsAdded += applied.counts.relationsAdded;
      summaryAcc.knowingAdded += applied.counts.knowingAdded;
      summaryAcc.threadsUpdated += applied.counts.threadsUpdated;
      summaryAcc.stageUpdated = summaryAcc.stageUpdated || applied.counts.stageUpdated;
      summaryAcc.dimensionStatuses = { ...summaryAcc.dimensionStatuses, ...applied.dimensionStatuses };
      if (retriedDimsThisBatch.size > 0) {
        summaryAcc.retriedDimensions = [
          ...new Set([...(summaryAcc.retriedDimensions ?? []), ...retriedDimsThisBatch]),
        ];
      }
      trial.lastExtractSummary = {
        ...summaryAcc,
        startFloor: Number.isFinite(summaryAcc.startFloor) ? summaryAcc.startFloor : actualStart,
      };

      if (opts.preRepairSnapshotLabel) {
        // 整次「重修总结」只在第一批落盘前保存一份独立的 repair 类型完整快照，后续子批次不再打 record 快照，严防同楼层快照被后续子批次覆盖
        if (!preRepairSnapTaken) {
          takeStarMemSnapshot(live, Math.max(live.lastRecordedFloor, actualEnd), opts.preRepairSnapshotLabel, 'repair');
          preRepairSnapTaken = true;
        }
      } else {
        const hasPreBatchSnap = live.snapshots.some((s) => s.floor === actualEnd && (s.kind ?? 'record') === 'record');
        // 重算时保留最初那份「记录前快照」，不被已经记过的状态覆盖
        if (!isRerun || !hasPreBatchSnap) {
          takeStarMemSnapshot(
            live,
            actualEnd,
            actualStart < actualEnd ? `第 #${actualStart}~#${actualEnd} 楼记录前快照` : `第 #${actualEnd} 楼记录前快照`,
            'record',
          );
        }
      }
      trial.snapshots = live.snapshots;
      if (opts.fullRebuild && !fullRebuildApplied) {
        fullRebuildApplied = true;
      }

      const staleFl = starMemStaleFromFloor.value;
      if (staleFl !== null && actualStart <= staleFl && actualEnd >= staleFl && applied.failedRequiredDimensions.length === 0) {
        starMemStaleFromFloor.value = null;
      }

      await saveProgress(trial);
      if (applied.failedRequiredDimensions.length > 0) {
        incomplete.push(rangeText);
        lastFailure = '缺' + formatStarMemDimensionNames(applied.failedRequiredDimensions);
        if (!opts.continueOnFailure) break;
      } else {
        okBatches.push({ startFloor: actualStart, endFloor: actualEnd });
      }
    }

    if (ctrl.signal.aborted || currentStarMemChatKey() !== chatKey) {
      return { okBatches, error: `已停止${actionWord}` };
    }
    if (incomplete.length > 0) {
      error = `已完成 ${okBatches.length} 批，${incomplete.length} 批待补（${incomplete.slice(0, 3).join('、')}${incomplete.length > 3 ? ' 等' : ''}）。已保留成功部分。最近一次：${lastFailure}`;
      starMemLastError.value = error;
      if (!opts.silentToast) toast('warning', error, MEMORY_NAME);
    } else if (!opts.silentToast && okBatches.length > 0) {
      const first = okBatches[0]!;
      const last = okBatches[okBatches.length - 1]!;
      const label = first.startFloor < last.endFloor ? `#${first.startFloor}~#${last.endFloor}` : `#${last.endFloor}`;
      const deltaParts: string[] = [];
      if (summaryAcc.eventsAdded > 0) deltaParts.push(`新增 ${summaryAcc.eventsAdded} 个事件`);
      if (summaryAcc.charactersUpdated > 0) deltaParts.push(`更新 ${summaryAcc.charactersUpdated} 个人物`);
      if (summaryAcc.relationsAdded > 0) deltaParts.push(`记录 ${summaryAcc.relationsAdded} 次关系变化`);
      if (summaryAcc.knowingAdded > 0) deltaParts.push(`新增 ${summaryAcc.knowingAdded} 条知情`);
      if (summaryAcc.threadsUpdated > 0) deltaParts.push(`更新 ${summaryAcc.threadsUpdated} 条伏笔`);
      const detailTail = deltaParts.length > 0 ? `：${deltaParts.join('、')}` : '（本批确认无新增事件）';
      const range = okBatches.some((b,i) => i > 0 && b.startFloor > okBatches[i-1]!.endFloor + 1)
        ? `${okBatches.length} 批` : `${label} 楼`;
      toast('success', `已完成 ${range}记忆${actionWord}${detailTail}`, MEMORY_NAME);
    }
  } catch (err) {
    if (currentStarMemChatKey() !== chatKey || getStarMemConfig().recordEngine !== cfg.recordEngine || ctrl.signal.aborted) {
      return { okBatches, error: `已停止${actionWord}` };
    }
    const msg = (err as Error)?.name === 'AbortError' ? `已停止${actionWord}` : String((err as Error)?.message || err);
    starMemLastError.value = msg;
    error = msg;
    if (!opts.silentToast && (err as Error)?.name !== 'AbortError') {
      toast('warning', `记忆${actionWord}中断：${msg}`, MEMORY_NAME);
    }
  } finally {
    if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
    starMemBusy.value = false;
    starMemWork.value = null;
    starMemStatusText.value = '';
    bumpStarMem();
    scheduleIdleStarMemDream();
  }
  return { okBatches, error };
}

function normalizeBatches(batches: readonly StarMemFloorBatch[]): StarMemFloorBatch[] {
  return batches
    .map((b) => ({
      startFloor: Math.max(0, Math.min(b.startFloor, b.endFloor)),
      endFloor: Math.max(0, Math.max(b.startFloor, b.endFloor)),
    }))
    .filter((b) => Number.isFinite(b.startFloor) && Number.isFinite(b.endFloor));
}

/** 按合并楼层批次排队执行后台记录。 */
export function accountStarMemBatches(
  targetBatches: readonly StarMemFloorBatch[],
  opts: { silentToast?: boolean } = {},
): Promise<{ okBatches: StarMemFloorBatch[]; error?: string }> {
  const valid = normalizeBatches(targetBatches);
  if (valid.length === 0) return Promise.resolve({ okBatches: [] });
  return enqueueStarMemTask(() => runStarMemBatchesNow(valid, opts));
}

/**
 * 指定楼层列表或区间补算：自动按配置的 `floorInterval`（最少 6 楼一批）合并打包请求，不逐楼刷接口。
 */
export async function accountStarMemFloors(
  targetFloors: readonly number[],
  opts: { silentToast?: boolean } = {},
): Promise<{ okFloors: number[]; error?: string }> {
  const sorted = [...new Set(targetFloors.filter((n) => Number.isFinite(n) && n >= 0))].sort((a, b) => a - b);
  if (sorted.length === 0) return { okFloors: [] };
  const cfg = getStarMemConfig();
  const span = Math.max(6, cfg.floorInterval);

  // 先把连续或相邻不超过 2 楼的楼层聚合成区间，再按 span 切批
  const batches: StarMemFloorBatch[] = [];
  let segStart = sorted[0]!;
  let segEnd = sorted[0]!;
  for (let i = 1; i < sorted.length; i++) {
    const fl = sorted[i]!;
    if (fl - segEnd <= 2) {
      segEnd = fl;
    } else {
      batches.push(...chunkExplicitStarMemBatches(segStart, segEnd, span));
      segStart = fl;
      segEnd = fl;
    }
  }
  batches.push(...chunkExplicitStarMemBatches(segStart, segEnd, span));

  const res = await accountStarMemBatches(batches, opts);
  return {
    okFloors: res.okBatches.map((b) => b.endFloor),
    error: res.error,
  };
}

/** 一键补记当前档案中曾部分失败的缺失维度区间（仅请求缺失板块，不重跑已成功板块）。 */
export function retryPendingStarMemGaps(): Promise<{ okBatches: StarMemFloorBatch[]; error?: string }> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey || isStarMemQueueBusy()) return Promise.resolve({ okBatches: [] });
  return enqueueStarMemTask(async () => {
    if (chatKey !== currentStarMemChatKey()) return { okBatches: [] };
    if (!freshActiveArchive(chatKey)) await loadCurrentChatStarMemArchive();
    const archive = freshActiveArchive(chatKey);
    if (!archive || !archive.pendingGaps || archive.pendingGaps.length === 0) {
      return { okBatches: [] };
    }
    const gapBatches = archive.pendingGaps
      .map((g) => ({ startFloor: g.startFloor, endFloor: g.endFloor }));
    return runStarMemBatchesNow(normalizeBatches(gapBatches), { silentToast: false, continueOnFailure: true });
  });
}

/**
 * 自动检查并按自定义楼层间隔（`floorInterval`）执行待记录批次。
 * 队列里已有任务时直接跳过，不往上堆；真正要记哪些楼层在任务开始时才计算。
 */
export async function runPendingStarMemAccounting(opts: {
  isBeforeNewUserGeneration?: boolean;
} = {}): Promise<void> {
  if (!isStarMemActiveNow() || getStarMemConfig().recordEngine === 'classic-summary' || isStarMemQueueBusy()) return;
  await enqueueStarMemTask(async () => {
    const chatKey = currentStarMemChatKey();
    const archive = chatKey ? freshActiveArchive(chatKey) : null;
    if (!archive) return;
    if (repairGhostStarMemWatermark(archive)) {
      await saveActiveStarMemArchive(archive, { immediateServer: true });
    }
    const cfg = getStarMemConfig();
    const floors = collectCleanChatFloors();
    const gapBatches = (archive.pendingGaps ?? [])
      .slice(0, 1)
      .map((g) => ({ startFloor: g.startFloor, endFloor: g.endFloor }));
    const pendingBatches = (archive.pendingGaps?.length ?? 0) > 1 ? [] : planPendingStarMemBatches(
      floors,
      Math.max(starMemProcessedThrough(archive), ...gapBatches.map(b => b.endFloor)),
      cfg.triggerMode,
      cfg.floorInterval,
      {
        isBeforeNewUserGeneration: opts.isBeforeNewUserGeneration,
        maxAutoBatches: gapBatches.length > 0 ? 1 : 2,
      },
    );
    const mergedBatches: StarMemFloorBatch[] = [...gapBatches];
    for (const pb of pendingBatches) {
      if (!mergedBatches.some((x) => x.startFloor === pb.startFloor && x.endFloor === pb.endFloor)) {
        mergedBatches.push(pb);
      }
    }
    if (mergedBatches.length === 0) return;
    await runStarMemBatchesNow(normalizeBatches(mergedBatches), { silentToast: true });
  });
}

/** 点击一次，依次处理前段缺漏、待补板块和未记录的新楼。重新提取已入库内容请使用「重修」。 */
export function triggerManualStarMemAccountLatest(): Promise<void> {
  if (getStarMemConfig().recordEngine === 'classic-summary') {
    return syncCurrentChatClassicSummariesNow({ toastWhenManual: true }).then(() => undefined);
  }
  const chatKey = currentStarMemChatKey();
  if (!chatKey || isStarMemQueueBusy()) return Promise.resolve();
  return enqueueStarMemTask(async () => {
    if (currentStarMemChatKey() !== chatKey) return;
    if (!freshActiveArchive(chatKey)) await loadCurrentChatStarMemArchive();
    const archive = freshActiveArchive(chatKey);
    if (!archive || getStarMemConfig().recordEngine === 'classic-summary') return;
    if (repairGhostStarMemWatermark(archive)) {
      await saveActiveStarMemArchive(archive, { immediateServer: true });
    }
    if (currentStarMemChatKey() !== chatKey) return;
    const floors = collectCleanChatFloors();
    const { batches, leadEnd } = planManualStarMemBatches(floors, archive, getStarMemConfig().floorInterval);
    if (!batches.length) {
      toast('info', '当前没有待记录的回复楼层', MEMORY_NAME);
      return;
    }
    await runStarMemBatchesNow(batches, { continueOnFailure: true, leadEnd });
  });
}

/**
 * 手动发起「重修总结」：支持指定任意起止楼层区间（或全量从 #0 楼起干净重建）、携带本次修正叮嘱，以及读取被其他总结插件隐藏过的早期对话楼层。
 * 重修开始前自动保存完整快照，随时可一键无损回退。
 */
export function repairStarMemSummary(
  opts: StarMemRepairOptions,
): Promise<{ okBatches: StarMemFloorBatch[]; error?: string }> {
  const requestedChat = currentStarMemChatKey();
  const requestedMode = getStarMemConfig().recordEngine;
  return enqueueStarMemTask(async () => {
    if (!requestedChat || requestedChat !== currentStarMemChatKey() || requestedMode !== getStarMemConfig().recordEngine) {
      return { okBatches: [] };
    }
    if (requestedMode === 'classic-summary') {
      await syncCurrentChatClassicSummariesNow({ toastWhenManual: true });
      return { okBatches: [] };
    }
    const maxFl = currentMaxValidChatFloor();
    const lo = Math.max(0, Math.min(opts.startFloor, opts.endFloor, maxFl));
    const hi = Math.max(lo, Math.min(Math.max(opts.startFloor, opts.endFloor), maxFl));
    const includeHidden = opts.includeHiddenFloors ?? true;
    const floors = collectCleanChatFloors({ includeHiddenFloors: includeHidden });
    const hasValidAi = floors.some((f) => f.floor >= lo && f.floor <= hi && !f.isUser && !f.isSystem && !f.omitted && f.text.trim());
    if (!hasValidAi) {
      toast('warning', `第 #${lo}~#${hi} 楼区间内没有可提取的 AI 回复正文（请检查楼层范围或是否已从星忆排除）`, MEMORY_NAME);
      return { okBatches: [] };
    }

    const cfg = getStarMemConfig();
    const span = Math.max(6, cfg.floorInterval);
    const batches = chunkExplicitStarMemBatches(lo, hi, span);
    // 硬护栏：只有真正从头（#0 或 #1 楼起）重修时才允许执行全量清空重建；起始楼层 > #1 时强制只覆盖所选区间，100% 保护前序节点
    const effectiveFullRebuild = Boolean(opts.fullRebuild) && lo <= 1;
    const snapLabel = effectiveFullRebuild
      ? `全量重修 (#${lo}~#${hi}) 前完整快照`
      : `第 #${lo}~#${hi} 楼重修前快照`;

    return runStarMemBatchesNow(batches, {
      silentToast: false,
      repairHint: opts.repairHint?.trim() || undefined,
      fullRebuild: effectiveFullRebuild,
      includeHiddenFloors: includeHidden,
      preRepairSnapshotLabel: snapLabel,
    });
  });
}

export async function copyCurrentStarMemMarkdown(): Promise<boolean> {
  const archive = starMemActiveArchive.value;
  if (!archive || !hasAnyStarMemContent(archive)) {
    toast('info', '当前存档还没有可复制的记忆内容', MEMORY_NAME);
    return false;
  }
  const md = formatStarMemReadableMarkdown(archive, String(ctx()?.name1 || '玩家'));
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(md);
    } else {
      const ta = document.createElement('textarea');
      ta.value = md;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast('success', '已复制全文前情纪要（Markdown），可直接粘贴做笔记或用作续作开局前情', MEMORY_NAME);
    return true;
  } catch (e) {
    toast('error', `复制失败：${(e as Error)?.message || e}`, MEMORY_NAME);
    return false;
  }
}

export async function rollbackCurrentStarMemFloor(targetFloorOrId: number | string, customLabel?: string): Promise<boolean> {
  const chatKey = currentStarMemChatKey();
  abortStarMemAccounting();
  return enqueueStarMemTask(async () => {
    const copy = freshActiveArchive(chatKey);
    if (!copy) return false;
    if (!rollbackStarMemToSnapshot(copy, targetFloorOrId)) return false;
    const previous = starMemActiveArchive.value!;
    await preserveVersion(previous, '回退快照前');
    if (currentStarMemChatKey() !== chatKey || starMemActiveArchive.value !== previous) return false;
    starMemStaleFromFloor.value = null;
    await saveActiveStarMemArchive(copy, { immediateServer: true });
    toast('success', customLabel ? `已回退至「${customLabel}」` : `星忆档案已回退至第 #${targetFloorOrId} 楼记录前状态`, MEMORY_NAME);
    return true;
  });
}

// ------------------------------------------------ 4b. 睡眠记忆整合（闲置自净化与章节合卷） ---

export function cancelIdleStarMemDream(): void {
  if (idleDreamTimer) {
    clearTimeout(idleDreamTimer);
    idleDreamTimer = null;
  }
}

export function scheduleIdleStarMemDream(): void {
  cancelIdleStarMemDream();
  if (!isStarMemActiveNow()) return;
  const cfg = getStarMemConfig();
  if (!cfg.autoDream) return;
  const archive = starMemActiveArchive.value;
  if (!archive || !shouldAutoTriggerStarMemDream(archive, cfg)) return;

  const waitMs = Math.max(1, cfg.dreamIdleMinutes) * 60_000;
  idleDreamTimer = setTimeout(() => {
    idleDreamTimer = null;
    if (!isStarMemActiveNow() || isStarMemQueueBusy() || isHostCurrentlyStreaming()) return;
    const cur = starMemActiveArchive.value;
    const latestCfg = getStarMemConfig();
    if (!cur || !shouldAutoTriggerStarMemDream(cur, latestCfg)) return;
    void runStarMemDreamConsolidation({ manual: false, silentToast: true });
  }, waitMs);
}

async function runStarMemDreamNow(opts: { manual?: boolean; silentToast?: boolean }): Promise<boolean> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey) return false;
  if (!freshActiveArchive(chatKey)) await loadCurrentChatStarMemArchive();
  const archive = freshActiveArchive(chatKey);
  if (!archive) return false;

  const hygieneCleaned = runDeterministicStarMemHygiene(archive);
  const plan = inspectStarMemDreamCandidates(archive);
  if (!plan.hasWork) {
    if (hygieneCleaned > 0) {
      await saveActiveStarMemArchive(archive, { immediateServer: Boolean(opts.manual) });
    }
    if (opts.manual && !opts.silentToast) {
      toast(
        'info',
        hygieneCleaned > 0
          ? `已自动去重 ${hygieneCleaned} 条重复项；其余早期未锁定条目已足够精炼`
          : '当前档案已足够精炼（未锁定的早期条目尚少），暂无需睡眠整理',
        MEMORY_NAME,
      );
    }
    return false;
  }

  const cfg = getStarMemConfig();
  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;
  starMemBusy.value = true;
  starMemLastError.value = '';
  starMemStatusText.value = '睡眠整理中：正在消解旧矛盾、锚定时间与合卷早期章节…';
  starMemWork.value = {chatKey,done:0,total:0};
  bumpStarMem();

  try {
    const msgs = buildStarMemDreamMessages(archive, plan);
    const raw = await dispatchScribeRequest(cfg.channelId, msgs, ctrl.signal, '睡眠整理');
    if (ctrl.signal.aborted) return false;

    // 按编号把结果应用到此刻最新的档案上（期间手改上锁的条目会被识别并跳过）
    const live = freshActiveArchive(chatKey);
    if (!live) return false;
    if (live.updatedAt !== archive.updatedAt) throw new Error('整理期间档案已修改，已保留最新内容，请重新整理。');
    runDeterministicStarMemHygiene(live);
    takeStarMemSnapshot(live, live.lastRecordedFloor, `第 #${live.lastRecordedFloor} 楼睡眠整理前快照`, 'dream');
    const stats = applyStarMemDreamOutput(live, raw, plan, { sanitizeCliches: cfg.sanitizeCliches });
    await saveActiveStarMemArchive(live, { immediateServer: Boolean(opts.manual) });

    if (stats.rejectedSections.length > 0) {
      toast(
        'warning',
        `睡眠整理里「${stats.rejectedSections.join('、')}」一次要删的条目过多，已判定为模型输出异常并保持原样`,
        MEMORY_NAME,
      );
    }
    if (!opts.silentToast) {
      const summaryParts: string[] = [];
      if (stats.chaptersAdded > 0) summaryParts.push(`合卷 ${stats.chaptersAdded} 章（折叠 ${stats.timelineFolded} 条早期时间线）`);
      if (stats.charMemoriesMerged > 0) summaryParts.push('凝练人物记忆');
      if (stats.knowingBefore !== stats.knowingAfter) summaryParts.push(`知情表 ${stats.knowingBefore}→${stats.knowingAfter} 条`);
      toast('success', `已完成睡眠整理${summaryParts.length ? `：${summaryParts.join('，')}` : ''}`, MEMORY_NAME);
    }
    return true;
  } catch (err) {
    if (ctrl.signal.aborted || currentStarMemChatKey() !== chatKey) return false;
    const msg = (err as Error)?.name === 'AbortError' ? '已停止睡眠整理' : String((err as Error)?.message || err);
    starMemLastError.value = msg;
    if (!opts.silentToast && (err as Error)?.name !== 'AbortError') {
      toast('warning', `睡眠整理中断：${msg}`, MEMORY_NAME);
    }
    return false;
  } finally {
    if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
    starMemBusy.value = false;
    starMemWork.value = null;
    starMemStatusText.value = '';
    bumpStarMem();
  }
}

/**
 * 执行一次「睡眠记忆整理」（排队执行）：消解知情矛盾、将模糊相对时间词锚定为故事日期、凝练人物重复旧记忆，并将早期时间线合卷成章。
 */
export function runStarMemDreamConsolidation(
  opts: { manual?: boolean; silentToast?: boolean } = {},
): Promise<boolean> {
  const chatKey = currentStarMemChatKey();
  return enqueueStarMemTask(() => chatKey && chatKey === currentStarMemChatKey() ? runStarMemDreamNow(opts) : Promise.resolve(false));
}

export async function resetCurrentStarMemArchive(): Promise<void> {
  const chatKey = currentStarMemChatKey();
  abortStarMemAccounting();
  await enqueueStarMemTask(async () => {
    if (!chatKey || currentStarMemChatKey() !== chatKey) return;
    const previous = starMemActiveArchive.value;
    if (previous?.chatKey !== chatKey) return;
    await preserveVersion(previous, '清空前');
    if (currentStarMemChatKey() !== chatKey || starMemActiveArchive.value !== previous) return;
    starMemStaleFromFloor.value = null;
    abortStarMemVectorSync();
    semanticInflight?.controller.abort();
    activeSemanticResult = null;
    const fresh = createEmptyStarMemArchive(chatKey, currentCardDisplayName());
    await saveActiveStarMemArchive(fresh, { immediateServer: true });
    const account = await memoryAccount();
    if (account) await memoryRequest(account, 'purge', {
      collectionId: buildStarMemVectorCollectionId(chatKey), updatedAt: Date.now(),
    }, serverDeadline());
    await purgeStarMemVectorStore(chatKey);
    toast('info', '已清空本存档的星忆记录', MEMORY_NAME);
  });
}

export function exportCurrentStarMemJson(): void {
  const archive = starMemActiveArchive.value;
  if (!archive) {
    toast('warning', '当前没有可导出的存档记忆', MEMORY_NAME);
    return;
  }
  const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeCard = (archive.cardName || 'chat').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 32);
  a.href = url;
  a.download = `starmem-${safeCard}-floor${archive.lastRecordedFloor}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function importCurrentStarMemJsonText(jsonText: string, mode: 'restore' | 'continue' = 'restore'): Promise<boolean> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey) {
    toast('warning', '请先打开一段聊天存档再导入记忆', MEMORY_NAME);
    return false;
  }
  let parsed: Partial<StarMemArchive>;
  try {
    parsed = JSON.parse(jsonText) as Partial<StarMemArchive>;
  } catch (e) {
    toast('error', `导入失败：${(e as Error).message}`, MEMORY_NAME);
    return false;
  }
  if (!parsed || typeof parsed !== 'object' || (!parsed.stage && !Array.isArray(parsed.timeline))) {
    toast('error', '文件格式不是有效的星忆档案 JSON', MEMORY_NAME);
    return false;
  }
  const previous = starMemActiveArchive.value;
  if (previous?.chatKey !== chatKey) return false;
  if (mode === 'continue' && (hasAnyStarMemContent(previous) || previous.lastRecordedFloor > 0 || parsed.chatKey === chatKey)) {
    toast('warning', '续写只能迁入另一份空白星忆档案。', MEMORY_NAME);
    return false;
  }
  if (mode === 'restore' && parsed.chatKey && parsed.chatKey !== chatKey) {
    toast('warning', '这份备份来自其他聊天，请在空白档案中使用「搬家续写」。', MEMORY_NAME);
    return false;
  }
  abortStarMemAccounting();
  return enqueueStarMemTask(async () => {
    if (currentStarMemChatKey() !== chatKey || starMemActiveArchive.value !== previous) return false;
    const source = normalizeStarMemArchive(parsed);
    const merged = mode === 'continue'
      ? continueStory(source, createEmptyStarMemArchive(chatKey, currentCardDisplayName()))
      : { ...source, chatKey, cardName: currentCardDisplayName() };
    if (mode === 'restore') {
      repairConcatenatedTimelineEvents(merged);
      applyFloorStoryTimesToArchive(merged, collectCleanChatFloors({ includeHiddenFloors: true }));
    }
    merged.revision = previous.revision;
    await preserveVersion(previous, mode === 'continue' ? '搬家续写前' : '恢复备份前');
    if (currentStarMemChatKey() !== chatKey || starMemActiveArchive.value !== previous) return false;
    await saveActiveStarMemArchive(merged, { immediateServer: true });
    toast('success', `已导入星忆档案（记录至 #${merged.lastRecordedFloor} 楼）`, MEMORY_NAME);
    return true;
  });
}

function collectHostLegacyMemorySources(): LegacyMemoryRawSources {
  const c = ctx();
  const g = globalThis as Any;
  let baiBaiSnapshot: Record<string, unknown> | null = null;
  try {
    if (typeof g?.STBaiBaiBook?.getSnapshot === 'function') {
      const snap = g.STBaiBaiBook.getSnapshot();
      if (snap && typeof snap === 'object') baiBaiSnapshot = snap as Record<string, unknown>;
    }
  } catch { /* ignore */ }

  let acuExportedTables: Record<string, unknown> | null = null;
  try {
    if (typeof g?.AutoCardUpdaterAPI?.exportTableAsJson === 'function') {
      const raw = g.AutoCardUpdaterAPI.exportTableAsJson();
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === 'object') acuExportedTables = parsed as Record<string, unknown>;
    }
  } catch { /* ignore */ }

  return {
    littleWhiteBox: (c?.chatMetadata?.extensions?.LittleWhiteBox as Record<string, unknown> | undefined) ?? null,
    baiBaiSnapshot,
    baiBaiMeta: (c?.chatMetadata?.baibai_book as Record<string, unknown> | undefined) ?? null,
    acuExportedTables,
    chatMessages: Array.isArray(c?.chat) ? (c.chat as Array<Record<string, unknown>>) : null,
    userName: String(c?.name1 || '玩家'),
  };
}

/**
 * 预检当前聊天存档内是否包含「小白X / 柏宝书 / 龙血数据库 / Horae」历史记忆（只读试跑，不落盘）。
 */
export function previewLegacyPluginMemories(): LegacyMemoryImportResult {
  const chatKey = currentStarMemChatKey();
  const base = starMemActiveArchive.value && starMemActiveArchive.value.chatKey === chatKey
    ? normalizeStarMemArchive(starMemActiveArchive.value)
    : createEmptyStarMemArchive(chatKey || 'preview', currentCardDisplayName());
  return convertLegacyMemorySourcesToStarMem(collectHostLegacyMemorySources(), base);
}

/**
 * 一键接管当前聊天内的「小白X / 柏宝书 / 龙血数据库 / Horae」历史记忆（导入前自动拍快照支持一键撤销）。
 */
export function importLegacyPluginMemoriesNow(): Promise<LegacyMemoryImportResult | null> {
  const chatKey = currentStarMemChatKey();
  if (!chatKey) {
    toast('warning', '请先打开一段聊天存档再接管旧插件记忆', MEMORY_NAME);
    return Promise.resolve(null);
  }
  abortStarMemAccounting();
  return enqueueStarMemTask(async () => {
    if (!freshActiveArchive(chatKey)) await loadCurrentChatStarMemArchive();
    const live = freshActiveArchive(chatKey);
    if (!live) return null;

    const sources = collectHostLegacyMemorySources();
    const probe = convertLegacyMemorySourcesToStarMem(sources, normalizeStarMemArchive(live));
    if (probe.detectedPlugins.length === 0) {
      toast('info', '当前聊天中未检测到小白X、柏宝书、龙血数据库或 Horae 的记忆存档', MEMORY_NAME);
      return probe;
    }

    if (probe.detectedPlugins.length === 1 && probe.horae?.added === 0) return probe;
    takeStarMemSnapshot(live, live.lastRecordedFloor, `接管 ${probe.detectedPlugins.join('/')} 旧记忆前快照`, 'record');
    const applied = convertLegacyMemorySourcesToStarMem(sources, live);
    await saveActiveStarMemArchive(live, { immediateServer: true });
    toast(
      'success',
      `已接管 ${applied.detectedPlugins.join(' / ')} 记忆（续接至 #${live.lastRecordedFloor} 楼）`,
      MEMORY_NAME,
    );
    return applied;
  });
}

// ------------------------------------------------ 4d. 语义向量（Embedding）+ Rerank 混合召回与主控衣柜同步 ---

const SILICONFLOW_SITE_URLS = {
  cn: 'https://api.siliconflow.cn/v1',
  com: 'https://api.siliconflow.com/v1',
} as const;

/** 向量连接健康状态（设置页状态点颜色用） */
export const starMemVectorHealth = signal<'idle' | 'ok' | 'error'>('idle');
/** 副模型 LLM 智能召回连通测试状态 */
export const starMemLlmRecallHealth = signal<'idle' | 'ok' | 'error'>('idle');
export const starMemLlmRecallStatus = signal<string>('');
export const starMemLlmRecallBusy = signal<boolean>(false);

/** 解析 LLM 召回实际可用的独立副 API 渠道 ID（绝不借用酒馆主连接，防止发送拦截时重入主生成锁） */
export function resolveEffectiveLlmRecallChannelId(cfg = getStarMemConfig()): string {
  const explicit = cfg.llmRecallChannelId.trim();
  if (explicit && !starMemUsesMainModel(explicit)) return explicit;
  if (!starMemUsesMainModel(cfg.channelId)) return cfg.channelId;
  return '';
}

export function hasIndependentStarMemLlmRecallApi(cfg = getStarMemConfig()): boolean {
  return Boolean(resolveEffectiveLlmRecallChannelId(cfg));
}

export function getActiveStarMemLlmRecallModelLabel(cfg = getStarMemConfig()): string {
  const chan = resolveEffectiveLlmRecallChannelId(cfg);
  if (!chan) return '未配置独立副 API';
  const ep = resolveSubApiEndpoint(chan);
  return ep?.model || ep?.label || '独立副模型';
}

class VectorHttpError extends Error {
  constructor(
    readonly status: number,
    readonly providerMessage: string,
  ) {
    super(`接口返回 ${status}${providerMessage ? `：${providerMessage}` : ''}`);
    this.name = 'VectorHttpError';
  }
}

function extractProviderMessage(raw: string): string {
  const t = String(raw || '').trim();
  if (!t) return '';
  try {
    const j = JSON.parse(t) as { message?: unknown; error?: { message?: unknown } | string; code?: unknown };
    const msg = typeof j.error === 'string' ? j.error : j.error?.message ?? j.message;
    const code = j.code !== undefined && j.code !== null ? `（代码 ${String(j.code)}）` : '';
    return `${String(msg ?? '').slice(0, 80)}${code}`.trim();
  } catch {
    return t.slice(0, 80);
  }
}

/** 把向量 / 重排接口的报错翻译成一句大白话。 */
export function humanizeVectorError(err: unknown): string {
  if ((err as Error)?.name === 'AbortError') return '请求超时未响应，已自动取消';
  if (err instanceof VectorHttpError) {
    const tail = err.providerMessage ? `（${err.providerMessage}）` : '';
    if (err.status === 401 || err.status === 403) return `密钥验证未通过，请检查 API Key 是否完整有效或账号状态是否正常${tail}`;
    if (err.status === 429) return `请求频率超限（429），请稍后重试${tail}`;
    if (err.status === 404) return `未找到对应的模型或接口路径（404）${tail}`;
    if (err.status === 400 || err.status === 422) return `请求参数被拒绝，请检查模型名称是否正确${tail}`;
    if (err.status >= 500) return `远端服务暂时不可用（${err.status}），请稍后重试`;
    return err.message;
  }
  const msg = String((err as Error)?.message || err || '');
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return '网络连接失败，请检查网络环境或确认该接口支持浏览器直连';
  return msg.slice(0, 120);
}

/** 已验证可用的硅基站点：键为 API Key */
const siliconSiteMemo = new Map<string, 'cn' | 'com'>();

function siliconBaseUrlFor(cfg: StarMemConfig): string {
  const memo = siliconSiteMemo.get(cfg.vectorSiliconKey.trim());
  const site = memo ?? (cfg.vectorSiliconSite === 'com' ? 'com' : 'cn');
  return SILICONFLOW_SITE_URLS[site];
}

/**
 * 确定这个 Key 该用哪个硅基站点：国内站（.cn）和国际站（.com）的 Key 不通用，
 * 被一边以 401/403 拒绝时自动换另一边试，试通后记住。
 */
async function resolveSiliconBase(cfg: StarMemConfig, signal?: AbortSignal): Promise<string> {
  const key = cfg.vectorSiliconKey.trim();
  const memo = siliconSiteMemo.get(key);
  if (memo) return SILICONFLOW_SITE_URLS[memo];
  const order: Array<'cn' | 'com'> = cfg.vectorSiliconSite === 'com' ? ['com', 'cn'] : ['cn', 'com'];
  let lastErr: unknown = null;
  for (const site of order) {
    try {
      await fetchDirectOpenAiEmbeddings(SILICONFLOW_SITE_URLS[site], key, cfg.vectorSiliconModel || 'BAAI/bge-m3', ['ping'], signal);
      siliconSiteMemo.set(key, site);
      if (cfg.vectorSiliconSite !== site) {
        updateStarMemConfig((p) => ({ ...p, vectorSiliconSite: site }), { flush: true });
      }
      return SILICONFLOW_SITE_URLS[site];
    } catch (err) {
      lastErr = err;
      if (!(err instanceof VectorHttpError) || (err.status !== 401 && err.status !== 403)) throw err;
    }
  }
  if (lastErr instanceof VectorHttpError) {
    throw new VectorHttpError(lastErr.status, `国内站与国际站均未通过该密钥验证；${lastErr.providerMessage}`);
  }
  throw lastErr ?? new Error('硅基流动 Key 验证失败');
}

export const SILICONFLOW_EMBED_MODELS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'BAAI/bge-m3', label: 'bge-m3 · 推荐' },
  { id: 'Qwen/Qwen3-Embedding-0.6B', label: 'Qwen3 0.6B' },
  { id: 'Qwen/Qwen3-Embedding-4B', label: 'Qwen3 4B' },
  { id: 'Qwen/Qwen3-Embedding-8B', label: 'Qwen3 8B' },
];

export const SILICONFLOW_RERANK_MODELS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'BAAI/bge-reranker-v2-m3', label: 'bge-reranker · 推荐' },
  { id: 'Qwen/Qwen3-Reranker-0.6B', label: 'Qwen3 0.6B' },
  { id: 'Qwen/Qwen3-Reranker-4B', label: 'Qwen3 4B' },
  { id: 'Qwen/Qwen3-Reranker-8B', label: 'Qwen3 8B' },
];

export interface StarMemRecallDebugHit {
  docKey: string;
  kind: StarMemVectorDoc['kind'];
  floor: number;
  preview: string;
  vec: number;
  algo?: number;
  channels?: string[];
  rerank?: number;
  llmRank?: number;
  final: number;
}

export interface StarMemRecallDebug {
  at: string;
  /** algo = 零 LLM 五通道混合算法；vector = 纯向量；hybrid = 本地+向量双擎；llm = 纯副模型 LLM；llm-hybrid = 本地+副模型 LLM 双擎；tri-hybrid = 本地+向量+副模型 LLM 三擎混用；cache = 复用上次结果；skipped = 全文均在可见窗口内免调外部接口；fallback = 外部接口异常回退 */
  mode: 'algo' | 'vector' | 'hybrid' | 'llm' | 'llm-hybrid' | 'tri-hybrid' | 'cache' | 'skipped' | 'fallback';
  reason: string;
  ms: number;
  segments: number;
  keywords: string[];
  rerankApplied: boolean;
  llmApplied?: boolean;
  llmModel?: string;
  llmExplicitNone?: boolean;
  complete: boolean;
  hits: StarMemRecallDebugHit[];
  /** 本轮最终放入 <相关往事·语义召回> 发送给主模型的条目 docKey */
  injectedRecallKeys?: string[];
  /** 本轮提示词（含角色当前记忆/知情表/近期脉络/语义召回）实际已发送给主模型的全部条目 docKey */
  allInjectedKeys?: string[];
  /** 是否因动态 Token 预算上限触发过分级裁剪 */
  trimmedByBudget?: boolean;
  /** 只在实际发送路径准备完成后留存；不是模型供应方回执。 */
  outgoingChecked?: boolean;
  recallBlock?: string;
  assembledTokens?: { archive: number; state: number; recall: number };
}

export interface StarMemInjectionSnapshot {
  id: string;
  chatKey: string;
  floor?: number;
  swipe?: number;
  at: string;
  outgoingChecked: boolean;
  staticPrompt: string;
  statePrompt: string;
  recallPrompt: string;
  dynamicPrompt: string;
  assembledTokens: { archive: number; state: number; recall: number; dynamic: number };
  injectedRecallKeys: string[];
  allInjectedKeys: string[];
}

/** 最近一轮语义召回的明细（设置页「召回明细」展示用） */
export const starMemRecallDebug = signal<StarMemRecallDebug | null>(null);
export const starMemInjectionSnapshots = signal<StarMemInjectionSnapshot[]>([]);
interface RecallReportDraft {
  chatKey: string; epoch: number; expectedBlock: string; beforeReply: string; outgoingChecked?: boolean; debug: StarMemRecallDebug; snapshot: StarMemInjectionSnapshot;
}
interface SavedRecallReport { schemaVersion: 1; chatKey: string; debug: StarMemRecallDebug }
interface SavedInjectionSnapshots { schemaVersion: 1; chatKey: string; snapshots: StarMemInjectionSnapshot[] }
let recallReportDraft: RecallReportDraft | null = null;
let recallReportEpoch = 0;
let recallReportLoadVersion = 0;
let semanticFailure: { bundleKey: string; debug: StarMemRecallDebug } | null = null;
const recallReportKey = (chatKey: string) => 'starmem.last-recall.v1:' + buildStarMemFileName(chatKey);
const injectionSnapshotsKey = (chatKey: string) => 'starmem.injection-snapshots.v1:' + buildStarMemFileName(chatKey);
function latestRecallReplySignature(): string {
  const chat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    if (!m || m.is_system) continue;
    if (m.is_user || !String(m.mes ?? '').trim()) return '';
    return JSON.stringify([i, m.swipe_id ?? 0, m.send_date ?? '', computeStarMemVectorHash(String(m.mes))]);
  }
  return '';
}
const lastRecallStage = (chatKey: string, epoch: number, beforeReply: string, debug: StarMemRecallDebug, built?: AssembledStarMemInjection) => {
  if (!chatKey || chatKey !== currentStarMemChatKey() || epoch !== recallReportEpoch) return;
  const text = built?.recallPrompt || built?.dynamicPrompt || '';
  const expectedBlock = /<相关往事·语义召回>[\s\S]*?<\/相关往事·语义召回>/.exec(text)?.[0]
    || built?.statePrompt || built?.dynamicPrompt || built?.staticPrompt || '';
  const floor = currentMaxValidChatFloor();
  const snapshot: StarMemInjectionSnapshot = {
    id: `inject_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    chatKey,
    floor,
    swipe: Number(ctx()?.chat?.[floor]?.swipe_id ?? 0),
    at: new Date().toISOString(),
    outgoingChecked: false,
    staticPrompt: built?.staticPrompt ?? '',
    statePrompt: built?.statePrompt ?? '',
    recallPrompt: built?.recallPrompt ?? '',
    dynamicPrompt: built?.dynamicPrompt ?? '',
    assembledTokens: {
      archive: built?.staticTokens ?? 0,
      state: built?.stateTokens ?? 0,
      recall: built?.recallTokens ?? 0,
      dynamic: built?.dynamicTokens ?? 0,
    },
    injectedRecallKeys: built?.semanticInjectedKeys ?? [],
    allInjectedKeys: built?.allInjectedDocKeys ?? [],
  };
  recallReportDraft = { chatKey, epoch, expectedBlock, beforeReply, debug: {
    ...debug, at: new Date().toISOString(), recallBlock: expectedBlock,
    injectedRecallKeys: built?.semanticInjectedKeys ?? [],
    allInjectedKeys: built?.allInjectedDocKeys ?? [],
    assembledTokens: built && { archive: built.staticTokens, state: built.stateTokens, recall: built.recallTokens },
    trimmedByBudget: Boolean(built?.trimmedByBudget),
  }, snapshot };
};
function resetRecallReportDraft(): void {
  recallReportEpoch++;
  recallReportDraft = null;
}
async function restoreRecallReport(): Promise<void> {
  const version = ++recallReportLoadVersion;
  const chatKey = currentStarMemChatKey();
  starMemRecallDebug.value = null;
  starMemInjectionSnapshots.value = [];
  if (!chatKey) return;
  const [report, snapshotReport] = await Promise.all([
    idbGet<SavedRecallReport>(recallReportKey(chatKey)),
    idbGet<SavedInjectionSnapshots>(injectionSnapshotsKey(chatKey)),
  ]);
  if (version !== recallReportLoadVersion || currentStarMemChatKey() !== chatKey) return;
  if (report?.schemaVersion === 1 && report.chatKey === chatKey &&
    Array.isArray(report.debug?.hits) && Array.isArray(report.debug.injectedRecallKeys) &&
    Array.isArray(report.debug.allInjectedKeys)) starMemRecallDebug.value = report.debug;
  if (snapshotReport?.schemaVersion === 1 && snapshotReport.chatKey === chatKey && Array.isArray(snapshotReport.snapshots)) {
    starMemInjectionSnapshots.value = snapshotReport.snapshots;
  }
}
function commitRecallReport(): void {
  const draft = recallReportDraft;
  if (!draft || currentStarMemChatKey() !== draft.chatKey || draft.epoch !== recallReportEpoch) return;
  const reply = latestRecallReplySignature();
  if (!reply || reply === draft.beforeReply) return;
  recallReportDraft = null;
  ++recallReportLoadVersion;
  const debug = { ...draft.debug, outgoingChecked: Boolean(draft.outgoingChecked) };
  starMemRecallDebug.value = debug;
  const snapshot = { ...draft.snapshot, outgoingChecked: Boolean(draft.outgoingChecked) };
  const snapshots = [...starMemInjectionSnapshots.value, snapshot].slice(-20);
  starMemInjectionSnapshots.value = snapshots;
  void idbSet<SavedRecallReport>(recallReportKey(draft.chatKey), { schemaVersion: 1, chatKey: draft.chatKey, debug });
  void idbSet<SavedInjectionSnapshots>(injectionSnapshotsKey(draft.chatKey), {
    schemaVersion: 1,
    chatKey: draft.chatKey,
    snapshots,
  });
}
function observeRecallPromptReady(data: Any): void {
  const draft = recallReportDraft;
  if (!draft?.expectedBlock || data?.dryRun !== false || currentStarMemChatKey() !== draft.chatKey) return;
  const text = typeof data.prompt === 'string' ? data.prompt : Array.isArray(data.chat)
    ? data.chat.map((m: Any) => typeof m?.content === 'string' ? m.content :
      Array.isArray(m?.content) ? m.content.map((item: Any) => typeof item?.text === 'string' ? item.text : '').join('\n') : '').join('\n')
    : '';
  const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
  if (normalize(text).includes(normalize(draft.expectedBlock))) draft.outgoingChecked = true;
}

interface LocalQuantizedVectorStore {
  scopeKey: string;
  items: Record<string, { hash: number; docKey: string; vec: QuantizedInt8Vector }>;
}

type ResolvedVectorBackend =
  | {
      kind: 'st-server';
      scopeKey: string;
      bodyBase: Record<string, unknown>;
    }
  | {
      kind: 'direct-openai';
      scopeKey: string;
      baseUrl: string;
      apiKey: string;
      model: string;
    };

async function resolveStarMemVectorBackend(
  cfg: StarMemConfig,
  signal?: AbortSignal,
): Promise<ResolvedVectorBackend> {
  const chan = cfg.vectorChannelId || 'siliconflow';

  if (chan === 'siliconflow') {
    const apiKey = cfg.vectorSiliconKey.trim();
    if (!apiKey) throw new Error('尚未填写硅基流动 API Key');
    const model = cfg.vectorSiliconModel || 'BAAI/bge-m3';
    const baseUrl = await resolveSiliconBase(cfg, signal);
    return { kind: 'direct-openai', scopeKey: `sf:${baseUrl}:${model}`, baseUrl, apiKey, model };
  }

  if (chan === 'st-transformers') {
    return { kind: 'st-server', scopeKey: 'st:transformers', bodyBase: { source: 'transformers' } };
  }

  if (chan === 'st-native') {
    const vecExt = (ctx()?.extensionSettings?.vectors ?? {}) as Record<string, unknown>;
    const src = String(vecExt.source || 'transformers').trim() || 'transformers';
    const model = String(vecExt[`${src}_model`] ?? vecExt.model ?? '').trim();
    const apiUrl = String(
      vecExt.vllm_url ?? vecExt.ollama_url ?? vecExt.llamacpp_url ?? vecExt.openai_url ?? vecExt.reverse_proxy ?? '',
    ).trim();
    return {
      kind: 'st-server',
      scopeKey: `st-native:${src}:${model}:${apiUrl}`,
      bodyBase: { source: src, ...(model ? { model } : {}), ...(apiUrl ? { apiUrl } : {}) },
    };
  }

  if (chan.startsWith('vault:')) {
    const entryId = chan.slice('vault:'.length).trim();
    const entry: ApiVaultEntry | undefined = auxiliaryApiEntries.value.find(
      (x) => x.mode === 'embed' && (x.id === entryId || x.nativeProfileId === entryId),
    );
    if (!entry) throw new Error('未找到所选的连接库向量渠道，请在设置中重新选择');
    const key = entry.url ? await readApiEntryKey(entry, signal) : '';
    return {
      kind: 'st-server',
      scopeKey: `vault:${entry.id}:${entry.source}:${entry.model}:${entry.url}:${entry.workersAccountId ?? ''}`,
      bodyBase: {
        source: entry.source || 'openai',
        ...(entry.model ? { model: entry.model } : {}),
        ...(entry.url ? { reverse_proxy: entry.url, proxy_password: key, apiUrl: entry.url } : {}),
        ...(!entry.url && entry.secretId ? { secret_id: entry.secretId } : {}),
        ...(entry.workersAccountId ? { workers_ai_account_id: entry.workersAccountId } : {}),
      },
    };
  }

  // custom-openai：浏览器直连（与硅基流动同一条本地向量库路径）
  const baseUrl = normalizeOpenAiBaseUrl(cfg.vectorCustomUrl);
  const model = (cfg.vectorCustomModel || 'BAAI/bge-m3').trim();
  if (!baseUrl) throw new Error('请填写自定义 Embedding 接口地址（如 https://api.siliconflow.cn/v1）');
  return { kind: 'direct-openai', scopeKey: `custom:${baseUrl}:${model}`, baseUrl, apiKey: cfg.vectorCustomKey.trim(), model };
}

function timeoutSignal(ms: number, outer?: AbortSignal): AbortSignal | undefined {
  if (typeof AbortController === 'undefined') return outer;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  const onAbort = () => ctrl.abort();
  outer?.addEventListener('abort', onAbort, { once: true });
  ctrl.signal.addEventListener('abort', () => {
    clearTimeout(timer);
    outer?.removeEventListener('abort', onAbort);
  }, { once: true });
  return ctrl.signal;
}

async function fetchDirectOpenAiEmbeddings(
  baseUrl: string,
  apiKey: string,
  model: string,
  texts: readonly string[],
  signal?: AbortSignal,
): Promise<number[][]> {
  if (texts.length === 0) return [];
  const url = `${baseUrl.replace(/\/+$/, '')}/embeddings`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetchDirectApi(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model, input: texts, encoding_format: 'float' }),
    signal,
  });
  if (!res.ok) {
    const errTxt = await res.text().catch(() => '');
    throw new VectorHttpError(res.status, extractProviderMessage(errTxt));
  }
  const json = (await res.json()) as { data?: Array<{ index?: number; embedding?: number[] }> };
  const arr = Array.isArray(json?.data) ? json.data : [];
  if (arr.length !== texts.length) throw new Error('Embedding 接口返回的向量条数与输入不一致');
  return [...arr]
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((item) => {
      if (!Array.isArray(item.embedding) || item.embedding.length === 0) throw new Error('Embedding 接口返回了空向量');
      return item.embedding;
    });
}

/** 已解码为单位向量的本地缓存：键 = `${chatKey}|${scopeKey}|${hash}` */
const decodedVecCache = new Map<string, Float32Array>();

function clearDecodedVecCache(chatKey: string): void {
  for (const k of [...decodedVecCache.keys()]) {
    if (k.startsWith(`${chatKey}|`)) decodedVecCache.delete(k);
  }
}

function localStoreKey(chatKey: string): string {
  return `${IDB_VEC_PREFIX}${buildStarMemFileName(chatKey)}`;
}

async function trySeedBranchVectorStoreFromParent(
  chatKey: string,
  archive: StarMemArchive,
  knownParentFile?: string,
  expectedScopeKey?: string,
): Promise<LocalQuantizedVectorStore | null> {
  try {
    let parentFile = knownParentFile || '';
    if (!parentFile) {
      const mainChatFile = String(ctx()?.chatMetadata?.main_chat ?? '').replace(/\.jsonl$/i, '').trim();
      if (!mainChatFile) return null;
      const parentKey = makeChatNoteKey(currentChatOwnerTarget(mainChatFile));
      if (!parentKey || parentKey === chatKey) return null;
      parentFile = buildStarMemFileName(parentKey);
    }
    const parentStore = await idbGet<LocalQuantizedVectorStore>(`${IDB_VEC_PREFIX}${parentFile}`);
    if (!parentStore || !parentStore.scopeKey || !parentStore.items || typeof parentStore.items !== 'object') {
      return null;
    }
    if (expectedScopeKey && parentStore.scopeKey !== expectedScopeKey) return null;

    const branchDocs = currentStarMemVectorDocs(archive);
    const inherited = filterBranchVectorStoreItems(parentStore.items, branchDocs);
    if (Object.keys(inherited).length === 0) return null;

    const seeded: LocalQuantizedVectorStore = { scopeKey: parentStore.scopeKey, items: inherited };
    await idbSet(localStoreKey(chatKey), seeded);
    return seeded;
  } catch {
    return null;
  }
}

async function syncDirectVectorStore(
  archive: StarMemArchive,
  backend: Extract<ResolvedVectorBackend, { kind: 'direct-openai' }>,
  activeDocs: readonly StarMemVectorDoc[],
  opts: { forceRebuild?: boolean; signal?: AbortSignal; onProgress?: (done: number, total: number) => void } = {},
): Promise<number> {
  const { chatKey } = archive;
  const account = await memoryAccount();
  opts.signal?.throwIfAborted();
  const collectionId = buildStarMemVectorCollectionId(chatKey, backend.scopeKey);
  let pending = activeDocs;
  if (account) {
    const parentFile = String(ctx().chatMetadata?.main_chat ?? '').replace(/\.jsonl$/i, '').trim();
    const parentKey = parentFile && makeChatNoteKey(currentChatOwnerTarget(parentFile));
    const { missing } = await memoryRequest<{ missing: number[] }>(account, 'sync', {
      collectionId, updatedAt: archive.updatedAt ? Date.parse(archive.updatedAt) : 0,
      hashes: activeDocs.map(d => d.hash), force: opts.forceRebuild,
      parent: parentKey && parentKey !== chatKey ? buildStarMemVectorCollectionId(parentKey, backend.scopeKey) : undefined,
    }, timeoutSignal(30_000, opts.signal));
    if (!missing.length) return activeDocs.length;
    const needed = new Set(missing);
    pending = activeDocs.filter(d => needed.has(d.hash));
  }
  const idbKey = localStoreKey(chatKey);
  let rawStore = opts.forceRebuild ? null : await idbGet<LocalQuantizedVectorStore>(idbKey);
  if (!account && !rawStore && !opts.forceRebuild && starMemActiveArchive.value?.chatKey === chatKey) {
    rawStore = await trySeedBranchVectorStoreFromParent(chatKey, starMemActiveArchive.value, undefined, backend.scopeKey);
  }
  const store: LocalQuantizedVectorStore =
    rawStore && rawStore.scopeKey === backend.scopeKey && rawStore.items && typeof rawStore.items === 'object'
      ? rawStore
      : { scopeKey: backend.scopeKey, items: {} };
  if (!rawStore || rawStore.scopeKey !== backend.scopeKey) clearDecodedVecCache(chatKey);

  if (!account) {
    const { toInsert, toDeleteHashes } = diffStarMemVectorHashes(Object.values(store.items).map(x => x.hash), activeDocs);
    if (!toDeleteHashes.length && !toInsert.length) return Object.keys(store.items).length;
    for (const h of toDeleteHashes) {
      delete store.items[String(h)];
      decodedVecCache.delete(`${chatKey}|${backend.scopeKey}|${h}`);
    }
    pending = toInsert;
    if (toDeleteHashes.length) await idbSet(idbKey, store);
  }

  if (pending.length) opts.onProgress?.(0, pending.length);
  const BATCH = 32;
  for (let i = 0; i < pending.length; i += BATCH) {
    if (opts.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const part = pending.slice(i, i + BATCH);
    // 首次切换到 Astra 时只搬运当前模型和内容都吻合的本地向量。
    const uncached = part.filter(d => !store.items[String(d.hash)]);
    const vecs = await fetchDirectOpenAiEmbeddings(
      backend.baseUrl,
      backend.apiKey,
      backend.model,
      uncached.map((d) => d.text),
      timeoutSignal(30_000, opts.signal),
    );
    uncached.forEach((doc, j) => {
      store.items[String(doc.hash)] = { hash: doc.hash, docKey: doc.docKey, vec: quantizeFloatVectorToInt8(vecs[j]!) };
    });
    if (account) {
      const items = part.map(({ hash }) => ({ hash, vec: store.items[String(hash)]!.vec }));
      await memoryRequest(account, 'write', { collectionId, items }, timeoutSignal(30_000, opts.signal));
    } else {
      await idbSet(idbKey, store);
    }
    opts.onProgress?.(i + part.length, pending.length);
  }
  return activeDocs.length;
}

/** 对本地向量库里的全部条目算一遍与查询向量的余弦相似度（键为条目哈希）。 */
async function scoreAllLocalVectors(chatKey: string, scopeKey: string, queryVec: readonly number[]): Promise<Map<number, number>> {
  const out = new Map<number, number>();
  const store = await idbGet<LocalQuantizedVectorStore>(localStoreKey(chatKey));
  if (!store || store.scopeKey !== scopeKey || !store.items) return out;
  let qNorm = 0;
  for (const v of queryVec) qNorm += v * v;
  const qInv = qNorm > 0 ? 1 / Math.sqrt(qNorm) : 0;
  for (const it of Object.values(store.items)) {
    const ck = `${chatKey}|${scopeKey}|${it.hash}`;
    let unit = decodedVecCache.get(ck);
    if (!unit) {
      unit = decodeInt8VectorToUnit(it.vec);
      decodedVecCache.set(ck, unit);
    }
    if (unit.length !== queryVec.length) continue;
    let dot = 0;
    for (let i = 0; i < unit.length; i++) dot += unit[i]! * queryVec[i]!;
    out.set(it.hash, dot * qInv);
  }
  return out;
}

async function purgeStarMemVectorStore(chatKey: string, backendScopeKey?: string): Promise<void> {
  if (!chatKey) return;
  clearDecodedVecCache(chatKey);
  await idbDel(localStoreKey(chatKey)).catch(() => {});
  const ids = new Set<string>([buildStarMemVectorCollectionId(chatKey)]);
  if (backendScopeKey) {
    ids.add(buildStarMemVectorCollectionId(chatKey, backendScopeKey));
  }
  for (const collectionId of ids) {
    await fetch('/api/vector/purge', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ collectionId }),
      signal: serverDeadline(),
    }).catch(() => {});
  }
}

/** 当前档案应有的全部向量文档；只有当前打开的聊天才能读到楼层原文并切片，且原文切片只在开启外部语义向量时生成。 */
function currentStarMemVectorDocs(archive: StarMemArchive): StarMemVectorDoc[] {
  const cfg = getStarMemConfig();
  if (cfg.strictPov) {
    return collectStarMemVectorDocs(strictStarMemView(archive, {
      userName: String(ctx().name1 || '玩家'), mainCharName: currentCardDisplayName(),
    }));
  }
  const sameChat = archive.chatKey === currentStarMemChatKey();
  const includeRaw = cfg.vectorEnabled && cfg.vectorIndexRawText && sameChat;
  return collectStarMemVectorDocs(archive, {
    includeRaw,
    floors: includeRaw ? collectCleanChatFloors({ includeHiddenFloors: true, forRecall: true }) : undefined,
  });
}

/** 暂停当前正在后台运行的向量索引同步任务（已落盘的完成批次自动保留，下次增量续传）。 */
export function abortStarMemVectorSync(): void {
  if (vectorSyncTimer) {
    clearTimeout(vectorSyncTimer);
    vectorSyncTimer = null;
  }
  if (activeVectorAbortCtrl) {
    activeVectorAbortCtrl.abort();
    activeVectorAbortCtrl = null;
    starMemVectorBusy.value = false;
    starMemVectorProgress.value = null;
  }
}

export async function syncStarMemVectorsNow(
  archive: StarMemArchive | null = starMemActiveArchive.value,
  opts: { forceRebuild?: boolean; manualToast?: boolean } = {},
): Promise<boolean> {
  const cfg = getStarMemConfig();
  if (!archive || !archive.chatKey) return false;
  if (!cfg.vectorEnabled && !opts.manualToast) return false;

  const activeDocs = currentStarMemVectorDocs(archive);
  activeVectorAbortCtrl?.abort();
  const ctrl = new AbortController();
  activeVectorAbortCtrl = ctrl;

  starMemVectorBusy.value = true;
  starMemVectorProgress.value = null;
  starMemVectorStatus.value = opts.forceRebuild ? '正在重建索引…' : '正在同步索引…';
  bumpStarMem();
  const rawCount = activeDocs.filter((d) => d.kind === 'raw').length;
  const doneText = (n: number) => `已索引 ${n} 条${rawCount > 0 ? `（含原文 ${rawCount} 段）` : ''}`;

  try {
    if (!activeDocs.length) {
      const account = await memoryAccount();
      ctrl.signal.throwIfAborted();
      if (account && archive.updatedAt && archive.chatKey === currentStarMemChatKey()) {
        await memoryRequest(account, 'purge', {
          collectionId: buildStarMemVectorCollectionId(archive.chatKey), updatedAt: Date.parse(archive.updatedAt),
        }, timeoutSignal(10_000, ctrl.signal));
      }
      if (opts.forceRebuild) await purgeStarMemVectorStore(archive.chatKey);
      starMemVectorIndexedCount.value = 0;
      starMemVectorStatus.value = cfg.vectorEnabled ? '记录后自动建索引' : '';
      if (opts.manualToast) toast('info', '当前档案还没有需要建索引的内容', MEMORY_NAME);
      return true;
    }
    const backend = await resolveStarMemVectorBackend(cfg, timeoutSignal(10_000, ctrl.signal));
    if (ctrl.signal.aborted) throw new DOMException('Aborted', 'AbortError');
    if (backend.kind === 'direct-openai' && archive.chatKey !== currentStarMemChatKey()) return false;
    if (opts.forceRebuild) await purgeStarMemVectorStore(archive.chatKey, backend.scopeKey);

    if (backend.kind === 'direct-openai') {
      const count = await syncDirectVectorStore(archive, backend, activeDocs, {
        forceRebuild: opts.forceRebuild,
        signal: ctrl.signal,
        onProgress: (done, total) => {
          starMemVectorProgress.value = { done, total };
          starMemVectorStatus.value = `正在建立索引 ${done}/${total}…`;
          bumpStarMem();
        },
      });
      starMemVectorIndexedCount.value = count;
      starMemVectorStatus.value = doneText(count);
      starMemVectorHealth.value = 'ok';
      if (opts.manualToast) toast('success', `向量索引已同步：${doneText(count)}`, MEMORY_NAME);
      return true;
    }

    const collectionId = buildStarMemVectorCollectionId(archive.chatKey, backend.scopeKey);
    const headers = ctx().getRequestHeaders();
    const listRes = await fetch('/api/vector/list', {
      method: 'POST',
      headers,
      body: JSON.stringify({ collectionId, ...backend.bodyBase }),
      signal: timeoutSignal(10_000, ctrl.signal),
    });
    if (!listRes.ok) throw new Error(`向量列表查询失败 (${listRes.status})`);
    const savedRaw = await listRes.json().catch(() => []);
    const savedHashes = Array.isArray(savedRaw) ? savedRaw.map(Number) : [];
    const { toInsert, toDeleteHashes } = diffStarMemVectorHashes(savedHashes, activeDocs);

    if (toDeleteHashes.length > 0) {
      await fetch('/api/vector/delete', {
        method: 'POST',
        headers,
        body: JSON.stringify({ collectionId, hashes: toDeleteHashes, ...backend.bodyBase }),
        signal: timeoutSignal(10_000, ctrl.signal),
      }).catch(() => {});
    }
    if (toInsert.length > 0) {
      starMemVectorProgress.value = { done: 0, total: toInsert.length };
      bumpStarMem();
    }
    const BATCH = 64;
    for (let i = 0; i < toInsert.length; i += BATCH) {
      if (ctrl.signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const part = toInsert.slice(i, i + BATCH);
      const insRes = await fetch('/api/vector/insert', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          collectionId,
          items: part.map((d, index) => ({
            hash: d.hash,
            text: d.text,
            index,
            metadata: { docKey: d.docKey, kind: d.kind, owner: d.owner, floor: d.floor },
          })),
          ...backend.bodyBase,
        }),
        signal: timeoutSignal(60_000, ctrl.signal),
      });
      if (!insRes.ok) {
        const errTxt = await insRes.text().catch(() => '');
        throw new Error(`向量写入失败 (${insRes.status})${errTxt ? `：${errTxt.slice(0, 100)}` : ''}`);
      }
      const done = Math.min(toInsert.length, i + BATCH);
      starMemVectorProgress.value = { done, total: toInsert.length };
      starMemVectorStatus.value = `正在建立索引 ${done}/${toInsert.length}…`;
      bumpStarMem();
    }

    starMemVectorIndexedCount.value = activeDocs.length;
    starMemVectorStatus.value = doneText(activeDocs.length);
    starMemVectorHealth.value = 'ok';
    if (opts.manualToast) toast('success', `向量索引已同步：${doneText(activeDocs.length)}`, MEMORY_NAME);
    return true;
  } catch (err) {
    if (ctrl.signal.aborted || (err as Error)?.name === 'AbortError') {
      if (!activeVectorAbortCtrl || activeVectorAbortCtrl === ctrl) starMemVectorStatus.value = '已暂停索引同步（已完成批次已缓存，下次自动续传）';
      return false;
    }
    const msg = humanizeVectorError(err);
    starMemVectorStatus.value = `索引同步失败：${msg}`;
    starMemVectorHealth.value = 'error';
    if (opts.manualToast) toast('warning', `向量索引同步失败：${msg}`, MEMORY_NAME);
    return false;
  } finally {
    if (activeVectorAbortCtrl === ctrl) {
      activeVectorAbortCtrl = null;
      starMemVectorProgress.value = null;
      starMemVectorBusy.value = false;
      bumpStarMem();
    }
  }
}

export function scheduleStarMemVectorSync(archive: StarMemArchive | null = starMemActiveArchive.value): void {
  if (vectorSyncTimer) clearTimeout(vectorSyncTimer);
  const cfg = getStarMemConfig();
  if (!cfg.vectorEnabled || !archive || !archive.chatKey) return;
  const snap = normalizeStarMemArchive(archive);
  vectorSyncTimer = setTimeout(() => {
    vectorSyncTimer = null;
    void syncStarMemVectorsNow(snap);
  }, 1500);
}

async function postRerank(
  url: string,
  apiKey: string,
  model: string,
  query: string,
  documents: readonly string[],
  signal?: AbortSignal,
): Promise<Array<{ index: number; score: number }>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetchDirectApi(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model, query, documents, top_n: documents.length, return_documents: false }),
    signal,
  });
  if (!res.ok) {
    const errTxt = await res.text().catch(() => '');
    throw new VectorHttpError(res.status, extractProviderMessage(errTxt));
  }
  const data = (await res.json()) as { results?: Array<{ index?: number; relevance_score?: number; score?: number }> };
  return (Array.isArray(data?.results) ? data.results : [])
    .filter((r) => typeof r.index === 'number')
    .map((r) => ({ index: r.index as number, score: normalizeRerankRelevanceScore(r.relevance_score ?? r.score) }));
}

async function runStarMemRerank(
  cfg: StarMemConfig,
  queryText: string,
  candidates: readonly { docKey: string; hash: number; text: string }[],
  signal?: AbortSignal,
): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (!cfg.rerankEnabled || candidates.length === 0) return out;
  const docsText = candidates.map((c) => c.text);
  const apply = (list: Array<{ index: number; score: number }>) => {
    for (const r of list) {
      const hit = candidates[r.index];
      if (hit) out.set(hit.docKey, r.score);
    }
  };

  if (cfg.rerankChannelId === 'siliconflow') {
    const key = cfg.vectorSiliconKey.trim();
    if (!key) return out;
    apply(await postRerank(`${siliconBaseUrlFor(cfg)}/rerank`, key, cfg.rerankSiliconModel || 'BAAI/bge-reranker-v2-m3', queryText, docsText, signal));
    return out;
  }

  const headers = ctx().getRequestHeaders();
  const docsPayload = candidates.map((c, index) => ({ text: c.text, index, hash: c.hash }));

  if (cfg.rerankChannelId.startsWith('vault:')) {
    const entryId = cfg.rerankChannelId.slice('vault:'.length).trim();
    const entry = auxiliaryApiEntries.value.find((x) => x.mode === 'rerank' && (x.id === entryId || x.nativeProfileId === entryId));
    if (!entry) return out;
    const key = entry.url ? await readApiEntryKey(entry, signal) : '';
    const res = await fetch('/api/vector/rerank', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source: entry.source || 'custom',
        model: entry.model || '',
        query: queryText,
        documents: docsPayload,
        topK: candidates.length,
        ...(entry.url ? { reverse_proxy: entry.url, proxy_password: key, apiUrl: entry.url, apiKey: key } : {}),
        ...(!entry.url && entry.secretId ? { secret_id: entry.secretId } : {}),
      }),
      signal,
    });
    if (!res.ok) return out;
    const arr = (await res.json()) as Array<{ index?: number; relevance_score?: number }>;
    apply(
      (Array.isArray(arr) ? arr : [])
        .filter((r) => typeof r.index === 'number')
        .map((r) => ({ index: r.index as number, score: normalizeRerankRelevanceScore(r.relevance_score) })),
    );
    return out;
  }

  // custom-rerank：留空时共用自定义向量的地址与 Key，浏览器直连 /rerank
  const rawUrl = (cfg.rerankCustomUrl || cfg.vectorCustomUrl).trim();
  if (!rawUrl) return out;
  const baseUrl = normalizeOpenAiBaseUrl(rawUrl);
  const url = baseUrl.endsWith('/rerank') ? baseUrl : `${baseUrl.replace(/\/+$/, '')}/rerank`;
  apply(
    await postRerank(
      url,
      (cfg.rerankCustomKey || cfg.vectorCustomKey).trim(),
      (cfg.rerankCustomModel || 'BAAI/bge-reranker-v2-m3').trim(),
      queryText,
      docsText,
      signal,
    ),
  );
  return out;
}

interface SemanticQueryBundle {
  key: string;
  filterFingerprint: string;
  chatKey: string;
  /** 旧 → 新的查询分段（上上条玩家、上一条 AI、本轮玩家） */
  segments: string[];
  latestUser: string;
  rerankQuery: string;
}

interface SemanticRecallResult {
  key: string;
  filterFingerprint: string;
  chatKey: string;
  latestUser: string;
  scores: Map<string, number>;
  complete: boolean;
  docs: StarMemVectorDoc[];
  debug: StarMemRecallDebug;
}

let activeSemanticResult: SemanticRecallResult | null = null;
let semanticInflight: { key: string; controller: AbortController; promise: Promise<SemanticRecallResult | null> } | null = null;

function vectorConfigFingerprint(cfg: StarMemConfig): string {
  const vaultDetail = cfg.vectorChannelId.startsWith('vault:')
    ? (() => {
        const entryId = cfg.vectorChannelId.slice('vault:'.length).trim();
        const entry = auxiliaryApiEntries.value.find(
          (x) => x.mode === 'embed' && (x.id === entryId || x.nativeProfileId === entryId),
        );
        return entry ? `${entry.source}:${entry.model}:${entry.url}:${entry.workersAccountId ?? ''}` : '';
      })()
    : '';
  return [
    cfg.vectorChannelId,
    vaultDetail,
    cfg.vectorSiliconSite,
    cfg.vectorSiliconModel,
    cfg.vectorCustomUrl,
    cfg.vectorCustomModel,
    cfg.rerankEnabled
      ? `${cfg.rerankChannelId}:${cfg.rerankSiliconModel}:${cfg.rerankCustomUrl}:${cfg.rerankCustomModel}`
      : 'norr',
    cfg.vectorIndexRawText ? 'raw' : 'noraw',
    cfg.rawUnknownPresencePolicy,
    cfg.vectorQueryRewrite ? 'rw' : 'norw',
    cfg.conditionalRecall ? 'conditional':'always',
    cfg.decisionsRecall ? 'decisions':'chat',
    computeStarMemVectorHash(JSON.stringify([cfg.queryInstruction,cfg.recallInstruction,cfg.systemTemplates.queryInstruction,cfg.systemTemplates.recallInstruction])),
    cfg.llmRecallEnabled
      ? `llm:${resolveEffectiveLlmRecallChannelId(cfg)}:${cfg.llmRecallCandidateLimit}`
      : 'nollm',
  ].join(',');
}

function useSceneVectorFilter(cfg: StarMemConfig): boolean {
  const host = (globalThis as Any).__ASTRA_HOST__;
  return cfg.vectorEnabled && host?.isAstraHost === true && host.hasCapability('vector-eligible-hashes');
}

// 同一楼重新生成时，改过档案或在场人物就不能复用上次的候选名单。
function semanticFilterFingerprint(cfg = getStarMemConfig(), archive = starMemActiveArchive.value): string {
  const filter = activeFilterFingerprint(cfg);
  if (cfg.strictPov && archive) return JSON.stringify(['pov', filter, archive.revision, archive.updatedAt, archive.stage.present, ctx().name1, currentCardDisplayName()]);
  if (!archive || !useSceneVectorFilter(cfg)) return filter;
  return JSON.stringify([filter, archive.updatedAt, archive.stage.present, ctx().name1, currentCardDisplayName()]);
}

/** 从聊天末尾取「上上条玩家 + 上一条 AI + 本轮玩家」三段，作为分段加权查询。 */
function buildSemanticQueryBundle(chat: Any[], archive: StarMemArchive): SemanticQueryBundle | null {
  const cfg = getStarMemConfig();
  const rules = getActiveStarMemFilter(cfg);
  const filterFingerprint = semanticFilterFingerprint(cfg, archive);
  const usable = (m: Any) => m && !isMessageOmittedForStarMem(m) && !(m.is_system && m[STN_MEM_HIDDEN_KEY] !== true);
  let u = -1;
  for (let i = chat.length - 1; i >= 0; i--) {
    if (chat[i]?.is_user && usable(chat[i])) {
      u = i;
      break;
    }
  }
  if (u < 0) return null;
  const latestUser = cleanChatMessageBody(chat[u].mes, true, cfg, rules, true).trim();
  if (!latestUser) return null;
  let aiText = '';
  let j = u - 1;
  for (; j >= 0; j--) {
    const m = chat[j];
    if (usable(m) && !m.is_user) {
      aiText = cleanChatMessageBody(m.mes, false, cfg, rules, true).trim();
      if (aiText) break;
    }
  }
  let prevUser = '';
  for (let k = j - 1; k >= 0; k--) {
    const m = chat[k];
    if (usable(m) && m.is_user) {
      prevUser = cleanChatMessageBody(m.mes, true, cfg, rules, true).trim();
      if (prevUser) break;
    }
  }
  const segments = [prevUser.slice(-300), aiText.slice(-700), latestUser.slice(-600)].filter(Boolean);
  const situation = cfg.summaryOnlyMode || cfg.strictPov ? '' : archive.stage.situation;
  const rerankQuery = `${latestUser.slice(-400)}${situation ? `\n（当前情境：${situation.slice(0, 120)}）` : ''}`;
  const key = [
    archive.chatKey,
    u,
    computeStarMemVectorHash(segments.join('\u0001')),
    archive.lastRecordedFloor,
    vectorConfigFingerprint(cfg),
    filterFingerprint,
  ].join('|');
  return { key, filterFingerprint, chatKey: archive.chatKey, segments, latestUser, rerankQuery };
}

/** 可选：发送前先让副模型补一组检索关键词（不借用主模型，避免和正文抢连接）。 */
async function rewriteSemanticKeywords(cfg: StarMemConfig, bundle: SemanticQueryBundle, signal: AbortSignal): Promise<string[]> {
  if (!cfg.vectorQueryRewrite || starMemUsesMainModel(cfg.channelId)) return [];
  const msgs: Array<{ role: 'system' | 'user'; content: string }> = [
    {
      role: 'system',
      content:
        QUERY_SYSTEM_PROMPT,
    },
    { role: 'user', content: bundle.segments.map((s, i) => `【片段${i + 1}】${s}`).join('\n') },
  ];
  const raw = await dispatchScribeRequest(cfg.channelId, msgs, signal, '扩展检索词');
  const m = /<keywords[^>]*>([\s\S]*?)<\/\s*keywords\s*>/i.exec(String(raw ?? ''));
  return (m?.[1] ?? '')
    .split(/[，,、\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 20)
    .slice(0, 12);
}

function computeLocalAlgoRecallDebug(
  archive: StarMemArchive,
  chatList: Any[],
  latestUser: string,
  fallbackReason = '',
): StarMemRecallDebug | null {
  if (!latestUser.trim() || !hasAnyStarMemContent(archive)) return null;
  const cfg = getStarMemConfig();
  const c = ctx();
  const userName = String(c?.name1 || '玩家');
  const docs = currentStarMemVectorDocs(archive).filter((d) => d.kind !== 'raw');
  const eligible = filterStarMemVectorDocsForScene(
    archive,
    docs,
    {
      userName,
      mainCharName: currentCardDisplayName(),
      latestUserInput: latestUser,
    },
    { rawUnknownPresencePolicy: cfg.rawUnknownPresencePolicy },
  );
  if (eligible.length === 0) return null;
  const recentTurns = extractRecentAlgoTurnsFromChat(chatList, latestUser);
  const algoRes = runStarMemHybridAlgoRecall({
    archive,
    docs: eligible,
    currentInput: latestUser,
    recentTurns,
    locationHint: cfg.summaryOnlyMode ? '' : archive.stage.location,
    situationHint: cfg.summaryOnlyMode ? '' : archive.stage.situation,
    excludeNames: userName ? [cleanCharacterName(userName)] : [],
    topK: historyLimit(latestUser, cfg.vectorRecallTopK, cfg.expandHistory),
    minScore: cfg.vectorMinScore,
  });
  const tags = [...algoRes.matchedEntities, ...algoRes.matchedConcepts].slice(0, 8);
  return {
    at: new Date().toISOString(),
    mode: fallbackReason ? 'fallback' : 'algo',
    reason: fallbackReason,
    ms: algoRes.elapsedMs,
    segments: recentTurns.length + 1,
    keywords: tags,
    rerankApplied: false,
    complete: true,
    hits: algoRes.hits.map((h) => ({
      docKey: h.docKey,
      kind: h.kind,
      floor: h.floor,
      preview: summarizeStarMemDocPlainText(h.preview, 76),
      vec: 0,
      algo: h.finalScore,
      channels: h.channels,
      final: h.finalScore,
    })),
  };
}

async function runSemanticRecall(
  archive: StarMemArchive,
  bundle: SemanticQueryBundle,
  signal: AbortSignal,
): Promise<SemanticRecallResult> {
  const started = Date.now();
  const cfg = getStarMemConfig();
  const topK = historyLimit(bundle.latestUser, cfg.vectorRecallTopK, cfg.expandHistory);
  const c = ctx();
  const docs = currentStarMemVectorDocs(archive);
  const userName = String(c?.name1 || '玩家');
  const scene = {
    userName,
    mainCharName: currentCardDisplayName(),
    latestUserInput: bundle.latestUser,
  };
  const eligible = filterStarMemVectorDocsForScene(archive, docs, scene, {
    rawUnknownPresencePolicy: cfg.rawUnknownPresencePolicy,
  });

  // 先同步跑完 <2ms 的零 LLM 五通道混合算法，以便与向量/重排做双擎校准融合
  const recentTurns: StarMemAlgoQueryTurn[] = bundle.segments
    .slice(0, -1)
    .map((text, idx, arr) => ({ role: idx === arr.length - 1 ? 'assistant' : 'user', text }));
  const algoRes = cfg.algoRecallEnabled
    ? runStarMemHybridAlgoRecall({
        archive,
        // 本地算法只检索结构化档案；原文切片只由外部语义向量打分
        docs: eligible.filter((d) => d.kind !== 'raw'),
        currentInput: bundle.latestUser,
        recentTurns,
        locationHint: cfg.summaryOnlyMode ? '' : archive.stage.location,
        situationHint: cfg.summaryOnlyMode ? '' : archive.stage.situation,
        excludeNames: userName ? [cleanCharacterName(userName)] : [],
        topK,
        expandHistory: cfg.expandHistory,
        minScore: cfg.vectorMinScore,
      })
    : null;
  const algoHitByKey = new Map((algoRes?.hits ?? []).map((h) => [h.docKey, h]));

  const vecScores = new Map<string, number>();
  let rerankScores = new Map<string, number>();
  let vectorApplied = false;
  let complete = false;
  let keywords: string[] = [];
  const partialNotes: string[] = [];

  // 第 1 阶段（可选）：外部语义向量（Embedding）+ Rerank 全库跨措辞大海捞针
  if (cfg.vectorEnabled) {
    try {
      const backend = await resolveStarMemVectorBackend(cfg, signal);
      keywords = !cfg.llmRecallEnabled
        ? await rewriteSemanticKeywords(cfg, bundle, signal).catch(() => [] as string[])
        : [];

      if (backend.kind === 'direct-openai') {
        const texts = [...bundle.segments, ...(keywords.length > 0 ? [keywords.join('，')] : [])];
        const vecs = await fetchDirectOpenAiEmbeddings(backend.baseUrl, backend.apiKey, backend.model, texts, signal);
        let weights = computeQuerySegmentWeights(bundle.segments.map((s) => s.length));
        if (keywords.length > 0) weights = [...weights.map((w) => w * 0.8), 0.2];
        const queryVec = combineWeightedQueryVectors(vecs, weights);
        const account = await memoryAccount();
        const candidates = account ? eligible : docs;
        const byHashScore = account
          ? new Map((await memoryRequest<{ scores: [number, number][] }>(account, 'query', {
              collectionId: buildStarMemVectorCollectionId(archive.chatKey, backend.scopeKey),
              hashes: candidates.map(d => d.hash), vector: queryVec,
            }, signal)).scores)
          : await scoreAllLocalVectors(archive.chatKey, backend.scopeKey, queryVec);
        let covered = 0;
        for (const d of candidates) {
          const s = byHashScore.get(d.hash);
          if (typeof s === 'number') {
            vecScores.set(d.docKey, s);
            covered++;
          }
        }
        complete = candidates.length > 0 && covered / candidates.length >= 0.9;
      } else {
        const scoped = useSceneVectorFilter(cfg);
        const byHash = new Map((scoped ? eligible : docs).map(d => [d.hash, d.docKey]));
        const res = await fetch('/api/vector/query', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify({
            collectionId: buildStarMemVectorCollectionId(archive.chatKey, backend.scopeKey),
            searchText: [bundle.latestUser, ...keywords].join(' '),
            topK: Math.max(40, Math.min(128, topK * 2)),
            threshold: 0.2,
            eligibleHashes: scoped ? [...byHash.keys()] : undefined,
            ...backend.bodyBase,
          }),
          signal,
        });
        if (!res.ok) throw new Error(`向量查询失败 (${res.status})`);
        const json = (await res.json()) as { metadata?: Array<{ hash?: number; docKey?: string; score?: number }> };
        for (const m of Array.isArray(json?.metadata) ? json.metadata : []) {
          const mapped = byHash.get(Number(m?.hash));
          const docKey = !cfg.strictPov && !scoped && typeof m?.docKey === 'string' && m.docKey ? m.docKey : mapped;
          if (docKey) vecScores.set(docKey, Number(m?.score) || 0);
        }
      }
      vectorApplied = true;

      if (cfg.rerankEnabled && !signal.aborted) {
        const rerankPoolCap = Math.max(24, Math.min(64, topK * 2));
        const pool = eligible
          .map((d) => ({ d, s: vecScores.get(d.docKey) ?? 0 }))
          .filter((x) => x.s >= 0.25)
          .sort((a, b) => b.s - a.s)
          .slice(0, rerankPoolCap)
          .map((x) => ({ docKey: x.d.docKey, hash: x.d.hash, text: x.d.text }));
        rerankScores = await runStarMemRerank(cfg, bundle.rerankQuery, pool, signal).catch(() => new Map<string, number>());
      }
    } catch (vecErr) {
      if (!cfg.llmRecallEnabled) throw vecErr;
      partialNotes.push(`向量接口异常已降级由 LLM 接管（${humanizeVectorError(vecErr).slice(0, 46)}）`);
    }
  }

  const vecFinalScores = new Map(vecScores);
  if (rerankScores.size > 0) {
    for (const [k, v] of vecFinalScores) {
      const r = rerankScores.get(k);
      vecFinalScores.set(k, typeof r === 'number' ? r * 0.75 + v * 0.25 : v * 0.8);
    }
  }

  let fusedScores: Map<string, number> =
    vectorApplied && algoRes && algoRes.scores.size > 0
      ? fuseAlgoAndVectorScores(algoRes.scores, vecFinalScores)
      : vectorApplied
        ? vecFinalScores
        : algoRes
          ? new Map(algoRes.scores)
          : new Map();

  // 第 2 阶段（可选）：副模型 LLM 智能语境终审精挑（支持免向量独立运行，也支持对向量+本地候选池做语境精挑去噪）
  let llmApplied = false;
  let llmExplicitNone = false;
  let llmModelLabel = '';
  let llmRankByDocKey = new Map<string, number>();

  const ranked=[...fusedScores.values()].sort((a,b)=>b-a);
  const confident=(algoRes?.isChitchat || (ranked.length>0 && ranked[0]!>=Math.max(0.75,cfg.vectorMinScore) &&
    ranked[0]!-(ranked[1]??0)>=0.15)) && !asksForHistory(bundle.latestUser);
  if(cfg.llmRecallEnabled && cfg.conditionalRecall && confident) {
    partialNotes.push('本地或向量命中明确，跳过副模型精挑');
    complete=true;
  } else if (cfg.llmRecallEnabled && !signal.aborted) {
    const llmChan = resolveEffectiveLlmRecallChannelId(cfg);
    if (!llmChan) {
      if (!vectorApplied && !algoRes) {
        throw new Error('副模型 LLM 召回需要先配置独立副 API（避免与主模型争抢同一酒馆连接）');
      }
      partialNotes.push('尚未配置独立副 API，LLM 召回已自动跳过');
    } else if (eligible.length > 0) {
      try {
        const catalog = buildStarMemLlmRecallCatalog({
          eligibleDocs: eligible,
          algoScores: algoRes?.scores,
          vectorScores: vectorApplied ? vecFinalScores : undefined,
          limit: cfg.llmRecallCandidateLimit,
          presentNames: archive.stage.present,
        });
        if (catalog.lines.length > 0) {
          const llmMsgs = buildStarMemLlmRecallMessages({
            catalogLines: catalog.lines,
            segments: bundle.segments,
            stageHint: cfg.summaryOnlyMode || cfg.strictPov
              ? undefined
              : {
                  time: [archive.stage.date, archive.stage.time].filter(Boolean).join(' '),
                  location: archive.stage.location,
                  present: archive.stage.present,
                  situation: archive.stage.situation,
                },
            topK: Math.max(1, topK),
          });
          const llmSig = timeoutSignal(Math.max(5500, cfg.vectorTimeoutMs + 4000), signal) ?? signal;
          const rawReply = cfg.decisionsRecall
            ? await decideRecall(llmChan,catalog.lines,bundle.segments,llmSig)
            : await dispatchScribeRequest(llmChan, llmMsgs, llmSig, 'LLM 召回');
          const parsed = parseStarMemLlmRecallResponse(
            rawReply,
            catalog.idToDocKey,
            Math.max(1, topK),
          );
          if (!parsed.parsedValid) {
            throw new Error('副模型未返回可识别的 <pick> 编号');
          }
          const multi = fuseStarMemMultiEngineScores({
            baseScores: fusedScores,
            catalogDocKeys: catalog.catalogKeySet,
            llmPickedDocKeys: parsed.pickedDocKeys,
            llmExplicitNone: parsed.explicitNone,
            minScore: cfg.vectorMinScore,
          });
          fusedScores = multi.scores;
          llmRankByDocKey = multi.llmRankByDocKey;
          llmApplied = true;
          llmExplicitNone = parsed.explicitNone;
          llmModelLabel = getActiveStarMemLlmRecallModelLabel(cfg);
          complete = true;
        }
      } catch (llmErr) {
        if (!vectorApplied && (!algoRes || algoRes.scores.size === 0)) {
          throw llmErr;
        }
        partialNotes.push(`副模型召回未完成（${humanizeVectorError(llmErr).slice(0, 44)}），已由${vectorApplied ? '向量+本地' : '本地算法'}兜底`);
      }
    }
  }

  const hits: StarMemRecallDebugHit[] = eligible
    .filter((d) => (fusedScores.get(d.docKey) ?? 0) > 0.05)
    .map((d) => {
      const aScore = algoRes?.scores.get(d.docKey);
      const aHit = algoHitByKey.get(d.docKey);
      const lRank = llmRankByDocKey.get(d.docKey);
      return {
        docKey: d.docKey,
        kind: d.kind,
        floor: d.floor,
        preview: summarizeStarMemDocPlainText(d.text, 76),
        vec: vecScores.get(d.docKey) ?? 0,
        ...(typeof aScore === 'number' ? { algo: aScore } : {}),
        ...(aHit?.channels ? { channels: aHit.channels } : {}),
        ...(rerankScores.has(d.docKey) ? { rerank: rerankScores.get(d.docKey)! } : {}),
        ...(typeof lRank === 'number' ? { llmRank: lRank } : {}),
        final: fusedScores.get(d.docKey) ?? 0,
      };
    })
    .sort((a, b) => b.final - a.final)
    .slice(0, Math.max(12, topK));

  const mergedKeywords = [
    ...keywords,
    ...(algoRes ? [...algoRes.matchedEntities, ...algoRes.matchedConcepts] : []),
  ].filter((v, idx, arr) => v && arr.indexOf(v) === idx).slice(0, 12);

  const debugMode: StarMemRecallDebug['mode'] =
    llmApplied && vectorApplied
      ? 'tri-hybrid'
      : llmApplied && algoRes
        ? 'llm-hybrid'
        : llmApplied
          ? 'llm'
          : vectorApplied && algoRes
            ? 'hybrid'
            : vectorApplied
              ? 'vector'
              : 'algo';

  return {
    key: bundle.key,
    filterFingerprint: bundle.filterFingerprint,
    chatKey: archive.chatKey,
    latestUser: bundle.latestUser,
    scores: fusedScores,
    complete,
    docs,
    debug: {
      at: new Date().toISOString(),
      mode: debugMode,
      reason: partialNotes.join('；'),
      ms: Date.now() - started,
      segments: bundle.segments.length,
      keywords: mergedKeywords,
      rerankApplied: rerankScores.size > 0,
      llmApplied,
      ...(llmModelLabel ? { llmModel: llmModelLabel } : {}),
      ...(llmExplicitNone ? { llmExplicitNone: true } : {}),
      complete,
      hits,
    },
  };
}

/** 发起（或复用进行中的）一次语义召回；结果会留给同一轮的重新生成 / 翻页复用。 */
function startSemanticRecall(archive: StarMemArchive, bundle: SemanticQueryBundle): Promise<SemanticRecallResult | null> {
  if (activeSemanticResult && activeSemanticResult.key === bundle.key) return Promise.resolve(activeSemanticResult);
  if (semanticInflight && semanticInflight.key === bundle.key) return semanticInflight.promise;
  const cfg = getStarMemConfig();
  const hardMs = cfg.vectorTimeoutMs + (cfg.llmRecallEnabled ? 8500 : cfg.vectorQueryRewrite ? 9000 : 5000);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), hardMs);
  const startedEpoch = filterEpoch;
  const staleFilter = () => startedEpoch !== filterEpoch || bundle.filterFingerprint !== semanticFilterFingerprint() || bundle.chatKey !== currentStarMemChatKey();
  const promise = runSemanticRecall(archive, bundle, ctrl.signal)
    .then((res) => {
      if (staleFilter()) return null;
      activeSemanticResult = res;
      semanticFailure = null;
      bumpStarMem();
      return res;
    })
    .catch((err) => {
      if (staleFilter()) return null;
      const msg = humanizeVectorError(err);
      const hostChat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
      const algoFallback = cfg.algoRecallEnabled
        ? computeLocalAlgoRecallDebug(
            archive,
            hostChat,
            bundle.latestUser,
            `${msg.slice(0, 72)}，本轮已由本地五通道混合算法召回兜底`,
          )
        : null;
      semanticFailure = { bundleKey: bundle.key, debug: algoFallback ?? {
        at: new Date().toISOString(),
        mode: 'fallback',
        reason: `${msg.slice(0, 80)}，本轮已回退字面检索`,
        ms: 0,
        segments: bundle.segments.length,
        keywords: [],
        rerankApplied: false,
        complete: false,
        hits: [],
      }};
      bumpStarMem();
      return null;
    })
    .finally(() => {
      clearTimeout(timer);
      if (semanticInflight?.controller === ctrl) semanticInflight = null;
    });
  semanticInflight = { key: bundle.key, controller: ctrl, promise };
  return promise;
}

function isChatWithinVisibleContextForVectorSkip(chatList: Any[], archive: StarMemArchive, cfg: StarMemConfig): boolean {
  const checkBound = Math.min(chatList.length - 1, archive.lastRecordedFloor);
  let hasHiddenDialogueFloors = false;
  for (let i = 1; i <= checkBound; i++) {
    const m = chatList[i];
    if (m?.is_system && !isMessageOmittedForStarMem(m) && String(m?.mes ?? '').trim()) {
      hasHiddenDialogueFloors = true;
      break;
    }
  }
  return shouldSkipExternalVectorRecall({
    totalFloors: chatList.length,
    keepVisibleFloors: cfg.recordEngine === 'classic-summary' ? cfg.classicKeepFullFloors : cfg.keepVisibleFloors,
    hasHiddenDialogueFloors,
    chapterCount: archive.chapters.length,
  });
}

/** 玩家点发送后立刻在后台开算（不等拦截器），拦截器再按剩余时间认领结果。 */
export function prefetchStarMemSemanticRecall(): void {
  const cfg = getStarMemConfig();
  const archive = starMemActiveArchive.value;
  if (cfg.recordEngine !== 'classic-summary' && !cfg.moduleSend.recall) return;
  if ((!cfg.vectorEnabled && !cfg.llmRecallEnabled) || !archive || !isStarMemActiveNow() || !hasAnyStarMemContent(archive)) return;
  const chat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
  if (isChatWithinVisibleContextForVectorSkip(chat, archive, cfg)) return;
  const bundle = buildSemanticQueryBundle(chat, archive);
  if (bundle) void startSemanticRecall(archive, bundle);
}

/** 一键实弹测试副模型 LLM 召回连通性与 `<pick>` 解析延迟 */
export async function testStarMemLlmRecallNow(): Promise<boolean> {
  const cfg = getStarMemConfig();
  const llmChan = resolveEffectiveLlmRecallChannelId(cfg);
  if (!llmChan) {
    starMemLlmRecallStatus.value = '请先为星忆或 LLM 召回选择一个独立副 API 渠道';
    starMemLlmRecallHealth.value = 'error';
    toast('warning', 'LLM 召回需要配置独立副 API（避免发送前与主回复抢同一酒馆主连接）', MEMORY_NAME);
    bumpStarMem();
    return false;
  }

  starMemLlmRecallBusy.value = true;
  bumpStarMem();
  const started = Date.now();
  try {
    const sig = timeoutSignal(15_000) ?? new AbortController().signal;
    const idMap = new Map<string, string>([
      ['M1', 'tl:1'],
      ['M2', 'tl:2'],
    ]);
    const example = {
      catalogLines: [
        '[M1] #12 [事件] 食堂中午供应红烧排骨与紫菜汤',
        '[M2] #34 [事件] 林雾在暴雨夜把档案室备用铜钥匙塞进主角大衣口袋，叮嘱绝不能弄丢',
      ],
      segments: ['主角摸了摸大衣口袋里冰凉的铜制品，走到档案室门前停下脚步。'],
      topK: 2,
    };
    const raw = cfg.decisionsRecall ? await decideRecall(llmChan,example.catalogLines,example.segments,sig)
      : await dispatchScribeRequest(llmChan, buildStarMemLlmRecallMessages(example), sig, '连接测试');
    const parsed = parseStarMemLlmRecallResponse(raw, idMap, 2);
    if (!parsed.parsedValid || !parsed.pickedDocKeys.includes('tl:2')) {
      throw new Error(`模型返回未命中预期条目（${String(raw ?? '').trim().slice(0, 60) || '空响应'}）`);
    }
    const costMs = Date.now() - started;
    const modelLbl = getActiveStarMemLlmRecallModelLabel(cfg);
    starMemLlmRecallStatus.value = `已连通 · ${modelLbl} · ${costMs}ms`;
    starMemLlmRecallHealth.value = 'ok';
    toast('success', `LLM 召回测试通过（${modelLbl}，耗时 ${costMs}ms）`, MEMORY_NAME);
    return true;
  } catch (err) {
    const msg = humanizeVectorError(err);
    starMemLlmRecallStatus.value = `测试失败：${msg}`;
    starMemLlmRecallHealth.value = 'error';
    toast('error', `LLM 召回测试失败：${msg}`, MEMORY_NAME);
    return false;
  } finally {
    starMemLlmRecallBusy.value = false;
    bumpStarMem();
  }
}

export async function testStarMemVectorConnectionNow(): Promise<boolean> {
  const cfg = getStarMemConfig();
  starMemVectorBusy.value = true;
  bumpStarMem();
  const started = Date.now();
  try {
    const sig = timeoutSignal(12_000);
    const backend = await resolveStarMemVectorBackend(cfg, sig);
    let dimInfo = '';
    if (backend.kind === 'direct-openai') {
      const vecs = await fetchDirectOpenAiEmbeddings(backend.baseUrl, backend.apiKey, backend.model, ['星忆向量连通性测试'], sig);
      const siteTag =
        cfg.vectorChannelId === 'siliconflow' ? (backend.baseUrl.includes('.com/') ? '国际站 · ' : '国内站 · ') : '';
      dimInfo = `${siteTag}${vecs[0]?.length ?? 0} 维`;
    } else {
      const res = await fetch('/api/vector/test', {
        method: 'POST',
        headers: ctx().getRequestHeaders(),
        body: JSON.stringify(backend.bodyBase),
        signal: sig,
      }).catch(() => null);
      if (res && res.ok) {
        const data = (await res.json().catch(() => ({}))) as { dimensions?: number };
        dimInfo = data.dimensions ? `${data.dimensions} 维` : '服务端已响应';
      } else {
        const listRes = await fetch('/api/vector/list', {
          method: 'POST',
          headers: ctx().getRequestHeaders(),
          body: JSON.stringify({ collectionId: 'stn_mem_ping_probe', ...backend.bodyBase }),
          signal: sig,
        });
        if (!listRes.ok) {
          const errTxt = await listRes.text().catch(() => '');
          throw new Error(`服务端向量接口返回 ${listRes.status}${errTxt ? `：${errTxt.slice(0, 100)}` : ''}`);
        }
        dimInfo = '向量服务可用';
      }
    }

    let rerankInfo = '';
    if (cfg.rerankEnabled) {
      let rr = new Map<string, number>();
      try {
        rr = await runStarMemRerank(
          cfg,
          '雨夜借出钥匙',
          [
            { docKey: 't1', hash: 101, text: '林雾在暴雨夜把档案室备用钥匙递给同伴' },
            { docKey: 't2', hash: 102, text: '食堂中午供应红烧排骨与例汤' },
          ],
          sig,
        );
      } catch (err) {
        throw new Error(`向量接口正常，重排请求失败：${humanizeVectorError(err)}`);
      }
      if (rr.size === 0) throw new Error('向量接口正常，但重排未返回有效结果，请检查重排模型配置');
      rerankInfo = ' · 重排可用';
    }

    const costMs = Date.now() - started;
    starMemVectorStatus.value = `已连通 · ${dimInfo}${rerankInfo} · ${costMs}ms`;
    starMemVectorHealth.value = 'ok';
    toast('success', `向量测试通过：${dimInfo}${rerankInfo}（耗时 ${costMs}ms）`, MEMORY_NAME);
    return true;
  } catch (err) {
    const msg = humanizeVectorError(err);
    starMemVectorStatus.value = `连接失败：${msg}`;
    starMemVectorHealth.value = 'error';
    toast('error', `向量连接测试失败：${msg}`, MEMORY_NAME);
    return false;
  } finally {
    starMemVectorBusy.value = false;
    bumpStarMem();
  }
}

export async function rebuildCurrentStarMemVectorsNow(): Promise<boolean> {
  activeSemanticResult = null;
  return syncStarMemVectorsNow(starMemActiveArchive.value, { forceRebuild: true, manualToast: true });
}

export interface ProtagonistWardrobeSyncPreview {
  personaId: string;
  personaDisplayName: string;
  userRecord: StarMemCharacterRecord;
  syncBlock: string;
  mergedDescription: string;
  defaultSnapshotName: string;
}

/** 将重复角色档案合并进目标角色本名，并把原称呼登记为目标角色别称。 */
export function mergeCurrentStarMemCharacters(sourceName: string, targetName: string): boolean {
  const cur = starMemActiveArchive.value;
  if (!cur) return false;
  const next = normalizeStarMemArchive(cur);
  const ok = mergeStarMemCharacterInto(next, sourceName, targetName);
  if (!ok) return false;
  void saveActiveStarMemArchive(next, { immediateServer: true });
  return true;
}

export function previewCurrentProtagonistWardrobeSync(): ProtagonistWardrobeSyncPreview | null {
  const archive = starMemActiveArchive.value;
  if (!archive) return null;
  const userClean = cleanCharacterName(String(ctx()?.name1 || '玩家'));
  if (!userClean) return null;
  const userRecord = archive.characters[userClean];
  if (!userRecord) return null;

  const pid = currentPersona();
  const pName = pid ? personaName(pid) : userClean;
  const baseDesc = pid ? personaDesc(pid) : '';
  const syncBlock = formatProtagonistWardrobeSyncBlock(userRecord, {
    cardName: archive.cardName || currentCardDisplayName(),
    lastRecordedFloor: archive.lastRecordedFloor,
  });
  const mergedDescription = mergeProtagonistSyncIntoPersonaDesc(baseDesc, syncBlock);
  const cardLabel = (archive.cardName || currentCardDisplayName() || '当前局').slice(0, 16);
  const defaultSnapshotName = `${cardLabel} · #${archive.lastRecordedFloor || 0}楼近况`;

  return {
    personaId: pid,
    personaDisplayName: pName,
    userRecord,
    syncBlock,
    mergedDescription,
    defaultSnapshotName,
  };
}

export function syncCurrentProtagonistToWardrobeSnapshot(
  opts: { snapshotName?: string; applyLive?: boolean } = {},
): boolean {
  const preview = previewCurrentProtagonistWardrobeSync();
  if (!preview) {
    toast('warning', '当前档案尚未生成主控角色记录，请先执行一次记忆记录', MEMORY_NAME);
    return false;
  }
  if (!preview.personaId) {
    toast('warning', '当前酒馆未选中生效的 User 人设，请先在人设衣柜选择一个基础人设', MEMORY_NAME);
    return false;
  }
  const snapName = (opts.snapshotName || preview.defaultSnapshotName).trim() || preview.defaultSnapshotName;
  return saveWeaverResultAsWardrobeSnapshot(
    preview.personaId,
    snapName,
    preview.mergedDescription,
    opts.applyLive !== false,
  );
}

export function prepareCurrentProtagonistForWeaver(): { personaId: string; requestText: string } | null {
  const archive = starMemActiveArchive.value;
  const preview = previewCurrentProtagonistWardrobeSync();
  if (!archive || !preview) {
    toast('warning', '当前档案尚未生成主控角色记录，请先执行一次记忆记录', MEMORY_NAME);
    return null;
  }
  const requestText = buildProtagonistWeaverRequest(preview.userRecord, {
    cardName: archive.cardName || currentCardDisplayName(),
    lastRecordedFloor: archive.lastRecordedFloor,
  });
  updateWeaverConfig(
    (prev) => ({
      ...prev,
      targetMode: 'user',
      userDraft: {
        ...prev.userDraft,
        request: requestText,
      },
    }),
    { flush: true },
  );
  return { personaId: preview.personaId, requestText };
}

// ------------------------------------------------ 5. 生成拦截钩子与宿主事件监听 ---

/**
 * 供 `stmThinkInterceptor` 在主对话生成前异步调用：
 * 1. 先同步写入纯本地字面检索的 `@Depth` 提示词保底（`<1ms`）；
 * 2. 「定稿晚一拍」模式下安排后台记录上一批（只能借用主模型时推迟到正文结束后）；
 * 3. 若已启用语义向量：认领发送时已提前开算的召回结果（重新生成 / 翻页直接复用上次结果），
 *    最多等 `vectorTimeoutMs`，超时就用字面检索发出，绝不卡发送。
 */
export async function interceptGenerationForStarMem(chatCopy: Any[], genType: string): Promise<void> {
  if (genType === 'quiet') return;
  const trackRecallReport = ['normal', 'regenerate', 'swipe', 'continue'].includes(genType);
  if (trackRecallReport) resetRecallReportDraft();
  const reportEpoch = recallReportEpoch;
  const reportChatKey = trackRecallReport ? currentStarMemChatKey() : '';
  const reportBeforeReply = reportChatKey ? latestRecallReplySignature() : '';
  cancelIdleStarMemDream();
  if (!isStarMemActiveNow()) {
    clearStarMemExtensionPrompts();
    syncStarMemHiddenFloors();
    return;
  }
  syncStarMemHiddenFloors();
  // 酒馆调用 generate_interceptor 时传入的 chatCopy 已预先滤除 is_system=true 隐藏楼层；
  // 判定是否存在隐藏旧楼与生成语义召回查询键必须优先对齐完整 ctx().chat，防止误判免调向量或与 MESSAGE_SENT 预取键错位双发请求
  const hostChat: Any[] = Array.isArray(ctx()?.chat) ? ctx().chat : [];
  const fullChat: Any[] = hostChat.length >= chatCopy.length && hostChat.length > 0 ? hostChat : chatCopy;
  const latestUser = latestUserInputFromChat(fullChat) || latestUserInputFromChat(chatCopy);
  syncStarMemExtensionPrompts(latestUser);

  const cfg = getStarMemConfig();
  if (cfg.recordEngine === 'classic-summary') {
    const pruned = pruneChatMessagesForClassicSummary(chatCopy, {
      tagName: cfg.classicSummaryTag,
      keepFullFloors: cfg.classicKeepFullFloors,
      isContinue: genType === 'continue',
      isOmitted: (m) => isMessageOmittedForStarMem(m),
    });
    if (pruned.prunedCount > 0 || pruned.savedChars > 0) {
      for (let i = 0; i < pruned.messages.length; i++) {
        chatCopy[i] = pruned.messages[i]!;
      }
    }
  } else if ((genType === 'normal' || genType === 'continue') && cfg.triggerMode === 'after-next-user') {
    if (starMemUsesMainModel(cfg.channelId)) {
      deferredUntilGenerationEnds = true;
    } else {
      setTimeout(() => {
        void runPendingStarMemAccounting({ isBeforeNewUserGeneration: true });
      }, 80);
    }
  }

  const emptyRecallReport = (reason: string): StarMemRecallDebug => ({
    at: '', mode: 'fallback', reason, ms: 0, segments: 0, keywords: [],
    rerankApplied: false, complete: true, hits: [],
  });
  const stageReport = (dbg: StarMemRecallDebug | null, userText: string) => {
    if (!reportChatKey || reportEpoch !== recallReportEpoch || currentStarMemChatKey() !== reportChatKey) return;
    lastRecallStage(reportChatKey, reportEpoch, reportBeforeReply, dbg ?? emptyRecallReport('本轮未找到可补充的历史记忆'),
      computeCurrentStarMemPreview(userText));
  };

  const archive = starMemActiveArchive.value;
  if (!archive || !hasAnyStarMemContent(archive)) {
    stageReport(emptyRecallReport('本轮尚无已记录的往事可查'), latestUser);
    return;
  }
  if (cfg.recordEngine !== 'classic-summary' && !cfg.moduleSend.recall) {
    stageReport(emptyRecallReport('模块发送已关闭本轮相关往事'), latestUser);
    return;
  }
  if (!cfg.vectorEnabled && !cfg.llmRecallEnabled) {
    stageReport(cfg.algoRecallEnabled ? computeLocalAlgoRecallDebug(archive, fullChat, latestUser)
      : emptyRecallReport('本轮未启用召回'), latestUser);
    return;
  }
  if (isChatWithinVisibleContextForVectorSkip(fullChat, archive, cfg)) {
    const algoInWin = cfg.algoRecallEnabled ? computeLocalAlgoRecallDebug(archive, fullChat, latestUser) : null;
    stageReport(
      algoInWin
        ? {
            ...algoInWin,
            mode: 'skipped',
            reason: '当前对话均在可见窗口内，已免调外部召回接口（仅执行本地 0ms 混合算法匹配）',
          }
        : {
            at: new Date().toISOString(),
            mode: 'skipped',
            reason: '当前对话均处于主模型可见上下文窗口内，自动免调外部向量与 LLM 召回接口',
            ms: 0,
            segments: 0,
            keywords: [],
            rerankApplied: false,
            complete: false,
            hits: [],
          },
      latestUser,
    );
    return;
  }
  const bundle = buildSemanticQueryBundle(fullChat, archive);
  if (!bundle) { stageReport(emptyRecallReport('本轮没有适合查询的输入'), latestUser); return; }

  if (activeSemanticResult && activeSemanticResult.key === bundle.key) {
    syncStarMemExtensionPrompts(latestUser);
    stageReport(
      { ...activeSemanticResult.debug, mode: 'cache', reason: '同一轮重新生成 / 翻页，直接复用上次召回', ms: 0 },
      latestUser,
    );
    return;
  }

  const waitMs =
    cfg.vectorTimeoutMs +
    (cfg.llmRecallEnabled ? 5500 : 0) +
    (cfg.vectorEnabled && cfg.vectorQueryRewrite && !cfg.llmRecallEnabled ? 5000 : 0);
  let waitTimer: ReturnType<typeof setTimeout> | null = null;
  const waitFilterEpoch = filterEpoch;
  const result = await Promise.race([
    startSemanticRecall(archive, bundle),
    new Promise<null>((resolve) => {
      waitTimer = setTimeout(() => resolve(null), waitMs);
    }),
  ]);
  if (waitTimer) clearTimeout(waitTimer);
  if (waitFilterEpoch !== filterEpoch || bundle.filterFingerprint !== semanticFilterFingerprint()) {
    syncStarMemExtensionPrompts();
    stageReport(emptyRecallReport('本轮检索条件已更新'), latestUser);
    return;
  }
  if (result) {
    syncStarMemExtensionPrompts(latestUser);
    stageReport(result.debug, latestUser);
  } else {
    const engineLabel = cfg.vectorEnabled && cfg.llmRecallEnabled ? '向量+LLM召回' : cfg.llmRecallEnabled ? '副模型LLM召回' : '外部向量';
    const timeoutReason = cfg.algoRecallEnabled
      ? `${engineLabel}超过 ${Math.round(waitMs / 100) / 10} 秒未返回，本轮已由本地五通道混合算法召回发出（后台结果留给重新生成复用）`
      : `超过 ${Math.round(waitMs / 100) / 10} 秒未返回，本轮已用字面检索发出（后台结果会留给重新生成复用）`;
    const algoTimeoutFallback = cfg.algoRecallEnabled
      ? computeLocalAlgoRecallDebug(archive, fullChat, latestUser, timeoutReason)
      : null;
    stageReport(
      (semanticFailure?.bundleKey === bundle.key ? semanticFailure.debug : null) ?? algoTimeoutFallback ?? {
        at: new Date().toISOString(),
        mode: 'fallback',
        reason: timeoutReason,
        ms: waitMs,
        segments: bundle.segments.length,
        keywords: [],
        rerankApplied: false,
        complete: false,
        hits: [],
      },
      latestUser,
    );
  }
}

let watchInstalled = false;

function registerStarMemMacros(c: Any): void {
  if (typeof c?.registerMacro !== 'function') return;
  try {
    c.registerMacro(
      'starmem_static',
      () => (isStarMemActiveNow() ? computeCurrentStarMemPreview().staticPrompt : ''),
      '星港·星忆：顶部长期周期冻结记忆块',
    );
    c.registerMacro(
      'starmem_state',
      () => (isStarMemActiveNow() ? computeCurrentStarMemPreview().statePrompt : ''),
      '星港·星忆：上次总结时的剧情与人物近况，默认放在已总结的聊天后面',
    );
    c.registerMacro(
      'starmem_recall',
      () => (isStarMemActiveNow() ? computeCurrentStarMemPreview().recallPrompt : ''),
      '星港·星忆：本轮发言按需触发的实时往事召回与提及离场人物块（无命中时为空）',
    );
    c.registerMacro(
      'starmem_dynamic',
      () => (isStarMemActiveNow() ? computeCurrentStarMemPreview().dynamicPrompt : ''),
      '星港·星忆：合并版现场、知情隔离与按需召回记忆块',
    );
    c.registerMacro(
      'starmem',
      () => {
        if (!isStarMemActiveNow()) return '';
        const built = computeCurrentStarMemPreview();
        return [built.staticPrompt, built.dynamicPrompt].filter(Boolean).join('\n\n');
      },
      '星港·星忆：完整五维记忆档案（长期冻结块 + 本轮现场召回块）',
    );
    c.registerMacro(
      'starmem_clock',
      () => {
        if (!isStarMemActiveNow()) return '';
        const cfg = getStarMemConfig();
        return cfg.storyClockEnabled ? resolveStoryClockPromptText(cfg) : '';
      },
      '星港·星忆：SJC 故事时间戳（<time-tracking>）指令块',
    );
  } catch (e) {
    console.warn('[StarMem] macro registration skipped', e);
  }
}

export function installStarMemRuntime(): void {
  if (watchInstalled) return;
  const c = ctx();
  const es = c?.eventSource;
  const et = c?.eventTypes;
  if (!es || !et) return;
  watchInstalled = true;

  installPromptReplay(es, et, () => {
    const host = ctx();
    const prefs = peekSettings();
    const cfg = normalizeStarMemConfig(prefs.starMem);
    const active = cfg.recordEngine === 'classic-summary' && host.getCurrentChatId?.()
      && isStarMemEffectiveForCard(cfg, currentCharacter()?.avatar ?? (host.groupId ? `group:${host.groupId}` : null));
    return {
      history: Array.isArray(host.chat) ? host.chat : undefined,
      classic: active ? {
        tagName: cfg.classicSummaryTag,
        keepFullFloors: cfg.classicKeepFullFloors,
        isOmitted: isMessageOmittedForStarMem,
      } : undefined,
      thinkTags: chatOption('thinkFold') && typeof host.messageFormatter?.addHook === 'function'
        ? effectiveThinkTags(prefs.thinkTags, host.powerUserSettings?.reasoning?.prefix) : undefined,
    };
  });

  registerStarMemMacros(c);

  // 暴露轻量只读公共桥接 API，方便卡片状态栏或其他脚本按需读取星忆舞台与纪要（不对外暴露无鉴权写接口）
  (globalThis as Any).StarMemAPI = {
    version: 1,
    isActive: () => isStarMemActiveNow(),
    getArchive: () => (starMemActiveArchive.value ? normalizeStarMemArchive(starMemActiveArchive.value) : null),
    getInjectionPreview: () => computeCurrentStarMemPreview(),
  };

  let chatArchive: Promise<StarMemArchive | null> = Promise.resolve(null);
  const loadIfActive = () => {
    if (isStarMemActiveNow()) {
      chatArchive = loadCurrentChatStarMemArchive();
      void restoreRecallReport();
    } else {
      // The memory workbench still loads an existing archive on demand.
      chatArchive = Promise.resolve(null);
      readyArchiveKey = '';
      pendingMerge.value = null;
      ++activeLoadToken;
      ++recallReportLoadVersion;
      starMemRecallDebug.value = null;
      starMemActiveArchive.value = null;
      clearStarMemExtensionPrompts();
    }
  };
  loadIfActive();
  es.on(et.CHAT_COMPLETION_PROMPT_READY ?? 'chat_completion_prompt_ready', observeRecallPromptReady);
  if (et.GENERATE_AFTER_COMBINE_PROMPTS) es.on(et.GENERATE_AFTER_COMBINE_PROMPTS, observeRecallPromptReady);
  starMemTick.subscribe(() => syncStarMemFloorControlsSoon(20));
  syncStarMemFloorControlsSoon(120);

  for (const evKey of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED']) {
    if (et[evKey]) es.on(et[evKey], () => syncStarMemFloorControlsSoon(40));
  }

  let observedFilterPreset = currentStarMemFilterPreset().key;
  let observedFilterCard = currentStarMemFilterCard().key;
  if (et.CHARACTER_RENAMED) es.on(et.CHARACTER_RENAMED, (oldAvatar: unknown, newAvatar: unknown) => {
    const cfg = getStarMemConfig();
    if (relinkStarMemFilterCard(cfg, oldAvatar, newAvatar) === cfg) return;
    updateStarMemConfig(p => relinkStarMemFilterCard(p, oldAvatar, newAvatar), {flush:true});
    observedFilterCard = currentStarMemFilterCard().key;
  });
  if (et.CHARACTER_DELETED) es.on(et.CHARACTER_DELETED, (event: Any) => {
    const key = starMemFilterCardKey(event?.character?.avatar);
    if (key && getStarMemConfig().filterBindings.some(b => b.key === key)) {
      updateStarMemConfig(p => bindStarMemFilter(p, key, null), {flush:true});
    }
  });
  const seamEvents = new Set([et.OAI_PRESET_CHANGED_AFTER, et.MAIN_API_CHANGED].filter(Boolean));
  for (const event of new Set(['OAI_PRESET_CHANGED_AFTER', 'PRESET_CHANGED', 'MAIN_API_CHANGED', 'SETTINGS_UPDATED'].map(k => et[k]).filter(Boolean))) {
    es.on(event, () => {
      const key = currentStarMemFilterPreset().key;
      const cardKey = currentStarMemFilterCard().key;
      if (key === observedFilterPreset && cardKey === observedFilterCard && !seamEvents.has(event)) return;
      const cfg = getStarMemConfig();
      const oldFilter = resolveStarMemFilter(cfg, observedFilterPreset, observedFilterCard);
      observedFilterCard = cardKey;
      observedFilterPreset = key;
      const filterChanged = starMemFilterFingerprint(oldFilter) !== activeFilterFingerprint(cfg);
      if (filterChanged) invalidateStarMemFilterRecall(cfg);
      if (filterChanged || seamEvents.has(event)) syncStarMemExtensionPrompts();
      bumpStarMem();
    });
  }

  if (et.CHAT_CHANGED) {
    es.on(et.CHAT_CHANGED, () => {
      // Loading the new chat already schedules its own vector sync. Never reindex the outgoing archive.
      observedFilterPreset = currentStarMemFilterPreset().key;
      observedFilterCard = currentStarMemFilterCard().key;
      starMemWork.value = null;
      cancelIdleStarMemDream();
      starMemLastError.value = '';
      classicScan.value = null;
      scanId++;
      deferredUntilGenerationEnds = false;
      starMemStaleFromFloor.value = null;
      activeSemanticResult = null;
      resetRecallReportDraft();
      semanticFailure = null;
      abortStarMemAccounting();
      abortStarMemVectorSync();
      loadIfActive();
      syncStarMemFloorControlsSoon(80);
    });
  }

  // 只有抢到离线回复的页面收到此事件。等本档读完，沿用原有进度和间隔。
  es.on('astra_offline_reply', async (message: Any) => {
    const text = message.mes;
    const key = currentStarMemChatKey();
    await chatArchive;
    if (!key || key !== readyArchiveKey || key !== currentStarMemChatKey() || ctx().chat.at(-1) !== message ||
        message.mes !== text || !message.extra?.astraOffline || isHostCurrentlyStreaming()) return;
    if (getStarMemConfig().triggerMode === 'immediate') {
      void runPendingStarMemAccounting({ isBeforeNewUserGeneration: false });
    }
  });

  // 玩家点发送后立刻开算语义召回，等生成拦截器走到时往往已经算完
  if (et.MESSAGE_SENT) {
    es.on(et.MESSAGE_SENT, () => {
      try {
        prefetchStarMemSemanticRecall();
      } catch { /* ignore */ }
    });
  }

  if (et.GENERATION_STARTED) {
    es.on(et.GENERATION_STARTED, () => {
      hostGenerating = true;
      cancelIdleStarMemDream();
    });
  }
  if (et.GENERATION_STOPPED) {
    es.on(et.GENERATION_STOPPED, () => {
      resetRecallReportDraft();
      hostGenerating = false;
    });
  }

  const syncLiveStoryClockFromChat = () => {
    const chatKey = currentStarMemChatKey();
    if (!chatKey || !isStarMemActiveNow()) return;
    const cur = starMemActiveArchive.value;
    if (!cur || cur.chatKey !== chatKey) return;
    const next = normalizeStarMemArchive(cur);
    if (applyFloorStoryTimesToArchive(next, collectCleanChatFloors({ includeHiddenFloors: true }))) {
      void saveActiveStarMemArchive(next);
    }
  };

  // 正文生成结束：即时提取本楼 SJC 时间戳更新舞台日期；补跑因「只能借用主模型」而推迟的记录；「回复完立即记录」模式在此触发
  const onAiReplySettled = () => {
    // Hosts without a final-prompt event can only confirm the prepared list, not delivery.
    commitRecallReport();
    hostGenerating = false;
    if (!isStarMemActiveNow()) return;
    const cfg = getStarMemConfig();
    if (cfg.recordEngine === 'classic-summary') {
      void syncCurrentChatClassicSummariesNow();
      return;
    }
    syncLiveStoryClockFromChat();
    if (deferredUntilGenerationEnds) {
      deferredUntilGenerationEnds = false;
      setTimeout(() => {
        void runPendingStarMemAccounting({ isBeforeNewUserGeneration: false });
      }, 800);
      return;
    }
    if (cfg.triggerMode === 'immediate') {
      setTimeout(() => {
        void runPendingStarMemAccounting({ isBeforeNewUserGeneration: false });
      }, 500);
    } else {
      scheduleIdleStarMemDream();
    }
  };
  if (et.GENERATION_ENDED) es.on(et.GENERATION_ENDED, onAiReplySettled);
  else if (et.MESSAGE_RECEIVED) es.on(et.MESSAGE_RECEIVED, onAiReplySettled);

  // 玩家对已记录楼层切换 Swipe 或编辑正文时：立即刷新动态召回提示词，并对已入档楼层提示可一键重修同步
  const onMessageContentMutated = (payload: unknown) => {
    if (getStarMemConfig().recordEngine === 'classic-summary') {
      void syncCurrentChatClassicSummariesNow();
      syncStarMemExtensionPrompts();
      return;
    }
    syncLiveStoryClockFromChat();
    syncStarMemExtensionPrompts();
    const cur = starMemActiveArchive.value;
    if (!cur || cur.chatKey !== currentStarMemChatKey() || !hasAnyStarMemContent(cur)) return;
    const rawId = typeof payload === 'number' ? payload : Number((payload as Any)?.mesId ?? (payload as Any)?.id ?? NaN);
    const mesId = Number.isFinite(rawId) && rawId >= 0 ? Math.floor(rawId) : currentMaxValidChatFloor();
    if (mesId <= cur.lastRecordedFloor) {
      starMemStaleFromFloor.value = starMemStaleFromFloor.value === null ? mesId : Math.min(starMemStaleFromFloor.value, mesId);
      bumpStarMem();
    }
  };
  if (et.MESSAGE_SWIPED) es.on(et.MESSAGE_SWIPED, onMessageContentMutated);
  if (et.MESSAGE_EDITED) es.on(et.MESSAGE_EDITED, onMessageContentMutated);

  // 玩家删楼后：停掉正在进行的记录，排队回滚超前的未来记忆，严防串档
  if (et.MESSAGE_DELETED) {
    es.on(et.MESSAGE_DELETED, () => {
      syncStarMemHiddenFloors();
      syncStarMemFloorControlsSoon(40);
      const cur = starMemActiveArchive.value;
      if (!cur || cur.chatKey !== currentStarMemChatKey()) return;
      if (getStarMemConfig().recordEngine === 'classic-summary') {
        void syncCurrentChatClassicSummariesNow();
        return;
      }
      if (starMemProcessedThrough(cur) <= currentMaxValidChatFloor() &&
          !cur.pendingGaps?.some(g => g.endFloor > currentMaxValidChatFloor()) && !isStarMemQueueBusy()) return;
      abortStarMemAccounting();
      void enqueueStarMemTask(async () => {
        const copy = freshActiveArchive(cur.chatKey);
        if (!copy) return;
        if (reconcileStarMemWithChatFloor(copy, currentMaxValidChatFloor())) {
          await saveActiveStarMemArchive(copy, { immediateServer: true });
        }
      });
    });
  }

  // 存档重命名：自动把本地与服务端记忆迁到新存档键
  if (et.CHAT_RENAMED) {
    es.on(et.CHAT_RENAMED, (payload: unknown) => {
      void (async () => {
        const d = (payload ?? {}) as { oldFileName?: unknown; newFileName?: unknown };
        const oldClean = String(d.oldFileName ?? '').replace(/\.jsonl$/i, '').trim();
        const newClean = String(d.newFileName ?? '').replace(/\.jsonl$/i, '').trim();
        if (!oldClean || !newClean || oldClean === newClean) return;
        const oldKey = makeChatNoteKey(currentChatOwnerTarget(oldClean));
        const newKey = makeChatNoteKey(currentChatOwnerTarget(newClean));
        if (!oldKey || !newKey) return;
        const oldFile = buildStarMemFileName(oldKey);
        const existing = (await idbGet<StarMemArchive>(`${IDB_PREFIX}${oldFile}`)) ?? (await fetchServerArchive(oldFile));
        if (!existing || existing.chatKey !== oldKey) return;
        if(await fetchServerArchive(buildStarMemFileName(newKey))!==null) {
          toast('warning','无法确认新名称下的档案为空，已保留原档。',MEMORY_NAME);
          return;
        }
        serverRevisions.set(newKey,null);
        const migrated = normalizeStarMemArchive({ ...existing, chatKey: newKey }, newKey, currentCardDisplayName());
        await saveActiveStarMemArchive(migrated, { immediateServer: true });
        await idbDel(`${IDB_PREFIX}${oldFile}`).catch(() => {});
      })();
    });
  }
}
