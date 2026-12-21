/**
 * 星撰 · 运行时引擎：
 * - 单卡分表 IndexedDB 草稿、星仔多轮会话线程与原生图片 Blob 持久化（刷新页面、手机切后台不丢稿不丢对话）；
 * - 从零建卡、从酒馆拉卡（连同绑定外部世界书与原图 PNG）、从外部导入 PNG / JSON；
 * - 星仔对话式写卡（严格只走星港副 API / 连接库，不偷用主聊天连接；支持多轮聊构思 + 一键出成品 -> 硬校验失败自动返修 1 次 -> 红绿对比逐块审阅）；
 * - 免建档模拟多轮试跑（纯内存拼装发送，不创建任何聊天记录文件）；
 * - 三方冲突比对与四路安全写回（封面替换 / 标量字段与开场白合并 / 外部或内嵌世界书同步 / 本卡正则落盘）。
 */

import { signal } from '@preact/signals';
import { WRITER_ASSISTANT_NAME } from '../../core/name';
import { estimateTokens } from '../../core/text';
import {
  applyCardDiffHunks,
  computeCardDiffHunks,
  setAllHunkDecisions,
  setHunkDecision,
  type CardDiffHunk,
  type DiffDecision,
} from '../../core/xingzhuan/cardDiff';
import {
  applyHabitatToDraft,
  compileEffectiveWorldEntries,
  computeDraftFingerprints,
  countGreetings,
  createBlankCardDraft,
  createBlankRegexRule,
  createBlankWorldEntry,
  detectThreeWayConflicts,
  draftWorldbookToStWorldInfo,
  normalizeCardToDraft,
  projectDraftToCardJson,
  regexRuleToNativePayload,
  worldEntryToCharacterBookEntry,
  type FieldConflictItem,
  type TrackedCardFieldKey,
  type XingZhuanDraft,
  type XingZhuanModuleId,
  type XingZhuanRegexRule,
  type XingZhuanWorldEntry,
} from '../../core/xingzhuan/cardModel';
import {
  buildPromptWindowFromThread,
  cleanDiscussReplyForBubble,
  compactXingZaiThreadIfNeeded,
  createEmptyXingZaiThread,
  createXingZaiMessageId,
  formatStreamingXingZaiBubble,
  normalizeXingZaiMascotId,
  normalizeXingZaiThread,
  removeMessageFromThread,
  resolveCanonicalTargetDescriptor,
  resolveXingZaiIntent,
  truncateThreadFromMessage,
  type BeginnerStepId,
  type XingZaiAttachment,
  type XingZaiCoachMode,
  type XingZaiDeliveryMode,
  type XingZaiMascotId,
  type XingZaiMessage,
  type XingZaiProposalBadge,
  type XingZaiProposalItem,
  type XingZaiResolvedIntent,
  type XingZaiThread,
  type XingZhuanWorkspaceView,
} from '../../core/xingzhuan/conversation';
import {
  pushFieldRevision,
  rollbackFieldRevision,
  type FieldHistoryMap,
} from '../../core/xingzhuan/history';
import type { CraftTipId } from '../../core/xingzhuan/knowledge';
import {
  getAllWritingEntries,
  migrateLegacyCraftTipsToEntryIds,
  normalizeWritingEntryPlacement,
  stripEmojiForEntry,
  type CustomWritingEntry,
  type ImportedEntryCandidate,
  type WritingEntryPlacement,
  type WritingEntryRole,
} from '../../core/xingzhuan/writingEntries';
import {
  buildDirectorTransportRequest,
  isToolTransportUpstreamErrorMessage,
  parseImportedDirectorTransportJson,
  type DirectorTailMessage,
  type DirectorTailRole,
  type DirectorToolChoiceMode,
  type DirectorToolContextMode,
  type DirectorToolFieldSpec,
  type DirectorTransportConfig,
  type DirectorTransportPresetTier,
} from '../../core/directorTransport';
import { CHATU8_SETTINGS_KEY, extractChatu8MigrationData } from '../../core/vibe';
import {
  adaptDirectorTransportForWriter,
  createWriterTransportPreset,
  detectWriterTransportPresetTier,
  normalizeWriterTransport,
  prependWriterJailbreakMessage,
  resolveWriterTransportNotes,
  type WriterDispatchTaskKind,
  type WriterPresetMode,
} from '../../core/xingzhuan/writerTransport';
import { decodeCardJsonFromPng, isPngBytes } from '../../core/xingzhuan/pngCardCodec';
import {
  buildAutoRepairMessages,
  buildCopilotMessages,
  buildTrialRunPlan,
  buildUnifiedRepairMessages,
  buildUnifiedXingZaiMessages,
  buildXingZaiDiscussMessages,
  parseAndValidateCopilotOutput,
  parseUnifiedXingZaiReply,
  readDraftBaseTextForTarget,
  stripReasoningChain,
  type CopilotActionMode,
  type CurrentTurnAttachmentPayload,
  type FocusTargetHint,
  type TrialRunPlan,
} from '../../core/xingzhuan/promptBuilder';
import { characterMergeBody } from '../../st/characterMerge';
import { currentPersona, personaDesc, personaName } from '../../st/personas';
import {
  ctx,
  currentCharacter,
  loaded,
  saveSettings,
  settings,
  stModule,
  toast,
  type Any,
} from '../../st/st';
import {
  allCharacters,
  archiveVersion,
  ensureFullCharacter,
  findChar,
  invalidateWorldBookCounts,
  skipWorldPrompt,
  worldNames,
} from '../cards/cards';
import { refreshEnv } from '../env/env';
import {
  collectCurrentChatGalleryRefs,
  generateRawIllustration,
  getIllustConfig,
  listSubApiChannelOptions,
  resolveSubApiEndpoint,
  type SubApiChannelOption,
} from '../illust/engine';
import {
  ensureApiVaultLoaded,
  getLoadedStChatPresetName,
  listStChatPresetNames,
  requestChatViaStPreset,
  requestChatViaStProxy,
  subApiAuth,
} from '../studio/apiVault';
import { greetingsTick } from '../studio/greetings';
import { startRequestAudit } from '../../core/requestAudit';
import { idbDel, idbGet, idbSet } from '../studio/idb';
import {
  normalizeRegexItem,
  saveCardRegexes,
  setCardRegexAllowed,
  type UnifiedRegexItem,
} from '../studio/regexHub';
import { buildExportedCardPngFile } from './exportCard';

const IDB_INDEX_KEY = 'xz_drafts_index_v1';
const IDB_DOC_PREFIX = 'xz_draft_doc_v1:';
const IDB_COVER_PREFIX = 'xz_cover:';
const IDB_THREAD_PREFIX = 'xz_chat_thread_v1:';
const IDB_ATT_BLOB_PREFIX = 'xz_att_blob_v1:';
const IDB_CUSTOM_ENTRIES_KEY = 'xz_custom_writing_entries_v1';
const TURN_ONLY_TEXT_THRESHOLD_CHARS = 24_000;

export interface PendingWriterAttachment {
  meta: XingZaiAttachment;
  blob?: Blob;
  previewUrl?: string;
  fullText?: string;
}

export interface XingZhuanDraftSummary {
  draftId: string;
  name: string;
  sourceAvatar: string;
  sourceKind: 'blank' | 'tavern' | 'file';
  updatedAt: string;
  entryCount: number;
  regexCount: number;
  greetingCount: number;
  hasCover: boolean;
  dirtyToTavern: boolean;
}

export interface XingZhuanWriterPrefs {
  channelId: string;
  presetMode: WriterPresetMode;
  presetName: string;
  /** 用户自行填入的自定义前置破限词（留空则不额外注入，非空时置顶于 System 首位） */
  jailbreakPrompt: string;
  writerTransport: DirectorTransportConfig;
  coachMode: XingZaiCoachMode;
  mascotId: XingZaiMascotId;
  craftTips: CraftTipId[];
  /** 当前启用的写作条目 ID 列表（内置工序、进阶工序、文风护栏及自定义条目） */
  enabledEntryIds: string[];
  singleFieldWarnTokens: number;
  permanentTotalWarnTokens: number;
}

export interface StreamingBubbleState {
  thinkingOnly: boolean;
  visibleProse: string;
  draftingLabels: string[];
}

export interface PendingCopilotReview {
  module: XingZhuanModuleId;
  targetField: string;
  targetFieldLabel: string;
  targetItemId?: string;
  sourceMessageId?: string;
  explanation: string;
  baseText: string;
  proposedText: string;
  hunks: CardDiffHunk[];
  parsedWorldEntry?: Partial<XingZhuanWorldEntry>;
  parsedRegexRule?: Partial<XingZhuanRegexRule>;
}

export interface TrialRunResultState {
  turns: {userMessage:string; replyText:string}[];
  userMessage: string;
  greetingIndex: number;
  replyText: string;
  matchedGreenEntries: TrialRunPlan['matchedGreenEntries'];
  alwaysEntriesCount: number;
  timestamp: string;
}

interface StoredDraftRecord {
  draft: XingZhuanDraft;
  history: FieldHistoryMap;
}

export const xzDraftList = signal<XingZhuanDraftSummary[]>([]);
export const xzActiveDraft = signal<XingZhuanDraft | null>(null);
export const xzActiveHistory = signal<FieldHistoryMap>({});
export const xzActiveCoverBlob = signal<Blob | null>(null);
export const xzActiveCoverUrl = signal<string>('');
export const xzSaveState = signal<'saved' | 'saving' | 'idle'>('idle');

export const xzActiveModule = signal<XingZhuanModuleId>('character');
export const xzFocusedField = signal<string>('description');
export const xzFocusedItemId = signal<string>('');
export const xzWorkspaceView = signal<XingZhuanWorkspaceView>('studio');
export const xzActiveBeginnerStep = signal<BeginnerStepId | null>(null);
export const xzFocusHint = signal<FocusTargetHint | null>(null);

export const xzCopilotBusy = signal<boolean>(false);
export const xzCopilotStatus = signal<string>('');
export const xzCopilotError = signal<string>('');
export const xzStreamingBubble = signal<StreamingBubbleState | null>(null);
export const xzPendingAttachments = signal<PendingWriterAttachment[]>([]);
export const xzAttachmentUrlTick = signal<number>(0);
export const xzCustomWritingEntries = signal<CustomWritingEntry[]>([]);
export const xzPendingReview = signal<PendingCopilotReview | null>(null);
export const xzActiveThread = signal<XingZaiThread>(createEmptyXingZaiThread(''));
export const xzDeliveryMode = signal<XingZaiDeliveryMode>('auto');

export const xzTrialBusy = signal<boolean>(false);
export const xzTrialError = signal<string>('');
export const xzTrialResult = signal<TrialRunResultState | null>(null);
let trialController: AbortController | undefined;
// 确认期间本轮可能已经完成。允许清空它的结果，但不能停止后来启动的另一轮。
let trialId = 0;
export function currentTrialId() { return trialId; }
export function resetTrial() {
  trialController?.abort();
  xzTrialResult.value = null;
  xzTrialError.value = '';
}

export const xzWritebackBusy = signal<boolean>(false);
export const xzTick = signal<number>(0);

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let activeCopilotAbort: AbortController | null = null;
let currentCoverObjUrl = '';
let initialized = false;
const attachmentObjectUrlCache = new Map<string, string>();
const attachmentUrlLoading = new Set<string>();

function clearAttachmentObjectUrlCache(): void {
  for (const url of attachmentObjectUrlCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }
  attachmentObjectUrlCache.clear();
  attachmentUrlLoading.clear();
}

export function clearPendingWriterAttachments(): void {
  for (const item of xzPendingAttachments.value) {
    if (item.previewUrl) {
      try {
        URL.revokeObjectURL(item.previewUrl);
      } catch {
        /* ignore */
      }
    }
  }
  xzPendingAttachments.value = [];
}

export function removePendingWriterAttachment(id: string): void {
  const target = xzPendingAttachments.value.find((x) => x.meta.id === id);
  if (target?.previewUrl) {
    try {
      URL.revokeObjectURL(target.previewUrl);
    } catch {
      /* ignore */
    }
  }
  xzPendingAttachments.value = xzPendingAttachments.value.filter((x) => x.meta.id !== id);
}

/**
 * 懒加载聊天历史中图片附件的缩略图 ObjectURL（IndexedDB 原生 Blob 存储，零大字符串序列化开销）。
 */
export function getChatAttachmentPreviewUrl(blobKey?: string): string {
  if (!blobKey) return '';
  const hit = attachmentObjectUrlCache.get(blobKey);
  if (hit) return hit;
  if (!attachmentUrlLoading.has(blobKey) && typeof URL !== 'undefined') {
    attachmentUrlLoading.add(blobKey);
    void idbGet<Blob>(blobKey)
      .then((blob) => {
        attachmentUrlLoading.delete(blobKey);
        if (blob instanceof Blob && blob.size > 0) {
          const url = URL.createObjectURL(blob);
          attachmentObjectUrlCache.set(blobKey, url);
          xzAttachmentUrlTick.value++;
        }
      })
      .catch(() => {
        attachmentUrlLoading.delete(blobKey);
      });
  }
  return '';
}

/**
 * 将聊天气泡中的角色立绘图片一键设为当前角色卡封面。
 */
export async function applyChatAttachmentAsCover(blobKey?: string): Promise<boolean> {
  if (!blobKey) return false;
  try {
    const blob = await idbGet<Blob>(blobKey);
    if (!(blob instanceof Blob) || blob.size === 0) {
      toast('warning', '未找到该立绘的本地原图数据');
      return false;
    }
    await updateActiveCoverBlob(blob, true);
    toast('success', '已将该立绘设为角色卡封面');
    return true;
  } catch (err) {
    toast('error', `设置封面失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

function isSupportedImageFile(file: File): boolean {
  const t = file.type.toLowerCase();
  if (['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(t)) return true;
  return /\.(?:png|jpe?g|webp|gif)$/i.test(file.name);
}

function isSupportedTextReferenceFile(file: File): boolean {
  if (file.type.startsWith('text/')) return true;
  return /\.(?:txt|md|markdown|json|jsonl|ya?ml|xml|csv|tsv|html?)$/i.test(file.name);
}

/**
 * 添加参考资料文档或角色立绘图到输入框待发区（支持点击选择、拖拽或剪贴板直接粘贴图片）。
 */
export async function addWriterChatAttachments(files: FileList | readonly File[] | null): Promise<void> {
  if (!files || files.length === 0) return;
  const current = [...xzPendingAttachments.value];
  const errors: string[] = [];

  for (const file of Array.from(files)) {
    if (current.length >= 6) {
      errors.push('单轮最多附加 6 份参考资料或图片');
      break;
    }
    if (isSupportedImageFile(file)) {
      if (file.size > 10 * 1024 * 1024) {
        errors.push(`图片「${file.name}」超过 10MB 上限`);
        continue;
      }
      const id = createXingZaiMessageId('xza');
      const blobKey = `${IDB_ATT_BLOB_PREFIX}${id}`;
      const previewUrl =
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(file)
          : '';
      current.push({
        meta: {
          id,
          name: file.name || '立绘参考图.png',
          kind: 'image',
          mimeType: file.type || 'image/png',
          size: file.size,
          blobKey,
        },
        blob: file,
        previewUrl,
      });
      continue;
    }

    if (isSupportedTextReferenceFile(file)) {
      if (file.size > 2 * 1024 * 1024) {
        errors.push(`文档「${file.name}」超过 2MB 上限，建议截取相关章节上传`);
        continue;
      }
      const fullText = (await file.text()).replace(/\r\n/g, '\n');
      const turnOnly = fullText.length > TURN_ONLY_TEXT_THRESHOLD_CHARS;
      const id = createXingZaiMessageId('xza');
      current.push({
        meta: {
          id,
          name: file.name,
          kind: 'text',
          mimeType: file.type || 'text/plain',
          size: file.size,
          textContent: turnOnly ? fullText.slice(0, 1200) : fullText,
          totalChars: fullText.length,
          ...(turnOnly ? { turnOnly: true } : {}),
        },
        fullText,
      });
      if (turnOnly) {
        toast('info', `「${file.name}」篇幅较长（${fullText.length} 字），将在本轮全量送入${WRITER_ASSISTANT_NAME}提炼，后续轮次自动折叠省流`);
      }
      continue;
    }

    errors.push(`暂不支持「${file.name}」格式（支持 PNG/JPG/WebP 立绘图及 TXT/MD/JSON/YAML 文本设定）`);
  }

  xzPendingAttachments.value = current;
  if (errors.length > 0) {
    toast('warning', errors.join('；'));
  }
}

function updateCoverObjectUrl(blob: Blob | null): void {
  if (currentCoverObjUrl) {
    try {
      URL.revokeObjectURL(currentCoverObjUrl);
    } catch {
      /* ignore */
    }
    currentCoverObjUrl = '';
  }
  xzActiveCoverBlob.value = blob;
  if (blob && blob.size > 0 && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    currentCoverObjUrl = URL.createObjectURL(blob);
    xzActiveCoverUrl.value = currentCoverObjUrl;
  } else {
    xzActiveCoverUrl.value = '';
  }
}

export function getXingZhuanPrefs(): XingZhuanWriterPrefs {
  const raw = (settings() as Any).xingzhuan as Partial<XingZhuanWriterPrefs> | undefined;
  const legacyTips: CraftTipId[] = Array.isArray(raw?.craftTips)
    ? (raw!.craftTips as CraftTipId[])
    : ['two-keep-three-free', 'human-not-machine'];
  const enabledEntryIds = Array.isArray(raw?.enabledEntryIds)
    ? raw!.enabledEntryIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : migrateLegacyCraftTipsToEntryIds(legacyTips);
  const presetMode: WriterPresetMode =
    raw?.presetMode === 'current-preset' || raw?.presetMode === 'named-preset'
      ? raw.presetMode
      : 'none';
  return {
    channelId: typeof raw?.channelId === 'string' && raw.channelId.trim() ? raw.channelId.trim() : 'auto-sub',
    presetMode,
    presetName: typeof raw?.presetName === 'string' ? raw.presetName.trim() : '',
    jailbreakPrompt: typeof raw?.jailbreakPrompt === 'string' ? raw.jailbreakPrompt : '',
    writerTransport: normalizeWriterTransport(raw?.writerTransport),
    coachMode: raw?.coachMode === 'veteran' ? 'veteran' : 'beginner',
    mascotId: normalizeXingZaiMascotId(raw?.mascotId),
    craftTips: legacyTips,
    enabledEntryIds,
    singleFieldWarnTokens:
      typeof raw?.singleFieldWarnTokens === 'number' && raw.singleFieldWarnTokens >= 200
        ? raw.singleFieldWarnTokens
        : 2500,
    permanentTotalWarnTokens:
      typeof raw?.permanentTotalWarnTokens === 'number' && raw.permanentTotalWarnTokens >= 500
        ? raw.permanentTotalWarnTokens
        : 6000,
  };
}

export function cycleXingZaiMascot(): XingZaiMascotId {
  const cur = getXingZhuanPrefs().mascotId;
  const next: XingZaiMascotId = cur === 'squid-inkbottle' ? 'squid-star' : 'squid-inkbottle';
  updateXingZhuanPrefs({ mascotId: next });
  toast(
    'info',
    `已切换${WRITER_ASSISTANT_NAME}造型：${next === 'squid-star' ? '星空墨水执笔小鱿鱼' : '墨水瓶贝雷帽小鱿鱼'}`,
  );
  return next;
}

export function toggleXingZhuanWritingEntry(entryId: string): void {
  const cur = getXingZhuanPrefs().enabledEntryIds;
  const next = cur.includes(entryId) ? cur.filter((id) => id !== entryId) : [...cur, entryId];
  updateXingZhuanPrefs({ enabledEntryIds: next });
}

/**
 * 一键关闭当前手动开启的所有「专项工序」条目（保留文风护栏不丢，快速切回智能自动兜底）。
 */
export function clearActiveWorkflowWritingEntries(): void {
  const cur = getXingZhuanPrefs().enabledEntryIds;
  const all = getAllWritingEntries(xzCustomWritingEntries.value);
  const workflowIdSet = new Set(all.filter((e) => e.role === 'workflow').map((e) => e.id));
  const next = cur.filter((id) => !workflowIdSet.has(id));
  updateXingZhuanPrefs({ enabledEntryIds: next });
}

async function persistCustomWritingEntries(list: CustomWritingEntry[]): Promise<void> {
  xzCustomWritingEntries.value = list;
  await idbSet<CustomWritingEntry[]>(IDB_CUSTOM_ENTRIES_KEY, list);
  xzTick.value++;
}

export async function upsertCustomWritingEntry(
  input: {
    id?: string;
    label: string;
    role: WritingEntryRole;
    placement?: WritingEntryPlacement;
    shortDesc?: string;
    prompt: string;
  },
  autoEnable = true,
): Promise<CustomWritingEntry | null> {
  const cleanLabel = stripEmojiForEntry(input.label).trim().slice(0, 40);
  const cleanPrompt = stripEmojiForEntry(input.prompt).trim();
  const cleanDesc = stripEmojiForEntry(input.shortDesc ?? '').trim().slice(0, 80);
  const placement = normalizeWritingEntryPlacement(input.placement);
  if (!cleanLabel) {
    toast('warning', '请填写条目名称');
    return null;
  }
  if (!cleanPrompt) {
    toast('warning', '请填写条目指导正文');
    return null;
  }

  const now = new Date().toISOString();
  const list = [...xzCustomWritingEntries.value];
  let saved: CustomWritingEntry;

  if (input.id) {
    const idx = list.findIndex((c) => c.id === input.id);
    saved = {
      id: input.id,
      label: cleanLabel,
      role: input.role,
      placement,
      shortDesc: cleanDesc,
      prompt: cleanPrompt,
      updatedAt: now,
    };
    if (idx >= 0) list[idx] = saved;
    else list.unshift(saved);
  } else {
    saved = {
      id: createXingZaiMessageId('xze'),
      label: cleanLabel,
      role: input.role,
      placement,
      shortDesc: cleanDesc,
      prompt: cleanPrompt,
      updatedAt: now,
    };
    list.unshift(saved);
  }

  await persistCustomWritingEntries(list);
  if (autoEnable) {
    const curIds = getXingZhuanPrefs().enabledEntryIds;
    if (!curIds.includes(saved.id)) {
      updateXingZhuanPrefs({ enabledEntryIds: [...curIds, saved.id] });
    }
  }
  return saved;
}

export async function deleteCustomWritingEntry(entryId: string): Promise<void> {
  const nextList = xzCustomWritingEntries.value.filter((c) => c.id !== entryId);
  await persistCustomWritingEntries(nextList);
  const curIds = getXingZhuanPrefs().enabledEntryIds;
  if (curIds.includes(entryId)) {
    updateXingZhuanPrefs({ enabledEntryIds: curIds.filter((id) => id !== entryId) });
  }
}

export async function importCustomWritingEntries(
  candidates: readonly ImportedEntryCandidate[],
  autoEnableGuardrailsOnly = false,
): Promise<number> {
  if (candidates.length === 0) return 0;
  const now = new Date().toISOString();
  const list = [...xzCustomWritingEntries.value];
  const existingByName = new Map(list.map((x, idx) => [x.label, idx]));
  const newlyEnabled: string[] = [];

  for (const cand of candidates) {
    const cleanLabel = stripEmojiForEntry(cand.label).trim().slice(0, 40);
    const cleanPrompt = stripEmojiForEntry(cand.prompt).trim();
    const placement = normalizeWritingEntryPlacement(cand.placement);
    if (!cleanLabel || !cleanPrompt) continue;
    const hitIdx = existingByName.get(cleanLabel);
    if (hitIdx !== undefined) {
      list[hitIdx] = {
        ...list[hitIdx],
        role: cand.role,
        placement,
        shortDesc: stripEmojiForEntry(cand.shortDesc).trim().slice(0, 80),
        prompt: cleanPrompt,
        updatedAt: now,
      };
      if (autoEnableGuardrailsOnly && cand.role === 'guardrail') {
        newlyEnabled.push(list[hitIdx].id);
      }
    } else {
      const created: CustomWritingEntry = {
        id: createXingZaiMessageId('xze'),
        label: cleanLabel,
        role: cand.role,
        placement,
        shortDesc: stripEmojiForEntry(cand.shortDesc).trim().slice(0, 80),
        prompt: cleanPrompt,
        updatedAt: now,
      };
      list.push(created);
      existingByName.set(cleanLabel, list.length - 1);
      if (autoEnableGuardrailsOnly && cand.role === 'guardrail') {
        newlyEnabled.push(created.id);
      }
    }
  }

  await persistCustomWritingEntries(list);
  if (newlyEnabled.length > 0) {
    const curIds = new Set(getXingZhuanPrefs().enabledEntryIds);
    for (const id of newlyEnabled) curIds.add(id);
    updateXingZhuanPrefs({ enabledEntryIds: [...curIds] });
  }
  return candidates.length;
}

export function updateXingZhuanPrefs(patch: Partial<XingZhuanWriterPrefs>): XingZhuanWriterPrefs {
  const next = { ...getXingZhuanPrefs(), ...patch };
  (settings() as Any).xingzhuan = next;
  if (patch.mascotId && (globalThis as Any).__ASTRA_HOST__?.isAstraHost) {
    window.dispatchEvent(new Event('astra:xingzai-look'));
  }
  saveSettings();
  xzTick.value++;
  return next;
}

export function listWriterChannelOptions(): SubApiChannelOption[] {
  const hasSub = Boolean(resolveSubApiEndpoint('auto-sub'));
  return listSubApiChannelOptions().map((opt) =>
    opt.id === 'auto-sub'
      ? { ...opt, label: hasSub ? '自动选用星港副 API' : '自动选用星港副 API（未配置）' }
      : opt,
  );
}

export {
  detectWriterTransportPresetTier,
  getLoadedStChatPresetName,
  listStChatPresetNames,
  type DirectorTailMessage,
  type DirectorTailRole,
  type DirectorToolChoiceMode,
  type DirectorToolContextMode,
  type DirectorToolFieldSpec,
  type DirectorTransportConfig,
  type DirectorTransportPresetTier,
  type WriterPresetMode,
};

export interface WriterExternalJailbreakSnapshot {
  chatu8Found: boolean;
  chatu8HasTransport: boolean;
  baibaiFound: boolean;
  baibaiHasJailbreak: boolean;
  illustHasCustomJailbreak: boolean;
}

export function inspectWriterExternalJailbreakSources(): WriterExternalJailbreakSnapshot {
  const c8 = extractChatu8MigrationData(ctx().extensionSettings?.[CHATU8_SETTINGS_KEY]);
  const bbi = ctx().extensionSettings?.baibai_image;
  const bbiJb =
    typeof bbi?.autoTag?.prompts?.jailbreak === 'string'
      ? bbi.autoTag.prompts.jailbreak.trim()
      : '';
  const illustJb = String(getIllustConfig().jailbreakPrompt ?? '').trim();
  return {
    chatu8Found: c8.found,
    chatu8HasTransport: Boolean(c8.toolCallConfig || c8.tailMessagesConfig),
    baibaiFound: Boolean(bbi && typeof bbi === 'object'),
    baibaiHasJailbreak: bbiJb.length > 0,
    illustHasCustomJailbreak: illustJb.length > 0,
  };
}

export function applyWriterTransportPreset(
  tier: DirectorTransportPresetTier,
  enableBoth = true,
): DirectorTransportConfig {
  const cur = getXingZhuanPrefs().writerTransport;
  const preset = createWriterTransportPreset(tier, enableBoth);
  const next: DirectorTransportConfig = {
    ...preset,
    toolCall: {
      ...preset.toolCall,
      enabled: enableBoth ? true : cur.toolCall.enabled,
    },
    tailMessages: {
      ...preset.tailMessages,
      enabled: enableBoth ? true : cur.tailMessages.enabled,
    },
    mergeSystemUser: cur.mergeSystemUser,
  };
  updateXingZhuanPrefs({ writerTransport: next });
  return next;
}

export function importWriterTransportFromJsonText(rawText: string): {
  kind: 'tool' | 'tail' | 'both';
  config: DirectorTransportConfig;
} {
  const cur = getXingZhuanPrefs().writerTransport;
  const parsed = parseImportedDirectorTransportJson(rawText);
  const merged: DirectorTransportConfig = {
    toolCall: parsed.toolCall ?? cur.toolCall,
    tailMessages: parsed.tailMessages ?? cur.tailMessages,
    mergeSystemUser: parsed.mergeSystemUser ?? cur.mergeSystemUser,
  };
  const adapted = adaptDirectorTransportForWriter(merged);
  updateXingZhuanPrefs({ writerTransport: adapted });
  return { kind: parsed.kind, config: adapted };
}

export function syncWriterTransportFromIllust(): {
  config: DirectorTransportConfig;
  syncedJailbreak: boolean;
} {
  const illustCfg = getIllustConfig();
  const illustTransport = normalizeWriterTransport(illustCfg.directorTransport);
  const adapted = adaptDirectorTransportForWriter(illustTransport);
  const neitherOn = !adapted.toolCall.enabled && !adapted.tailMessages.enabled;
  const next: DirectorTransportConfig = neitherOn
    ? {
        ...adapted,
        toolCall: { ...adapted.toolCall, enabled: true },
        tailMessages: { ...adapted.tailMessages, enabled: true },
      }
    : adapted;
  const illustJb = String(illustCfg.jailbreakPrompt ?? '').trim();
  updateXingZhuanPrefs({
    writerTransport: next,
    ...(illustJb ? { jailbreakPrompt: illustJb } : {}),
  });
  return { config: next, syncedJailbreak: illustJb.length > 0 };
}

/**
 * 一键只读读取当前酒馆已安装的「智绘姬 (st-chatu8)」ToolCall 与末尾预填破限配置（绝不修改智绘姬原设置）。
 */
export function syncWriterTransportFromChatu8(): {
  found: boolean;
  syncedTool: boolean;
  syncedTail: boolean;
  syncedMerge: boolean;
} {
  const c8 = extractChatu8MigrationData(ctx().extensionSettings?.[CHATU8_SETTINGS_KEY]);
  if (!c8.found) {
    return { found: false, syncedTool: false, syncedTail: false, syncedMerge: false };
  }
  if (!c8.toolCallConfig && !c8.tailMessagesConfig) {
    return { found: true, syncedTool: false, syncedTail: false, syncedMerge: false };
  }

  const cur = getXingZhuanPrefs();
  const nextTool = c8.toolCallConfig ? { ...c8.toolCallConfig } : cur.writerTransport.toolCall;
  const nextTail = c8.tailMessagesConfig ? { ...c8.tailMessagesConfig } : cur.writerTransport.tailMessages;
  if (c8.toolCallConfig && c8.toolCallConfig.fields.length > 0) {
    nextTool.enabled = true;
  }
  if (c8.tailMessagesConfig && c8.tailMessagesConfig.messages.length > 0) {
    nextTail.enabled = true;
  }

  const activeEp = resolveSubApiEndpoint(cur.channelId);
  const normUrl = (u: string) => String(u ?? '').trim().replace(/\/+$/, '').toLowerCase();
  const matchedCh =
    (activeEp
      ? c8.llmChannels.find(
          (ch) =>
            normUrl(ch.url) === normUrl(activeEp.rawUrl) &&
            (!ch.model || !activeEp.model || ch.model === activeEp.model),
        )
      : undefined) ?? c8.llmChannels[0];
  const syncedMerge = Boolean(matchedCh?.mergeSystemUser);

  const adapted = adaptDirectorTransportForWriter({
    toolCall: nextTool,
    tailMessages: nextTail,
    mergeSystemUser: syncedMerge ? true : cur.writerTransport.mergeSystemUser,
  });
  updateXingZhuanPrefs({ writerTransport: adapted });
  return {
    found: true,
    syncedTool: Boolean(c8.toolCallConfig),
    syncedTail: Boolean(c8.tailMessagesConfig),
    syncedMerge,
  };
}

/**
 * 一键只读读取当前酒馆已安装的「柏宝绘 (baibai_image)」自定义前置破限词（绝不修改柏宝绘原设置）。
 */
export function syncWriterJailbreakFromBaiBai(): {
  found: boolean;
  synced: boolean;
} {
  const bbi = ctx().extensionSettings?.baibai_image;
  if (!bbi || typeof bbi !== 'object') {
    return { found: false, synced: false };
  }
  const jb =
    typeof bbi?.autoTag?.prompts?.jailbreak === 'string'
      ? bbi.autoTag.prompts.jailbreak.trim()
      : '';
  if (!jb) {
    return { found: true, synced: false };
  }
  updateXingZhuanPrefs({ jailbreakPrompt: jb });
  return { found: true, synced: true };
}

export function exportWriterTransportAsJsonText(): string {
  return JSON.stringify(getXingZhuanPrefs().writerTransport, null, 2);
}

function buildDraftSummary(draft: XingZhuanDraft, hasCover: boolean): XingZhuanDraftSummary {
  const curFp = computeDraftFingerprints(draft);
  const baseFp = draft.baselineFingerprints;
  const dirty =
    draft.coverChanged ||
    !draft.sourceAvatar ||
    (Object.keys(curFp) as TrackedCardFieldKey[]).some((k) => curFp[k] !== baseFp[k]);

  return {
    draftId: draft.draftId,
    name: draft.meta.name.trim() || '未命名角色',
    sourceAvatar: draft.sourceAvatar,
    sourceKind: draft.sourceKind,
    updatedAt: draft.updatedAt,
    entryCount: draft.worldbook.entries.length,
    regexCount: draft.regexScripts.length,
    greetingCount: countGreetings(draft.greetings),
    hasCover,
    dirtyToTavern: dirty,
  };
}

export function isDraftDirtyFromBaseline(draft: XingZhuanDraft | null = xzActiveDraft.value): boolean {
  if (!draft) return false;
  if (!draft.sourceAvatar || draft.coverChanged) return true;
  const curFp = computeDraftFingerprints(draft);
  return (Object.keys(curFp) as TrackedCardFieldKey[]).some(
    (k) => curFp[k] !== draft.baselineFingerprints[k],
  );
}

async function persistDraftNow(
  draft: XingZhuanDraft,
  history: FieldHistoryMap,
  coverBlob?: Blob | null,
): Promise<void> {
  xzSaveState.value = 'saving';
  const stamped: XingZhuanDraft = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  await idbSet<StoredDraftRecord>(`${IDB_DOC_PREFIX}${stamped.draftId}`, {
    draft: stamped,
    history,
  });

  if (coverBlob !== undefined) {
    const coverKey = stamped.coverBlobKey || `${IDB_COVER_PREFIX}${stamped.draftId}`;
    if (coverBlob && coverBlob.size > 0) {
      await idbSet<Blob>(coverKey, coverBlob);
    } else {
      await idbDel(coverKey);
    }
  }

  const effectiveHasCover =
    coverBlob !== undefined
      ? Boolean(coverBlob && coverBlob.size > 0)
      : Boolean(xzActiveCoverBlob.value && xzActiveCoverBlob.value.size > 0);

  const summary = buildDraftSummary(stamped, effectiveHasCover);
  const prevList = (await idbGet<XingZhuanDraftSummary[]>(IDB_INDEX_KEY)) ?? [];
  const nextList = [summary, ...prevList.filter((item) => item.draftId !== stamped.draftId)].sort(
    (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  );
  await idbSet(IDB_INDEX_KEY, nextList);
  xzDraftList.value = nextList;
  if (xzActiveDraft.value?.draftId === stamped.draftId) {
    xzActiveDraft.value = stamped;
  }
  xzSaveState.value = 'saved';
}

export async function flushActiveDraftSave(): Promise<void> {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  const cur = xzActiveDraft.value;
  if (!cur) return;
  await persistDraftNow(cur, xzActiveHistory.value);
}

function scheduleActiveDraftSave(): void {
  xzSaveState.value = 'saving';
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const cur = xzActiveDraft.value;
    if (cur) {
      void persistDraftNow(cur, xzActiveHistory.value);
    }
  }, 320);
}

export async function ensureXingZhuanInitialized(): Promise<void> {
  void ensureApiVaultLoaded();
  const [rawList, storedCustomEntries] = await Promise.all([
    idbGet<XingZhuanDraftSummary[]>(IDB_INDEX_KEY),
    idbGet<CustomWritingEntry[]>(IDB_CUSTOM_ENTRIES_KEY),
  ]);
  const list = rawList ?? [];
  xzDraftList.value = list;
  if (Array.isArray(storedCustomEntries)) {
    xzCustomWritingEntries.value = storedCustomEntries;
  }

  if (!initialized && typeof document !== 'undefined') {
    initialized = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        void flushActiveDraftSave();
      }
    });
    window.addEventListener('pagehide', () => {
      void flushActiveDraftSave();
    });
  }

  if (!xzActiveDraft.value && list.length > 0) {
    await loadDraftById(list[0].draftId);
  }
}

async function loadCardThread(draftId: string): Promise<XingZaiThread> {
  if (!draftId) return createEmptyXingZaiThread('');
  const raw = await idbGet<unknown>(`${IDB_THREAD_PREFIX}${draftId}`);
  return normalizeXingZaiThread(raw, draftId);
}

async function persistCardThread(nextThread: XingZaiThread): Promise<XingZaiThread> {
  const compacted = compactXingZaiThreadIfNeeded({
    ...nextThread,
    updatedAt: new Date().toISOString(),
  });
  if (!xzActiveDraft.value || xzActiveDraft.value.draftId === compacted.draftId) {
    xzActiveThread.value = compacted;
  }
  if (compacted.draftId) {
    await idbSet(`${IDB_THREAD_PREFIX}${compacted.draftId}`, compacted);
  }
  return compacted;
}

async function updateThreadMessageProposalStatus(
  draftId: string,
  messageId: string | undefined,
  status: XingZaiProposalBadge['status'],
): Promise<void> {
  if (!draftId || !messageId) return;
  const cur =
    xzActiveThread.value.draftId === draftId
      ? xzActiveThread.value
      : await loadCardThread(draftId);
  const exists = cur.messages.some((m) => m.id === messageId && m.proposal);
  if (!exists) return;
  await persistCardThread({
    ...cur,
    messages: cur.messages.map((m) =>
      m.id === messageId && m.proposal
        ? { ...m, proposal: { ...m.proposal, status } }
        : m,
    ),
  });
}

export async function clearActiveXingZaiThread(): Promise<void> {
  const cur = xzActiveDraft.value;
  if (!cur) return;
  const fresh = createEmptyXingZaiThread(cur.draftId);
  xzActiveThread.value = fresh;
  xzCopilotError.value = '';
  xzStreamingBubble.value = null;
  xzActiveBeginnerStep.value = null;
  await idbDel(`${IDB_THREAD_PREFIX}${cur.draftId}`);
}

export async function loadDraftById(draftId: string): Promise<boolean> {
  await flushActiveDraftSave();
  const rec = await idbGet<StoredDraftRecord>(`${IDB_DOC_PREFIX}${draftId}`);
  if (!rec?.draft) return false;
  const coverKey = rec.draft.coverBlobKey || `${IDB_COVER_PREFIX}${draftId}`;
  const [blob, thread] = await Promise.all([
    idbGet<Blob>(coverKey),
    loadCardThread(draftId),
  ]);
  xzActiveDraft.value = rec.draft;
  xzActiveHistory.value = rec.history ?? {};
  xzActiveThread.value = thread;
  xzPendingReview.value = null;
  xzStreamingBubble.value = null;
  clearPendingWriterAttachments();
  clearAttachmentObjectUrlCache();
  xzActiveBeginnerStep.value = null;
  xzFocusHint.value = null;
  xzCopilotError.value = '';
  resetTrial();
  updateCoverObjectUrl(blob instanceof Blob ? blob : null);
  xzSaveState.value = 'saved';
  return true;
}

export async function deleteDraftById(draftId: string): Promise<void> {
  const rec = await idbGet<StoredDraftRecord>(`${IDB_DOC_PREFIX}${draftId}`);
  const coverKey = rec?.draft?.coverBlobKey || `${IDB_COVER_PREFIX}${draftId}`;
  await Promise.all([
    idbDel(`${IDB_DOC_PREFIX}${draftId}`),
    idbDel(coverKey),
    idbDel(`${IDB_THREAD_PREFIX}${draftId}`),
  ]);
  const prev = (await idbGet<XingZhuanDraftSummary[]>(IDB_INDEX_KEY)) ?? [];
  const next = prev.filter((x) => x.draftId !== draftId);
  await idbSet(IDB_INDEX_KEY, next);
  xzDraftList.value = next;

  if (xzActiveDraft.value?.draftId === draftId) {
    if (next.length > 0) {
      await loadDraftById(next[0].draftId);
    } else {
      resetTrial();
      xzActiveDraft.value = null;
      xzActiveHistory.value = {};
      xzActiveThread.value = createEmptyXingZaiThread('');
      updateCoverObjectUrl(null);
      xzSaveState.value = 'idle';
    }
  }
}

export async function createNewWriterCard(initialName = '未命名角色'): Promise<XingZhuanDraft> {
  await flushActiveDraftSave();
  const draft = createBlankCardDraft(initialName);
  xzActiveDraft.value = draft;
  xzActiveHistory.value = {};
  xzActiveThread.value = createEmptyXingZaiThread(draft.draftId);
  xzPendingReview.value = null;
  xzStreamingBubble.value = null;
  clearPendingWriterAttachments();
  clearAttachmentObjectUrlCache();
  xzActiveBeginnerStep.value = null;
  xzFocusHint.value = null;
  xzWorkspaceView.value = 'studio';
  xzCopilotError.value = '';
  resetTrial();
  updateCoverObjectUrl(null);
  await persistDraftNow(draft, {}, null);
  return draft;
}

/**
 * 更新当前草稿并自动记录指定字段的历史版本（支持最多 15 版一键回退）。
 */
export function mutateActiveDraft(
  mutator: (prev: XingZhuanDraft) => XingZhuanDraft,
  historyRecord?: {
    fieldKey: string;
    previousValue: string;
    newValue: string;
    source?: 'manual' | 'ai' | 'import' | 'rollback';
    summary?: string;
  },
): void {
  const prev = xzActiveDraft.value;
  if (!prev) return;
  const next = mutator(prev);
  if (historyRecord && historyRecord.previousValue !== historyRecord.newValue) {
    xzActiveHistory.value = pushFieldRevision(
      xzActiveHistory.value,
      historyRecord.fieldKey,
      historyRecord.previousValue,
      historyRecord.source ?? 'manual',
      historyRecord.summary,
    );
  }
  xzActiveDraft.value = next;
  scheduleActiveDraftSave();
}

export function saveWorldbookRevision(entries: XingZhuanWorldEntry[], summary: string) {
  const draft = xzActiveDraft.value!;
  mutateActiveDraft(prev => ({ ...prev, worldbook: { ...prev.worldbook, entries } }), {
    fieldKey: 'wb_entries', previousValue: JSON.stringify(draft.worldbook.entries),
    newValue: JSON.stringify(entries), source: 'ai', summary,
  });
}

export function rollbackActiveField(
  fieldKey: string,
  currentValue: string,
  applyRestored: (restored: string, prev: XingZhuanDraft) => XingZhuanDraft,
  revisionId?: string,
): boolean {
  const prev = xzActiveDraft.value;
  if (!prev) return false;
  const res = rollbackFieldRevision(xzActiveHistory.value, fieldKey, currentValue, revisionId);
  if (!res.ok) return false;
  xzActiveHistory.value = res.nextMap;
  xzActiveDraft.value = applyRestored(res.restoredValue, prev);
  scheduleActiveDraftSave();
  toast('info', '已回退到所选历史版本');
  return true;
}

export async function updateActiveCoverBlob(blob: Blob, markChanged = true): Promise<void> {
  const cur = xzActiveDraft.value;
  if (!cur) return;
  const next: XingZhuanDraft = {
    ...cur,
    coverChanged: markChanged ? true : cur.coverChanged,
  };
  xzActiveDraft.value = next;
  updateCoverObjectUrl(blob);
  await persistDraftNow(next, xzActiveHistory.value, blob);
}

export function applyActiveHabitatGuide(): void {
  const cur = xzActiveDraft.value;
  if (!cur) return;
  const prevValue =
    cur.habitat.target === 'description'
      ? cur.character.description
      : JSON.stringify(cur.worldbook.entries);
  const next = applyHabitatToDraft(cur);
  const nextValue =
    cur.habitat.target === 'description'
      ? next.character.description
      : JSON.stringify(next.worldbook.entries);
  mutateActiveDraft(() => next, {
    fieldKey: cur.habitat.target === 'description' ? 'description' : 'worldbook',
    previousValue: prevValue,
    newValue: nextValue,
    source: 'manual',
    summary: '写入人物生境五维引导',
  });
  toast(
    'success',
    cur.habitat.target === 'description'
      ? '已将人物生境五维写入角色描述 (description)'
      : '已将人物生境五维写入本卡世界书常驻条目',
  );
}

// ------------------------------------------------ 从酒馆拉卡与外部文件导入 ---

async function loadHostWorldBookData(worldName: string): Promise<unknown | null> {
  if (!worldName) return null;
  const loader = loaded.worldInfo?.loadWorldInfo ?? ctx().loadWorldInfo;
  if (typeof loader !== 'function') return null;
  try {
    return await loader(worldName);
  } catch {
    return null;
  }
}

async function fetchOriginalCharacterPng(avatar: string): Promise<Blob | null> {
  if (!avatar) return null;
  try {
    const res = await fetch(`/characters/${encodeURIComponent(avatar)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

async function buildLiveDraftFromTavernAvatar(
  avatar: string,
  draftId?: string,
): Promise<{ draft: XingZhuanDraft; coverBlob: Blob | null } | null> {
  await ensureFullCharacter(avatar);
  const found = findChar(avatar);
  if (!found || found.char.shallow) return null;

  const coverBlob = await fetchOriginalCharacterPng(avatar);
  let rawSource: Record<string, unknown> = found.char;

  // 若能直接从原图 PNG 读出原始完整 ccv3/chara 块，以其作为 rawOriginal 兜底可保留宿主内存未展开的自定义扩展字段，同时覆盖内存最新字段
  if (coverBlob) {
    try {
      const bytes = new Uint8Array(await coverBlob.arrayBuffer());
      const decoded = isPngBytes(bytes) ? decodeCardJsonFromPng(bytes) : null;
      if (decoded?.json) {
        const memClone = JSON.parse(JSON.stringify(found.char)) as Record<string, unknown>;
        const memData = (memClone.data && typeof memClone.data === 'object' ? memClone.data : {}) as Record<string, unknown>;
        const pngData = (decoded.json.data && typeof decoded.json.data === 'object' ? decoded.json.data : {}) as Record<string, unknown>;
        rawSource = {
          ...decoded.json,
          ...memClone,
          data: {
            ...pngData,
            ...memData,
            extensions: {
              ...((pngData.extensions as Record<string, unknown>) ?? {}),
              ...((memData.extensions as Record<string, unknown>) ?? {}),
            },
          },
        };
      }
    } catch {
      /* fallback to memory char */
    }
  }

  const boundWorld = String(found.char.data?.extensions?.world ?? '').trim();
  let externalWorldInfo: { name: string; data: unknown } | undefined;
  if (boundWorld && worldNames().includes(boundWorld)) {
    const wData = await loadHostWorldBookData(boundWorld);
    if (wData) {
      externalWorldInfo = { name: boundWorld, data: wData };
    }
  }

  const draft = normalizeCardToDraft(rawSource, {
    draftId,
    sourceAvatar: avatar,
    sourceKind: 'tavern',
    externalWorldInfo,
  });

  return { draft, coverBlob };
}

/**
 * 从酒馆角色库打开指定卡：
 * - 若本地已有该卡尚未删掉的草稿且 `forceReloadFromTavern` 为 false，优先续接上次草稿防丢稿；
 * - 若 `forceReloadFromTavern` 为 true，则重新从酒馆拉取最新数据覆盖本地草稿。
 */
export async function openTavernCardInWriter(
  avatar: string,
  opts: { forceReloadFromTavern?: boolean } = {},
): Promise<boolean> {
  await ensureXingZhuanInitialized();
  await flushActiveDraftSave();

  if (!opts.forceReloadFromTavern) {
    const existing = xzDraftList.value.find((d) => d.sourceAvatar === avatar);
    if (existing) {
      const loadedOk = await loadDraftById(existing.draftId);
      if (loadedOk) return true;
    }
  }

  const existingId = xzDraftList.value.find((d) => d.sourceAvatar === avatar)?.draftId;
  const built = await buildLiveDraftFromTavernAvatar(avatar, existingId);
  if (!built) {
    toast('warning', '未能读取该角色卡的完整数据，请稍后重试');
    return false;
  }

  const restoredThread = existingId
    ? await loadCardThread(built.draft.draftId)
    : createEmptyXingZaiThread(built.draft.draftId);
  xzActiveDraft.value = built.draft;
  xzActiveHistory.value = {};
  xzActiveThread.value = restoredThread;
  xzPendingReview.value = null;
  xzCopilotError.value = '';
  resetTrial();
  updateCoverObjectUrl(built.coverBlob);
  await persistDraftNow(built.draft, {}, built.coverBlob);
  return true;
}

/**
 * 导入外部本地 PNG 或 JSON 角色卡进入星撰草稿台（不污染酒馆现有角色列表，等用户点「写回酒馆」时再入库）。
 */
export async function importExternalFileToWriter(file: File): Promise<boolean> {
  await ensureXingZhuanInitialized();
  await flushActiveDraftSave();

  const lower = file.name.toLowerCase();
  try {
    if (lower.endsWith('.png')) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!isPngBytes(bytes)) {
        toast('error', '所选文件不是有效的 PNG 图片');
        return false;
      }
      const decoded = decodeCardJsonFromPng(bytes);
      if (!decoded) {
        toast('warning', '这张 PNG 图片里没有内嵌角色卡数据（缺少 chara / ccv3 数据块）');
        return false;
      }
      const draft = normalizeCardToDraft(decoded.json, { sourceKind: 'file' });
      xzActiveDraft.value = draft;
      xzActiveHistory.value = {};
      xzActiveThread.value = createEmptyXingZaiThread(draft.draftId);
      xzPendingReview.value = null;
      xzCopilotError.value = '';
      resetTrial();
      updateCoverObjectUrl(file);
      await persistDraftNow(draft, {}, file);
      toast('success', `已载入角色卡「${draft.meta.name}」`);
      return true;
    }

    if (lower.endsWith('.json')) {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        toast('error', 'JSON 文件结构不是有效的角色卡对象');
        return false;
      }
      const draft = normalizeCardToDraft(parsed, { sourceKind: 'file' });
      xzActiveDraft.value = draft;
      xzActiveHistory.value = {};
      xzActiveThread.value = createEmptyXingZaiThread(draft.draftId);
      xzPendingReview.value = null;
      xzCopilotError.value = '';
      resetTrial();
      updateCoverObjectUrl(null);
      await persistDraftNow(draft, {}, null);
      toast('success', `已载入 JSON 角色卡「${draft.meta.name}」`);
      return true;
    }

    toast('warning', '请选择 .png 或 .json 格式的角色卡文件');
    return false;
  } catch (err) {
    toast('error', `解析角色卡失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

// ------------------------------------------------ 星绘封面生成与画廊回填 ---

export function listRecentChatCoverCandidates(): Array<{ url: string; caption: string }> {
  try {
    return collectCurrentChatGalleryRefs().map((r) => ({
      url: r.imageUrl || r.src,
      caption: `楼层 #${r.floor + 1}${r.fileName ? ` · ${r.fileName}` : ''}`,
    }));
  } catch {
    return [];
  }
}

export async function applyCoverFromImageUrl(imageUrl: string): Promise<boolean> {
  if (!imageUrl) return false;
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    await updateActiveCoverBlob(blob, true);
    toast('success', '已将所选图片回填为角色封面');
    return true;
  } catch (err) {
    toast('error', `读取封面图片失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  }
}

export async function generateCoverWithStarPaint(promptText: string): Promise<boolean> {
  const clean = promptText.trim();
  if (!clean) {
    toast('warning', '请先输入封面画面描述或外貌关键词');
    return false;
  }
  try {
    const res = await generateRawIllustration({
      prompt: clean,
      orientation: 'portrait',
      cast: 'char',
      useActiveStyle: true,
      persistToServer: false,
    });
    return await applyCoverFromImageUrl(res.imageUrl);
  } catch (err) {
    toast('error', `星绘生成封面失败：${(err as Error)?.message ?? '请检查星绘生图接口配置'}`);
    return false;
  }
}

// ------------------------------------------------ 副 API 请求底座（严禁偷用主连接） ---

function parseOptionalJsonObj<T extends Record<string, unknown>>(raw?: string): T | undefined {
  if (!raw || !raw.trim()) return undefined;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as T) : undefined;
  } catch {
    return undefined;
  }
}

export async function dispatchWriterSubApiChat(
  messages: ReadonlyArray<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  signal: AbortSignal,
  temperature = 0.7,
  onStreamText?: (partial: string) => void,
  opts?: {
    taskKind?: WriterDispatchTaskKind;
    disableToolTransport?: boolean;
  },
): Promise<string> {
  await ensureApiVaultLoaded();
  const prefs = getXingZhuanPrefs();
  const endpoint = resolveSubApiEndpoint(prefs.channelId);
  if (!endpoint) {
    throw new Error(
      '尚未配置可用的副 API 渠道。请先点击上方渠道选择框添加或选择一条连接（星撰不会偷用主聊天连接）。',
    );
  }

  const auth = await subApiAuth(endpoint, signal);
  const transport = normalizeWriterTransport(prefs.writerTransport);
  const applyTransport = !opts?.disableToolTransport;
  const hasActiveTransport =
    applyTransport && (transport.toolCall.enabled || transport.tailMessages.enabled);
  const mergeSystemUser = Boolean(endpoint.mergeSystemUser || transport.mergeSystemUser);
  const notes = resolveWriterTransportNotes(opts?.taskKind ?? 'writer');

  const baseMsgList = prependWriterJailbreakMessage(messages, prefs.jailbreakPrompt);

  const customHeaders = parseOptionalJsonObj<Record<string, string>>(
    (endpoint as { customHeaders?: string }).customHeaders,
  );
  const customBody = parseOptionalJsonObj<Record<string, unknown>>(
    (endpoint as { customBody?: string }).customBody,
  );

  // 有流式回调时优先启用 SSE 实时流式打字；若个别反代不支持流式则自动回退非流式一次
  const preferStream = onStreamText ? endpoint.stream !== false : Boolean(endpoint.stream);
  const audit = startRequestAudit({ task: '星撰副 API', channel: prefs.channelId, model: endpoint.model, stream: preferStream });
  const usePreset =
    prefs.presetMode === 'current-preset' || prefs.presetMode === 'named-preset';

  if (usePreset) {
    const presetChannel = {
      rawUrl: endpoint.rawUrl,
      ...auth,
      model: endpoint.model,
      temperature,
      maxTokens: 16384,
      reasoningEffort: endpoint.reasoningEffort || undefined,
      stream: preferStream,
      ...(customHeaders ? { customHeaders } : {}),
      ...(customBody ? { customBody } : {}),
      mergeSystemUser,
    };

    const runPresetOnce = (activeTransport: DirectorTransportConfig | undefined) =>
      requestChatViaStPreset({
        presetMode: prefs.presetMode as 'current-preset' | 'named-preset',
        presetName: prefs.presetName,
        messages: baseMsgList,
        directorTransport: activeTransport,
        presetTaskReminder: notes.presetReminder,
        lastUserMacroOverride: notes.lastUserMacroOverride,
        transportBridgeNote: notes.bridgeNote,
        onStreamText,
        customChannel: presetChannel,
        auditSession: audit,
        signal,
      });

    try {
      const out = await runPresetOnce(applyTransport ? transport : undefined);
      audit.complete(out.length);
      return out;
    } catch (err) {
      if (signal.aborted || (err as Error)?.name === 'AbortError') {
        audit.abort();
        throw err;
      }
      const errMsg = (err as Error)?.message ?? String(err);
      if (hasActiveTransport && isToolTransportUpstreamErrorMessage(errMsg)) {
        if (transport.toolCall.enabled && transport.toolCall.choiceMode !== 'auto') {
          try {
            return await runPresetOnce({
              ...transport,
              toolCall: { ...transport.toolCall, choiceMode: 'auto' },
            });
          } catch (retryErr) {
            if (signal.aborted || (retryErr as Error)?.name === 'AbortError') {
              audit.abort();
              throw retryErr;
            }
            const retryMsg = (retryErr as Error)?.message ?? String(retryErr);
            if (!isToolTransportUpstreamErrorMessage(retryMsg)) {
              audit.fail(retryErr instanceof Error ? retryErr.name || 'Error' : 'UnknownError');
              throw retryErr;
            }
          }
        }
        try {
          const out = await runPresetOnce(undefined);
          audit.complete(out.length);
          return out;
        } catch (retryErr) {
          if (signal.aborted || (retryErr as Error)?.name === 'AbortError') audit.abort();
          else audit.fail(retryErr instanceof Error ? retryErr.name || 'Error' : 'UnknownError');
          throw retryErr;
        }
      }
      audit.fail(err instanceof Error ? err.name || 'Error' : 'UnknownError');
      throw err;
    }
  }

  const runProxyWithTransport = async (
    activeTransport: DirectorTransportConfig,
    disableTools: boolean,
  ): Promise<string> => {
    const built = buildDirectorTransportRequest(baseMsgList, activeTransport, {
      disableToolTransport: disableTools,
      mergeSystemUser,
      model: endpoint.model,
      reasoningEffort: endpoint.reasoningEffort || undefined,
      bridgeNote: notes.bridgeNote,
    });

    const invokeOnce = (streamFlag: boolean) =>
      requestChatViaStProxy({
        rawUrl: endpoint.rawUrl,
        ...auth,
        model: endpoint.model,
        temperature,
        maxTokens: 16384,
        stream: streamFlag,
        reasoningEffort: endpoint.reasoningEffort || undefined,
        customHeaders,
        customBody,
        messages: built.messages,
        ...(built.tools
          ? {
              tools: built.tools,
              toolChoice: built.toolChoice,
              toolCallConfig: built.toolCallConfig,
            }
          : {}),
        signal,
        ...(streamFlag ? { onStreamText } : {}),
        auditSession: audit,
      });

    try {
      const out = await invokeOnce(preferStream);
      audit.complete(out.length);
      return out;
    } catch (err) {
      const msg = (err as Error)?.message ?? '';
      if (
        preferStream &&
        !signal.aborted &&
        !isToolTransportUpstreamErrorMessage(msg) &&
        /stream|sse|空|empty|400|422|502/i.test(msg)
      ) {
        const out = await invokeOnce(false);
        audit.complete(out.length);
        return out;
      }
      throw err;
    }
  };

  try {
    return await runProxyWithTransport(transport, !applyTransport);
  } catch (err) {
    if (signal.aborted || (err as Error)?.name === 'AbortError') {
      audit.abort();
      throw err;
    }
    const errMsg = (err as Error)?.message ?? String(err);
    if (hasActiveTransport && isToolTransportUpstreamErrorMessage(errMsg)) {
      if (transport.toolCall.enabled && transport.toolCall.choiceMode !== 'auto') {
        try {
          return await runProxyWithTransport(
            {
              ...transport,
              toolCall: { ...transport.toolCall, choiceMode: 'auto' },
            },
            false,
          );
        } catch (retryErr) {
          if (signal.aborted || (retryErr as Error)?.name === 'AbortError') {
            audit.abort();
            throw retryErr;
          }
          const retryMsg = (retryErr as Error)?.message ?? String(retryErr);
          if (!isToolTransportUpstreamErrorMessage(retryMsg)) {
            audit.fail(retryErr instanceof Error ? retryErr.name || 'Error' : 'UnknownError');
            throw retryErr;
          }
        }
      }
      try {
        return await runProxyWithTransport(
          {
            ...transport,
            toolCall: { ...transport.toolCall, enabled: false },
            tailMessages: { ...transport.tailMessages, enabled: false },
          },
          true,
        );
      } catch (retryErr) {
        if (signal.aborted || (retryErr as Error)?.name === 'AbortError') audit.abort();
        else audit.fail(retryErr instanceof Error ? retryErr.name || 'Error' : 'UnknownError');
        throw retryErr;
      }
    }
    audit.fail(err instanceof Error ? err.name || 'Error' : 'UnknownError');
    throw err;
  }
}

// ------------------------------------------------ 星仔统一对话式写卡：流式对聊 + 跨板块内嵌多提案审阅 ---

export function cancelActiveCopilotRun(): void {
  if (activeCopilotAbort) {
    activeCopilotAbort.abort();
    activeCopilotAbort = null;
  }
  xzCopilotBusy.value = false;
  xzCopilotStatus.value = '';
  xzStreamingBubble.value = null;
}

async function compressImageBlobToVisionDataUrl(blob: Blob, maxSide = 1152): Promise<string> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.readAsDataURL(blob);
    });
  }
  const bmp = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, maxSide / Math.max(bmp.width || 1, bmp.height || 1));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) throw new Error('无法初始化画布');
    g.drawImage(bmp, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    bmp.close?.();
  }
}

/**
 * 一次性看图识人（借鉴墨月 `describeImagesOnce`）：
 * 发送立绘或参考图时调用一次多模态识图，转化为客观细腻的中文视觉备忘存入消息附件，后续多轮聊天零重复图片 Token。
 */
async function describeWriterImageOnce(
  blob: Blob,
  imageName: string,
  userHint: string,
  signal: AbortSignal,
): Promise<string> {
  await ensureApiVaultLoaded();
  const prefs = getXingZhuanPrefs();
  const endpoint = resolveSubApiEndpoint(prefs.channelId);
  if (!endpoint) return '';

  const auth = await subApiAuth(endpoint, signal);

  const dataUrl = await compressImageBlobToVisionDataUrl(blob, 1152);
  if (!dataUrl.startsWith('data:image/')) return '';

  const customHeaders = parseOptionalJsonObj<Record<string, string>>(
    (endpoint as { customHeaders?: string }).customHeaders,
  );
  const customBody = parseOptionalJsonObj<Record<string, unknown>>(
    (endpoint as { customBody?: string }).customBody,
  );

  const visionMessages = [
    {
      role: 'system',
      content:
        '你是角色卡创作的视觉事实记录员。请用精炼客观的简体中文，提取图片中可用于写卡的可见事实：人物骨相神态与眼神气质、发型发色与瞳色、服装剪裁材质与穿戴生活痕迹、随身器物或伤痕印记、所处空间与光影年代氛围；若图片是文字/设定截图则完整转录关键文字。看不清的地方写无法确认，绝不脑补背景故事，不使用 Emoji，控制在 350 字以内。',
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: `图片文件名：${imageName}\n作者随图说明：${userHint || '请提取这张角色立绘或参考图的视觉细节供写卡使用。'}`,
        },
        {
          type: 'image_url',
          image_url: { url: dataUrl },
        },
      ],
    },
  ];

  try {
    const raw = await requestChatViaStProxy({
      rawUrl: endpoint.rawUrl,
      ...auth,
      model: endpoint.model,
      temperature: 0.3,
      maxTokens: 1200,
      stream: false,
      customHeaders,
      customBody,
      messages: visionMessages,
      signal,
    });
    return stripReasoningChain(raw).trim().slice(0, 3000);
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    toast('info', `当前副 API 模型不支持直接看图识图（已跳过图片解析继续文字对话，可换支持视觉的模型）`);
    return '';
  }
}

export interface SendXingZaiTurnParams {
  userMessage: string;
  focusHint?: FocusTargetHint | null;
  forceDeliver?: boolean;
  /** 编辑重发或内部重刷时直接传入历史附件 */
  reuseAttachments?: readonly XingZaiAttachment[];
  /** 兼容旧单字段调用参数 */
  module?: XingZhuanModuleId;
  targetField?: string;
  targetFieldLabel?: string;
  targetItemId?: string;
  currentText?: string;
  overrideIntent?: XingZaiResolvedIntent;
}

async function runAssistantReplyForLastUserTurn(params: {
  draft: XingZhuanDraft;
  threadWithUserMsg: XingZaiThread;
  userMessageText: string;
  effectiveFocus: FocusTargetHint | null;
  forceDeliver: boolean;
  currentAttachments: readonly CurrentTurnAttachmentPayload[];
  ctrl: AbortController;
}): Promise<boolean> {
  const { draft, threadWithUserMsg, userMessageText, effectiveFocus, forceDeliver, currentAttachments, ctrl } =
    params;
  const prefs = getXingZhuanPrefs();

  // 取最后一条用户消息之前的历史窗口作为上下文（避免把本轮用户消息发两遍）
  const priorThread: XingZaiThread = {
    ...threadWithUserMsg,
    messages: threadWithUserMsg.messages.slice(0, -1),
  };
  const promptWindow = buildPromptWindowFromThread(priorThread);

  xzCopilotStatus.value = forceDeliver
    ? `${WRITER_ASSISTANT_NAME}正在汇总共识整理卡片提案…`
    : `${WRITER_ASSISTANT_NAME}正在回应…`;

  const outboundMessages = buildUnifiedXingZaiMessages({
    draft,
    coachMode: prefs.coachMode,
    userMessage: userMessageText,
    activeBeginnerStep: xzActiveBeginnerStep.value ?? undefined,
    focusHint: effectiveFocus,
    forceDeliver,
    currentAttachments,
    enabledEntryIds: prefs.enabledEntryIds,
    customEntries: xzCustomWritingEntries.value,
    craftTips: prefs.craftTips,
    compressedMemory: promptWindow.compressedMemory,
    historyMessages: promptWindow.historyMessages,
  });

  const firstRaw = await dispatchWriterSubApiChat(
    outboundMessages,
    ctrl.signal,
    forceDeliver ? 0.68 : 0.75,
    (partial) => {
      if (activeCopilotAbort === ctrl) {
        xzStreamingBubble.value = formatStreamingXingZaiBubble(partial);
      }
    },
  );

  let parsed = parseUnifiedXingZaiReply(firstRaw, {
    draft,
    focusHint: effectiveFocus,
    forceDeliver,
  });

  if (!parsed.ok) {
    xzCopilotStatus.value = `${WRITER_ASSISTANT_NAME}正在自动校正提案格式与宏拼写（1/1）…`;
    const repairMsgs = buildUnifiedRepairMessages(outboundMessages, firstRaw, parsed.errors);
    const secondRaw = await dispatchWriterSubApiChat(
      repairMsgs,
      ctrl.signal,
      0.42,
      (partial) => {
        if (activeCopilotAbort === ctrl) {
          xzStreamingBubble.value = formatStreamingXingZaiBubble(partial);
        }
      },
    );
    parsed = parseUnifiedXingZaiReply(secondRaw, {
      draft,
      focusHint: effectiveFocus,
      forceDeliver,
    });
  }

  if (!parsed.ok && !parsed.prose) {
    xzCopilotError.value = `${WRITER_ASSISTANT_NAME}交稿格式未能通过校验：${parsed.errors.join('；')}`;
    return false;
  }

  if (!parsed.ok && parsed.errors.length > 0) {
    xzCopilotError.value = `部分提案块未通过格式校验（已保留对话内容）：${parsed.errors.join('；')}`;
  }

  const replyProse =
    parsed.prose ||
    cleanDiscussReplyForBubble(stripReasoningChain(firstRaw)) ||
    '我把刚才聊定的设定整理出来了，你可以直接看看下面的提案卡。';

  const latestThread =
    xzActiveThread.value.draftId === draft.draftId
      ? xzActiveThread.value
      : await loadCardThread(draft.draftId);

  const primaryProposal = parsed.proposals[0];
  const assistantMsg: XingZaiMessage = {
    id: createXingZaiMessageId(),
    role: 'assistant',
    content: replyProse,
    createdAt: new Date().toISOString(),
    module: primaryProposal?.module ?? effectiveFocus?.module ?? 'character',
    targetField: primaryProposal?.targetKey ?? effectiveFocus?.targetField ?? 'all',
    targetFieldLabel:
      parsed.proposals.length > 1
        ? `跨板块提案（${parsed.proposals.length} 项）`
        : primaryProposal?.targetLabel ?? effectiveFocus?.targetFieldLabel ?? '全卡共创',
    intent: parsed.proposals.length > 0 ? 'deliver' : 'discuss',
    ...(parsed.proposals.length > 0 ? { proposals: parsed.proposals } : {}),
    ...(parsed.options.length > 0 ? { options: parsed.options } : {}),
  };

  await persistCardThread({
    ...latestThread,
    messages: [...latestThread.messages, assistantMsg],
  });
  xzCopilotStatus.value = '';
  xzStreamingBubble.value = null;
  return true;
}

/**
 * 发送一轮星仔对话消息（统一支持新手四步带飞、熟手自由共创、参考资料/立绘一次性看图识人与跨板块提案卡）。
 */
export async function sendXingZaiTurn(params: SendXingZaiTurnParams): Promise<boolean> {
  const draft = xzActiveDraft.value;
  const stagedAtts = params.reuseAttachments ? [] : [...xzPendingAttachments.value];
  const hasAttachments = stagedAtts.length > 0 || (params.reuseAttachments?.length ?? 0) > 0;
  const cleanUser =
    params.userMessage.trim() ||
    (hasAttachments ? '请阅读我刚发给你的参考资料/角色图片，帮我归拢可用于这张角色卡的要点。' : '');
  if (!draft || !cleanUser || xzCopilotBusy.value) return false;

  const effectiveFocus: FocusTargetHint | null =
    params.focusHint !== undefined
      ? params.focusHint
      : params.module && params.targetField && params.targetFieldLabel
        ? {
            module: params.module,
            targetField: params.targetField,
            targetFieldLabel: params.targetFieldLabel,
            ...(params.targetItemId ? { targetItemId: params.targetItemId } : {}),
          }
        : xzFocusHint.value;

  const forceDeliver = Boolean(params.forceDeliver || params.overrideIntent === 'deliver');

  if (stagedAtts.length > 0) {
    // 移交本轮消费并释放待发预览 URL，把原图 Blob 写入独立 IndexedDB 键
    xzPendingAttachments.value = [];
  }

  cancelActiveCopilotRun();
  const ctrl = new AbortController();
  activeCopilotAbort = ctrl;

  xzCopilotBusy.value = true;
  xzCopilotError.value = '';
  xzStreamingBubble.value = { thinkingOnly: true, visibleProse: '', draftingLabels: [] };

  try {
    const turnAttachmentPayloads: CurrentTurnAttachmentPayload[] = [];
    const savedAttachmentMetas: XingZaiAttachment[] = [];

    if (params.reuseAttachments && params.reuseAttachments.length > 0) {
      for (const att of params.reuseAttachments) {
        savedAttachmentMetas.push(att);
        turnAttachmentPayloads.push({ meta: att, fullTextForCurrentTurn: att.textContent });
      }
    } else {
      for (const item of stagedAtts) {
        if (item.previewUrl) {
          try {
            URL.revokeObjectURL(item.previewUrl);
          } catch {
            /* ignore */
          }
        }
        let nextMeta = { ...item.meta };
        if (item.meta.kind === 'image' && item.blob) {
          if (item.meta.blobKey) {
            await idbSet<Blob>(item.meta.blobKey, item.blob);
          }
          xzCopilotStatus.value = `${WRITER_ASSISTANT_NAME}正在端详图片「${item.meta.name}」提取外貌与穿搭细节…`;
          const summary = await describeWriterImageOnce(
            item.blob,
            item.meta.name,
            cleanUser,
            ctrl.signal,
          );
          if (summary) {
            nextMeta = { ...nextMeta, imageSummary: summary };
          }
        }
        savedAttachmentMetas.push(nextMeta);
        turnAttachmentPayloads.push({
          meta: nextMeta,
          fullTextForCurrentTurn: item.fullText ?? nextMeta.textContent,
        });
      }
    }

    const baseThread =
      xzActiveThread.value.draftId === draft.draftId
        ? xzActiveThread.value
        : await loadCardThread(draft.draftId);

    const userMsg: XingZaiMessage = {
      id: createXingZaiMessageId(),
      role: 'user',
      content: cleanUser,
      createdAt: new Date().toISOString(),
      module: effectiveFocus?.module ?? 'character',
      targetField: effectiveFocus?.targetField ?? 'all',
      targetFieldLabel: effectiveFocus?.targetFieldLabel ?? '全卡共创',
      intent: forceDeliver ? 'deliver' : 'discuss',
      ...(savedAttachmentMetas.length > 0 ? { attachments: savedAttachmentMetas } : {}),
    };

    const threadWithUser = await persistCardThread({
      ...baseThread,
      messages: [...baseThread.messages, userMsg],
    });

    return await runAssistantReplyForLastUserTurn({
      draft,
      threadWithUserMsg: threadWithUser,
      userMessageText: cleanUser,
      effectiveFocus,
      forceDeliver,
      currentAttachments: turnAttachmentPayloads,
      ctrl,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      xzCopilotStatus.value = '';
      xzStreamingBubble.value = null;
      return false;
    }
    xzCopilotError.value = (err as Error)?.message ?? '请求副 API 失败';
    return false;
  } finally {
    if (activeCopilotAbort === ctrl) {
      activeCopilotAbort = null;
    }
    xzCopilotBusy.value = false;
    xzCopilotStatus.value = '';
    xzStreamingBubble.value = null;
  }
}

/**
 * 重刷（重 Roll）指定星仔回复气泡：保留对应上一轮用户发言与已解析的图片档案，截掉旧回复直接重新生成一版。
 */
export async function rerollXingZaiAssistantMessage(assistantMessageId?: string): Promise<boolean> {
  const draft = xzActiveDraft.value;
  if (!draft || xzCopilotBusy.value) return false;
  const curThread =
    xzActiveThread.value.draftId === draft.draftId
      ? xzActiveThread.value
      : await loadCardThread(draft.draftId);
  const msgs = curThread.messages;

  let targetIdx = -1;
  if (assistantMessageId) {
    targetIdx = msgs.findIndex((m) => m.id === assistantMessageId && m.role === 'assistant');
  } else {
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'assistant') {
        targetIdx = i;
        break;
      }
    }
  }
  if (targetIdx <= 0) return false;

  // 找到紧邻的前一条用户消息
  let userIdx = -1;
  for (let i = targetIdx - 1; i >= 0; i--) {
    if (msgs[i].role === 'user') {
      userIdx = i;
      break;
    }
  }
  if (userIdx < 0) return false;

  const userMsg = msgs[userIdx];
  const { nextThread } = truncateThreadFromMessage(curThread, msgs[userIdx + 1].id);
  const savedThread = await persistCardThread(nextThread);

  cancelActiveCopilotRun();
  const ctrl = new AbortController();
  activeCopilotAbort = ctrl;
  xzCopilotBusy.value = true;
  xzCopilotError.value = '';
  xzStreamingBubble.value = { thinkingOnly: true, visibleProse: '', draftingLabels: [] };

  try {
    const payloads: CurrentTurnAttachmentPayload[] = (userMsg.attachments ?? []).map((meta) => ({
      meta,
      fullTextForCurrentTurn: meta.textContent,
    }));
    return await runAssistantReplyForLastUserTurn({
      draft,
      threadWithUserMsg: savedThread,
      userMessageText: userMsg.content,
      effectiveFocus: xzFocusHint.value,
      forceDeliver: userMsg.intent === 'deliver',
      currentAttachments: payloads,
      ctrl,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return false;
    xzCopilotError.value = (err as Error)?.message ?? '重刷请求失败';
    return false;
  } finally {
    if (activeCopilotAbort === ctrl) activeCopilotAbort = null;
    xzCopilotBusy.value = false;
    xzCopilotStatus.value = '';
    xzStreamingBubble.value = null;
  }
}

/**
 * 编辑某条历史用户发言并从该轮重新往下对话（自动保留该条原有的参考附件与立绘识图结果）。
 */
export async function resendEditedUserMessage(
  userMessageId: string,
  nextContent: string,
): Promise<boolean> {
  const draft = xzActiveDraft.value;
  const clean = nextContent.trim();
  if (!draft || !clean || xzCopilotBusy.value) return false;
  const curThread =
    xzActiveThread.value.draftId === draft.draftId
      ? xzActiveThread.value
      : await loadCardThread(draft.draftId);
  const oldMsg = curThread.messages.find((m) => m.id === userMessageId && m.role === 'user');
  if (!oldMsg) return false;

  const { nextThread } = truncateThreadFromMessage(curThread, userMessageId);
  await persistCardThread(nextThread);

  return sendXingZaiTurn({
    userMessage: clean,
    focusHint: xzFocusHint.value,
    forceDeliver: oldMsg.intent === 'deliver',
    reuseAttachments: oldMsg.attachments,
  });
}

/**
 * 删除单条聊天气泡（清理聊歪的废话，防止污染后续记忆）。
 */
export async function deleteXingZaiMessage(messageId: string): Promise<void> {
  const draft = xzActiveDraft.value;
  if (!draft || xzCopilotBusy.value) return;
  const curThread =
    xzActiveThread.value.draftId === draft.draftId
      ? xzActiveThread.value
      : await loadCardThread(draft.draftId);
  const { nextThread, removed } = removeMessageFromThread(curThread, messageId);
  await persistCardThread(nextThread);
  if (removed?.attachments) {
    for (const att of removed.attachments) {
      if (att.blobKey) {
        const cachedUrl = attachmentObjectUrlCache.get(att.blobKey);
        if (cachedUrl) {
          try {
            URL.revokeObjectURL(cachedUrl);
          } catch {
            /* ignore */
          }
          attachmentObjectUrlCache.delete(att.blobKey);
        }
        await idbDel(att.blobKey);
      }
    }
  }
}

/**
 * 一键将当前多轮对话中已敲定的共识跨板块整理为提案卡（无需预锁单一字段）。
 */
export async function deliverFromXingZaiDiscussion(params?: {
  focusHint?: FocusTargetHint | null;
  extraNote?: string;
  module?: XingZhuanModuleId;
  targetField?: string;
  targetFieldLabel?: string;
  targetItemId?: string;
  currentText?: string;
}): Promise<boolean> {
  const focus =
    params?.focusHint !== undefined
      ? params.focusHint
      : params?.module && params?.targetField && params?.targetFieldLabel
        ? {
            module: params.module,
            targetField: params.targetField,
            targetFieldLabel: params.targetFieldLabel,
            ...(params.targetItemId ? { targetItemId: params.targetItemId } : {}),
          }
        : xzFocusHint.value;

  const promptText =
    params?.extraNote?.trim() ||
    (focus
      ? `按我们刚才聊定的共识，帮我整理输出「${focus.targetFieldLabel}」（及顺带敲定的关联板块）提案稿。`
      : '按我们刚才聊定的方向和细节，把已经敲定的板块直接整理成卡片提案给我确认。');

  return sendXingZaiTurn({
    userMessage: promptText,
    focusHint: focus,
    forceDeliver: true,
  });
}

export async function runXingZhuanCopilot(params: {
  module: XingZhuanModuleId;
  targetField: string;
  targetFieldLabel: string;
  targetItemId?: string;
  currentText: string;
  userInstruction: string;
  mode: CopilotActionMode;
}): Promise<boolean> {
  return sendXingZaiTurn({
    focusHint: {
      module: params.module,
      targetField: params.targetField,
      targetFieldLabel: params.targetFieldLabel,
      ...(params.targetItemId ? { targetItemId: params.targetItemId } : {}),
    },
    userMessage:
      params.userInstruction.trim() ||
      `请按当前模块规范为「${params.targetFieldLabel}」${params.mode === 'draft' ? '起草正式稿' : '优化改稿'}。`,
    forceDeliver: true,
  });
}

/**
 * 将单张 `XingZaiProposalItem`（或用户在展开对比里勾选合并后的文本）应用到当前角色卡草稿，并记入 15 版撤销历史。
 */
export function applyProposalItemToActiveDraft(
  item: XingZaiProposalItem,
  overrideMergedText?: string,
): boolean {
  const draft = xzActiveDraft.value;
  if (!draft) return false;
  const mergedText = overrideMergedText !== undefined ? overrideMergedText : item.proposedText;
  const desc = resolveCanonicalTargetDescriptor(item.targetKey);
  const canonicalKey = desc?.canonicalKey ?? item.targetKey;

  // 1. 世界书条目
  if (item.module === 'worldbook' || canonicalKey.startsWith('worldbook_entry')) {
    let entryPatch = item.parsedWorldEntry;
    try {
      entryPatch = JSON.parse(mergedText) as Partial<XingZhuanWorldEntry>;
    } catch {
      /* fallback to parsedWorldEntry */
    }
    if (!entryPatch) {
      toast('warning', '采纳的世界书条目 JSON 格式无效，请检查');
      return false;
    }
    const list = [...draft.worldbook.entries];
    const idx = item.targetItemId ? list.findIndex(e => e.id === item.targetItemId)
      : list.findIndex(e => e.comment.trim() && e.comment.trim() === entryPatch.comment?.trim());
    if (item.targetItemId && idx < 0) {
      toast('warning', '目标条目已删除，请重新生成提案');
      return false;
    }
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...entryPatch, id: list[idx].id, uid: list[idx].uid };
    } else {
      const nextUid = list.reduce((m, e) => Math.max(m, e.uid), -1) + 1;
      list.push({ ...createBlankWorldEntry(nextUid), ...entryPatch });
    }
    saveWorldbookRevision(list, '采纳前 · ' + item.targetLabel);
    return true;
  }

  // 2. 本卡正则
  if (item.module === 'regex' || canonicalKey.startsWith('regex_rule')) {
    let rxPatch = item.parsedRegexRule;
    try {
      rxPatch = JSON.parse(mergedText) as Partial<XingZhuanRegexRule>;
    } catch {
      /* fallback to parsedRegexRule */
    }
    if (!rxPatch) {
      toast('warning', '采纳的正则 JSON 格式无效，请检查');
      return false;
    }
    mutateActiveDraft(
      (prev) => {
        const list = [...prev.regexScripts];
        let idx = item.targetItemId ? list.findIndex((r) => r.id === item.targetItemId) : -1;
        if (idx < 0 && rxPatch?.scriptName) {
          idx = list.findIndex(
            (r) => r.scriptName.trim() && r.scriptName.trim() === rxPatch!.scriptName!.trim(),
          );
        }
        if (idx >= 0) {
          list[idx] = { ...list[idx], ...rxPatch };
        } else {
          list.push({ ...createBlankRegexRule(), ...rxPatch });
        }
        return { ...prev, regexScripts: list };
      },
      {
        fieldKey: `rx:${item.targetItemId || rxPatch.scriptName || 'new'}`,
        previousValue: item.baseText,
        newValue: mergedText,
        source: 'ai',
        summary: `${WRITER_ASSISTANT_NAME}提案采纳 · ${item.targetLabel}`,
      },
    );
    return true;
  }

  // 3. 创作规则（`rule:style` 等）
  if (desc?.ruleId) {
    const rid = desc.ruleId;
    const prevVal = draft.rules.find((r) => r.id === rid)?.content ?? '';
    mutateActiveDraft(
      (prev) => ({
        ...prev,
        rules: prev.rules.map((r) =>
          r.id === rid ? { ...r, enabled: true, content: mergedText } : r,
        ),
      }),
      {
        fieldKey: rid,
        previousValue: prevVal,
        newValue: mergedText,
        source: 'ai',
        summary: `${WRITER_ASSISTANT_NAME}提案采纳 · ${item.targetLabel}`,
      },
    );
    return true;
  }

  // 4. 主开场白与备选开场白
  if (canonicalKey === 'first_mes') {
    const prevVal = draft.greetings.firstMes;
    mutateActiveDraft(
      (prev) => ({ ...prev, greetings: { ...prev.greetings, firstMes: mergedText } }),
      {
        fieldKey: 'greeting_0',
        previousValue: prevVal,
        newValue: mergedText,
        source: 'ai',
        summary: `${WRITER_ASSISTANT_NAME}提案采纳 · 主开场白`,
      },
    );
    return true;
  }

  if (desc?.altGreetingIndex !== undefined) {
    if (desc.altGreetingIndex === 'new') {
      const newIdx = draft.greetings.alternateGreetings.length + 1;
      mutateActiveDraft(
        (prev) => ({
          ...prev,
          greetings: {
            ...prev.greetings,
            alternateGreetings: [...prev.greetings.alternateGreetings, mergedText],
          },
        }),
        {
          fieldKey: `greeting_${newIdx}`,
          previousValue: '',
          newValue: mergedText,
          source: 'ai',
          summary: `${WRITER_ASSISTANT_NAME}提案采纳 · 新增备选开场白 #${newIdx}`,
        },
      );
      return true;
    }
    const idx = desc.altGreetingIndex;
    const prevVal = draft.greetings.alternateGreetings[idx - 1] ?? '';
    mutateActiveDraft(
      (prev) => {
        const alts = [...prev.greetings.alternateGreetings];
        while (alts.length < idx) alts.push('');
        alts[idx - 1] = mergedText;
        return { ...prev, greetings: { ...prev.greetings, alternateGreetings: alts } };
      },
      {
        fieldKey: `greeting_${idx}`,
        previousValue: prevVal,
        newValue: mergedText,
        source: 'ai',
        summary: `${WRITER_ASSISTANT_NAME}提案采纳 · 备选开场白 #${idx}`,
      },
    );
    return true;
  }

  // 5. 基础元数据与角色标量字段
  let historyKey = canonicalKey;
  const currentBase = readDraftBaseTextForTarget(draft, canonicalKey).baseText;
  mutateActiveDraft(
    (prev) => {
      if (
        canonicalKey === 'name' ||
        canonicalKey === 'creator' ||
        canonicalKey === 'creator_notes' ||
        canonicalKey === 'character_version'
      ) {
        return { ...prev, meta: { ...prev.meta, [canonicalKey]: mergedText.trim() } };
      }
      if (canonicalKey === 'tags') {
        const tags = mergedText
          .split(/[,，、\n]+/)
          .map((t) => t.trim())
          .filter(Boolean);
        return { ...prev, meta: { ...prev.meta, tags } };
      }
      if (canonicalKey in prev.character) {
        return {
          ...prev,
          character: { ...prev.character, [canonicalKey]: mergedText },
        };
      }
      if (canonicalKey in prev.habitat && canonicalKey !== 'target' && canonicalKey !== 'characterName') {
        historyKey = `habitat:${canonicalKey}`;
        return {
          ...prev,
          habitat: { ...prev.habitat, [canonicalKey]: mergedText },
        };
      }
      return prev;
    },
    {
      fieldKey: historyKey,
      previousValue: currentBase,
      newValue: mergedText,
      source: 'ai',
      summary: `${WRITER_ASSISTANT_NAME}提案采纳 · ${item.targetLabel}`,
    },
  );
  return true;
}

async function setMessageProposalStatuses(
  draftId: string,
  messageId: string,
  updater: (p: XingZaiProposalItem) => XingZaiProposalItem,
): Promise<void> {
  const cur =
    xzActiveThread.value.draftId === draftId
      ? xzActiveThread.value
      : await loadCardThread(draftId);
  const nextMsgs = cur.messages.map((m) =>
    m.id === messageId && m.proposals
      ? { ...m, proposals: m.proposals.map(updater) }
      : m,
  );
  await persistCardThread({ ...cur, messages: nextMsgs });
}

/**
 * 采纳气泡中的单张提案卡写入草稿（支持直接整卡采纳，也支持在展开红绿对比时传入局部勾选后的文本）。
 */
export async function acceptMessageProposalItem(
  messageId: string,
  proposalId: string,
  overrideMergedText?: string,
): Promise<boolean> {
  const draft = xzActiveDraft.value;
  if (!draft) return false;
  const msg = xzActiveThread.value.messages.find((m) => m.id === messageId);
  const item = msg?.proposals?.find((p) => p.id === proposalId);
  if (!item) return false;

  const ok = applyProposalItemToActiveDraft(item, overrideMergedText);
  if (!ok) return false;

  // 新手模式下采纳提案后，清除手动锁步以便进度轨道自然推进到下一阶段
  xzActiveBeginnerStep.value = null;

  await setMessageProposalStatuses(draft.draftId, messageId, (p) =>
    p.id === proposalId ? { ...p, status: 'accepted' } : p,
  );
  toast('success', `已写入「${item.targetLabel}」（随时可在编辑器一键回退）`);
  return true;
}

/**
 * 一键采纳同一条气泡中所有待确认的跨板块提案。
 */
export async function acceptAllMessageProposals(messageId: string): Promise<number> {
  const draft = xzActiveDraft.value;
  if (!draft) return 0;
  const msg = xzActiveThread.value.messages.find((m) => m.id === messageId);
  const pendingItems = (msg?.proposals ?? []).filter((p) => p.status === 'pending');
  if (pendingItems.length === 0) return 0;

  const acceptedIds = new Set<string>();
  for (const item of pendingItems) {
    if (applyProposalItemToActiveDraft(item)) {
      acceptedIds.add(item.id);
    }
  }
  if (acceptedIds.size === 0) return 0;

  xzActiveBeginnerStep.value = null;
  await setMessageProposalStatuses(draft.draftId, messageId, (p) =>
    acceptedIds.has(p.id) ? { ...p, status: 'accepted' } : p,
  );
  toast('success', `已将 ${acceptedIds.size} 项提案一并写入角色卡草稿`);
  return acceptedIds.size;
}

/**
 * 放弃气泡中的单张提案卡。
 */
export async function discardMessageProposalItem(
  messageId: string,
  proposalId: string,
): Promise<void> {
  const draft = xzActiveDraft.value;
  if (!draft) return;
  await setMessageProposalStatuses(draft.draftId, messageId, (p) =>
    p.id === proposalId ? { ...p, status: 'discarded' } : p,
  );
}

export function updatePendingHunkDecision(hunkId: string, decision: DiffDecision): void {
  const rev = xzPendingReview.value;
  if (!rev) return;
  xzPendingReview.value = {
    ...rev,
    hunks: setHunkDecision(rev.hunks, hunkId, decision),
  };
}

export function updateAllPendingHunkDecisions(decision: DiffDecision): void {
  const rev = xzPendingReview.value;
  if (!rev) return;
  xzPendingReview.value = {
    ...rev,
    hunks: setAllHunkDecisions(rev.hunks, decision),
  };
}

export function discardPendingCopilotReview(): void {
  const rev = xzPendingReview.value;
  const draft = xzActiveDraft.value;
  if (rev?.sourceMessageId && draft) {
    void updateThreadMessageProposalStatus(draft.draftId, rev.sourceMessageId, 'discarded');
  }
  xzPendingReview.value = null;
}

export function commitPendingCopilotReview(): boolean {
  const rev = xzPendingReview.value;
  const draft = xzActiveDraft.value;
  if (!rev || !draft) return false;
  const mergedText = applyCardDiffHunks(rev.hunks);
  const ok = applyProposalItemToActiveDraft(
    {
      id: createXingZaiMessageId('xzp'),
      module: rev.module,
      targetKey: rev.targetField,
      targetLabel: rev.targetFieldLabel,
      targetItemId: rev.targetItemId,
      isNewContent: !rev.baseText.trim(),
      baseText: rev.baseText,
      proposedText: mergedText,
      summaryLine: '',
      parsedWorldEntry: rev.parsedWorldEntry,
      parsedRegexRule: rev.parsedRegexRule,
      status: 'pending',
    },
    mergedText,
  );
  if (!ok) return false;
  void updateThreadMessageProposalStatus(draft.draftId, rev.sourceMessageId, 'accepted');
  xzPendingReview.value = null;
  toast('success', `已将审阅内容应用到「${rev.targetFieldLabel}」`);
  return true;
}

// ------------------------------------------------ 免建档多轮试跑 ---

export async function runXingZhuanTrialTurn(params: {
  userMessage: string;
  greetingIndex?: number;
}): Promise<boolean> {
  const draft = xzActiveDraft.value;
  if (!draft || xzTrialBusy.value) return false;
  const cleanMsg = params.userMessage.trim();
  if (!cleanMsg) {
    toast('warning', '请先输入一句用于测试互动的玩家发言');
    return false;
  }

  xzTrialBusy.value = true;
  xzTrialError.value = '';

  trialId++;
  const ctrl = trialController = new AbortController();
  try {
    let curUserName = '玩家';
    let curUserDesc = '';
    try {
      const pId = currentPersona();
      curUserName = (pId ? personaName(pId) : '') || '玩家';
      curUserDesc = (pId ? personaDesc(pId) : '') || '';
    } catch {
      /* fallback when outside ST host */
    }

    const last = xzTrialResult.value;
    const previous = last?.greetingIndex === (params.greetingIndex ?? 0) ? last.turns : [];
    const plan = buildTrialRunPlan({
      previous,
      draft,
      userMessage: cleanMsg,
      greetingIndex: params.greetingIndex ?? 0,
      userName: curUserName,
      userPersona: curUserDesc,
    });

    const rawReply = await dispatchWriterSubApiChat(plan.messages, ctrl.signal, 0.82, undefined, {
      taskKind: 'trial',
    });
    const replyText = stripReasoningChain(rawReply);

    if (ctrl.signal.aborted || xzActiveDraft.value?.draftId !== draft.draftId || last !== xzTrialResult.value) return false;
    xzTrialResult.value = {
      turns: [...previous, { userMessage: cleanMsg, replyText: replyText || rawReply }],
      userMessage: cleanMsg,
      greetingIndex: params.greetingIndex ?? 0,
      replyText: replyText || rawReply,
      matchedGreenEntries: plan.matchedGreenEntries,
      alwaysEntriesCount: plan.alwaysEntriesCount,
      timestamp: new Date().toLocaleTimeString(),
    };
    return true;
  } catch (err) {
    if (!ctrl.signal.aborted) xzTrialError.value = String(err);
    return false;
  } finally {
    trialController = undefined;
    xzTrialBusy.value = false;
  }
}

// ------------------------------------------------ 三方冲突检查与写回酒馆 ---

export interface WritebackPreflightResult {
  isNewCard: boolean;
  localChangedFields: TrackedCardFieldKey[];
  conflicts: FieldConflictItem[];
  /** 若即将改写外部绑定世界书，列出同样绑定了该世界书的其他角色卡名称（供提示作者） */
  sharedWorldOtherCards: string[];
  remoteSnapshot?: XingZhuanDraft;
}

function findOtherCardsSharingWorld(worldName: string, selfAvatar: string): string[] {
  if (!worldName) return [];
  const out: string[] = [];
  for (const ch of allCharacters()) {
    if (!ch?.avatar || ch.avatar === selfAvatar) continue;
    if (String(ch.data?.extensions?.world ?? '').trim() === worldName) {
      out.push(String(ch.name ?? ch.avatar));
    }
  }
  return out;
}

export async function preflightWritebackToTavern(): Promise<WritebackPreflightResult | null> {
  const draft = xzActiveDraft.value;
  if (!draft) return null;

  if (!draft.sourceAvatar || !findChar(draft.sourceAvatar)) {
    return {
      isNewCard: true,
      localChangedFields: [],
      conflicts: [],
      sharedWorldOtherCards: [],
    };
  }

  const live = await buildLiveDraftFromTavernAvatar(draft.sourceAvatar);
  if (!live) {
    throw new Error('无法拉取酒馆中该角色卡的最新状态，请确认角色未被删除');
  }

  const diff = detectThreeWayConflicts(draft.baselineFingerprints, draft, live.draft);
  const boundWorld = draft.worldbook.boundWorldName;
  const sharedWorldOtherCards =
    boundWorld && diff.localChangedFields.includes('worldbook')
      ? findOtherCardsSharingWorld(boundWorld, draft.sourceAvatar)
      : [];

  return {
    isNewCard: false,
    localChangedFields: diff.localChangedFields,
    conflicts: diff.conflicts,
    sharedWorldOtherCards,
    remoteSnapshot: live.draft,
  };
}

function feedHostFileInput(inputId: string, file: File, eventName: 'change' | 'input'): boolean {
  const input = document.getElementById(inputId) as HTMLInputElement | null;
  if (!input) return false;
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  input.dispatchEvent(new Event(eventName, { bubbles: true }));
  return true;
}

async function captureCharacterImportReply(start: () => void): Promise<unknown> {
  const orig = window.fetch;
  let reply: Promise<unknown> | undefined;
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const res = orig(input, init);
    const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!reply && /\/api\/characters\/import(?:[?#]|$)/.test(href)) {
      reply = res
        .then((r) => (r.ok ? r.clone().json() : { error: true }))
        .catch(() => ({ error: true }));
    }
    return res;
  };
  try {
    start();
  } finally {
    window.fetch = orig;
  }
  return reply;
}

function pickUniqueNewWorldBookName(preferred: string, charName: string): string {
  const base =
    (preferred || `${charName || '角色'}的世界书`)
      .replace(/[\\/:*?"<>|]/g, '_')
      .trim() || '角色世界书';
  const existing = new Set(worldNames());
  if (!existing.has(base)) return base;
  let n = 2;
  while (existing.has(`${base} (${n})`)) n++;
  return `${base} (${n})`;
}

async function importNewCardIntoTavern(
  draft: XingZhuanDraft,
  coverBlob: Blob | null,
): Promise<{ avatar: string; boundWorldName: string } | null> {
  const pngFile = await buildExportedCardPngFile(draft, coverBlob);
  const beforeAvatars = new Set(allCharacters().map((c) => String(c.avatar)));

  const replyPromise = await captureCharacterImportReply(() => {
    if (!feedHostFileInput('character_import_file', pngFile, 'change')) {
      throw new Error('未找到酒馆原生的角色卡导入控件 (#character_import_file)');
    }
  });

  const reply = (await replyPromise) as { file_name?: unknown; error?: unknown } | undefined;
  if (reply?.error) {
    throw new Error('酒馆拒绝了本次新建角色入库请求');
  }

  const expectedAvatar =
    typeof reply?.file_name === 'string' && reply.file_name.trim()
      ? `${reply.file_name.trim()}.png`
      : '';

  const t0 = Date.now();
  let newAvatar: string | null = null;
  while (Date.now() - t0 < 12_000) {
    const list = allCharacters().map((c) => String(c.avatar));
    if (expectedAvatar && list.includes(expectedAvatar)) {
      newAvatar = expectedAvatar;
      break;
    }
    const added = list.find((a) => !beforeAvatars.has(a));
    if (added) {
      newAvatar = added;
      break;
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  if (!newAvatar) {
    await ctx().getCharacters?.();
    const list = allCharacters().map((c) => String(c.avatar));
    newAvatar =
      (expectedAvatar && list.includes(expectedAvatar) ? expectedAvatar : null) ??
      list.find((a) => !beforeAvatars.has(a)) ??
      null;
  }

  if (!newAvatar) return null;

  let finalBoundWorld = draft.worldbook.boundWorldName.trim();
  const effectiveWorld = compileEffectiveWorldEntries(draft.worldbook.entries, draft.rules);

  // 预先放行本卡正则并落盘绑定独立世界书，避免切卡时弹出英文确认框或出现卡内世界书/正则不生效
  if (draft.regexScripts.length > 0) {
    setCardRegexAllowed(newAvatar, true);
  }
  if (effectiveWorld.length > 0 && loaded.worldInfo?.saveWorldInfo) {
    const foundBeforeSelect = findChar(newAvatar);
    const currentHostWorld = String(foundBeforeSelect?.char?.data?.extensions?.world ?? '').trim();
    if (!currentHostWorld || !worldNames().includes(currentHostWorld)) {
      const preferredName = currentHostWorld || finalBoundWorld || draft.worldbook.bookName;
      const targetWorldName =
        preferredName && !worldNames().includes(preferredName)
          ? preferredName.replace(/[\\/:*?"<>|]/g, '_').trim()
          : pickUniqueNewWorldBookName(preferredName, draft.meta.name);
      const nextStWorld = draftWorldbookToStWorldInfo(draft, null);
      await loaded.worldInfo.saveWorldInfo(targetWorldName, nextStWorld, true);
      await loaded.worldInfo.updateWorldInfoList?.();
      invalidateWorldBookCounts(targetWorldName);
      if (foundBeforeSelect && typeof ctx().writeExtensionField === 'function') {
        await ctx().writeExtensionField(foundBeforeSelect.chid, 'world', targetWorldName);
      }
      finalBoundWorld = targetWorldName;
    } else {
      finalBoundWorld = currentHostWorld;
    }
    skipWorldPrompt(newAvatar);
  }

  const found = findChar(newAvatar);
  if (found && typeof ctx().selectCharacterById === 'function') {
    await ctx().selectCharacterById(found.chid);
  }
  return { avatar: newAvatar, boundWorldName: finalBoundWorld };
}

function mergeDraftWithRemoteResolutions(
  local: XingZhuanDraft,
  remote: XingZhuanDraft,
  resolutions: Partial<Record<TrackedCardFieldKey, 'local' | 'remote'>>,
): XingZhuanDraft {
  const next = JSON.parse(JSON.stringify(local)) as XingZhuanDraft;
  for (const [k, choice] of Object.entries(resolutions) as Array<
    [TrackedCardFieldKey, 'local' | 'remote']
  >) {
    if (choice !== 'remote') continue;
    switch (k) {
      case 'name':
      case 'creator':
      case 'creator_notes':
      case 'character_version':
        next.meta[k] = remote.meta[k];
        break;
      case 'tags':
        next.meta.tags = [...remote.meta.tags];
        break;
      case 'description':
      case 'personality':
      case 'scenario':
      case 'mes_example':
      case 'system_prompt':
      case 'post_history_instructions':
        next.character[k] = remote.character[k];
        break;
      case 'first_mes':
        next.greetings.firstMes = remote.greetings.firstMes;
        break;
      case 'alternate_greetings':
        next.greetings.alternateGreetings = [...remote.greetings.alternateGreetings];
        break;
      case 'worldbook':
        next.worldbook = JSON.parse(JSON.stringify(remote.worldbook));
        break;
      case 'regex_scripts':
        next.regexScripts = JSON.parse(JSON.stringify(remote.regexScripts));
        break;
    }
  }
  return next;
}

/**
 * 执行写回酒馆：
 * - 新建卡或外部导入卡：走酒馆导入接口入库并自动选中；
 * - 已有卡：按双端冲突选择合并后，仅写回真正发生变更的字段（封面 / 标量属性与开场白 / 外部或内嵌世界书 / 本卡正则四路分流）。
 */
export async function executeWritebackToTavern(
  conflictResolutions: Partial<Record<TrackedCardFieldKey, 'local' | 'remote'>> = {},
): Promise<boolean> {
  const current = xzActiveDraft.value;
  if (!current || xzWritebackBusy.value) return false;

  xzWritebackBusy.value = true;
  try {
    await flushActiveDraftSave();

    // 路径 A：新建卡 / 外部文件卡首次入库
    if (!current.sourceAvatar || !findChar(current.sourceAvatar)) {
      const imported = await importNewCardIntoTavern(current, xzActiveCoverBlob.value);
      if (!imported) {
        toast('warning', '角色入库请求已发送，但列表中尚未刷出新卡，请刷新页面查看');
        return false;
      }
      const nextWorldbook = imported.boundWorldName
        ? {
            ...current.worldbook,
            boundWorldName: imported.boundWorldName,
            bookName: current.worldbook.bookName || imported.boundWorldName,
          }
        : current.worldbook;
      const draftWithWorld: XingZhuanDraft = {
        ...current,
        worldbook: nextWorldbook,
      };
      const fp = computeDraftFingerprints(draftWithWorld);
      const updatedDraft: XingZhuanDraft = {
        ...draftWithWorld,
        sourceAvatar: imported.avatar,
        sourceKind: 'tavern',
        coverChanged: false,
        baselineFingerprints: fp,
        importSelfFingerprints: fp,
      };
      xzActiveDraft.value = updatedDraft;
      await persistDraftNow(updatedDraft, xzActiveHistory.value);
      archiveVersion.value++;
      refreshEnv();
      toast('success', `已将「${updatedDraft.meta.name}」写入酒馆角色库并自动选中`);
      return true;
    }

    // 路径 B：写回已有角色卡
    const avatar = current.sourceAvatar;
    const live = await buildLiveDraftFromTavernAvatar(avatar);
    if (!live) {
      toast('error', '找不到目标角色卡，可能已在酒馆中被重命名或删除');
      return false;
    }

    const mergedDraft = mergeDraftWithRemoteResolutions(current, live.draft, conflictResolutions);
    const liveFp = computeDraftFingerprints(live.draft);
    const targetFp = computeDraftFingerprints(mergedDraft);

    const fieldsToWrite = (Object.keys(targetFp) as TrackedCardFieldKey[]).filter(
      (k) => targetFp[k] !== liveFp[k],
    );

    if (fieldsToWrite.length === 0 && !mergedDraft.coverChanged) {
      const aligned: XingZhuanDraft = {
        ...mergedDraft,
        baselineFingerprints: liveFp,
      };
      xzActiveDraft.value = aligned;
      await persistDraftNow(aligned, xzActiveHistory.value);
      toast('info', '所有字段与酒馆当前内容一致，无需重复写回');
      return true;
    }

    const c = ctx();

    // 第 1 路：如果更换过封面图，走宿主原位替换 PNG（同时保留该卡原有最后聊天指针与置顶 fav）
    if (mergedDraft.coverChanged && xzActiveCoverBlob.value) {
      const script = await stModule('/script.js');
      if (typeof script?.processDroppedFiles !== 'function') {
        throw new Error('当前酒馆环境未暴露图片替换接口，请先导出 PNG 再手动替换');
      }
      const oldChar = findChar(avatar)?.char;
      const keep = {
        chat: oldChar?.chat,
        fav: oldChar?.fav,
        favExt: oldChar?.data?.extensions?.fav ?? oldChar?.fav,
      };
      const wasOpenChat =
        c.characters?.[c.characterId]?.avatar === avatar ? c.characters[c.characterId].chat : null;
      const pngFile = await buildExportedCardPngFile(mergedDraft, xzActiveCoverBlob.value);
      await script.processDroppedFiles([pngFile], new Map([[pngFile, avatar]]));
      if (keep.chat) {
        await fetch('/api/characters/merge-attributes', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: characterMergeBody(
            avatar,
            { extensions: { fav: keep.favExt } },
            { fav: keep.fav },
            keep.chat,
          ),
        });
      }
      if (wasOpenChat && typeof script.openCharacterChat === 'function') {
        await script.openCharacterChat(wasOpenChat);
      }
    }

    // 第 2 路：标量字段 + 开场白 + 内嵌 character_book 走 `/api/characters/merge-attributes`
    const projected = projectDraftToCardJson(mergedDraft, { forceCcv3: true }) as {
      data?: Record<string, unknown>;
    };
    const projData = projected.data ?? {};
    const dataPatch: Record<string, unknown> = {};
    const legacyPatch: Record<string, unknown> = {};

    const scalarPairs: Array<{ field: TrackedCardFieldKey; dataKey: string; legacyKey?: string }> = [
      { field: 'name', dataKey: 'name', legacyKey: 'name' },
      { field: 'creator', dataKey: 'creator' },
      { field: 'creator_notes', dataKey: 'creator_notes', legacyKey: 'creatorcomment' },
      { field: 'tags', dataKey: 'tags', legacyKey: 'tags' },
      { field: 'character_version', dataKey: 'character_version' },
      { field: 'description', dataKey: 'description', legacyKey: 'description' },
      { field: 'personality', dataKey: 'personality', legacyKey: 'personality' },
      { field: 'scenario', dataKey: 'scenario', legacyKey: 'scenario' },
      { field: 'mes_example', dataKey: 'mes_example', legacyKey: 'mes_example' },
      { field: 'system_prompt', dataKey: 'system_prompt' },
      { field: 'post_history_instructions', dataKey: 'post_history_instructions' },
      { field: 'first_mes', dataKey: 'first_mes', legacyKey: 'first_mes' },
      { field: 'alternate_greetings', dataKey: 'alternate_greetings' },
    ];

    for (const pair of scalarPairs) {
      if (!fieldsToWrite.includes(pair.field)) continue;
      const val = projData[pair.dataKey];
      dataPatch[pair.dataKey] = val;
      if (pair.legacyKey) {
        legacyPatch[pair.legacyKey] = val;
      }
    }

    // 第 3 路：世界书写回（外部绑定书写 `saveWorldInfo`，原卡未绑书但新增条目时自动建书并绑定，同时同步卡内 `character_book`）
    let newlyBoundWorldName = '';
    if (fieldsToWrite.includes('worldbook')) {
      const effectiveWorld = compileEffectiveWorldEntries(
        mergedDraft.worldbook.entries,
        mergedDraft.rules,
      );
      const boundName = mergedDraft.worldbook.boundWorldName.trim();
      if (loaded.worldInfo?.saveWorldInfo) {
        if (boundName) {
          const existingWorldData = worldNames().includes(boundName)
            ? await loadHostWorldBookData(boundName)
            : null;
          const nextStWorld = draftWorldbookToStWorldInfo(mergedDraft, existingWorldData);
          await loaded.worldInfo.saveWorldInfo(boundName, nextStWorld, true);
          await loaded.worldInfo.updateWorldInfoList?.();
          invalidateWorldBookCounts(boundName);
          if (!worldNames().includes(boundName) || findChar(avatar)?.char?.data?.extensions?.world !== boundName) {
            newlyBoundWorldName = boundName;
          }
          skipWorldPrompt(avatar);
        } else if (effectiveWorld.length > 0) {
          const createdWorldName = pickUniqueNewWorldBookName(
            mergedDraft.worldbook.bookName,
            mergedDraft.meta.name,
          );
          const nextStWorld = draftWorldbookToStWorldInfo(mergedDraft, null);
          await loaded.worldInfo.saveWorldInfo(createdWorldName, nextStWorld, true);
          await loaded.worldInfo.updateWorldInfoList?.();
          invalidateWorldBookCounts(createdWorldName);
          newlyBoundWorldName = createdWorldName;
          mergedDraft.worldbook.boundWorldName = createdWorldName;
          if (!mergedDraft.worldbook.bookName.trim()) {
            mergedDraft.worldbook.bookName = createdWorldName;
          }
          skipWorldPrompt(avatar);
        }
      }
      dataPatch.character_book =
        effectiveWorld.length > 0 || mergedDraft.worldbook.bookName
          ? (projData.character_book ?? {
              name: mergedDraft.worldbook.bookName || `${mergedDraft.meta.name}的世界书`,
              entries: effectiveWorld.map(worldEntryToCharacterBookEntry),
            })
          : null;
      if (newlyBoundWorldName && typeof c.writeExtensionField !== 'function') {
        const prevExt = (findChar(avatar)?.char?.data?.extensions ?? {}) as Record<string, unknown>;
        dataPatch.extensions = { ...prevExt, world: newlyBoundWorldName };
      }
    }

    if (Object.keys(dataPatch).length > 0) {
      const res = await fetch('/api/characters/merge-attributes', {
        method: 'POST',
        headers: c.getRequestHeaders?.() ?? { 'Content-Type': 'application/json' },
        body: characterMergeBody(avatar, dataPatch, legacyPatch),
      });
      if (!res.ok) {
        throw new Error(`写回角色字段失败（HTTP ${res.status}）`);
      }

      // 同步宿主内存对象与 Luker 单卡缓存
      let refreshed = false;
      if (typeof c.getOneCharacter === 'function') {
        try {
          const resource = await stModule('/scripts/character/resource-read.js');
          await resource?.invalidateCharacterResource?.(avatar);
          refreshed = await c.getOneCharacter(avatar, { preserveChat: true });
        } catch {
          /* fallback below */
        }
      }
      const liveFound = findChar(avatar);
      if (liveFound && !refreshed) {
        Object.assign(liveFound.char, legacyPatch);
        Object.assign((liveFound.char.data ??= {}), dataPatch);
      }

      // 若改了当前正在聊的角色的开场白，同步第 0 层 swipes
      if (
        (fieldsToWrite.includes('first_mes') || fieldsToWrite.includes('alternate_greetings')) &&
        currentCharacter()?.avatar === avatar &&
        Array.isArray(c.chat) &&
        c.chat[0]
      ) {
        const allGreet = [mergedDraft.greetings.firstMes, ...mergedDraft.greetings.alternateGreetings];
        c.chat[0].swipes = [...allGreet];
        const sid = Number(c.chat[0].swipe_id ?? 0);
        if (allGreet[sid] !== undefined) {
          c.chat[0].mes = allGreet[sid];
        }
        await c.saveChatConditional?.();
        greetingsTick.value++;
      }

      if (liveFound && newlyBoundWorldName && typeof c.writeExtensionField === 'function') {
        await c.writeExtensionField(liveFound.chid, 'world', newlyBoundWorldName);
      }

      if (liveFound && c.eventTypes?.CHARACTER_EDITED) {
        await Promise.resolve(
          c.eventSource.emit(c.eventTypes.CHARACTER_EDITED, {
            detail: { id: liveFound.chid, character: liveFound.char },
          }),
        ).catch(() => {});
      }
    }

    // 第 4 路：本卡正则写回（先投影为干净原生 RegexScriptData，再走已兼容 ST / Luker 的 `saveCardRegexes` 并自动放行权限）
    if (fieldsToWrite.includes('regex_scripts')) {
      const unifiedItems: UnifiedRegexItem[] = mergedDraft.regexScripts
        .map((r, i) => normalizeRegexItem(regexRuleToNativePayload(r), i, 'character', {}))
        .filter((x): x is UnifiedRegexItem => x !== null);
      const okRx = await saveCardRegexes(avatar, unifiedItems);
      if (!okRx) {
        throw new Error('角色文字字段已保存，但本卡正则未能落盘，请在打开该角色卡后再试');
      }
      if (mergedDraft.regexScripts.length > 0) {
        setCardRegexAllowed(avatar, true);
      }
    }

    const newBaseline = computeDraftFingerprints(mergedDraft);
    const finalized: XingZhuanDraft = {
      ...mergedDraft,
      coverChanged: false,
      baselineFingerprints: newBaseline,
    };
    xzActiveDraft.value = finalized;
    await persistDraftNow(finalized, xzActiveHistory.value);
    archiveVersion.value++;
    refreshEnv();
    toast('success', `已将「${finalized.meta.name}」的修改安全写回酒馆`);
    return true;
  } catch (err) {
    toast('error', `写回酒馆失败：${(err as Error)?.message ?? '未知错误'}`);
    return false;
  } finally {
    xzWritebackBusy.value = false;
  }
}

export function estimatePermanentCardTokens(draft: XingZhuanDraft): {
  total: number;
  byField: Record<keyof XingZhuanDraft['character'], number>;
  worldAlways: number;
  rulesEnabled: number;
} {
  const byField = {
    description: estimateTokens(draft.character.description),
    personality: estimateTokens(draft.character.personality),
    scenario: estimateTokens(draft.character.scenario),
    mes_example: estimateTokens(draft.character.mes_example),
    system_prompt: estimateTokens(draft.character.system_prompt),
    post_history_instructions: estimateTokens(draft.character.post_history_instructions),
  };
  const worldAlways = draft.worldbook.entries
    .filter((e) => e.enabled && e.mode === 'always')
    .reduce((sum, e) => sum + estimateTokens(e.content), 0);
  const rulesEnabled = draft.rules
    .filter((r) => r.enabled && r.content.trim())
    .reduce((sum, r) => sum + estimateTokens(r.content), 0);

  const total =
    byField.description +
    byField.personality +
    byField.scenario +
    byField.system_prompt +
    byField.post_history_instructions +
    worldAlways +
    rulesEnabled;

  return { total, byField, worldAlways, rulesEnabled };
}
