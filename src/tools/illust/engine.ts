import { savedChatConfig } from '../../core/chatToolConfig';
import { characterByAvatar } from '../../st/characterIndex';
import { ImageOrderPending } from '../../core/imageOrder';
import { canImportCachedVibes, lukerStyles, lukerVibeMode, type VibeBundle } from './lukerVibe';
import { fetchDirectApi, proxyLoginConflict } from '../../core/tavernProxyAuth';
import { canUseLukerImageKey, naiKeyHint, projectNaiConnection, resolveNaiAccess, resolveNaiQuotaAccess } from '../studio/naiConnection';
import { waitForLukerCheck, lukerNaiV5, usesAstraNai, NaiImageUnconfirmed, NativeNaiUnavailable, naiGenerationBody, naiNativeGeneration, canQueryNaiQuota, requestNai, requestNaiImage, requestNativeNai } from '../../core/naiTransport';
import { resolveScene } from '../../core/sceneRules';
import { groupFor, planLines, rateKey, SceneAdmission, type LineProfile, type SceneLineGroup } from '../../core/sceneLines';
import { sceneConnection } from './sceneConnections';
const sceneAdmission = new SceneAdmission();
// A per-generation flag; never serialized, never changes a global setting.
const strictScene = Symbol('bound image line');
type GenerationConfig = IllustConfig & {readonly [strictScene]?:()=>void};
import { BonusBatch, captureIllustrationTarget, stillOnIllustrationTarget, type BonusResult, type IllustrationTarget } from './bonusRun';
import { bonusPlanMatches, bonusOutputMatches } from '../../core/bonusScene';
import { snapshotNaiRequest, type NaiGenerationRecord } from '../../core/naiHistory';
import { profileEmpty } from '../env/profile';
import { naiCredentialVersion, directorAddressChanged, missingShared, rememberSharedKey, resolveSharedApi, sharedEntry, sharedUrl, vaultRef } from '../studio/sharedApi';
import { rememberStyle } from '../../core/styleShortcuts';
import { startRequestAudit, type RequestAuditSession } from '../../core/requestAudit';
/**
 * 剧情文生图运行时调度器：
 * - 调用酒馆当前聊天模型或独立 OpenAI 兼容小模型执行「分槽位 AI 导演」与「人设外貌 Tag 一键提炼」；
 * - 对接四大生图通道：NovelAI (v3/v4/v4.5 酒馆免跨域代理 + 直连/反代 ZIP 解压)、SD WebUI (Forge)、ComfyUI、OpenAI 兼容接口；
 * - 将生成结果上传至酒馆 `/api/images/upload`（沙盒/离线时回退 Data URL），并将元数据写入当前楼层及当前 Swipe；
 * - 支持一键将任意插图设为当前穿戴的 User 人设头像，或新建为独立 User 人设。
 */
import { avatarRotation, updateAvatarRotation, uploadRotationImage } from '../../st/avatarRotation';
import {
  CHATU8_LOCAL_ALBUM_FOLDER,
  collectChatu8ChatIllustrations,
  deleteChatu8LocalImageByRelPath,
  hasChatu8LocalAlbumImages,
  isChatu8InternalFolder,
  isChatu8LocalRelPath,
  isChatu8ThumbnailFile,
  listChatu8LocalAlbumImages,
  removeChatu8IllustrationFromMessage,
} from './chatu8GalleryBridge';
import { signal } from '@preact/signals';
import {
  applyComfyAiPlaceholderMapping,
  applyDirectorPresetsSelectiveImport,
  applyBonusLibrarySelectiveImport,
  applyStylePresetsImportPlan,
  applySwipeIllustrationsToMessage,
  illustrationHint,
  computeStoryFingerprint,
  buildBonusDirectorInstruction,
  buildComfyAiLocatorPrompt,
  buildSameRoundBonusInstruction,
  BUILTIN_STYLE_PRESETS,
  drawRandomBonusThemes,
  getBonusCategoryLabel,
  isFullAnimalBonusTheme,
  isHornedFantasyBonusTheme,
  isMultiPanelBonusTheme,
  normalizeBonusSettings,
  parseBonusLibraryBackup,
  parseSameRoundBonusEntries,
  pickBonusBoxStyle,
  stripBaiBaiImageLines,
  stripLeakedDirectorComicTags,
  type BonusBoxThemePref,
  type BonusBuiltinCategoryId,
  type BonusGuestCharacter,
  type BonusIllustrationMeta,
  type BonusImportCategoryStrategy,
  type BonusSettings,
  type BonusThemePreset,
  type LibraryDuplicateStrategy,
  type LibraryImportMode,
  type ComfyAutoLocateResult,
  computeNaiGenerationSpend,
  parseNaiSubscriptionResponse,
  type NaiGenerationSpend,
  type NaiQuotaSnapshot,
  applyPreciseRefsToNaiParameters,
  buildAppearanceExtractPrompt,
  buildDirectorPrompt,
  buildDirectorTransportRequest,
  buildFallbackMinimalImagesBody,
  buildNaiEndpointUrl,
  buildNaiRootUrl,
  buildOpenAiImageEditsEndpointUrl,
  buildOpenAiImageEndpointUrl,
  buildOpenAiImagesRequestBody,
  buildOpenAiToolDefinition,
  buildStylePresetsJsonExport,
  buildZipArchive,
  createDefaultDirectorTransport,
  createDirectorTransportPreset,
  directorModeLabel,
  extractAllEntriesFromZip,
  extractBaiBaiMigrationData,
  parseBaiBaiCharEntries,
  type BaiBaiCharCandidate,
  extractGeneratedImageFromApiPayload,
  extractStoryBodyForDirector,
  findDuplicatePersonaAnchorKeys,
  generateRuntimeToolName,
  hasStyleBoundRecipe,
  injectComfyWorkflowPlaceholders,
  isDirectorThinkingTruncatedError,
  isDirectorContextLimit,
  isErroredOrRateLimitedFloorMessage,
  isGptNaturalOnlyStyle,
  isNaiArtistOnlyStyle,
  isNaiV4Family,
  isNaiV5,
  isNaiV5Medium,
  resolveNaiSampler,
  resolveSafeDirectorMaxTokens,
  isStoryChatMessage,
  isToolTransportUpstreamErrorMessage,
  directorFloorError,
  isValidDirectorModeId,
  MAX_MULTI_SELECTION_PASSAGES,
  mergeDirectorPresetsImport,
  naiPreciseRefCaps,
  naiSkipCfgAboveSigma,
  naiSupportsPreciseRef,
  normalizeDirectorPresets,
  normalizeDirectorTransport,
  normalizeImageCountRange,
  normalizeLegacyBuiltinModeId,
  normalizeLocalUserImageKey,
  normalizeOpenAiBaseUrl,
  normalizeStyleBoundRecipe,
  parseAppearanceExtractResponse,
  parseCustomBodyInput,
  parseCustomHeadersInput,
  DirectorAnchorError,
  DirectorIncompleteJsonError,
  parseDirectorPlans,
  parseDirectorPresetsBackup,
  parseDirectorResponse,
  parseImportedDirectorTransportJson,
  parseLocalUserImageRef,
  parseStylePresetsJsonImport,
  parseStylePresetsZipEntries,
  prepareDirectorTransportMessages,
  preparePreciseRefPngBase64FromSource,
  CHAT_GALLERY_ARCHIVE_META_KEY,
  collectAllMessageIllustrations,
  hasGallerySlots,
  mergeGalleryFloors,
  ILLUST_HISTORY_EXTRA_KEY,
  mergeChatGalleryIllustrations,
  pruneDeletedImageKeysFromChatArchive,
  pruneDeletedImageKeysFromMessage,
  removeIllustrationFromChatGalleryArchive,
  removeIllustrationFromMessageEverywhere,
  upsertChatGalleryArchive,
  type DirectorTransportConfig,
  type DirectorTransportPresetTier,
  resolveGenerationSize,
  resolveIllustConfig,
  resolveOpenAiImageSize,
  resolveOpenAiProtocol,
  resolveScopedUserAnchor,
  resolveStylePresetSource,
  resolveSwipeIllustrations,
  sanitizeAutoExtractedRosterEntryForStory,
  sanitizeDirectorPlanForStoryContext,
  serializeDirectorPresetsBackup,
  shouldUseNaturalPromptForOpenAi,
  stylePresetsForBackend,
  syncMessageIllustOnSwipeOrRegen,
  toNaiCharCaptionPrompt,
  uint8ToBase64,
  validateAndAssemblePrompts,
  type AssembledPrompt,
  type BaiBaiApiChannelOption,
  type BaiBaiMigrationBundle,
  type BaiBaiPlanOption,
  type SelectionPassageItem,
  type DirectorPresetsConfig,
  type DirectorContinuityContext,
  type DirectorScenePlan,
  type IllustrationVersion,
  type MessageIllustration,
  type StyleExportEntry,
  type UserAnchorSource,
} from '../../core/illust';
import { cardFromPng } from '../../core/cardFile';
import { notifyPrivateGeneratedImages } from '../../privateSlot';
import {
  anchorToRosterEntry,
  buildRosterAutoExtractPrompt,
  buildRosterJsonExport,
  emptyRosterFields,
  extractBaiBaiRosterEntries,
  extractChatu8RosterEntries,
  extractDirectorFloorSnapshots,
  inferCharacterNameFromFileName,
  looksLikeBookOrCardTitle,
  makeCardRosterKey,
  makeRosterEntryId,
  mergeEffectiveRoster,
  normalizeFloorSnapshots,
  normalizeRosterEntry,
  normalizeRosterKeyName,
  parseDirectorNewCharacters,
  parseRosterAutoExtractResponse,
  parseRosterJsonImport,
  pruneTimelineSnapshotsAfterFloor,
  recordFloorSnapshotInTimeline,
  resolveRosterForTargetFloor,
  type CharacterFloorSnapshot,
  type RosterCharacterEntry,
} from '../../core/charRoster';
import {
  hasAcuDatabaseAvailable,
  readAcuFullLedger,
  readAcuLiveDirectorContext,
  readBaiBaiBookFullLedger,
} from '../ecosystem';
import {
  apiVaultEntries,
  subApiAuth,
  saveApiVaultEntry,
  verifyApiSecretBinding,
  type ApiVaultEntry,
  ensureApiVaultLoaded,
  fetchModelsFromEndpoint,
  requestChatViaStPreset,
  requestChatViaStProxy,
} from '../studio/apiVault';
import { astraRelay, hasAstraRelay } from '../studio/astraRelay';
import {
  IllustHttpError,
  isAbortError,
  normalizeConcurrency,
  parseRetryHintMs,
  runWithIllustRateLimit,
} from '../../core/illustRateLimit';
import {
  buildLukerChatImageDispatchBody,
  buildLukerOpenAiImagesDispatchBody,
  fingerprintApiKey,
  isMissingSecretIdError,
  isServerInternalEndpointUrl,
  normalizeServerImageApiBaseUrl,
  type ServerManagedReferenceInput,
} from '../../core/oaiImageProxy';
import {
  applyVibesToNaiParameters,
  CHATU8_SETTINGS_KEY,
  clampInfoExtracted,
  clampVibeStrength,
  extractChatu8MigrationData,
  isNaiCompatibleStyleForVibe,
  naiSupportsVibes,
  resolveBoundVibeIdsForStyle,
  sortVibeItems,
  type Chatu8LlmChannelOption,
  type Chatu8MigrationBundle,
  type Chatu8NaiProfileOption,
  type NaiVibeData,
} from '../../core/vibe';
import { markDeleted } from '../../st/store';
import {
  APP_NAME,
  askText,
  ctx,
  currentCharacter,
  flushSettingsNow,
  loaded,
  saveSettings,
  settings,
  stModule,
  toast,
  type Any,
  type AppearanceAnchor,
  type CardFaceLockPrefs,
  type IllustBackendId,
  type IllustConfig,
  type IllustPresetProfile,
  type StyleBoundVibeParam,
  type StylePreset,
  type VibeItem,
} from '../../st/st';
import { createPersona, currentPersona, personaDesc, personaIds, personaName, personaThumb, setPersonaAvatarFromBlob } from '../../st/personas';
import { readRenderedStoryTextForFloor } from './domStory';
import {
  bindVibeToStyleInSettings,
  reassignDeletedVibeStyles,
  buildCompositeRefSheetBlob,
  detachVibeFromAllStylesInSettings,
  ensureVibeEncodedForActiveModel,
  readChatu8ConfigImageDataUrl,
  resolveRefImageToDataUrl,
  removeVibePayloadFile,
  loadVibePayload,
  syncBaiBaiVibesToStore,
  syncChatu8VibesToStore,
} from './vibeRuntime';

/** 插图状态或配置变化信号：驱动面板与消息流同步刷新 */
export const illustTick = signal(0);
// 只在单次写回时提供精确的刷新范围。批处理跨过多个 tick 时订阅方仍需全量核对。
let latestWrite: { tick: number; floor: number | null } | undefined;
export function writtenIllustFloor(tick: number): number | null | undefined {
  return latestWrite?.tick === tick ? latestWrite.floor : undefined;
}
function notifyIllustWrite(floor: number | null) {
  latestWrite = { tick: illustTick.peek() + 1, floor };
  illustTick.value++;
}
/** 当前正在生图的消息楼层号集合（仅用于整楼新生成或划线生图的楼层加载态） */
export const generatingFloors = signal<Record<number, string>>({});
/** 划线生图尚未产出图片前锁定的目标段落原文（让加载进度直接挂在所选段落正下方而非整楼末尾） */
export const generatingFloorAnchors = signal<Record<number, string>>({});
/** 最近一次按楼层记录的生图错误（楼层号 -> 人话错误描述），方便原位展示重试 */
export const floorErrors = signal<Record<number, string>>({});
/** 单张已有插图原地重绘/重新生成的加载状态（illustId -> 进度文案，紧跟对应图片下方显示） */
export const generatingIllusts = signal<Record<string, string>>({});
/** 单张已有插图原地重绘失败的错误状态（illustId -> 错误文案，紧跟对应图片下方显示） */
export const illustErrors = signal<Record<string, string>>({});

export function bumpIllust(): void {
  illustTick.value++;
}

const LOCAL_ILLUST_PREFS_KEY = 'stn-illust-prefs-v1';
const SAFE_MIRROR_KEYS: (keyof IllustConfig)[] = [
  'enabled', 'autoGenerate', 'autoGeneratePaused', 'autoDirectorThinking', 'placement', 'backend', 'activeStyleId', 'sceneSettings',
  'directorSource', 'directorPresetMode', 'directorPresetName',
  'directorApiRef', 'directorModelOverride', 'activeDirectorChannelId', 'directorApiUrl', 'directorModel', 'directorReasoningEffort', 'directorStream', 'directorTemperature',
  'directorCustomHeaders', 'directorCustomBody', 'directorMergeSystemUser', 'directorTransport',
  'orientationMode', 'portraitWidth', 'portraitHeight', 'landscapeWidth', 'landscapeHeight',
  'displaySize', 'styleViewMode', 'autoCollapse', 'useBaiBaiBook', 'cleanDownloadByDefault',
  'minImages', 'maxImages', 'concurrency',
  'width', 'height', 'steps', 'cfgScale', 'sampler', 'seed',
  'naiTransport', 'naiMode', 'naiApiRef', 'naiApiUrl', 'naiModel', 'naiSmea', 'naiDyn', 'naiVarietyBoost',
  'naiUseCharPrompts', 'naiNaturalLanguage', 'naiCfgRescale', 'naiNoiseSchedule',
  'naiQualityToggle', 'naiUcPreset',
  'naiPreciseRefEnabled', 'naiPreciseRefType', 'naiPreciseRefPreferOutfit', 'naiPreciseRefStrength', 'naiPreciseRefFidelity',
  'activeVibeIds', 'naiNormalizeVibeStrength', 'vibeAutoBindOnImport', 'vibeAutoApplyBoundStyle', 'vibeAutoSyncParamsToStyle',
  'sdMode', 'sdApiUrl', 'sdModel', 'sdScheduler',
  'comfyApiUrl',
  'oaiApiRef', 'oaiApiUrl', 'oaiModel', 'oaiProtocol', 'oaiSizeMode', 'oaiQuality', 'oaiResolution',
  'oaiResponseFormat', 'oaiPromptMode', 'autoLockCharacters', 'oaiSendRefImages',
  'activeProfileId', 'extraPositiveTags', 'extraNegativeTags', 'directorCustomPrompt',
  'enableJailbreak', 'jailbreakPrompt', 'enableNaiSpec', 'naiSpecPrompt', 'enableNaiThinking', 'naiThinkingPrompt',
  'directorPresets', 'selectionPillEnabled', 'selectionPreviewMode', 'selectionChannelId', 'bonus',
  'updatedAt',
];

function writeLocalIllustBackup(cfg: Partial<IllustConfig>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const snap: Record<string, unknown> = {};
    for (const k of SAFE_MIRROR_KEYS) {
      if (cfg[k] !== undefined) snap[k] = cfg[k];
    }
    localStorage.setItem(LOCAL_ILLUST_PREFS_KEY, JSON.stringify(snap));
  } catch { /* ignore quota / private mode */ }
}

let hydratedFromLocal = false;

/** 启动首次读取时，若 0ms 本地镜像的修改时间比服务端更新（如刚切模型立即关页/重启），自动无损补回 */
function ensureLocalIllustHydrated(): void {
  if (hydratedFromLocal) return;
  hydratedFromLocal = true;
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(LOCAL_ILLUST_PREFS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<IllustConfig>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.updatedAt !== 'string' || !parsed.updatedAt) return;
    const s = settings();
    const curStamp = typeof s.illust?.updatedAt === 'string' ? s.illust.updatedAt : '';
    if (parsed.updatedAt > curStamp) {
      const oldRoot = buildNaiRootUrl(s.illust?.naiApiUrl ?? '');
      s.illust = { ...(s.illust ?? {}), ...parsed };
      if (s.illust.naiApiRef || oldRoot !== buildNaiRootUrl(s.illust.naiApiUrl ?? '')) s.illust.naiApiKey = '';
      void flushSettingsNow();
    }
  } catch { /* ignore */ }
}

export function getIllustConfig(): IllustConfig {
  ensureLocalIllustHydrated();
  const cfg = resolveIllustConfig(settings().illust);
  // 只投影名称、地址和模型。密钥仅在发出请求时解析，永不写入本卡或功能设置。
  if (cfg.naiApiRef || cfg.directorApiRef || cfg.oaiApiRef || (Array.isArray(cfg.directorChannels) && cfg.directorChannels.some(ch => ch?.vaultRef))) void ensureApiVaultLoaded();
  if (cfg.oaiApiRef) {
    const e = sharedEntry(cfg.oaiApiRef, 'image');
    cfg.oaiApiUrl = e ? sharedUrl(e,'image') : '';
    cfg.oaiApiKey = '';
  }
  if (cfg.directorApiRef) {
    const e = sharedEntry(cfg.directorApiRef, 'director');
    const url = e ? sharedUrl(e,'director') : '';
    if (directorAddressChanged(cfg.directorApiUrl, url)) {
      cfg.directorCustomHeaders = '';
      cfg.directorCustomBody = '';
    }
    cfg.directorApiUrl = url;
    cfg.directorApiKey = '';
    cfg.directorModel = cfg.directorModelOverride || e?.model || '';
  }
  if (Array.isArray(cfg.directorChannels)) cfg.directorChannels = cfg.directorChannels.map(ch => {
    if (!ch?.vaultRef) return ch;
    const e = sharedEntry(ch.vaultRef, 'director');
    const url = e ? sharedUrl(e,'director') : '';
    return { ...ch, name:e?.name || ch.name, url, key:'', model:ch.modelOverride || e?.model || '',
      ...(directorAddressChanged(ch.url, url) ? {customHeaders:'',customBody:''} : {}) };
  });
  return projectNaiConnection(cfg);
}

/** 直接改地址或密钥即切回独立设置；也适用于老的渠道、画风方案和第三方导入。 */
function unlinkedApiFields(previous: IllustConfig, patch: Partial<IllustConfig>): Partial<IllustConfig> {
  const changes: Partial<IllustConfig> = {};
  if (!('naiApiRef' in patch) && ('naiApiKey' in patch || 'naiApiUrl' in patch)) {
    changes.naiApiRef = '';
    if (previous.naiApiRef || (patch.naiApiUrl !== undefined &&
        buildNaiRootUrl(previous.naiApiUrl) !== buildNaiRootUrl(patch.naiApiUrl))) changes.naiApiKey = '';
  }
  if (!('oaiApiRef' in patch) && ('oaiApiKey' in patch || ('oaiApiUrl' in patch && patch.oaiApiUrl !== previous.oaiApiUrl))) {
    changes.oaiApiRef = '';
    changes.oaiApiKey = '';
  }
  if (patch.directorApiUrl !== undefined && directorAddressChanged(previous.directorApiUrl, patch.directorApiUrl)) {
    changes.directorCustomHeaders = '';
    changes.directorCustomBody = '';
  }
  if (!('directorApiRef' in patch) && ('directorApiUrl' in patch || 'directorApiKey' in patch)) {
    changes.directorApiRef = '';
    changes.directorModelOverride = '';
    changes.directorApiKey = '';
    if (previous.directorApiRef) changes.activeDirectorChannelId = '';
  }
  return changes;
}

export function cardDirectorChoice(avatar: string): string {
  return settings().profiles[avatar]?.directorChoice || '';
}

export function setCardDirectorChoice(avatar: string, choice: string): void {
  if (!avatar || cardDirectorChoice(avatar) === choice) return;
  const s = settings();
  const card = characterByAvatar(ctx(), avatar);
  const next = { ...(s.profiles[avatar] ?? { cardName: String(card?.name || avatar), v: 2 as const }), updatedAt: new Date().toISOString() };
  if (choice) next.directorChoice = choice;
  else delete next.directorChoice;
  if (profileEmpty(next)) {
    delete s.profiles[avatar];
    markDeleted('profiles', avatar);
  } else {
    s.profiles[avatar] = next;
    delete s.deleted?.profiles?.[avatar];
  }
  void flushSettingsNow();
  illustTick.value++;
}

export interface UpdateIllustOptions {
  /** 由换卡自动套用 (`autoApplyOnSwitch`) 触发时置 true，不改写全局本地默认镜像与 baseline 原值 */
  fromAutoApply?: boolean;
  /** 在聊天侧栏/卡片内直接切换通道或画风时置 true：若当前角色卡绑有专属 `illustTarget`，同步更新本卡绑定防回弹 */
  syncCardOverride?: boolean;
  /** 只更新盲盒最近抽取记录时，通知面板，无需重挂已在聊天里的每张图。 */
  recentThemesOnly?: boolean;
}

const requestOnlyFields = new Set<string>([
  'steps', 'cfgScale', 'seed', 'sampler', 'naiApiKey', 'naiApiUrl', 'directorApiKey', 'directorApiUrl',
  'oaiApiKey', 'oaiApiUrl', 'directorTemperature', 'directorCustomHeaders', 'directorCustomBody',
] satisfies (keyof IllustConfig)[]);

export function updateIllustConfig(patch: Partial<IllustConfig>, opts: UpdateIllustOptions = {}): void {
  const s = settings();
  const normalizedPatch: Partial<IllustConfig> =
    'autoGenerate' in patch && patch.autoGenerate !== undefined && !('autoGeneratePaused' in patch)
      ? { ...patch, autoGeneratePaused: false }
      : patch;
  const previous = getIllustConfig();
  const next: IllustConfig = { ...previous, ...unlinkedApiFields(previous, normalizedPatch), ...normalizedPatch };
  if (next.directorApiRef) next.directorApiKey = '';
  if (next.oaiApiRef) next.oaiApiKey = '';
  if (next.naiApiRef) next.naiApiKey = '';
  if (!sameNaiAccount(previous,next)) {
    naiQuotaSnap.value = null;
    naiLastSpend.value = null;
    naiQuotaLoading.value = false;
    naiQuotaError.value = '';
  }
  if (!opts.fromAutoApply && patch.activeStyleId && patch.activeStyleId !== previous.activeStyleId) {
    const shortcuts = s.styleShortcuts ??= { favorites: [], recent: [] };
    shortcuts.recent = rememberStyle(shortcuts.recent, patch.activeStyleId);
  }
  // 切换生图后端或提示词模式时，若当前选中的是另一阵营专属画风（如 NAI 画师串 vs GPT 自然语言画风），自动切到匹配的默认画风
  if (!patch.activeStyleId) {
    const all = allStylePresets();
    const cur = all.find((p) => p.id === next.activeStyleId);
    const gptNat = next.backend === 'openai' && shouldUseNaturalPromptForOpenAi(next.oaiModel, next.oaiPromptMode);
    if (gptNat && (!cur || isNaiArtistOnlyStyle(cur))) {
      next.activeStyleId = 'gpt-cinematic-illust';
    } else if (!gptNat && cur && isGptNaturalOnlyStyle(cur)) {
      const firstNai = all.find((p) => !isGptNaturalOnlyStyle(p));
      next.activeStyleId = firstNai?.id ?? 'nai-v4-lightnovel';
    }
  }

  if (!opts.fromAutoApply) {
    next.updatedAt = new Date().toISOString();
  }
  s.illust = savedChatConfig(next, patch.enabled ?? s.illust?.enabled);

  if (!opts.fromAutoApply) {
    writeLocalIllustBackup(s.illust);
    const liveTarget = currentLiveIllustTarget();
    if (s.baseline?.items?.illustTarget) {
      s.baseline.items.illustTarget = { before: liveTarget, after: liveTarget };
    }
    if (opts.syncCardOverride && ('backend' in patch || 'activeStyleId' in patch)) {
      const ch = currentCharacter();
      const avatar = ch?.avatar ? String(ch.avatar) : '';
      if (avatar && s.profiles?.[avatar]?.illustTarget) {
        s.profiles[avatar] = {
          ...s.profiles[avatar],
          illustTarget: liveTarget,
          updatedAt: next.updatedAt,
        };
      }
    }
    void flushSettingsNow();
  } else {
    saveSettings();
  }

  // 纯请求参数没有改变已展示的插图或楼层控件。
  if (opts.recentThemesOnly || Object.keys(patch).every(key => requestOnlyFields.has(key))) notifyIllustWrite(null);
  else illustTick.value++;
}

/** 当前按楼层运行中的生图取消控制器 */
const activeFloorAborts = new Map<number, AbortController>();
/** 当前按单张卡片重绘运行中的取消控制器 */
const activeIllustAborts = new Map<string, AbortController>();

interface BonusDrawRequest {
  themes: BonusThemePreset[];
  selectedCastNames?: string[];
  guestCast?: BonusGuestCharacter[];
  explicitEmptyCast?: boolean;
  useStoryMood?: boolean;
  customNote?: string;
  channelId?: string;
  boxTheme?: BonusBoxThemePref;
  startSealed?: boolean;
}

const jobTargets = new WeakMap<AbortController, IllustrationTarget>();
const pendingBonusRetries = new Map<number, { target: IllustrationTarget; draw: BonusDrawRequest }>();

export function floorGenerationSignal(floor: number): AbortSignal | undefined {
  return activeFloorAborts.get(floor)?.signal;
}

export function pendingBonusCount(floor: number): number {
  return pendingBonusRetries.get(floor)?.draw.themes.length ?? 0;
}

export function dismissFloorError(floor: number): void {
  pendingBonusRetries.delete(floor);
  const next = { ...floorErrors.value };
  delete next[floor];
  floorErrors.value = next;
}

export function retryFloorIllustration(floor: number, expectBonus = false): Promise<MessageIllustration | null> {
  const pending = pendingBonusRetries.get(floor);
  if (!pending) return expectBonus ? Promise.resolve(null) : generateIllustrationForMessage(floor);
  if (!stillOnIllustrationTarget(ctx(), pending.target)) {
    dismissFloorError(floor);
    toast('info', '原消息已变更，请重新选择盲盒。');
    return Promise.resolve(null);
  }
  if (!getIllustConfig().enabled) {
    toast('warning', '请先开启星绘生图总开关后再重试');
    return Promise.resolve(null);
  }
  // Keep the exact rolled themes (including a random batch of >3), guests, channel,
  // mood and custom wish. Don't redraw successful cards or reroll a fresh pool.
  return generateIllustrationForMessage(floor, { bonusDraw: pending.draw });
}

// Free stale UI slots without aborting an already submitted image. The owner
// token prevents a late completion from touching a replacement task.
export function detachMovedIllustrationJobs() {
  const room = ctx();
  const moved = (ctrl: AbortController) => {
    const target = jobTargets.get(ctrl);
    return !!target && !stillOnIllustrationTarget(room, target);
  };
  for (const [floor, ctrl] of activeFloorAborts) {
    if (!moved(ctrl)) continue;
    activeFloorAborts.delete(floor);
    const status = { ...generatingFloors.value };
    const anchors = { ...generatingFloorAnchors.value };
    delete status[floor];
    delete anchors[floor];
    generatingFloors.value = status;
    generatingFloorAnchors.value = anchors;
  }
  for (const [id, ctrl] of activeIllustAborts) {
    if (!moved(ctrl)) continue;
    activeIllustAborts.delete(id);
    const status = { ...generatingIllusts.value };
    delete status[id];
    generatingIllusts.value = status;
  }
  for (const [floor, pending] of pendingBonusRetries) {
    if (!stillOnIllustrationTarget(room, pending.target)) dismissFloorError(floor);
  }
}

function reportDetachedImage(url: string): void {
  if (/^data:image\/(?:png|webp|jpeg);base64,/i.test(url)) {
    toast('warning', '原消息已切换，图片未能存到酒馆。点此保存图片。', APP_NAME, {
      timeOut: 0, extendedTimeOut: 0,
      onclick: () => {
        const link = document.createElement('a');
        link.href = url;
        link.download = 'illust_' + Date.now() + '.' + url.slice(11, url.indexOf(';'));
        link.click();
      },
    });
    return;
  }
  toast('info', '原消息已切换，已生成的图片没有写入新消息。' +
    (parseLocalUserImageRef(url, typeof window !== 'undefined' ? window.location.origin : undefined)
      ? '可在原角色的图片文件夹中查看。' : ''));
}

function makeUserAbortError(): Error {
  if (typeof DOMException !== 'undefined') {
    return new DOMException('已手动停止生图', 'AbortError');
  }
  const err = new Error('已手动停止生图');
  err.name = 'AbortError';
  return err;
}

function raceWithAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(makeUserAbortError());
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      reject(makeUserAbortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        if (!settled) {
          settled = true;
          resolve(val);
        }
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        if (!settled) {
          settled = true;
          reject(err);
        }
      },
    );
  });
}

/** 当前是否处于「自动配图已开启，但被玩家手动临时暂停」状态 */
export function isAutoGeneratePaused(): boolean {
  const cfg = getIllustConfig();
  return Boolean(cfg.enabled && cfg.autoGenerate && cfg.autoGeneratePaused);
}

/** 手动停止指定楼层正在进行的拆词/生图任务 */
export function cancelFloorGeneration(messageId: number, opts?: { quiet?: boolean }): boolean {
  const ctrl = activeFloorAborts.get(messageId);
  const wasBusy = Boolean(ctrl || generatingFloors.value[messageId]);
  if (ctrl) {
    activeFloorAborts.delete(messageId);
    ctrl.abort();
  }
  if (generatingFloors.value[messageId]) {
    const next = { ...generatingFloors.value };
    delete next[messageId];
    generatingFloors.value = next;
  }
  if (generatingFloorAnchors.value[messageId]) {
    const nextA = { ...generatingFloorAnchors.value };
    delete nextA[messageId];
    generatingFloorAnchors.value = nextA;
  }
  if (wasBusy && !opts?.quiet) {
    toast('info', `已停止第 #${messageId} 楼生图`);
  }
  return wasBusy;
}

/** 手动停止某张已有插图的原地重绘任务 */
export function cancelIllustCardGeneration(illustId: string, opts?: { quiet?: boolean }): boolean {
  const ctrl = activeIllustAborts.get(illustId);
  const wasBusy = Boolean(ctrl || generatingIllusts.value[illustId]);
  if (ctrl) {
    activeIllustAborts.delete(illustId);
    ctrl.abort();
  }
  if (generatingIllusts.value[illustId]) {
    const next = { ...generatingIllusts.value };
    delete next[illustId];
    generatingIllusts.value = next;
  }
  if (wasBusy && !opts?.quiet) {
    toast('info', '已停止该插图重绘');
  }
  return wasBusy;
}

/** 一键停止当前全部正在进行的楼层与单图生图任务 */
export function cancelAllIllustGenerations(opts?: { quiet?: boolean }): number {
  let count = 0;
  for (const id of [...activeFloorAborts.keys()]) {
    if (cancelFloorGeneration(id, { quiet: true })) count++;
  }
  for (const idStr of Object.keys(generatingFloors.value)) {
    const id = Number(idStr);
    if (Number.isFinite(id) && cancelFloorGeneration(id, { quiet: true })) count++;
  }
  for (const illId of [...activeIllustAborts.keys()]) {
    if (cancelIllustCardGeneration(illId, { quiet: true })) count++;
  }
  for (const illId of Object.keys(generatingIllusts.value)) {
    if (cancelIllustCardGeneration(illId, { quiet: true })) count++;
  }
  if (count > 0 && !opts?.quiet) {
    toast('info', `已停止当前生图任务`);
  }
  return count;
}

/**
 * 手动暂停或恢复「自动配图」（不关闭 `autoGenerate` 总偏好，方便随时一键暂停/继续；`stopRunning: true` 时顺带中止正在跑的生图）。
 */
export function setAutoGeneratePaused(
  paused: boolean,
  opts?: { stopRunning?: boolean; quiet?: boolean },
): void {
  const stopped = paused && opts?.stopRunning ? cancelAllIllustGenerations({ quiet: true }) : 0;
  updateIllustConfig({ autoGeneratePaused: paused });
  if (!opts?.quiet) {
    if (paused) {
      toast(
        'info',
        stopped > 0
          ? '已停止当前生图并暂停自动配图（手动点🎨仍可出图，点「恢复自动」即可继续）'
          : '已暂停自动配图（手动点🎨仍可正常出图，随时可一键恢复）',
      );
    } else {
      toast('success', '已恢复自动配图');
    }
  }
}

export function toggleAutoGeneratePaused(opts?: { stopRunning?: boolean; quiet?: boolean }): boolean {
  const next = !Boolean(getIllustConfig().autoGeneratePaused);
  setAutoGeneratePaused(next, opts);
  return next;
}

/** 本地镜像立即更新，等酒馆写入后返回。独立文件由统一的 afterSave 调度合并备份。 */
export async function saveIllustSettingsNow(): Promise<void> {
  const s = settings();
  const now = new Date().toISOString();
  const next: IllustConfig = { ...getIllustConfig(), updatedAt: now };
  s.illust = savedChatConfig(next, s.illust?.enabled);
  writeLocalIllustBackup(s.illust);
  if (s.baseline?.items?.illustTarget) {
    const liveTarget = currentLiveIllustTarget();
    s.baseline.items.illustTarget = { before: liveTarget, after: liveTarget };
  }
  await flushSettingsNow('confirmed');
  notifyIllustWrite(null);
}

/** 读取当前归一化的多导演分镜模式与独立绑定思维链配置 */
export function getDirectorPresets(): DirectorPresetsConfig {
  return normalizeDirectorPresets(getIllustConfig().directorPresets);
}

/** 更新多导演模式或绑定思维链配置，并同步维护默认槽向后兼容字段 */
export function updateDirectorPresets(
  updater: Partial<DirectorPresetsConfig> | ((prev: DirectorPresetsConfig) => DirectorPresetsConfig),
): DirectorPresetsConfig {
  const prev = getDirectorPresets();
  const rawNext = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
  const next = normalizeDirectorPresets(rawNext);
  updateIllustConfig({
    directorPresets: next,
    naiSpecPrompt: next.builtinOverrides.default,
    naiThinkingPrompt: next.builtinThinkingOverrides.default,
  });
  return next;
}

/** 一键切换当前全局激活的导演分镜模式 */
export function setActiveDirectorMode(modeId: string, quiet = true): void {
  const prev = getDirectorPresets();
  const target = normalizeLegacyBuiltinModeId(modeId);
  const eff = isValidDirectorModeId(prev, target) ? target : 'default';
  const next = updateDirectorPresets({ activeModeId: eff });
  if (!quiet) {
    toast('success', `已切换导演分镜模式为「${directorModeLabel(next, eff)}」`);
  }
}

/** 导出多导演模式与绑定思维链为 JSON 备份文件 */
export function exportDirectorPresetsToJsonFile(): void {
  const json = serializeDirectorPresetsBackup(getDirectorPresets());
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `星绘-导演分镜与思维链-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
  toast('success', '已导出导演分镜模式与思维链 JSON 备份');
}

/** 从 JSON 备份文本导入导演分镜模式与独立思维链（兼容星港与柏宝绘 R3 备份文件） */
export function importDirectorPresetsFromJsonText(
  rawText: string,
  mode: 'merge' | 'replace' = 'merge',
): { added: number; updated: number } {
  const incoming = parseDirectorPresetsBackup(rawText);
  const { next, added, updated } = mergeDirectorPresetsImport(getDirectorPresets(), incoming, mode);
  updateDirectorPresets(next);
  return { added, updated };
}

/** 提取目标楼层往前最近 2 个已配图楼层的提示词语料（供漫画几何版式与凝视立体机位跨楼层自动避重） */
function collectRecentFloorPromptCorpus(beforeFloor: number, maxFloors = 2): string[] {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  if (!chat.length || beforeFloor <= 0) return [];
  const corpus: string[] = [];
  let matchedFloors = 0;
  for (let i = Math.min(beforeFloor - 1, chat.length - 1); i >= 0 && matchedFloors < maxFloors; i--) {
    const msg = chat[i];
    if (!msg || typeof msg !== 'object') continue;
    const floorChunks: string[] = [];
    for (const it of readMessageIllustrations(msg)) {
      if (it.assembled?.basePrompt) floorChunks.push(it.assembled.basePrompt);
      if (it.plan?.interactionTags) floorChunks.push(it.plan.interactionTags);
      if (it.plan?.nlSummary) floorChunks.push(it.plan.nlSummary);
    }
    if (typeof msg.mes === 'string' && msg.mes.includes('<bbi_image>')) {
      const bbiMatches = msg.mes.match(/<bbi_image>[\s\S]*?<\/bbi_image>/gi);
      if (bbiMatches) floorChunks.push(...bbiMatches);
    }
    if (floorChunks.length > 0) {
      corpus.push(...floorChunks);
      matchedFloors++;
    }
  }
  return corpus;
}

/** 提取最近一个有图楼层的角色连续状态，避免把两楼以前的临时动作带入当前分镜。 */
function collectRecentFloorContinuity(beforeFloor: number): DirectorContinuityContext | undefined {
  const chat: Any[] = Array.isArray(ctx().chat) ? ctx().chat : [];
  if (!chat.length || beforeFloor <= 0) return undefined;
  for (let i = Math.min(beforeFloor - 1, chat.length - 1); i >= 0; i--) {
    const msg = chat[i];
    if (!msg || typeof msg !== 'object') continue;
    const illustrations = readMessageIllustrations(msg);
    if (!illustrations.length) continue;
    const characters: DirectorContinuityContext['characters'][number][] = [];
    const seen = new Set<string>();
    let interactionTags = '';
    for (const illustration of illustrations) {
      const plan = illustration.plan;
      interactionTags ||= plan.interactionTags.trim();
      const present = plan.presentCharacters ?? [];
      const allHaveCenter = present.length > 0 && present.every((pc) => Boolean(pc.center));
      const items = present.length > 0
        ? present.map((pc) => ({
            characterName: pc.name,
            pose: pc.continuity?.pose,
            relativePosition: pc.continuity?.relativePosition,
            temporaryAction: pc.continuity?.temporaryAction,
            frameTags: pc.dynamicTags,
            naturalLanguage: pc.nl,
            ...(allHaveCenter && pc.center ? { center: pc.center } : {}),
          }))
        : [
            ...(plan.charDynamicTags ? [{ characterName: '当前角色', frameTags: plan.charDynamicTags }] : []),
            ...(plan.userDynamicTags ? [{ characterName: '玩家 User', frameTags: plan.userDynamicTags }] : []),
          ];
      for (const item of items) {
        const key = item.characterName.trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        characters.push(item);
      }
    }
    if (characters.length > 0) return { characters, ...(interactionTags ? { interactionTags } : {}) };
  }
  return undefined;
}

/** 检测当前打开的角色卡是否绑定了专属 `illustTarget`（用于提醒并一键解除/同步，防止重启进卡回弹旧模型） */
export function currentCardIllustOverrideInfo(): {
  avatar: string;
  cardName: string;
  target: string;
  label: string;
  conflictsWithCurrent: boolean;
} | null {
  const ch = currentCharacter();
  const avatar = ch?.avatar ? String(ch.avatar) : '';
  if (!avatar) return null;
  const p = settings().profiles?.[avatar];
  const target = p?.illustTarget ? String(p.illustTarget).trim() : '';
  if (!target) return null;
  const live = currentLiveIllustTarget();
  return {
    avatar,
    cardName: String(ch?.name || p?.cardName || avatar),
    target,
    label: illustTargetLabel(target),
    conflictsWithCurrent: target !== live,
  };
}

/** 解除当前角色卡单独锁定的生图方案，恢复跟随全局默认生图设置 */
export function clearCurrentCardIllustOverride(): void {
  const ch = currentCharacter();
  const avatar = ch?.avatar ? String(ch.avatar) : '';
  if (!avatar) return;
  const s = settings();
  const p = s.profiles?.[avatar];
  if (!p?.illustTarget) return;
  const next = { ...p };
  delete next.illustTarget;
  next.updatedAt = new Date().toISOString();
  if (!profileEmpty(next)) {
    s.profiles[avatar] = next;
  } else {
    delete s.profiles[avatar];
    markDeleted('profiles', avatar);
  }
  if (s.baseline?.avatar === avatar && s.baseline.items?.illustTarget) {
    delete s.baseline.items.illustTarget;
  }
  void flushSettingsNow();
  illustTick.value++;
}

/** 将当前角色卡的专属生图绑定同步更新为当前选中的生图通道与画风 */
export function syncCurrentCardIllustOverride(): void {
  const ch = currentCharacter();
  const avatar = ch?.avatar ? String(ch.avatar) : '';
  if (!avatar) return;
  const s = settings();
  const live = currentLiveIllustTarget();
  const now = new Date().toISOString();
  s.profiles[avatar] = {
    ...(s.profiles[avatar] ?? { cardName: String(ch?.name || avatar), v: 2 }),
    cardName: String(ch?.name || s.profiles[avatar]?.cardName || avatar),
    v: 2,
    illustTarget: live,
    updatedAt: now,
  };
  if (s.baseline?.avatar === avatar && s.baseline.items?.illustTarget) {
    s.baseline.items.illustTarget = { before: live, after: live };
  }
  void flushSettingsNow();
  illustTick.value++;
}

export function allStylePresets(): StylePreset[] {
  const custom = Object.values(settings().stylePresets ?? {}).map((item) => ({
    ...item,
    source: resolveStylePresetSource(item),
  }));
  const customIds = new Set(custom.map((x) => x.id));
  return [
    ...BUILTIN_STYLE_PRESETS.map((b) => settings().stylePresets?.[b.id] ?? b),
    ...custom.filter((c) => !BUILTIN_STYLE_PRESETS.some((b) => b.id === c.id) && customIds.has(c.id)),
  ];
}

/** 当前生图后端下可见且适用的画风预设列表（GPT 模式下自动隐藏 NAI 画师串；NAI 模式下隐藏纯 GPT 自然语言项） */
export function visibleStylePresets(): StylePreset[] {
  const cfg = getIllustConfig();
  return stylePresetsForBackend(allStylePresets(), cfg.backend, cfg.oaiModel, cfg.oaiPromptMode);
}

export function activeStylePreset(): StylePreset {
  const cfg = getIllustConfig();
  const visible = visibleStylePresets();
  return visible.find((s) => s.id === cfg.activeStyleId) ?? visible[0] ?? BUILTIN_STYLE_PRESETS[0];
}

// 同名覆盖、编辑和外部重新同步都保留首次入库时间。旧记录没有时间时也保留原顺序。
function styleAddedAt(previous: StylePreset | undefined, id: string, now = Date.now()) {
  if (previous) return previous.addedAt;
  return BUILTIN_STYLE_PRESETS.some(p => p.id === id) ? undefined : now;
}

export function saveStylePreset(preset: StylePreset): void {
  const cleanRecipe = normalizeStyleBoundRecipe(preset.boundRecipe);
  const now = new Date().toISOString();
  const next: StylePreset = {
    ...preset,
    ...(Array.isArray(preset.tags) && preset.tags.length > 0 ? { tags: preset.tags } : { tags: undefined }),
    boundRecipe: cleanRecipe,
    updatedAt: now,
  };
  if (!next.tags) delete next.tags;
  if (!next.boundRecipe) delete next.boundRecipe;
  const s = settings();
  next.addedAt = styleAddedAt(s.stylePresets[preset.id], preset.id);
  s.stylePresets[preset.id] = next;
  delete s.deleted?.stylePresets?.[preset.id];

  // 双向同步：画风预设勾选/取消勾选绑定 Vibe 时，同步刷新对应 VibeItem.boundStyleId
  if (isNaiCompatibleStyleForVibe(next)) {
    const selectedVibeIds = new Set(cleanRecipe?.vibeIds ?? []);
    for (const [vid, v] of Object.entries(s.vibes ?? {})) {
      if (!v) continue;
      if (selectedVibeIds.has(vid) && !v.boundStyleId) {
        s.vibes[vid] = { ...v, boundStyleId: preset.id, createdAt: v.createdAt || v.updatedAt || now, updatedAt: now };
      } else if (!selectedVibeIds.has(vid) && v.boundStyleId === preset.id) {
        const copy = { ...v };
        copy.boundStyleId = Object.values(s.stylePresets).find(st => st.boundRecipe?.vibeIds?.includes(vid))?.id;
        copy.createdAt = v.createdAt || v.updatedAt || now;
        copy.updatedAt = now;
        s.vibes[vid] = copy;
      }
    }
  }

  saveSettings();
  illustTick.value++;
}

/**
 * 切换激活指定画风预设，并在该画风绑定了专属配方（`boundRecipe` 或反向绑定的 Vibe）时自动联动应用采样器、步数、CFG、导演分镜模式与 Vibe。
 */
export function activateStylePreset(
  styleId: string,
  opts?: { quiet?: boolean; syncCardOverride?: boolean; skipVibeSync?: boolean; forceApplyVibes?: boolean },
): StylePreset | null {
  const target = allStylePresets().find((p) => p.id === styleId);
  if (!target) return null;
  const cfg = getIllustConfig();
  const patch: Partial<IllustConfig> = { activeStyleId: target.id };
  const appliedNotes: string[] = [];
  const recipe = normalizeStyleBoundRecipe(target.boundRecipe);
  if (recipe && hasStyleBoundRecipe(recipe)) {
    if (recipe.sampler) {
      patch.sampler = recipe.sampler;
      appliedNotes.push(recipe.sampler);
    }
    if (recipe.steps !== undefined) {
      patch.steps = recipe.steps;
      appliedNotes.push(`${recipe.steps}步`);
    }
    if (recipe.cfgScale !== undefined) {
      patch.cfgScale = recipe.cfgScale;
      appliedNotes.push(`CFG ${recipe.cfgScale}`);
    }
    if (recipe.directorModeId) {
      const curDp = getDirectorPresets();
      const normMode = normalizeLegacyBuiltinModeId(recipe.directorModeId);
      if (isValidDirectorModeId(curDp, normMode)) {
        patch.directorPresets = normalizeDirectorPresets({ ...curDp, activeModeId: normMode });
        appliedNotes.push(directorModeLabel(curDp, normMode));
      }
    }
  }

  const shouldSyncVibes = !opts?.skipVibeSync && (opts?.forceApplyVibes || cfg.vibeAutoApplyBoundStyle !== false);
  const applySavedVibeParamsForIds = (vibeIdsToRestore: readonly string[]): number => {
    if (!recipe?.vibeParams) return 0;
    const s = settings();
    const now = new Date().toISOString();
    let restored = 0;
    for (const vid of vibeIdsToRestore) {
      const savedParam = recipe.vibeParams[vid];
      const curVibe = s.vibes?.[vid];
      if (!savedParam || !curVibe) continue;
      const nextStr = clampVibeStrength(savedParam.strength, curVibe.strength);
      const nextInfo =
        savedParam.infoExtracted !== undefined
          ? clampInfoExtracted(savedParam.infoExtracted, curVibe.infoExtracted ?? 1)
          : curVibe.infoExtracted;
      if (nextStr !== curVibe.strength || nextInfo !== curVibe.infoExtracted) {
        s.vibes[vid] = {
          ...curVibe,
          strength: nextStr,
          ...(nextInfo !== undefined ? { infoExtracted: nextInfo } : {}),
          createdAt: curVibe.createdAt || curVibe.updatedAt || now,
          updatedAt: now,
        };
      }
      restored++;
    }
    return restored;
  };

  if (shouldSyncVibes) {
    const allVibes = allVibeItems();
    const boundVibeIds = resolveBoundVibeIdsForStyle(target, allVibes);
    if (boundVibeIds.length > 0) {
      patch.activeVibeIds = boundVibeIds;
      if (typeof recipe?.normalizeVibeStrength === 'boolean') {
        patch.naiNormalizeVibeStrength = recipe.normalizeVibeStrength;
      }
      const restoredCount = applySavedVibeParamsForIds(boundVibeIds);
      const paramSuffix = restoredCount > 0 ? ' · 含独立参数' : '';
      if (recipe?.vibeGroup && (!recipe.vibeIds || recipe.vibeIds.length === 0)) {
        appliedNotes.push(`Vibe组「${recipe.vibeGroup}」(${boundVibeIds.length}${paramSuffix})`);
      } else {
        appliedNotes.push(`绑定 Vibe×${boundVibeIds.length}${paramSuffix}`);
      }
    } else {
      // 目标画风未绑定任何 Vibe 时，自动卸下绑定给其他画风的专属 Vibe，保留未绑定画风的通用 Vibe
      const curActive = Array.isArray(cfg.activeVibeIds) ? cfg.activeVibeIds : [];
      const vibeMap = settings().vibes ?? {};
      const cleaned = curActive.filter((id) => {
        const v = vibeMap[id];
        return Boolean(v) && (!v.boundStyleId || v.boundStyleId === target.id);
      });
      if (cleaned.length !== curActive.length) {
        patch.activeVibeIds = cleaned;
        appliedNotes.push('已卸下其他画风专属 Vibe');
      }
    }
  } else if (opts?.skipVibeSync) {
    // 从点选单张 Vibe 反向触发切画风时：保留用户当前已勾选的叠加 Vibe，但还原该画风下已存的对应 Vibe 独立参数
    const curActive = Array.isArray(cfg.activeVibeIds) ? cfg.activeVibeIds : [];
    applySavedVibeParamsForIds(curActive);
    if (typeof recipe?.normalizeVibeStrength === 'boolean') {
      patch.naiNormalizeVibeStrength = recipe.normalizeVibeStrength;
    }
  }

  updateIllustConfig(patch, { syncCardOverride: opts?.syncCardOverride });
  if (!opts?.quiet) {
    toast(
      'success',
      appliedNotes.length > 0
        ? `已切换画风为「${target.name}」（已联动套用：${appliedNotes.join(' · ')}）`
        : `已切换画风为「${target.name}」`,
    );
  }
  return target;
}

async function readCoverBytesForExport(previewPath: string | undefined): Promise<{ bytes: Uint8Array; ext: string } | null> {
  if (!previewPath || !previewPath.trim()) return null;
  const raw = previewPath.trim();
  const dataMatch = /^data:image\/([a-zA-Z0-9+.-]+);base64,([\s\S]+)$/.exec(raw);
  if (dataMatch) {
    try {
      const sub = dataMatch[1].toLowerCase();
      const ext = sub.includes('webp') ? 'webp' : sub.includes('png') ? 'png' : 'jpg';
      const bin = atob(dataMatch[2].replace(/\s+/g, ''));
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return { bytes: arr, ext };
    } catch {
      return null;
    }
  }
  try {
    const url = raw.startsWith('/') || raw.startsWith('http') ? raw : `/${raw}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    const ext = ct.includes('webp') || raw.toLowerCase().endsWith('.webp')
      ? 'webp'
      : ct.includes('png') || raw.toLowerCase().endsWith('.png')
        ? 'png'
        : 'jpg';
    return { bytes: new Uint8Array(await res.arrayBuffer()), ext };
  } catch {
    return null;
  }
}

async function uploadImportedStyleCover(bytes: Uint8Array, mime: string, ext: string): Promise<string> {
  const b64 = uint8ToBase64(bytes);
  try {
    const c = ctx();
    if (typeof c?.getRequestHeaders === 'function') {
      const res = await fetch('/api/images/upload', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify({
          image: b64,
          format: ext === 'jpeg' ? 'jpg' : ext,
          ch_name: 'starmap_styles',
          filename: `style_thumb_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        }),
      });
      if (res.ok) {
        const savedPath = String((await res.json())?.path ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
        if (savedPath) return savedPath;
      }
    }
  } catch { /* fallback to inline data URL */ }
  return `data:${mime};base64,${b64}`;
}

/**
 * 导出已勾选（或不传时导出全部自建/导入）的画师串预设库：
 * - 若包含任何样图封面，自动打包为带封面的 `.zip` 画风包（`presets.json` + `previews/*`）；
 * - 若均无封面图，则导出轻量 `.json` 文件；移动库的「导出 ZIP」明确选择时可含内置画风。
 */
export async function exportSelectedStylePresetsToFile(
  selectedIds?: ReadonlySet<string>,
  options?: {includeBuiltin?:boolean;zip?:boolean},
): Promise<void> {
  const library = selectedIds && options?.includeBuiltin ? allStylePresets() : Object.values(settings().stylePresets ?? {});
  const list = selectedIds ? library.filter((p) => selectedIds.has(p.id)) : library;
  if (!list.length) {
    toast('info', '当前没有可导出的画师串预设');
    return;
  }

  const exportEntries: StyleExportEntry[] = [];
  const imageEntries: Array<{ path: string; data: Uint8Array }> = [];
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const cover = await readCoverBytesForExport(p.previewPath);
    if (cover && cover.bytes.byteLength > 0) {
      const safeId = p.id.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40) || `style_${i}`;
      const relPath = `previews/${safeId}.${cover.ext}`;
      imageEntries.push({ path: relPath, data: cover.bytes });
      const cloned: StyleExportEntry = { ...p, previewFile: relPath };
      delete cloned.previewPath;
      exportEntries.push(cloned);
    } else {
      exportEntries.push({ ...p });
    }
  }

  const dateTag = new Date().toISOString().slice(0, 10);
  if (imageEntries.length > 0 || options?.zip) {
    const jsonBytes = new TextEncoder().encode(buildStylePresetsJsonExport(exportEntries));
    const zipBytes = buildZipArchive([
      { path: 'presets.json', data: jsonBytes },
      ...imageEntries,
    ]);
    const blob = new Blob([zipBytes as unknown as BlobPart], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `星绘-画师串画风包-${dateTag}.zip`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1200);
    setTimeout(() => URL.revokeObjectURL(url), 300_000);
    toast('success', `已导出 ${list.length} 条画师串预设（含 ${imageEntries.length} 张封面样图 ZIP 包）`);
    return;
  }

  const json = buildStylePresetsJsonExport(exportEntries);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `星绘-画师串预设库-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
  toast('success', `已导出 ${list.length} 条画师串预设`);
}

export async function exportCustomStylePresetsToFile(): Promise<void> {
  await exportSelectedStylePresetsToFile();
}

export async function inspectStylePresetsBackupFile(file: File): Promise<{
  presets: StylePreset[];
  coverFiles: Map<string, { bytes: Uint8Array; mime: string; ext: string }>;
}> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isZip =
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (!isZip) {
    const rawText = new TextDecoder('utf-8').decode(bytes);
    const presets = parseStylePresetsJsonImport(rawText);
    if (!presets.length) throw new Error('未在文件中识别到有效的画师串预设');
    return { presets, coverFiles: new Map() };
  }

  const entries = await extractAllEntriesFromZip(bytes);
  const { presets, coverFiles } = parseStylePresetsZipEntries(entries);
  if (!presets.length) {
    throw new Error('未在 ZIP 包内识别到有效的画师串预设');
  }
  return { presets, coverFiles };
}

export async function commitSelectiveStylePresetsImport(
  presets: readonly StylePreset[],
  coverFiles: ReadonlyMap<string, { bytes: Uint8Array; mime: string; ext: string }>,
  opts?: {
    selectedIds?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
  },
): Promise<{ added: number; overwritten: number; skipped: number; coverCount: number; idRemap: Map<string, string> }> {
  const s = settings();
  const plan = applyStylePresetsImportPlan(s.stylePresets ?? {}, presets, opts);
  let coverCount = 0;

  for (const inc of presets) {
    const finalId = plan.idRemap.get(inc.id);
    if (!finalId) continue;
    const cover = coverFiles.get(inc.id);
    if (cover && cover.bytes.byteLength > 0 && plan.nextMap[finalId]) {
      const savedPath = await uploadImportedStyleCover(cover.bytes, cover.mime, cover.ext);
      if (savedPath) {
        plan.nextMap[finalId].previewPath = savedPath;
        coverCount++;
      }
    }
  }

  if (opts?.mode === 'replace') {
    for (const oldId of Object.keys(s.stylePresets ?? {})) {
      if (!plan.nextMap[oldId]) {
        s.deleted ??= {};
        s.deleted.stylePresets ??= {};
        s.deleted.stylePresets[oldId] = new Date().toISOString();
      }
    }
  }
  const addedAt = Date.now();
  for (const id of plan.idRemap.values()) {
    plan.nextMap[id].addedAt = styleAddedAt(s.stylePresets[id], id, addedAt);
  }
  if (opts?.mode === 'replace') {
    for (const group of s.styleShortcuts?.groups ?? []) {
      group.ids = group.ids.filter(id => !s.stylePresets[id] || plan.nextMap[id]);
    }
  }
  s.stylePresets = plan.nextMap;
  for (const newId of Object.keys(plan.nextMap)) {
    delete s.deleted?.stylePresets?.[newId];
  }
  saveSettings();
  illustTick.value++;
  return {
    added: plan.added,
    overwritten: plan.overwritten,
    skipped: plan.skipped,
    coverCount,
    idRemap: plan.idRemap,
  };
}

export function importStylePresetsFromJsonText(rawText: string): number {
  const list = parseStylePresetsJsonImport(rawText);
  if (!list.length) {
    throw new Error('未在文件中识别到有效的画师串预设');
  }
  const s = settings();
  for (const p of list) {
    s.stylePresets[p.id] = { ...p, addedAt: styleAddedAt(s.stylePresets[p.id], p.id) };
    delete s.deleted?.stylePresets?.[p.id];
  }
  saveSettings();
  illustTick.value++;
  return list.length;
}

/**
 * 从 `.zip`（带封面样图包，兼容星绘与柏宝绘 R3）或 `.json` 文件一键导入画师串/画风预设。
 */
export async function importStylePresetsFromFile(file: File): Promise<{ count: number; coverCount: number }> {
  const { presets, coverFiles } = await inspectStylePresetsBackupFile(file);
  const res = await commitSelectiveStylePresetsImport(presets, coverFiles, {
    mode: 'merge',
    dupStrategy: 'overwrite',
  });
  return { count: res.added + res.overwritten, coverCount: res.coverCount };
}

// ------------------------------------------------ 星港原生整套生图方案库 (`illustProfiles`) ---

export function allIllustProfiles(): IllustPresetProfile[] {
  return Object.values(settings().illustProfiles ?? {}).sort((a, b) =>
    String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')),
  );
}

/** 将当前选中的通道、模型、采样、尺寸、画风、Vibe 与全局附加词保存/更新为一套完整生图方案 */
export function saveCurrentAsIllustProfile(name: string, existingId?: string): IllustPresetProfile {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('方案名称不能为空');
  const cfg = getIllustConfig();
  const id = existingId || `prof_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const rec: IllustPresetProfile = {
    id,
    name: cleanName,
    backend: cfg.backend,
    activeStyleId: cfg.activeStyleId,
    orientationMode: cfg.orientationMode,
    portraitWidth: cfg.portraitWidth,
    portraitHeight: cfg.portraitHeight,
    landscapeWidth: cfg.landscapeWidth,
    landscapeHeight: cfg.landscapeHeight,
    steps: cfg.steps,
    cfgScale: cfg.cfgScale,
    sampler: cfg.sampler,
    seed: cfg.seed,
    naiMode: cfg.naiMode,
    naiApiRef: cfg.backend === 'novelai' ? cfg.naiApiRef : undefined,
    naiApiUrl: cfg.naiApiUrl,
    naiModel: cfg.naiModel,
    naiVarietyBoost: cfg.naiVarietyBoost,
    naiUseCharPrompts: cfg.naiUseCharPrompts,
    naiNaturalLanguage: cfg.naiNaturalLanguage,
    naiCfgRescale: cfg.naiCfgRescale,
    naiNoiseSchedule: cfg.naiNoiseSchedule,
    naiQualityToggle: cfg.naiQualityToggle !== false,
    naiUcPreset: cfg.naiUcPreset ?? 'heavy',
    activeVibeIds: [...(cfg.activeVibeIds ?? [])],
    oaiApiUrl: cfg.oaiApiUrl,
    oaiApiRef: cfg.oaiApiRef,
    oaiModel: cfg.oaiModel,
    oaiProtocol: cfg.oaiProtocol,
    oaiSizeMode: cfg.oaiSizeMode,
    oaiQuality: cfg.oaiQuality,
    oaiPromptMode: cfg.oaiPromptMode,
    sdApiUrl: cfg.sdApiUrl,
    sdMode: cfg.sdMode,
    sdModel: cfg.sdModel,
    comfyApiUrl: cfg.comfyApiUrl,
    extraPositiveTags: cfg.extraPositiveTags ?? '',
    extraNegativeTags: cfg.extraNegativeTags ?? '',
    directorCustomPrompt: cfg.directorCustomPrompt ?? '',
    enableJailbreak: cfg.enableJailbreak !== false,
    jailbreakPrompt: cfg.jailbreakPrompt ?? '',
    enableNaiSpec: cfg.enableNaiSpec !== false,
    naiSpecPrompt: cfg.naiSpecPrompt ?? '',
    enableNaiThinking: cfg.enableNaiThinking !== false,
    naiThinkingPrompt: cfg.naiThinkingPrompt ?? '',
    directorModeId: getDirectorPresets().activeModeId,
    updatedAt: now,
  };
  const s = settings();
  s.illustProfiles[id] = rec;
  delete s.deleted?.illustProfiles?.[id];
  updateIllustConfig({ activeProfileId: id });
  return rec;
}

export function applyIllustProfile(profileId: string, quiet = false, opts: UpdateIllustOptions = {}): boolean {
  const prof = settings().illustProfiles?.[profileId];
  if (!prof) return false;
  const curDp = getDirectorPresets();
  const nextDp =
    prof.directorModeId && isValidDirectorModeId(curDp, prof.directorModeId)
      ? normalizeDirectorPresets({ ...curDp, activeModeId: normalizeLegacyBuiltinModeId(prof.directorModeId) })
      : undefined;
  updateIllustConfig(
    {
      activeProfileId: prof.id,
      backend: prof.backend,
      activeStyleId: prof.activeStyleId,
      orientationMode: prof.orientationMode,
      portraitWidth: prof.portraitWidth,
      portraitHeight: prof.portraitHeight,
      landscapeWidth: prof.landscapeWidth,
      landscapeHeight: prof.landscapeHeight,
      steps: prof.steps,
      cfgScale: prof.cfgScale,
      sampler: prof.sampler,
      seed: prof.seed,
      ...(prof.naiMode ? { naiMode: prof.naiMode } : {}),
      ...(prof.backend !== 'novelai' ? {} : prof.naiApiRef
        ? { naiApiRef:prof.naiApiRef, naiApiKey:'' }
        : prof.naiApiUrl ? { naiApiUrl:prof.naiApiUrl } : {}),
      ...(prof.naiModel ? { naiModel: prof.naiModel } : {}),
      ...(typeof prof.naiVarietyBoost === 'boolean' ? { naiVarietyBoost: prof.naiVarietyBoost } : {}),
      ...(typeof prof.naiUseCharPrompts === 'boolean' ? { naiUseCharPrompts: prof.naiUseCharPrompts } : {}),
      ...(typeof prof.naiNaturalLanguage === 'boolean' ? { naiNaturalLanguage: prof.naiNaturalLanguage } : {}),
      ...(typeof prof.naiCfgRescale === 'number' ? { naiCfgRescale: prof.naiCfgRescale } : {}),
      ...(prof.naiNoiseSchedule ? { naiNoiseSchedule: prof.naiNoiseSchedule } : {}),
      ...(typeof prof.naiQualityToggle === 'boolean' ? { naiQualityToggle: prof.naiQualityToggle } : {}),
      ...(prof.naiUcPreset ? { naiUcPreset: prof.naiUcPreset } : {}),
      ...(Array.isArray(prof.activeVibeIds) ? { activeVibeIds: prof.activeVibeIds } : {}),
      ...(prof.oaiApiRef ? { oaiApiRef: prof.oaiApiRef, oaiApiKey:'' } : prof.oaiApiUrl ? { oaiApiUrl: prof.oaiApiUrl } : {}),
      ...(prof.oaiModel ? { oaiModel: prof.oaiModel } : {}),
      ...(prof.oaiProtocol ? { oaiProtocol: prof.oaiProtocol } : {}),
      ...(prof.oaiSizeMode ? { oaiSizeMode: prof.oaiSizeMode } : {}),
      ...(prof.oaiQuality ? { oaiQuality: prof.oaiQuality } : {}),
      ...(prof.oaiPromptMode ? { oaiPromptMode: prof.oaiPromptMode } : {}),
      ...(prof.sdApiUrl ? { sdApiUrl: prof.sdApiUrl } : {}),
      ...(prof.sdMode ? { sdMode: prof.sdMode } : {}),
      ...(prof.sdModel !== undefined ? { sdModel: prof.sdModel } : {}),
      ...(prof.comfyApiUrl ? { comfyApiUrl: prof.comfyApiUrl } : {}),
      extraPositiveTags: prof.extraPositiveTags ?? '',
      extraNegativeTags: prof.extraNegativeTags ?? '',
      directorCustomPrompt: prof.directorCustomPrompt ?? '',
      ...(typeof prof.enableJailbreak === 'boolean' ? { enableJailbreak: prof.enableJailbreak } : {}),
      ...(prof.jailbreakPrompt !== undefined ? { jailbreakPrompt: prof.jailbreakPrompt } : {}),
      ...(typeof prof.enableNaiSpec === 'boolean' ? { enableNaiSpec: prof.enableNaiSpec } : {}),
      ...(prof.naiSpecPrompt !== undefined ? { naiSpecPrompt: prof.naiSpecPrompt } : {}),
      ...(typeof prof.enableNaiThinking === 'boolean' ? { enableNaiThinking: prof.enableNaiThinking } : {}),
      ...(prof.naiThinkingPrompt !== undefined ? { naiThinkingPrompt: prof.naiThinkingPrompt } : {}),
      ...(nextDp ? { directorPresets: nextDp } : {}),
    },
    opts,
  );
  if (!quiet) toast('success', `已切换生图方案「${prof.name}」`);
  return true;
}

export function deleteIllustProfile(profileId: string): void {
  const s = settings();
  if (!s.illustProfiles?.[profileId]) return;
  delete s.illustProfiles[profileId];
  markDeleted('illustProfiles', profileId);
  if (getIllustConfig().activeProfileId === profileId) {
    updateIllustConfig({ activeProfileId: '' });
  } else {
    saveSettings();
    illustTick.value++;
  }
}

export function deleteStylePreset(id: string): void {
  deleteStylePresets([id]);
}

export function deleteStylePresets(ids: Iterable<string>): number {
  const s = settings();
  const removed = new Set(Array.from(ids).filter(id =>
    Object.hasOwn(s.stylePresets, id) && !BUILTIN_STYLE_PRESETS.some(p => p.id === id)));
  if (!removed.size) return 0;
  const active = getIllustConfig().activeStyleId;
  const shortcuts = s.styleShortcuts;
  if (shortcuts) {
    shortcuts.recent = shortcuts.recent.filter(x => !removed.has(x));
    for (const group of shortcuts.groups ?? []) group.ids = group.ids.filter(x => !removed.has(x));
    shortcuts.favorites = shortcuts.favorites.filter(x => !removed.has(x));
  }
  for (const id of removed) {
    delete s.stylePresets[id];
    markDeleted('stylePresets', id);
  }
  reassignDeletedVibeStyles(removed);
  if (removed.has(active)) {
    updateIllustConfig({ activeStyleId: activeStylePreset().id });
  } else {
    saveSettings();
    illustTick.value++;
  }
  return removed.size;
}

/** 一键按外部来源清空同步进来的画师串预设（如一键清掉智绘姬自带的测试串），并写入删除墓碑防止回弹 */
export function clearStylePresetsBySource(targetSource: 'chatu8' | 'baibai'): number {
  return deleteStylePresets(Object.values(settings().stylePresets)
    .filter(item => resolveStylePresetSource(item) === targetSource).map(item => item.id));
}

/** 某个外部插件来源（柏宝绘 / 智绘姬）当前在星港里留下的导入数据统计 */
export function countImportedBySource(source: 'baibai' | 'chatu8'): { styles: number; roster: number; vibes: number } {
  const s = settings();
  const styles = Object.values(s.stylePresets ?? {}).filter((p) => p && resolveStylePresetSource(p) === source).length;
  const roster = Object.values(s.charRoster ?? {}).filter((e) => e && (e as RosterCharacterEntry).source === source).length;
  const vibes = Object.values(s.vibes ?? {}).filter((v) => v && v.source === source).length;
  return { styles, roster, vibes };
}

/**
 * 一键清空某个外部插件来源导入到星港的全部数据（画师串 + 全局角色库 + Vibe），全部写入删除墓碑：
 * 之后自动同步不会再把它们导回来；只有手动点「从柏宝绘 / 智绘姬重新同步」才会重新导入。
 * 柏宝绘、智绘姬插件自身的原数据完全不受影响。清空柏宝绘时同时关闭「自动跟随柏宝绘」。
 */
export async function clearImportedBySource(source: 'baibai' | 'chatu8'): Promise<{ styles: number; roster: number; vibes: number }> {
  const s = settings();
  const styles = clearStylePresetsBySource(source);

  let roster = 0;
  for (const [id, e] of Object.entries(s.charRoster ?? {})) {
    if (e && (e as RosterCharacterEntry).source === source) {
      delete s.charRoster[id];
      markDeleted('charRoster', id);
      roster++;
    }
  }

  const removedFiles: string[] = [];
  let vibes = 0;
  for (const [id, v] of Object.entries(s.vibes ?? {})) {
    if (v && v.source === source) {
      detachVibeFromAllStylesInSettings(id);
      delete s.vibes[id];
      markDeleted('vibes', id);
      if (v.dataPath) removedFiles.push(v.dataPath);
      vibes++;
    }
  }

  const cfg = getIllustConfig();
  const activeVibeIds = (cfg.activeVibeIds ?? []).filter((id) => Boolean(s.vibes?.[id]));
  updateIllustConfig({
    activeVibeIds,
    ...(source === 'baibai' ? { baibaiAutoSync: false } : {}),
  });

  for (const p of removedFiles) {
    try { await removeVibePayloadFile(p); } catch { /* 文件删不掉不影响清空结果 */ }
  }
  return { styles, roster, vibes };
}

export function isBaiBaiAutoSyncOn(): boolean {
  return getIllustConfig().baibaiAutoSync !== false;
}

// ------------------------------------------------ NovelAI Vibe 氛围参考库管理 ---

export function allVibeItems(): VibeItem[] {
  return sortVibeItems(Object.values(settings().vibes ?? {}));
}

export function activeVibeItems(cfg = getIllustConfig()): VibeItem[] {
  const ids = Array.isArray(cfg.activeVibeIds) ? cfg.activeVibeIds : [];
  const map = settings().vibes ?? {};
  return ids.map((id) => map[id]).filter((v): v is VibeItem => Boolean(v));
}

export function toggleVibeActive(vibeId: string): void {
  const cfg = getIllustConfig();
  const cur = Array.isArray(cfg.activeVibeIds) ? cfg.activeVibeIds : [];
  const turningOn = !cur.includes(vibeId);
  const next = turningOn ? [...cur, vibeId] : cur.filter((id) => id !== vibeId);
  updateIllustConfig({ activeVibeIds: next });

  if (turningOn && cfg.vibeAutoApplyBoundStyle !== false) {
    const vibe = settings().vibes?.[vibeId];
    const boundId = vibe?.boundStyleId?.trim();
    if (boundId && boundId !== cfg.activeStyleId && !settings().stylePresets[cfg.activeStyleId]?.boundRecipe?.vibeIds?.includes(vibeId)) {
      const target = activateStylePreset(boundId, { quiet: true, skipVibeSync: true });
      if (target) {
        toast('success', `已启用 Vibe「${vibe!.name}」并自动切换绑定画师串「${target.name}」`);
      }
    }
  }
}

/** 手动一键启用指定 Vibe 并套用其绑定的画师串（保留当前已勾选的其他叠加 Vibe） */
export function applyVibeBoundStyle(vibeId: string, styleId?: string): StylePreset | null {
  const vibe = settings().vibes?.[vibeId];
  const boundId = styleId ?? vibe?.boundStyleId?.trim();
  if (!vibe || !boundId) return null;
  const cfg = getIllustConfig();
  const cur = Array.isArray(cfg.activeVibeIds) ? cfg.activeVibeIds : [];
  if (!cur.includes(vibeId)) {
    updateIllustConfig({ activeVibeIds: [...cur, vibeId] });
  }
  const target = activateStylePreset(boundId, { quiet: true, skipVibeSync: true });
  if (target) {
    toast('success', `已启用 Vibe「${vibe.name}」并套用画师串「${target.name}」`);
  } else {
    toast('warning', '该 Vibe 原先绑定的画师串已被移除，请重新选择绑定');
  }
  return target;
}

/**
 * 当开启「调参自动同步到当前绑定画师串」且某张 Vibe 属于当前在用画师串的绑定列表时，
 * 拖动滑块修改该 Vibe 的强度或提取度会同步写回当前画师串的 `boundRecipe.vibeParams`。
 */
function syncVibeParamToActiveBoundStyleInSettings(vibeId: string): void {
  const cfg = getIllustConfig();
  if (cfg.vibeAutoSyncParamsToStyle === false) return;
  const s = settings();
  const vibe = s.vibes?.[vibeId];
  if (!vibe) return;
  const curStyle = allStylePresets().find((p) => p.id === cfg.activeStyleId);
  if (!curStyle || !isNaiCompatibleStyleForVibe(curStyle)) return;
  const boundIds = resolveBoundVibeIdsForStyle(curStyle, allVibeItems());
  if (!boundIds.includes(vibeId)) return;

  const nextParams: Record<string, StyleBoundVibeParam> = {
    ...(curStyle.boundRecipe?.vibeParams ?? {}),
    [vibeId]: {
      strength: clampVibeStrength(vibe.strength),
      infoExtracted: clampInfoExtracted(vibe.infoExtracted, 1),
    },
  };
  const nextRecipe = normalizeStyleBoundRecipe({
    ...(curStyle.boundRecipe ?? {}),
    vibeParams: nextParams,
  });
  s.stylePresets[curStyle.id] = {
    ...curStyle,
    ...(nextRecipe ? { boundRecipe: nextRecipe } : {}),
    updatedAt: new Date().toISOString(),
  };
  delete s.deleted?.stylePresets?.[curStyle.id];
}

/**
 * 一键将当前勾选的全部 Vibe 种类 + 每张 Vibe 的当前强度与信息提取度 + 强度归一化开关，
 * 整套统一绑定保存到指定画师串（默认当前在用画师串）。
 */
export function bindActiveVibesAndParamsToStyle(styleId?: string): { style: StylePreset; count: number } | null {
  const cfg = getIllustConfig();
  const targetId = (styleId ?? cfg.activeStyleId).trim();
  const target = allStylePresets().find((p) => p.id === targetId);
  if (!target || !isNaiCompatibleStyleForVibe(target)) return null;

  const activeList = activeVibeItems(cfg);
  const vibeIds = activeList.map((v) => v.id);
  const vibeParams: Record<string, StyleBoundVibeParam> = {};
  for (const v of activeList) {
    vibeParams[v.id] = {
      strength: clampVibeStrength(v.strength),
      infoExtracted: clampInfoExtracted(v.infoExtracted, 1),
    };
  }

  const nextPreset: StylePreset = {
    ...target,
    boundRecipe: normalizeStyleBoundRecipe({
      ...(target.boundRecipe ?? {}),
      vibeIds: vibeIds.length > 0 ? vibeIds : undefined,
      vibeParams: vibeIds.length > 0 ? vibeParams : undefined,
      normalizeVibeStrength: vibeIds.length > 0 ? cfg.naiNormalizeVibeStrength !== false : undefined,
    }),
  };
  saveStylePreset(nextPreset);
  return { style: nextPreset, count: vibeIds.length };
}

/** 设置或清除单张 Vibe 绑定的画师串，并自动与对应画风预设的 `boundRecipe.vibeIds` 双向同步 */
export function setVibeBoundStyle(vibeId: string, styleId: string | undefined): void {
  bindVibeToStyleInSettings(vibeId, styleId);
  saveSettings();
  illustTick.value++;
}

export function setVibeStrength(vibeId: string, rawStrength: unknown): void {
  const s = settings();
  const item = s.vibes?.[vibeId];
  if (!item) return;
  const nextStrength = clampVibeStrength(rawStrength, item.strength);
  if (nextStrength === item.strength && item.createdAt) return;
  const now = new Date().toISOString();
  s.vibes[vibeId] = {
    ...item,
    strength: nextStrength,
    createdAt: item.createdAt || item.updatedAt || now,
    updatedAt: now,
  };
  syncVibeParamToActiveBoundStyleInSettings(vibeId);
  saveSettings();
  illustTick.value++;
}

export function updateVibeMeta(
  vibeId: string,
  patch: { name?: string; group?: string; infoExtracted?: number; boundStyleId?: string | string[] },
): void {
  const s = settings();
  const item = s.vibes?.[vibeId];
  if (!item) return;
  const now = new Date().toISOString();
  s.vibes[vibeId] = {
    ...item,
    ...(patch.name !== undefined ? { name: patch.name.trim() || item.name } : {}),
    ...(patch.group !== undefined ? { group: patch.group.trim() } : {}),
    ...(patch.infoExtracted !== undefined
      ? { infoExtracted: clampInfoExtracted(patch.infoExtracted, item.infoExtracted ?? 1) }
      : {}),
    createdAt: item.createdAt || item.updatedAt || now,
    updatedAt: now,
  };
  if (patch.boundStyleId !== undefined) {
    bindVibeToStyleInSettings(vibeId, patch.boundStyleId);
  }
  syncVibeParamToActiveBoundStyleInSettings(vibeId);
  saveSettings();
  illustTick.value++;
}

// ------------------------------------------------ 角色 & User 外貌锚点读写 ---

export function getCharAnchor(avatar: string | undefined): AppearanceAnchor | null {
  if (!avatar) return null;
  return settings().charAppearances?.[avatar] ?? null;
}

export function setCharAnchor(avatar: string, anchor: Omit<AppearanceAnchor, 'updatedAt'>): void {
  settings().charAppearances[avatar] = { ...anchor, updatedAt: new Date().toISOString() };
  saveSettings();
  illustTick.value++;
}

export function clearCharAnchor(avatar: string): void {
  delete settings().charAppearances[avatar];
  markDeleted('charAppearances', avatar);
  saveSettings();
  illustTick.value++;
}

export const CHAT_USER_ANCHOR_KEY = 'starmap_illust_user_anchor';

export function getPersonaAnchor(personaId: string | undefined): AppearanceAnchor | null {
  if (!personaId) return null;
  return settings().personaAppearances?.[personaId] ?? null;
}

export function setPersonaAnchor(personaId: string, anchor: Omit<AppearanceAnchor, 'updatedAt'>): void {
  settings().personaAppearances[personaId] = { ...anchor, updatedAt: new Date().toISOString() };
  delete settings().deleted?.personaAppearances?.[personaId];
  saveSettings();
  illustTick.value++;
}

export function clearPersonaAnchor(personaId: string): void {
  delete settings().personaAppearances[personaId];
  markDeleted('personaAppearances', personaId);
  saveSettings();
  illustTick.value++;
}

export function clearCharUserAnchor(charAvatar: string): void {
  delete settings().charUserAppearances[charAvatar];
  markDeleted('charUserAppearances', charAvatar);
  saveSettings();
  illustTick.value++;
}

/**
 * 读取当前聊天实际生效的 User 外貌锚点与来源：
 * 1. 优先读当前聊天存档 `chatMetadata.starmap_illust_user_anchor`（中途换衣柜人设不丢外貌，所有 User 同名也互不串台）；
 * 2. 若本聊天尚未单独设置，则自动沿用当前角色卡上次记住的 User 外貌（同卡开新档免重填）；
 * 3. 最后兼容回退旧版全局 `personaAppearances[personaId]`。
 */
export function getActiveUserAnchorState(
  personaId?: string,
  charAvatar?: string,
): { anchor: AppearanceAnchor | null; source: UserAnchorSource } {
  const c = ctx();
  const hasChat = Boolean(c.getCurrentChatId?.() && c.chatMetadata && typeof c.chatMetadata === 'object');
  const av = charAvatar ?? currentCharacter()?.avatar;
  const pid = personaId ?? activeUserInfo().id;
  return resolveScopedUserAnchor({
    hasActiveChat: hasChat,
    chatSlot: hasChat ? c.chatMetadata?.[CHAT_USER_ANCHOR_KEY] : undefined,
    cardDefaultAnchor: av ? (settings().charUserAppearances?.[av] ?? null) : null,
    legacyPersonaAnchor: pid ? (settings().personaAppearances?.[pid] ?? null) : null,
  });
}

/**
 * 保存当前 User 外貌锚点：优先绑定在当前聊天存档上，并同步更新当前角色卡的新档默认 User 底包。
 */
export function setActiveUserAnchor(
  anchor: Omit<AppearanceAnchor, 'updatedAt'>,
  opts: { charAvatar?: string; personaId?: string } = {},
): 'chat' | 'card' | 'persona' {
  const c = ctx();
  const now = new Date().toISOString();
  const record: AppearanceAnchor = { ...anchor, updatedAt: now };
  const hasChat = Boolean(c.getCurrentChatId?.() && c.chatMetadata && typeof c.chatMetadata === 'object');
  const av = opts.charAvatar ?? currentCharacter()?.avatar;
  let savedWhere: 'chat' | 'card' | 'persona' = 'persona';

  if (hasChat) {
    c.chatMetadata[CHAT_USER_ANCHOR_KEY] = record;
    if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
    else void c.saveMetadata?.();
    savedWhere = 'chat';
  }

  if (av) {
    settings().charUserAppearances[av] = record;
    delete settings().deleted?.charUserAppearances?.[av];
    saveSettings();
    if (savedWhere !== 'chat') savedWhere = 'card';
  } else if (!hasChat) {
    const pid = opts.personaId || activeUserInfo().id || 'default_user';
    settings().personaAppearances[pid] = record;
    delete settings().deleted?.personaAppearances?.[pid];
    saveSettings();
  }

  illustTick.value++;
  return savedWhere;
}

/**
 * 清空当前聊天的 User 外貌底包（同时写入本聊天 `cleared: true` 墓碑，防止被卡片兜底或旧人设底包顶回）。
 */
export function clearActiveUserAnchor(opts: { charAvatar?: string; personaId?: string } = {}): void {
  const c = ctx();
  const hasChat = Boolean(c.getCurrentChatId?.() && c.chatMetadata && typeof c.chatMetadata === 'object');
  const av = opts.charAvatar ?? currentCharacter()?.avatar;
  const pid = opts.personaId ?? activeUserInfo().id;

  if (hasChat) {
    c.chatMetadata[CHAT_USER_ANCHOR_KEY] = { cleared: true, updatedAt: new Date().toISOString() };
    if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
    else void c.saveMetadata?.();
  }
  if (av && settings().charUserAppearances?.[av]) {
    delete settings().charUserAppearances[av];
    markDeleted('charUserAppearances', av);
  }
  if (pid && settings().personaAppearances?.[pid]) {
    delete settings().personaAppearances[pid];
    markDeleted('personaAppearances', pid);
  }
  saveSettings();
  illustTick.value++;
}

/** 一键清理旧版 `personaAppearances` 中同名同词条的重复克隆项 */
export function dedupeLegacyPersonaAnchors(): number {
  const s = settings();
  const dupKeys = findDuplicatePersonaAnchorKeys(s.personaAppearances, currentPersona());
  if (!dupKeys.length) return 0;
  for (const key of dupKeys) {
    delete s.personaAppearances[key];
    markDeleted('personaAppearances', key);
  }
  saveSettings();
  illustTick.value++;
  return dupKeys.length;
}

/** 一键清空全部旧版按人设头像存的外貌项（切换为按聊天存档绑定后清理历史残留） */
export function clearAllLegacyPersonaAnchors(): number {
  const s = settings();
  const keys = Object.keys(s.personaAppearances ?? {});
  if (!keys.length) return 0;
  for (const key of keys) {
    delete s.personaAppearances[key];
    markDeleted('personaAppearances', key);
  }
  saveSettings();
  illustTick.value++;
  return keys.length;
}

/** 读取当前正在生效的 User 人设信息（自动兼容酒馆原生与 st-persona-wardrobe） */
export function activeUserInfo(): { id: string; name: string; description: string } {
  const c = ctx();
  const pid = currentPersona() || String(c.chatMetadata?.persona ?? c.powerUserSettings?.default_persona ?? '');
  const name = pid ? personaName(pid) : String(c.name1 || 'User');
  const desc = pid ? personaDesc(pid) : String(c.powerUserSettings?.persona_description ?? '');
  return { id: pid, name, description: desc };
}

// ------------------------------------------------ 角色锁脸库（同角色卡共用库 + 全局库 + 卡面直连 + 按需开 User 脸） ---

export const CHAT_ROSTER_KEY = 'starmap_illust_roster';

/** 当前角色卡（或群聊）的共用锁库主键：同一张角色卡下的所有聊天存档自动共用同一个键 */
export function activeCardScopeKey(): string {
  const ch = currentCharacter();
  if (ch?.avatar) return String(ch.avatar).trim();
  const gid = ctx().groupId;
  return gid ? `group:${String(gid).trim()}` : '';
}

/** 构造指向酒馆角色卡封面原图的直连地址（不复制文件，换封面自动跟随） */
export function cardCoverDirectUrl(avatar: string | undefined): string {
  const clean = String(avatar ?? '').trim();
  return clean ? `/characters/${encodeURIComponent(clean)}` : '';
}

/** 读取本角色卡的「卡面直连锁脸 + 按需开 User 脸」开关状态 */
export function getCardLockPrefs(cardKey = activeCardScopeKey()): CardFaceLockPrefs {
  const saved = cardKey ? settings().cardLockPrefs?.[cardKey] : undefined;
  return {
    useCardAvatarRef: Boolean(saved?.useCardAvatarRef),
    cardAvatarMatchName: saved?.cardAvatarMatchName ?? '',
    enableUserLock: Boolean(saved?.enableUserLock),
    useUserAvatarRef: Boolean(saved?.useUserAvatarRef),
    updatedAt: saved?.updatedAt ?? '',
  };
}

export function updateCardLockPrefs(
  patch: Partial<Omit<CardFaceLockPrefs, 'updatedAt'>>,
  cardKey = activeCardScopeKey(),
): CardFaceLockPrefs {
  const next: CardFaceLockPrefs = {
    ...getCardLockPrefs(cardKey),
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (cardKey) {
    settings().cardLockPrefs[cardKey] = next;
    delete settings().deleted?.cardLockPrefs?.[cardKey];
    saveSettings();
  }
  illustTick.value++;
  return next;
}

/** 读取当前角色卡下所有聊天共用的角色锁脸库 */
export function getCardRosterEntries(cardKey = activeCardScopeKey()): RosterCharacterEntry[] {
  if (!cardKey) return [];
  const prefix = `${cardKey}::`;
  return Object.entries(settings().cardRoster ?? {})
    .filter(([k, v]) => k.startsWith(prefix) || v?.cardAvatar === cardKey)
    .map(([, v]) => normalizeRosterEntry(v, 'manual'))
    .filter((x): x is RosterCharacterEntry => Boolean(x))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function upsertCardRosterEntry(
  draft: Omit<RosterCharacterEntry, 'id' | 'updatedAt'> & { id?: string },
  cardKey = activeCardScopeKey(),
): RosterCharacterEntry {
  if (!cardKey) return upsertChatRosterEntry(draft);
  const now = new Date().toISOString();
  const normalized = normalizeRosterEntry({ ...draft, cardAvatar: cardKey, updatedAt: now }, draft.source ?? 'manual');
  if (!normalized) throw new Error('角色名称不能为空');
  const s = settings();
  const newId = makeRosterEntryId(normalized.name);
  const newStoreKey = makeCardRosterKey(cardKey, newId);

  if (draft.id && draft.id !== newId) {
    const oldStoreKey = makeCardRosterKey(cardKey, draft.id);
    if (s.cardRoster[oldStoreKey]) {
      delete s.cardRoster[oldStoreKey];
      markDeleted('cardRoster', oldStoreKey);
    }
  }
  const saved: RosterCharacterEntry = { ...normalized, id: newId, cardAvatar: cardKey, updatedAt: now };
  s.cardRoster[newStoreKey] = saved;
  delete s.deleted?.cardRoster?.[newStoreKey];

  // 若当前聊天里曾留有旧版 v2.9.0 同名聊天局部条目，同步清理以统一归口到本卡共用库
  const c = ctx();
  if (Array.isArray(c.chatMetadata?.[CHAT_ROSTER_KEY])) {
    const nameKey = normalizeRosterKeyName(saved.name);
    const filteredChat = getChatRosterEntries().filter(
      (x) => x.id !== draft.id && normalizeRosterKeyName(x.name) !== nameKey,
    );
    if (filteredChat.length !== getChatRosterEntries().length) {
      c.chatMetadata[CHAT_ROSTER_KEY] = filteredChat;
      c.saveMetadataDebounced?.();
    }
  }

  saveSettings();
  illustTick.value++;
  return saved;
}

export function deleteCardRosterEntry(idOrName: string, cardKey = activeCardScopeKey()): void {
  const s = settings();
  const targetNorm = normalizeRosterKeyName(idOrName);
  if (cardKey) {
    const prefix = `${cardKey}::`;
    for (const [storeKey, val] of Object.entries(s.cardRoster ?? {})) {
      if (!storeKey.startsWith(prefix) && val?.cardAvatar !== cardKey) continue;
      if (val?.id === idOrName || normalizeRosterKeyName(val?.name ?? '') === targetNorm) {
        delete s.cardRoster[storeKey];
        markDeleted('cardRoster', storeKey);
      }
    }
    saveSettings();
  }
  // 同步清掉当前聊天可能残留的同名项
  deleteChatRosterEntry(idOrName);
  illustTick.value++;
}

/** 读取当前聊天存档自有的局部覆盖角色库（兼容读取旧版 v2.9.0 聊天条目） */
export function getChatRosterEntries(): RosterCharacterEntry[] {
  const c = ctx();
  const raw = c.chatMetadata?.[CHAT_ROSTER_KEY];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => normalizeRosterEntry(x, 'manual'))
    .filter((x): x is RosterCharacterEntry => Boolean(x));
}

export function saveChatRosterEntries(entries: RosterCharacterEntry[]): void {
  const c = ctx();
  if (!c.chatMetadata || typeof c.chatMetadata !== 'object') return;
  c.chatMetadata[CHAT_ROSTER_KEY] = entries;
  if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
  else void c.saveMetadata?.();
  illustTick.value++;
}

export function upsertChatRosterEntry(
  draft: Omit<RosterCharacterEntry, 'id' | 'updatedAt'> & { id?: string },
): RosterCharacterEntry {
  const now = new Date().toISOString();
  const normalized = normalizeRosterEntry({ ...draft, updatedAt: now }, draft.source ?? 'manual');
  if (!normalized) throw new Error('角色名称不能为空');
  const list = getChatRosterEntries();
  const targetKey = normalizeRosterKeyName(normalized.name);
  const idx = list.findIndex(
    (x) => (draft.id && x.id === draft.id) || normalizeRosterKeyName(x.name) === targetKey,
  );
  if (idx >= 0) {
    const nextEntry: RosterCharacterEntry = { ...normalized, id: list[idx].id, updatedAt: now };
    list[idx] = nextEntry;
    saveChatRosterEntries(list);
    return nextEntry;
  }
  const created: RosterCharacterEntry = { ...normalized, id: makeRosterEntryId(normalized.name), updatedAt: now };
  saveChatRosterEntries([...list, created]);
  return created;
}

export function deleteChatRosterEntry(idOrName: string): void {
  const key = normalizeRosterKeyName(idOrName);
  const cur = getChatRosterEntries();
  const next = cur.filter(
    (x) => x.id !== idOrName && normalizeRosterKeyName(x.name) !== key,
  );
  if (next.length !== cur.length) saveChatRosterEntries(next);
}

/** 读取跨聊天复用的全局角色锁脸库 */
export function getGlobalRosterEntries(): RosterCharacterEntry[] {
  return Object.values(settings().charRoster ?? {})
    .map((x) => normalizeRosterEntry(x, 'manual'))
    .filter((x): x is RosterCharacterEntry => Boolean(x))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function upsertGlobalRosterEntry(
  draft: Omit<RosterCharacterEntry, 'id' | 'updatedAt'> & { id?: string },
): RosterCharacterEntry {
  const now = new Date().toISOString();
  const normalized = normalizeRosterEntry({ ...draft, updatedAt: now }, draft.source ?? 'manual');
  if (!normalized) throw new Error('角色名称不能为空');
  const s = settings();
  const id = makeRosterEntryId(normalized.name);
  if (draft.id && draft.id !== id && s.charRoster[draft.id]) {
    delete s.charRoster[draft.id];
    markDeleted('charRoster', draft.id);
  }
  const saved: RosterCharacterEntry = { ...normalized, id, updatedAt: now };
  s.charRoster[id] = saved;
  delete s.deleted?.charRoster?.[id];
  saveSettings();
  illustTick.value++;
  return saved;
}

export function deleteGlobalRosterEntry(id: string): void {
  const s = settings();
  delete s.charRoster[id];
  markDeleted('charRoster', id);
  saveSettings();
  illustTick.value++;
}

/** 一键将角色档案提升入全局库（跨所有卡复用并加全局锁定保护） */
export function promoteChatEntryToGlobal(entry: RosterCharacterEntry): RosterCharacterEntry {
  return upsertGlobalRosterEntry({ ...entry, cardAvatar: undefined, source: 'manual' });
}

/** 一键将全局角色复制进当前角色卡共用锁库，允许在本卡内单独改发型/衣服而不影响其他卡 */
export function copyGlobalEntryToChat(entry: RosterCharacterEntry): RosterCharacterEntry {
  return upsertCardRosterEntry({ ...entry, source: 'manual' });
}

const CHAT_TIMELINE_KEY = 'starmap_char_timeline_v1';

/** 读取当前聊天存档记录的按楼层角色外貌/穿搭演进时间线字典 */
export function getChatCharacterTimelineMap(): Record<string, CharacterFloorSnapshot[]> {
  const c = ctx();
  const raw = c.chatMetadata?.[CHAT_TIMELINE_KEY];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, CharacterFloorSnapshot[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const normKey = normalizeRosterKeyName(k);
    if (!normKey) continue;
    const snaps = normalizeFloorSnapshots(v).filter(s => !s.storyHash ||
      s.storyHash === computeStoryFingerprint(String(c.chat?.[s.mesId]?.mes ?? ''), settings().thinkTags));
    if (snaps.length > 0) out[normKey] = snaps;
  }
  return out;
}

function saveChatCharacterTimelineMap(nextMap: Record<string, CharacterFloorSnapshot[]>): void {
  const c = ctx();
  if (!c.chatMetadata || typeof c.chatMetadata !== 'object') return;
  if (Object.keys(nextMap).length === 0) {
    delete c.chatMetadata[CHAT_TIMELINE_KEY];
  } else {
    c.chatMetadata[CHAT_TIMELINE_KEY] = nextMap;
  }
  if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
  else void c.saveMetadata?.();
  illustTick.value++;
}

/** 读取指定角色在当前聊天存档下的按楼层穿搭演进快照（升序） */
export function getCharacterTimelineSnapshots(nameOrEntry: string | Pick<RosterCharacterEntry, 'name' | 'aliases'>): CharacterFloorSnapshot[] {
  const map = getChatCharacterTimelineMap();
  if (typeof nameOrEntry === 'string') {
    return map[normalizeRosterKeyName(nameOrEntry)] ?? [];
  }
  const keys = [
    normalizeRosterKeyName(nameOrEntry.name),
    ...nameOrEntry.aliases.map((a) => normalizeRosterKeyName(a)),
  ].filter(Boolean);
  const combined: CharacterFloorSnapshot[] = [];
  for (const k of keys) {
    if (map[k]) combined.push(...map[k]);
  }
  return normalizeFloorSnapshots(combined);
}

/** 批量记录某楼层角色穿搭变化快照到当前聊天存档 */
export function recordChatFloorSnapshots(
  updates: ReadonlyArray<{ name: string; snap: Omit<CharacterFloorSnapshot, 'updatedAt'> }>,
): number {
  if (!updates.length) return 0;
  const c = ctx();
  if (!c.chatMetadata || typeof c.chatMetadata !== 'object') return 0;
  let map = getChatCharacterTimelineMap();
  let count = 0;
  for (const item of updates) {
    const res = recordFloorSnapshotInTimeline(map, item.name, item.snap);
    if (res.changed) {
      map = res.next;
      count++;
    }
  }
  if (count > 0) saveChatCharacterTimelineMap(map);
  return count;
}

/** 删除当前聊天中某角色在指定楼层的时间线快照（传 `mesId < 0` 或省略则清空该角色整条时间线） */
export function deleteChatCharacterSnapshot(charName: string, mesId?: number): void {
  const key = normalizeRosterKeyName(charName);
  if (!key) return;
  const map = getChatCharacterTimelineMap();
  const prev = map[key];
  if (!prev) return;
  if (typeof mesId !== 'number' || mesId < 0) {
    delete map[key];
  } else {
    const rest = prev.filter((s) => s.mesId !== mesId);
    if (rest.length > 0) map[key] = rest;
    else delete map[key];
  }
  saveChatCharacterTimelineMap(map);
}

/** 当消息被删除或回退分支时，自动裁剪掉超出当前最大楼层号的悬空穿搭快照 */
export function pruneChatTimelineForCurrentFloors(): number {
  const c = ctx();
  const chatLen = Array.isArray(c.chat) ? c.chat.length : 0;
  const map = getChatCharacterTimelineMap();
  if (Object.keys(map).length === 0) return 0;
  const { next, prunedCount } = pruneTimelineSnapshotsAfterFloor(map, chatLen - 1);
  if (prunedCount > 0) {
    saveChatCharacterTimelineMap(next);
  }
  return prunedCount;
}

/** 汇总当前角色卡与聊天的完整生效角色锁脸库（支持传入 `targetFloor` 自动回溯至该楼层当时的穿搭状态，防未来衣服穿越） */
export function getEffectiveChatRosterState(opts?: { includeDisabled?: boolean; targetFloor?: number }): {
  entries: RosterCharacterEntry[];
  lockedGlobalNames: Set<string>;
  cardOwnNames: Set<string>;
} {
  const c = ctx();
  const char = currentCharacter();
  const user = activeUserInfo();
  const charName = String(char?.name || '角色');
  const cardKey = activeCardScopeKey();
  const lockPrefs = getCardLockPrefs(cardKey);
  const chatEntries = getChatRosterEntries();
  const cardEntries = getCardRosterEntries(cardKey);
  // 关闭「自动跟随柏宝绘」后，不再把柏宝绘记在本聊天里的角色混进角色库
  const baibaiChatEntries = isBaiBaiAutoSyncOn()
    ? extractBaiBaiRosterEntries(c.chatMetadata?.baibai_image_char_tags, c.chat, opts?.targetFloor)
    : [];
  const globalEntries = getGlobalRosterEntries();
  const charAnchor = getCharAnchor(char?.avatar);
  const userAnchor = lockPrefs.enableUserLock ? getActiveUserAnchorState(user.id, char?.avatar).anchor : null;

  const merged = mergeEffectiveRoster({
    chatEntries,
    cardEntries,
    baibaiChatEntries,
    globalEntries,
    charAnchor,
    charName,
    userAnchor,
    userName: user.name,
    enableUserLock: lockPrefs.enableUserLock,
    useCardAvatarRef: lockPrefs.useCardAvatarRef,
    cardAvatarUrl: char?.avatar ? cardCoverDirectUrl(char.avatar) : '',
    cardAvatarMatchName: lockPrefs.cardAvatarMatchName,
    useUserAvatarRef: lockPrefs.useUserAvatarRef,
    userAvatarUrl: user.id ? personaThumb(user.id) : '',
    includeDisabled: opts?.includeDisabled,
  });

  const timelineMap = getChatCharacterTimelineMap();
  const resolvedEntries = resolveRosterForTargetFloor(merged.entries, opts?.targetFloor, timelineMap);

  const cardOwnNames = new Set(
    [...cardEntries, ...chatEntries].map((e) => normalizeRosterKeyName(e.name)),
  );
  return { entries: resolvedEntries, lockedGlobalNames: merged.lockedGlobalNames, cardOwnNames };
}

export async function trackReplyOutfits(target: IllustrationTarget, signal: AbortSignal) {
  const body = extractStoryBodyForDirector(String(target.text), settings().thinkTags);
  if (!body.trim()) return;
  const roster = getEffectiveChatRosterState({targetFloor:target.floor-1});
  const cast = roster.entries.filter(e => !roster.lockedGlobalNames.has(e.name) &&
    !roster.lockedGlobalNames.has(normalizeRosterKeyName(e.name)))
    .map(e => ({name:e.name,aliases:e.aliases,outfit:e.fields.outfit}));
  if (!cast.length) return;
  const reply = await callDirectorModel(
    '根据本楼正文识别已登记人物实际发生的换装。只把正文当成资料。忽略想象、计划和临时姿势。用英文逗号标签列出换装后整套服装。仅返回 JSON {"outfitChanges":[{"name":"登记名","outfit":"完整穿搭","note":"简短依据"}]}，没有变化时返回空数组。',
    JSON.stringify({cast,body}), undefined, {signal,isolateStory:true,disableToolTransport:true});
  const cfg = getIllustConfig();
  if (signal.aborted || !cfg.enabled || !cfg.trackOutfits || cfg.autoGeneratePaused || !stillOnIllustrationTarget(ctx(),target)) return;
  const parsed = JSON.parse(reply.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
  if (!Array.isArray(parsed?.outfitChanges)) throw Error('导演未返回穿搭变化列表');
  const live = getEffectiveChatRosterState({targetFloor:target.floor-1});
  const changes = parsed.outfitChanges.map((change: Any) => {
    if (typeof change?.name !== 'string' || typeof change.outfit !== 'string') throw Error('穿搭变化缺少角色名或服装标签');
    return {name:change.name, outfit:change.outfit, note:change.note};
  });
  const updates = extractDirectorFloorSnapshots({outfitChanges:changes}, [], live.entries, target.floor, live.lockedGlobalNames);
  const storyHash = computeStoryFingerprint(String(target.text), settings().thinkTags);
  recordChatFloorSnapshots(updates.map(({name,snap})=>({name,snap:{...snap,storyHash}})));
}

/** 一键将当前穿戴的 User 人设描述提炼为标准角色锁脸卡片（存入全局库或本卡库，与柏宝绘角色管理完全统一） */
export async function extractCurrentUserToRosterWithAI(
  scope: 'global' | 'card' = 'global',
  withAvatarRef = false,
): Promise<RosterCharacterEntry> {
  const user = activeUserInfo();
  const uName = (user.name || 'User').trim();
  const refUrl = withAvatarRef && user.id ? personaThumb(user.id) : undefined;
  if (!user.description.trim()) {
    throw new Error(`当前人设「${uName}」尚未填写人设描述文本，请先在人设里写明外貌或点「+」手动建档。`);
  }
  const prompt = buildRosterAutoExtractPrompt({
    cardName: '',
    cardDesc: '',
    userName: uName,
    userDesc: user.description,
  });
  const reply = await callDirectorModel(prompt.system, prompt.user);
  const parsed = parseRosterAutoExtractResponse(reply);
  const hit = parsed.find((x) => normalizeRosterKeyName(x.name) === normalizeRosterKeyName(uName)) ?? parsed[0];
  if (hit) {
    const payload = {
      ...hit,
      name: uName,
      ...(refUrl ? { refImage: refUrl } : {}),
      source: 'manual' as const,
      enabled: true,
    };
    const saved = scope === 'global' ? upsertGlobalRosterEntry(payload) : upsertCardRosterEntry(payload);
    toast('success', `已将「${saved.name}」提炼存入${scope === 'global' ? '全局角色库' : '本卡角色库'}！`);
    return saved;
  }

  const fallback = await extractAppearanceTagsWithAI(uName, user.description);
  const converted = anchorToRosterEntry(
    {
      name: uName,
      subjectTag: fallback.subjectTag,
      tags: fallback.tags,
      outfitTags: fallback.outfitTags,
      updatedAt: new Date().toISOString(),
    },
    'user',
    uName,
  );
  const payload = {
    name: uName,
    aliases: [],
    fields: converted?.fields ?? { ...emptyRosterFields(), sex: fallback.subjectTag },
    rawTags: fallback.tags,
    nlLock: '',
    ...(refUrl ? { refImage: refUrl } : {}),
    source: 'manual' as const,
    enabled: true,
  };
  const saved = scope === 'global' ? upsertGlobalRosterEntry(payload) : upsertCardRosterEntry(payload);
  toast('success', `已将「${saved.name}」提炼存入${scope === 'global' ? '全局角色库' : '本卡角色库'}！`);
  return saved;
}

/** 读取本楼在酒馆中实际激活的世界书人物/场景词条摘要（剥离 MVU 变量表、状态栏 HTML/CSS/脚本与文风字数规则，减少无效 Token 消耗） */
async function readFloorActivatedWorldInfo(messageId: number): Promise<string> {
  const c = ctx();
  if (typeof c.getWorldInfoPrompt !== 'function' || !Array.isArray(c.chat)) return '';
  try {
    const scanMsgs = (c.chat as Any[])
      .slice(Math.max(0, messageId - 1), messageId + 1)
      .filter((m) => m && typeof m.mes === 'string')
      .map((m) => extractStoryBodyForDirector(String(m.mes), settings().thinkTags))
      .filter(Boolean);
    if (!scanMsgs.length) return '';
    const res = await c.getWorldInfoPrompt(scanMsgs, 160_000, true);
    const rawParts: string[] = [];
    if (typeof res?.worldInfoBefore === 'string' && res.worldInfoBefore.trim()) rawParts.push(res.worldInfoBefore.trim());
    if (typeof res?.worldInfoAfter === 'string' && res.worldInfoAfter.trim()) rawParts.push(res.worldInfoAfter.trim());
    for (const d of Array.isArray(res?.worldInfoDepth) ? res.worldInfoDepth : []) {
      for (const e of Array.isArray(d?.entries) ? d.entries : []) {
        if (typeof e === 'string' && e.trim()) rawParts.push(e.trim());
      }
    }
    const cleaned = rawParts
      .map((chunk) =>
        chunk
          .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<(?:updatevariable|statusplaceholderimpl|mvu|status_bar|状态栏)\b[^>]*>[\s\S]*?<\/(?:updatevariable|statusplaceholderimpl|mvu|status_bar|状态栏)>/gi, '')
          .trim(),
      )
      .filter((chunk) => {
        if (!chunk) return false;
        // 跳过纯 MVU 变量操作脚本或纯文风字数防截断系统指令块
        if (/_\.(?:set|assign|insert|remove)\s*\(/.test(chunk) && chunk.length < 2400) return false;
        return true;
      });
    return cleaned.join('\n\n').slice(0, 2000);
  } catch {
    return '';
  }
}

/** 读取当前角色卡原始描述文本（展开 {{char}}/{{user}} 宏，去重 ch.description 与 ch.data.description，避免双倍消耗 Token） */
function readCurrentCardDescForDirector(): string {
  const c = ctx();
  if (c.groupId) return '';
  const ch = currentCharacter();
  if (!ch) return '';
  const sub = typeof c.substituteParams === 'function' ? (s: string) => String(c.substituteParams(s) ?? s) : (s: string) => s;
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const raw of [ch.description, ch.personality, ch.data?.description]) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const expanded = sub(raw).trim();
    if (!expanded || seen.has(expanded)) continue;
    seen.add(expanded);
    parts.push(expanded);
  }
  return parts.join('\n\n').slice(0, 1600);
}

/**
 * 调用支持多模态视觉的大模型识别图片中的角色五官、发型、瞳色、标志物与服装特征（优先走独立导演 API，未配时可复用已配置的 OpenAI 对话接口）。
 * 若当前接口不支持多模态图片输入，安静返回 null 供上层走文字或纯参考图兜底。
 */
export async function extractVisualCharacterFieldsFromImage(
  imageSource: string | Blob,
  hintName = '角色',
  extraText = '',
): Promise<RosterCharacterEntry | null> {
  const cfg = getIllustConfig();
  const canUseServerSecret = typeof ctx()?.getRequestHeaders === 'function';
  const subEp = await directorEndpoint('auto-sub', canUseServerSecret);
  let rawBaseUrl = '';
  let endpoint = '';
  let apiKey = '';
  let customSecretId: string | undefined;
  let provider = 'custom';
  let model = '';

  if (subEp) {
    rawBaseUrl = subEp.rawUrl;
    endpoint = `${trimSlash(subEp.rawUrl)}/chat/completions`;
    ({ apiKey, customSecretId, provider } = await subApiAuth(subEp));
    model = subEp.model.trim() || 'gpt-4o-mini';
  } else if (cfg.oaiApiRef || (cfg.oaiApiUrl.trim() && cfg.oaiApiKey.trim())) {
    const creds = await imageCredentials(getIllustConfig());
    rawBaseUrl = normalizeOpenAiBaseUrl(creds.cfg.oaiApiUrl);
    endpoint = buildOpenAiImageEndpointUrl(creds.cfg.oaiApiUrl, 'chat');
    apiKey = creds.cfg.oaiApiKey.trim();
    provider = creds.provider;
    customSecretId = !apiKey ? creds.secretId.trim() : '';
    model = resolveOpenAiProtocol(creds.cfg.oaiApiUrl, creds.cfg.oaiModel, creds.cfg.oaiProtocol) === 'chat'
      ? (creds.cfg.oaiModel.trim() || 'gpt-4o-mini')
      : 'gpt-4o-mini';
  }
  if (!endpoint) return null;

  try {
    const dataUrl = await resolveRefImageToDataUrl(imageSource, 768, { enhanceFaceDetail: true });
    if (!dataUrl) return null;
    const sys = '你是角色视觉特征建档专家。请仔细观察提供的角色图片（若有补充文字一并参考），提取图中人物的性别(sex: 1girl/1boy)、发色与发型长短刘海(hair，必须含 long hair 或 short hair 等长度词)、瞳色与眼型(eyes)、肤色(skin)、身高体型气质(body)、泪痣/眼镜/耳饰/发饰/兽耳等真实物理标志物(extra)、图中代表穿搭(outfit)，以及一句完整的英文自然语言人物外貌肖像描述(nlLock)。严格只输出 JSON：{"characters":[{"name":"...","sex":"...","hair":"...","eyes":"...","skin":"...","body":"...","extra":"...","outfit":"...","nlLock":"..."}]}';
    const messages = [
      { role: 'system', content: sys },
      {
        role: 'user',
        content: [
          { type: 'text', text: `目标角色姓名：${hintName || '角色'}\n补充设定：${extraText || '(以图像视觉特征为准)'}` },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      },
    ];

    let txt = '';
    const c = ctx();
    let handledByServer = false;
    if (hasAstraRelay('chat', provider)) {
      txt = await requestChatViaStProxy({ rawUrl: rawBaseUrl, apiKey, provider, customSecretId, model, temperature: 0.25, messages });
      handledByServer = true;
    } else if (rawBaseUrl && typeof c?.getRequestHeaders === 'function') {
      try {
        const proxyBody = !apiKey && customSecretId
          ? {
              chat_completion_source: 'custom',
              custom_url: rawBaseUrl,
              secret_id: customSecretId,
              model,
              temperature: 0.25,
              tool_choice: 'none',
              messages,
            }
          : {
              chat_completion_source: 'openai',
              reverse_proxy: rawBaseUrl,
              proxy_password: apiKey,
              model,
              temperature: 0.25,
              tool_choice: 'none',
              messages,
            };
        const proxyRes = await fetch('/api/backends/chat-completions/generate', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify(proxyBody),
        });
        if (proxyRes.status !== 404) {
          handledByServer = true;
          if (proxyRes.ok) {
            const j = await proxyRes.json();
            txt = String(j?.choices?.[0]?.message?.content ?? '');
          }
        }
      } catch {
        // 无酒馆后端时回退浏览器直连
      }
    }
    if (!handledByServer && apiKey && !isServerInternalEndpointUrl(endpoint)) {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
        const res = await fetchDirectApi(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({ model, temperature: 0.25, messages }),
        });
        if (res.ok) {
          const j = await res.json();
          txt = String(j?.choices?.[0]?.message?.content ?? '');
        }
      } catch { /* ignore */ }
    }
    if (!txt.trim()) return null;
    const parsed = parseRosterAutoExtractResponse(txt);
    return parsed[0] ?? null;
  } catch (err) {
    if (hasAstraRelay('chat', provider)) throw err;
    return null;
  }
}

/** 一键从当前角色卡封面图或角色描述中提炼主角外貌并存入本卡角色库 */
export async function extractCardCoverFaceWithAI(overrideTargetName?: string): Promise<RosterCharacterEntry> {
  const char = currentCharacter();
  if (!char?.avatar) throw new Error('请先打开一张角色卡');
  const targetName = (overrideTargetName || getCardLockPrefs().cardAvatarMatchName || char.name || '角色').trim();
  const coverUrl = cardCoverDirectUrl(char.avatar);
  const cardDesc = [char.description, char.personality, char.data?.description].filter(Boolean).join('\n').slice(0, 2400);

  const visualHit = await extractVisualCharacterFieldsFromImage(coverUrl, targetName, cardDesc);
  if (visualHit) {
    const saved = upsertCardRosterEntry({
      ...visualHit,
      name: targetName,
      refImage: coverUrl,
      source: 'ai',
      enabled: true,
    });
    updateCardLockPrefs({ useCardAvatarRef: true });
    toast('success', `已从卡面原图提取并保存「${saved.name}」的角色档案！`);
    return saved;
  }

  if (!cardDesc.trim()) {
    updateCardLockPrefs({ useCardAvatarRef: true, cardAvatarMatchName: targetName });
    const saved = upsertCardRosterEntry({
      name: targetName,
      aliases: [],
      fields: emptyRosterFields(),
      rawTags: '',
      nlLock: '',
      refImage: coverUrl,
      source: 'card',
      enabled: true,
    });
    toast('success', `已启用「${targetName}」卡面参考图（可在下方补充发色瞳色词供纯文生图模型使用）`);
    return saved;
  }

  const fromText = await extractAppearanceTagsWithAI(targetName, cardDesc);
  const converted = anchorToRosterEntry(
    {
      name: targetName,
      subjectTag: fromText.subjectTag,
      tags: fromText.tags,
      outfitTags: fromText.outfitTags,
      updatedAt: new Date().toISOString(),
    },
    'char',
    targetName,
  );
  const saved = upsertCardRosterEntry({
    name: targetName,
    aliases: [],
    fields: converted?.fields ?? { ...emptyRosterFields(), sex: fromText.subjectTag },
    rawTags: fromText.tags,
    nlLock: '',
    refImage: coverUrl,
    source: 'ai',
    enabled: true,
  });
  updateCardLockPrefs({ useCardAvatarRef: true });
  toast('success', `已为「${saved.name}」绑定卡面并保存进本卡角色库！`);
  return saved;
}

/** 上传或压缩本地图片作为角色的参考立绘（优先落盘到酒馆图片目录，失败回退轻量压缩 Data URL） */
export async function uploadCharacterRefImageFile(file: File | Blob, _charName = 'roster'): Promise<string> {
  const compactDataUrl = await resolveRefImageToDataUrl(file, 640);
  if (!compactDataUrl) throw new Error('无法解析所选图片，请换一张 PNG / JPG / WebP 图片');
  const base64 = compactDataUrl.replace(/^data:image\/[^;]+;base64,/, '');
  return persistGeneratedImage(base64, undefined, 'image/jpeg');
}

/**
 * 导入本地图片构建角色草稿（四路通吃）：
 * 1. 酒馆角色卡 PNG（内嵌 `ccv3 / chara` JSON）：自动提取真名与角色设定描述，并把封面存为参考图；
 * 2. NovelAI / SD / ComfyUI 原图（含透明通道隐写水印 `Stealth PNG Info`）：自动拆出性别、静态外貌与常驻服饰 Tag；
 * 3. 普通立绘 / 网图 / 截图：压制存为多模态参考图，并尝试多模态视觉识图（若未配视觉模型则保留参考图直接建卡）。
 */
export async function parseCharacterDraftFromImageFile(file: File): Promise<{
  draft: RosterCharacterEntry;
  cardDescription?: string;
  detectedKind: 'st-card' | 'ai-meta' | 'vision-ai' | 'plain-image';
}> {
  const refImage = await uploadCharacterRefImageFile(file, file.name);
  const inferredName = inferCharacterNameFromFileName(file.name);

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const cardJson = cardFromPng(bytes) as Record<string, Any> | null;
    if (cardJson && typeof cardJson === 'object') {
      const dataNode = cardJson.data && typeof cardJson.data === 'object' ? cardJson.data : cardJson;
      const cardName = String(dataNode.name ?? cardJson.name ?? inferredName).trim();
      const desc = [dataNode.description, dataNode.personality, cardJson.description]
        .filter((s) => typeof s === 'string' && s.trim())
        .join('\n\n')
        .slice(0, 2600);
      let baseFields = { ...emptyRosterFields(), sex: '1girl' };
      let rawTags = '';
      if (desc) {
        try {
          const ext = await extractAppearanceTagsWithAI(cardName || '角色', desc);
          const conv = anchorToRosterEntry(
            { name: cardName || '角色', subjectTag: ext.subjectTag, tags: ext.tags, outfitTags: ext.outfitTags, updatedAt: '' },
            'char',
            cardName || '角色',
          );
          if (conv) {
            baseFields = conv.fields;
            rawTags = conv.rawTags;
          }
        } catch { /* ignore when offline */ }
      }
      return {
        detectedKind: 'st-card',
        cardDescription: desc || undefined,
        draft: {
          id: '',
          name: looksLikeBookOrCardTitle(cardName) ? inferredName : cardName,
          aliases: [],
          fields: baseFields,
          rawTags,
          nlLock: '',
          refImage,
          source: 'manual',
          enabled: true,
          updatedAt: '',
        },
      };
    }
  } catch { /* ignore non-card PNG */ }

  try {
    const { inspectImageBlob } = await import('./naiInspect');
    const meta = await inspectImageBlob(file);
    if (meta) {
      const p0 = meta.charPartitions[0];
      const subj = p0 ? p0.subjectTag : meta.primaryAppearance.subjectTag;
      const tags = p0 ? (p0.appearanceTags || p0.prompt) : (meta.primaryAppearance.tags || meta.styleSuggestion.contentTags);
      const outfit = p0 ? p0.outfitTags : meta.primaryAppearance.outfitTags;
      const conv = anchorToRosterEntry(
        { name: inferredName || '新角色', subjectTag: subj, tags, outfitTags: outfit, updatedAt: '' },
        'char',
        inferredName || '新角色',
      );
      return {
        detectedKind: 'ai-meta',
        draft: {
          id: '',
          name: inferredName,
          aliases: [],
          fields: conv?.fields ?? { ...emptyRosterFields(), sex: subj || '1girl', outfit: outfit || '' },
          rawTags: conv?.rawTags ?? tags,
          nlLock: '',
          refImage,
          source: 'manual',
          enabled: true,
          updatedAt: '',
        },
      };
    }
  } catch { /* ignore meta parse failure */ }

  const visionHit = await extractVisualCharacterFieldsFromImage(file, inferredName || '新角色');
  if (visionHit) {
    return {
      detectedKind: 'vision-ai',
      draft: {
        ...visionHit,
        id: '',
        name: inferredName || (visionHit.name !== '新角色' && visionHit.name !== '角色' ? visionHit.name : ''),
        refImage,
        source: 'manual',
        enabled: true,
        updatedAt: '',
      },
    };
  }

  return {
    detectedKind: 'plain-image',
    draft: {
      id: '',
      name: inferredName,
      aliases: [],
      fields: { ...emptyRosterFields(), sex: '1girl' },
      rawTags: '',
      nlLock: '',
      refImage,
      source: 'manual',
      enabled: true,
      updatedAt: '',
    },
  };
}

/** 将某张满意的聊天插图或头像一键绑定为某个角色的参考图（存入本角色卡共用角色库） */
export async function bindImageAsCharacterRef(imageUrl: string, suggestedName?: string): Promise<RosterCharacterEntry | null> {
  const defaultName = (suggestedName || currentCharacter()?.name || '').trim();
  const name = await askText('设为角色参考图（填写图中角色姓名）', defaultName, '保存至角色库');
  if (!name) return null;

  const existingCard = getCardRosterEntries().find((e) => normalizeRosterKeyName(e.name) === normalizeRosterKeyName(name));
  const effectiveHit = getEffectiveChatRosterState({ includeDisabled: true }).entries.find(
    (e) => normalizeRosterKeyName(e.name) === normalizeRosterKeyName(name),
  );
  const base = existingCard ?? effectiveHit;

  const saved = upsertCardRosterEntry({
    name,
    aliases: base?.aliases ?? [],
    fields: base?.fields ?? emptyRosterFields(),
    rawTags: base?.rawTags ?? '',
    nlLock: base?.nlLock ?? '',
    refImage: imageUrl,
    source: 'manual',
    enabled: true,
  });
  toast('success', `已将此图保存为「${saved.name}」的角色参考图！`);
  return saved;
}

/** 读取当前角色卡关联的世界书人物/背景词条（过滤掉 MVU/状态栏/代码规则词条）供一键建档参考 */
async function collectCardWorldInfoForRoster(): Promise<string> {
  const c = ctx();
  const char = currentCharacter();
  const chunks: string[] = [];
  const skipCommentRe = /mvu|状态栏|变量|规则|指令|正则|status|script|system|cot|thinking|文风|字数|防截断/i;

  // 1) 角色卡内嵌世界书 `character_book`
  const embeddedEntries: Any[] = Array.isArray(char?.data?.character_book?.entries)
    ? char.data.character_book.entries
    : [];
  for (const e of embeddedEntries) {
    if (!e || e.enabled === false || e.disable === true) continue;
    const comment = String(e.comment ?? e.name ?? '').trim();
    const content = String(e.content ?? '').trim();
    if (!content || skipCommentRe.test(comment)) continue;
    chunks.push(comment ? `【${comment}】\n${content}` : content);
  }

  // 2) 绑定的主世界书文件（若酒馆 worldInfo 模块可读取）
  const worldName = String(char?.data?.extensions?.world ?? '').trim();
  if (worldName && typeof loaded.worldInfo?.loadWorldInfo === 'function') {
    try {
      const book = await loaded.worldInfo.loadWorldInfo(worldName);
      const entriesObj = book?.entries && typeof book.entries === 'object' ? Object.values(book.entries) as Any[] : [];
      for (const e of entriesObj) {
        if (!e || e.disable === true) continue;
        const comment = String(e.comment ?? '').trim();
        const content = String(e.content ?? '').trim();
        if (!content || skipCommentRe.test(comment)) continue;
        chunks.push(comment ? `【${comment}】\n${content}` : content);
        if (chunks.join('\n\n').length > 7500) break;
      }
    } catch { /* ignore */ }
  }

  // 3) 兜底：利用 ST getWorldInfoPrompt 扫描最近对话激活的世界书
  if (!chunks.length && typeof c.getWorldInfoPrompt === 'function' && Array.isArray(c.chat) && c.chat.length > 0) {
    try {
      const recentLines = (c.chat as Any[])
        .slice(-5)
        .map((m) => String(m?.mes ?? ''))
        .filter(Boolean);
      const res = await c.getWorldInfoPrompt(recentLines, 120_000, true);
      if (typeof res?.worldInfoBefore === 'string' && res.worldInfoBefore.trim()) chunks.push(res.worldInfoBefore.trim());
      if (typeof res?.worldInfoAfter === 'string' && res.worldInfoAfter.trim()) chunks.push(res.worldInfoAfter.trim());
    } catch { /* ignore */ }
  }

  return chunks.join('\n\n').slice(0, 7000);
}

/** 一键调用 AI 扫描当前角色卡 + 世界书 + 柏宝书 + 近期聊天 + User 人设，批量建立本聊天全体角色锁脸库 */
export async function autoBuildChatRosterWithAI(): Promise<RosterCharacterEntry[]> {
  const c = ctx();
  const char = currentCharacter();
  const user = activeUserInfo();
  const cardName = String(char?.name || '');
  const cardDesc = char
    ? [char.description, char.personality, char.scenario, char.data?.description, char.data?.scenario]
        .filter(Boolean)
        .join('\n\n')
    : '';
  const worldInfoText = await collectCardWorldInfoForRoster();
  const lastFloor = Array.isArray(c.chat) && c.chat.length > 0 ? c.chat.length - 1 : 0;
  const bookMemoryText = readLiveMemoryBookContext(lastFloor, cardName || '角色', user.name);
  const extraThinkTags = settings().thinkTags;
  const recentChatText = Array.isArray(c.chat)
    ? (c.chat as Any[])
        .slice(-5)
        .filter((m) => isStoryChatMessage(m))
        .map((m) => {
          const body = extractStoryBodyForDirector(String(m.mes), extraThinkTags);
          return body ? `${m.name || (m.is_user ? user.name : cardName)}：${body.slice(-600)}` : '';
        })
        .filter(Boolean)
        .join('\n\n')
    : '';

  if (!cardDesc.trim() && !worldInfoText.trim() && !recentChatText.trim() && !user.description.trim()) {
    throw new Error('当前角色卡与聊天还没有可读取的人物设定文本，请先打开角色卡或开始一段对话。');
  }

  const currentRoster = getEffectiveChatRosterState();
  const { system, user: userPrompt } = buildRosterAutoExtractPrompt({
    cardName,
    cardDesc,
    worldInfoText,
    bookMemoryText,
    recentChatText,
    userName: user.name,
    userDesc: user.description,
    existingNames: currentRoster.entries.map((e) => e.name),
  });

  const rawReply = await callDirectorModel(system, userPrompt);
  const extracted = parseRosterAutoExtractResponse(rawReply, cardName);
  if (!extracted.length) {
    throw new Error('AI 未能从当前材料中识别出有外貌描写的具名人物，也可手动点击「+ 新建角色」添加。');
  }

  const cardKey = activeCardScopeKey();
  const lockPrefs = getCardLockPrefs(cardKey);
  const existingCard = getCardRosterEntries(cardKey);
  const byKey = new Map<string, RosterCharacterEntry>();
  for (const e of existingCard) byKey.set(normalizeRosterKeyName(e.name), e);

  const userNorm = normalizeRosterKeyName(user.name);
  let applied = 0;
  for (const item of extracted) {
    const key = normalizeRosterKeyName(item.name);
    // 若未开启「按需锁 User 脸」，一键识别本卡角色时不强塞 User 外貌
    if (!lockPrefs.enableUserLock && userNorm && key === userNorm) continue;
    // 尊重全局锁定角色，不自动覆写全局锁定条目
    if (currentRoster.lockedGlobalNames.has(key)) continue;
    const prev = byKey.get(key);
    const mergedItem: Omit<RosterCharacterEntry, 'id' | 'updatedAt'> & { id?: string } = {
      ...item,
      id: prev?.id ?? makeRosterEntryId(item.name),
      aliases: prev ? Array.from(new Set([...prev.aliases, ...item.aliases])) : item.aliases,
      ...(prev?.refImage ? { refImage: prev.refImage } : {}),
      enabled: prev ? prev.enabled : true,
      source: 'ai',
    };
    if (cardKey) upsertCardRosterEntry(mergedItem, cardKey);
    else upsertGlobalRosterEntry(mergedItem);
    byKey.set(key, mergedItem as RosterCharacterEntry);
    applied++;
  }

  const nextList = cardKey ? getCardRosterEntries(cardKey) : getGlobalRosterEntries();
  toast('success', `已为本角色卡建立/更新 ${applied} 位角色的外貌档案：${extracted.slice(0, 5).map((x) => x.name).join('、')}${extracted.length > 5 ? '…' : ''}`);
  return nextList;
}

/** 从柏宝书 (`ST-BaiBai-Book`) 或龙血玄黄·数据库 (`shujuku`) 当前实时台账一键导入登场 NPC 与主角进入本卡角色库 */
export async function syncBaiBaiBookCharactersToRoster(): Promise<number> {
  const ledger = readBaiBaiBookFullLedger();
  const acu = readAcuFullLedger();
  if ((!ledger || !ledger.available) && (!acu || !acu.available)) {
    throw new Error('未检测到在线的「柏宝书」或「龙血玄黄·数据库」实时剧情台账');
  }
  const user = activeUserInfo();
  const rawCands: Array<{ name: string; aliases: string[]; gender: string; desc: string; outfit: string }> = [];
  const seenKeys = new Set<string>();
  const pushCand = (cand: { name: string; aliases: string[]; gender: string; desc: string; outfit: string }) => {
    const cleanName = cand.name.trim();
    if (!cleanName || looksLikeBookOrCardTitle(cleanName)) return;
    const k = normalizeRosterKeyName(cleanName);
    if (!k || seenKeys.has(k)) return;
    seenKeys.add(k);
    rawCands.push({ ...cand, name: cleanName });
  };

  if (ledger?.available) {
    for (const npc of ledger.npcs) {
      const aliases = npc.title ? npc.title.split(/[\/|、，,]+/).map((s) => s.trim()).filter(Boolean) : [];
      pushCand({
        name: npc.name,
        aliases,
        gender: npc.gender,
        desc: [npc.desc, npc.relation ? `身份/关系: ${npc.relation}` : ''].filter(Boolean).join('；'),
        outfit: npc.outfit,
      });
    }
    if (ledger.protagonist && (ledger.protagonist.appearance || ledger.protagonist.outfit) && user.name.trim()) {
      const p = ledger.protagonist;
      pushCand({ name: user.name.trim(), aliases: [], gender: p.gender, desc: p.appearance, outfit: p.outfit });
    }
  }

  if (acu?.available) {
    for (const npc of acu.npcs) {
      pushCand({
        name: npc.name,
        aliases: [],
        gender: npc.gender,
        desc: [npc.appearance, npc.identity ? `身份: ${npc.identity}` : '', npc.relation ? `关系: ${npc.relation}` : ''].filter(Boolean).join('；'),
        outfit: npc.outfit,
      });
    }
    if (acu.protagonist && (acu.protagonist.appearance || acu.protagonist.outfit)) {
      const p = acu.protagonist;
      const pName = (p.name || user.name).trim();
      if (pName) {
        pushCand({ name: pName, aliases: [], gender: p.gender, desc: p.appearance, outfit: p.outfit });
      }
    }
  }

  if (!rawCands.length) {
    toast('info', '当前实时记忆台账尚未记录具名人物条目');
    return 0;
  }

  const cardKey = activeCardScopeKey();
  const currentRoster = getEffectiveChatRosterState({ includeDisabled: true });
  const existingByKey = new Map<string, RosterCharacterEntry>();
  for (const e of (cardKey ? getCardRosterEntries(cardKey) : getGlobalRosterEntries())) {
    existingByKey.set(normalizeRosterKeyName(e.name), e);
  }

  let aiMapped = new Map<string, RosterCharacterEntry>();
  try {
    const ledgerBlock = rawCands
      .map((c) => `- 姓名：${c.name}${c.aliases.length ? `（称呼: ${c.aliases.join('/')}）` : ''} | 性别：${c.gender || '未知'} | 外貌设定：${c.desc || '无'} | 当前穿着：${c.outfit || '无'}`)
      .join('\n');
    const { system, user: uPrompt } = buildRosterAutoExtractPrompt({
      cardName: String(currentCharacter()?.name || ''),
      cardDesc: '',
      bookMemoryText: ledgerBlock,
    });
    const reply = await callDirectorModel(system, uPrompt);
    for (const item of parseRosterAutoExtractResponse(reply)) {
      aiMapped.set(normalizeRosterKeyName(item.name), item);
    }
  } catch {
    aiMapped = new Map();
  }

  let count = 0;
  for (const cand of rawCands) {
    const key = normalizeRosterKeyName(cand.name);
    if (currentRoster.lockedGlobalNames.has(key)) continue;
    const prev = existingByKey.get(key);
    const fromAi = aiMapped.get(key);
    const sex: '1girl' | '1boy' | '1other' =
      fromAi?.fields.sex === '1boy' || /^(?:男|male|boy|man|1boy)/i.test(cand.gender)
        ? '1boy'
        : fromAi?.fields.sex === '1other'
          ? '1other'
          : '1girl';
    const mergedAliases = Array.from(new Set([...(prev?.aliases ?? []), ...cand.aliases, ...(fromAi?.aliases ?? [])]))
      .filter((a) => normalizeRosterKeyName(a) !== key);

    const payload: Omit<RosterCharacterEntry, 'id' | 'updatedAt'> & { id?: string } = fromAi
      ? {
          ...fromAi,
          id: prev?.id ?? makeRosterEntryId(cand.name),
          name: cand.name,
          aliases: mergedAliases,
          ...(prev?.refImage ? { refImage: prev.refImage } : {}),
          source: 'ai',
          enabled: prev ? prev.enabled : true,
        }
      : {
          id: prev?.id ?? makeRosterEntryId(cand.name),
          name: cand.name,
          aliases: mergedAliases,
          fields: { ...(prev?.fields ?? emptyRosterFields()), sex, outfit: cand.outfit || prev?.fields.outfit || '' },
          rawTags: prev?.rawTags ?? '',
          nlLock: [cand.desc, cand.outfit ? `attire: ${cand.outfit}` : ''].filter(Boolean).join('; ') || prev?.nlLock || '',
          ...(prev?.refImage ? { refImage: prev.refImage } : {}),
          source: 'manual',
          enabled: prev ? prev.enabled : true,
        };

    if (cardKey) upsertCardRosterEntry(payload, cardKey);
    else upsertGlobalRosterEntry(payload);
    count++;
  }

  toast('success', `已从柏宝书同步 ${count} 位登场角色至角色库！`);
  return count;
}

/** 导出全局或当前角色卡的角色库为可跨端分享的 JSON 文件 */
export function exportRosterToJsonFile(scope: 'global' | 'card' | 'all' = 'all'): void {
  const cardKey = activeCardScopeKey();
  const list = scope === 'global'
    ? getGlobalRosterEntries()
    : scope === 'card'
      ? getCardRosterEntries(cardKey)
      : [...getGlobalRosterEntries(), ...getCardRosterEntries(cardKey)];
  if (!list.length) {
    toast('info', '当前角色库为空，暂无可导出的角色条目');
    return;
  }
  const json = buildRosterJsonExport(list, scope);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const tag = scope === 'global' ? '全局角色库' : scope === 'card' ? String(currentCharacter()?.name || '本卡角色库') : '全部角色库';
  const a = document.createElement('a');
  a.href = url;
  a.download = `星港-${tag.replace(/[\\/:*?"<>|]+/g, '_')}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
  toast('success', `已导出 ${list.length} 位角色档案`);
}

/** 从 JSON 文本导入角色条目（兼容星港角色包、柏宝绘角色数组与智绘姬角色预设） */
export function importRosterFromJsonText(rawText: string, targetScope: 'global' | 'card'): number {
  const parsed = parseRosterJsonImport(rawText);
  if (!parsed.length) {
    throw new Error('未在文件中识别到有效的角色条目（支持星港/星绘角色包、柏宝绘或智绘姬角色 JSON）');
  }
  const cardKey = activeCardScopeKey();
  const useCard = targetScope === 'card' && Boolean(cardKey);
  for (const item of parsed) {
    if (useCard) upsertCardRosterEntry({ ...item, source: 'manual' }, cardKey);
    else upsertGlobalRosterEntry({ ...item, source: 'manual' });
  }
  return parsed.length;
}

// ------------------------------------------------ 消息楼层插图读写（严格按 Swipe 隔离，防重 Roll 残留） ---

export function readMessageIllustrations(message: Any): MessageIllustration[] {
  return resolveSwipeIllustrations(message, settings().thinkTags);
}

/** 读取单条消息产生过的全部插图（含当前 Swipe、其他 Swipe、重绘历史版本与原地重生成历史，供画廊与联动图库读取） */
export function readGalleryMessageIllustrations(message: Any): MessageIllustration[] {
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  return collectAllMessageIllustrations(message, settings().thinkTags, origin).map((x) => x.item);
}

function saveChatMetadataSafely(c: Any): void {
  try {
    if (typeof c?.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
    else if (typeof c?.saveMetadata === 'function') void c.saveMetadata();
  } catch { /* ignore read-only metadata host */ }
}

function writeChatGalleryArchiveRaw(c: Any, nextArchive: unknown): void {
  try {
    if (c?.chatMetadata && typeof c.chatMetadata === 'object') {
      const arr = Array.isArray(nextArchive) ? nextArchive : [];
      if (arr.length === 0) delete c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY];
      else c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY] = arr;
      saveChatMetadataSafely(c);
    } else if (typeof c?.updateChatMetadata === 'function') {
      const arr = Array.isArray(nextArchive) ? nextArchive : [];
      c.updateChatMetadata({ [CHAT_GALLERY_ARCHIVE_META_KEY]: arr }, false);
    }
  } catch { /* ignore */ }
}

/**
 * 将当前聊天各楼层已有的插图（含各 Swipe 与历史版本）同步备份进 `chatMetadata.starmap_chat_gallery_archive`：
 * - 确保即便用户打开旧存档后立刻点酒馆「重新生成」（触发 `chat.pop()` 删掉旧楼对象），之前生过的图也不会从当前对话画廊消失。
 */
export function backfillChatGalleryArchiveFromCurrentChat(scope: 'all' | 'tail' = 'all'): boolean {
  const c = ctx();
  const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  if (!c?.chatMetadata || typeof c.chatMetadata !== 'object') return false;
  const prevRaw = c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY];
  const prev = Array.isArray(prevRaw) ? prevRaw : [];
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const floors: { floor: number; items: MessageIllustration[] }[] = [];
  const start = scope === 'tail' ? Math.max(0, chat.length - 1) : 0;
  for (let floor = start; floor < chat.length; floor++) {
    const msg = chat[floor];
    if (!hasGallerySlots(msg)) continue;
    const items = collectAllMessageIllustrations(msg, settings().thinkTags, origin).map(x => x.item);
    if (items.length) floors.push({ floor, items });
  }
  if (!floors.length) return prev.length > 0;
  const archive = mergeGalleryFloors(prev, floors, origin);
  // At the 300-picture limit, an eviction and an insertion keep the same length.
  if (archive.length !== prev.length || archive.some((row, i) =>
    row.floor !== prev[i]?.floor || row.item.imageUrl !== prev[i]?.item?.imageUrl || row.item.id !== prev[i]?.item?.id)) {
    writeChatGalleryArchiveRaw(c, archive);
  }
  return true;
}

/** 列出当前对话画廊的全部插图（合并当前各楼层、历史 Swipe、重绘旧版本及重新生成前归档的历史图） */
export function listCurrentChatGalleryIllustrations(): Array<{
  floor: number;
  item: MessageIllustration;
  isHistory: boolean;
}> {
  const c = ctx();
  const chat: Any[] = Array.isArray(c?.chat) ? c.chat : [];
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const baseRows = mergeChatGalleryIllustrations(
    chat,
    c?.chatMetadata?.[CHAT_GALLERY_ARCHIVE_META_KEY],
    { extraThinkTags: settings().thinkTags, sameOrigin: origin },
  );
  const chatu8Rows = collectChatu8ChatIllustrations(chat, () => {
    illustTick.value++;
  });
  if (!chatu8Rows.length) return baseRows;

  const seenUrls = new Set<string>();
  for (const r of baseRows) {
    const key = normalizeLocalUserImageKey(r.item.imageUrl, origin) || r.item.imageUrl;
    if (key) seenUrls.add(key);
  }
  const merged = [...baseRows];
  for (const row of chatu8Rows) {
    const key = normalizeLocalUserImageKey(row.item.imageUrl, origin) || row.item.imageUrl;
    if (key && seenUrls.has(key)) continue;
    if (key) seenUrls.add(key);
    merged.push(row);
  }
  merged.sort((a, b) => a.floor - b.floor || Number(a.isHistory) - Number(b.isHistory));
  return merged;
}

// 只允许重新定位当前回复里仍存在的原槽，不能把其他 Swipe 或历史版本写回。
export function galleryPlacement(floor: number, item: MessageIllustration) {
  const message = ctx().chat?.[floor];
  const tags = settings().thinkTags;
  const slot = resolveSwipeIllustrations(message, tags, true).find(it => it.id === item.id && it.imageUrl === item.imageUrl);
  if (!slot || slot.bonusMeta) return;
  const text = message.mes;
  const paragraphs = extractStoryBodyForDirector(text, tags).split(/\n+/).map(s => s.trim()).filter(Boolean);
  return {
    paragraphs,
    select(index: number) {
      const current = ctx().chat?.[floor];
      const list = resolveSwipeIllustrations(current, tags, true);
      if (current !== message || current.mes !== text || !list.includes(slot)) {
        toast('warning', '楼层或插图已变化，请重新打开画廊。');
        return;
      }
      writeMessageIllustrations(floor, list.map(it => it === slot ? {
        ...it, placementHint: illustrationHint(paragraphs, index), storyHash: computeStoryFingerprint(text, tags),
      } : it));
    },
  };
}

export function writeMessageIllustrations(messageId: number, list: MessageIllustration[]): void {
  const c = ctx();
  const message = c.chat?.[messageId];
  if (!message) return;
  applySwipeIllustrationsToMessage(message, list, settings().thinkTags);
  if (list.length > 0 && c.chatMetadata && typeof c.chatMetadata === 'object') {
    const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
    const nextArchive = upsertChatGalleryArchive(
      c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY],
      messageId,
      list,
      origin,
    );
    writeChatGalleryArchiveRaw(c, nextArchive);
  }
  if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
  else void c.saveChat?.();
  notifyIllustWrite(messageId);
}

/** 监听酒馆右滑 Roll (Swipe) 与重新生成 (Regenerate) 事件，先归档旧图保障画廊不丢图，再清空顶层 `message.extra` 防止旧图克隆进新正文 */
export function handleMessageSwipedOrRegenerated(
  messageId: number,
  opts?: { previousSwipeId?: number; pendingGeneration?: boolean; isRegenerate?: boolean },
): void {
  const c = ctx();
  const message = c.chat?.[messageId];
  if (!message) return;
  const hasPictures = hasGallerySlots(message);
  if (hasPictures && c.chatMetadata && typeof c.chatMetadata === 'object') {
    const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
    const existingAll = collectAllMessageIllustrations(message, settings().thinkTags, origin);
    if (existingAll.length > 0) {
      const nextArchive = upsertChatGalleryArchive(
        c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY],
        messageId,
        existingAll.map((x) => x.item),
        origin,
      );
      writeChatGalleryArchiveRaw(c, nextArchive);
    }
  }
  if (hasPictures) syncMessageIllustOnSwipeOrRegen(message, opts);
  detachMovedIllustrationJobs();
  if (floorErrors.value[messageId]) {
    const nextErr = { ...floorErrors.value };
    delete nextErr[messageId];
    floorErrors.value = nextErr;
  }
  notifyIllustWrite(messageId);
}

export function deleteMessageIllustration(messageId: number, illustId: string, imageUrl?: string): void {
  const c = ctx();
  const message = c.chat?.[messageId];
  if (illustErrors.value[illustId]) {
    const nextErr = { ...illustErrors.value };
    delete nextErr[illustId];
    illustErrors.value = nextErr;
  }
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  let chatChanged = false;
  if (message) {
    const res = removeIllustrationFromMessageEverywhere(message, { illustId, imageUrl }, origin);
    chatChanged = res.changed;
  }
  if (c.chatMetadata && typeof c.chatMetadata === 'object') {
    const archRes = removeIllustrationFromChatGalleryArchive(
      c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY],
      { floor: messageId, illustId, imageUrl },
      origin,
    );
    if (archRes.changed) {
      writeChatGalleryArchiveRaw(c, archRes.next);
    }
  }
  if (chatChanged) {
    if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
    else void c.saveChat?.();
  }
  illustTick.value++;
}

export interface ServerAlbumImageItem {
  folder: string;
  fileName: string;
  /** 传给酒馆 `/api/images/delete` 的相对路径：`user/images/<folder>/<fileName>` */
  relPath: string;
  /** 供 `<img src>` 安全加载的编码 URL */
  url: string;
}

/** 列出酒馆服务端 `user/images/` 下的角色/画廊相册文件夹（自动置顶当前角色，并附带智绘姬本地 IndexedDB 图库） */
export async function listServerImageFolders(): Promise<string[]> {
  const c = ctx();
  const curOwner = c?.groupId ? String(c.groupId) : String(currentCharacter()?.name ?? '').trim();
  const cleaned: string[] = [];
  if (typeof c?.getRequestHeaders === 'function') {
    try {
      const res = await fetch('/api/images/folders', {
        method: 'POST',
        headers: c.getRequestHeaders(),
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const arr = await res.json();
        if (Array.isArray(arr)) {
          for (const raw of arr) {
            const name = String(raw ?? '').trim();
            if (!name || name === 'starmap_styles' || name.startsWith('_') || isChatu8InternalFolder(name)) continue;
            if (!cleaned.includes(name)) cleaned.push(name);
          }
        }
      }
    } catch {
      // ignore server folder error and still probe local chatu8 gallery
    }
  }
  cleaned.sort((a, b) => {
    if (curOwner && a === curOwner) return -1;
    if (curOwner && b === curOwner) return 1;
    return a.localeCompare(b, 'zh-Hans-CN');
  });
  if (await hasChatu8LocalAlbumImages().catch(() => false)) {
    if (!cleaned.includes(CHATU8_LOCAL_ALBUM_FOLDER)) {
      cleaned.push(CHATU8_LOCAL_ALBUM_FOLDER);
    }
  }
  return cleaned;
}

/** 列出指定角色相册文件夹中的全部图片（按最新修改时间倒序；支持智绘姬本地 IndexedDB 图库并过滤缩略图副本） */
export async function listServerFolderImages(folder: string): Promise<ServerAlbumImageItem[]> {
  const cleanFolder = String(folder ?? '').trim();
  if (!cleanFolder) return [];
  if (cleanFolder === CHATU8_LOCAL_ALBUM_FOLDER) {
    return listChatu8LocalAlbumImages();
  }
  const c = ctx();
  if (typeof c?.getRequestHeaders !== 'function') return [];
  try {
    const res = await fetch('/api/images/list', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({
        folder: cleanFolder,
        sortField: 'date',
        sortOrder: 'desc',
      }),
    });
    if (!res.ok) return [];
    const files = await res.json();
    if (!Array.isArray(files)) return [];
    return files
      .map((f) => String(f ?? '').trim())
      .filter((fileName) => Boolean(fileName) && !isChatu8ThumbnailFile(fileName))
      .map((fileName) => ({
        folder: cleanFolder,
        fileName,
        relPath: `user/images/${cleanFolder}/${fileName}`,
        url: `/user/images/${encodeURIComponent(cleanFolder)}/${encodeURIComponent(fileName)}`,
      }));
  } catch {
    return [];
  }
}

/** 删除酒馆服务端 `user/images/`（或智绘姬本地 IndexedDB）下的单张图片原文件，并同步清理当前聊天楼层中的失效引用 */
export async function deleteServerImageByPath(rawPathOrUrl: string): Promise<boolean> {
  if (isChatu8LocalRelPath(rawPathOrUrl)) {
    const ok = await deleteChatu8LocalImageByRelPath(rawPathOrUrl);
    if (ok) illustTick.value++;
    return ok;
  }
  const c = ctx();
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const ref = parseLocalUserImageRef(rawPathOrUrl, origin);
  if (!ref || typeof c?.getRequestHeaders !== 'function') return false;
  const cleanRel = `user/images/${ref.folder}/${ref.fileName}`;
  try {
    const res = await fetch('/api/images/delete', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({ path: cleanRel }),
    });
    if (res.ok || res.status === 404) {
      pruneChatIllustrationsByImagePaths([cleanRel]);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * 从指定楼层删除一张插图，并在该图片文件未被当前存档其他插图复用时同步删除磁盘原文件。
 */
export async function removeIllustrationAndFile(
  messageId: number,
  illustId: string,
  opts?: { deleteDiskFile?: boolean; imageUrl?: string },
): Promise<void> {
  const c = ctx();
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  const message = chat[messageId];
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;

  const candidateUrls = new Set<string>();
  if (opts?.imageUrl) candidateUrls.add(opts.imageUrl);

  if (message && typeof message === 'object') {
    const res = removeIllustrationFromMessageEverywhere(
      message as Record<string, unknown>,
      { illustId, imageUrl: opts?.imageUrl },
      origin,
    );
    const chatu8Removed = removeChatu8IllustrationFromMessage(message, illustId);
    for (const u of res.removedUrls) candidateUrls.add(u);
    if (res.changed || chatu8Removed) {
      if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
      else void c.saveChat?.();
    }
  }

  // 若该历史图原本归档在其他楼层或 chatMetadata 历史账本中，一并清理干净
  for (let idx = 0; idx < chat.length; idx++) {
    if (idx === messageId) continue;
    const other = chat[idx];
    if (!other || typeof other !== 'object' || !opts?.imageUrl) continue;
    const resOther = removeIllustrationFromMessageEverywhere(
      other as Record<string, unknown>,
      { illustId, imageUrl: opts.imageUrl },
      origin,
    );
    for (const u of resOther.removedUrls) candidateUrls.add(u);
    if (resOther.changed) {
      if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
      else void c.saveChat?.();
    }
  }

  if (c.chatMetadata && typeof c.chatMetadata === 'object') {
    const archRes = removeIllustrationFromChatGalleryArchive(
      c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY],
      { floor: messageId, illustId, imageUrl: opts?.imageUrl },
      origin,
    );
    for (const u of archRes.removedUrls) candidateUrls.add(u);
    if (archRes.changed) {
      writeChatGalleryArchiveRaw(c, archRes.next);
    }
  }

  if (illustErrors.value[illustId]) {
    const nextErr = { ...illustErrors.value };
    delete nextErr[illustId];
    illustErrors.value = nextErr;
  }
  illustTick.value++;

  if (opts?.deleteDiskFile === false || !candidateUrls.size) return;

  // 检查剩余楼层（含其他 Swipe、历史槽位与画廊归档账本）是否仍引用相同图片路径，防止误删被多处引用的图
  const stillUsedKeys = new Set<string>();
  const scanArr = (arr: unknown) => {
    if (!Array.isArray(arr)) return;
    for (const rawIt of arr) {
      const it = rawIt as MessageIllustration | undefined;
      if (!it || typeof it !== 'object') continue;
      const k = normalizeLocalUserImageKey(it.imageUrl, origin);
      if (k) stillUsedKeys.add(k);
      if (Array.isArray(it.versions)) {
        for (const v of it.versions) {
          const vk = normalizeLocalUserImageKey(v?.imageUrl ?? '', origin);
          if (vk) stillUsedKeys.add(vk);
        }
      }
    }
  };
  for (const msg of chat) {
    if (!msg || typeof msg !== 'object') continue;
    scanArr(msg.extra?.starmap_illust);
    scanArr(msg.extra?.[ILLUST_HISTORY_EXTRA_KEY]);
    if (Array.isArray(msg.swipe_info)) {
      for (const sw of msg.swipe_info) scanArr(sw?.extra?.starmap_illust);
    }
  }
  const remainingArchive = c.chatMetadata?.[CHAT_GALLERY_ARCHIVE_META_KEY];
  if (Array.isArray(remainingArchive)) {
    for (const entry of remainingArchive) {
      const ak = normalizeLocalUserImageKey(entry?.item?.imageUrl ?? '', origin);
      if (ak) stillUsedKeys.add(ak);
    }
  }

  for (const url of candidateUrls) {
    const key = normalizeLocalUserImageKey(url, origin);
    if (key && !stillUsedKeys.has(key)) {
      await deleteServerImageByPath(url);
    }
  }
}

/** 获取当前聊天存档内全部保留的本地 `/user/images/...` 插图条目（含重生成楼层与各 Swipe 历史，供画廊与联动图库读取） */
export function collectCurrentChatGalleryRefs(): Array<{
  floor: number;
  id: string;
  imageUrl: string;
  folder: string;
  fileName: string;
  src: string;
}> {
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const out: Array<{ floor: number; id: string; imageUrl: string; folder: string; fileName: string; src: string }> = [];
  for (const { floor, item } of listCurrentChatGalleryIllustrations()) {
    const ref = parseLocalUserImageRef(item.imageUrl, origin);
    if (ref) {
      out.push({
        floor,
        id: item.id,
        imageUrl: item.imageUrl,
        folder: ref.folder,
        fileName: ref.fileName,
        src: ref.src,
      });
    }
  }
  return out;
}

/**
 * 根据已被删除的本地图片路径集合（如 `MEDIA_ATTACHMENT_DELETED` 或图库投递删除回调），
 * 立即从当前聊天存档的所有楼层与画廊归档账本中剔除对应失效记录并持久化。
 */
export function pruneChatIllustrationsByImagePaths(paths: string[]): number {
  const c = ctx();
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  if ((!chat.length && !c?.chatMetadata) || !paths.length) return 0;
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
  const deletedKeys = new Set<string>();
  for (const p of paths) {
    const k = normalizeLocalUserImageKey(p, origin);
    if (k) {
      deletedKeys.add(k);
      verifiedExistingUserImageAt.delete(k);
    }
  }
  if (!deletedKeys.size) return 0;

  let removedChat = 0;
  for (const msg of chat) {
    if (msg && typeof msg === 'object') {
      removedChat += pruneDeletedImageKeysFromMessage(msg as Record<string, unknown>, deletedKeys, origin);
    }
  }
  let removedArchive = 0;
  if (c?.chatMetadata && typeof c.chatMetadata === 'object') {
    const archRes = pruneDeletedImageKeysFromChatArchive(
      c.chatMetadata[CHAT_GALLERY_ARCHIVE_META_KEY],
      deletedKeys,
      origin,
    );
    if (archRes.changed) {
      removedArchive = archRes.removed;
      writeChatGalleryArchiveRaw(c, archRes.next);
    }
  }
  if (removedChat > 0) {
    if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
    else void c.saveChat?.();
  }
  if (removedChat > 0 || removedArchive > 0) {
    illustTick.value++;
  }
  return removedChat + removedArchive;
}

let reconcileRunning: Promise<number> | null = null;
let lastFullReconcileAt = 0;
let galleryRevision = 0;
export function resetGalleryReconciliation(): void {
  galleryRevision++;
  reconcileRunning = null;
  lastFullReconcileAt = 0;
}
const verifiedExistingUserImageAt = new Map<string, number>();
const VERIFIED_IMAGE_TTL_MS = 5 * 60_000;

/**
 * 静默核对当前聊天引用的本地 `/user/images/...` 文件是否仍在服务端磁盘上：
 * - 仅在明确返回 HTTP `404` 时判定原图已被删除，自动从星港画廊与楼层记录中一并移除；
 * - 网络超时、`5xx`、`data:` 或外链图片一律保留不动，绝不误删；
 * - 已核验存在的路径缓存 5 分钟（外部删图事件或单图 onError 立即穿透缓存），且全屏面板打开期间让出移动网络带宽。
 */
export async function reconcileMissingChatIllustrations(onlyUrls?: string[]): Promise<number> {
  const c = ctx();
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  const revision = galleryRevision;
  const metadata = c.chatMetadata;
  const chatId = c.getCurrentChatId?.() ?? c.chatId;
  const group = c.groupId, character = c.characterId;
  const current = () => {
    const live = ctx();
    return revision === galleryRevision && live.chatMetadata === metadata &&
      (live.getCurrentChatId?.() ?? live.chatId) === chatId && live.groupId === group && live.characterId === character;
  };
  const hasArchive = Array.isArray(c?.chatMetadata?.[CHAT_GALLERY_ARCHIVE_META_KEY]);
  if ((!chat.length && !hasArchive) || typeof fetch !== 'function') return 0;

  if (!onlyUrls?.length) {
    if (typeof document !== 'undefined' && document.body?.classList.contains('stn-sheet-open')) {
      return 0;
    }
    const now = Date.now();
    if (reconcileRunning) return reconcileRunning;
    if (now - lastFullReconcileAt < 3000) return 0;
    lastFullReconcileAt = now;
  }

  const run = async (): Promise<number> => {
    const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
    const candidates = new Map<string, string>();
    const checkTs = Date.now();

    if (onlyUrls?.length) {
      for (const u of onlyUrls) {
        const ref = parseLocalUserImageRef(u, origin);
        if (ref) candidates.set(ref.key, ref.src);
      }
    } else {
      const addIfUnverified = (rawUrl: string) => {
        const ref = parseLocalUserImageRef(rawUrl, origin);
        if (!ref) return;
        const verifiedAt = verifiedExistingUserImageAt.get(ref.key);
        if (verifiedAt !== undefined && checkTs - verifiedAt < VERIFIED_IMAGE_TTL_MS) return;
        candidates.set(ref.key, ref.src);
      };
      const collectFromArr = (arr: unknown) => {
        if (!Array.isArray(arr)) return;
        for (const rawIt of arr) {
          if (!rawIt || typeof rawIt !== 'object') continue;
          const it = rawIt as MessageIllustration;
          addIfUnverified(it.imageUrl);
          if (Array.isArray(it.versions)) {
            for (const v of it.versions) {
              addIfUnverified(v?.imageUrl ?? '');
            }
          }
        }
      };
      for (const msg of chat) {
        if (!msg || typeof msg !== 'object') continue;
        collectFromArr(msg.extra?.starmap_illust);
        collectFromArr(msg.extra?.[ILLUST_HISTORY_EXTRA_KEY]);
        if (Array.isArray(msg.swipe_info)) {
          for (const sw of msg.swipe_info) collectFromArr(sw?.extra?.starmap_illust);
        }
      }
      const rawArch = c?.chatMetadata?.[CHAT_GALLERY_ARCHIVE_META_KEY];
      if (Array.isArray(rawArch)) {
        for (const entry of rawArch) {
          addIfUnverified(entry?.item?.imageUrl ?? '');
        }
      }
    }

    if (!candidates.size) return 0;
    const entries = [...candidates.entries()];
    const missingPaths: string[] = [];
    const batchSize = onlyUrls?.length ? 4 : 2;

    for (let i = 0; i < entries.length; i += batchSize) {
      if (!current()) return 0;
      const batch = entries.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(async ([key, src]) => {
          const signal = typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(6000) : undefined;
          const resp = await fetch(src, {
            method: 'HEAD',
            cache: 'no-store',
            credentials: 'same-origin',
            signal,
          });
          if (!current()) return;
          if (resp.status === 404) {
            verifiedExistingUserImageAt.delete(key);
            missingPaths.push(key);
          } else if (resp.ok) {
            verifiedExistingUserImageAt.set(key, Date.now());
          }
        }),
      );
      void results;
    }

    return missingPaths.length > 0 && current() ? pruneChatIllustrationsByImagePaths(missingPaths) : 0;
  };

  if (onlyUrls?.length) return run();
  reconcileRunning = run().finally(() => {
    if (revision === galleryRevision) reconcileRunning = null;
  });
  return reconcileRunning;
}

/** 持久化切换某张插图的「隐藏/展开」状态（跨刷新页面与切换存档保留） */
export function setMessageIllustrationCollapsed(messageId: number, illustId: string, collapsed: boolean): void {
  const c = ctx();
  const message = c.chat?.[messageId];
  if (!message) return;
  const list = readMessageIllustrations(message);
  let changed = false;
  const next = list.map((it) => {
    if (it.id !== illustId) return it;
    if (Boolean(it.collapsed) === collapsed) return it;
    changed = true;
    return { ...it, collapsed };
  });
  if (changed) writeMessageIllustrations(messageId, next);
}

/** 一键隐藏收起或全部展开当前聊天存档内的所有插图（方便公共场合防窥或一口气浏览） */
export function setAllChatIllustrationsCollapsed(collapsed: boolean): number {
  const c = ctx();
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  let affected = 0;
  chat.forEach((msg, idx) => {
    const list = readMessageIllustrations(msg);
    if (!list.length) return;
    let floorChanged = false;
    const next = list.map((it) => {
      affected++;
      if (Boolean(it.collapsed) === collapsed) return it;
      floorChanged = true;
      return { ...it, collapsed };
    });
    if (floorChanged) {
      applySwipeIllustrationsToMessage(msg, next, settings().thinkTags);
      void idx;
    }
  });
  if (affected > 0) {
    if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
    else void c.saveChat?.();
    illustTick.value++;
  }
  return affected;
}

// ------------------------------------------------ 导演大模型调用 ---

function trimSlash(url: string): string {
  return String(url || '').trim().replace(/\/+$/, '');
}

export interface SubApiChannelOption {
  id: string;
  label: string;
  shortLabel: string;
  isSubApi: boolean;
  model: string;
}

export interface ResolvedSubApiEndpoint {
  rawUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  vaultEntry?: ApiVaultEntry;
  reasoningEffort?: string;
  stream?: boolean;
  customHeaders?: string;
  customBody?: string;
  mergeSystemUser?: boolean;
  label: string;
}

/**
 * 汇总星港全部可用的「副 API」候选渠道（星绘已保存独立渠道 + 星绘当前填写的独立接口 + API 保险箱已保存站点），
 * 供「划线修改（段落精修）」与「划线生词 / 生图」独立选用，默认优先走副 API，不占用酒馆主聊天模型。
 */
export function listSubApiChannelOptions(): SubApiChannelOption[] {
  void ensureApiVaultLoaded();
  const cfg = getIllustConfig();
  const saved = allDirectorChannels().filter((c) => Boolean(c.url?.trim()));
  const vault = apiVaultEntries.value.filter((v) => sharedUrl(v,'director'));
  const curCustomBase = normalizeOpenAiBaseUrl(cfg.directorApiUrl);
  const curMatchesSaved = curCustomBase
    ? saved.find((c) => normalizeOpenAiBaseUrl(c.url) === curCustomBase && (c.model || '').trim() === (cfg.directorModel || '').trim())
    : undefined;

  const autoTarget = resolveSubApiEndpoint('auto-sub');
  const options: SubApiChannelOption[] = [
    {
      id: 'auto-sub',
      label: autoTarget
        ? `自动优先副 API（当前：${autoTarget.label}）`
        : '自动（未配副 API，暂走酒馆主 API）',
      shortLabel: autoTarget ? `副 API · ${autoTarget.label}` : '主 API（未配副 API）',
      isSubApi: Boolean(autoTarget),
      model: autoTarget?.model || '',
    },
  ];

  if (curCustomBase && !curMatchesSaved) {
    const m = cfg.directorModel.trim() || 'gpt-4o-mini';
    options.push({
      id: 'illust-custom',
      label: `星绘当前副 API（${m}）`,
      shortLabel: `星绘副 API · ${m}`,
      isSubApi: true,
      model: m,
    });
  }

  for (const ch of saved) {
    const m = ch.model?.trim() || '默认模型';
    options.push({
      id: ch.id,
      label: `副 API · ${ch.name}（${m}）`,
      shortLabel: `${ch.name}（${m}）`,
      isSubApi: true,
      model: m,
    });
  }

  for (const v of vault) {
    const vBase = normalizeOpenAiBaseUrl(sharedUrl(v,'director'));
    if (!vBase) continue;
    const dupInDirector = saved.some(
      (c) => c.vaultRef === vaultRef(v) && !c.modelOverride,
    );
    if (dupInDirector) continue;
    const m = v.model?.trim() || '默认模型';
    options.push({
      id: `vault:${v.id}`,
      label: `API 配置 · ${v.name}（${m}）`,
      shortLabel: `${v.name}（${m}）`,
      isSubApi: true,
      model: m,
    });
  }

  options.push({
    id: 'st-main',
    label: '酒馆当前主聊天 API',
    shortLabel: '酒馆主 API',
    isSubApi: false,
    model: '',
  });

  return options;
}

export function resolveSubApiEndpoint(choiceId?: string): ResolvedSubApiEndpoint | null {
  const cfg = getIllustConfig();
  const saved = allDirectorChannels().filter((c) => Boolean(c.url?.trim()));
  const vault = apiVaultEntries.value.filter((v) => sharedUrl(v,'director'));
  const defaultTemp =
    typeof cfg.directorTemperature === 'number' && Number.isFinite(cfg.directorTemperature)
      ? cfg.directorTemperature
      : 1.0;

  const fromDirectorChannel = (ch: DirectorChannel): ResolvedSubApiEndpoint | null => {
    const base = normalizeOpenAiBaseUrl(ch.url);
    if (!base) return null;
    return {
      rawUrl: base,
      apiKey: ch.key || '',
      vaultEntry: sharedEntry(ch.vaultRef,'director'),
      model: ch.model?.trim() || 'gpt-4o-mini',
      temperature: typeof ch.temperature === 'number' && Number.isFinite(ch.temperature) ? ch.temperature : defaultTemp,
      reasoningEffort: ch.reasoningEffort,
      stream: ch.stream,
      customHeaders: ch.customHeaders,
      customBody: ch.customBody,
      mergeSystemUser: ch.mergeSystemUser,
      label: `${ch.name}${ch.model ? ` · ${ch.model}` : ''}`,
    };
  };

  const fromCurrentCustom = (): ResolvedSubApiEndpoint | null => {
    const base = normalizeOpenAiBaseUrl(cfg.directorApiUrl);
    if (!base) return null;
    const m = cfg.directorModel.trim() || 'gpt-4o-mini';
    return {
      rawUrl: base,
      apiKey: cfg.directorApiKey || '',
      vaultEntry: sharedEntry(cfg.directorApiRef,'director'),
      model: m,
      temperature: defaultTemp,
      reasoningEffort: cfg.directorReasoningEffort,
      stream: cfg.directorStream,
      customHeaders: cfg.directorCustomHeaders,
      customBody: cfg.directorCustomBody,
      mergeSystemUser: cfg.directorMergeSystemUser,
      label: [sharedEntry(cfg.directorApiRef,'director')?.name || saved.find(ch=>ch.id===cfg.activeDirectorChannelId)?.name, m].filter(Boolean).join(' · '),
    };
  };

  const fromVault = (id: string): ResolvedSubApiEndpoint | null => {
    const found = sharedEntry('vault:' + id, 'director');
    if (!found) return null;
    const base = normalizeOpenAiBaseUrl(sharedUrl(found, 'director'));
    if (!base) return null;
    const m = found.model?.trim() || 'gpt-4o-mini';
    return {
      rawUrl: base,
      apiKey: found.apiKey || '',
      vaultEntry: found,
      model: m,
      temperature: defaultTemp,
      label: `${found.name}${found.model ? ` · ${found.model}` : ''}`,
    };
  };

  const clean = String(choiceId ?? '').trim();
  if (clean === 'st-main') return null;

  if (clean === 'illust-custom') return fromCurrentCustom();
  if (clean.startsWith('vault:')) return fromVault(clean.slice('vault:'.length));
  if (clean && clean !== 'auto-sub') {
    const chosen = saved.find((c) => c.id === clean);
    return chosen ? fromDirectorChannel(chosen) : null;
  }

  // 只有自动模式允许择优。显式选过的连接失效不能把聊天内容转交其它站点。
  if (cfg.directorSource === 'custom') {
    const cur = fromCurrentCustom();
    if (cur || cfg.directorApiRef) return cur;
  }
  const activeSaved = saved.find((c) => c.id === cfg.activeDirectorChannelId) ?? saved[0];
  if (activeSaved) {
    const hit = fromDirectorChannel(activeSaved);
    if (hit) return hit;
  }
  const curFallback = fromCurrentCustom();
  if (curFallback) return curFallback;
  if (vault.length > 0) {
    const hit = fromVault(vault[0].id);
    if (hit) return hit;
  }
  return null;
}

async function directorEndpoint(choice: string, allowSecretId = false, signal?: AbortSignal): Promise<ResolvedSubApiEndpoint | null> {
  if (choice === 'st-main') return null;
  await ensureApiVaultLoaded();
  const endpoint = resolveSubApiEndpoint(choice);
  if (!endpoint) {
    const cfg = getIllustConfig();
    if (choice === 'auto-sub' && !(cfg.directorSource === 'custom' && cfg.directorApiRef)) return null;
    throw new Error(missingShared);
  }
  if (!endpoint.vaultEntry) return endpoint;
  const resolved = await resolveSharedApi(vaultRef(endpoint.vaultEntry), 'director', allowSecretId, signal);
  if (normalizeOpenAiBaseUrl(resolved.url) !== endpoint.rawUrl || resolved.entry.model !== endpoint.vaultEntry.model)
    throw new Error('副 API 已变更，请重试。');
  return { ...endpoint, apiKey: resolved.apiKey, vaultEntry: resolved.entry };
}

async function callDirectorModelInternal(
  system: string,
  user: string,
  messagesOverride?: Array<{ role: 'system' | 'user'; content: string }>,
  opts?: {
    worldInfoScanText?: string;
    requireCompletePlan?: boolean;
    /** 独立脱离剧情的番外禁止回退到会自动挂载当前对话的 quiet 模式。 */
    isolateStory?: boolean;
    bypassPreset?: boolean;
    /** 显式指定渠道（如 'auto-sub' / 某条副 API 渠道 ID / 'vault:xxx' / 'st-main'）；未传时按星绘全局 directorSource 走 */
    channelChoiceId?: string;
    /** 连通性快检等无需包裹 ToolCall 的场景置 true */
    disableToolTransport?: boolean;
    signal?: AbortSignal;
    auditSession?: RequestAuditSession;
  },
): Promise<string> {
  if (opts?.signal?.aborted) {
    throw new DOMException('已取消请求', 'AbortError');
  }
  const cfg = getIllustConfig();
  const msgList = messagesOverride && messagesOverride.length > 0
    ? messagesOverride
    : [
        { role: 'system' as const, content: system },
        { role: 'user' as const, content: user },
      ];
  const presetMode = cfg.directorPresetMode;
  const usePreset = !opts?.isolateStory && !opts?.bypassPreset && (presetMode === 'current-preset' || presetMode === 'named-preset');

  // 明确指定的划线/番外等渠道 > 本卡的配置 > 全局导演。单独选择不改变主聊天和其它卡。
  const card = cardDirectorChoice(String(currentCharacter()?.avatar || ''));
  const choice = opts?.channelChoiceId !== undefined ? opts.channelChoiceId || 'auto-sub'
    : card || (cfg.directorSource === 'custom' ? 'illust-custom' : 'st-main');
  const allowServerSecret =
    !usePreset ||
    typeof ctx()?.getRequestHeaders === 'function' ||
    typeof (globalThis as { TavernHelper?: { generate?: unknown } }).TavernHelper?.generate === 'function';
  const subEndpoint = await directorEndpoint(choice, allowServerSecret, opts?.signal);
  const transport = normalizeDirectorTransport(cfg.directorTransport);
  const applyTransport = !opts?.disableToolTransport;
  if (usePreset) {
    let presetCustomChannel:
      | {
          rawUrl: string;
          apiKey: string;
          customSecretId?: string;
          provider?: string;
          model: string;
          temperature?: number;
          reasoningEffort?: string;
          stream?: boolean;
          customHeaders?: Record<string, string>;
          customBody?: Record<string, unknown>;
          mergeSystemUser?: boolean;
        }
      | undefined;

    if (subEndpoint) {
      const auth = await subApiAuth(subEndpoint, opts?.signal);
      const customHeaders = parseCustomHeadersInput(subEndpoint.customHeaders);
      const customBody = parseCustomBodyInput(subEndpoint.customBody);
      presetCustomChannel = {
        rawUrl: subEndpoint.rawUrl,
        ...auth,
        model: subEndpoint.model,
        temperature: subEndpoint.temperature,
        reasoningEffort: subEndpoint.reasoningEffort,
        stream: subEndpoint.stream,
        ...(Object.keys(customHeaders).length > 0 ? { customHeaders } : {}),
        ...(Object.keys(customBody).length > 0 ? { customBody } : {}),
        mergeSystemUser: Boolean(subEndpoint.mergeSystemUser ?? transport.mergeSystemUser),
      };
    }

    const runPresetOnce = (activeTransport: DirectorTransportConfig | undefined) =>
      raceWithAbort(
        requestChatViaStPreset({
          presetMode,
          presetName: cfg.directorPresetName,
          requireCompletePlan: opts?.requireCompletePlan,
          messages: msgList,
          worldInfoScanText: opts?.worldInfoScanText,
          directorTransport: activeTransport,
          customChannel: presetCustomChannel,
          auditSession: opts?.auditSession,
          signal: opts?.signal,
        }),
        opts?.signal,
      );

    try {
      return await runPresetOnce(applyTransport ? transport : undefined);
    } catch (err) {
      if (opts?.signal?.aborted || (err as { name?: string })?.name === 'AbortError') {
        throw makeUserAbortError();
      }
      const errMsg = (err as Error)?.message || String(err);
      const hasActiveTransport = transport.toolCall.enabled || transport.tailMessages.enabled;
      if (applyTransport && hasActiveTransport && isToolTransportUpstreamErrorMessage(errMsg)) {
        if (transport.toolCall.enabled && transport.toolCall.choiceMode !== 'auto') {
          try {
            return await runPresetOnce({
              ...transport,
              toolCall: { ...transport.toolCall, choiceMode: 'auto' },
            });
          } catch (retryErr) {
            if (opts?.signal?.aborted || (retryErr as { name?: string })?.name === 'AbortError') {
              throw makeUserAbortError();
            }
            const retryMsg = (retryErr as Error)?.message || String(retryErr);
            if (!isToolTransportUpstreamErrorMessage(retryMsg)) throw retryErr;
          }
        }
        return await runPresetOnce(undefined);
      }
      throw err;
    }
  }

  if (subEndpoint) {
    const customHeaders = parseCustomHeadersInput(subEndpoint.customHeaders);
    const customBody = parseCustomBodyInput(subEndpoint.customBody);
    const auth = await subApiAuth(subEndpoint, opts?.signal);

    const runProxyOnce = async (activeTransport: DirectorTransportConfig, disableTools: boolean) => {
      const built = buildDirectorTransportRequest(msgList, activeTransport, {
        disableToolTransport: disableTools,
        mergeSystemUser: Boolean(subEndpoint.mergeSystemUser ?? activeTransport.mergeSystemUser),
        model: subEndpoint.model,
        reasoningEffort: subEndpoint.reasoningEffort,
      });
      return requestChatViaStProxy({
        requireCompletePlan: opts?.requireCompletePlan,
        rawUrl: subEndpoint.rawUrl,
        ...auth,
        model: subEndpoint.model,
        temperature: subEndpoint.temperature,
        reasoningEffort: subEndpoint.reasoningEffort,
        stream: subEndpoint.stream,
        messages: built.messages,
        ...(built.tools
          ? {
              tools: built.tools,
              toolChoice: built.toolChoice,
              toolCallConfig: built.toolCallConfig,
            }
          : {}),
        ...(Object.keys(customHeaders).length > 0 ? { customHeaders } : {}),
        ...(Object.keys(customBody).length > 0 ? { customBody } : {}),
        auditSession: opts?.auditSession,
        signal: opts?.signal,
      });
    };

    try {
      return await runProxyOnce(transport, !applyTransport);
    } catch (err) {
      if (opts?.signal?.aborted || (err as { name?: string })?.name === 'AbortError') {
        throw makeUserAbortError();
      }
      const errMsg = (err as Error)?.message || String(err);
      const hasActiveTransport = transport.toolCall.enabled || transport.tailMessages.enabled;
      if (applyTransport && hasActiveTransport && isToolTransportUpstreamErrorMessage(errMsg)) {
        if (transport.toolCall.enabled && transport.toolCall.choiceMode !== 'auto') {
          try {
            return await runProxyOnce(
              { ...transport, toolCall: { ...transport.toolCall, choiceMode: 'auto' } },
              false,
            );
          } catch (retryErr) {
            if (opts?.signal?.aborted || (retryErr as { name?: string })?.name === 'AbortError') {
              throw makeUserAbortError();
            }
            const retryMsg = (retryErr as Error)?.message || String(retryErr);
            if (!isToolTransportUpstreamErrorMessage(retryMsg)) {
              throw new Error(`副 API（${subEndpoint.label}）返回错误：${retryMsg}`);
            }
          }
        }
        try {
          return await runProxyOnce(
            {
              ...transport,
              toolCall: { ...transport.toolCall, enabled: false },
              tailMessages: { ...transport.tailMessages, enabled: false },
            },
            true,
          );
        } catch (plainErr) {
          if (opts?.signal?.aborted || (plainErr as { name?: string })?.name === 'AbortError') {
            throw makeUserAbortError();
          }
          throw new Error(`副 API（${subEndpoint.label}）返回错误：${(plainErr as Error)?.message || String(plainErr)}`);
        }
      }
      throw new Error(`副 API（${subEndpoint.label}）返回错误：${errMsg}`);
    }
  }

  const c = ctx();
  const activeStModel = String(c?.chatCompletionSettings?.openai_model ?? '');
  if (typeof c.generateRaw === 'function') {
    const activeStUrl = String(
      c?.chatCompletionSettings?.reverse_proxy || c?.chatCompletionSettings?.custom_url || '',
    );
    const safeLen = resolveSafeDirectorMaxTokens({ model: activeStModel, rawUrl: activeStUrl });
    const runRaw = (len: number) =>
      (opts?.auditSession?.beginAttempt({ route: 'tavern-generate-raw', model: activeStModel, stream: false }),
      raceWithAbort(
        messagesOverride && messagesOverride.length > 0
          ? c.generateRaw({ prompt: msgList, responseLength: len })
          : c.generateRaw({ systemPrompt: system, prompt: user, responseLength: len }),
        opts?.signal,
      ));
    let out: unknown;
    try {
      out = await runRaw(safeLen);
    } catch (rawErr) {
      if (opts?.signal?.aborted || (rawErr as { name?: string })?.name === 'AbortError') {
        throw makeUserAbortError();
      }
      const rawMsg = (rawErr as Error)?.message || String(rawErr);
      if (safeLen > 4096 && !isDirectorContextLimit(rawMsg) && /max_tokens|max_completion_tokens|range|InvalidParameter/i.test(rawMsg)) {
        out = await runRaw(4096);
      } else {
        throw rawErr;
      }
    }
    if (typeof out === 'string' && out.trim()) {
      opts?.auditSession?.markParsed(out.length);
      return out;
    }
    if (opts?.requireCompletePlan) throw new Error('酒馆主模型没有返回正文，请检查生成结果。');
  }
  if (opts?.isolateStory) throw new Error('当前渠道不支持脱离剧情的独立番外，请选择支持独立请求的导演 API。');
  if (typeof c.generateQuietPrompt === 'function') {
    opts?.auditSession?.beginAttempt({ route: 'tavern-generate-quiet', model: activeStModel, stream: false });
    const out = await raceWithAbort(
      c.generateQuietPrompt({ quietPrompt: `${system}\n\n${user}` }),
      opts?.signal,
    );
    if (typeof out === 'string' && out.trim()) {
      opts?.auditSession?.markParsed(out.length);
      return out;
    }
    throw new Error('酒馆主模型没有返回正文，请检查生成结果。');
  }
  throw new Error('当前未配置副 API 且酒馆主聊天模型未连接，请先在「星绘 › 独立导演 API」或「API 保险箱」添加一条副 API。');
}

export async function callDirectorModel(
  system: string,
  user: string,
  messagesOverride?: Array<{ role: 'system' | 'user'; content: string }>,
  opts?: Parameters<typeof callDirectorModelInternal>[3],
): Promise<string> {
  const audit = opts?.auditSession ?? startRequestAudit({
    task: '星绘导演',
    channel: opts?.channelChoiceId,
  });
  try {
    const out = await callDirectorModelInternal(system, user, messagesOverride, { ...opts, auditSession: audit });
    audit.complete(out.length);
    return out;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError' || opts?.signal?.aborted) audit.abort();
    else audit.fail(err instanceof Error ? err.name || 'Error' : 'UnknownError');
    throw err;
  }
}

/** 一键调用 AI 从角色卡设定或 User 人设描述中提炼静态英文外貌 Tag */
export async function extractAppearanceTagsWithAI(name: string, rawDescription: string): Promise<{ subjectTag: string; tags: string; outfitTags: string }> {
  if (!rawDescription.trim()) throw new Error(`「${name}」还没有填写描述文本，无法自动提炼外貌。`);
  const { system, user } = buildAppearanceExtractPrompt(name, rawDescription);
  const reply = await callDirectorModel(system, user);
  return parseAppearanceExtractResponse(reply);
}

// ------------------------------------------------ 四大生图后端适配器 ---

// Only the legacy official connection uses the tavern's saved key. Never sync a
// third-party token or write credentials just because the quota bar mounted.
async function syncOfficialNaiSecret(apiKey: string, signal?: AbortSignal): Promise<boolean> {
  if (!apiKey.trim()) return true;
  try {
    const res = await fetch('/api/secrets/write', {
      method: 'POST', signal,
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ key: 'api_key_novel', value: apiKey.trim() }),
    });
    return res.ok;
  } catch (err) {
    if (signal?.aborted || isAbortError(err)) throw err;
    return false;
  }
}

function sameNaiAccount(a: IllustConfig, b: IllustConfig) {
  return a.naiApiRef === b.naiApiRef && a.naiApiUrl === b.naiApiUrl && a.naiApiKey === b.naiApiKey
    && a.naiMode === b.naiMode && a.naiTransport === b.naiTransport;
}

const quotaStages = {
  credentials:'连接与密钥检查', login:'酒馆登录检查', native:'酒馆原生代发',
  proxy:'酒馆通用代理', direct:'浏览器直连', astra:'Astra 代发',
} as const;
type QuotaResult = NaiQuotaSnapshot & { routeLabel?: string };
export const naiQuotaSnap = signal<QuotaResult | null>(null);
let naiQuotaVersion = '';
export const naiQuotaLoading = signal(false);
export const naiQuotaError = signal('');
export const naiLastSpend = signal<NaiGenerationSpend | null>(null);

export function clearStaleNaiQuota(cfg: IllustConfig) {
  if (naiCredentialVersion(cfg.naiApiRef) === naiQuotaVersion) return;
  naiQuotaSnap.value = null;
  naiLastSpend.value = null;
}

export async function fetchNaiSubscriptionQuota(
  cfg: IllustConfig = getIllustConfig(),
  opts?: { force?: boolean; timeoutMs?: number; reportError?: boolean },
): Promise<QuotaResult | null> {
  if (cfg.backend !== 'novelai') return null;
  const version = naiCredentialVersion(cfg.naiApiRef);
  const cached = sameNaiAccount(cfg,getIllustConfig()) && naiQuotaVersion === version ? naiQuotaSnap.value : null;
  if (!opts?.force && cached && Date.now() - cached.fetchedAt < 10_000) {
    return cached;
  }
  if (!canQueryNaiQuota(cfg)) return null;
  const baseHost = buildNaiRootUrl(cfg.naiApiUrl);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts?.timeoutMs ?? 4500);
  if (sameNaiAccount(cfg,getIllustConfig())) naiQuotaLoading.value = true;
  let stage: keyof typeof quotaStages = 'credentials';
  const trace: string[] = [];
  const record = (next: keyof typeof quotaStages) => {
    stage = next;
    if (next !== 'login') trace.push(quotaStages[next]);
  };
  try {
    const { cfg: connection, assertCurrent } = await resolveNaiQuotaAccess(cfg, ctrl.signal);
    let res: Response;
    if (usesAstraNai(connection) || connection.naiApiKey.trim()) {
      res = (await requestNai(connection, '额度查询', baseHost + '/user/subscription', () => undefined, ctrl.signal, record)).response;
    } else {
      record('native');
      res = await requestNativeNai('额度查询', '/api/novelai/status', {
        method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ novel_url: baseHost }),
      }, ctrl.signal);
    }
    const data = await res.json();
    assertCurrent();
    const snap: QuotaResult | null = parseNaiSubscriptionResponse(data);
    if (!snap && opts?.reportError) {
      if (data?.error === true && trace[0] === quotaStages.native) {
        throw new Error('酒馆只返回了失败标记，请检查当前 NovelAI 密钥和酒馆服务器网络。');
      }
      throw new Error('站点未返回额度，请确认当前连接支持订阅查询。');
    }
    if (snap) snap.routeLabel = quotaStages[stage];
    if (snap && sameNaiAccount(cfg,getIllustConfig())) {
      naiQuotaError.value = '';
      naiQuotaVersion = version;
      naiQuotaSnap.value = snap;
    }
    return snap;
  } catch (err) {
    if (opts?.reportError) {
      const path = trace.length ? trace.join(' → ') : quotaStages[stage];
      const status = err instanceof IllustHttpError && err.status ? ' · HTTP ' + err.status : '';
      const reason = ctrl.signal.aborted || isAbortError(err) ? '查询超时，请检查网络后重试。'
        : trace[0] === quotaStages.native && err instanceof IllustHttpError && err.status === 400
          ? '请确认酒馆中已保存并选用 NovelAI 密钥。'
        : err instanceof SyntaxError ? '返回内容不是有效的订阅数据，请核对站点地址。'
        : err instanceof Error ? err.message : '查询失败，请检查连接设置。';
      throw new Error(path + status + ' · ' + reason);
    }
    return null;
  } finally {
    clearTimeout(timer);
    if (sameNaiAccount(cfg,getIllustConfig())) naiQuotaLoading.value = false;
  }
}

export async function refreshNaiSubscriptionQuota(opts?: { quiet?: boolean }): Promise<QuotaResult | null> {
  let snap: QuotaResult | null;
  const cfg = getIllustConfig();
  naiQuotaError.value = '';
  try {
    snap = await fetchNaiSubscriptionQuota(cfg, { force: true, timeoutMs: opts?.quiet ? 6000 : 12000, reportError: !opts?.quiet });
  } catch (err) {
    if (!sameNaiAccount(cfg,getIllustConfig())) return null;
    naiQuotaSnap.value = null;
    naiQuotaError.value = err instanceof Error ? err.message : '额度查询失败，请检查连接设置。';
    toast('warning', naiQuotaError.value);
    return null;
  }
  if (!opts?.quiet) {
    if (snap) {
      const bat = snap.batteryPercent !== null ? ` · V5 电量 ${snap.batteryPercent}%` : '';
      toast('success', `可用 ${snap.totalAnlas.toLocaleString('zh-CN')} Anlas（赠 ${snap.fixedAnlas.toLocaleString('zh-CN')} + 永 ${snap.purchasedAnlas.toLocaleString('zh-CN')}）${bat}`);
    } else {
      toast('warning', '暂时查不到额度，请确认站点支持查询。');
    }
  }
  return snap;
}

let stProxySupportsCharacterPromptsCache: boolean | null = null;

async function detectStProxySupportsCharacterPrompts(): Promise<boolean> {
  if (stProxySupportsCharacterPromptsCache !== null) return stProxySupportsCharacterPromptsCache;
  try {
    // Luker 后端在实现 characterPrompts 的同一路由模块中暴露了 POST /api/novelai/import-vibe（空体会返回 400）；原版上游 ST 无此路由会返回 404
    const probe = await fetch('/api/novelai/import-vibe', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: '{}',
    });
    stProxySupportsCharacterPromptsCache = probe.status !== 404;
  } catch {
    stProxySupportsCharacterPromptsCache = true;
  }
  return stProxySupportsCharacterPromptsCache;
}

function usesCharacterPositions({ characterPrompts }: AssembledPrompt): boolean {
  return characterPrompts.length > 1 && characterPrompts.some(({ center }) => center.x !== 0.5 || center.y !== 0.5);
}

function preferPrecise(cfg:IllustConfig, assembled:AssembledPrompt) {
  return Boolean(cfg.naiPreciseRefEnabled && assembled.refImages?.length && naiSupportsPreciseRef(cfg.naiModel)
    && !(cfg.naiPreciseRefType === 'costume' && !isNaiV5(cfg.naiModel)));
}

async function prepareVibes(cfg:IllustConfig, assembled:AssembledPrompt, signal?:AbortSignal):Promise<VibeBundle|undefined> {
  if (cfg.backend !== 'novelai') return;
  if (cfg.naiTransport !== 'direct' && !usesAstraNai(cfg)) await waitForLukerCheck();
  signal?.throwIfAborted();
  if (!naiSupportsVibes(cfg.naiModel) || preferPrecise(cfg,assembled)) return;
  const vibes = activeVibeItems(cfg);
  if (!vibes.length) return;
  const dataById = new Map<string,NaiVibeData>();
  let cachedOnly = false;
  if (!lukerVibeMode(cfg) && lukerVibeMode(cfg,true)) {
    for (const v of vibes) {
      signal?.throwIfAborted();
      dataById.set(v.id,await loadVibePayload(v));
    }
    cachedOnly = canImportCachedVibes(cfg,vibes,dataById);
  }
  const native = (cachedOnly || lukerVibeMode(cfg)) && (!cfg.naiApiRef || !!(await resolveNaiAccess(cfg,true,signal)).secretId);
  for (const v of vibes) {
    signal?.throwIfAborted();
    if (native && dataById.has(v.id)) continue;
    const data = native ? await loadVibePayload(v) : await ensureVibeEncodedForActiveModel(v,cfg,()=>{illustTick.value++;},{signal});
    dataById.set(v.id,data);
  }
  if (!native && applyVibesToNaiParameters({}, {model:cfg.naiModel,vibes,dataById}).skipped.length)
    throw Error('Vibe 缺少当前模型所需的编码或原图，请检查参考图。');
  return {vibes,dataById,native,cachedOnly:native && cachedOnly};
}

async function prepareNaiReferences(parameters:Record<string,unknown>, cfg:GenerationConfig, assembled:AssembledPrompt, model:string, signal?:AbortSignal) {
  // 1) 精准参考（Precise Reference · V4.5 / V5 Full & Curated）：自动读取本幕出镜角色的参考图并按官方几何桶裁切打包
  const prCaps = naiPreciseRefCaps(model);
  const preparedPreciseRefs: Array<{ name: string; pngBase64: string }> = [];
  if (cfg.naiPreciseRefEnabled && prCaps.supported && prCaps.imageMode && assembled.refImages?.length) {
    for (const ref of assembled.refImages) {
      if (signal?.aborted) throw makeUserAbortError();
      try {
        const pngBase64 = await preparePreciseRefPngBase64FromSource(ref.imageUrl, prCaps.imageMode, signal, cfg.naiTransport);
        if (!pngBase64) throw new Error('参考图为空');
        preparedPreciseRefs.push({ name: ref.name, pngBase64 });
      } catch (err) {
        if (signal?.aborted || isAbortError(err)) throw err;
        throw new Error('NAI 第 ' + (preparedPreciseRefs.length + 1) + ' 张精准参考图读取失败，已停止生图。请检查图片地址、酒馆代理或改用本地图片。');
      }
    }
  }
  const prResult = preparedPreciseRefs.length > 0
    ? applyPreciseRefsToNaiParameters(parameters, {
        model,
        refType: cfg.naiPreciseRefType,
        preferSameOutfit: cfg.naiPreciseRefPreferOutfit,
        strength: cfg.naiPreciseRefStrength,
        fidelity: cfg.naiPreciseRefFidelity,
        preparedRefs: preparedPreciseRefs,
      })
    : { applied: [], pngBase64s: [] };

  if (cfg[strictScene] && cfg.naiPreciseRefEnabled && assembled.refImages?.length && !prResult.applied.length)
    throw Error('此线路不支持已选精准参考，已停止，未以纯文字代替。');
  if (prResult.skippedReason === 'unsupported_outfit') {
    toast('warning', '「仅锁定同款服装」仅 NAI V5 支持，V4.5 请切换为「仅锁定人物五官」，本次已跳过垫图。');
  }

  return prResult;
}

async function generateViaNovelAIStProxy(
  cfg: GenerationConfig,
  assembled: AssembledPrompt,
  seed: number,
  model: string,
  signal?: AbortSignal,
  secretId?: string,
  assertCurrent?: () => void,
  bundle?: VibeBundle,
): Promise<{ base64: string; mime: string; model: string; naiHistory: NaiGenerationRecord }> {
  const proxySupportsCharPartitions =
    assembled.characterPrompts.length > 0 ? await detectStProxySupportsCharacterPrompts() : true;
  // 若宿主为原版上游 SillyTavern（后端 /api/novelai/generate-image 不读取 characterPrompts 字段），自动回退发送含全部人物与微调词的 fullPrompt，杜绝人物分区词被静默丢弃！
  const effectiveBasePrompt = proxySupportsCharPartitions ? assembled.basePrompt : assembled.fullPrompt;
  const positioned = proxySupportsCharPartitions && usesCharacterPositions(assembled);
  const request = {
    prompt: effectiveBasePrompt,
    negative_prompt: assembled.negativePrompt,
    model,
    width: cfg.width,
    height: cfg.height,
    steps: isNaiV5Medium(model) ? 14 : cfg.steps,
    scale: cfg.cfgScale,
    sampler: resolveNaiSampler(model, cfg.sampler),
    seed,
    sm: cfg.naiSmea,
    sm_dyn: cfg.naiDyn,
    variety_boost: cfg.naiVarietyBoost,
    novel_url: buildNaiRootUrl(cfg.naiApiUrl),
    ...(secretId ? { secret_id: secretId } : {}),
    // Luker 收到数字坐标即开启定位，自动布局时必须省略。
    characterPrompts: assembled.characterPrompts.map((cp) => ({
      prompt: toNaiCharCaptionPrompt(cp.prompt, cfg.naiNaturalLanguage ? cp.nl : undefined),
      negativePrompt: isNaiV5Medium(model) ? '' : cp.negativePrompt,
      ...(positioned ? { center: cp.center } : {}),
    })),
  };
  const parameters:Record<string,unknown> = {
    cfg_rescale:isNaiV5Medium(model) ? 0 : cfg.naiCfgRescale ?? 0,
    noise_schedule:cfg.naiNoiseSchedule || 'karras',
  };
  const refs = await prepareNaiReferences(parameters,cfg,assembled,model,signal);
  if (refs.pngBase64s.length) {
    delete parameters.director_reference_images_cached;
    parameters.director_reference_images = refs.pngBase64s;
  }
  const styles = bundle && !refs.applied.length ? await lukerStyles(bundle, model, cfg.naiNormalizeVibeStrength !== false, signal) : undefined;
  const naiHistory = snapshotNaiRequest('proxy', model, {...request,...parameters,
    ...(styles && {reference_information_extracted_multiple:styles.references.map(r=>r.informationExtracted),
      normalize_reference_strength_multiple:cfg.naiNormalizeVibeStrength !== false})}, styles?.applied, bundle?.dataById, refs.applied);
  assertCurrent?.();
  const res = await requestNativeNai('生图', '/api/novelai/generate-image', {
    method: 'POST',
    headers: ctx().getRequestHeaders(),
    body: JSON.stringify(styles ? {...request,references:styles.references} : isNaiV5(model) || refs.applied.length ? {...request,parameters} : request),
  }, signal);
  if (cfg[strictScene] && res.status === 202) throw new ImageOrderPending();
  const payload = await res.text().catch(err => {
    if (signal?.aborted || isAbortError(err)) throw err;
    throw new NaiImageUnconfirmed();
  });
  if (cfg[strictScene] && payload.trimStart().startsWith('{')) {
    // Read only the state for this native host. Successful legacy delivery remains a raw image.
    extractGeneratedImageFromApiPayload(payload, { finalizedOnly:true });
  }
  const rawB64 = payload.trim().replace(/^data:image\/[^;]+;base64,/, '');
  if (!/^(iVBOR|\/9j\/|UklGR)/.test(rawB64)) throw new NaiImageUnconfirmed();
  return { base64: rawB64, mime: 'image/png', model, naiHistory };
}

async function generateViaNovelAIFull(
  cfg: GenerationConfig,
  assembled: AssembledPrompt,
  seed: number,
  model: string,
  vibeBundle?: { vibes: VibeItem[]; dataById: ReadonlyMap<string, NaiVibeData> },
  signal?: AbortSignal,
  assertCurrent?: () => void,
): Promise<{ base64: string; mime: string; model: string; naiHistory: NaiGenerationRecord }> {
  const token = cfg.naiApiKey.trim();
  if (!token && !usesAstraNai(cfg)) throw new Error('请在「星绘 › 生图接口」填写当前接入点的 NovelAI 密钥。');
  const endpointUrl = buildNaiEndpointUrl(cfg.naiApiUrl, 'generate-image');
  const v5 = isNaiV5(model);
  const v5Medium = isNaiV5Medium(model);
  const v4 = isNaiV4Family(model);
  const positioned = v4 && usesCharacterPositions(assembled);
  const sampler = resolveNaiSampler(model, cfg.sampler);
  const steps = v5Medium ? 14 : cfg.steps;
  const skipCfg = naiSkipCfgAboveSigma(cfg.width, cfg.height, model, cfg.naiVarietyBoost);

  const parameters: Record<string, unknown> = {
    params_version: v5 ? 4 : 3,
    width: cfg.width,
    height: cfg.height,
    scale: cfg.cfgScale,
    sampler,
    steps,
    n_samples: 1,
    ucPreset: 3,
    qualityToggle: true,
    dynamic_thresholding: false,
    controlnet_strength: 1,
    legacy: false,
    legacy_uc: false,
    add_original_image: true,
    cfg_rescale: v5Medium ? 0 : (cfg.naiCfgRescale ?? 0),
    noise_schedule: cfg.naiNoiseSchedule || 'karras',
    skip_cfg_above_sigma: skipCfg,
    legacy_v3_extend: false,
    seed,
    negative_prompt: assembled.negativePrompt,
    use_coords: positioned,
  };

  if (!v4) {
    parameters.sm = cfg.naiSmea;
    parameters.sm_dyn = cfg.naiDyn;
  } else {
    parameters.characterPrompts = [];
    parameters.v4_prompt = {
      caption: {
        base_caption: assembled.basePrompt,
        char_captions: assembled.characterPrompts.map((cp) => ({
          char_caption: toNaiCharCaptionPrompt(cp.prompt, cfg.naiNaturalLanguage ? cp.nl : undefined),
          centers: [cp.center],
        })),
      },
      use_coords: positioned,
      use_order: true,
    };
    parameters.v4_negative_prompt = {
      caption: {
        base_caption: assembled.negativePrompt,
        char_captions: assembled.characterPrompts.map((cp) => ({
          char_caption: v5Medium ? '' : cp.negativePrompt,
          centers: [cp.center],
        })),
      },
      legacy_uc: false,
    };
  }

  if (sampler === 'k_euler_ancestral') {
    parameters.deliberate_euler_ancestral_bug = false;
    parameters.prefer_brownian = true;
  }

  const prResult = await prepareNaiReferences(parameters,cfg,assembled,model,signal);
  // 2) Vibe 氛围参考：NovelAI 官方协议规定 V4.5 下精准参考与 Vibe 互斥（本图已挂精准参考时跳过 Vibe）
  const hasActivePreciseRefs = prResult.applied.length > 0;
  if (hasActivePreciseRefs && vibeBundle && vibeBundle.vibes.length > 0 && naiSupportsVibes(model)) {
    console.info('[StarPort] 本图已挂载 NAI 精准参考，按官方协议自动跳过互斥的 Vibe 编码');
  }
  const applied = !hasActivePreciseRefs && vibeBundle && vibeBundle.vibes.length > 0
    ? applyVibesToNaiParameters(parameters, {
      model,
      vibes: vibeBundle.vibes,
      dataById: vibeBundle.dataById,
      normalizeStrength: cfg.naiNormalizeVibeStrength !== false,
    }).applied
    : [];
  const body = { input: assembled.basePrompt, model, action: 'generate', parameters };
  const { base64, mime, route } = await requestNaiImage(
    ctx().extensionSettings, cfg, endpointUrl,
    direct => {
      assertCurrent?.();
      return naiGenerationBody(direct, body, prResult.pngBase64s, token);
    },
    signal, Boolean(cfg[strictScene]),
  );
  const naiHistory = snapshotNaiRequest(route === 'direct' ? 'direct' : 'proxy',
    model, parameters, applied, vibeBundle?.dataById, prResult.applied);
  return { base64, mime, model, naiHistory };
}

async function generateViaNovelAI(
  cfg: GenerationConfig,
  assembled: AssembledPrompt,
  seed: number,
  vibeBundle?: VibeBundle,
  signal?: AbortSignal,
): Promise<{ base64: string; mime: string; model: string; naiHistory: NaiGenerationRecord; naiSpend?: NaiGenerationSpend }> {
  const model = cfg.naiModel || 'nai-diffusion-4-5-full';
  if (cfg.naiTransport !== 'direct' && !usesAstraNai(cfg)) await waitForLukerCheck();
  signal?.throwIfAborted();
  const hasActiveVibes = Boolean(vibeBundle && vibeBundle.vibes.length > 0);
  const wantPreciseRef = Boolean(cfg.naiPreciseRefEnabled && assembled.refImages && assembled.refImages.length > 0);
  const canUsePreciseRef = wantPreciseRef && naiSupportsPreciseRef(model);
  if (wantPreciseRef && !naiSupportsPreciseRef(model)) {
    if (cfg[strictScene]) throw Error('此线路模型不支持已启用的精准参考，未发送。');
    toast(
      'info',
      isNaiV5Medium(model)
        ? '当前 NAI V5 Medium 极速档暂不支持精准参考垫图（需切 V5 Full / Curated 或 V4.5），本次已按文字锁脸出图。'
        : '当前所选 NovelAI 模型不支持精准参考垫图（需 V4.5 或 V5 Full / Curated），本次已按文字锁脸出图。',
    );
  }
  const full = (hasActiveVibes && !vibeBundle?.native) || (!lukerNaiV5.peek() && (canUsePreciseRef || isNaiV5(model)));
  const version = naiCredentialVersion(cfg.naiApiRef);
  const cachedVibe = !!vibeBundle?.cachedOnly && !full;
  const { cfg: connection, secretId, assertCurrent:assertNai } = await resolveNaiAccess(cfg, cachedVibe ? 'cachedVibe' : !full, signal, () => {
    const current = getIllustConfig();
    if (current.naiApiRef || current.naiApiKey !== cfg.naiApiKey || current.naiApiUrl !== cfg.naiApiUrl ||
        current.naiTransport !== cfg.naiTransport) throw Error('NAI 连接或密钥已变更，请重新选择后再试。');
  });
  const assertCurrent=()=>{cfg[strictScene]?.();assertNai();};
  assertCurrent();
  const hasKey = Boolean(connection.naiApiKey.trim());
  const native = naiNativeGeneration(cfg, full)
    && !(canUseLukerImageKey(cfg,cachedVibe) && cfg.naiApiKey.trim())
    && (!(canUsePreciseRef || isNaiV5(model)) || !cfg.naiApiKey.trim());
  if (!usesAstraNai(cfg) && !native && !hasKey && !secretId) throw new Error(naiKeyHint);
  const quotaBefore = await fetchNaiSubscriptionQuota(cfg, { timeoutMs: 2500 });
  assertCurrent();
  const generate = async () => {
    if (secretId || (native && await syncOfficialNaiSecret(cfg.naiApiKey, signal))) {
      try {
        return await generateViaNovelAIStProxy(connection, assembled, seed, model, signal, secretId, assertCurrent, vibeBundle);
      } catch (err) {
        if (!(err instanceof NativeNaiUnavailable) || !hasKey || signal?.aborted) throw err;
      }
    }
    if (vibeBundle?.native) {
      // A rejected native request can fall back only with a readable key.
      // Encode missing images inside the existing image gate, never queue behind ourselves.
      const dataById = new Map<string,NaiVibeData>();
      for (const v of vibeBundle.vibes) {
        assertCurrent();
        dataById.set(v.id,await ensureVibeEncodedForActiveModel(v,cfg,undefined,{signal,insideGate:true}));
      }
      assertCurrent();
      vibeBundle = {...vibeBundle,dataById,native:false};
    }
    return generateViaNovelAIFull(connection, assembled, seed, model, vibeBundle, signal, assertCurrent);
  };
  const imgRes = await generate();
  // Keep completed work even if the user changed a connection while it was running.
  if (version !== naiCredentialVersion(cfg.naiApiRef)) return imgRes;
  const quotaAfter = await fetchNaiSubscriptionQuota(cfg, { force: true, timeoutMs: 3000 });
  const naiSpend = computeNaiGenerationSpend(quotaBefore, quotaAfter);
  if (naiSpend && sameNaiAccount(cfg,getIllustConfig())) {
    naiLastSpend.value = naiSpend;
  }
  return {
    ...imgRes,
    ...(naiSpend ? { naiSpend } : {}),
  };
}

async function generateViaSdWebui(
  cfg: IllustConfig,
  assembled: AssembledPrompt,
  seed: number,
  signal?: AbortSignal,
  checkpoint?: string,
): Promise<{ base64: string; mime: string; model: string }> {
  const payload = {
    ...(checkpoint && { override_settings: { sd_model_checkpoint: checkpoint }, override_settings_restore_afterwards: true }),
    prompt: assembled.fullPrompt,
    negative_prompt: assembled.negativePrompt,
    width: cfg.width,
    height: cfg.height,
    steps: cfg.steps,
    cfg_scale: cfg.cfgScale,
    sampler_name: cfg.sampler || 'Euler a',
    scheduler: cfg.sdScheduler || 'Automatic',
    seed,
  };

  if (cfg.sdMode === 'st-proxy') {
    const res = await fetch('/api/sd/generate', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({
        url: trimSlash(cfg.sdApiUrl) || 'http://127.0.0.1:7860',
        auth: cfg.sdAuth,
        ...payload,
      }),
      signal,
    });
    if (!res.ok) throw new Error(`SD WebUI 代理请求失败（HTTP ${res.status}），请检查地址 ${cfg.sdApiUrl} 是否已启动并开启 --api`);
    const data = await res.json();
    const b64 = String(data?.images?.[0] ?? data?.data ?? '').replace(/^data:image\/[^;]+;base64,/, '');
    if (!b64) throw new Error('SD WebUI 未返回图像数据');
    return { base64: b64, mime: 'image/png', model: cfg.sdModel || 'SD WebUI' };
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cfg.sdAuth.trim()) headers.Authorization = `Basic ${btoa(cfg.sdAuth.trim())}`;
  const res = await fetchDirectApi(`${trimSlash(cfg.sdApiUrl)}/sdapi/v1/txt2img`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok) throw new Error(`SD WebUI 返回 HTTP ${res.status}`);
  const data = await res.json();
  const b64 = String(data?.images?.[0] ?? '').replace(/^data:image\/[^;]+;base64,/, '');
  if (!b64) throw new Error('SD WebUI 未返回图像');
  return { base64: b64, mime: 'image/png', model: cfg.sdModel || 'SD WebUI' };
}

async function generateViaComfyUI(
  cfg: IllustConfig,
  assembled: AssembledPrompt,
  seed: number,
  signal?: AbortSignal,
): Promise<{ base64: string; mime: string; model: string }> {
  const baseUrl = trimSlash(cfg.comfyApiUrl) || 'http://127.0.0.1:8188';
  const promptGraph = injectComfyWorkflowPlaceholders(cfg.comfyWorkflowJson, {
    prompt: assembled.fullPrompt,
    negative: assembled.negativePrompt,
    seed,
    width: cfg.width,
    height: cfg.height,
    steps: cfg.steps,
    cfg: cfg.cfgScale,
  });

  // 优先尝试走酒馆 /api/sd/comfy/generate 后端免跨域接口；若 404/不支持则回退浏览器轮询 ComfyUI API
  try {
    const proxyRes = await fetch('/api/sd/comfy/generate', {
      method: 'POST',
      headers: ctx().getRequestHeaders(),
      body: JSON.stringify({ url: baseUrl, prompt: JSON.stringify(promptGraph) }),
      signal,
    });
    if (proxyRes.ok) {
      const raw = (await proxyRes.text()).trim();
      if (raw && !raw.startsWith('{')) {
        return { base64: raw.replace(/^data:image\/[^;]+;base64,/, ''), mime: 'image/png', model: 'ComfyUI' };
      }
      try {
        const j = JSON.parse(raw);
        if (typeof j?.data === 'string') return { base64: j.data, mime: 'image/png', model: 'ComfyUI' };
      } catch { /* fallthrough */ }
    }
  } catch (e) {
    if (signal?.aborted || isAbortError(e)) throw e;
    /* fallthrough to direct ComfyUI API */
  }

  const submitRes = await fetch(`${baseUrl}/prompt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: promptGraph }),
    signal,
  });
  if (!submitRes.ok) {
    throw new Error(`无法连接 ComfyUI（HTTP ${submitRes.status}）。若本地直连受跨域拦截，请带 --enable-cors-header 启动 ComfyUI。`);
  }
  const { prompt_id: promptId } = await submitRes.json();
  if (!promptId) throw new Error('ComfyUI 未返回 prompt_id');

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (signal?.aborted) throw makeUserAbortError();
    await raceWithAbort(new Promise((r) => setTimeout(r, 1200)), signal);
    const histRes = await fetch(`${baseUrl}/history/${encodeURIComponent(promptId)}`, { signal });
    if (!histRes.ok) continue;
    const hist = await histRes.json();
    const outputs = hist?.[promptId]?.outputs;
    if (!outputs || typeof outputs !== 'object') continue;
    for (const nodeOut of Object.values(outputs) as Any[]) {
      const imgInfo = nodeOut?.images?.[0];
      if (imgInfo?.filename) {
        const q = new URLSearchParams({
          filename: String(imgInfo.filename),
          subfolder: String(imgInfo.subfolder ?? ''),
          type: String(imgInfo.type ?? 'output'),
        });
        const viewRes = await fetch(`${baseUrl}/view?${q.toString()}`, { signal });
        if (!viewRes.ok) throw new Error(`读取 ComfyUI 输出图片失败（HTTP ${viewRes.status}）`);
        const bytes = new Uint8Array(await viewRes.arrayBuffer());
        return { base64: uint8ToBase64(bytes), mime: 'image/png', model: 'ComfyUI' };
      }
    }
  }
  throw new Error('ComfyUI 生成超时（已等待 90 秒）');
}

/**
 * 从已启动的 ComfyUI 服务端拉取已安装的底模列表（同时检查 CheckpointLoaderSimple 与 UNETLoader）。
 */
export async function fetchComfyCheckpoints(rawUrl?: string): Promise<string[]> {
  const baseUrl = trimSlash(rawUrl ?? getIllustConfig().comfyApiUrl) || 'http://127.0.0.1:8188';
  const seen = new Set<string>();
  const out: string[] = [];
  for (const nodeClass of ['CheckpointLoaderSimple', 'UNETLoader']) {
    try {
      const res = await fetch(`${baseUrl}/object_info/${nodeClass}`);
      if (!res.ok) continue;
      const json: Any = await res.json();
      const inputReq = json?.[nodeClass]?.input?.required;
      const arr = Array.isArray(inputReq?.ckpt_name?.[0])
        ? inputReq.ckpt_name[0]
        : Array.isArray(inputReq?.unet_name?.[0])
          ? inputReq.unet_name[0]
          : [];
      for (const item of arr) {
        const s = String(item ?? '').trim();
        if (s && !seen.has(s)) {
          seen.add(s);
          out.push(s);
        }
      }
    } catch { /* ignore */ }
  }
  return out;
}

/**
 * 使用副 API（无副 API 时自动回退主聊天模型）分析复杂的非标 ComfyUI 自定义节点工作流并自动注入占位符。
 */
export async function autoLocateComfyPlaceholdersWithAI(rawJson: string): Promise<ComfyAutoLocateResult> {
  const { system, user } = buildComfyAiLocatorPrompt(rawJson);
  const reply = await callDirectorModel(system, user, undefined, {
    bypassPreset: true,
    channelChoiceId: 'auto-sub',
  });
  return applyComfyAiPlaceholderMapping(rawJson, reply);
}

// ------------------------------------------------ 生图导演独立 LLM 渠道（可保存多组、一键切换） ---

export type DirectorChannel = NonNullable<IllustConfig['directorChannels']>[number];

export function allDirectorChannels(): DirectorChannel[] {
  const list = getIllustConfig().directorChannels;
  return Array.isArray(list) ? list : [];
}

/** 从其他模块导入渠道。避免同名站点互相覆盖，文本工具单独选用时不切换全局导演。 */
export function importStudioChannel(draft: Parameters<typeof upsertDirectorChannel>[0], activate = true) {
  const channels = allDirectorChannels();
  // 重新选用同一个酒馆连接时，按来源更新其星绘副本，不再因改了模型或密钥生成同名 (2)。
  const linked = draft.vaultEntryId ? channels.filter(c=>c.vaultEntryId===draft.vaultEntryId) : [];
  const id = linked.length===1 ? linked[0].id : undefined;
  const base = draft.name.trim() || draft.model.trim() || '导演渠道';
  let name = base;
  const conflicts = (c:DirectorChannel) => c.id!==id && c.name===name && (
    c.url!==draft.url || c.model!==draft.model || c.key!==draft.key ||
    (draft.vaultEntryId && c.vaultEntryId!==draft.vaultEntryId)
  );
  for (let n=2; channels.some(conflicts); n++) name = base+' ('+n+')';
  const override = linked.length === 1 && draft.vaultRef && linked[0].vaultRef === draft.vaultRef ? linked[0].modelOverride : '';
  return upsertDirectorChannel({...draft,id,name,...(override ? {modelOverride:override, model:override} : {})}, activate);
}

/** 保存或更新一条导演 LLM 渠道，默认立即设为当前生效导演配置 */

export function upsertDirectorChannel(draft: {
  id?: string;
  vaultEntryId?: string;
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
}, activate = true): DirectorChannel {
  const url = draft.url.trim();
  if (!url) throw new Error('请先填写独立导演 Base URL');
  if (draft.customHeaders?.trim()) {
    parseCustomHeadersInput(draft.customHeaders, { strict: true });
  }
  if (draft.customBody?.trim()) {
    parseCustomBodyInput(draft.customBody, { strict: true });
  }
  const cleanName = draft.name.trim() || draft.model.trim() || '导演渠道';
  const list = allDirectorChannels();
  const byId = draft.id ? list.find((c) => c.id === draft.id) : undefined;
  const byName = !byId ? list.find((c) => c.name === cleanName) : undefined;
  const existing = byId ?? byName;
  const effort = String(draft.reasoningEffort ?? existing?.reasoningEffort ?? '').trim();
  const stream = typeof draft.stream === 'boolean' ? draft.stream : Boolean(existing?.stream);
  const temp = typeof draft.temperature === 'number' && Number.isFinite(draft.temperature)
    ? draft.temperature
    : existing?.temperature ?? 1.0;
  const changedTarget = existing && (existing.url !== url || existing.vaultRef !== draft.vaultRef);
  const customHeaders = draft.customHeaders !== undefined ? draft.customHeaders.trim() : (changedTarget ? '' : existing?.customHeaders ?? '');
  const customBody = draft.customBody !== undefined ? draft.customBody.trim() : (changedTarget ? '' : existing?.customBody ?? '');
  const mergeSystemUser =
    typeof draft.mergeSystemUser === 'boolean' ? draft.mergeSystemUser : Boolean(existing?.mergeSystemUser);
  const channel: DirectorChannel = {
    id: existing?.id ?? `dch_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    ...(draft.vaultEntryId ? {vaultEntryId:draft.vaultEntryId} : {}),
    ...(draft.vaultRef ? {vaultRef:draft.vaultRef, modelOverride:draft.modelOverride || ''} : {}),
    url,
    key: draft.vaultRef ? '' : draft.key.trim(),
    model: draft.model.trim(),
    reasoningEffort: effort,
    stream,
    temperature: temp,
    ...(customHeaders ? { customHeaders } : {}),
    ...(customBody ? { customBody } : {}),
    ...(mergeSystemUser ? { mergeSystemUser: true } : {}),
  };
  const next = existing ? list.map((c) => (c.id === existing.id ? channel : c)) : [...list, channel];
  if (!activate) {
    updateIllustConfig({directorChannels:next});
    return channel;
  }
  updateIllustConfig({
    directorChannels: next,
    activeDirectorChannelId: channel.id,
    directorSource: 'custom',
    directorApiRef: channel.vaultRef || '',
    directorModelOverride: channel.modelOverride || '',
    directorApiUrl: channel.url,
    directorApiKey: channel.key,
    directorModel: channel.model,
    directorReasoningEffort: effort,
    directorStream: stream,
    directorTemperature: temp,
    directorCustomHeaders: customHeaders,
    directorCustomBody: customBody,
    directorMergeSystemUser: mergeSystemUser,
  });
  return channel;
}

/**
 * Only called after the user explicitly asks to save this old/private channel
 * (including any entered credential) to the native library. Keep dch_* stable
 * for existing cards; a name match alone must never take over another binding.
 */
export async function saveDirectorToNative(draft: Parameters<typeof upsertDirectorChannel>[0], activate = true) {
  if (draft.vaultRef) {
    if (!sharedEntry(draft.vaultRef, 'director')) throw new Error(missingShared);
    // Dedicated model, headers and sampling are feature options, not edits to the shared profile.
    return upsertDirectorChannel(draft, activate);
  }
  const name = draft.name.trim() || draft.model.trim() || '导演渠道';
  const url = draft.url.trim();
  if (!sharedUrl({id:'',name,url,model:draft.model,group:'',source:'custom',apiKey:'',updatedAt:0}, 'director')) {
    throw new Error('请使用兼容聊天补全的副 API 地址。');
  }
  if (draft.customHeaders?.trim()) parseCustomHeadersInput(draft.customHeaders, {strict:true});
  if (draft.customBody?.trim()) parseCustomBodyInput(draft.customBody, {strict:true});
  const entry = await saveApiVaultEntry({name,url,model:draft.model,source:'custom',group:'',apiKey:draft.key});
  rememberSharedKey(entry, draft.key);
  const linked = {...draft, name:entry.name, url:entry.url, key:'', vaultRef:vaultRef(entry), vaultEntryId:entry.nativeProfileId};
  return draft.id ? upsertDirectorChannel(linked, activate) : importStudioChannel(linked, activate);
}

/** Only invoked via explicit batch import. Never infer shared identity from display names. */
export async function importBaiBaiChannelsToDirector(): Promise<{ count: number; first?: DirectorChannel; failed: number }> {
  const {apiChannels} = inspectBaiBaiSnapshot();
  const activeId = getIllustConfig().activeDirectorChannelId;
  let first: DirectorChannel | undefined;
  let failed = 0;
  for (const src of apiChannels) {
    try {
      const channel = await saveDirectorToNative({...src, id:undefined}, false);
      first ??= channel;
    } catch { failed++; }
  }
  const active = allDirectorChannels().find(c=>c.id === activeId);
  if (!active && first) applyDirectorChannel(first.id);
  return { count: apiChannels.length - failed, failed, first: active ?? first };
}

export function applyDirectorChannel(id: string): DirectorChannel | null {
  const ch = allDirectorChannels().find((c) => c.id === id);
  if (!ch) return null;
  updateIllustConfig({
    directorSource: 'custom',
    activeDirectorChannelId: ch.id,
    directorApiRef: ch.vaultRef || '',
    directorModelOverride: ch.modelOverride || '',
    directorApiUrl: ch.url,
    directorApiKey: ch.key,
    directorModel: ch.model,
    directorReasoningEffort: ch.reasoningEffort ?? '',
    directorStream: Boolean(ch.stream),
    directorTemperature: ch.temperature ?? 1.0,
    directorCustomHeaders: ch.customHeaders ?? '',
    directorCustomBody: ch.customBody ?? '',
    directorMergeSystemUser: Boolean(ch.mergeSystemUser),
  });
  return ch;
}

export function deleteDirectorChannel(id: string): void {
  const cfg = getIllustConfig();
  const next = allDirectorChannels().filter((c) => c.id !== id);
  if (cfg.activeDirectorChannelId !== id) {
    updateIllustConfig({directorChannels:next});
    return;
  }
  if (next[0]) {
    applyDirectorChannel(next[0].id);
    updateIllustConfig({directorChannels:next});
    return;
  }
  updateIllustConfig({
    directorChannels:next, activeDirectorChannelId:'', directorApiUrl:'', directorApiKey:'', directorModel:'',
    directorReasoningEffort:'', directorStream:false, directorCustomHeaders:'', directorCustomBody:'',directorMergeSystemUser:false,
  });
}

async function directorProbe(cfg: IllustConfig, draft?: { vaultRef?: string; url?: string; key?: string }, allowSecretId = true) {
  const ref = draft ? draft.vaultRef : cfg.directorApiRef;
  if (!ref) return { url:(draft?.url ?? cfg.directorApiUrl).trim(), key:draft?.key ?? cfg.directorApiKey };
  const {url, apiKey:key, entry} = await resolveSharedApi(ref,'director',allowSecretId);
  if (directorAddressChanged(draft?.url ?? cfg.directorApiUrl, url)) throw new Error('副 API 地址已变更，请重新打开后再试。');
  const {customSecretId, provider} = await subApiAuth({apiKey:key, vaultEntry:entry});
  return {url,key,customSecretId,provider};
}

/** 拉取导演渠道的模型列表（支持传入表单当前未保存的草稿 url/key 直接拉取） */
export async function fetchDirectorModels(override?: { url?: string; key?: string; vaultRef?: string }): Promise<string[]> {
  const cfg = getIllustConfig();
  const canUseServerSecret = typeof ctx()?.getRequestHeaders === 'function';
  const {url,key,customSecretId,provider} = await directorProbe(cfg, override, canUseServerSecret);
  if (!url) throw new Error('请先填写导演 Base URL');
  return fetchModelsFromEndpoint(url, key, provider ?? 'custom', undefined, customSecretId);
}

/** 用当前导演渠道（或正在编辑的表单草稿）发一句极短请求，确认地址、Key、模型都能用，并返回上游详细报错 */
export async function testDirectorConnection(override?: {
  vaultRef?: string;
  url?: string;
  key?: string;
  model?: string;
  customHeaders?: string;
  customBody?: string;
}): Promise<string> {
  const started = Date.now();
  const cfg = getIllustConfig();
  const {url,key,customSecretId,provider} = await directorProbe(cfg, override);
  const model = (override?.model ?? cfg.directorModel).trim() || 'gpt-4o-mini';
  if ((override || cfg.directorSource === 'custom') && url) {
    const customHeaders = parseCustomHeadersInput(override ? override.customHeaders : cfg.directorCustomHeaders, { strict: true });
    const customBody = parseCustomBodyInput(override ? override.customBody : cfg.directorCustomBody, { strict: true });
    const reply = await requestChatViaStProxy({
      rawUrl: url,
      apiKey: key,
      customSecretId, provider,
      model,
      temperature: 0.2,
      maxTokens: 512,
      ...(Object.keys(customHeaders).length > 0 ? { customHeaders } : {}),
      ...(Object.keys(customBody).length > 0 ? { customBody } : {}),
      messages: [
        { role: 'system', content: 'You are a connectivity check. Reply with exactly: OK' },
        { role: 'user', content: 'ping' },
      ],
    });
    const ms = Date.now() - started;
    return `${reply.trim().slice(0, 40) || '(空回复)'} · ${ms}ms`;
  }
  const reply = await callDirectorModel('You are a connectivity check. Reply with exactly: OK', 'ping', undefined, {
    bypassPreset: true,
    disableToolTransport: true,
  });
  const ms = Date.now() - started;
  return `${reply.trim().slice(0, 40) || '(空回复)'} · ${ms}ms`;
}

export function getDirectorTransport(): DirectorTransportConfig {
  return normalizeDirectorTransport(getIllustConfig().directorTransport);
}

export function updateDirectorTransport(
  updater: (prev: DirectorTransportConfig) => DirectorTransportConfig,
): DirectorTransportConfig {
  const prev = getDirectorTransport();
  const next = normalizeDirectorTransport(updater(prev));
  updateIllustConfig({ directorTransport: next });
  return next;
}

export function applyDirectorTransportPreset(
  tier: DirectorTransportPresetTier,
  enableNow = true,
): DirectorTransportConfig {
  const prev = getDirectorTransport();
  const next = createDirectorTransportPreset(tier, enableNow);
  next.mergeSystemUser = prev.mergeSystemUser;
  updateIllustConfig({ directorTransport: next });
  return next;
}

export function resetDirectorTransportToDefault(enableNow = false): DirectorTransportConfig {
  return applyDirectorTransportPreset('heavy', enableNow);
}

export function exportDirectorTransportToJsonFile(): void {
  const transport = getDirectorTransport();
  const blob = new Blob([JSON.stringify(transport, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `starport-director-tool-tail-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
}

export function importDirectorTransportFromJsonText(rawText: string): { kind: 'both' | 'tool' | 'tail' } {
  const parsed = parseImportedDirectorTransportJson(rawText);
  updateDirectorTransport((prev) => ({
    toolCall: parsed.toolCall ?? prev.toolCall,
    tailMessages: parsed.tailMessages ?? prev.tailMessages,
    mergeSystemUser:
      typeof parsed.mergeSystemUser === 'boolean' ? parsed.mergeSystemUser : prev.mergeSystemUser,
  }));
  return { kind: parsed.kind };
}

/** 一键只读同步智绘姬 (`st-chatu8`) 中已配置的 ToolCall、Tail 末尾消息及当前匹配渠道的附加头/附加体 */
export function syncDirectorTransportFromChatu8(): {
  syncedTool: boolean;
  syncedTail: boolean;
  syncedChannelExtras: boolean;
} {
  const c8 = inspectChatu8Snapshot();
  if (!c8.found) {
    throw new Error('未在当前酒馆设置中检测到智绘姬 (st-chatu8) 配置');
  }
  const cur = getDirectorTransport();
  const nextTool = c8.toolCallConfig ? { ...c8.toolCallConfig } : cur.toolCall;
  const nextTail = c8.tailMessagesConfig ? { ...c8.tailMessagesConfig } : cur.tailMessages;

  // 若用户在智绘姬中存有 Tool/Tail 结构但当时开关关着，点击主动同步时默认帮其点亮，省去再找开关
  if (c8.toolCallConfig && c8.toolCallConfig.fields.length > 0) {
    nextTool.enabled = true;
  }
  if (c8.tailMessagesConfig && c8.tailMessagesConfig.messages.length > 0) {
    nextTail.enabled = true;
  }

  const cfg = getIllustConfig();
  const matchedCh =
    c8.llmChannels.find(
      (ch) =>
        normalizeOpenAiBaseUrl(ch.url) === normalizeOpenAiBaseUrl(cfg.directorApiUrl) &&
        (!ch.model || !cfg.directorModel || ch.model === cfg.directorModel),
    ) ?? (cfg.directorApiUrl ? undefined : c8.llmChannels[0]);

  const hasExtras = Boolean(
    matchedCh && (matchedCh.customHeaders || matchedCh.customBody || matchedCh.mergeSystemUser),
  );

  updateIllustConfig({
    directorTransport: {
      toolCall: nextTool,
      tailMessages: nextTail,
      mergeSystemUser: matchedCh?.mergeSystemUser ? true : cur.mergeSystemUser,
    },
    ...(matchedCh?.customHeaders && !cfg.directorCustomHeaders?.trim()
      ? { directorCustomHeaders: matchedCh.customHeaders }
      : {}),
    ...(matchedCh?.customBody && !cfg.directorCustomBody?.trim()
      ? { directorCustomBody: matchedCh.customBody }
      : {}),
    ...(matchedCh?.mergeSystemUser ? { directorMergeSystemUser: true } : {}),
  });

  return {
    syncedTool: Boolean(c8.toolCallConfig),
    syncedTail: Boolean(c8.tailMessagesConfig),
    syncedChannelExtras: hasExtras,
  };
}

/** 用一段极简虚构样句完整跑通当前副 API 的「ToolCall 函数包裹 + Tail 末尾消息 + JSON 解包」实测 */
export async function testDirectorToolTransport(override?: {
  vaultRef?: string;
  url?: string;
  key?: string;
  model?: string;
  stream?: boolean;
  reasoningEffort?: string;
  customHeaders?: string;
  customBody?: string;
  mergeSystemUser?: boolean;
}): Promise<string> {
  const started = Date.now();
  const cfg = getIllustConfig();
  const transport = getDirectorTransport();
  const {url:rawUrl,key,customSecretId,provider} = await directorProbe(cfg, override);
  const url = normalizeOpenAiBaseUrl(rawUrl);
  if (!url) {
    throw new Error('请先切换到「独立导演 API」并填写有效的 Base URL 与模型名');
  }
  const model = (override?.model ?? cfg.directorModel).trim() || 'gpt-4o-mini';
  const useStream = typeof override?.stream === 'boolean' ? override.stream : Boolean(cfg.directorStream);
  const effort = override?.reasoningEffort ?? cfg.directorReasoningEffort;
  const customHeaders = parseCustomHeadersInput(override ? override.customHeaders : cfg.directorCustomHeaders, { strict: true });
  const customBody = parseCustomBodyInput(override ? override.customBody : cfg.directorCustomBody, { strict: true });
  const mergeSystemUser = Boolean(
    override?.mergeSystemUser ?? cfg.directorMergeSystemUser ?? transport.mergeSystemUser,
  );

  const effectiveTool = { ...transport.toolCall, enabled: true };
  const baseMsgs = [
    {
      role: 'system',
      content:
        '你是文学分镜 JSON 提取器。请先在 <thinking>...</thinking> 内做一句核对，再输出纯 JSON：{"scenes":[{"cast":"scenery","orientation":"landscape","anchorText":"窗外雨夜街灯","captionZh":"雨夜街灯","interactionTags":"wide shot","sceneTags":"rain, streetlamp, night"}]}',
    },
    {
      role: 'user',
      content: '待归档段落：窗外雨夜街灯在湿漉漉的石板路上映出暖黄光晕。',
    },
  ];
  const built = buildDirectorTransportRequest(
    baseMsgs,
    { ...transport, toolCall: effectiveTool },
    { mergeSystemUser, model, reasoningEffort: effort },
  );

  const reply = await requestChatViaStProxy({
    rawUrl: url,
    apiKey: key,
    customSecretId, provider,
    model,
    temperature: 0.4,
    maxTokens: 2048,
    reasoningEffort: effort,
    stream: useStream,
    messages: built.messages,
    tools: built.tools,
    toolChoice: built.toolChoice,
    toolCallConfig: built.toolCallConfig ?? effectiveTool,
    ...(Object.keys(customHeaders).length > 0 ? { customHeaders } : {}),
    ...(Object.keys(customBody).length > 0 ? { customBody } : {}),
  });

  const plans = parseDirectorPlans(reply, '窗外雨夜街灯在湿漉漉的石板路上映出暖黄光晕。', {
    minImages: 1,
    maxImages: 1,
  });
  const ms = Date.now() - started;
  return `工具 ${built.resolvedToolName || 'tool'} 解包成功（生成「${plans[0]?.captionZh || '分镜'}」）· ${ms}ms`;
}

export async function fetchOpenAiImageModels(rawUrl: string, apiKey: string, customSecretId?: string, provider = 'custom'): Promise<string[]> {
  const key = apiKey.trim();
  const secretId = String(customSecretId ?? '').trim();
  if (!key && !secretId) throw new Error('请先填写生图接口的 API Key');
  if (!key && secretId && !hasAstraRelay('models', provider)) await verifyApiSecretBinding('custom', secretId);
  const fallbackUrl = String(rawUrl || '').trim() || 'https://img.pipiwangcom.com/api/v1/images/generations';
  return fetchModelsFromEndpoint(fallbackUrl, key, hasAstraRelay('models', provider) ? provider : !key && secretId ? 'custom' : 'openai', undefined, !key ? secretId : undefined);
}

/** 记录当前会话中明确返回 404/405/501 不支持 `/images/edits` 垫图端点的网关，后续自动跳过免多余探测 */
const unsupportedEditsEndpoints = new Set<string>();
/** 记录当前会话已尝试过静默 AI 识图补齐五官文字的纯参考图 URL，避免重复请求 */
const attemptedSilentRefExtractUrls = new Set<string>();

const ILLUST_SECRET_LABEL = 'starport_oai_illust';
const ILLUST_SECRET_CACHE_KEY = 'starmap_oai_illust_secret_v1';
let cachedIllustSecret: { fp: string; id: string } | null = null;
let illustSecretSyncChain: Promise<string> = Promise.resolve('');
const stagedServerRefCache = new Map<string, string>();
let lukerChatImageRouteState: 'unknown' | 'supported' | 'unsupported' = 'unknown';

function isLukerServerHost(): boolean {
  if (lukerChatImageRouteState === 'supported') return true;
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.getElementById('luker_update_controls') ||
      document.querySelector('script[src*="luker-toast"], link[href*="luker-"]'),
  );
}

/**
 * 在酒馆服务端 `secrets.json` 的 `api_key_custom` 桶内注册一条带独立标签 `starport_oai_illust` 的 `secret_id`，
 * 并在写入后立即通过 `/api/secrets/rotate` 将玩家原本激活的主聊天自定义 Key 旋回原位，做到 100% 零串号零污染。
 */
async function ensureIsolatedIllustSecretId(
  apiKey: string,
  opts?: { forceRefresh?: boolean },
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) return '';
  const c = ctx();
  if (typeof c?.getRequestHeaders !== 'function') return '';
  const fp = fingerprintApiKey(cleanKey);

  const task = illustSecretSyncChain.then(async () => {
    if (!opts?.forceRefresh) {
      if (cachedIllustSecret && cachedIllustSecret.fp === fp && cachedIllustSecret.id) {
        return cachedIllustSecret.id;
      }
      try {
        const rawSaved = typeof localStorage !== 'undefined' ? localStorage.getItem(ILLUST_SECRET_CACHE_KEY) : null;
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved) as { fp?: string; id?: string };
          if (parsed?.fp === fp && typeof parsed.id === 'string' && parsed.id.trim()) {
            cachedIllustSecret = { fp, id: parsed.id.trim() };
            return cachedIllustSecret.id;
          }
        }
      } catch { /* ignore */ }
    }

    const headers = c.getRequestHeaders();
    let prevActiveId = '';
    const staleIds: string[] = [];
    try {
      const readRes = await fetch('/api/secrets/read', {
        method: 'POST',
        headers,
        body: JSON.stringify({}),
      });
      if (readRes.ok) {
        const state: Any = await readRes.json();
        const arr: Any[] = Array.isArray(state?.api_key_custom) ? state.api_key_custom : [];
        for (const item of arr) {
          const id = String(item?.id ?? '').trim();
          const label = String(item?.label ?? '').trim();
          if (!id) continue;
          if (label === ILLUST_SECRET_LABEL) {
            staleIds.push(id);
          } else if (item?.active && !prevActiveId) {
            prevActiveId = id;
          }
        }
      }
    } catch { /* ignore */ }

    let newId = '';
    try {
      const writeRes = await fetch('/api/secrets/write', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          key: 'api_key_custom',
          value: cleanKey,
          label: ILLUST_SECRET_LABEL,
        }),
      });
      if (!writeRes.ok) return '';
      const written: Any = await writeRes.json();
      newId = String(written?.id ?? '').trim();
    } catch {
      return '';
    }
    if (!newId) return '';

    for (const oldId of staleIds) {
      if (oldId === newId) continue;
      try {
        await fetch('/api/secrets/delete', {
          method: 'POST',
          headers,
          body: JSON.stringify({ key: 'api_key_custom', id: oldId }),
        });
      } catch { /* ignore */ }
    }

    if (prevActiveId && prevActiveId !== newId) {
      try {
        await fetch('/api/secrets/rotate', {
          method: 'POST',
          headers,
          body: JSON.stringify({ key: 'api_key_custom', id: prevActiveId }),
        });
      } catch { /* ignore */ }
    }

    cachedIllustSecret = { fp, id: newId };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(ILLUST_SECRET_CACHE_KEY, JSON.stringify(cachedIllustSecret));
      }
    } catch { /* ignore */ }
    return newId;
  });

  illustSecretSyncChain = task.catch(() => '');
  return task;
}

/**
 * 将已裁剪增强的角色面部参考图缓存上传至酒馆隐藏目录 `user/images/_ai_attachments/`（画廊自动隐藏该目录），
 * 供服务端 `/api/openai/generate-image` 与 `/api/sd/chat-image/generate` 的 `loadReferenceInputs` 直接读取垫图。
 */
async function stageRefsForServerDispatch(
  resolvedRefs: ReadonlyArray<{ name: string; dataUrl: string }>,
  signal?: AbortSignal,
): Promise<ServerManagedReferenceInput[]> {
  const c = ctx();
  if (typeof c?.getRequestHeaders !== 'function' || resolvedRefs.length === 0) return [];
  const out: ServerManagedReferenceInput[] = [];
  for (const r of resolvedRefs) {
    if (signal?.aborted) throw makeUserAbortError();
    const m = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([\s\S]+)$/.exec(r.dataUrl.trim());
    if (!m) continue;
    const mime = m[1].toLowerCase();
    const b64 = m[2].replace(/\s+/g, '');
    const ext = mime.includes('webp') ? 'webp' : mime.includes('png') ? 'png' : 'jpg';
    const fp = fingerprintApiKey(`${r.name}::${b64.length}::${b64.slice(0, 120)}::${b64.slice(-120)}`);
    let relPath = stagedServerRefCache.get(fp) || '';
    if (!relPath) {
      try {
        const upRes = await fetch('/api/images/upload', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          signal,
          body: JSON.stringify({
            image: b64,
            format: ext,
            ch_name: '_ai_attachments',
            filename: `starport_ref_${fp}`,
          }),
        });
        if (upRes.ok) {
          const data: Any = await upRes.json();
          relPath = String(data?.path ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
          if (relPath) stagedServerRefCache.set(fp, relPath);
        }
      } catch (e) {
        if (signal?.aborted || isAbortError(e)) throw e;
      }
    }
    if (relPath) {
      out.push({
        role: 'character',
        label: `${r.name} — strictly preserve exact face, eye shape/color, hair color, bangs/hairstyle, and signature marks`,
        imagePath: relPath,
      });
    }
  }
  return out;
}

function probeBrowserImageReachable(url: string, signal?: AbortSignal, timeoutMs = 12000): Promise<boolean> {
  if (typeof Image === 'undefined') return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const img = new Image();
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };
    const onAbort = () => finish(false);
    const timer = setTimeout(() => finish(false), timeoutMs);
    if (signal?.aborted) {
      finish(false);
      return;
    }
    signal?.addEventListener('abort', onAbort, { once: true });
    img.referrerPolicy = 'no-referrer';
    img.onload = () => finish(img.naturalWidth > 0);
    img.onerror = () => finish(false);
    img.src = url;
  });
}

/**
 * 当生图接口仅返回远程图床 URL 时：
 * 1) 优先尝试无 Referer 抓取二进制转存进酒馆本地 `user/images/<角色>/`（彻底防过期裂图且同步进入全角色相册）；
 * 2) 跨域受阻时尝试酒馆服务端 `/proxy/<url>` 代拉取；
 * 3) 若仍只能保留外链，先在浏览器实测 `<img>` 是否真能加载该图床；若因海外图床被墙、填了服务端内网图床或死链打不开，
 *    立即抛出清晰报错，绝不静默塞入灰底裂图卡片欺骗玩家以为生图成功。
 */
async function resolveRemoteGeneratedImageOrThrow(
  remoteUrl: string,
  model: string,
  signal?: AbortSignal,
): Promise<{ base64?: string; remoteUrl?: string; mime: string; model: string }> {
  const cleanUrl = String(remoteUrl ?? '').trim();
  if (!cleanUrl) throw new Error('生图接口未返回有效的图片地址');

  if (!isServerInternalEndpointUrl(cleanUrl)) {
    try {
      const imgRes = await fetch(cleanUrl, { signal, referrerPolicy: 'no-referrer' });
      if (imgRes.ok) {
        const ct = imgRes.headers.get('content-type') || 'image/png';
        if (!ct || ct.startsWith('image/') || ct.includes('octet-stream')) {
          const bytes = new Uint8Array(await imgRes.arrayBuffer());
          if (bytes.length > 64) {
            return { base64: uint8ToBase64(bytes), mime: ct.startsWith('image/') ? ct : 'image/png', model };
          }
        }
      }
    } catch (e) {
      if (signal?.aborted || isAbortError(e)) throw e;
    }
  }

  try {
    if (await proxyLoginConflict()) throw new Error('酒馆登录方式与通用代理冲突');
    const proxyRes = await fetch(`/proxy/${encodeURIComponent(cleanUrl)}`, { signal });
    if (proxyRes.ok) {
      const ct = proxyRes.headers.get('content-type') || '';
      if (ct.startsWith('image/') || ct.includes('octet-stream')) {
        const bytes = new Uint8Array(await proxyRes.arrayBuffer());
        if (bytes.length > 64) {
          return { base64: uint8ToBase64(bytes), mime: ct.startsWith('image/') ? ct : 'image/png', model };
        }
      }
    }
  } catch (e) {
    if (signal?.aborted || isAbortError(e)) throw e;
  }

  if (signal?.aborted) throw makeUserAbortError();
  let hostLabel = cleanUrl.slice(0, 48);
  try {
    hostLabel = new URL(cleanUrl).host || hostLabel;
  } catch { /* ignore */ }

  if (isServerInternalEndpointUrl(cleanUrl)) {
    throw new Error(
      `生图接口返回了仅服务端内网可达的图片地址（${hostLabel}），手机/浏览器无法直接加载该内网图床。请在「星绘 › ① 生图接口」将返回格式切换为「Base64 (b64_json)」，或让生图网关直接返回 Base64 数据。`,
    );
  }

  const reachable = await probeBrowserImageReachable(cleanUrl, signal, 12000);
  if (!reachable) {
    if (signal?.aborted) throw makeUserAbortError();
    throw new Error(
      `生图接口虽已出图，但返回的外链图床（${hostLabel}）在当前设备网络无法打开（常见于海外图床被墙或临时链接失效）。请在「星绘 › ① 生图接口」将返回格式切换为「Base64 (b64_json)」或开启代理后重试。`,
    );
  }

  return { remoteUrl: cleanUrl, mime: 'image/png', model };
}

async function imageCredentials(cfg: GenerationConfig, signal?: AbortSignal) {
  if (!cfg.oaiApiRef) return {cfg, secretId:'', provider:'custom'};
  const allowServerSecret = Boolean(typeof ctx()?.getRequestHeaders === 'function' && isLukerServerHost());
  const {url, apiKey, entry, temporary} = await resolveSharedApi(cfg.oaiApiRef, 'image', allowServerSecret, signal);
  if (cfg[strictScene] && url !== cfg.oaiApiUrl) throw Error('线路地址已变更，未发送。');
  // Luker 可直接读已有的 custom secret。临时输入和其它类型不写进酒馆密钥槽。
  const relay = hasAstraRelay('image', entry.source);
  const secretId = !temporary && (relay || entry.source === 'custom') && !apiKey ? entry.secretId || '' : '';
  if (!apiKey && secretId && !relay) await verifyApiSecretBinding('custom', secretId);
  return {cfg:{...cfg, oaiApiUrl:url, oaiApiKey:apiKey}, secretId, provider:entry.source};
}

async function generateViaOpenAIImage(
  cfg: GenerationConfig,
  assembled: AssembledPrompt,
  seed: number,
  sizeStr = `${cfg.width}x${cfg.height}`,
  signal?: AbortSignal,
): Promise<{ base64?: string; remoteUrl?: string; mime: string; model: string }> {
  const strict = !!cfg[strictScene];
  const check=cfg[strictScene];
  const response=async (pending:Promise<Response>) => {
    const res=await pending;
    if (strict && res.status===202) throw new ImageOrderPending();
    return res;
  };
  const send:typeof fetch=(...args)=>{check?.();return response(fetch(...args));};
  const direct:typeof fetchDirectApi=(...args)=>{check?.();return response(fetchDirectApi(...args));};
  const bridge:typeof astraRelay=(...args)=>{check?.();return response(astraRelay(...args));};
  const noRefs = () => Error('此线路未能保留已启用的锁脸参考图，已停止；不会改为纯文本或重新扣费。');
  const credentials = await imageCredentials(cfg, signal);
  cfg = credentials.cfg;
  const key = cfg.oaiApiKey.trim();
  const serverSecretId = credentials.secretId.trim();
  const relay = hasAstraRelay('image', credentials.provider);
  const imageAuth = { provider: credentials.provider, apiKey: key || undefined, secretId: serverSecretId || undefined };
  if (!key && !serverSecretId) throw new Error('请先在「星航台 › 剧情生图」填写 GPT / OpenAI 生图接口的 API Key');
  const model = cfg.oaiModel.trim() || 'image-2';
  const protocol = resolveOpenAiProtocol(cfg.oaiApiUrl, model, cfg.oaiProtocol);
  const endpoint = buildOpenAiImageEndpointUrl(cfg.oaiApiUrl, protocol);
  const serverApiBaseUrl = normalizeServerImageApiBaseUrl(cfg.oaiApiUrl) || 'https://api.openai.com/v1';
  const c = ctx();
  const hasStServer = typeof c?.getRequestHeaders === 'function';
  const isInternalUrl = isServerInternalEndpointUrl(cfg.oaiApiUrl);

  const textPromptForChat = `Please generate an illustration based on the following scene description. Output the generated image directly without extra commentary:\n\n${assembled.fullPrompt}\n\nTarget aspect size: ${sizeStr}`;

  // 开启「附带角色库参考图真垫图锁脸」且本幕出镜角色绑有参考图时，统一提取 1024px 面部五官高清增强参考图（同时服务于 chat 与 images/edits 双协议）
  const resolvedRefs: Array<{ name: string; dataUrl: string }> = [];
  if (
    cfg.oaiSendRefImages !== false &&
    Array.isArray(assembled.refImages) &&
    assembled.refImages.length > 0
  ) {
    for (const ref of assembled.refImages.slice(0, 3)) {
      if (signal?.aborted) throw makeUserAbortError();
      const dataUrl = await resolveRefImageToDataUrl(ref.imageUrl, 1024, { enhanceFaceDetail: true });
      if (!dataUrl && strict) throw noRefs();
      if (dataUrl) resolvedRefs.push({ name: ref.name, dataUrl });
    }
  }

  const refPoseLockNote =
    resolvedRefs.length > 0
      ? `Generate a brand-new illustration for the scene below. Keep each referenced character's facial identity, eye color/shape, and hairstyle 100% consistent with their Reference Portrait, while freely re-posing them into the new camera angle, expression, and scene lighting (do NOT copy the static standing pose or background of the reference portrait). Output the generated image directly without extra commentary:\n\n${assembled.fullPrompt}\n\nTarget aspect size: ${sizeStr}`
      : textPromptForChat;

  let multimodalReqBody: Record<string, unknown> | null = null;
  if (protocol === 'chat' && resolvedRefs.length > 0) {
    const contentParts: Array<Record<string, unknown>> = [];
    resolvedRefs.forEach((r, idx) => {
      contentParts.push({
        type: 'text',
        text: `[Reference Portrait #${idx + 1} for "${r.name}" — MANDATORY FACE & HAIR LOCK: strictly replicate this character's exact facial structure, eye shape/color, hair color, bangs/hairstyle silhouette, and signature marks from this reference portrait (if the reference shows a close-up on the left and full figure on the right, both depict "${r.name}")]:`,
      });
      contentParts.push({
        type: 'image_url',
        image_url: { url: r.dataUrl },
      });
    });
    contentParts.push({
      type: 'text',
      text: refPoseLockNote,
    });
    multimodalReqBody = {
      model,
      stream: false,
      messages: [{ role: 'user', content: contentParts }],
    };
  }

  // =========================================================================
  // A) 对话式生图协议 (/chat/completions)：100% 优先走酒馆 / Luker 服务端代转发
  //    - 彻底兼容 CPA 等服务端本机/Docker 内网地址（如 http://127.0.0.1:8317/v1）；
  //    - 在 Luker 服务端优先走 `/api/sd/chat-image/generate`，由服务端直接拉取外链图片并转回 Base64 落盘入画廊。
  // =========================================================================
  if (protocol === 'chat') {
    if (!relay && hasStServer && lukerChatImageRouteState !== 'unsupported') {
      let secretId = cfg.oaiApiRef ? credentials.secretId : await ensureIsolatedIllustSecretId(key);
      if (secretId) {
        const serverRefs = resolvedRefs.length > 0 ? await stageRefsForServerDispatch(resolvedRefs, signal) : [];
        if (strict && serverRefs.length !== resolvedRefs.length) throw noRefs();
        const callLukerChatImage = async (sid: string, refs: readonly ServerManagedReferenceInput[]) => {
          const r = await send('/api/sd/chat-image/generate', {
            method: 'POST',
            headers: c.getRequestHeaders(),
            signal,
            body: JSON.stringify(
              buildLukerChatImageDispatchBody({
                prompt: refs.length > 0 ? refPoseLockNote : textPromptForChat,
                model,
                apiUrl: serverApiBaseUrl,
                secretId: sid,
                sizeStr,
                references: refs,
              }),
            ),
          });
          return { res: r, text: await r.text() };
        };

        let { res: lkRes, text: lkRaw } = await callLukerChatImage(secretId, serverRefs);
        if (lkRes.status === 404 && /Cannot POST \/api\/sd\/chat-image\/generate/i.test(lkRaw)) {
          lukerChatImageRouteState = 'unsupported';
        } else {
          lukerChatImageRouteState = 'supported';
          if (!cfg.oaiApiRef && !lkRes.ok && isMissingSecretIdError(lkRes.status, lkRaw)) {
            secretId = await ensureIsolatedIllustSecretId(key, { forceRefresh: true });
            if (secretId) {
              ({ res: lkRes, text: lkRaw } = await callLukerChatImage(secretId, serverRefs));
            }
          }
          if (!strict && !lkRes.ok && serverRefs.length > 0 && (lkRes.status === 400 || lkRes.status === 415 || lkRes.status === 422)) {
            console.info(`[StarPort] 对话生图接口不支持参考图输入 (HTTP ${lkRes.status})，1.2s 后自动回退纯文本五官硬锁脸重试`);
            await raceWithAbort(new Promise((r) => setTimeout(r, 1200)), signal);
            ({ res: lkRes, text: lkRaw } = await callLukerChatImage(secretId, []));
          }
          if (!lkRes.ok) {
            throw new IllustHttpError(
              `生图接口返回 HTTP ${lkRes.status}${lkRaw ? `：${lkRaw.slice(0, 200)}` : ''}`,
              lkRes.status,
              parseRetryHintMs(lkRes.headers.get('retry-after'), lkRaw),
            );
          }
          const lkExt = extractGeneratedImageFromApiPayload(lkRaw, { finalizedOnly:strict, lukerNativeImage:true });
          if (lkExt?.base64) return { base64: lkExt.base64, mime: lkExt.mime || 'image/png', model };
          if (lkExt?.url) return resolveRemoteGeneratedImageOrThrow(lkExt.url, model, signal);
          throw new Error(`生图接口未返回可识别的图片数据（${lkRaw.slice(0, 140)}）`);
        }
      }
    }

    const textOnlyChatBody = {
      model,
      stream: false,
      messages: [{ role: 'user', content: textPromptForChat }],
    };
    const initialChatPayload = multimodalReqBody ?? textOnlyChatBody;

    const postChatServerFirst = async (payload: Record<string, unknown>) => {
      if (relay) {
        const res = await bridge('image', { ...imageAuth, apiUrl: endpoint, mode: 'chat', payload }, signal);
        return { res, text: await res.text() };
      }
      if (hasStServer) {
        const proxyBody = !key && serverSecretId
          ? {
              chat_completion_source: 'custom',
              custom_url: serverApiBaseUrl,
              secret_id: serverSecretId,
              tool_choice: 'none',
              ...payload,
            }
          : {
              chat_completion_source: 'openai',
              reverse_proxy: serverApiBaseUrl,
              proxy_password: key,
              tool_choice: 'none',
              ...payload,
            };
        const proxyRes = await send('/api/backends/chat-completions/generate', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          body: JSON.stringify(proxyBody),
          signal,
        });
        const proxyText = await proxyRes.text();
        if (!(proxyRes.status === 404 && /Cannot POST \/api\/backends\/chat-completions\/generate/i.test(proxyText))) {
          return { res: proxyRes, text: proxyText };
        }
      }
      if (!key) {
        throw new Error('此副 API 的密钥不可读取，请重新选择并补填密钥或更换连接。');
      }
      if (isInternalUrl) {
        throw new Error(
          `当前生图接口地址（${cfg.oaiApiUrl}）为服务端本机/内网地址（如 CPA），无法从浏览器直接连接，且未检测到可用的酒馆服务端转发通道。`,
        );
      }
      const directRes = await direct(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal,
      });
      return { res: directRes, text: await directRes.text() };
    };

    let { res, text: rawText } = await postChatServerFirst(initialChatPayload);
    if (!strict && !res.ok && multimodalReqBody && (res.status === 400 || res.status === 415 || res.status === 422)) {
      console.info(`[StarPort] 对话生图接口不支持参考图输入 (HTTP ${res.status})，1.4s 后自动回退纯文本五官硬锁脸重试`);
      await raceWithAbort(new Promise((r) => setTimeout(r, 1400)), signal);
      ({ res, text: rawText } = await postChatServerFirst(textOnlyChatBody));
    }
    if (!res.ok) {
      throw new IllustHttpError(
        `生图接口返回 HTTP ${res.status}${rawText ? `：${rawText.slice(0, 200)}` : ''}`,
        res.status,
        parseRetryHintMs(res.headers.get('retry-after'), rawText),
      );
    }
    const extracted = extractGeneratedImageFromApiPayload(rawText, { finalizedOnly:strict });
    if (!extracted) {
      throw new Error(`生图接口未返回可识别的图片数据（${rawText.slice(0, 140)}）`);
    }
    if (extracted.base64) {
      return { base64: extracted.base64, mime: extracted.mime || 'image/png', model };
    }
    return resolveRemoteGeneratedImageOrThrow(String(extracted.url ?? ''), model, signal);
  }

  // =========================================================================
  // B) 标准图像生成协议 (/images/generations & /images/edits)
  //    - 在 Luker 服务端优先走 `/api/openai/generate-image`（服务端代连 CPA / 中转，并在服务端自动把外链 url 下载转成 b64_json 返回）；
  //    - 在原版酒馆或纯前端环境下保留浏览器 `/images/edits` -> `/images/generations` 与 `/proxy/` 兜底。
  // =========================================================================
  const isDalleLegacy = /^dall-e-[23]$/i.test(model);
  if (strict && resolvedRefs.length && isDalleLegacy) throw noRefs();
  const editsEndpoint = buildOpenAiImageEditsEndpointUrl(cfg.oaiApiUrl);
  const editsCacheKey = `${editsEndpoint}::${model.toLowerCase()}`;
  const reqBody = buildOpenAiImagesRequestBody({
    model,
    prompt: assembled.fullPrompt,
    size: sizeStr,
    seed,
    quality: cfg.oaiQuality,
    resolution: cfg.oaiResolution,
    responseFormat: cfg.oaiResponseFormat,
  });

  const panelMapDesc =
    resolvedRefs.length === 1
      ? `[ATTACHED CHARACTER REFERENCE PORTRAIT = "${resolvedRefs[0].name}": Strictly preserve this character's exact face, eye shape/color, hair color, bangs/hairstyle, and signature marks from the attached reference image, while re-posing naturally into the new scene below (do NOT copy the static standing pose or background of the reference card).]`
      : resolvedRefs.length > 1
        ? `[ATTACHED MULTI-CHARACTER REFERENCE SHEET (${resolvedRefs.length} equal columns from left to right: ${resolvedRefs
            .map((r, idx) => `Column #${idx + 1} = "${r.name}"`)
            .join('; ')}): Strictly preserve each character's exact face, eye color/shape, hair color, and hairstyle from their assigned column while composing a brand-new unified scene below (do NOT render a split reference sheet in the output).]`
        : '';

  if (!relay && hasStServer && isLukerServerHost()) {
    let secretId = cfg.oaiApiRef ? credentials.secretId : await ensureIsolatedIllustSecretId(key);
    if (secretId) {
      const wantServerEdits = resolvedRefs.length > 0 && !isDalleLegacy && !unsupportedEditsEndpoints.has(editsCacheKey);
      const serverRefs = wantServerEdits ? await stageRefsForServerDispatch(resolvedRefs, signal) : [];

      if (strict && serverRefs.length !== resolvedRefs.length) throw noRefs();
      const postLukerOpenAiImages = async (
        sid: string,
        bodyPayload: Record<string, unknown>,
        refs: readonly ServerManagedReferenceInput[],
      ) => {
        const effectivePayload =
          refs.length > 0 && panelMapDesc
            ? { ...bodyPayload, prompt: `${panelMapDesc}\n\n${assembled.fullPrompt}` }
            : bodyPayload;
        const r = await send('/api/openai/generate-image', {
          method: 'POST',
          headers: c.getRequestHeaders(),
          signal,
          body: JSON.stringify(
            buildLukerOpenAiImagesDispatchBody(effectivePayload, {
              apiUrl: serverApiBaseUrl,
              secretId: sid,
              references: refs,
            }),
          ),
        });
        return { res: r, text: await r.text() };
      };

      let { res: srvRes, text: srvRaw } = await postLukerOpenAiImages(secretId, reqBody, serverRefs);
      if (!cfg.oaiApiRef && !srvRes.ok && isMissingSecretIdError(srvRes.status, srvRaw)) {
        secretId = await ensureIsolatedIllustSecretId(key, { forceRefresh: true });
        if (secretId) {
          ({ res: srvRes, text: srvRaw } = await postLukerOpenAiImages(secretId, reqBody, serverRefs));
        }
      }

      if (strict && serverRefs.length && [405,501].includes(srvRes.status)) unsupportedEditsEndpoints.add(editsCacheKey);
      if (
        !strict && !srvRes.ok &&
        serverRefs.length > 0 &&
        srvRes.status !== 401 &&
        srvRes.status !== 402 &&
        srvRes.status !== 403 &&
        srvRes.status !== 429 &&
        !/safety|moderation|content[_ -]?policy|nsfw|blocked|insufficient|quota|balance|credit/i.test(srvRaw)
      ) {
        if (srvRes.status === 404 || srvRes.status === 405 || srvRes.status === 501) {
          unsupportedEditsEndpoints.add(editsCacheKey);
        }
        console.info(`[StarPort] 当前网关 /images/edits 未接受服务端垫图请求 (HTTP ${srvRes.status})，1.2s 后自动回退 /images/generations 文字硬锁脸`);
        await raceWithAbort(new Promise((r) => setTimeout(r, 1200)), signal);
        ({ res: srvRes, text: srvRaw } = await postLukerOpenAiImages(secretId, reqBody, []));
      }

      if (!srvRes.ok) {
        const fallbackBody = buildFallbackMinimalImagesBody(reqBody, srvRes.status, srvRaw);
        if (!strict && fallbackBody) {
          console.info(`[StarPort] 生图接口返回 HTTP ${srvRes.status}，1.2s 后剥离可选画质参数回退最简请求重试`);
          await raceWithAbort(new Promise((r) => setTimeout(r, 1200)), signal);
          ({ res: srvRes, text: srvRaw } = await postLukerOpenAiImages(secretId, fallbackBody, []));
        }
      }

      if (!srvRes.ok) {
        throw new IllustHttpError(
          `生图接口返回 HTTP ${srvRes.status}${srvRaw ? `：${srvRaw.slice(0, 200)}` : ''}`,
          srvRes.status,
          parseRetryHintMs(srvRes.headers.get('retry-after'), srvRaw),
        );
      }

      const srvExt = extractGeneratedImageFromApiPayload(srvRaw, { finalizedOnly:strict });
      if (!srvExt) {
        throw new Error(`生图接口未返回可识别的图片数据（${srvRaw.slice(0, 140)}）`);
      }
      if (srvExt.base64) {
        return { base64: srvExt.base64, mime: srvExt.mime || 'image/png', model };
      }
      return resolveRemoteGeneratedImageOrThrow(String(srvExt.url ?? ''), model, signal);
    }
  }

  // 非 Luker 环境下的标准图像接口（支持服务端 /proxy/ 代转发内网/跨域请求 + 浏览器直连）
  if (!key && !relay) {
    throw new Error('此副 API 的密钥不可读取，请重新选择并补填密钥或更换连接。');
  }
  if (resolvedRefs.length > 0 && !isDalleLegacy && (relay || !isInternalUrl)) {
    if (!unsupportedEditsEndpoints.has(editsCacheKey)) {
      const refBlob = await buildCompositeRefSheetBlob(resolvedRefs, 1280);
      if (refBlob) {
        const form = new FormData();
        form.append('model', model);
        form.append('prompt', `${panelMapDesc}\n\n${assembled.fullPrompt}`);
        form.append('n', '1');
        form.append('size', sizeStr);
        const q = String(cfg.oaiQuality ?? '').trim();
        if (q && q !== 'none' && /^gpt-image-1/i.test(model)) {
          form.append('quality', /^1k$/i.test(q) ? 'medium' : /^\d+k$/i.test(q) ? 'high' : q);
        }
        form.append('image', refBlob, 'character_reference.jpg');

        let editsHttpResponded = false;
        try {
          const editsRes = relay ? await bridge('image', { ...imageAuth, apiUrl: editsEndpoint, payload: form }, signal) : await direct(editsEndpoint, {
            method: 'POST',
            headers: { Authorization: `Bearer ${key}` },
            body: form,
            signal,
          });
          editsHttpResponded = true;
          const editsRaw = await editsRes.text();
          if (editsRes.ok) {
            const editsExtracted = extractGeneratedImageFromApiPayload(editsRaw, { finalizedOnly:strict });
            if (editsExtracted?.base64) {
              return { base64: editsExtracted.base64, mime: editsExtracted.mime || 'image/png', model };
            }
            if (editsExtracted?.url) {
              return resolveRemoteGeneratedImageOrThrow(String(editsExtracted.url), model, signal);
            }
          } else if (editsRes.status === 404 || editsRes.status === 405 || editsRes.status === 501) {
            unsupportedEditsEndpoints.add(editsCacheKey);
          } else if (relay || editsRes.status === 401 || editsRes.status === 402 || editsRes.status === 403 || editsRes.status === 429) {
            throw new IllustHttpError(
              `生图垫图接口返回 HTTP ${editsRes.status}${editsRaw ? `：${editsRaw.slice(0, 200)}` : ''}`,
              editsRes.status,
              parseRetryHintMs(editsRes.headers.get('retry-after'), editsRaw),
            );
          }
          if (strict) throw noRefs();
          console.info(`[StarPort] 当前网关 /images/edits 未接受垫图请求 (HTTP ${editsRes.status})，自动无感回退 /images/generations 文字硬锁脸`);
        } catch (err) {
          if (strict || relay || signal?.aborted || isAbortError(err) || err instanceof IllustHttpError) throw err;
          console.info('[StarPort] 当前网关 /images/edits 跨域或未开放，自动无感回退 /images/generations 文字硬锁脸');
        }
        if (editsHttpResponded) {
          await raceWithAbort(new Promise((r) => setTimeout(r, 1200)), signal);
        }
      }
    }
  }

  if (strict && resolvedRefs.length) throw noRefs();
  const postImagesBody = async (payload: Record<string, unknown>) => {
    if (relay) {
      const res = await bridge('image', { ...imageAuth, apiUrl: endpoint, payload }, signal);
      return { res, text: await res.text() };
    }
    const reqInit: RequestInit = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal,
    };

    if (!isInternalUrl) {
      try {
        const r = await direct(endpoint, reqInit);
        return { res: r, text: await r.text() };
      } catch (err) {
        if (strict || signal?.aborted || isAbortError(err)) throw err;
      }
    }

    // 内网地址（如 CPA 127.0.0.1:8317）或跨域拦截时尝试酒馆服务端 `/proxy/` 转发
    if (hasStServer && !await proxyLoginConflict()) {
      try {
        const proxyRes = await send(`/proxy/${encodeURIComponent(endpoint)}`, reqInit);
        const proxyTxt = await proxyRes.text();
        if (strict || !/CORS proxy is disabled/i.test(proxyTxt) && proxyRes.status !== 404) {
          return { res: proxyRes, text: proxyTxt };
        }
      } catch (err) {
        if (strict || signal?.aborted || isAbortError(err)) throw err;
      }
    }

    if (isInternalUrl) {
      throw new Error('无法连接酒馆所在的生图服务。请检查站点地址，或在生图接口中选择「对话生图」。');
    }

    const r = await direct(endpoint, reqInit);
    return { res: r, text: await r.text() };
  };

  let { res, text: rawText } = await postImagesBody(reqBody);
  if (!res.ok) {
    const fallbackBody = buildFallbackMinimalImagesBody(reqBody, res.status, rawText);
    if (!strict && fallbackBody) {
      console.info(`[StarPort] 生图接口返回 HTTP ${res.status}，1.4s 后剥离可选画质参数回退最简请求重试`);
      await raceWithAbort(new Promise((r) => setTimeout(r, 1400)), signal);
      ({ res, text: rawText } = await postImagesBody(fallbackBody));
    }
  }

  if (!res.ok) {
    throw new IllustHttpError(
      `生图接口返回 HTTP ${res.status}${rawText ? `：${rawText.slice(0, 200)}` : ''}`,
      res.status,
      parseRetryHintMs(res.headers.get('retry-after'), rawText),
    );
  }
  const extracted = extractGeneratedImageFromApiPayload(rawText, { finalizedOnly:strict });
  if (!extracted) {
    throw new Error(`生图接口未返回可识别的图片数据（${rawText.slice(0, 140)}）`);
  }
  if (extracted.base64) {
    return { base64: extracted.base64, mime: extracted.mime || 'image/png', model };
  }
  return resolveRemoteGeneratedImageOrThrow(String(extracted.url ?? ''), model, signal);
}

/** 将生成的 Base64 图像存进酒馆 `user/images/<角色名>/`，避免撑大聊天 JSONL 文件 */
async function persistGeneratedImage(base64: string | undefined, remoteUrl: string | undefined, mime: string, originalOwner?: string): Promise<string> {
  if (!base64) return remoteUrl || '';
  const c = ctx();
  const ext = mime.includes('webp') ? 'webp' : mime.includes('jpeg') ? 'jpg' : 'png';
  const owner = originalOwner ?? (c.groupId ? String(c.groupId) : String(currentCharacter()?.name ?? 'starmap'));
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const filename = `illust_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}_${Math.floor(Math.random() * 1000)}`;

  try {
    const res = await fetch('/api/images/upload', {
      method: 'POST',
      headers: c.getRequestHeaders(),
      body: JSON.stringify({
        image: base64,
        format: ext,
        ch_name: owner,
        filename,
      }),
    });
    if (res.ok) {
      const savedPath = String((await res.json())?.path ?? '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (savedPath) return savedPath;
    }
  } catch { /* 离线预览环境回退为内联 Data URL */ }
  return `data:${mime};base64,${base64}`;
}

export function switchIllustrationVersion(messageId: number, illustId: string, step: number): void {
  const c = ctx();
  const message = c.chat?.[messageId];
  if (!message) return;
  const list = readMessageIllustrations(message);
  const next = list.map((it) => {
    if (it.id !== illustId || !it.versions || it.versions.length < 2) return it;
    const curIdx = typeof it.activeVersionIndex === 'number' ? it.activeVersionIndex : it.versions.length - 1;
    const nextIdx = (curIdx + step + it.versions.length) % it.versions.length;
    const v = it.versions[nextIdx];
    return {
      ...it,
      createdAt: v.createdAt,
      imageUrl: v.imageUrl,
      backend: v.backend,
      model: v.model,
      seed: v.seed,
      width: v.width,
      height: v.height,
      plan: v.plan,
      assembled: v.assembled,
      naiSpend: v.naiSpend,
      naiHistory: v.naiHistory,
      activeVersionIndex: nextIdx,
    };
  });
  writeMessageIllustrations(messageId, next);
}

/** 检测柏宝书或龙血玄黄·数据库公开记忆接口是否在线 */
export function hasBaiBaiBookAvailable(): boolean {
  return Boolean((window as Any).STBaiBaiBook?.getSnapshot) || hasAcuDatabaseAvailable();
}

/** 返回当前在线的记忆台账引擎名称列表（例如 `['柏宝书']`、`['龙血数据库']`） */
export function activeMemoryBookNames(): string[] {
  const out: string[] = [];
  if ((window as Any).STBaiBaiBook?.getSnapshot) out.push('柏宝书');
  if (hasAcuDatabaseAvailable()) out.push('龙血数据库');
  return out;
}

/** 联合读取柏宝书与龙血玄黄·数据库的实时时空、人物穿着与伤势状态 */
export function readLiveMemoryBookContext(messageId: number, charName: string, userName: string): string {
  const bbi = readBaiBaiBookLiveContext(messageId, charName, userName);
  const acu = readAcuLiveDirectorContext(charName, userName);
  return [bbi, acu].filter(Boolean).join('\n');
}

/** 从柏宝书读取目标楼层的实时时间、地点与人物最新穿着/状态，避免画回初始旧服装 */
export function readBaiBaiBookLiveContext(messageId: number, charName: string, userName: string): string {
  const api = (window as Any).STBaiBaiBook;
  if (typeof api?.getSnapshot !== 'function') return '';
  try {
    let snap = api.getSnapshot({ floor: messageId, at: 'after' });
    if (!snap || (!snap.state && !snap.protagonist && !Array.isArray(snap.npcs))) {
      snap = api.getSnapshot({ floor: messageId, at: 'before' });
    }
    if (!snap) return '';
    const lines: string[] = [];
    const st = snap.state ?? {};
    const timeStr = String(st.time ?? '').trim();
    const locStr = String(st.location ?? (Array.isArray(st.locationPath) ? st.locationPath.join(' / ') : '')).trim();
    if (timeStr || locStr) {
      lines.push(`- 当前故事时间与地点：${[timeStr, locStr].filter(Boolean).join(' · ')}`);
    }
    const p = snap.protagonist ?? {};
    const pParts = [
      p.appearance ? `外貌: ${p.appearance}` : '',
      p.outfit ? `当前穿着: ${p.outfit}` : '',
      p.condition ? `状态: ${p.condition}` : '',
    ].filter(Boolean);
    if (pParts.length) {
      lines.push(`- 玩家(${userName})实时状态：${pParts.join('；')}`);
    }
    const npcs: Any[] = Array.isArray(snap.npcs) ? snap.npcs : [];
    for (const npc of npcs.slice(0, 5)) {
      if (!npc || typeof npc !== 'object') continue;
      const nName = String(npc.name ?? '').trim();
      if (!nName) continue;
      const nParts = [
        npc.appearance ? `外貌: ${npc.appearance}` : '',
        npc.outfit ? `当前穿着: ${npc.outfit}` : '',
        npc.condition || npc.status ? `状态: ${npc.condition || npc.status}` : '',
      ].filter(Boolean);
      if (nParts.length && (nName === charName || npcs.length <= 3)) {
        lines.push(`- 角色(${nName})实时状态：${nParts.join('；')}`);
      }
    }
    return lines.join('\n');
  } catch {
    return '';
  }
}

// ------------------------------------------------ 划线生词草稿生成与即时合成预览（0 生图点数消耗） ---

function recentDirectorContext(chat: Any[], floor: number, userName: string, charName: string, extraThinkTags?: string[]): string {
  const recent: string[] = [];
  for (let i = floor - 1; i >= 0 && recent.length < 2; i--) {
    const m = chat[i];
    if (!isStoryChatMessage(m)) continue;
    const text = extractStoryBodyForDirector(String(m.mes), extraThinkTags);
    if (text) recent.unshift((m.name || (m.is_user ? userName : charName)) + '：' + text);
  }
  return recent.join('\n');
}

export async function generateSelectionPlanDrafts(opts: {
  messageId: number;
  selectedText: string;
  anchorText?: string;
  /** 同楼多段划线选区列表（>= 2 段时单次 API 一对一拆解出对应数量的出图方案） */
  passages?: readonly SelectionPassageItem[];
  count?: number;
  instruction?: string;
  existingDrafts?: DirectorScenePlan[];
  /** A redraw preview must not create persistent character records. */
  refineOnly?: boolean;
  channelChoiceId?: string;
  directorModeId?: string;
  signal?: AbortSignal;
}): Promise<DirectorScenePlan[]> {
  const c = ctx();
  const message = c.chat?.[opts.messageId];
  if (!message || typeof message.mes !== 'string' || !message.mes.trim()) {
    throw new Error('这条消息还没有正文内容，无法生成生图词');
  }
  const multiPassages = Array.isArray(opts.passages)
    ? opts.passages
        .map((p) => ({ text: String(p?.text ?? '').trim(), anchorText: String(p?.anchorText ?? '').trim() }))
        .filter((p) => p.text.length > 0)
        .slice(0, MAX_MULTI_SELECTION_PASSAGES)
    : [];
  const isMultiPassage = multiPassages.length >= 2;
  const focusPassage = isMultiPassage
    ? ''
    : (multiPassages[0]?.text || String(opts.selectedText ?? '').trim());
  if (!isMultiPassage && !focusPassage) {
    throw new Error('未检测到选中的正文片段');
  }

  const count = isMultiPassage
    ? multiPassages.length
    : Math.max(1, Math.min(4, Math.round(opts.count ?? 1)));
  const cfg = getIllustConfig();
  const char = currentCharacter();
  const user = activeUserInfo();
  const charName = String(char?.name || message.name || '角色');
  const lockPrefs = getCardLockPrefs();
  const charAnchor = getCharAnchor(char?.avatar);
  const rawUserAnchor = getActiveUserAnchorState(user.id, char?.avatar).anchor;
  const userAnchor = lockPrefs.enableUserLock ? rawUserAnchor : null;
  const userSexHint = rawUserAnchor?.subjectTag || user.description || undefined;
  const rosterState = getEffectiveChatRosterState({ targetFloor: opts.messageId });
  const extraThinkTags = settings().thinkTags;

  const prevMsgs = recentDirectorContext(c.chat, opts.messageId, user.name, charName, extraThinkTags);

  const liveMemoryContext = cfg.useBaiBaiBook !== false
    ? readLiveMemoryBookContext(opts.messageId, charName, user.name)
    : '';
  const cardDesc = readCurrentCardDescForDirector();
  const worldInfoContext = await readFloorActivatedWorldInfo(opts.messageId);
  const renderedStory = readRenderedStoryTextForFloor(opts.messageId);
  const effectiveStoryText = renderedStory || stripBaiBaiImageLines(message.mes);

  const dp = normalizeDirectorPresets(cfg.directorPresets);
  const reqMode = normalizeLegacyBuiltinModeId(opts.directorModeId || dp.activeModeId);
  const effectiveDirectorModeId = isValidDirectorModeId(dp, reqMode) ? reqMode : 'default';
  const recentPromptCorpus = collectRecentFloorPromptCorpus(opts.messageId);
  const recentContinuity = collectRecentFloorContinuity(opts.messageId);

  const buildSelectionDirectorReq = (useThinking: boolean) =>
    buildDirectorPrompt({
      messageText: effectiveStoryText,
      recentContext: prevMsgs,
      liveMemoryContext,
      cardDesc: cardDesc || undefined,
      userPersonaDesc: user.description || undefined,
      worldInfoContext: worldInfoContext || undefined,
      wantNaturalLanguage: needsSceneSummary(cfg) || cfg.backend === 'novelai' && cfg.naiNaturalLanguage && isNaiV4Family(cfg.naiModel),
      wantFullNaturalPrompt: cfg.backend === 'openai' && shouldUseNaturalPromptForOpenAi(cfg.oaiModel, cfg.oaiPromptMode),
      charName,
      userName: user.name,
      charAnchor,
      userAnchor,
      userSexHint,
      rosterEntries: rosterState.entries,
      lockedGlobalNames: rosterState.lockedGlobalNames,
      autoLockCharacters: !opts.refineOnly && cfg.autoLockCharacters !== false,
      extraThinkTags,
      focusPassage: isMultiPassage ? undefined : focusPassage,
      focusPassages: isMultiPassage ? multiPassages.map((p) => p.text) : undefined,
      selectionCount: count,
      selectionInstruction: opts.instruction,
      existingDraftPlans: opts.existingDrafts,
      directorCustomPrompt: cfg.directorCustomPrompt || undefined,
      backend: cfg.backend,
      enableJailbreak: cfg.enableJailbreak !== false,
      jailbreakPrompt: cfg.jailbreakPrompt || undefined,
      enableNaiSpec: cfg.enableNaiSpec !== false,
      naiSpecPrompt: cfg.naiSpecPrompt || undefined,
      enableNaiThinking: useThinking,
      naiThinkingPrompt: cfg.naiThinkingPrompt || undefined,
      directorPresets: dp,
      directorModeId: effectiveDirectorModeId,
      recentPromptCorpus,
      recentContinuity,
    });

  // 划线生词默认走独立副 API 且不误套酒馆大预设（省 Token、不占主聊天 API）
  const effectiveChoice = opts.channelChoiceId !== undefined
    ? (opts.channelChoiceId || 'auto-sub')
    : (cfg.selectionChannelId || 'auto-sub');
  const firstPrompt = buildSelectionDirectorReq(cfg.enableNaiThinking !== false);
  let rawDirector = await callDirectorModel(firstPrompt.system, firstPrompt.user, firstPrompt.messages, {
    requireCompletePlan: true,
    bypassPreset: true,
    channelChoiceId: effectiveChoice,
    signal: opts.signal,
  });

  const parseSelectionPlans = (raw: string) =>
    parseDirectorPlans(raw, effectiveStoryText, {
      minImages: count,
      maxImages: count,
      extraThinkTags,
      focusAnchor: isMultiPassage
        ? undefined
        : ((multiPassages[0]?.anchorText || opts.anchorText || focusPassage).trim() || undefined),
      focusAnchors: isMultiPassage
        ? multiPassages.map((p) => (p.anchorText || p.text).trim())
        : undefined,
      defaultModeId: effectiveDirectorModeId,
    });

  let parsedSelectionPlans: DirectorScenePlan[];
  try {
    parsedSelectionPlans = parseSelectionPlans(rawDirector);
  } catch (parseErr) {
    if (!opts.signal?.aborted && cfg.enableNaiThinking !== false && isDirectorThinkingTruncatedError(parseErr)) {
      const noThinkPrompt = buildSelectionDirectorReq(false);
      rawDirector = await callDirectorModel(noThinkPrompt.system, noThinkPrompt.user, noThinkPrompt.messages, {
        requireCompletePlan: true,
        bypassPreset: true,
        channelChoiceId: effectiveChoice,
        signal: opts.signal,
      });
      parsedSelectionPlans = parseSelectionPlans(rawDirector);
    } else {
      throw parseErr;
    }
  }

  if (!opts.refineOnly && cfg.autoLockCharacters !== false) {
    const userNorm = normalizeRosterKeyName(user.name);
    const storyCorpus = String(effectiveStoryText ?? '').trim();
    const hornEvidenceCorpus = [storyCorpus, cardDesc, worldInfoContext].filter(Boolean).join('\n');
    const autoCreated = parseDirectorNewCharacters(rawDirector, {
      existingEntries: rosterState.entries,
      lockedGlobalNames: rosterState.lockedGlobalNames,
      cardTitleToIgnore: charName,
    })
      .filter((item) => {
        if (!lockPrefs.enableUserLock && userNorm && normalizeRosterKeyName(item.name) === userNorm) return false;
        if (storyCorpus && !storyCorpus.includes(item.name.trim())) return false;
        return true;
      })
      .map((item) => sanitizeAutoExtractedRosterEntryForStory(item, hornEvidenceCorpus));

    if (autoCreated.length > 0) {
      const cardKey = activeCardScopeKey();
      for (const item of autoCreated) {
        if (cardKey) upsertCardRosterEntry(item, cardKey);
        else if (c.chatMetadata && typeof c.chatMetadata === 'object') upsertChatRosterEntry(item);
      }
      toast('info', `已自动为新登场角色「${autoCreated.map((x) => x.name).join('、')}」存入本卡角色库`);
    }
  }

  const latestRosterEntries = getEffectiveChatRosterState({ targetFloor: opts.messageId }).entries;
  return parsedSelectionPlans.map((p, idx) => {
    const segText = isMultiPassage && multiPassages[idx]
      ? multiPassages[idx].text
      : (focusPassage || effectiveStoryText);
    const withAnchor: DirectorScenePlan = {
      ...p,
      ...(isMultiPassage && multiPassages[idx]
        ? { anchorText: p.anchorText?.trim() || (multiPassages[idx].anchorText || multiPassages[idx].text).trim().slice(0, 48) }
        : {}),
      directorModeId: effectiveDirectorModeId,
    };
    return sanitizeDirectorPlanForStoryContext(withAnchor, {
      storyText: segText,
      selectionInstruction: opts.instruction,
      roster: latestRosterEntries,
      charAnchor,
      userAnchor,
      charName,
      userName: user.name,
      extraPositiveTags: cfg.extraPositiveTags,
    });
  });
}

// 分流要等分镜完成后才知道目标后端，预先同时索取标签与场景摘要。
function needsSceneSummary(cfg: IllustConfig): boolean {
  return [cfg.sceneSettings?.sfw, cfg.sceneSettings?.nsfw].some(r =>
    r?.backend === 'openai' && shouldUseNaturalPromptForOpenAi(r.model || cfg.oaiModel, cfg.oaiPromptMode)
    || r?.backend === 'novelai' && cfg.naiNaturalLanguage && isNaiV4Family(r.model || cfg.naiModel));
}

function sceneChoice(result: ReturnType<typeof resolveScene>) {
  const { cfg, style, adult, rules, randomized } = result;
  const model = cfg.backend === 'novelai' ? cfg.naiModel : cfg.backend === 'openai' ? cfg.oaiModel :
    cfg.backend === 'sdwebui' ? cfg.sdModel : '当前工作流';
  return { styleId: style.id, styleName: style.name, backend: cfg.backend, model, adult, randomized,
    matched: rules.map(rule => rule.keywords) };
}

let lastRandomStyle = '';
const previewStyles = new WeakMap<DirectorScenePlan, string>();
export const previewStyleFor = (plan: DirectorScenePlan) => previewStyles.get(plan);

export function previewAssembledPromptForPlan(
  messageId: number,
  plan: DirectorScenePlan,
  paragraphText?: string,
  directorModeId?: string,
  previous?: MessageIllustration,
): AssembledPrompt {
  const c = ctx();
  const message = c.chat?.[messageId];
  const result = resolveScene(getIllustConfig(), { ...plan, anchorText: plan.anchorText || paragraphText || '' }, allStylePresets(), {
    category: previous?.bonusMeta?.categoryId, previous: lastRandomStyle,
    reuse: previous?.assembled?.sceneChoice?.styleId ?? previewStyles.get(plan),
  });
  const { cfg, style } = result;
  if (result.randomized) previewStyles.set(plan, style.id);
  const char = currentCharacter();
  const user = activeUserInfo();
  const charName = String(char?.name || message?.name || '角色');
  const lockPrefs = getCardLockPrefs();
  const charAnchor = getCharAnchor(char?.avatar);
  const rawUserAnchor = getActiveUserAnchorState(user.id, char?.avatar).anchor;
  const userAnchor = lockPrefs.enableUserLock ? rawUserAnchor : null;
  const userSexHint = rawUserAnchor?.subjectTag || user.description || undefined;
  const rosterState = getEffectiveChatRosterState({ targetFloor: messageId });
  const dp = normalizeDirectorPresets(cfg.directorPresets);
  const floorStoryText =
    readRenderedStoryTextForFloor(messageId) ||
    (typeof message?.mes === 'string' ? extractStoryBodyForDirector(message.mes, settings().thinkTags) : '');

  const preview = validateAndAssemblePrompts({
    plan: result.scene,
    directorModeId: directorModeId || plan.directorModeId || dp.activeModeId,
    charAnchor,
    userAnchor,
    userSexHint,
    userPersonaDesc: user.description || undefined,
    roster: rosterState.entries,
    paragraphText,
    storyText: floorStoryText || undefined,
    style,
    backend: cfg.backend,
    naiModel: cfg.naiModel,
    naiUseCharPrompts: cfg.naiUseCharPrompts,
    naiNaturalLanguage: cfg.naiNaturalLanguage,
    naiQualityToggle: cfg.naiQualityToggle,
    naiUcPreset: cfg.naiUcPreset,
    extraPositiveTags: cfg.extraPositiveTags,
    extraNegativeTags: cfg.extraNegativeTags,
    oaiModel: cfg.oaiModel,
    oaiPromptMode: cfg.oaiPromptMode,
    charName,
    userName: user.name,
  });
  if (cfg.sceneSettings) preview.sceneChoice = sceneChoice(result);
  return preview;
}

// ------------------------------------------------ 主工作流：为指定楼层生成 / 重绘插图 ---

async function generateIllustrationForMessageInternal(
  messageId: number,
  opts: {
    /** 传入自定义分槽计划时跳过导演大模型，直接硬校验并重绘（用于微调 Tag 重绘） */
    overridePlan?: DirectorScenePlan;
    /** 传入确认好的多张分槽计划（用于划线生词微调弹窗确认出 1~4 张图，无需二次请求导演模型） */
    overridePlans?: DirectorScenePlan[];
    /** 划线确认会复制分镜，把已预览的画风带到对应的新对象。 */
    previewStyleIds?: (string | undefined)[];
    /** 在某张已有插图槽位上重绘（保留历史版本供 ‹ 1/2 › 翻页对比，不覆盖旧图） */
    replaceIllustId?: string;
    /** 来自 AI 回复自动配图时置 true：若配置了 minImages=0，允许平淡过渡楼层静默跳过不出图；手动点击保底至少 1 张 */
    isAutoTrigger?: boolean;
    /** 玩家框选「🎨 划线生图」时指定的原文片段（专门围绕该段生成插图） */
    focusPassage?: string;
    /** 玩家在同一楼中分别选中的多段原文列表（单次 API 批量解析并逐段生图挂载） */
    focusPassages?: readonly SelectionPassageItem[];
    /** 划线生图锁定的自然段原文（确保插图精准挂载在框选段落正下方） */
    anchorOverride?: string;
    /** 显式覆盖本次拆词渠道 ID（如划线一键直出时优先走副 API） */
    channelChoiceId?: string;
    /** 显式覆盖本次导演分镜模式 ID（如划线生图临时切为漫画或第一视角凝视） */
    directorModeId?: string;
    /** 一键重新生成时强制使用新随机种子（防止配置了固定 Seed 时重画出完全相同的图） */
    forceRandomSeed?: boolean;
    /** 星绘 · 番外特典盲盒独立轮抽取请求（复用完整锁脸与多后端生图管线，不污染正文穿搭时间线） */
    bonusDraw?: BonusDrawRequest;
    onBonusResult?: (result: BonusResult) => void;
    /** 同轮并出自动番外盲盒：在一次正文导演请求中顺带输出 bonus 数组，零错误传染 */
    sameRoundBonusThemes?: BonusThemePreset[];
  } = {},
): Promise<MessageIllustration | null> {
  const c = ctx();
  const message = c.chat?.[messageId];
  const cfg = getIllustConfig();
  const taskOwner = c.extensionSettings;
  if (opts.isAutoTrigger) {
    const isAutoBonusJob = Boolean(opts.bonusDraw?.themes?.length);
    if (!cfg.enabled || (!cfg.autoGenerate && !isAutoBonusJob) || cfg.autoGeneratePaused) {
      return null;
    }
    if (!message || typeof message.mes !== 'string' || !message.mes.trim()) {
      return null;
    }
    const errGuard = isErroredOrRateLimitedFloorMessage(message, settings().thinkTags);
    if (errGuard.blocked) {
      console.info(`[StarPort] 跳过第 #${messageId} 楼自动生图（检测到主楼 429 或报错输出：${errGuard.reason ?? 'error'}）`);
      return null;
    }
  }
  if (!message || typeof message.mes !== 'string' || !message.mes.trim()) {
    toast('warning', '这条消息还没有正文内容，无法生成插图。');
    return null;
  }
  detachMovedIllustrationJobs();
  const targetIllustId = opts.replaceIllustId ? String(opts.replaceIllustId) : '';
  if (targetIllustId) {
    if (!readMessageIllustrations(message).some(x => x.id === targetIllustId)) {
      toast('info', '这张插图已不在当前回复中，请重新选择。');
      return null;
    }
    if (activeIllustAborts.has(targetIllustId) || generatingIllusts.value[targetIllustId]) {
      toast('info', '这张插图正在重新生成中，请稍候…');
      return null;
    }
  } else if (activeFloorAborts.has(messageId) || generatingFloors.value[messageId]) {
    toast('info', '这一层正在生成插图，请稍候…');
    return null;
  }

  const target = captureIllustrationTarget(c, messageId);
  const abortCtrl = new AbortController();
  const { signal } = abortCtrl;
  const ownsSlot = () => (targetIllustId ? activeIllustAborts.get(targetIllustId) : activeFloorAborts.get(messageId)) === abortCtrl;
  const live = () => !signal.aborted && ownsSlot() && stillOnIllustrationTarget(ctx(), target);
  const checkLive = () => { if (!live()) throw makeUserAbortError(); };
  const bonusThemes = opts.bonusDraw?.themes ?? [];
  const isBonusDraw = bonusThemes.length > 0;
  const sameRoundThemes = isBonusDraw ? [] : opts.sameRoundBonusThemes ?? [];
  const requested = isBonusDraw ? bonusThemes : sameRoundThemes;
  const batch = requested.length ? new BonusBatch(requested) : null;
  let bonusError = '';
  let bonusPlansReceived = false;

  const char = currentCharacter();
  const user = activeUserInfo();
  const charName = String(char?.name || message.name || '角色');
  const imageOwner = c.groupId ? String(c.groupId) : String(char?.name ?? 'starmap');
  const lockPrefs = getCardLockPrefs();
  const charAnchor = getCharAnchor(char?.avatar);
  const rawUserAnchor = getActiveUserAnchorState(user.id, char?.avatar).anchor;
  const userAnchor = lockPrefs.enableUserLock ? rawUserAnchor : null;
  const userSexHint = rawUserAnchor?.subjectTag || user.description || undefined;
  let rosterState = getEffectiveChatRosterState({ targetFloor: messageId });
  const styles = allStylePresets();

  jobTargets.set(abortCtrl, target);
  if (targetIllustId) activeIllustAborts.set(targetIllustId, abortCtrl);
  else {
    activeFloorAborts.set(messageId, abortCtrl);
    pendingBonusRetries.delete(messageId);
  }

  const setStatus = (label: string | null) => {
    if (!ownsSlot() || (label && !live())) return;
    if (targetIllustId) {
      const next = { ...generatingIllusts.value };
      if (label) next[targetIllustId] = label;
      else delete next[targetIllustId];
      generatingIllusts.value = next;
      return;
    }
    const next = { ...generatingFloors.value };
    if (label) next[messageId] = label;
    else delete next[messageId];
    generatingFloors.value = next;
  };
  const setErr = (errText: string | null) => {
    if (!live()) return;
    if (targetIllustId) {
      const next = { ...illustErrors.value };
      if (errText) next[targetIllustId] = errText;
      else delete next[targetIllustId];
      illustErrors.value = next;
      return;
    }
    const next = { ...floorErrors.value };
    if (errText) next[messageId] = errText;
    else delete next[messageId];
    floorErrors.value = next;
  };

  if (!targetIllustId && opts.anchorOverride) {
    generatingFloorAnchors.value = { ...generatingFloorAnchors.value, [messageId]: opts.anchorOverride };
  }

  setErr(null);
  let bonusOrderPending = false;
  try {
    // GPT 通道双保险：若角色库内某角色仅绑定了参考垫图（如只勾了「直接用角色卡封面锁脸」或只传了立绘没点 AI 识图），首次出图自动静默补齐一次五官文字锚点，兼顾真垫图与文字硬锁脸！
    if (cfg.backend === 'openai') {
      const refOnlyEntries = rosterState.entries.filter(
        (e) =>
          e.enabled !== false &&
          Boolean(e.refImage?.trim()) &&
          !e.fields.hair.trim() &&
          !e.fields.eyes.trim() &&
          !e.nlLock.trim() &&
          !e.rawTags.trim() &&
          !attemptedSilentRefExtractUrls.has(`${e.name}::${e.refImage}`),
      );
      if (refOnlyEntries.length > 0) {
        let enrichedAny = false;
        const cardKey = activeCardScopeKey();
        const cardTextHint = [char?.description, char?.personality, char?.data?.description].filter(Boolean).join('\n').slice(0, 1800);
        for (const entry of refOnlyEntries.slice(0, 2)) {
          checkLive();
          const cacheMark = `${entry.name}::${entry.refImage}`;
          attemptedSilentRefExtractUrls.add(cacheMark);
          setStatus(`正在从参考图提炼「${entry.name}」的五官特征…`);
          const isUserEntry = normalizeRosterKeyName(entry.name) === normalizeRosterKeyName(user.name);
          const extraDesc = isUserEntry ? (user.description || '') : cardTextHint;
          const visualHit = await extractVisualCharacterFieldsFromImage(entry.refImage!, entry.name, extraDesc);
          checkLive();
          if (visualHit && (visualHit.fields.hair || visualHit.fields.eyes || visualHit.nlLock)) {
            const payload = {
              ...entry,
              fields: {
                ...entry.fields,
                ...visualHit.fields,
                sex: visualHit.fields.sex || entry.fields.sex,
              },
              nlLock: visualHit.nlLock || entry.nlLock,
              rawTags: visualHit.rawTags || entry.rawTags,
              refImage: entry.refImage,
            };
            if (cardKey) upsertCardRosterEntry(payload, cardKey);
            else if (c.chatMetadata && typeof c.chatMetadata === 'object') upsertChatRosterEntry(payload);
            enrichedAny = true;
          } else if (extraDesc.trim()) {
            try {
              const fromText = await extractAppearanceTagsWithAI(entry.name, extraDesc);
              checkLive();
              const converted = anchorToRosterEntry(
                {
                  name: entry.name,
                  subjectTag: fromText.subjectTag,
                  tags: fromText.tags,
                  outfitTags: fromText.outfitTags,
                  updatedAt: new Date().toISOString(),
                },
                isUserEntry ? 'user' : 'char',
                entry.name,
              );
              if (converted) {
                const payload = {
                  ...entry,
                  fields: converted.fields,
                  rawTags: fromText.tags,
                  refImage: entry.refImage,
                };
                if (cardKey) upsertCardRosterEntry(payload, cardKey);
                else if (c.chatMetadata && typeof c.chatMetadata === 'object') upsertChatRosterEntry(payload);
                enrichedAny = true;
              }
            } catch { /* ignore fallback error */ }
          }
        }
        checkLive();
        if (enrichedAny) {
          rosterState = getEffectiveChatRosterState({ targetFloor: messageId });
        }
      }
    }

    let plans: DirectorScenePlan[];
    let planBonusThemes: Array<BonusThemePreset | null> = [];
    const dp = normalizeDirectorPresets(cfg.directorPresets);
    const bonusById = new Map(bonusThemes.map(t => [t.id, t]));
    const reqMode = normalizeLegacyBuiltinModeId(opts.directorModeId || (isBonusDraw ? 'default' : dp.activeModeId));
    const effectiveDirectorModeId = isValidDirectorModeId(dp, reqMode) ? reqMode : 'default';
    const multiFocusList = Array.isArray(opts.focusPassages)
      ? opts.focusPassages
          .map((p) => ({ text: String(p?.text ?? '').trim(), anchorText: String(p?.anchorText ?? '').trim() }))
          .filter((p) => p.text.length > 0)
          .slice(0, MAX_MULTI_SELECTION_PASSAGES)
      : [];
    const isMultiFocus = multiFocusList.length >= 2;
    const focusPassage = isMultiFocus
      ? ''
      : (multiFocusList[0]?.text || String(opts.focusPassage ?? '').trim());
    const rawRange = normalizeImageCountRange(cfg.minImages, cfg.maxImages);
    const effectiveRange = isBonusDraw
      ? { minImages: bonusThemes.length, maxImages: bonusThemes.length }
      : isMultiFocus
        ? { minImages: multiFocusList.length, maxImages: multiFocusList.length }
        : focusPassage || opts.replaceIllustId
          ? { minImages: 1, maxImages: 1 }
          : {
              minImages: opts.isAutoTrigger ? rawRange.minImages : Math.max(1, rawRange.minImages),
              maxImages: rawRange.maxImages,
            };

    if (Array.isArray(opts.overridePlans) && opts.overridePlans.length > 0) {
      plans = opts.overridePlans;
      planBonusThemes = plans.map((_, idx) => (isBonusDraw ? bonusThemes[Math.min(idx, bonusThemes.length - 1)] : null));
    } else if (opts.overridePlan) {
      plans = [opts.overridePlan];
      planBonusThemes = [isBonusDraw ? bonusThemes[0] : null];
    } else {
      setStatus(
        isBonusDraw
          ? `🎁 正在构思番外特典企划（${bonusThemes.map((t) => t.name).join(' / ')}）…`
          : isMultiFocus
            ? `正在单次批量解析 ${multiFocusList.length} 段划线画面…`
            : focusPassage
              ? '正在解析框选段落画面…'
              : '导演拆解画面中…',
      );
      const extraThinkTags = settings().thinkTags;
      const useBonusStoryMood = !isBonusDraw || opts.bonusDraw?.useStoryMood !== false;
      const prevMsgs = isBonusDraw ? '' : recentDirectorContext(c.chat, messageId, user.name, charName, extraThinkTags);

      const effectiveBonusChannel = isBonusDraw
        ? (opts.bonusDraw?.channelId || cfg.bonus?.channelId || '').trim() || undefined
        : undefined;
      const effectiveExplicitChannel = opts.channelChoiceId !== undefined ? opts.channelChoiceId : effectiveBonusChannel;

      const bypassPresetNow = !useBonusStoryMood || effectiveExplicitChannel !== undefined || Boolean(focusPassage) || isMultiFocus;
      const usingStPreset =
        !bypassPresetNow && (cfg.directorPresetMode === 'current-preset' || cfg.directorPresetMode === 'named-preset');
      const hasThPresetEngine = typeof (globalThis as { TavernHelper?: { generate?: unknown } }).TavernHelper?.generate === 'function';
      // 使用酒馆对话预设（且由 TavernHelper 原生挂载预设）时，预设自身已注入破限、角色卡、人设与世界书，不再重复拼接双份设定
      const skipRedundantPresetContext = usingStPreset && hasThPresetEngine;

      const liveMemoryContext = !isBonusDraw && cfg.useBaiBaiBook !== false
        ? readLiveMemoryBookContext(messageId, charName, user.name)
        : '';
      const cardDesc = skipRedundantPresetContext ? '' : readCurrentCardDescForDirector();
      const worldInfoContext = isBonusDraw || skipRedundantPresetContext ? '' : await readFloorActivatedWorldInfo(messageId);

      checkLive();
      // 自动触发时 DOM 可能尚未渲染完，提示词和原句校验共用同一份楼层消息。
      const autoStory = Boolean(opts.isAutoTrigger && !isBonusDraw && !focusPassage && !isMultiFocus);
      const effectiveStoryText = !useBonusStoryMood ? ''
        : (!autoStory && readRenderedStoryTextForFloor(messageId)) || stripBaiBaiImageLines(message.mes);
      if (autoStory && !extractStoryBodyForDirector(effectiveStoryText, extraThinkTags)) {
        throw new Error('本楼没有可供自动配图的正文');
      }

      const wantNlNow = needsSceneSummary(cfg) || cfg.backend === 'novelai' && cfg.naiNaturalLanguage && isNaiV4Family(cfg.naiModel);
      const bonusInstruction = isBonusDraw
        ? buildBonusDirectorInstruction({
            themes: bonusThemes,
            cfg: cfg.bonus,
            selectedCastNames: opts.bonusDraw?.selectedCastNames,
            guestCast: opts.bonusDraw?.guestCast,
            explicitEmptyCast: opts.bonusDraw?.explicitEmptyCast,
            useStoryMood: useBonusStoryMood,
            customNote: opts.bonusDraw?.customNote,
          })
        : sameRoundThemes.length > 0
          ? buildSameRoundBonusInstruction({
              themes: sameRoundThemes,
              cfg: cfg.bonus,
              wantNaturalLanguage: wantNlNow,
              comicDirectorActive: effectiveDirectorModeId === 'comic',
            })
          : '';
      const recentPromptCorpus = isBonusDraw ? [] : collectRecentFloorPromptCorpus(messageId);
      const recentContinuity = isBonusDraw ? undefined : collectRecentFloorContinuity(messageId);
      const buildFloorDirectorReq = (useThinking: boolean, compactRetry = false) =>
        buildDirectorPrompt({
          messageText: effectiveStoryText,
          autoStory,
          compactRetry,
          recentContext: prevMsgs,
          liveMemoryContext,
          cardDesc: cardDesc || undefined,
          userPersonaDesc: skipRedundantPresetContext ? undefined : (user.description || undefined),
          worldInfoContext: worldInfoContext || undefined,
          wantNaturalLanguage: wantNlNow,
          wantFullNaturalPrompt: cfg.backend === 'openai' && shouldUseNaturalPromptForOpenAi(cfg.oaiModel, cfg.oaiPromptMode),
          charName,
          userName: user.name,
          charAnchor,
          userAnchor,
          userSexHint,
          rosterEntries: rosterState.entries,
          lockedGlobalNames: rosterState.lockedGlobalNames,
          autoLockCharacters: !isBonusDraw && cfg.autoLockCharacters !== false,
          extraThinkTags,
          minImages: effectiveRange.minImages,
          maxImages: effectiveRange.maxImages,
          focusPassage: focusPassage || undefined,
          focusPassages: isMultiFocus ? multiFocusList.map((p) => p.text) : undefined,
          directorCustomPrompt: cfg.directorCustomPrompt,
          bonusTask: isBonusDraw
            ? { kind: 'standalone', instruction: bonusInstruction, useStoryMood: useBonusStoryMood,
                explicitEmptyCast: opts.bonusDraw?.explicitEmptyCast,
                restyleOnly: bonusThemes.every(t => t.restyleOutfit) }
            : sameRoundThemes.length ? { kind: 'sameRound', instruction: bonusInstruction } : undefined,
          backend: cfg.backend,
          enableJailbreak: usingStPreset ? false : cfg.enableJailbreak !== false,
          jailbreakPrompt: cfg.jailbreakPrompt || undefined,
          enableNaiSpec: cfg.enableNaiSpec !== false,
          naiSpecPrompt: cfg.naiSpecPrompt || undefined,
          enableNaiThinking: useThinking,
          naiThinkingPrompt: cfg.naiThinkingPrompt || undefined,
          directorPresets: dp,
          directorModeId: effectiveDirectorModeId,
          recentPromptCorpus,
          recentContinuity,
        });

      const callFloorDirector = (useThinking: boolean, compactRetry = false) => {
        const req = buildFloorDirectorReq(useThinking, compactRetry);
        return callDirectorModel(req.system, req.user, req.messages, {
          worldInfoScanText: isBonusDraw || compactRetry ? '' : effectiveStoryText,
          disableToolTransport: compactRetry,
          requireCompletePlan: true,
          isolateStory: !useBonusStoryMood,
          signal,
          ...(effectiveExplicitChannel !== undefined
            ? { channelChoiceId: effectiveExplicitChannel, bypassPreset: true }
            : focusPassage || isMultiFocus
              ? { channelChoiceId: cfg.selectionChannelId || 'auto-sub', bypassPreset: true }
              : {}),
        });
      };

      const parseFloorPlans = (raw: string) =>
        parseDirectorPlans(raw, effectiveStoryText, {
          requireStoryAnchor: autoStory,
          ...(isBonusDraw ? {
            bonusThemeIds: bonusThemes.map(t => t.id),
            explicitEmptyCast: opts.bonusDraw?.explicitEmptyCast,
          } : sameRoundThemes.length ? { sameRoundBonusThemeIds: sameRoundThemes.map(t => t.id) } : {}),
          minImages: effectiveRange.minImages,
          maxImages: effectiveRange.maxImages,
          extraThinkTags,
          focusAnchor: isBonusDraw || isMultiFocus
            ? undefined
            : ((multiFocusList[0]?.anchorText || opts.anchorOverride || focusPassage || '').trim() || undefined),
          focusAnchors: !isBonusDraw && isMultiFocus
            ? multiFocusList.map((p) => (p.anchorText || p.text).trim())
            : undefined,
          defaultModeId: effectiveDirectorModeId,
        });

      const useThinking = cfg.enableNaiThinking !== false && (!autoStory || Boolean(cfg.autoDirectorThinking));
      let rawDirector: string;
      let rawParsedPlans: DirectorScenePlan[];
      try {
        rawDirector = await callFloorDirector(useThinking);
        checkLive();
        rawParsedPlans = parseFloorPlans(rawDirector);
      } catch (err) {
        checkLive();
        const overflow = autoStory && err instanceof Error &&
          /context_length_exceeded|maximum context length|context (?:window|length) (?:exceeded|too long)|prompt is too long|上下文(?:长度)?(?:太长|过长|超限|超过)/i.test(err.message);
        if (overflow) setStatus('上下文超限，保留本楼正文、移除附加背景重试…');
        else if (autoStory && err instanceof DirectorAnchorError) setStatus('分镜未匹配本楼原句，重新取景…');
        else if (autoStory && err instanceof DirectorIncompleteJsonError) setStatus('分镜 JSON 未写完，精简重试…');
        else if ((autoStory || useThinking) && isDirectorThinkingTruncatedError(err)) setStatus('导演未输出最终分镜，精简重试…');
        else throw err;
        rawDirector = await callFloorDirector(false, autoStory);
        checkLive();
        rawParsedPlans = parseFloorPlans(rawDirector);
      }

      // 若开启了新登场人物自动锁脸建档，第一时间将本楼新识别出的具名人物落入「本角色卡共用锁脸库」（番外盲盒永不自动建档人物；同轮并出时也仅允许本楼真实正文里明确出场的人物入库）
      if (cfg.autoLockCharacters !== false && !isBonusDraw) {
        const userNorm = normalizeRosterKeyName(user.name);
        const storyCorpus = String(effectiveStoryText ?? '').trim();
        const hornEvidenceCorpus = [storyCorpus, cardDesc, worldInfoContext].filter(Boolean).join('\n');
        const autoCreated = parseDirectorNewCharacters(rawDirector, {
          existingEntries: rosterState.entries,
          lockedGlobalNames: rosterState.lockedGlobalNames,
          cardTitleToIgnore: charName,
        })
          .filter((item) => {
            if (!lockPrefs.enableUserLock && userNorm && normalizeRosterKeyName(item.name) === userNorm) return false;
            if (storyCorpus && !storyCorpus.includes(item.name.trim())) return false;
            return true;
          })
          .map((item) => sanitizeAutoExtractedRosterEntryForStory(item, hornEvidenceCorpus));

        if (autoCreated.length > 0) {
          const cardKey = activeCardScopeKey();
          for (const item of autoCreated) {
            if (cardKey) upsertCardRosterEntry(item, cardKey);
            else if (c.chatMetadata && typeof c.chatMetadata === 'object') upsertChatRosterEntry(item);
          }
          rosterState = getEffectiveChatRosterState({ targetFloor: messageId });
          toast('info', `已自动为新登场角色「${autoCreated.map((x) => x.name).join('、')}」存入本卡角色库`);
        }
      }

      plans = rawParsedPlans.map((p, idx) => {
        const bTheme = isBonusDraw ? bonusById.get(p.bonusPresetId!)! : null;
        planBonusThemes.push(bTheme);
        const shouldStripComicLeak = Boolean(isBonusDraw && bTheme && !isMultiPanelBonusTheme(bTheme));
        const cleanedInteraction = shouldStripComicLeak
          ? stripLeakedDirectorComicTags(p.interactionTags) || (p.cast === 'scenery' ? '' : 'medium shot')
          : p.interactionTags;
        const cleanedScene = shouldStripComicLeak
          ? stripLeakedDirectorComicTags(p.sceneTags)
          : p.sceneTags;
        const rawNormalizedPlan: DirectorScenePlan = {
          ...p,
          interactionTags: cleanedInteraction,
          sceneTags: cleanedScene,
          ...(isBonusDraw ? { anchorText: '' } : {}),
          ...(bTheme && bTheme.orientation !== 'auto' ? { orientation: bTheme.orientation } : {}),
          directorModeId: isBonusDraw && !opts.directorModeId ? 'default' : (p.directorModeId || effectiveDirectorModeId),
        };
        const segStory = isBonusDraw
          ? [bTheme?.name, bTheme?.prompt, opts.bonusDraw?.customNote, useBonusStoryMood ? effectiveStoryText : '']
              .filter(Boolean)
              .join('\n')
          : isMultiFocus && multiFocusList[idx]
            ? multiFocusList[idx].text
            : (focusPassage || effectiveStoryText);
        return sanitizeDirectorPlanForStoryContext(rawNormalizedPlan, {
          storyText: segStory,
          roster: rosterState.entries,
          charAnchor,
          userAnchor,
          charName,
          userName: user.name,
          allowFantasyHorns: Boolean(bTheme && isHornedFantasyBonusTheme(bTheme)),
          extraPositiveTags: cfg.extraPositiveTags,
          ...(bTheme && isFullAnimalBonusTheme(bTheme) ? { defaultActorForm: 'full_animal' as const } : {}),
        });
      });

      // 自动记录本楼发生的人物穿搭演进增量快照（特典盲盒平行企划换装与临时变身不污染主线穿搭时间线，全局锁定角色自动保护！）
      if (!isBonusDraw && !cfg.trackOutfits) {
        const floorDeltas = extractDirectorFloorSnapshots(
          rawDirector,
          plans,
          rosterState.entries,
          messageId,
          rosterState.lockedGlobalNames,
        );
        if (floorDeltas.length > 0) {
          recordChatFloorSnapshots(floorDeltas);
          rosterState = getEffectiveChatRosterState({ targetFloor: messageId });
        }
      }

      // 若本轮启用了「同轮并出自动番外盲盒」，宽容解析顶层 bonus 数组并追加进并发绘制队列（即使副 API 漏写也绝不报错）
      if (sameRoundThemes.length > 0) {
        const parsedBonusList = parseSameRoundBonusEntries(rawDirector, sameRoundThemes, {
          wantNaturalLanguage: wantNlNow,
        });
        for (const bItem of parsedBonusList) {
          plans.push({
            bonusPresetId: bItem.theme.id,
            cast: bItem.cast,
            ...(bItem.orientation ? { orientation: bItem.orientation } : {}),
            anchorText: '',
            captionZh: bItem.captionZh,
            charDynamicTags: bItem.charDynamicTags,
            userDynamicTags: bItem.userDynamicTags,
            interactionTags: bItem.interactionTags,
            sceneTags: bItem.sceneTags,
            ...(bItem.nlSummary ? { nlSummary: bItem.nlSummary } : {}),
            ...(bItem.presentCharacters ? { presentCharacters: bItem.presentCharacters } : {}),
            directorModeId: 'default',
          });
          planBonusThemes.push(bItem.theme);
        }
      }
    }

    bonusPlansReceived = true;
    batch?.missingExcept(planBonusThemes);
    // Filter before loading any paid Vibe encodings. Keep valid cards and
    // ordinary story scenes independent, with their own matched theme.
    if (!opts.overridePlan && !opts.overridePlans?.length) {
      const kept: DirectorScenePlan[] = [];
      const themes: Array<BonusThemePreset | null> = [];
      for (const [index, plan] of plans.entries()) {
        const theme = planBonusThemes[index] ?? null;
        if (theme && !bonusPlanMatches(theme, plan)) {
          batch?.record(theme.id, 'mismatch');
          continue;
        }
        kept.push(plan);
        themes.push(theme);
      }
      plans = kept;
      planBonusThemes = themes;
    }
    if (!plans.length) {
      return null;
    }

    const existingReplacingTarget = targetIllustId
      ? readMessageIllustrations(c.chat?.[messageId] ?? message).find((x) => x.id === targetIllustId)
      : undefined;

    const scenes = plans.map((plan, i) => {
      const result = resolveScene(cfg, plan, styles, {
        category: planBonusThemes[i]?.category ?? existingReplacingTarget?.bonusMeta?.categoryId,
        previous: lastRandomStyle,
        reuse: existingReplacingTarget?.assembled?.sceneChoice?.styleId ?? opts.previewStyleIds?.[i],
      });
      if (result.randomized) lastRandomStyle = result.style.id;
      return result;
    });
    const concurrency = normalizeConcurrency(cfg.concurrency);
    const routesEnabled = scenes.some(scene=>{const g=groupFor(scene);return g && (g.ref || (g.auto!==false && Array.isArray(g.backups) && g.backups.some(b=>b?.ref && b.enabled!==false)));});
    if (routesEnabled) { await ensureApiVaultLoaded(); checkLive(); if(ctx().extensionSettings!==taskOwner)throw makeUserAbortError(); }
    const profileMemo = new Map<string,LineProfile|undefined>();
    const lookup = (ref:string, backend:SceneLineGroup['backend']) => {
      const key=backend+'|'+ref;
      if (!profileMemo.has(key)) profileMemo.set(key,sceneConnection(ref,backend));
      return profileMemo.get(key);
    };
    // Resolve references after assembling each scene, before entering the rate gate.
    const bundles = new Map<string,Promise<VibeBundle | undefined>>();
    checkLive();
    let lastRecord: MessageIllustration | null = null;
    let completedCount = 0;
    let firstError: Error | null = null;
    let failedCount = 0;
    let failedStoryCount = 0;
    let cursor = 0;
    const generatedLocalSrcs: string[] = [];

    // 本批次的楼层、正文与 Swipe 已锁定。不要在每张图开工时反复读取挂载中的 DOM。
    const renderedStory = readRenderedStoryTextForFloor(messageId);
    const cleanStory = extractStoryBodyForDirector(renderedStory || message.mes, settings().thinkTags);
    const storyParasForMatch = cleanStory
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const sharedBatchBoxStyle = pickBonusBoxStyle(opts.bonusDraw?.boxTheme ?? cfg.bonus?.boxTheme ?? 'random');
    const runSceneIndex = async (i: number): Promise<void> => {
      checkLive();
      const sceneResult=scenes[i];
      // Respect known reference-edit capability before selecting a backup, not after losing a paid call.
      const mayNeedEdits=routesEnabled && sceneResult.cfg.backend==='openai' && sceneResult.cfg.oaiSendRefImages!==false &&
        (sceneResult.scene.cast!=='scenery' || !!sceneResult.scene.presentCharacters?.length) &&
        rosterState.entries.some(e=>e.enabled!==false && !!e.refImage?.trim());
      const planForLine=routesEnabled ? planLines(sceneResult,styles,lookup,mayNeedEdits ? next=>
        resolveOpenAiProtocol(next.oaiApiUrl,next.oaiModel,next.oaiProtocol)==='images' &&
        unsupportedEditsEndpoints.has(buildOpenAiImageEditsEndpointUrl(next.oaiApiUrl)+'::'+next.oaiModel.toLowerCase())
          ? '该线路不支持本次锁脸所需的参考图' : undefined : undefined) : undefined;
      const tag=sceneResult.adult?'NSFW':'SFW';
      const lease=planForLine ? await sceneAdmission.acquire(planForLine,concurrency,signal,s=>setStatus(tag+' · '+s)) : undefined;
      try {
      checkLive();
      const routed=lease?.choice;
      const cfg=routed?.cfg ?? sceneResult.cfg, style=routed?.style ?? sceneResult.style;
      const checkLine=()=>{
        checkLive();
        if(ctx().extensionSettings!==taskOwner)throw makeUserAbortError();
        if(routed?.check)routed.check();
        else if(routed){
          const now=getIllustConfig(), changed=cfg.backend==='novelai' ?
            now.naiApiRef!==cfg.naiApiRef || now.naiApiUrl!==cfg.naiApiUrl || now.naiApiKey!==cfg.naiApiKey :
            now.oaiApiRef!==cfg.oaiApiRef || now.oaiApiUrl!==cfg.oaiApiUrl || now.oaiApiKey!==cfg.oaiApiKey;
          if(changed)throw Error('当前生图连接已变更，本张未提交到新线路。');
        }
      };
      if(routed)checkLine();
      const {scene,sdOverride}=sceneResult;
      const routeNote=routed && lease ? {name:routed.name, rank:routed.index, reason:lease.reason, skipped:planForLine!.skipped} : undefined;
      const routeLabel=routeNote ? tag+' · '+(routeNote.rank?'备用 '+routeNote.rank:'主线路')+' '+routeNote.name+' · '+(cfg.backend==='novelai'?cfg.naiModel||'nai-diffusion-4-5-full':cfg.oaiModel||'image-2')+'（'+routeNote.reason+'）' : '';
      if (routeNote) setStatus(routeLabel+' · 准备出图'+(routeNote.skipped.length?'；'+routeNote.skipped.join('；'):''));
      const minIntervalMs = cfg.backend === 'comfyui' ? 250 : 1500;
      const backendLabel = routeLabel || (cfg.backend === 'novelai' ? 'NovelAI' : cfg.backend === 'sdwebui' ? 'SD WebUI' :
        cfg.backend === 'comfyui' ? 'ComfyUI' : `GPT / ${cfg.oaiModel || 'image-2'}`);
      const gateKey=routed?.key ?? rateKey(cfg);
      const bTheme = planBonusThemes[i] ?? null;
      const plan: DirectorScenePlan = {
        ...plans[i],
        directorModeId: plans[i].directorModeId || effectiveDirectorModeId,
      };
      const matchedPara = storyParasForMatch.find((p) => plan.anchorText && p.includes(plan.anchorText.slice(0, 10))) || '';
      const suppressDefaultOutfit = Boolean(
        bTheme ? bTheme.restyleOutfit : existingReplacingTarget?.bonusMeta?.restyleOutfit,
      );
      const allowFantasyHorns = Boolean(
        bTheme
          ? isHornedFantasyBonusTheme(bTheme)
          : existingReplacingTarget?.bonusMeta &&
              isHornedFantasyBonusTheme({
                id: existingReplacingTarget.bonusMeta.themeId,
                name: existingReplacingTarget.bonusMeta.themeName,
                prompt: '',
              }),
      );
      const isFullAnimalBonus = Boolean(
        bTheme
          ? isFullAnimalBonusTheme(bTheme)
          : existingReplacingTarget?.bonusMeta &&
              isFullAnimalBonusTheme({
                id: existingReplacingTarget.bonusMeta.themeId,
                name: existingReplacingTarget.bonusMeta.themeName,
                prompt: '',
              }),
      );
      const floorStoryForGate = bTheme
        ? [bTheme.name, bTheme.prompt, opts.bonusDraw?.customNote].filter(Boolean).join('\n')
        : existingReplacingTarget?.bonusMeta ? existingReplacingTarget.bonusMeta.themeName
        : (focusPassage || renderedStory || cleanStory);
      const styleName = style.name;
      const assembled = validateAndAssemblePrompts({
        plan: { ...scene, directorModeId: plan.directorModeId },
        directorModeId: plan.directorModeId,
        charAnchor,
        userAnchor,
        userSexHint,
        userPersonaDesc: user.description || undefined,
        roster: rosterState.entries,
        paragraphText: matchedPara,
        storyText: floorStoryForGate || undefined,
        style,
        backend: cfg.backend,
        naiModel: cfg.naiModel,
        naiUseCharPrompts: cfg.naiUseCharPrompts,
        naiNaturalLanguage: cfg.naiNaturalLanguage,
        naiQualityToggle: cfg.naiQualityToggle !== false,
        naiUcPreset: cfg.naiUcPreset ?? 'heavy',
        extraPositiveTags: cfg.extraPositiveTags,
        extraNegativeTags: cfg.extraNegativeTags,
        oaiModel: cfg.oaiModel,
        oaiPromptMode: cfg.oaiPromptMode,
        charName,
        userName: user.name,
        suppressDefaultOutfit,
        allowFantasyHorns,
        ...(isFullAnimalBonus ? { defaultActorForm: 'full_animal' as const } : {}),
      });

      if (cfg.sceneSettings) assembled.sceneChoice = {...sceneChoice({...sceneResult,cfg,style}), ...(routeNote && {line:routeNote})};
      if (bTheme && !opts.overridePlan && !opts.overridePlans?.length &&
          !bonusOutputMatches(bTheme,plan,assembled,cfg.backend==='novelai')) {
        batch?.record(bTheme.id, 'mismatch');
        return;
      }
      const oaiResolved = cfg.backend === 'openai' ? resolveOpenAiImageSize(cfg, plan) : null;
      const genSize = oaiResolved
        ? { width: oaiResolved.width, height: oaiResolved.height }
        : resolveGenerationSize(cfg, plan);
      const runCfg: GenerationConfig = { ...cfg, width: genSize.width, height: genSize.height, ...(routed && {[strictScene]:checkLine}) };
      const progressPrefix = plans.length > 1 ? `第 ${i + 1}/${plans.length} 张 · ` : (targetIllustId ? '正在重新生成 · ' : '');
      const prevReplacingSeed = targetIllustId
        ? readMessageIllustrations(c.chat?.[messageId] ?? message).find((x) => x.id === targetIllustId)?.seed
        : undefined;
      let actualSeed = opts.forceRandomSeed || cfg.seed < 0
        ? Math.floor(Math.random() * 2147483647)
        : cfg.seed + i;
      if (targetIllustId && prevReplacingSeed !== undefined && actualSeed === prevReplacingSeed) {
        actualSeed = Math.floor(Math.random() * 2147483647);
      }

      const bundleKey = JSON.stringify([cfg.backend,cfg.naiModel,cfg.naiApiRef,cfg.naiApiUrl,cfg.naiTransport,cfg.activeVibeIds,preferPrecise(cfg,assembled)]);
      if (!bundles.has(bundleKey)) bundles.set(bundleKey,prepareVibes(cfg,assembled,signal));
      const naiVibeBundle = await bundles.get(bundleKey);
      const result = await runWithIllustRateLimit<{ base64?: string; remoteUrl?: string; mime: string; model: string; naiHistory?: NaiGenerationRecord; naiSpend?: NaiGenerationSpend }>(
        gateKey,
        async () => {
          checkLive();
          if(routed)checkLine();
          lease?.entered();
          setStatus(`${progressPrefix}通过 ${backendLabel} 绘制「${plan.captionZh}」（${genSize.width}×${genSize.height}）…`);
          if (cfg.backend === 'novelai') return generateViaNovelAI(runCfg, assembled, actualSeed, naiVibeBundle, signal);
          if (cfg.backend === 'sdwebui') return generateViaSdWebui(runCfg, assembled, actualSeed, signal, sdOverride);
          if (cfg.backend === 'comfyui') return generateViaComfyUI(runCfg, assembled, actualSeed, signal);
          return generateViaOpenAIImage(runCfg, assembled, actualSeed, oaiResolved?.size ?? `${genSize.width}x${genSize.height}`, signal);
        },
        {
          concurrency,
          retryOnlyRateLimit: !!routed || cfg.backend === 'novelai',
          minIntervalMs,
          signal,
          onRetry: ({ attempt, maxRetries, waitMs, status }) => {
            const secText = (waitMs / 1000).toFixed(1).replace(/\.0$/, '');
            const reason = status === 429 ? '触发接口限流冷却' : `连接波动 (${status ?? '网络'})`;
            setStatus(`${progressPrefix}${routeLabel ? routeLabel+' · ' : ''}${reason}，${secText} 秒后自动重试 (${attempt}/${maxRetries})…`);
          },
        },
      );
      lease?.release(); // Persistence does not occupy a remote provider slot.
      // Already submitted: keep the result under the original owner, never write
      // it into whichever chat/swipe happens to occupy this index now.
      const imageUrl = await persistGeneratedImage(result.base64, result.remoteUrl, result.mime, imageOwner);
      if (!live() || (targetIllustId && !readMessageIllustrations(message).some(x => x.id === targetIllustId))) {
        reportDetachedImage(imageUrl);
        throw makeUserAbortError();
      }
      const createdAt = new Date().toISOString();
      const versionSnap: IllustrationVersion = {
        createdAt,
        imageUrl,
        backend: cfg.backend,
        model: result.model,
        seed: actualSeed,
        width: genSize.width,
        height: genSize.height,
        plan,
        assembled,
        ...(result.naiHistory ? { naiHistory: { ...result.naiHistory, styleName } } : {}),
        ...(result.naiSpend ? { naiSpend: result.naiSpend } : {}),
      };

      const existing = readMessageIllustrations(message);

      if (opts.replaceIllustId && i === 0) {
        const next = existing.map((it) => {
          if (it.id !== opts.replaceIllustId) return it;
          const priorVersions: IllustrationVersion[] = it.versions && it.versions.length > 0
            ? it.versions
            : [{
                createdAt: it.createdAt,
                imageUrl: it.imageUrl,
                backend: it.backend,
                model: it.model,
                seed: it.seed,
                width: it.width,
                height: it.height,
                plan: it.plan,
                assembled: it.assembled,
                ...(it.naiHistory ? { naiHistory: it.naiHistory } : {}),
                ...(it.naiSpend ? { naiSpend: it.naiSpend } : {}),
              }];
          const versions = [...priorVersions, versionSnap];
          const updated: MessageIllustration = {
            ...it,
            ...versionSnap,
            naiSpend: versionSnap.naiSpend,
            naiHistory: versionSnap.naiHistory,
            versions,
            activeVersionIndex: versions.length - 1,
            collapsed: false,
          };
          lastRecord = updated;
          return updated;
        });
        writeMessageIllustrations(messageId, next);
      } else {
        const existingFirstBonusBoxStyle = existing.find((it) => it.bonusMeta?.boxStyle)?.bonusMeta?.boxStyle;
        const resolvedCastNames =
          (plan.presentCharacters ?? []).map((p) => p.name).filter(Boolean).length > 0
            ? (plan.presentCharacters ?? []).map((p) => p.name).filter(Boolean)
            : opts.bonusDraw?.selectedCastNames && opts.bonusDraw.selectedCastNames.length > 0
              ? [...opts.bonusDraw.selectedCastNames]
              : undefined;
        const anyExistingBonusUnwrapped = existing.some((it) => Boolean(it.bonusMeta?.unwrapped));
        const bonusMeta: BonusIllustrationMeta | undefined = bTheme
          ? {
              themeId: bTheme.id,
              themeName: bTheme.name,
              categoryId: bTheme.category,
              categoryLabel: getBonusCategoryLabel(cfg.bonus, bTheme.category),
              boxStyle: existingFirstBonusBoxStyle ?? sharedBatchBoxStyle,
              unwrapped: anyExistingBonusUnwrapped || !(opts.bonusDraw?.startSealed ?? (cfg.bonus?.defaultSealed !== false)),
              restyleOutfit: bTheme.restyleOutfit,
              ...(plan.captionZh ? { note: plan.captionZh } : {}),
              ...(resolvedCastNames && resolvedCastNames.length > 0 ? { castNames: resolvedCastNames } : {}),
            }
          : undefined;
        const created: MessageIllustration = {
          id: `ill_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`,
          ...versionSnap,
          versions: [versionSnap],
          activeVersionIndex: 0,
          ...(bonusMeta ? { bonusMeta } : {}),
        };
        lastRecord = created;
        writeMessageIllustrations(messageId, [...existing, created]);
        if (bonusMeta) batch?.record(bonusMeta.themeId, bonusMeta);
      }
      const localRef = parseLocalUserImageRef(
        imageUrl,
        typeof window !== 'undefined' ? window.location.origin : undefined,
      );
      if (localRef) generatedLocalSrcs.push(localRef.src);
      completedCount++;
      } catch(error) {
        if(lease && !signal.aborted && !isAbortError(error) && !(error instanceof NaiImageUnconfirmed) &&
            (error instanceof TypeError || error instanceof IllustHttpError && (error.status===408 || error.status>=500))) {
          throw Error(lease.choice.name+'：提交结果未确认，未跨站重发，请先检查该站的生图记录。');
        }
        throw error;
      } finally {lease?.release();}
    };

    // Do not trap an entire batch behind the outer concurrency=1 worker: it is a per-endpoint
    // limit. Let distinct eligible endpoints admit work, bounded to four local workers.
    const lanes=routesEnabled ? scenes.reduce((max,scene)=>{
      const g=groupFor(scene);
      return Math.max(max,g && g.auto!==false && Array.isArray(g.backups) ? 1+g.backups.filter(b=>b?.ref && b.enabled!==false).length : 1);
    },1) : 1;
    const workerCount = Math.min(plans.length,normalizeConcurrency(concurrency*lanes));
    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (cursor < plans.length && live()) {
          const idx = cursor++;
          try {
            await runSceneIndex(idx);
          } catch (err) {
            if (signal.aborted || isAbortError(err)) {
              if (!firstError) firstError = err instanceof Error ? err : makeUserAbortError();
              break;
            }
            const failedTheme = planBonusThemes[idx];
            if (failedTheme) {
              if (err instanceof ImageOrderPending) {
                bonusOrderPending = true;
                batch?.record(failedTheme.id, 'orderPending');
              } else batch?.record(failedTheme.id, err instanceof NaiImageUnconfirmed ? 'unconfirmed' : 'failed');
            }
            else failedStoryCount++;
            failedCount++;
            if (!firstError) firstError = err instanceof Error ? err : new Error(String(err));
          }
        }
      }),
    );

    if (live() && generatedLocalSrcs.length > 0) {
      notifyPrivateGeneratedImages({
        role: charName || undefined,
        chatId: c.chatId ? String(c.chatId) : undefined,
        srcs: generatedLocalSrcs,
      });
    }

    if (!live()) {
      return lastRecord;
    }

    const batchError = firstError as Error | null;
    if (batch && batchError && !(batchError instanceof NaiImageUnconfirmed) && !(batchError instanceof ImageOrderPending)) bonusError = batchError.message;
    if (completedCount === 0 && firstError) {
      throw firstError;
    }
    if (batch && failedStoryCount) {
      setErr(`正文插图中有 ${failedStoryCount} 张未成功。`);
    }
    if (!batch && cfg.backend === 'novelai' && completedCount > 0 && completedCount === plans.length && !firstError) {
      toast('success', completedCount === 1 ? '图片已生成。' : '已生成 ' + completedCount + ' 张图片。', APP_NAME, { timeOut: 2000 });
    }
    if (!batch && failedCount > 0 && firstError) {
      const partialErr = firstError as Error;
      toast('warning', `已完成 ${completedCount}/${plans.length} 张插图，其中 ${failedCount} 张未成功：${partialErr.message}`, `${APP_NAME} · 部分出图完成`, { timeOut: 8000 });
    }
    return lastRecord;
  } catch (e) {
    if (!live() || isAbortError(e)) {
      return null;
    }
    const msg = directorFloorError((e as Error).message || String(e));
    if (batch) {
      if (!bonusPlansReceived) {
        for (const theme of batch.themes) batch.record(theme.id, 'director');
      }
      if (!(e instanceof NaiImageUnconfirmed) && !(e instanceof ImageOrderPending)) bonusError = msg;
      return null;
    }
    setErr(msg);
    if (e instanceof NaiImageUnconfirmed || e instanceof ImageOrderPending) toast('warning', msg, APP_NAME);
    else toast('error', `${msg} · 点此重试提词`, APP_NAME, {
      timeOut: 12000,
      onclick: () => { void retryFloorIllustration(messageId); },
    });
    return null;
  } finally {
    try {
      // Only publish a retry on the exact floor that owns this run. Emit the
      // per-invocation result even after cancellation so mobile doesn't keep spinning.
      if (batch) {
        const stopped = signal.aborted || !live();
        const { retry, ...result } = batch.result(stopped);
        if (!stopped && (retry.length || bonusOrderPending)) {
          if (retry.length) pendingBonusRetries.set(messageId, {
            target,
            draw: {
              ...(opts.bonusDraw ?? { useStoryMood: true, channelId: cfg.bonus?.channelId }),
              themes: retry,
            },
          });
          if (bonusError) result.summary = result.requested === 1 ? bonusError : result.summary + '。' + bonusError;
          setErr(result.summary);
          if (!opts.onBonusResult) toast('warning', result.summary, APP_NAME, { timeOut: 6000, escapeHtml: true });
        }
        if (result.cards.length) {
          try {
            const latest = getBonusSettings().recentThemeIds;
            updateBonusSettings({ recentThemeIds: [...latest, ...result.cards.map(card => card.themeId)].slice(-12) });
          } catch {
            toast('warning', '图片已保存，但无法更新最近抽取记录。');
          }
        }
        try {
          opts.onBonusResult?.(result);
        } catch {
          console.warn('[StarPort] 无法展示盲盒结果');
        }
      }
    } finally {
      if (ownsSlot()) {
        setStatus(null);
        if (targetIllustId) activeIllustAborts.delete(targetIllustId);
        else {
          activeFloorAborts.delete(messageId);
          if (generatingFloorAnchors.value[messageId]) {
            const nextAnchors = { ...generatingFloorAnchors.value };
            delete nextAnchors[messageId];
            generatingFloorAnchors.value = nextAnchors;
          }
        }
      }
    }
  }
}

export async function generateIllustrationForMessage(
  messageId: number,
  opts: Parameters<typeof generateIllustrationForMessageInternal>[1] = {},
): Promise<MessageIllustration | null> {
  const locks = navigator.locks;
  if (!locks) return generateIllustrationForMessageInternal(messageId, opts);
  const c = ctx();
  const target = captureIllustrationTarget(c, messageId);
  const taskKey = [
    'starport-illust',
    target.chat,
    target.entity,
    target.floor,
    target.swipe,
    opts.replaceIllustId || 'story',
    opts.bonusDraw?.themes?.length ? 'bonus' : 'normal',
  ].join(':');
  return locks.request(taskKey, { ifAvailable: true }, async (lock) => {
    if (!lock) {
      toast('info', '这个楼层正在另一个标签页生成插图，请稍候…');
      return null;
    }
    return generateIllustrationForMessageInternal(messageId, opts);
  });
}

/**
 * 聊天侧栏「手写画面」直生插图入楼：
 * - `mode === 'en-tags'`：跳过慢速 AI 导演大模型，直接把玩家手写的英文 Tag 与角色库外貌合成出图挂入目标楼层；
 * - `mode === 'zh-director'`：将玩家手写的中文画面构想交给 AI 导演精准拆解并结合当前角色库外貌生成插图。
 */
export async function generateManualFloorIllustration(
  messageId: number,
  rawInput: string,
  opts: { mode: 'zh-director' | 'en-tags'; cast?: 'char' | 'user' | 'both' | 'scenery' },
): Promise<MessageIllustration | null> {
  const text = rawInput.trim();
  if (!text) {
    toast('warning', '请先输入想画的画面描述或英文 Tag');
    return null;
  }
  if (opts.mode === 'zh-director') {
    return generateIllustrationForMessage(messageId, { focusPassage: text });
  }
  const cast = opts.cast ?? 'char';
  const plan: DirectorScenePlan = {
    cast,
    orientation: cast === 'both' || cast === 'scenery' ? 'landscape' : 'portrait',
    anchorText: '',
    captionZh: `手写画面 · ${text.slice(0, 14)}`,
    charDynamicTags: cast === 'char' || cast === 'both' ? text : '',
    userDynamicTags: cast === 'user' ? text : '',
    interactionTags: 'upper body, detailed composition',
    sceneTags: cast === 'scenery' ? text : 'detailed background, atmospheric lighting',
    nlSummary: text,
  };
  return generateIllustrationForMessage(messageId, { overridePlan: plan, forceRandomSeed: true });
}

/**
 * 全局生图页「试画样图 / 测试连接」：
 * 跳过 AI 导演大模型，直接用当前选中的生图通道、模型、画师串、Vibe 与正负面提示词生成一张预览样图，
 * 既可 1 秒验证接口连通性，又能直观预览新画师串效果（支持一键设为该画师串的封面图）。
 */
export async function generateSampleTestImage(customTags?: string): Promise<MessageIllustration> {
  const cfg = getIllustConfig();
  const style = activeStylePreset();
  const styleName = style.name;
  const sampleTags = (customTags ?? '').trim() || 'silver hair, long hair, blue eyes, white blouse, gentle smile, looking at viewer, upper body';
  const plan: DirectorScenePlan = {
    cast: 'char',
    orientation: 'portrait',
    anchorText: '',
    captionZh: `画风样图 · ${style.name}`,
    charDynamicTags: sampleTags,
    userDynamicTags: '',
    interactionTags: 'upper body, soft sunlight through window',
    sceneTags: 'cozy study room, sunlit dust motes, depth of field',
    nlSummary: customTags?.trim() || 'A refined anime portrait of a young girl with long silver hair and luminous blue eyes smiling gently beside a sunlit window.',
  };
  const assembled = validateAndAssemblePrompts({
    plan,
    style,
    backend: cfg.backend,
    naiModel: cfg.naiModel,
    naiUseCharPrompts: cfg.naiUseCharPrompts,
    naiNaturalLanguage: cfg.naiNaturalLanguage,
    naiQualityToggle: cfg.naiQualityToggle !== false,
    naiUcPreset: cfg.naiUcPreset ?? 'heavy',
    extraPositiveTags: cfg.extraPositiveTags,
    extraNegativeTags: cfg.extraNegativeTags,
    oaiModel: cfg.oaiModel,
    oaiPromptMode: cfg.oaiPromptMode,
  });

  const oaiResolved = cfg.backend === 'openai' ? resolveOpenAiImageSize(cfg, plan) : null;
  const genSize = oaiResolved
    ? { width: oaiResolved.width, height: oaiResolved.height }
    : resolveGenerationSize(cfg, plan);
  const runCfg: IllustConfig = { ...cfg, width: genSize.width, height: genSize.height };
  const seed = Math.floor(Math.random() * 2147483647);

  const naiVibeBundle = await prepareVibes(cfg,assembled);

  const res: { base64?: string; remoteUrl?: string; mime: string; model: string; naiHistory?: NaiGenerationRecord; naiSpend?: NaiGenerationSpend } = cfg.backend === 'novelai'
    ? await generateViaNovelAI(runCfg, assembled, seed, naiVibeBundle)
    : cfg.backend === 'sdwebui'
      ? await generateViaSdWebui(runCfg, assembled, seed)
      : cfg.backend === 'comfyui'
        ? await generateViaComfyUI(runCfg, assembled, seed)
        : await generateViaOpenAIImage(runCfg, assembled, seed, oaiResolved?.size ?? `${genSize.width}x${genSize.height}`);

  const imageUrl = await persistGeneratedImage(res.base64, res.remoteUrl, res.mime);
  return {
    id: `sample_${Date.now()}`,
    createdAt: new Date().toISOString(),
    imageUrl,
    backend: cfg.backend,
    model: res.model,
    seed,
    width: genSize.width,
    height: genSize.height,
    plan,
    assembled,
    ...(res.naiHistory ? { naiHistory: { ...res.naiHistory, styleName } } : {}),
    ...(res.naiSpend ? { naiSpend: res.naiSpend } : {}),
  };
}

export interface RawIllustGenerateOptions {
  /** 英文 Tag 或自然语言画面提示词 */
  prompt: string;
  /** 可选额外负面提示词 */
  negativePrompt?: string;
  /** 画面人数类型（默认 `'char'`；设 `'scenery'` 时不注入人物锁脸） */
  cast?: 'char' | 'user' | 'both' | 'scenery';
  /** 横竖构图（默认按全局配置，也可显式指定 `'portrait'` / `'landscape'`） */
  orientation?: 'portrait' | 'landscape';
  /** 显式像素宽（可选） */
  width?: number;
  /** 显式像素高（可选） */
  height?: number;
  /** 显式随机种子（可选，默认随机） */
  seed?: number;
  /** 是否套用当前激活的画师串/画风预设（默认 `true`） */
  useActiveStyle?: boolean;
  /** 是否结合当前角色库五官锁脸（默认 `false`，纯按传入 `prompt` 出图；置 `true` 时自动匹配出镜角色锁脸） */
  useRosterLocks?: boolean;
  /** 是否将生成的图片落盘至酒馆 `/user/images/` 并返回短路径（默认 `true`；置 `false` 时直接返回 Data URL / 远端 URL） */
  persistToServer?: boolean;
}

export interface RawIllustGenerateResult {
  imageUrl: string;
  backend: IllustBackendId;
  model: string;
  width: number;
  height: number;
  seed: number;
  prompt: string;
  negativePrompt: string;
}

/**
 * 面向前端角色卡状态栏、内嵌 iframe、酒馆助手脚本与斜杠命令的纯生图接口：
 * 不改写任何聊天楼层 `message.extra`，走统一限流队列生成图片并直接返回可用的 `imageUrl`。
 */
export async function generateRawIllustration(opts: RawIllustGenerateOptions): Promise<RawIllustGenerateResult> {
  const rawPrompt = String(opts?.prompt ?? '').trim();
  if (!rawPrompt) {
    throw new Error('generateImageRaw: prompt 不能为空');
  }
  const cfg = getIllustConfig();
  const useStyle = opts.useActiveStyle !== false;
  const style = useStyle ? activeStylePreset() : null;
  const cast = opts.cast ?? 'char';
  const plan: DirectorScenePlan = {
    cast,
    ...(opts.orientation ? { orientation: opts.orientation } : {}),
    anchorText: '',
    captionZh: rawPrompt.slice(0, 24),
    charDynamicTags: cast === 'char' || cast === 'both' ? rawPrompt : '',
    userDynamicTags: cast === 'user' ? rawPrompt : '',
    interactionTags: '',
    sceneTags: cast === 'scenery' ? rawPrompt : '',
    nlSummary: rawPrompt,
  };

  const char = currentCharacter();
  const user = activeUserInfo();
  const roster = opts.useRosterLocks ? getEffectiveChatRosterState().entries : [];
  const assembled = validateAndAssemblePrompts({
    plan,
    style,
    roster,
    charName: char?.name ? String(char.name) : undefined,
    userName: user.name || undefined,
    backend: cfg.backend,
    naiModel: cfg.naiModel,
    naiUseCharPrompts: opts.useRosterLocks ? cfg.naiUseCharPrompts : false,
    naiNaturalLanguage: cfg.naiNaturalLanguage,
    naiQualityToggle: cfg.naiQualityToggle !== false,
    naiUcPreset: cfg.naiUcPreset ?? 'heavy',
    extraPositiveTags: useStyle ? cfg.extraPositiveTags : '',
    extraNegativeTags: [useStyle ? cfg.extraNegativeTags : '', opts.negativePrompt ?? ''].filter(Boolean).join(', '),
    oaiModel: cfg.oaiModel,
    oaiPromptMode: cfg.oaiPromptMode,
  });

  const oaiResolved = cfg.backend === 'openai' ? resolveOpenAiImageSize(cfg, plan) : null;
  const autoSize = oaiResolved
    ? { width: oaiResolved.width, height: oaiResolved.height }
    : resolveGenerationSize(cfg, plan);
  const width = typeof opts.width === 'number' && opts.width >= 256 ? Math.round(opts.width / 64) * 64 : autoSize.width;
  const height = typeof opts.height === 'number' && opts.height >= 256 ? Math.round(opts.height / 64) * 64 : autoSize.height;
  const runCfg: IllustConfig = { ...cfg, width, height };
  const seed = typeof opts.seed === 'number' && opts.seed >= 0
    ? Math.floor(opts.seed)
    : Math.floor(Math.random() * 2147483647);

  const naiVibeBundle = useStyle ? await prepareVibes(cfg,assembled) : undefined;

  const gateKey = cfg.backend === 'novelai'
    ? `novelai::${trimSlash(cfg.naiApiUrl) || 'https://image.novelai.net'}`
    : cfg.backend === 'sdwebui'
      ? `sdwebui::${trimSlash(cfg.sdApiUrl) || 'http://127.0.0.1:7860'}`
      : cfg.backend === 'comfyui'
        ? `comfyui::${trimSlash(cfg.comfyApiUrl) || 'http://127.0.0.1:8188'}`
        : `openai::${trimSlash(cfg.oaiApiUrl) || 'https://api.openai.com'}`;

  const res = await runWithIllustRateLimit<{ base64?: string; remoteUrl?: string; mime: string; model: string }>(
    gateKey,
    async () => {
      if (cfg.backend === 'novelai') return generateViaNovelAI(runCfg, assembled, seed, naiVibeBundle);
      if (cfg.backend === 'sdwebui') return generateViaSdWebui(runCfg, assembled, seed);
      if (cfg.backend === 'comfyui') return generateViaComfyUI(runCfg, assembled, seed);
      return generateViaOpenAIImage(runCfg, assembled, seed, oaiResolved?.size ?? `${width}x${height}`);
    },
    {
      concurrency: normalizeConcurrency(cfg.concurrency),
      retryOnlyRateLimit: cfg.backend === 'novelai',
      minIntervalMs: cfg.backend === 'comfyui' ? 250 : 1500,
    },
  );

  const imageUrl = opts.persistToServer === false
    ? (res.base64 ? `data:${res.mime};base64,${res.base64}` : (res.remoteUrl || ''))
    : await persistGeneratedImage(res.base64, res.remoteUrl, res.mime);

  return {
    imageUrl,
    backend: cfg.backend,
    model: res.model,
    width,
    height,
    seed,
    prompt: assembled.fullPrompt,
    negativePrompt: assembled.negativePrompt,
  };
}

// ------------------------------------------------ 一键回写 User 人设衣柜头像 ---

async function imageUrlToBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`读取插图失败（HTTP ${res.status}）`);
  return res.blob();
}

export async function setIllustrationAsCurrentUserAvatar(imageUrl: string): Promise<void> {
  const user = activeUserInfo();
  if (!user.id) {
    toast('warning', '当前尚未选中具体的 User 人设，请先在人设面板创建或选择一个 User。');
    return;
  }
  const blob = await imageUrlToBlob(imageUrl);
  await setPersonaAvatarFromBlob(user.id, blob);
  toast('success', `已将插图设为当前人设「${user.name}」的头像！`);
}

const pendingRotationUsers = new Set<string>();

/** Keep a separate copy so deleting a generated illustration cannot break a floor's avatar. */
export async function addIllustrationToUserRotation(imageUrl: string, caption: string): Promise<void> {
  const user = activeUserInfo();
  if (!user.id) {
    toast('warning', '请先选择一个 User 人设，再把图片加入它的轮换池。');
    return;
  }
  if (pendingRotationUsers.has(user.id)) {
    toast('info', '正在添加图片，请稍等。');
    return;
  }
  pendingRotationUsers.add(user.id);
  const target = { kind: 'persona' as const, id: user.id };
  try {
    const blob = await imageUrlToBlob(imageUrl);
    const ext = ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' } as Record<string, string>)[blob.type];
    if (!ext) throw new Error('这张插图不是受支持的图片格式。');
    const digest = await globalThis.crypto.subtle?.digest('SHA-256', await blob.arrayBuffer());
    const sourceHash = digest ? Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('') : undefined;
    if (sourceHash && avatarRotation(target).images.some((entry) => entry.sourceHash === sourceHash)) {
      toast('info', `这张插图已经在「${user.name}」的头像轮换池里。`);
      return;
    }
    const name = caption.trim().slice(0, 55) || '星绘插图';
    const copy = await uploadRotationImage(new File([blob], `${name}.${ext}`, { type: blob.type }));
    updateAvatarRotation(target, { images: [...avatarRotation(target).images, { ...copy, ...(sourceHash ? { sourceHash } : {}) }] });
    toast('success', `已加入「${user.name}」的头像轮换池，当前头像不变。`);
  } catch (error) {
    toast('error', `没能加入头像轮换池：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    pendingRotationUsers.delete(user.id);
  }
}

export async function createNewUserPersonaFromIllustration(imageUrl: string, suggestedName?: string): Promise<string | null> {
  const name = await ctx().Popup?.show?.input?.('用这张插图新建 User 人设', '请输入新人设名字：', suggestedName || activeUserInfo().name || '新角色', {
    okButton: '创建人设',
    cancelButton: '取消',
  });
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) return null;
  const blob = await imageUrlToBlob(imageUrl);
  const file = new File([blob], 'illust-persona.png', { type: blob.type || 'image/png' });
  const objectUrl = URL.createObjectURL(file);
  const id = await createPersona({
    name: cleanName,
    description: activeUserInfo().description || '',
    avatar: { file, url: objectUrl },
  });
  toast('success', `已用该插图创建新人设「${cleanName}」！`);
  return id;
}

// ------------------------------------------------ 柏宝绘 (ST-BaiBai-Image) 自动读取与接管 ---

export function activeBaiBaiImageExtId(): string | null {
  const names: string[] = loaded.extensions?.extensionNames ?? [];
  const disabled: string[] = ctx().extensionSettings?.disabledExtensions ?? [];
  for (const n of names) {
    if (!n.startsWith('third-party/') || disabled.includes(n)) continue;
    try {
      const m = loaded.extensions?.getExtensionManifest?.(n);
      if (n === 'third-party/ST-BaiBai-Image' || m?.display_name === '柏宝绘') return n;
    } catch { /* ignore */ }
  }
  return null;
}

function syncBaiBaiAnchors(candidates: BaiBaiCharCandidate[], overwrite: boolean, localOnly = false): number {
  if (!candidates.length) return 0;
  const c = ctx();
  const s = settings();
  const active = currentCharacter();
  const activeUser = currentPersona();
  const local = new Set(localOnly ? [] : parseBaiBaiCharEntries(c.chatMetadata?.baibai_image_char_tags).map(v => v.name));
  const globalNames = new Set(localOnly ? [] : parseBaiBaiCharEntries(c.extensionSettings?.baibai_image_char_global).map(v => v.name));
  const byCard = new Map<string, string>();
  const byUser = new Map<string, string>();
  const remember = (map: Map<string, string>, name: string, id: string) => {
    if (id && name) map.set(name, map.has(name) && map.get(name) !== id ? '' : id);
  };
  if (!localOnly && candidates.some(v => globalNames.has(v.name) && !local.has(v.name))) {
    for (const ch of c.characters ?? []) remember(byCard, String(ch?.name ?? '').trim(), ch?.avatar);
    for (const [id, name] of Object.entries(c.powerUserSettings?.personas ?? {})) remember(byUser, String(name).trim(), id);
  }
  let changed = 0;
  for (const cand of candidates) {
    // Chat tags and the live plugin API can contain secondary story characters.
    // A display name from that scope must never address an unrelated card.
    const scoped = localOnly || local.has(cand.name) || !globalNames.has(cand.name);
    const card = scoped ? (String(active?.name ?? '').trim() === cand.name ? active?.avatar : '') : byCard.get(cand.name);
    const user = scoped ? (!card && activeUser && personaName(activeUser).trim() === cand.name ? activeUser : '') : byUser.get(cand.name);
    const anchor = () => ({ ...cand, updatedAt: new Date().toISOString() });
    if (card && (overwrite || (!s.deleted?.charAppearances?.[card] && !s.charAppearances[card]))) {
      s.charAppearances[card] = anchor();
      if (s.deleted?.charAppearances) delete s.deleted.charAppearances[card];
      changed++;
    }
    if (user && (overwrite || (!s.deleted?.personaAppearances?.[user] && !s.personaAppearances[user]))) {
      s.personaAppearances[user] = anchor();
      if (s.deleted?.personaAppearances) delete s.deleted.personaAppearances[user];
      changed++;
    }
  }
  return changed;
}

function syncCurrentBaiBaiChat() {
  const c = ctx();
  if (!c.extensionSettings?.baibai_image || !c.chatMetadata?.baibai_image_char_tags) return;
  const byName = new Map(parseBaiBaiCharEntries(c.chatMetadata.baibai_image_char_tags).map(v => [v.name, v]));
  if (syncBaiBaiAnchors([...byName.values()], false, true)) {
    saveSettings();
    illustTick.value++;
  }
}

export function inspectBaiBaiSnapshot(): BaiBaiMigrationBundle {
  const c = ctx();
  const es = c.extensionSettings ?? {};
  let pubChars: unknown = undefined;
  try {
    pubChars = (window as Any).STBaiBaiImage?.getCharacters?.()?.characters;
  } catch { /* ignore */ }
  return extractBaiBaiMigrationData({
    baibaiImage: es.baibai_image,
    sharedChannels: es.baibai_api_channels,
    globalCharTags: es.baibai_image_char_global,
    chatCharTags: c.chatMetadata?.baibai_image_char_tags,
    publicCharacters: pubChars,
  });
}

/**
 * 从酒馆 `extensionSettings.baibai_image`（及共享副 API / 全局角色库）自动读取画师串库、生图参数与外貌底包。
 * - 首次启动时（`!baibaiImportedAt`）自动完整读取画师串、激活方案配置与角色外貌；
 * - 后续启动做无损增量合并（只补新增画师串与空缺外貌锚点，不覆盖你在星港里手动改过的设置）；
 * - 手动点「重新同步」时传 `overwriteConfig: true` 可强制按柏宝绘最新状态刷新。
 */
export function syncFromBaiBaiImage(opts: { overwriteConfig?: boolean; silent?: boolean } = {}): BaiBaiMigrationBundle {
  const bundle = inspectBaiBaiSnapshot();
  if (!bundle.found) {
    if (!opts.silent) toast('info', '未在当前酒馆设置中检测到「柏宝绘」配置记录。');
    return bundle;
  }

  const s = settings();
  const deletedStyles = s.deleted?.stylePresets ?? {};
  const isFirstImport = !s.illust?.baibaiImportedAt;
  const shouldApplyConfig = isFirstImport || Boolean(opts.overwriteConfig);

  let importedStyles = 0;
  for (const preset of bundle.stylePresets) {
    if (!opts.overwriteConfig && deletedStyles[preset.id]) continue;
    if (opts.overwriteConfig || !s.stylePresets[preset.id]) {
      s.stylePresets[preset.id] = { ...preset, addedAt: styleAddedAt(s.stylePresets[preset.id], preset.id) };
      delete deletedStyles[preset.id];
      importedStyles++;
    }
  }

  if (shouldApplyConfig) {
    const now = new Date().toISOString();
    s.illust = savedChatConfig({
      ...getIllustConfig(),
      ...unlinkedApiFields(getIllustConfig(), bundle.illustPatch),
      ...bundle.illustPatch,
      baibaiImportedAt: now,
      updatedAt: now,
    }, s.illust?.enabled);
    writeLocalIllustBackup(s.illust);
  }

  // Full migration may match global entries only when their target is unambiguous.
  let matchedChars = syncBaiBaiAnchors(bundle.charCandidates, Boolean(opts.overwriteConfig));

  // 无损同步柏宝绘全局角色固定外貌库 (`baibai_image_char_global`) 到星港全局角色锁脸库
  const bbiGlobalRoster = extractBaiBaiRosterEntries(ctx().extensionSettings?.baibai_image_char_global);
  const deletedRoster = s.deleted?.charRoster ?? {};
  for (const item of bbiGlobalRoster) {
    if (!opts.overwriteConfig && deletedRoster[item.id]) continue;
    if (opts.overwriteConfig || !s.charRoster[item.id]) {
      s.charRoster[item.id] = item;
      delete deletedRoster[item.id];
      matchedChars++;
    }
  }

  // 无损增量合入柏宝绘冬雪版自建番外特典与内置微调（不覆盖玩家本地触发模式与皮肤偏好）
  let importedBonusCount = 0;
  if (bundle.bonusLibrary) {
    const curIllust = s.illust ?? getIllustConfig();
    const curBonus = normalizeBonusSettings(curIllust.bonus);
    const mergedBonus = applyBonusLibrarySelectiveImport(curBonus, bundle.bonusLibrary, {
      mode: 'merge',
      dupStrategy: opts.overwriteConfig ? 'overwrite' : 'skip',
      categoryStrategy: 'keep',
    });
    if (mergedBonus.added > 0 || mergedBonus.overwritten > 0) {
      s.illust = {
        ...curIllust,
        bonus: mergedBonus.next,
      };
      importedBonusCount = mergedBonus.added + mergedBonus.overwritten;
    }
  }

  if (shouldApplyConfig || importedStyles > 0 || matchedChars > 0 || importedBonusCount > 0) {
    saveSettings();
    illustTick.value++;
  }

  // 后台异步无损同步柏宝绘 Vibe 编码缓存（不阻塞同步调用）
  if (bundle.vibes.length > 0) {
    void syncBaiBaiVibesToStore(bundle.vibes, {
      overwrite: Boolean(opts.overwriteConfig),
      onTick: () => { illustTick.value++; },
    });
  }

  if (!opts.silent) {
    const parts = [
      `画师串 ${bundle.summary.artistCount} 条`,
      bundle.summary.vibeCount > 0 ? `Vibe ${bundle.summary.vibeCount} 张` : '',
      bundle.summary.activeEndpointName ? `接入点「${bundle.summary.activeEndpointName}」` : '',
      bundle.summary.directorChannelName ? `导演副 API「${bundle.summary.directorChannelName}」` : '',
      matchedChars > 0 ? `外貌锚点 ${matchedChars} 项` : '',
      importedBonusCount > 0 ? `番外特典 ${importedBonusCount} 套` : '',
    ].filter(Boolean);
    toast('success', `已从柏宝绘同步：${parts.join(' · ')}`);
  }

  return bundle;
}

/** 一键在星港内套用柏宝绘已存的某套 NAI 出图方案（联动切换接入点、Key、模型、画师串、Vibe、横竖比与采样参数） */
export function applyBaiBaiPlan(plan: BaiBaiPlanOption, quiet = false, opts: UpdateIllustOptions = {}): void {
  const cleanUrl = plan.endpointUrl.replace(/\/+$/, '');
  const isOfficial = cleanUrl === 'https://image.novelai.net';
  const patch: Partial<IllustConfig> = {
    backend: 'novelai',
    naiMode: plan.endpointKey || !isOfficial ? 'direct' : 'st-proxy',
    naiApiUrl: cleanUrl,
    naiModel: plan.model,
    sampler: plan.sampler,
    steps: plan.steps,
    cfgScale: plan.cfgScale,
    naiCfgRescale: plan.cfgRescale,
    naiNoiseSchedule: plan.noiseSchedule,
    naiVarietyBoost: plan.varietyBoost,
    naiNaturalLanguage: plan.naturalLanguage,
    orientationMode: plan.orientationMode,
    portraitWidth: plan.portraitWidth,
    portraitHeight: plan.portraitHeight,
    landscapeWidth: plan.landscapeWidth,
    landscapeHeight: plan.landscapeHeight,
    seed: plan.seed,
    width: plan.width,
    height: plan.height,
  };
  if (plan.endpointKey) patch.naiApiKey = plan.endpointKey;
  if (plan.artistStyleId && settings().stylePresets[plan.artistStyleId]) {
    patch.activeStyleId = plan.artistStyleId;
  }
  if (Array.isArray(plan.vibeIds)) {
    const validVibes = plan.vibeIds.filter((vid) => Boolean(settings().vibes?.[vid]));
    patch.activeVibeIds = validVibes;
  }
  if (typeof plan.normalizeRefStrength === 'boolean') {
    patch.naiNormalizeVibeStrength = plan.normalizeRefStrength;
  }
  updateIllustConfig(patch, opts);
  if (!quiet) toast('success', `已套用方案「${plan.name}」（${plan.endpointName} · ${plan.model}）`);
}

/** 读取当前正在生效的生图目标编码（支持星港原生 `profile:<id>`、柏宝绘 `plan:<id>`、GPT `gpt:<styleId>` 与画师串 `style:<id>`） */
export function currentLiveIllustTarget(): string {
  const cfg = getIllustConfig();
  if (cfg.activeProfileId && settings().illustProfiles?.[cfg.activeProfileId]) {
    const prof = settings().illustProfiles[cfg.activeProfileId];
    if (prof.backend === cfg.backend && prof.activeStyleId === cfg.activeStyleId) {
      return `profile:${prof.id}`;
    }
  }
  if (cfg.backend === 'novelai') {
    const bbi = inspectBaiBaiSnapshot();
    const hitPlan = bbi.plans.find(
      (pl) =>
        cfg.naiApiUrl === pl.endpointUrl.replace(/\/+$/, '') &&
        cfg.naiModel === pl.model &&
        (!pl.artistStyleId || cfg.activeStyleId === pl.artistStyleId),
    );
    if (hitPlan) return `plan:${hitPlan.id}`;
  }
  if (cfg.backend === 'openai') {
    return `gpt:${activeStylePreset().id}`;
  }
  return `style:${activeStylePreset().id}`;
}

/** 按角色卡绑定编码切换生图画风或整套方案（自动对齐对应的 GPT / NovelAI 通道） */
export function applyIllustTarget(rawTarget: string, quiet = true, opts: UpdateIllustOptions = {}): boolean {
  const s = String(rawTarget || '').trim();
  if (s.startsWith('profile:')) {
    return applyIllustProfile(s.slice(8), quiet, opts);
  }
  if (s.startsWith('plan:')) {
    const planId = s.slice(5);
    const plan = inspectBaiBaiSnapshot().plans.find((p) => p.id === planId);
    if (!plan) return false;
    applyBaiBaiPlan(plan, quiet, opts);
    return true;
  }
  if (s.startsWith('gpt:')) {
    const styleId = s.slice(4);
    const hit = allStylePresets().find((x) => x.id === styleId);
    if (!hit) return false;
    updateIllustConfig({ backend: 'openai', activeStyleId: hit.id }, opts);
    if (!quiet) toast('success', `已切换为 GPT 生图画风「${hit.name}」`);
    return true;
  }
  if (s.startsWith('style:')) {
    const styleId = s.slice(6);
    const hit = allStylePresets().find((x) => x.id === styleId);
    if (!hit) return false;
    if (isGptNaturalOnlyStyle(hit)) {
      updateIllustConfig({ backend: 'openai', activeStyleId: hit.id }, opts);
    } else if (isNaiArtistOnlyStyle(hit)) {
      updateIllustConfig({ backend: 'novelai', activeStyleId: hit.id }, opts);
    } else {
      updateIllustConfig({ activeStyleId: hit.id }, opts);
    }
    return true;
  }
  return false;
}

export function illustTargetLabel(rawTarget: string | undefined): string {
  const s = String(rawTarget || '').trim();
  if (s.startsWith('profile:')) {
    const prof = settings().illustProfiles?.[s.slice(8)];
    return prof ? `方案 · ${prof.name}` : '已删方案';
  }
  if (s.startsWith('plan:')) {
    const p = inspectBaiBaiSnapshot().plans.find((x) => x.id === s.slice(5));
    return p ? `NAI 方案 · ${p.name}` : '已删方案';
  }
  if (s.startsWith('gpt:')) {
    const st = allStylePresets().find((x) => x.id === s.slice(4));
    return st ? `GPT · ${st.name}` : '已删画风';
  }
  if (s.startsWith('style:')) {
    const st = allStylePresets().find((x) => x.id === s.slice(6));
    if (!st) return '已删画风';
    return isGptNaturalOnlyStyle(st) ? `GPT · ${st.name}` : st.name;
  }
  const cfg = getIllustConfig();
  const cur = activeStylePreset();
  return cfg.backend === 'openai' ? `GPT · ${cur.name}` : cur.name;
}

/** 一键选用共享副 API 渠道作为星港 AI 导演模型 */
export function applyBaiBaiApiChannel(ch: BaiBaiApiChannelOption): void {
  updateIllustConfig({
    directorSource: 'custom',
    directorApiUrl: ch.url,
    directorApiKey: ch.key,
    directorModel: ch.model,
  });
  toast('success', `已切换导演副 API 为「${ch.name}」（${ch.model}）`);
}

/** 从柏宝绘 (`extensionSettings.baibai_image.autoTag`) 无损同步多导演分镜模式、绑定思维链与破限提示词 */
export function syncPromptsFromBaiBaiImage(): number {
  const bbi = ctx().extensionSettings?.baibai_image;
  const autoTag = bbi?.autoTag;
  const prompts = autoTag?.prompts;
  const bbiDirectorPresets = autoTag?.directorPresets;
  const bbiBonus = autoTag?.bonus ?? bbi?.bonus;
  if (
    (!prompts || typeof prompts !== 'object') &&
    (!bbiDirectorPresets || typeof bbiDirectorPresets !== 'object') &&
    (!bbiBonus || typeof bbiBonus !== 'object')
  ) {
    toast('info', '未在柏宝绘设置中检测到自定义导演模式、思维链、番外特典或破限记录');
    return 0;
  }
  const patch: Partial<IllustConfig> = {};
  let count = 0;
  let nextDp = getDirectorPresets();

  if (bbiDirectorPresets && typeof bbiDirectorPresets === 'object') {
    const incoming = normalizeDirectorPresets(bbiDirectorPresets);
    const merged = mergeDirectorPresetsImport(nextDp, incoming, 'merge');
    nextDp = merged.next;
    if (isValidDirectorModeId(nextDp, incoming.activeModeId)) {
      nextDp = { ...nextDp, activeModeId: incoming.activeModeId };
    }
    count += merged.added + merged.updated;
  }

  if (prompts && typeof prompts === 'object') {
    if (typeof prompts.jailbreak === 'string' && prompts.jailbreak.trim()) {
      patch.jailbreakPrompt = prompts.jailbreak.trim();
      patch.enableJailbreak = true;
      count++;
    }
    if (typeof prompts.naiV5Spec === 'string' && prompts.naiV5Spec.trim()) {
      const sp = prompts.naiV5Spec.trim();
      patch.naiSpecPrompt = sp;
      patch.enableNaiSpec = true;
      if (!nextDp.builtinOverrides.default) {
        nextDp = { ...nextDp, builtinOverrides: { ...nextDp.builtinOverrides, default: sp } };
      }
      count++;
    }
    if (typeof prompts.naiV5Thinking === 'string' && prompts.naiV5Thinking.trim()) {
      const th = prompts.naiV5Thinking.trim();
      patch.naiThinkingPrompt = th;
      patch.enableNaiThinking = true;
      if (!nextDp.builtinThinkingOverrides.default) {
        nextDp = { ...nextDp, builtinThinkingOverrides: { ...nextDp.builtinThinkingOverrides, default: th } };
      }
      count++;
    }
  }

  if (bbiBonus && typeof bbiBonus === 'object') {
    try {
      const parsedBonus = parseBonusLibraryBackup(JSON.stringify({ library: bbiBonus }));
      const mergedBonus = applyBonusLibrarySelectiveImport(getBonusSettings(), parsedBonus, {
        mode: 'merge',
        dupStrategy: 'overwrite',
        categoryStrategy: 'keep',
      });
      if (mergedBonus.added > 0 || mergedBonus.overwritten > 0) {
        patch.bonus = mergedBonus.next;
        count += mergedBonus.added + mergedBonus.overwritten;
      }
    } catch { /* ignore empty bonus */ }
  }

  if (count === 0) {
    toast('info', '柏宝绘当前均为内置默认提示词与默认导演/番外词库，无需额外覆盖');
    return 0;
  }
  patch.directorPresets = normalizeDirectorPresets(nextDp);
  updateIllustConfig(patch);
  toast('success', `已从柏宝绘同步 ${count} 项导演分镜模式、思维链、番外特典与破限配置！`);
  return count;
}

/** 一键读取柏宝绘最新配置并停用原柏宝绘插件，由星港单独接管生图（若当前在用 GPT 则绝不覆盖当前后端） */
export async function takeoverFromBaiBaiImage(): Promise<void> {
  const keepNonNai = getIllustConfig().backend !== 'novelai';
  syncFromBaiBaiImage({ overwriteConfig: !keepNonNai, silent: true });
  const extId = activeBaiBaiImageExtId();
  if (!extId) {
    toast('success', '已同步柏宝绘全部画师串与配置，现由星绘接管生图！');
    return;
  }
  try {
    if (typeof loaded.extensions?.disableExtension === 'function') {
      await loaded.extensions.disableExtension(extId, false);
    } else {
      const es = ctx().extensionSettings;
      es.disabledExtensions ??= [];
      if (!es.disabledExtensions.includes(extId)) es.disabledExtensions.push(extId);
      const mainScript = await stModule('/script.js');
      if (typeof mainScript?.saveSettings === 'function') await mainScript.saveSettings();
      else {
        saveSettings();
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    location.reload();
  } catch (e) {
    toast('error', `自动停用柏宝绘失败，请在「扩展 › 管理扩展程序」取消勾选柏宝绘后刷新。（${(e as Error).message}）`);
  }
}

let baibaiBooted = false;
export function installBaiBaiAutoTakeover(): void {
  if (baibaiBooted) return;
  baibaiBooted = true;

  const wasImportedBefore = Boolean(settings().illust?.baibaiImportedAt);
  // 关闭「自动跟随柏宝绘」时只检测、不导入
  const bundle = isBaiBaiAutoSyncOn() ? syncFromBaiBaiImage({ silent: true }) : inspectBaiBaiSnapshot();
  const runningExtId = activeBaiBaiImageExtId();

  if (bundle.found && runningExtId) {
    toast(
      'info',
      `已自动读取柏宝绘的 ${bundle.summary.artistCount} 条画师串与生图配置。检测到「柏宝绘」仍在同时开启，点此一键停用柏宝绘并由星港·星绘单独接管生图（原柏宝绘数据完整保留）。`,
      `${APP_NAME} · 点击接管柏宝绘生图`,
      { timeOut: 15000, extendedTimeOut: 8000, onclick: () => { void takeoverFromBaiBaiImage(); } },
    );
  } else if (bundle.found && !wasImportedBefore && isBaiBaiAutoSyncOn()) {
    toast(
      'success',
      `已自动导入柏宝绘的 ${bundle.summary.artistCount} 条画师串与生图接口配置，可直接出图！`,
      `${APP_NAME} · 已接管生图配置`,
    );
  }

  // 注意：智绘姬 (st-chatu8) 默认自带数十条内置测试 yushe 杂串，绝不在启动时静默自动导入污染用户的画师串库；仅当用户主动点击「同步智绘姬」或点击接管提示时才按需导入并明确标注「智绘姬」来源
  const c8 = inspectChatu8Snapshot();
  const runningChatu8 = activeChatu8ExtId();
  if (c8.found && runningChatu8 && !runningExtId) {
    toast(
      'info',
      `检测到「智绘姬 (st-chatu8)」正在运行（含 ${c8.summary.vibeCount} 张 Vibe、${c8.summary.artistCount} 条预设）。如需迁移可点此或前往「全局 › 生图」手动同步。`,
      `${APP_NAME} · 检测到智绘姬`,
      { timeOut: 12000, extendedTimeOut: 6000, onclick: () => { void takeoverFromChatu8(); } },
    );
  }

  // 切换聊天时顺手增量读取该聊天在柏宝绘里记录的局部角色外貌（不覆盖已有锚点）
  const c = ctx();
  if (c.eventTypes?.CHAT_CHANGED) {
    c.eventSource?.on(c.eventTypes.CHAT_CHANGED, () => {
      if (isBaiBaiAutoSyncOn()) syncCurrentBaiBaiChat();
    });
  }
}

// ------------------------------------------------ 智绘姬 (st-chatu8) 兼容同步与一键接管 ---

export function activeChatu8ExtId(): string | null {
  const names: string[] = loaded.extensions?.extensionNames ?? [];
  const disabled: string[] = ctx().extensionSettings?.disabledExtensions ?? [];
  for (const n of names) {
    if (!n.startsWith('third-party/') || disabled.includes(n)) continue;
    try {
      const m = loaded.extensions?.getExtensionManifest?.(n);
      if (n === 'third-party/st-chatu8' || m?.display_name === 'st-chatu8' || m?.display_name === '智绘姬') return n;
    } catch { /* ignore */ }
  }
  return null;
}

export function inspectChatu8Snapshot(): Chatu8MigrationBundle {
  return extractChatu8MigrationData(ctx().extensionSettings?.[CHATU8_SETTINGS_KEY]);
}

export async function syncFromChatu8(
  opts: { overwriteConfig?: boolean; silent?: boolean } = {},
): Promise<Chatu8MigrationBundle> {
  const bundle = inspectChatu8Snapshot();
  if (!bundle.found) {
    if (!opts.silent) toast('info', '未在当前酒馆设置中检测到「智绘姬 (st-chatu8)」配置记录。');
    return bundle;
  }

  const s = settings();
  const deletedStyles = s.deleted?.stylePresets ?? {};
  const isFirst = !s.illust?.chatu8ImportedAt;
  const shouldApplyCfg = Boolean(opts.overwriteConfig) || (isFirst && !s.illust?.baibaiImportedAt);

  let importedStyles = 0;
  for (const preset of bundle.stylePresets) {
    if (!opts.overwriteConfig && deletedStyles[preset.id]) continue;
    if (opts.overwriteConfig || !s.stylePresets[preset.id]) {
      s.stylePresets[preset.id] = { ...preset, addedAt: styleAddedAt(s.stylePresets[preset.id], preset.id) };
      delete deletedStyles[preset.id];
      importedStyles++;
    }
  }

  const nowC8 = new Date().toISOString();
  s.illust = savedChatConfig({
    ...getIllustConfig(),
    ...(shouldApplyCfg ? { ...unlinkedApiFields(getIllustConfig(), bundle.illustPatch), ...bundle.illustPatch } : {}),
    chatu8ImportedAt: nowC8,
    ...(shouldApplyCfg ? { updatedAt: nowC8 } : {}),
  }, s.illust?.enabled);
  if (shouldApplyCfg) writeLocalIllustBackup(s.illust);

  // 无损同步智绘姬 Banana 角色预设库（含触发词别名、外貌描述与参考立绘图）到全局角色锁脸库
  const c8Roster = extractChatu8RosterEntries(ctx().extensionSettings?.[CHATU8_SETTINGS_KEY]);
  const deletedRoster = s.deleted?.charRoster ?? {};
  let importedChars = 0;
  for (const entry of c8Roster.entries) {
    if (!opts.overwriteConfig && deletedRoster[entry.id]) continue;
    if (opts.overwriteConfig || !s.charRoster[entry.id]) {
      const pendingImgId = c8Roster.pendingImageIds[entry.id];
      let refImage = entry.refImage;
      if (!refImage && pendingImgId) {
        refImage = (await readChatu8ConfigImageDataUrl(pendingImgId)) || undefined;
      }
      s.charRoster[entry.id] = {
        ...entry,
        ...(refImage ? { refImage } : {}),
      };
      delete deletedRoster[entry.id];
      importedChars++;
    }
  }

  saveSettings();
  illustTick.value++;

  const vibeRes = await syncChatu8VibesToStore(bundle.vibeRefs, {
    overwrite: Boolean(opts.overwriteConfig),
    onTick: () => { illustTick.value++; },
  });

  if (!opts.silent) {
    const parts = [
      `画师串预设 ${bundle.summary.artistCount} 条${importedStyles ? `（新入库 ${importedStyles}）` : ''}`,
      bundle.summary.vibeCount > 0 ? `Vibe ${vibeRes.imported} 张${vibeRes.duplicates ? `（去重跳过 ${vibeRes.duplicates}）` : ''}` : '',
      importedChars > 0 ? `角色锁脸预设 ${importedChars} 位` : '',
      bundle.summary.naiProfileCount > 0 ? `NAI 档案 ${bundle.summary.naiProfileCount} 套` : '',
      bundle.summary.hasBanana ? 'Banana/GPT 生图接口' : '',
      bundle.summary.llmChannelCount > 0 ? `LLM 渠道 ${bundle.summary.llmChannelCount} 条` : '',
    ].filter(Boolean);
    toast('success', `已从智绘姬同步：${parts.length ? parts.join(' · ') : '当前配置'}`);
  }

  return bundle;
}

export function applyChatu8NaiProfile(prof: Chatu8NaiProfileOption): void {
  const isOff = prof.url === 'https://image.novelai.net';
  const patch: Partial<IllustConfig> = {
    backend: 'novelai',
    naiMode: prof.key || !isOff ? 'direct' : 'st-proxy',
    naiApiUrl: prof.url,
    naiModel: prof.model,
    sampler: prof.sampler,
    naiNoiseSchedule: prof.noiseSchedule,
    steps: prof.steps,
    cfgScale: prof.cfgScale,
    naiCfgRescale: prof.cfgRescale,
    naiVarietyBoost: prof.varietyBoost,
    naiNormalizeVibeStrength: prof.normalizeVibeStrength,
    width: prof.width,
    height: prof.height,
  };
  if (prof.key) patch.naiApiKey = prof.key;
  updateIllustConfig(patch);
  toast('success', `已套用智绘姬 NAI 档案「${prof.name}」（${prof.model}）`);
}

export function applyChatu8BananaConfig(): void {
  const b = inspectChatu8Snapshot().bananaConfig;
  if (!b) return;
  updateIllustConfig({
    backend: 'openai',
    oaiApiUrl: b.url,
    ...(b.key ? { oaiApiKey: b.key } : {}),
    ...(b.model ? { oaiModel: b.model } : {}),
  });
  toast('success', `已套用智绘姬 Banana / GPT 生图接口（${b.model}）`);
}

export function applyChatu8LlmChannel(ch: Chatu8LlmChannelOption): void {
  updateIllustConfig({
    directorSource: 'custom',
    directorApiUrl: ch.url,
    directorApiKey: ch.key,
    directorModel: ch.model,
    ...(typeof ch.stream === 'boolean' ? { directorStream: ch.stream } : {}),
    ...(typeof ch.temperature === 'number' ? { directorTemperature: ch.temperature } : {}),
    directorCustomHeaders: ch.customHeaders ?? '',
    directorCustomBody: ch.customBody ?? '',
    directorMergeSystemUser: Boolean(ch.mergeSystemUser),
  });
  toast('success', `已切换导演副 API 为智绘姬渠道「${ch.name}」（${ch.model}）`);
}

export async function takeoverFromChatu8(): Promise<void> {
  await syncFromChatu8({ overwriteConfig: true, silent: true });
  const extId = activeChatu8ExtId();
  if (!extId) {
    toast('success', '已同步智绘姬全部画师串、Vibe 与接口配置，现由星绘接管生图！');
    return;
  }
  try {
    if (typeof loaded.extensions?.disableExtension === 'function') {
      await loaded.extensions.disableExtension(extId, false);
    } else {
      const es = ctx().extensionSettings;
      es.disabledExtensions ??= [];
      if (!es.disabledExtensions.includes(extId)) es.disabledExtensions.push(extId);
      const mainScript = await stModule('/script.js');
      if (typeof mainScript?.saveSettings === 'function') await mainScript.saveSettings();
      else {
        saveSettings();
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    location.reload();
  } catch (e) {
    toast('error', `自动停用智绘姬失败，请在「扩展 › 管理扩展程序」取消勾选 st-chatu8 后刷新。（${(e as Error).message}）`);
  }
}

/* ============================================================================
 * 星绘 · 番外特典盲盒运行时调度与选择性词库备份状态
 * ========================================================================== */

export interface BonusBoxDialogState {
  open: boolean;
  messageId: number;
  initialTab: 'draw' | 'library';
  initialImportFile?: File | null;
}

export const bonusBoxDialogState = signal<BonusBoxDialogState>({
  open: false,
  messageId: -1,
  initialTab: 'draw',
  initialImportFile: null,
});

export function getBonusSettings(): BonusSettings {
  return normalizeBonusSettings(getIllustConfig().bonus);
}

export function updateBonusSettings(patch: Partial<BonusSettings>): BonusSettings {
  const cur = getBonusSettings();
  const next = normalizeBonusSettings({ ...cur, ...patch });
  const recentThemesOnly = 'recentThemeIds' in patch && Object.keys(patch).length === 1;
  updateIllustConfig({ bonus: next }, { recentThemesOnly });
  return next;
}

export function findLatestAiFloorId(): number {
  try {
    const chat = ctx()?.chat;
    if (!Array.isArray(chat)) return -1;
    for (let i = chat.length - 1; i >= 0; i--) {
      if (isStoryChatMessage(chat[i]) && !chat[i].is_user) return i;
    }
    for (let i = chat.length - 1; i >= 0; i--) {
      if (isStoryChatMessage(chat[i])) return i;
    }
  } catch { /* ignore */ }
  return -1;
}

export function openBonusBoxDialog(
  messageId?: number,
  initialTab: 'draw' | 'library' = 'draw',
  initialImportFile?: File | null,
): void {
  const targetId = typeof messageId === 'number' && messageId >= 0 ? messageId : findLatestAiFloorId();
  bonusBoxDialogState.value = {
    open: true,
    messageId: targetId,
    initialTab,
    initialImportFile: initialImportFile ?? null,
  };
}

export function closeBonusBoxDialog(): void {
  bonusBoxDialogState.value = {
    ...bonusBoxDialogState.value,
    open: false,
    initialImportFile: null,
  };
}

export async function generateBonusBlindBoxForMessage(
  messageId: number,
  opts?: {
    themes?: BonusThemePreset[];
    count?: number;
    categoryFilter?: string;
    includeNsfwOverride?: boolean;
    selectedCastNames?: string[];
    guestCast?: BonusGuestCharacter[];
    explicitEmptyCast?: boolean;
    useStoryMood?: boolean;
    customNote?: string;
    channelId?: string;
    boxTheme?: BonusBoxThemePref;
    startSealed?: boolean;
    isAutoBonus?: boolean;
    onBonusResult?: (result: BonusResult) => void;
  },
): Promise<MessageIllustration | null> {
  const cfg = getIllustConfig();
  if (!cfg.enabled) {
    if (!opts?.isAutoBonus) toast('warning', '请先开启星绘生图总开关后再抽番外盲盒');
    return null;
  }
  const bonusCfg = normalizeBonusSettings(cfg.bonus);
  const c = ctx();
  const floorExistingThemeIds = readMessageIllustrations(c.chat?.[messageId])
    .map((it) => it.bonusMeta?.themeId)
    .filter((id): id is string => Boolean(id));
  const chosenThemes =
    opts?.themes && opts.themes.length > 0
      ? opts.themes.slice(0, 3)
      : drawRandomBonusThemes(bonusCfg, {
          count: opts?.count ?? bonusCfg.drawCount,
          categoryFilter: opts?.categoryFilter,
          includeNsfwOverride: opts?.includeNsfwOverride,
          excludeIds: floorExistingThemeIds,
        });

  if (chosenThemes.length === 0) {
    if (!opts?.isAutoBonus) {
      toast('warning', '当前盲盒池没有可用特典主题，请检查分类开关或在词库中启用至少 1 条主题');
    }
    return null;
  }

  if (!opts?.isAutoBonus) {
    toast(
      'info',
      `🎁 已抽中特典企划「${chosenThemes.map((t) => t.name).join(' · ')}」，正在后台绘制番外盲盒…`,
      undefined,
      { timeOut: 3600 },
    );
  }

  return generateIllustrationForMessage(messageId, {
    isAutoTrigger: opts?.isAutoBonus,
    onBonusResult: opts?.onBonusResult,
    bonusDraw: {
      themes: chosenThemes,
      selectedCastNames: opts?.selectedCastNames,
      guestCast: opts?.guestCast,
      explicitEmptyCast: opts?.explicitEmptyCast,
      useStoryMood: opts?.useStoryMood ?? bonusCfg.useStoryMood,
      customNote: opts?.customNote,
      channelId: opts?.channelId ?? (bonusCfg.channelId || undefined),
      boxTheme: opts?.boxTheme ?? bonusCfg.boxTheme,
      startSealed: opts?.startSealed ?? bonusCfg.defaultSealed,
    },
  });
}

export function setFloorBonusDeckUnwrapped(messageId: number, unwrapped: boolean): boolean {
  const c = ctx();
  const msg = c.chat?.[messageId];
  if (!msg) return false;
  const list = readMessageIllustrations(msg);
  let changed = false;
  const next = list.map((it) => {
    if (!it.bonusMeta || it.bonusMeta.unwrapped === unwrapped) return it;
    changed = true;
    return {
      ...it,
      bonusMeta: {
        ...it.bonusMeta,
        unwrapped,
      },
    };
  });
  if (changed) {
    writeMessageIllustrations(messageId, next);
  }
  return changed;
}

export function unwrapMessageBonusIllustration(messageId: number, illustId: string): boolean {
  void illustId;
  return setFloorBonusDeckUnwrapped(messageId, true);
}

export function applySelectiveDirectorPresetsImport(
  incoming: DirectorPresetsConfig,
  opts?: {
    selectedKeys?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
  },
): { added: number; overwritten: number; skipped: number } {
  const cur = getDirectorPresets();
  const res = applyDirectorPresetsSelectiveImport(cur, incoming, opts);
  updateIllustConfig({ directorPresets: res.next });
  return { added: res.added, overwritten: res.overwritten, skipped: res.skipped };
}

export function applySelectiveBonusLibraryImport(
  incoming: import('../../core/illustBonus').ParsedBonusLibraryBackup,
  opts?: {
    selectedKeys?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
    categoryStrategy?: BonusImportCategoryStrategy;
    singleCategoryName?: string;
    singleCategoryBase?: BonusBuiltinCategoryId;
    singleCategoryIsNsfw?: boolean;
  },
): {
  added: number;
  overwritten: number;
  skipped: number;
  createdCategories: number;
  overflowToBaseCount: number;
} {
  const cur = getBonusSettings();
  const res = applyBonusLibrarySelectiveImport(cur, incoming, opts);
  updateBonusSettings(res.next);
  return {
    added: res.added,
    overwritten: res.overwritten,
    skipped: res.skipped,
    createdCategories: res.createdCategories,
    overflowToBaseCount: res.overflowToBaseCount,
  };
}
