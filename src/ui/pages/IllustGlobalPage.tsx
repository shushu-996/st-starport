import { shellActive } from '../views';
import { chatToolEnabled } from '../../tools/chatFeatures';
import { useStyleLibrary } from './StyleLibraryTools';
import { styleModelVersion, styleTopicTags } from '../../core/styleLibrary';
import { lukerNaiV5 } from '../../core/naiTransport';
import { hasAstraRelay } from '../../tools/studio/astraRelay';
import { NaiServiceBinding } from './NaiConnections';
import { NaiTransportSelect } from '../NaiTransportSelect';
import { usesAstraNai, NaiImageUnconfirmed, naiReady, naiOfficial, naiTransportNames } from '../../core/naiTransport';
import { SheetDock } from '../SheetDock';
import { StatusShortcut } from '../StatusShortcut';
import { SearchField } from '../SearchField';
import { emptyRosterFields } from '../../core/charRoster';
import { ApiV5Editor } from './ApiV5Editor';
import { directorAddressChanged, missingShared, rememberSharedKey, resolveSharedApi, sharedEntry, sharedUrl, vaultRef } from '../../tools/studio/sharedApi';
import { type ApiVaultEntry } from '../../tools/studio/apiVault';
import { ApiDialog } from './ApiV5Parts';
import { DirectorPreferences, DirectorPromptField } from './DirectorPrompt';
import { IllustStudioIcon } from './IllustStudioIcon';
import { IllustMobileSheet } from '../IllustMobileSheet';
import { MoreMenu } from '../Menu';
import { StudioNumber } from '../StudioNumber';
import { MobileStyles, type MobileStyleEditor } from './MobileStyles';
import { MobileDirectorEditor } from './MobileDirectorEditor';
import { useCardLocalHost } from './CardLocalNav';
import { useTouchStudio } from '../useStudioMobile';
import { NaiFields, NaiSampler } from './NaiMobile';
import { isNaiV5Medium } from '../../core/illust';
import { StudioPicker, StudioServiceBinding } from './StudioConnections';
import { StudioActionFold, StudioFold } from './StudioFold';
/**
 * 全局工具箱 › 「生图」页签（v2.6.2 清爽双区重构版）：
 * 1. 顶部一体化总控栏：总开关 + 快捷胶囊（自动配图 / 正文内嵌 / 柏宝书穿搭）+ 显示高度 + 四通道分段切换条；
 * 2. 左栏专注当前通道的连接与核心出图参数（GPT 模式下彻底隐藏 NAI 步数/CFG/采样器/832×1216/柏宝绘方案）；
 * 3. 右栏按通道自适应画风选择器：GPT 模式下展示清爽点选式中文风格卡（告别空洞大色块海报与英文 Tag 堆砌），NAI 模式下支持紧凑卡片与样图画廊切换。
 */
import { createPortal } from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { qualityTags } from '../../core/qualityTags';
import {
  applyCheckpointToComfyWorkflow,
  autoInjectComfyApiPlaceholders,
  BUILTIN_DIRECTOR_MODE_LABELS,
  BUILTIN_STYLE_PRESETS,
  builtinDirectorFullSpec,
  builtinDirectorFullThinking,
  buildComfyTemplateJson,
  buildOpenAiImageEndpointUrl,
  COMFY_SIMPLE_TEMPLATES,
  COMMON_SIZES,
  createCustomDirectorMode,
  createCustomDirectorThinking,
  DEFAULT_COMFY_WORKFLOW,
  DEFAULT_DIRECTOR_JAILBREAK,
  DEFAULT_NAI_THINKING_COT,
  detectComfyWorkflowCheckpoint,
  detectDirectorTransportPresetTier,
  findDuplicatePersonaAnchorKeys,
  formatStyleBoundRecipeSummary,
  hasStyleBoundRecipe,
  ILLUST_WIDE_FIT_OPTIONS,
  isBuiltinDirectorModeId,
  isValidDirectorThinkingId,
  listBonusCategories,
  listResolvedBonusThemes,
  listDirectorModeOptions,
  listDirectorThinkingOptions,
  NAI_MODELS,
  NAI_PRECISE_REF_TYPE_OPTIONS,
  NAI_UC_PRESETS,
  naiPreciseRefCaps,
  type NaiPreciseRefType,
  OAI_IMAGE_MODELS,
  parseStyleTagsInput,
  resolveBoundThinkingIdForMode,
  resolveOpenAiProtocol,
  resolveStylePresetSource,
  shouldUseNaturalPromptForOpenAi,
  STARPORT_NAI_BASE_SKELETON,
  styleSourceLabel,
  type BuiltinDirectorModeId,
  type DirectorTailRole,
  type DirectorToolChoiceMode,
  type DirectorToolContextMode,
  type MessageIllustration,
} from '../../core/illust';
import { personaCards, personaName, personaThumb, personaTitle } from '../../st/personas';
import { askText, confirmText, ctx, settings, toast, type Any, type DirectorPresetMode, type IllustBackendId, type IllustDisplaySize, type IllustOrientationMode, type NaiUcPresetId, type StylePreset } from '../../st/st';
import { thumbnailUrl } from '../../tools/cards/cards';
import {
  activeBaiBaiImageExtId,
  activeChatu8ExtId,
  activateStylePreset,
  activeStylePreset,
  allStylePresets,
  allIllustProfiles,
  allVibeItems,
  applyBaiBaiPlan,
  applyChatu8BananaConfig,
  applyChatu8NaiProfile,
  applyIllustProfile,
  autoLocateComfyPlaceholdersWithAI,
  activeVibeItems,
  allDirectorChannels,
  importStudioChannel,
  saveDirectorToNative,
  applyDirectorChannel,
  applyDirectorTransportPreset,
  cancelAllIllustGenerations,
  deleteDirectorChannel,
  fetchComfyCheckpoints,
  fetchDirectorModels,
  generatingFloors,
  generatingIllusts,
  importBaiBaiChannelsToDirector,
  testDirectorConnection,
  toggleAutoGeneratePaused,
  upsertDirectorChannel,
  clearAllLegacyPersonaAnchors,
  clearCharAnchor,
  getGlobalRosterEntries,
  upsertGlobalRosterEntry,
  clearCharUserAnchor,
  clearCurrentCardIllustOverride,
  clearPersonaAnchor,
  clearImportedBySource,
  countImportedBySource,
  isBaiBaiAutoSyncOn,
  currentCardIllustOverrideInfo,
  dedupeLegacyPersonaAnchors,
  deleteIllustProfile,
  deleteStylePreset,
  exportCustomStylePresetsToFile,
  exportDirectorPresetsToJsonFile,
  exportDirectorTransportToJsonFile,
  fetchOpenAiImageModels,
  generateSampleTestImage,
  getBonusSettings,
  getDirectorPresets,
  getDirectorTransport,
  getIllustConfig,
  illustTick,
  importDirectorPresetsFromJsonText,
  importDirectorTransportFromJsonText,
  importStylePresetsFromFile,
  inspectBaiBaiSnapshot,
  inspectChatu8Snapshot,
  openBonusBoxDialog,
  resetDirectorTransportToDefault,
  saveCurrentAsIllustProfile,
  saveIllustSettingsNow,
  saveStylePreset,
  setActiveDirectorMode,
  setVibeStrength,
  syncCurrentCardIllustOverride,
  syncDirectorTransportFromChatu8,
  syncFromBaiBaiImage,
  syncFromChatu8,
  syncPromptsFromBaiBaiImage,
  takeoverFromBaiBaiImage,
  takeoverFromChatu8,
  testDirectorToolTransport,
  updateBonusSettings,
  updateDirectorPresets,
  updateDirectorTransport,
  updateIllustConfig,
  updateVibeMeta,
  visibleStylePresets,
} from '../../tools/illust/engine';
import { openIllustrationLightbox } from '../../tools/illust/inlineMount';
import { createStyleThumbnail, openNaiInspector } from '../../tools/illust/naiInspect';
import { privateGalleryAddon } from '../../privateSlot';
import { StarYuanCodexAction } from './StarYuanCodexAction';
import { illustStudioTab, type IllustStudioTab } from '../views';
import { LibraryBackupModal, type LibraryBackupModalRequest } from '../LibraryBackupModal';
import {
  ensureApiVaultLoaded,
  getLoadedStChatPresetName,
  listStChatPresetNames,
} from '../../tools/studio/apiVault';
import { CharacterRosterSection } from '../CharacterRosterSection';
import { LegacyRosterCard } from '../RosterGalleryStudio';
import { IllustGalleryPanel } from '../IllustGalleryPanel';
import { NaiQuotaBar } from '../NaiQuotaBar';
import { SwitchRow, TabStrip, Tag, Toggle } from '../common';
import { TitleBar } from '../TitleBar';
import { Section } from './parts';
import {
  clampInfoExtracted,
  clampVibeStrength,
  resolveBoundVibeIdsForStyle,
} from '../../core/vibe';
import { VibePercentInput, VibeSection } from './VibeSection';

function resolveStyleCoverSrc(previewPath: string | undefined): string {
  if (!previewPath) return '';
  if (previewPath.startsWith('/') || previewPath.startsWith('http') || previewPath.startsWith('data:')) return previewPath;
  return `/${previewPath}`;
}

function styleCardHue(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 198 + (Math.abs(h) % 136);
}

const BACKENDS: { id: IllustBackendId; title: string; short?: string; icon: string }[] = [
  { id: 'novelai', title: 'NovelAI', icon: 'fa-wand-sparkles' },
  { id: 'openai', title: 'GPT / Image-2 生图', short: 'GPT/Image', icon: 'fa-cloud-bolt' },
  { id: 'sdwebui', title: 'SD WebUI', short: 'SD/Forge', icon: 'fa-microchip' },
  { id: 'comfyui', title: 'ComfyUI', icon: 'fa-diagram-project' },
];

const GPT_STYLE_ICONS: Record<string, string> = {
  'gpt-cinematic-illust': 'fa-film',
  'gpt-cel-lightnovel': 'fa-feather-pointed',
  'gpt-watercolor-dream': 'fa-droplet',
  'gpt-makoto-scenic': 'fa-sun',
  'gpt-noir-suspense': 'fa-moon',
  'gpt-free-style': 'fa-compass',
};

const SUBJECT_ZH: Record<string, string> = {
  '1girl': '女性',
  '1boy': '男性',
  '1other': '其他',
};

type ImportedSource = 'baibai' | 'chatu8';
type ImportedCounts = ReturnType<typeof countImportedBySource>;

function describeImportedCounts(n: ImportedCounts): string {
  return [n.styles ? `${n.styles} 条画师串` : '', n.roster ? `${n.roster} 个角色` : '', n.vibes ? `${n.vibes} 张 Vibe` : '']
    .filter(Boolean)
    .join('、');
}

/** 外部插件来源的清空入口，清空逻辑与原画师串来源管理保持一致。 */
function ImportedSourceActions({ source, counts, onCleared }: { source: ImportedSource; counts: ImportedCounts; onCleared: () => void }) {
  const label = source === 'baibai' ? '柏宝绘' : '智绘姬';
  const total = counts.styles + counts.roster + counts.vibes;

  const doClear = async () => {
    const extra = source === 'baibai' ? '\n同时会关闭「自动跟随柏宝绘」，以后只有手动点同步才会重新读取。' : '';
    if (!(await confirmText(
      `清空${label}导入`,
      `确定从星绘里移除${label}导入的 ${describeImportedCounts(counts) || '全部内容'} 吗？\n${label}插件自己的数据不受影响，移除后不会再自动导回。${extra}`,
      '清空',
    ))) return;
    const r = await clearImportedBySource(source);
    onCleared();
    toast('success', `已清空${label}导入：${describeImportedCounts(r) || '无内容'}`);
  };

  return (
    <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" disabled={total === 0} onClick={() => { void doClear(); }}>
      清空导入 ({total})
    </button>
  );
}

import { SceneSettingsPanel } from './SceneSettingsPanel';

export function IllustGlobalPage() {
  const cardHost = useCardLocalHost();
  void illustTick.value;
  const cfg = { ...getIllustConfig(), enabled: chatToolEnabled('illust', shellActive.value) };
  const isGptMode = cfg.backend === 'openai';
  const isNaiMode = cfg.backend === 'novelai';
  const isGptNatural = isGptMode && shouldUseNaturalPromptForOpenAi(cfg.oaiModel, cfg.oaiPromptMode);
  const presets = visibleStylePresets();
  const curStyle = activeStylePreset();
  const bbi = inspectBaiBaiSnapshot();
  const bbiRunning = Boolean(activeBaiBaiImageExtId());
  const c8 = inspectChatu8Snapshot();
  const c8Running = Boolean(activeChatu8ExtId());
  const bbCounts = countImportedBySource('baibai');
  const c8Counts = countImportedBySource('chatu8');

  const [showKey, setShowKey] = useState(false);
  const [showDirKey, setShowDirKey] = useState(false);
  const [savingNow, setSavingNow] = useState(false);
  const [savingDir, setSavingDir] = useState(false);
  const [testingSample, setTestingSample] = useState(false);
  const [sampleResult, setSampleResult] = useState<MessageIllustration | null>(null);
  const [externalPluginsOpen, setExternalPluginsOpen] = useState(false);
  const [dirModels, setDirModels] = useState<string[]>([]);
  const [fetchingDirModels, setFetchingDirModels] = useState(false);
  const [testingDir, setTestingDir] = useState(false);
  const [stPresetNames, setStPresetNames] = useState<string[]>(() => listStChatPresetNames());
  useEffect(() => {
    void ensureApiVaultLoaded();
    setStPresetNames(listStChatPresetNames());
  }, []);
  const loadedStPreset = getLoadedStChatPresetName();
  const mobile = useTouchStudio();
  const [editingDirector, setEditingDirector] = useState<false | {vault?: ApiVaultEntry}>(false);
  const [picker,setPicker] = useState<'director'|'image'|null>(null);
  const medium = isNaiV5Medium(cfg.naiModel);
  const menuRef = useRef<HTMLDivElement>(null);
  const bonus = getBonusSettings();
  const vibes = activeVibeItems(cfg);
  const bonusSummary = () => {
    const categories = new Set(listBonusCategories(bonus).filter(c => c.enabled).map(c => c.id));
    const themes = listResolvedBonusThemes(bonus);
    const count = themes.filter(t => t.enabled && categories.has(t.category)).length;
    const mode = bonus.triggerMode === 'off' ? '仅手动抽' : bonus.triggerMode === 'always' ? '每楼必掉' : '随机 ' + bonus.dropChance + '%';
    return `${count}/${themes.length} 套词库生效 · ${mode}`;
  };
  const signature = JSON.stringify([{ ...cfg, updatedAt: undefined }, vibes.map(v => v.strength)]);
  const [savedSignature, setSavedSignature] = useState(signature);
  const dirty = signature !== savedSignature;
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!more) return;
    const dismiss = (e:Event) => { if (!menuRef.current?.contains(e.target as Node)) setMore(false); };
    const escape = (e:KeyboardEvent) => { if(e.key === 'Escape') { e.stopPropagation(); setMore(false); } };
    document.addEventListener('pointerdown',dismiss,true);
    window.addEventListener('keydown',escape,true);
    return () => {
      document.removeEventListener('pointerdown',dismiss,true);
      window.removeEventListener('keydown',escape,true);
    };
  },[more]);
  const triggers = [cfg.trackOutfits, cfg.autoGenerate, bonus.triggerMode !== 'off', cfg.autoLockCharacters !== false,
    cfg.selectionPillEnabled !== false, cfg.selectionPreviewMode !== false].filter(Boolean).length;
  async function importDirector(draft: Parameters<typeof upsertDirectorChannel>[0]) {
    if (!draft.vaultRef && !await confirmText('存入酒馆并选用', '将此插件的渠道及已填密钥保存到酒馆原生连接库，不切换主聊天。', '保存')) return;
    const saved = draft.vaultRef ? importStudioChannel(draft) : await saveDirectorToNative(draft);
    setDirDraft({...saved});
    setDirModels([]);
    await saveIllustSettingsNow();
  }
  async function importBaiBai() {
    if (!await confirmText('导入柏宝绘渠道', '将这批渠道及已填密钥保存到酒馆原生连接库，不切换主聊天。', '导入')) return;
    const imported = await importBaiBaiChannelsToDirector();
    if (imported.first) setDirDraft({...imported.first});
    setDirModels([]);
    await saveIllustSettingsNow();
    if (imported.failed) toast('warning', `已导入 ${imported.count} 条，${imported.failed} 条未存入酒馆，请检查连接管理器和服务类型。`);
    else toast('success', `已导入 ${imported.count} 个柏宝绘渠道到酒馆`);
  }
  const directorChannels = allDirectorChannels();
  const matchedActiveDirCh =
    directorChannels.find((c) => c.id === cfg.activeDirectorChannelId) ??
    directorChannels.find((c) => c.url === cfg.directorApiUrl.trim() && c.key === cfg.directorApiKey.trim() && c.model === cfg.directorModel.trim());
  const [dirState, setDirDraft] = useState<{
    id: string;
    vaultEntryId?: string;
    vaultRef?: string;
    modelOverride?: string;
    name: string;
    url: string;
    key: string;
    model: string;
    reasoningEffort?: string;
    stream?: boolean;
    customHeaders?: string;
    customBody?: string;
    mergeSystemUser?: boolean;
  }>(() =>
    matchedActiveDirCh
      ? { ...matchedActiveDirCh }
      : {
          id: '',
          name: '',
          url: cfg.directorApiUrl || '',
          key: cfg.directorApiKey || '',
          model: cfg.directorModel || '',
          reasoningEffort: cfg.directorReasoningEffort || '',
          stream: Boolean(cfg.directorStream),
          customHeaders: cfg.directorCustomHeaders || '',
          customBody: cfg.directorCustomBody || '',
          mergeSystemUser: Boolean(cfg.directorMergeSystemUser),
        },
  );
  const sharedDirector = sharedEntry(dirState.vaultRef, 'director');
  const sharedDirectorUrl = sharedDirector ? sharedUrl(sharedDirector, 'director') : '';
  const dirDraft = dirState.vaultRef ? {
    ...dirState, name: sharedDirector?.name || dirState.name, key:'',
    url: sharedDirectorUrl,
    ...(directorAddressChanged(dirState.url, sharedDirectorUrl) ? {customHeaders:'',customBody:''} : {}),
    model: dirState.model === '' ? '' : dirState.modelOverride || sharedDirector?.model || '',
  } : dirState;
  const changeDirectorModel = (model: string) => setDirDraft({...dirDraft, model,
    modelOverride:dirDraft.vaultRef && model.trim() !== sharedDirector?.model.trim() ? model.trim() : ''});
  const [syncingC8, setSyncingC8] = useState(false);
  const [testingToolTransport, setTestingToolTransport] = useState(false);
  const [oaiRemoteModels, setOaiRemoteModels] = useState<string[]>([]);
  const [fetchingOaiModels, setFetchingOaiModels] = useState(false);
  const [comfyModels, setComfyModels] = useState<string[]>([]);
  const [fetchingComfyModels, setFetchingComfyModels] = useState(false);
  const [locatingComfyAi, setLocatingComfyAi] = useState(false);
  const [editingStyleId, setEditingStyleId] = useState<string | null>(null);
  const [libBackupReq, setLibBackupReq] = useState<LibraryBackupModalRequest | null>(null);
  const rawIllustTab = illustStudioTab.value;
  const studio = useRef<HTMLDivElement>(null);
  const setIllustTab = (next: IllustStudioTab) => {
    illustStudioTab.value = next;
    if (mobile) studio.current?.closest('.stn-sheet-body,.stn-body')?.scrollTo(0,0);
  };
  const [promptModTab, setPromptModTab] = useState<'naiSpec' | 'naiThinking' | 'jailbreak' | 'toolTransport'>('naiSpec');
  const dp = getDirectorPresets();
  const transport = getDirectorTransport();
  const toolTransportActive = Boolean(transport.toolCall.enabled || transport.tailMessages.enabled);
  const directorModes = listDirectorModeOptions(dp);
  const directorThinkings = listDirectorThinkingOptions(dp);
  const activeDirectorOpt = directorModes.find((m) => m.id === dp.activeModeId) ?? directorModes[0];
  const boundThinkingId = resolveBoundThinkingIdForMode(dp, dp.activeModeId);
  const [selectedThinkingId, setSelectedThinkingId] = useState<string>(() => boundThinkingId);
  useEffect(() => {
    setSelectedThinkingId(resolveBoundThinkingIdForMode(getDirectorPresets(), dp.activeModeId));
  }, [dp.activeModeId]);
  const effectiveThinkingId = isValidDirectorThinkingId(dp, selectedThinkingId) ? selectedThinkingId : boundThinkingId;
  const directorJsonInputRef = useRef<HTMLInputElement>(null);
  const toolTransportJsonInputRef = useRef<HTMLInputElement>(null);
  const [styleQuery, setStyleQuery] = useState('');
  const [styleSrcFilter, setStyleSrcFilter] = useState<'all' | 'custom' | 'baibai' | 'chatu8' | 'builtin'>('all');
  const [styleTagFilter, setStyleTagFilter] = useState<string>('');
  const [styleTagDraft, setStyleTagDraft] = useState<string>('');
  const [coverTargetId, setCoverTargetId] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const styleJsonInputRef = useRef<HTMLInputElement>(null);
  const externalPluginsRef = useRef<HTMLDetailsElement>(null);
  const [showHowTo, setShowHowTo] = useState(false);
  const [newMode, setNewMode] = useState<{name:string;spec:string}>();
  const [pickingRemoval, setPickingRemoval] = useState(false);
  const savedProfiles = allIllustProfiles();
  const privAddon = privateGalleryAddon.value;
  const StyleAction = StarYuanCodexAction;
  const illustTab: IllustStudioTab = rawIllustTab === 'delivery' && !privAddon?.Component ? 'conn' : rawIllustTab;

  const naiShortLabel = (NAI_MODELS.find((m) => m.id === cfg.naiModel)?.label || cfg.naiModel || 'V4.5')
    .replace(/^(?:NAI|NovelAI)\s*Diffusion\s*/i, '')
    .replace(/^NovelAI\s*/i, '')
    .slice(0, 14);
  const connReady =
    cfg.backend === 'novelai'
      ? naiReady(cfg)
      : cfg.backend === 'openai'
        ? Boolean(cfg.oaiApiUrl.trim() && (cfg.oaiApiKey.trim() || cfg.oaiApiRef))
        : cfg.backend === 'sdwebui'
          ? Boolean(cfg.sdApiUrl.trim())
          : Boolean(cfg.comfyApiUrl.trim());
  const connSummary =
    cfg.backend === 'novelai'
      ? (!connReady ? '还没填密钥' : `NAI ${naiShortLabel} · ${usesAstraNai(cfg) ? 'Astra 代发' : naiTransportNames[cfg.naiTransport]}`)
      : cfg.backend === 'openai'
        ? (!connReady ? '还没填密钥' : `GPT · ${cfg.oaiModel || 'image-2'}`)
        : cfg.backend === 'sdwebui'
          ? (!connReady ? '还没填地址' : 'SD WebUI')
          : (!connReady ? '还没填地址' : 'ComfyUI');
  const directorReady =
    (cfg.directorSource === 'st' || Boolean(cfg.directorApiUrl.trim())) &&
    (cfg.directorPresetMode !== 'named-preset' || Boolean(cfg.directorPresetName?.trim()));
  const presetSuffix =
    cfg.directorPresetMode === 'current-preset'
      ? ' · 当前预设'
      : cfg.directorPresetMode === 'named-preset'
        ? ` · ${cfg.directorPresetName || '待选预设'}`
        : '';
  const modeSummarySuffix = activeDirectorOpt ? ` · ${activeDirectorOpt.shortLabel}` : '';
  const directorSummary = !directorReady
    ? (cfg.directorPresetMode === 'named-preset' && !cfg.directorPresetName?.trim() ? '还没选预设' : '还没填地址')
    : cfg.directorSource === 'st'
      ? `跟随聊天模型${presetSuffix}${modeSummarySuffix}`
      : `${(cfg.directorModel || '独立模型').slice(0, 14)}${presetSuffix}${modeSummarySuffix}`;
  const hasUnimportedExt = (bbi.found || c8.found) && bbCounts.styles === 0 && c8Counts.styles === 0;

  const openExternalPlugins = () => {
    setIllustTab('conn');
    setExternalPluginsOpen(true);
    requestAnimationFrame(() => externalPluginsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const runFullExternalSync = async (source: ImportedSource) => {
    const label = source === 'baibai' ? '柏宝绘' : '智绘姬';
    if (!(await confirmText(
      `完整覆盖同步${label}`,
      `完整覆盖同步${label}会覆盖当前通道、模型和采样参数，并重新同步该插件的画师串、角色与 Vibe。确定继续吗？`,
      '确认覆盖',
    ))) return;
    if (source === 'baibai') {
      syncFromBaiBaiImage({ overwriteConfig: true });
      return;
    }
    setSyncingC8(true);
    void syncFromChatu8({ overwriteConfig: true }).finally(() => setSyncingC8(false));
  };

  useEffect(() => {
    void ensureApiVaultLoaded();
  }, []);

  // 若大部分预设没有上传样图，默认优先采用清爽紧凑列表，避免满屏空洞渐变块
  const coverCount = presets.filter((p) => Boolean(p.previewPath)).length;
  const defaultMode = coverCount >= Math.max(2, Math.ceil(presets.length * 0.35)) ? 'grid' : 'list';
  const viewMode = cfg.styleViewMode ?? defaultMode;

  const srcCounts = {
    custom: presets.filter((p) => resolveStylePresetSource(p) === 'custom').length,
    baibai: presets.filter((p) => resolveStylePresetSource(p) === 'baibai').length,
    chatu8: presets.filter((p) => resolveStylePresetSource(p) === 'chatu8').length,
    builtin: presets.filter((p) => {
      const s = resolveStylePresetSource(p);
      return s === 'builtin' || s === 'gpt';
    }).length,
  };
  const effectiveSrcFilter =
    (styleSrcFilter === 'chatu8' && srcCounts.chatu8 === 0) ||
    (styleSrcFilter === 'baibai' && srcCounts.baibai === 0)
      ? 'all'
      : styleSrcFilter;

  const tagCountMap = new Map<string, number>();
  for (const p of presets) {
    for (const t of styleTopicTags(p)) {
      const clean = t.trim();
      if (!clean) continue;
      tagCountMap.set(clean, (tagCountMap.get(clean) ?? 0) + 1);
    }
  }
  const allStyleTags = [...tagCountMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const effectiveTagFilter = styleTagFilter && tagCountMap.has(styleTagFilter) ? styleTagFilter : '';

  const { shown: filteredPresets, toolbar: styleTools } = useStyleLibrary(presets, false, isGptNatural ? '' : styleQuery, (p) => {
    if (isGptNatural) return true;
    if (effectiveTagFilter && !(p.tags ?? []).some((t) => t.toLowerCase() === effectiveTagFilter.toLowerCase())) {
      return false;
    }
    if (effectiveSrcFilter === 'all') return true;
    const src = resolveStylePresetSource(p);
    if (effectiveSrcFilter === 'builtin') return src === 'builtin' || src === 'gpt';
    return src === effectiveSrcFilter;
  });
  const selectedStyle = editingStyleId ? presets.find((p) => p.id === editingStyleId) ?? null : null;
  const isBuiltin = selectedStyle ? BUILTIN_STYLE_PRESETS.some((b) => b.id === selectedStyle.id) : false;
  useEffect(() => {
    setStyleTagDraft(selectedStyle?.tags?.join(', ') ?? '');
  }, [selectedStyle?.id]);
  useEffect(() => {
    if (!editingStyleId) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        setEditingStyleId(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [editingStyleId]);
  const allVibes = allVibeItems();
  const availableVibeGroups = [...new Set(allVibes.map((v) => (v.group || '').trim()).filter(Boolean))];

  const triggerPickCover = (presetId: string, e?: Event) => {
    e?.stopPropagation();
    setCoverTargetId(presetId);
    if (coverInputRef.current) {
      coverInputRef.current.value = '';
      coverInputRef.current.click();
    }
  };

  const handleCoverPicked = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    const targetId = coverTargetId;
    setCoverTargetId(null);
    if (!file || !targetId) return;
    const target = presets.find((x) => x.id === targetId);
    if (!target) return;
    try {
      const thumbPath = await createStyleThumbnail(file);
      if (!thumbPath) {
        toast('warning', '没能生成封面缩略图，请换一张图片再试。');
        return;
      }
      saveStylePreset({ ...target, previewPath: thumbPath });
      toast('success', `已更新「${target.name}」的样图封面`);
    } catch (err) {
      toast('error', `设置封面失败：${(err as Error).message}`);
    }
  };

  // 同一份字段和配方：桌面延续即时保存，手机只修改草稿，确认后一起写入。
  const renderStyleFields = (selectedStyle: StylePreset, changeStyle: (next: StylePreset) => void, editor?: MobileStyleEditor) => {
    const isCurEditing = selectedStyle.id === curStyle.id;
    const coverSrc = editor?.preview || resolveStyleCoverSrc(selectedStyle.previewPath);
    const pickCover = (e: Event) => editor ? editor.pickCover() : triggerPickCover(selectedStyle.id, e);
    const inputClass = editor ? 'sp-im-input' : 'text_pole';
    return <>
      {StyleAction && selectedStyle.catalogRef && <StyleAction preset={selectedStyle} />}
      <div class="stm-style-modal-top">
        {!isGptNatural && (
          <div class="stm-style-modal-cover">
            {coverSrc ? (
              <img src={coverSrc} alt={selectedStyle.name} onClick={pickCover} title="点击更换封面图" />
            ) : (
              <button data-stn-intent="upload"
                type="button"
                class="stm-style-thumb stm-style-thumb-empty"
                style={{ '--stm-card-hue': String(styleCardHue(selectedStyle.id + selectedStyle.name)) } as Record<string, string>}
                onClick={pickCover}
                title="点击上传样图封面"
              >
                {editor ? <IllustStudioIcon name="image" size={22}/> : <i class="fa-solid fa-image" />}
              </button>
            )}
          </div>
        )}
        <div class="stm-style-modal-top-acts">
          {isCurEditing ? (
            editor ? <span>✓ 当前正在使用</span> : <Tag tone="accent">✓ 当前正在使用</Tag>
          ) : editor?.fresh ? (
            <span class="sp-im-sub">保存后自动启用</span>
          ) : (
            <button data-stn-intent={editor ? 'save' : undefined}
              type="button"
              class={editor ? "sp-im-btn tint" : "stn-btn stn-btn-small stn-btn-primary"}
              disabled={editor?.cannotSave} onClick={editor?.activate ?? (() => activateStylePreset(selectedStyle.id))}
            >
              {!editor && <i class="fa-solid fa-check" />} {editor ? '保存并启用' : '设为当前启用画风'}
            </button>
          )}
          {!isGptNatural && (
            <>
              <button data-stn-intent="upload" type="button" class={editor ? "sp-im-btn" : "stn-btn stn-btn-small"} onClick={pickCover}>
                {!editor && <i class="fa-solid fa-camera" />} {coverSrc ? '更换封面' : '上传封面'}
              </button>
              {coverSrc && (
                <button data-stn-intent="remove" type="button" class={editor ? "sp-im-btn" : "stn-btn stn-btn-small stn-btn-quiet"} onClick={editor?.clearCover ?? (() => changeStyle({ ...selectedStyle, previewPath: undefined }))}>
                  清除封面
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div class="stm-illust-editor-grid">
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">{editor ? '画风名称' : '预设名称'}</span></span>
          <input class={inputClass} value={selectedStyle.name} placeholder="例如：清透水彩插画" onInput={(e) => changeStyle({ ...selectedStyle, name: (e.currentTarget as HTMLInputElement).value })} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">分类标签（选填）</span>
            <small class="stn-muted">{editor ? '逗号分隔' : '逗号分隔，如：厚涂, 光影, 漫画'}</small>
          </span>
          <input
            class={inputClass}
            value={editor?.tags ?? styleTagDraft}
            placeholder="例如：厚涂, 复古, 水彩, 韩漫"
            onInput={(e) => {
              const raw = (e.currentTarget as HTMLInputElement).value;
              (editor?.setTags ?? setStyleTagDraft)(raw);
              changeStyle({ ...selectedStyle, tags: parseStyleTagsInput(raw) });
            }}
          />
        </label>
      </div>
      {(isGptNatural || editor) && (
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">{editor ? '一句话简介' : '中文风格简介（选填）'}</span></span>
          <input class={inputClass} value={selectedStyle.descZh ?? ''} placeholder="一句简短中文说明，显示在卡片副标题"
            onInput={(e) => changeStyle({ ...selectedStyle, descZh: (e.currentTarget as HTMLInputElement).value })} />
        </label>
      )}
      {isGptNatural ? (
        <>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">核心画风与质感描述词</span></span>
            <textarea
              class={inputClass}
              rows={4}
              value={selectedStyle.prefixTags}
              placeholder="例如：semi-realistic Korean webtoon illustration, delicate brushwork, cinematic lighting"
              onInput={(e) => changeStyle({ ...selectedStyle, prefixTags: (e.currentTarget as HTMLTextAreaElement).value })}
            />
          </label>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">镜头光影与画面补充</span></span>
            <input
              class={inputClass}
              value={selectedStyle.suffixTags ?? ''}
              placeholder="例如：natural depth of field, no text or speech bubbles"
              onInput={(e) => changeStyle({ ...selectedStyle, suffixTags: (e.currentTarget as HTMLInputElement).value })}
            />
          </label>
        </>
      ) : (
        <>
          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">画师串</span>
              <small class="stn-muted">{editor ? '无特定画师可留空' : '置于最前 · 无特定画师可留空'}</small>
            </span>
            <textarea
              class={editor ? inputClass : "text_pole stm-mono-area"}
              rows={4}
              value={selectedStyle.prefixTags}
              placeholder="例如 0.8::nnmbpx::, artist:ask_(askzy), {artist:rella}（纯放画师名或权重串）"
              onInput={(e) => changeStyle({ ...selectedStyle, prefixTags: (e.currentTarget as HTMLTextAreaElement).value })}
            />
          </label>
          <label class="stn-field">
            <span class="stn-field-head">
              <span class="stn-field-label">{editor ? '正面提示词' : '正面提示词 / 质量词'}</span>
              <small class="stn-muted">{editor ? '画质、画风与光影' : '通用画质、画风与光影增强词'}</small>
            </span>
            <textarea
              class={editor ? inputClass : "text_pole stm-mono-area"}
              rows={3}
              value={selectedStyle.suffixTags ?? ''}
              placeholder="例如 masterpiece, best quality, very aesthetic, delicate lineart, cinematic lighting, soft depth of field"
              onInput={(e) => changeStyle({ ...selectedStyle, suffixTags: (e.currentTarget as HTMLTextAreaElement).value })}
            />
          </label>
          <details class={editor ? 'sp-im-extra' : 'stm-fold'}>
            <summary>质量词库</summary>
            <div class="stm-fold-body">
              {Object.entries(qualityTags).map(([group, pairs]) => <details key={group}>
                <summary>{group}</summary>
                <div class="sp-im-chips">
                  {pairs.map(([tag, zh]) => {
                    const suffix = selectedStyle.suffixTags ?? '';
                    const selected = suffix.split(',').some(t=>t.trim().toLowerCase()===tag);
                    return <button type="button" key={tag} data-stn-action="choice" class="sp-im-chip" aria-pressed={selected}
                      onClick={()=>changeStyle({...selectedStyle, suffixTags: selected
                        ? suffix.split(',').filter(t=>t.trim().toLowerCase()!==tag).join(',').trim()
                        : [suffix.trim().replace(/,$/, ''),tag].filter(Boolean).join(', ')})}>
                      <span>{selected && <i class="fa-solid fa-check" />} {zh} · {tag}</span>
                    </button>;
                  })}
                </div>
              </details>)}
              <details><summary>多人分区写法</summary>
                <p>全局只放人数和场景。每人分别写外貌、位置、视线和动作，用 own hand 或角色名写清归属。双方共同拥抱时各写 mutual#hug。</p>
                <p>2characters, sunset | Character 1: [性别与外貌], on the left, source#hug, embracing Character 2 | Character 2: [性别与外貌], on the right, target#hug, eyes closed</p>
                <p>竖线仅适用于支持它的工作流。星绘生图自动分区，无需把示例填进质量词。导图时优先读取独立角色栏。</p>
              </details>
            </div>
          </details>
        </>
      )}
      {(!isGptMode || editor) && (
        <label class="stn-field">
          <span class="stn-field-head">
            <span class="stn-field-label">{editor ? '负面提示词' : '负面提示词 (Negative / UC)'}</span>
            <small class="stn-muted">{editor ? '要排除的画面元素' : '全局屏蔽的低质或违禁词'}</small>
          </span>
          <textarea
            class={editor ? inputClass : "text_pole stm-mono-area"}
            rows={3}
            value={selectedStyle.negativeTags}
            placeholder="例如 lowres, worst quality, bad anatomy, bad hands, extra digits, text, watermark"
            onInput={(e) => changeStyle({ ...selectedStyle, negativeTags: (e.currentTarget as HTMLTextAreaElement).value })}
          />
        </label>
      )}

      {!isGptMode && (() => {
        const directBoundVibeSet = new Set(
          editor
            ? (selectedStyle.boundRecipe?.vibeIds ?? []).filter((vid) => allVibes.some((v) => v.id === vid))
            : [
                ...(selectedStyle.boundRecipe?.vibeIds ?? []).filter((vid) => allVibes.some((v) => v.id === vid)),
                ...allVibes.filter((v) => v.boundStyleId === selectedStyle.id).map((v) => v.id),
              ],
        );
        const effectiveBoundVibeIds = resolveBoundVibeIdsForStyle(selectedStyle, allVibes);
        const curVibeParams = selectedStyle.boundRecipe?.vibeParams ?? {};
        const toggleBoundSingleVibe = (vid: string) => {
          const removing = directBoundVibeSet.has(vid);
          const nextIds = removing
            ? Array.from(directBoundVibeSet).filter((x) => x !== vid)
            : [...Array.from(directBoundVibeSet), vid];
          const nextParams = { ...curVibeParams };
          if (removing) {
            delete nextParams[vid];
          } else if (!nextParams[vid]) {
            const targetVibe = allVibes.find((v) => v.id === vid);
            if (targetVibe) {
              nextParams[vid] = {
                strength: clampVibeStrength(targetVibe.strength),
                infoExtracted: clampInfoExtracted(targetVibe.infoExtracted, 1),
              };
            }
          }
          changeStyle({
            ...selectedStyle,
            boundRecipe: {
              ...selectedStyle.boundRecipe,
              vibeIds: nextIds.length > 0 ? nextIds : undefined,
              vibeParams: Object.keys(nextParams).length > 0 ? nextParams : undefined,
            },
          });
        };
        const updateBoundVibeParam = (vid: string, patch: { strength?: number; infoExtracted?: number }) => {
          const targetVibe = allVibes.find((v) => v.id === vid);
          const prev = curVibeParams[vid] ?? {
            strength: clampVibeStrength(targetVibe?.strength, 0.6),
            infoExtracted: clampInfoExtracted(targetVibe?.infoExtracted, 1),
          };
          const nextEntry = {
            strength: patch.strength !== undefined ? clampVibeStrength(patch.strength, prev.strength) : prev.strength,
            infoExtracted:
              patch.infoExtracted !== undefined
                ? clampInfoExtracted(patch.infoExtracted, prev.infoExtracted ?? 1)
                : prev.infoExtracted,
          };
          changeStyle({
            ...selectedStyle,
            boundRecipe: {
              ...selectedStyle.boundRecipe,
              vibeParams: {
                ...curVibeParams,
                [vid]: nextEntry,
              },
            },
          });
          if (isCurEditing && !editor) {
            if (patch.strength !== undefined) setVibeStrength(vid, nextEntry.strength);
            if (patch.infoExtracted !== undefined) updateVibeMeta(vid, { infoExtracted: nextEntry.infoExtracted });
          }
        };
        return (
        <details class={editor ? "sp-im-extra" : "stm-fold"} open={hasStyleBoundRecipe(selectedStyle.boundRecipe) || directBoundVibeSet.size > 0}>
          <summary>
            <span class="stm-fold-lead">
              {!editor && <i class="fa-solid fa-chevron-right stm-fold-chev" />} {editor ? '绑定专属配方' : '绑定专属配方（切到此画风时自动套用参数 / 分镜 / Vibe）'}
            </span>
            <span class="stm-fold-meta">
              {formatStyleBoundRecipeSummary({
                ...selectedStyle.boundRecipe,
                ...(directBoundVibeSet.size > 0 ? { vibeIds: Array.from(directBoundVibeSet) } : {}),
              }) || '未绑定'}
            </span>
          </summary>
          <div class={editor ? "sp-im-recipe" : "stm-fold-body"}>
            <div class="stn-field-head">
              <small class="stn-muted">{editor && '切换画风时自动套用参数、分镜和 Vibe。'}留空的项在切换画风时保持原样不改动。</small>
              <span class="stm-sec-act-group">
                <button
                  type="button"
                  class="stn-linkbtn"
                  onClick={() => {
                    changeStyle({
                      ...selectedStyle,
                      boundRecipe: {
                        ...selectedStyle.boundRecipe,
                        sampler: cfg.sampler,
                        steps: cfg.steps,
                        cfgScale: cfg.cfgScale,
                        directorModeId: dp.activeModeId,
                      },
                    });
                    if (!editor) toast('success', `已将当前采样参数与导演模式绑定至「${selectedStyle.name}」`);
                  }}
                >
                  一键记录当前参数与分镜
                </button>
                {vibes.length > 0 && (
                  <button
                    type="button"
                    class="stn-linkbtn"
                    onClick={() => {
                      const snapParams = Object.fromEntries(
                        vibes.map((v) => [
                          v.id,
                          {
                            strength: clampVibeStrength(v.strength),
                            infoExtracted: clampInfoExtracted(v.infoExtracted, 1),
                          },
                        ]),
                      );
                      changeStyle({
                        ...selectedStyle,
                        boundRecipe: {
                          ...selectedStyle.boundRecipe,
                          vibeIds: vibes.map((v) => v.id),
                          vibeParams: snapParams,
                          normalizeVibeStrength: cfg.naiNormalizeVibeStrength !== false,
                        },
                      });
                      if (!editor) {
                        toast(
                          'success',
                          `已将当前叠加的 ${vibes.length} 张 Vibe 种类与各自强度/提取度统一绑定至「${selectedStyle.name}」`,
                        );
                      }
                    }}
                  >
                    记录当前 Vibe 与参数 ({vibes.length})
                  </button>
                )}
                {effectiveBoundVibeIds.length > 0 && cfg.vibeAutoApplyBoundStyle === false && !editor && (
                  <button
                    type="button"
                    class="stn-linkbtn"
                    onClick={() => activateStylePreset(selectedStyle.id, { forceApplyVibes: true })}
                  >
                    立即套用绑定 Vibe
                  </button>
                )}
                {(hasStyleBoundRecipe(selectedStyle.boundRecipe) || directBoundVibeSet.size > 0) && (
                  <button
                    type="button"
                    class="stn-linkbtn danger"
                    onClick={() => {
                      changeStyle({ ...selectedStyle, boundRecipe: undefined });
                      if (!editor) toast('info', '已解除该画风的专属配方绑定');
                    }}
                  >
                    解除绑定
                  </button>
                )}
              </span>
            </div>
            <div class="stm-illust-editor-grid">
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">绑定采样器</span></span>
                {isNaiMode ? <NaiSampler optional model={cfg.naiModel} value={selectedStyle.boundRecipe?.sampler || ''}
                  change={sampler=>changeStyle({...selectedStyle,boundRecipe:{...selectedStyle.boundRecipe,sampler}})} /> :
                <input
                  class={inputClass}
                  placeholder="不绑定（如 k_euler_ancestral）"
                  value={selectedStyle.boundRecipe?.sampler ?? ''}
                  onInput={(e) =>
                    changeStyle({
                      ...selectedStyle,
                      boundRecipe: { ...selectedStyle.boundRecipe, sampler: (e.currentTarget as HTMLInputElement).value },
                    })
                  }
                />}
              </label>
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">绑定步数 / CFG</span></span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <StudioNumber
                    type="number"
                    min={1}
                    max={60}
                    class={inputClass}
                    placeholder="步数（不绑定）"
                    value={selectedStyle.boundRecipe?.steps ?? ''}
                    onInput={(e) => {
                      const v = (e.currentTarget as HTMLInputElement).value.trim();
                      changeStyle({
                        ...selectedStyle,
                        boundRecipe: {
                          ...selectedStyle.boundRecipe,
                          steps: v ? Number(v) : undefined,
                        },
                      });
                    }}
                  />
                  <StudioNumber
                    type="number"
                    step={0.5}
                    min={1}
                    max={20}
                    class={inputClass}
                    placeholder="CFG（不绑定）"
                    value={selectedStyle.boundRecipe?.cfgScale ?? ''}
                    onInput={(e) => {
                      const v = (e.currentTarget as HTMLInputElement).value.trim();
                      changeStyle({
                        ...selectedStyle,
                        boundRecipe: {
                          ...selectedStyle.boundRecipe,
                          cfgScale: v ? Number(v) : undefined,
                        },
                      });
                    }}
                  />
                </div>
              </label>
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">联动导演分镜模式</span></span>
                <select
                  class={editor ? inputClass : "text_pole stn-select"}
                  value={selectedStyle.boundRecipe?.directorModeId ?? ''}
                  onChange={(e) =>
                    changeStyle({
                      ...selectedStyle,
                      boundRecipe: {
                        ...selectedStyle.boundRecipe,
                        directorModeId: (e.currentTarget as HTMLSelectElement).value || undefined,
                      },
                    })
                  }
                >
                  <option value="">— 不联动切换分镜模式 —</option>
                  {directorModes.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </label>
              <label class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">联动 Vibe 分组</span>
                  {availableVibeGroups.length > 0 && <small class="stn-muted">现有 {availableVibeGroups.length} 组</small>}
                </span>
                {availableVibeGroups.length > 0 ? (
                  <select
                    class={editor ? inputClass : "text_pole stn-select"}
                    value={selectedStyle.boundRecipe?.vibeGroup ?? ''}
                    onChange={(e) =>
                      changeStyle({
                        ...selectedStyle,
                        boundRecipe: {
                          ...selectedStyle.boundRecipe,
                          vibeGroup: (e.currentTarget as HTMLSelectElement).value || undefined,
                        },
                      })
                    }
                  >
                    <option value="">— 不联动切换 Vibe 分组 —</option>
                    {availableVibeGroups.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                    {selectedStyle.boundRecipe?.vibeGroup && !availableVibeGroups.includes(selectedStyle.boundRecipe.vibeGroup) && (
                      <option value={selectedStyle.boundRecipe.vibeGroup}>{selectedStyle.boundRecipe.vibeGroup}</option>
                    )}
                  </select>
                ) : (
                  <input
                    class={inputClass}
                    placeholder="填入 Vibe 分组名（切画风时自动启用该组）"
                    value={selectedStyle.boundRecipe?.vibeGroup ?? ''}
                    onInput={(e) =>
                      changeStyle({
                        ...selectedStyle,
                        boundRecipe: {
                          ...selectedStyle.boundRecipe,
                          vibeGroup: (e.currentTarget as HTMLInputElement).value,
                        },
                      })
                    }
                  />
                )}
              </label>
            </div>
            {allVibes.length > 0 && (
              <div class="stn-field" style={{ marginTop: '8px' }}>
                <span class="stn-field-head">
                  <span class="stn-field-label">绑定具体 Vibe（可多选 · 与 Vibe 库双向同步）</span>
                  <span class="stm-sec-act-group">
                    <small class="stn-muted">已选 {directBoundVibeSet.size} / {allVibes.length} 张</small>
                    {directBoundVibeSet.size > 0 && (
                      <button
                        type="button"
                        class="stn-linkbtn"
                        onClick={() =>
                          changeStyle({
                            ...selectedStyle,
                            boundRecipe: {
                              ...selectedStyle.boundRecipe,
                              vibeIds: undefined,
                              vibeParams: undefined,
                              normalizeVibeStrength: undefined,
                            },
                          })
                        }
                      >
                        清空所选 Vibe
                      </button>
                    )}
                  </span>
                </span>
                <div class="stm-style-vibe-pick-grid" role="group" aria-label="勾选绑定具体 Vibe">
                  {allVibes.map((v) => {
                    const checked = directBoundVibeSet.has(v.id);
                    const vThumb = v.thumbnailPath
                      ? (v.thumbnailPath.startsWith('data:') || v.thumbnailPath.startsWith('http') || v.thumbnailPath.startsWith('/') ? v.thumbnailPath : `/${v.thumbnailPath}`)
                      : '';
                    return (
                      <button
                        key={v.id}
                        type="button"
                        data-stn-action="choice" class={`stm-style-vibe-pick-chip ${checked ? 'is-checked' : ''}`}
                        aria-pressed={checked}
                        onClick={() => toggleBoundSingleVibe(v.id)}
                        title={`${v.name}（强度 ${v.strength.toFixed(2)}${v.group ? ` · 分组 ${v.group}` : ''}）`}
                      >
                        {vThumb ? (
                          <img src={vThumb} alt="" loading="lazy" />
                        ) : (
                          <i class="fa-solid fa-palette" />
                        )}
                        <span class="stm-style-vibe-pick-name">{v.name}</span>
                        {checked && <i class="fa-solid fa-check stm-style-vibe-pick-ok" />}
                      </button>
                    );
                  })}
                </div>
                {effectiveBoundVibeIds.length > 0 && (
                  <div class="stm-style-vibe-param-list">
                    <div class="stm-style-vibe-param-head">
                      <small class="stn-muted">
                        此画风专属单张 Vibe 参数（切到此画师串时自动同时还原种类与以下强度 / 提取度）：
                      </small>
                    </div>
                    {effectiveBoundVibeIds.map((vid) => {
                      const v = allVibes.find((item) => item.id === vid);
                      if (!v) return null;
                      const saved = curVibeParams[vid];
                      const effStr = clampVibeStrength(saved?.strength, v.strength);
                      const effInfo = clampInfoExtracted(saved?.infoExtracted, v.infoExtracted ?? 1);
                      return (
                        <div key={`param_${vid}`} class="stm-style-vibe-param-row">
                          <span class="stm-style-vibe-param-name" title={v.name}>{v.name}</span>
                          <div class="stm-style-vibe-param-ctrl">
                            <span>强度</span>
                            <input data-stn-part="range"
                              type="range"
                              aria-label={`${v.name} 此画风专属参考强度滑块`}
                              min={0.01}
                              max={1}
                              step={0.01}
                              value={effStr}
                              onInput={(e) =>
                                updateBoundVibeParam(vid, { strength: Number((e.currentTarget as HTMLInputElement).value) })
                              }
                            />
                            <VibePercentInput
                              ariaLabel={`${v.name} 此画风专属参考强度百分比`}
                              value={effStr}
                              min={0.01}
                              max={1}
                              onCommit={(val) => updateBoundVibeParam(vid, { strength: val })}
                            />
                          </div>
                          <div
                            class="stm-style-vibe-param-info"
                            title={v.hasImage ? '此画风下的专属信息提取度（1% ~ 100%，按提取度多槽缓存免重扣点数）' : '此 Vibe 文件不含原图，提取度已固化在预编码中'}
                          >
                            <span>提取</span>
                            <VibePercentInput
                              ariaLabel={`${v.name} 此画风专属信息提取度百分比`}
                              disabled={!v.hasImage}
                              value={effInfo}
                              min={0.01}
                              max={1}
                              onCommit={(val) => updateBoundVibeParam(vid, { infoExtracted: val })}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </details>
        );
      })()}
    </>;
  };

  const createNewStyle = async () => {
    const name = await askText(isGptNatural ? '新建自然语言画风预设' : '新建画师串 / 画风预设', '', '创建');
    if (!name) return;
    const id = isGptNatural ? `gpt_custom_${Date.now()}` : `style_${Date.now()}`;
    const next: StylePreset = {
      id,
      name,
      descZh: isGptNatural ? '自定义自然语言画风描述' : undefined,
      prefixTags: '',
      suffixTags: isGptNatural ? 'no text or speech bubbles' : (curStyle.suffixTags || 'masterpiece, best quality, very aesthetic'),
      negativeTags: isGptNatural ? 'text, speech bubbles, watermark' : curStyle.negativeTags,
      source: isGptNatural ? 'gpt' : 'custom',
      updatedAt: new Date().toISOString(),
    };
    saveStylePreset(next);
    updateIllustConfig({ activeStyleId: id });
    setEditingStyleId(id);
    toast('success', `已创建并启用画风「${name}」`);
  };

  const importWorkflowFile = () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
    input.addEventListener('change', async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        const txt = await f.text();
        if (!txt.includes('%prompt%')) {
          const located = autoInjectComfyApiPlaceholders(txt);
          updateIllustConfig({ comfyWorkflowJson: located.workflowJson });
          if (located.matchedSlots.includes('prompt')) {
            toast('success', `已导入「${f.name}」并自动完成占位符打标（${located.matchedSlots.map((s) => `%${s}%`).join('、')}）`);
          } else {
            toast('warning', `已导入「${f.name}」，但未识别到常规提示词连线，可点击「AI 辅助打标」识别自定义节点`);
          }
          return;
        }
        JSON.parse(txt);
        updateIllustConfig({ comfyWorkflowJson: txt });
        toast('success', `已导入 ComfyUI 工作流「${f.name}」`);
      } catch (e) {
        toast('error', (e as Error).message);
      }
    }, { once: true });
    input.click();
  };

  const charEntries = Object.entries(settings().charAppearances ?? {});
  const charUserEntries = Object.entries(settings().charUserAppearances ?? {});
  const personaEntries = Object.entries(settings().personaAppearances ?? {});
  const dupPersonaCount = findDuplicatePersonaAnchorKeys(settings().personaAppearances).length;
  const charNameByAvatar = new Map<string, string>(
    ((ctx().characters ?? []) as Any[])
      .filter((ch) => ch?.avatar)
      .map((ch) => [String(ch.avatar), String(ch.name ?? ch.avatar)]),
  );
  const naiConnMeta = `${usesAstraNai(cfg) ? 'Astra 代发' : naiTransportNames[cfg.naiTransport]}${cfg.naiApiRef ? ' · 跟随副 API' : cfg.naiApiKey ? ' · 已填密钥' : ''}`;
  const samplingMeta = `${cfg.steps}步 · CFG ${cfg.cfgScale} · ${cfg.portraitWidth || 832}×${cfg.portraitHeight || 1216}`;
  const showOrientSelect = !isGptMode || (cfg.oaiSizeMode && cfg.oaiSizeMode !== 'square');
  const cardOverride = currentCardIllustOverrideInfo();

  const saveTransportSettings = async () => {
    try { await saveIllustSettingsNow(); return true; }
    catch { toast('error', '生图配置未能保存，请检查连接后重试'); return false; }
  };

  const onSaveDefaultNow = async () => {
    if (savingNow) return;
    setSavingNow(true);
    try {
      await saveIllustSettingsNow();
      setSavedSignature(signature);
      toast('success', '已保存为全局默认生图设置（重启酒馆后保持生效）');
    } catch {
      toast('error', '生图配置未能保存，请检查连接后重试');
    } finally {
      setSavingNow(false);
    }
  };

  const onSaveNewProfile = async () => {
    const defaultLabel = `${cfg.backend === 'novelai' ? 'NAI' : cfg.backend === 'openai' ? 'GPT' : cfg.backend} · ${curStyle.name}`.slice(0, 24);
    const name = await askText('将当前配置保存为整套生图方案', defaultLabel, '保存方案');
    if (!name) return;
    const saved = saveCurrentAsIllustProfile(name);
    toast('success', `已保存生图方案「${saved.name}」，可在全局页、聊天侧栏或角色卡绑定中一键切换！`);
  };

  const onRunSampleTest = async () => {
    if (testingSample) return;
    setTestingSample(true);
    try {
      const sample = await generateSampleTestImage();
      setSampleResult(sample);
      toast('success', '样图生成成功！接口连接与当前画风均正常');
    } catch (err) {
      if (err instanceof NaiImageUnconfirmed) toast('warning', err.message);
      else toast('error', (err as Error).message);
    } finally {
      setTestingSample(false);
    }
  };

  const handleStyleJsonPicked = async (e: Event) => {
    const inputEl = e.currentTarget as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    try {
      const { count, coverCount: importedCovers } = await importStylePresetsFromFile(file);
      toast(
        'success',
        importedCovers > 0
          ? `已成功导入 ${count} 条画师串预设（含 ${importedCovers} 张样图封面）！`
          : `已成功导入 ${count} 条画师串/画风预设！`,
      );
    } catch (err) {
      toast('error', (err as Error).message);
    }
  };

  const handleDirectorJsonPicked = async (e: Event) => {
    const inputEl = e.currentTarget as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    try {
      const txt = await file.text();
      const { added, updated } = importDirectorPresetsFromJsonText(txt, 'merge');
      toast('success', `已导入导演分镜与思维链配置（新增 ${added} 项，更新 ${updated} 项）`);
    } catch (err) {
      toast('error', (err as Error).message);
    }
  };

  const handleToolTransportJsonPicked = async (e: Event) => {
    const inputEl = e.currentTarget as HTMLInputElement;
    const files = Array.from(inputEl.files ?? []);
    inputEl.value = '';
    if (!files.length) return;
    try {
      const labels: string[] = [];
      for (const file of files) {
        const txt = await file.text();
        const { kind } = importDirectorTransportFromJsonText(txt);
        labels.push(kind === 'both' ? '完整 Tool + Tail' : kind === 'tool' ? 'Tool 工具配置' : 'Tail 末尾消息');
      }
      await saveIllustSettingsNow();
      toast('success', `已导入并启用：${labels.join(' + ')}`);
    } catch (err) {
      toast('error', (err as Error).message);
    }
  };

  const onSyncChatu8Transport = async () => {
    try {
      const res = syncDirectorTransportFromChatu8();
      const latest = getIllustConfig();
      setDirDraft((prev) => ({
        ...prev,
        customHeaders: latest.directorCustomHeaders || prev.customHeaders || '',
        customBody: latest.directorCustomBody || prev.customBody || '',
        mergeSystemUser: Boolean(latest.directorMergeSystemUser ?? prev.mergeSystemUser),
      }));
      setPromptModTab('toolTransport');
      await saveIllustSettingsNow();
      const parts = [
        res.syncedTool ? 'ToolCall 工具配置' : '',
        res.syncedTail ? 'Tail 末尾多角色消息' : '',
        res.syncedChannelExtras ? '渠道附加头/合并选项' : '',
      ].filter(Boolean);
      toast('success', `已从智绘姬同步：${parts.join('、') || '破限传输配置'}`);
    } catch (err) {
      toast('error', (err as Error).message);
    }
  };

  const addDirectorMode = (name: string, spec: string) => {
    const created = createCustomDirectorMode(name, spec);
    updateDirectorPresets((prev) => ({
      ...prev,
      activeModeId: created.id,
      customModes: [...prev.customModes, created],
    }));
    setPromptModTab('naiSpec');
    toast('success', `已创建并切换至导演模式「${created.name}」`);
  };

  const onCreateCustomDirectorMode = async () => {
    if (mobile) {
      setNewMode({name:'', spec:''});
      return;
    }
    const name = await askText('新建自定义导演分镜模式', `自定义分镜 ${dp.customModes.length + 1}`, '创建模式');
    if (name) addDirectorMode(name, '');
  };

  const onRenameCustomDirectorMode = async (modeId: string, curName: string) => {
    const name = await askText('重命名自定义导演模式', curName, '保存名称');
    if (!name) return;
    updateDirectorPresets((prev) => ({
      ...prev,
      customModes: prev.customModes.map((m) => (m.id === modeId ? { ...m, name: name.trim() || m.name } : m)),
    }));
    toast('success', `已重命名为「${name.trim()}」`);
  };

  const onDeleteCustomDirectorMode = async (modeId: string, curName: string) => {
    if (!(await confirmText(`删除导演模式「${curName}」`, '删除后将切回「默认叙事」模式，绑定的独立思维链不会被一并删除。', '删除'))) return;
    updateDirectorPresets((prev) => {
      const nextBindings = { ...prev.customModeThinkingBindings };
      delete nextBindings[modeId];
      return {
        ...prev,
        activeModeId: prev.activeModeId === modeId ? 'default' : prev.activeModeId,
        customModes: prev.customModes.filter((m) => m.id !== modeId),
        customModeThinkingBindings: nextBindings,
      };
    });
    toast('info', `已删除自定义导演模式「${curName}」`);
  };

  const onCreateCustomThinking = async () => {
    const name = await askText('新建独立思维链', `自定义思维链 ${dp.customThinkings.length + 1}`, '创建思维链');
    if (!name) return;
    const created = createCustomDirectorThinking(name, DEFAULT_NAI_THINKING_COT);
    const activeIsCustom = !isBuiltinDirectorModeId(dp.activeModeId);
    updateDirectorPresets((prev) => ({
      ...prev,
      customThinkings: [...prev.customThinkings, created],
      customModeThinkingBindings: activeIsCustom
        ? { ...prev.customModeThinkingBindings, [prev.activeModeId]: created.id }
        : prev.customModeThinkingBindings,
    }));
    setSelectedThinkingId(created.id);
    setPromptModTab('naiThinking');
    toast(
      'success',
      activeIsCustom
        ? `已创建思维链「${created.name}」并自动绑定至当前自定义模式`
        : `已创建独立思维链「${created.name}」（可在任意自定义导演模式中绑定使用）`,
    );
  };

  const onRenameCustomThinking = async (thinkingId: string, curName: string) => {
    const name = await askText('重命名独立思维链', curName, '保存名称');
    if (!name) return;
    updateDirectorPresets((prev) => ({
      ...prev,
      customThinkings: prev.customThinkings.map((t) => (t.id === thinkingId ? { ...t, name: name.trim() || t.name } : t)),
    }));
    toast('success', `已重命名思维链为「${name.trim()}」`);
  };

  const onDeleteCustomThinking = async (thinkingId: string, curName: string) => {
    if (!(await confirmText(`删除思维链「${curName}」`, '已绑定此思维链的自定义导演模式将自动回落使用默认思维链。', '删除'))) return;
    updateDirectorPresets((prev) => {
      const nextBindings = { ...prev.customModeThinkingBindings };
      for (const [mId, tId] of Object.entries(nextBindings)) {
        if (tId === thinkingId) delete nextBindings[mId];
      }
      return {
        ...prev,
        customThinkings: prev.customThinkings.filter((t) => t.id !== thinkingId),
        customModeThinkingBindings: nextBindings,
      };
    });
    setSelectedThinkingId('default');
    toast('info', `已删除独立思维链「${curName}」`);
  };

  const samplingFields = (
                <div class="stm-fold-body">
                  <div class="stm-illust-editor-grid">
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">竖图尺寸（宽 × 高）</span></span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.portraitWidth || 832} onInput={(e) => { const w = Number((e.currentTarget as HTMLInputElement).value) || 832; updateIllustConfig({ portraitWidth: w, width: w }); }} />
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.portraitHeight || 1216} onInput={(e) => { const h = Number((e.currentTarget as HTMLInputElement).value) || 1216; updateIllustConfig({ portraitHeight: h, height: h }); }} />
                      </div>
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">横图尺寸（宽 × 高）</span></span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.landscapeWidth || 1216} onInput={(e) => updateIllustConfig({ landscapeWidth: Number((e.currentTarget as HTMLInputElement).value) || 1216 })} />
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.landscapeHeight || 832} onInput={(e) => updateIllustConfig({ landscapeHeight: Number((e.currentTarget as HTMLInputElement).value) || 832 })} />
                      </div>
                    </label>
                  </div>
                  <div class="stm-size-pills">
                    {COMMON_SIZES.map((sz) => (
                      <button
                        key={sz.label}
                        type="button"
                        class={`stn-btn stn-btn-small ${cfg.width === sz.width && cfg.height === sz.height && cfg.orientationMode !== 'auto' ? 'stn-btn-primary' : ''}`}
                        onClick={() => updateIllustConfig({
                          orientationMode: sz.width > sz.height ? 'landscape' : 'portrait',
                          width: sz.width,
                          height: sz.height,
                          ...(sz.width > sz.height ? { landscapeWidth: sz.width, landscapeHeight: sz.height } : { portraitWidth: sz.width, portraitHeight: sz.height }),
                        })}
                      >
                        锁{sz.label}
                      </button>
                    ))}
                  </div>
                  <div class="stm-illust-editor-grid">
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">步数 Steps</span></span>
                      <StudioNumber type="number" min={1} max={60} class="text_pole" value={isNaiMode && medium ? 14 : cfg.steps} disabled={isNaiMode && medium} onInput={(e) => updateIllustConfig({ steps: Number((e.currentTarget as HTMLInputElement).value) || 28 })} />
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">引导系数 CFG</span></span>
                      <StudioNumber type="number" step={0.5} min={1} max={20} class="text_pole" value={cfg.cfgScale} onInput={(e) => updateIllustConfig({ cfgScale: Number((e.currentTarget as HTMLInputElement).value) || 5.5 })} />
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">采样器 Sampler</span></span>
                      {isNaiMode ? <NaiSampler value={cfg.sampler} model={cfg.naiModel} change={sampler=>updateIllustConfig({sampler})} /> :
                      <input class="text_pole" value={cfg.sampler} placeholder="k_euler_ancestral" onInput={(e) => updateIllustConfig({ sampler: (e.currentTarget as HTMLInputElement).value })} />}

                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">种子 Seed</span><small class="stn-field-hint">-1 随机</small></span>
                      <StudioNumber type="number" class="text_pole" value={cfg.seed} onInput={(e) => updateIllustConfig({ seed: Number((e.currentTarget as HTMLInputElement).value) })} />
                    </label>
                  </div>
                </div>
  );
  const qualityFields = (
                <div class="stm-fold-body">
                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>启用双人角色独立分区防串色</span>
                      <small>双人同框时将各角色外貌分槽投喂，防止男女发色衣服互相污染（V5 / V4.5 / V4）</small>
                    </div>
                    <Toggle checked={cfg.naiUseCharPrompts} onChange={(v) => updateIllustConfig({ naiUseCharPrompts: v })} />
                  </div>

                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>自动附加官方质量词 (Add Quality Tags)</span>
                      <small>对齐 NAI 官网开关，按当前模型自动补齐 masterpiece / very aesthetic 等质量后缀</small>
                    </div>
                    <Toggle checked={cfg.naiQualityToggle !== false} onChange={(v) => updateIllustConfig({ naiQualityToggle: v })} />
                  </div>

                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">官方负面词档位 (Undesired Content)</span>
                      <small class="stn-field-hint">与画师串负面词自动去重合并</small>
                    </span>
                    <select
                      class="text_pole stn-select"
                      value={cfg.naiUcPreset || 'heavy'}
                      onChange={(e) => updateIllustConfig({ naiUcPreset: (e.currentTarget as HTMLSelectElement).value as NaiUcPresetId })}
                    >
                      {NAI_UC_PRESETS.map((u) => (
                        <option key={u.id} value={u.id}>{u.label}</option>
                      ))}
                    </select>
                  </label>

                  <div class="stm-illust-editor-grid">
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">噪声调度 Noise Schedule</span></span>
                      <select class="text_pole stn-select" value={cfg.naiNoiseSchedule || 'karras'} onChange={(e) => updateIllustConfig({ naiNoiseSchedule: (e.currentTarget as HTMLSelectElement).value })}>
                        <option value="karras">Karras（推荐）</option>
                        <option value="native">Native</option>
                        <option value="exponential">Exponential</option>
                        <option value="polyexponential">Polyexponential</option>
                      </select>
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">CFG Rescale</span><small class="stn-field-hint">0 ~ 1</small></span>
                      <StudioNumber type="number" step={0.05} min={0} max={1} class="text_pole" value={cfg.naiCfgRescale ?? 0} onInput={(e) => updateIllustConfig({ naiCfgRescale: Number((e.currentTarget as HTMLInputElement).value) || 0 })} />
                    </label>
                  </div>

                  <div class="stm-compact-switches">
                    <div class="stn-switch-row">
                      <div class="stn-switch-text">
                        <span>追加英文自然语言短句 (Natural Language)</span>
                        <small>V5 / V4.5 支持 Tag + 英文动作短句混输</small>
                      </div>
                      <Toggle checked={Boolean(cfg.naiNaturalLanguage)} onChange={(v) => updateIllustConfig({ naiNaturalLanguage: v })} />
                    </div>
                    <div class="stn-switch-row">
                      <div class="stn-switch-text"><span>多样性增强 (Variety+)</span></div>
                      <Toggle checked={cfg.naiVarietyBoost} onChange={(v) => updateIllustConfig({ naiVarietyBoost: v })} />
                    </div>
                  </div>
                </div>
  );
  const prCaps = naiPreciseRefCaps(cfg.naiModel);
  const prType = cfg.naiPreciseRefType || 'character';
  const naiPreciseRefFields = (
                <div class="stm-fold-body" style={{ marginTop: mobile ? '0' : '8px' }}>
                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>启用 NAI 4.5 / V5 精准参考垫图 (Precise Reference)</span>
                      <small>出图时自动把出镜角色的参考立绘或卡面按官方协议裁切垫图锁死五官（V5 首选锁脸方式；会额外扣少量 Anlas，需可用的 NAI 连接）</small>
                    </div>
                    <Toggle
                      checked={Boolean(cfg.naiPreciseRefEnabled)}
                      onChange={(v) => updateIllustConfig({ naiPreciseRefEnabled: v })}
                    />
                  </div>

                  {cfg.naiPreciseRefEnabled && (
                    <>
                      {!prCaps.supported && (
                        <div class="stm-sel-illust-err" style={{ marginTop: '4px' }}>
                          <span>当前所选模型（{cfg.naiModel}）不支持精准参考垫图：请切换为 NAI V5 Full / Curated 或 V4.5。</span>
                          <button
                            type="button"
                            class="stn-btn stn-btn-small stn-btn-primary"
                            onClick={() => updateIllustConfig({ naiModel: 'nai-diffusion-5-full' })}
                          >
                            切到 V5 Full
                          </button>
                        </div>
                      )}
                      {prCaps.supported && !(lukerNaiV5.value && naiOfficial(cfg) && cfg.naiTransport !== 'direct') && !usesAstraNai(cfg) && !cfg.naiApiRef && !cfg.naiApiKey.trim() && (
                        <small class="stn-muted" style={{ display: 'block', color: 'var(--warn, #e5a93c)' }}>
                          使用精准参考时，请先填写当前站点的密钥。
                        </small>
                      )}
                      <div class="stm-illust-editor-grid">
                        <label class="stn-field">
                          <span class="stn-field-head"><span class="stn-field-label">参考锁定维度</span></span>
                          <select
                            class="text_pole stn-select"
                            value={prType}
                            onChange={(e) =>
                              updateIllustConfig({
                                naiPreciseRefType: (e.currentTarget as HTMLSelectElement).value as NaiPreciseRefType,
                              })
                            }
                          >
                            {NAI_PRECISE_REF_TYPE_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id} disabled={Boolean(opt.v5Only && !prCaps.outfit && prType !== opt.id)}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">参考强度 Strength</span>
                            <small class="stn-field-hint">0.05 ~ {prCaps.maxStrength}</small>
                          </span>
                          <StudioNumber
                            type="number"
                            step={0.05}
                            min={0.05}
                            max={prCaps.maxStrength}
                            class="text_pole"
                            value={Math.min(prCaps.maxStrength, cfg.naiPreciseRefStrength ?? 1)}
                            onInput={(e) =>
                              updateIllustConfig({
                                naiPreciseRefStrength: Number((e.currentTarget as HTMLInputElement).value) || 1,
                              })
                            }
                          />
                        </label>
                      </div>

                      {prCaps.outfit && (prType === 'character' || prType === 'character&style') && (
                        <div class="stn-switch-row">
                          <div class="stn-switch-text">
                            <span>同时锁定参考图原服装 (V5)</span>
                            <small>关闭时仅锁五官与发型，允许角色随剧情自由换装；开启后优先保留参考图身上的衣服</small>
                          </div>
                          <Toggle
                            checked={Boolean(cfg.naiPreciseRefPreferOutfit)}
                            onChange={(v) => updateIllustConfig({ naiPreciseRefPreferOutfit: v })}
                          />
                        </div>
                      )}

                      {prCaps.fidelity && (
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">还原忠实度 Fidelity (V4.5)</span>
                            <small class="stn-field-hint">0 ~ 1（默认 1）</small>
                          </span>
                          <StudioNumber
                            type="number"
                            step={0.05}
                            min={0}
                            max={1}
                            class="text_pole"
                            value={cfg.naiPreciseRefFidelity ?? 1}
                            onInput={(e) =>
                              updateIllustConfig({
                                naiPreciseRefFidelity: Number((e.currentTarget as HTMLInputElement).value),
                              })
                            }
                          />
                        </label>
                      )}
                    </>
                  )}
                </div>
  );
  const activeOwnProfile = savedProfiles.find(
    prof => cfg.activeProfileId === prof.id && cfg.backend === prof.backend && cfg.activeStyleId === prof.activeStyleId,
  );
  const selectedProfile = cardOverride ? undefined : activeOwnProfile;
  const updateProfile = (prof: typeof savedProfiles[number]) => {
    saveCurrentAsIllustProfile(prof.name, prof.id);
    toast('success', `已更新方案「${prof.name}」`);
  };
  const deleteProfile = async (prof: typeof savedProfiles[number]) => {
    if (await confirmText(`删除方案「${prof.name}」`, '仅删除方案快捷记录，不影响已存画师串。', '删除')) {
      deleteIllustProfile(prof.id);
    }
  };
  const backendTabs = <TabStrip label="生图后端通道" value={cfg.backend}
    class={mobile ? 'sp-backends' : 'stm-backend-segbar'} activeClass={mobile ? undefined : 'active'}
    items={mobile ? BACKENDS.map(({ id, title, short }) => ({ id, title: short ?? title })) : BACKENDS}
    onSelect={backend => {
      setEditingStyleId(null);
      updateIllustConfig({ backend });
    }} />;
  const profiles = <>
            {(() => {
              const effectiveSummary = cardOverride
                ? `本卡锁定（${cardOverride.label}）`
                : activeOwnProfile
                  ? `${activeOwnProfile.name} 方案`
                  : `${cfg.backend === 'novelai' ? 'NAI' : cfg.backend === 'openai' ? 'GPT' : cfg.backend} · ${curStyle.name}`;
              return (
                <div class="stm-profile-bar">
                  <span class="stm-profile-lead">
                    <i class="fa-solid fa-layer-group" /> 当前组合：<b>{effectiveSummary}</b>
                  </span>
                  <div class="stm-size-pills">
                    {savedProfiles.map((prof) => {
                      const isAct = !cardOverride && activeOwnProfile?.id === prof.id;
                      return (
                        <span key={prof.id} class={`stm-profile-chip ${isAct ? 'active' : ''}`}>
                          <button
                            type="button"
                            class="stm-profile-pick"
                            onClick={() => applyIllustProfile(prof.id)}
                            title={`切换至方案「${prof.name}」（${prof.backend}）`}
                          >
                            {prof.name}
                          </button>
                          {isAct && (
                            <button data-stn-intent="save" data-stn-part="icon"
                              type="button"
                              class="stm-profile-mini-btn"
                              title="用当前页面改动覆盖更新此方案"
                              onClick={() => updateProfile(prof)}
                            >
                              <i class="fa-solid fa-arrows-rotate" />
                            </button>
                          )}
                          <button data-stn-intent="delete" data-stn-part="icon"
                            type="button"
                            class="stm-profile-mini-btn danger"
                            title={`删除方案「${prof.name}」`}
                            onClick={() => void deleteProfile(prof)}
                          >
                            <i class="fa-solid fa-xmark" />
                          </button>
                        </span>
                      );
                    })}
                    <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small" onClick={() => { void onSaveNewProfile(); }}>
                      <i class="fa-solid fa-plus" /> 存为快捷方案
                    </button>
                  </div>
                </div>
              );
            })()}
  </>;
  const triggerControls = <>
            <div class="stm-illust-pills">
              <button
                type="button"
                class={`stm-quick-pill ${cfg.autoGenerate ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ autoGenerate: !cfg.autoGenerate })}
                title="开启后，角色每次回复完会自动生成插图（主楼 429 或报错时自动跳过）"
              >
                <i class={`fa-solid ${cfg.autoGenerate ? 'fa-check' : 'fa-wand-magic-sparkles'}`} /> 自动配图
              </button>
              <button type="button" class={cfg.trackOutfits ? 'stm-quick-pill on' : 'stm-quick-pill'}
                aria-pressed={!!cfg.trackOutfits} onClick={()=>updateIllustConfig({trackOutfits:!cfg.trackOutfits})}>
                独立维护穿搭 · 每楼额外请求导演
              </button>
              {cfg.autoGenerate && (
                <button
                  type="button"
                  class={`stm-quick-pill ${cfg.autoGeneratePaused ? 'is-paused' : ''}`}
                  onClick={() => toggleAutoGeneratePaused({ stopRunning: true })}
                  title={cfg.autoGeneratePaused ? '点此恢复 AI 回复后自动配图' : '临时手动暂停自动配图（保持开关记忆，随时可一键恢复）'}
                >
                  <i class={`fa-solid ${cfg.autoGeneratePaused ? 'fa-play' : 'fa-pause'}`} />{' '}
                  {cfg.autoGeneratePaused ? '自动已暂停（点此恢复）' : '暂停自动'}
                </button>
              )}
              {(Object.keys(generatingFloors.value).length > 0 || Object.keys(generatingIllusts.value).length > 0) && (
                <button data-stn-intent="stop"
                  type="button"
                  class="stm-quick-pill is-stop"
                  onClick={() => cancelAllIllustGenerations()}
                  title="立即停止当前正在进行的全部拆词与生图请求"
                >
                  <i class="fa-solid fa-stop" /> 停止生图
                </button>
              )}
              {(() => {
                const bonusCfg = getBonusSettings();
                const bonusAutoOn = bonusCfg.triggerMode !== 'off';
                return (
                  <button
                    type="button"
                    class={`stm-quick-pill ${bonusAutoOn ? 'on' : ''}`}
                    onClick={() => {
                      if (bonusAutoOn) {
                        updateBonusSettings({
                          triggerMode: 'off',
                          lastActiveTriggerMode: bonusCfg.triggerMode === 'always' ? 'always' : 'random',
                        });
                        toast('info', '已关闭番外盲盒自动掉落（仍可点右侧「🎁 番外工坊」或楼层礼盒手动抽取）');
                      } else {
                        const nextMode = bonusCfg.lastActiveTriggerMode || 'random';
                        updateBonusSettings({ triggerMode: nextMode });
                        toast(
                          'success',
                          nextMode === 'always'
                            ? '已开启番外盲盒自动掉落（每层 AI 回复必掉）'
                            : `已开启番外盲盒自动掉落（每楼 ${bonusCfg.dropChance}% 概率惊喜掉落）`,
                        );
                      }
                    }}
                    title={
                      bonusAutoOn
                        ? '点一下立即关闭番外盲盒自动随楼掉落'
                        : '当前未开启番外自动掉落；点一下即可开启（具体概率与 32 套词库可点右侧「番外工坊」调整）'
                    }
                  >
                    <i class={`fa-solid ${bonusAutoOn ? 'fa-check' : 'fa-gift'}`} />{' '}
                    {bonusAutoOn
                      ? bonusCfg.triggerMode === 'always'
                        ? '番外自动：常驻'
                        : `番外自动：${bonusCfg.dropChance}%`
                      : '番外自动：关'}
                  </button>
                );
              })()}
              <button
                type="button"
                class={`stm-quick-pill ${cfg.autoLockCharacters !== false ? 'on' : ''}`}
                onClick={() => {
                  const next = cfg.autoLockCharacters === false;
                  updateIllustConfig({ autoLockCharacters: next });
                  toast(
                    'info',
                    next
                      ? '已开启正文新登场人物自动建档（番外盲盒永不自动生成人物）'
                      : '已关闭自动生成新人物：后续生图不再自动往角色库加人',
                  );
                }}
                title="控制正文生图遇到新具名角色时是否自动写入本卡角色库（番外盲盒永不自动生成人物；可在角色库内多选批量删除）"
              >
                <i class={`fa-solid ${cfg.autoLockCharacters !== false ? 'fa-check' : 'fa-user-slash'}`} />{' '}
                {cfg.autoLockCharacters !== false ? '自动建人物：开' : '自动建人物：关'}
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${cfg.selectionPillEnabled !== false ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ selectionPillEnabled: cfg.selectionPillEnabled === false })}
                title="控制框选聊天正文时，悬浮胶囊里是否显示「🎨 生图」快捷按钮（会自动避让柏宝绘/书摘等第三方划线按钮；若只用其他插件划线也可关掉）"
              >
                <i class={`fa-solid ${cfg.selectionPillEnabled !== false ? 'fa-highlighter' : 'fa-eye-slash'}`} /> 划词生图按钮
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${cfg.selectionPreviewMode !== false ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ selectionPreviewMode: cfg.selectionPreviewMode === false })}
                title="开启后，框选正文点「划线生图」会先由副 API 拆解生图词供预览微调（不耗生图点数）；关闭则一键直接出图"
              >
                <i class={`fa-solid ${cfg.selectionPreviewMode !== false ? 'fa-check' : 'fa-sliders'}`} /> 划线先预览生词
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${showHowTo ? 'on' : ''}`}
                onClick={() => setShowHowTo((v) => !v)}
                title="查看聊天里的三种生图方式"
              >
                <i class="fa-solid fa-circle-question" /> 使用说明
              </button>
            </div>
  </>;
  const modePicker = (
            <label data-stn-frame="none" class="stm-top-mode-pick" title={activeDirectorOpt?.hint || '切换导演分镜模式'}>
              <i class="fa-solid fa-clapperboard" aria-hidden="true" />
              <select data-stn-part="field"
                value={dp.activeModeId}
                onChange={(e) => setActiveDirectorMode((e.currentTarget as HTMLSelectElement).value, false)}
              >
                {directorModes.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>
  );
  const directorPresetFields = illustTab === 'director' && <>
    <div class="stm-illust-editor-grid">
      {!mobile && <label class="stn-field">导演模型来源
        <select class="text_pole stn-select" value={cfg.directorSource} onChange={e=>updateIllustConfig({directorSource:e.currentTarget.value as 'st' | 'custom'})}>
          <option value="custom">使用独立 API</option>
          <option value="st">复用主酒馆 API</option>
        </select>
      </label>}
      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">提示词与破限方式</span>
          <button data-stn-intent="refresh"
            type="button"
            class="stn-linkbtn"
            onClick={() => {
              const next = listStChatPresetNames();
              setStPresetNames(next);
              toast('info', next.length ? `已读取到 ${next.length} 套酒馆对话预设` : '暂未读取到酒馆对话预设列表');
            }}
          >
            刷新预设
          </button>
        </span>
        <select
          class="text_pole stn-select"
          value={cfg.directorPresetMode || 'independent'}
          onChange={(e) => {
            const nextMode = (e.currentTarget as HTMLSelectElement).value as DirectorPresetMode;
            if (nextMode === 'named-preset') setStPresetNames(listStChatPresetNames());
            updateIllustConfig({
              directorPresetMode: nextMode,
              ...(nextMode !== 'named-preset' ? { directorPresetName: '' } : {}),
            });
          }}
        >
          <option value="independent">独立组装（推荐，更省 Token）</option>
          <option value="current-preset">使用酒馆当前预设</option>
          <option value="named-preset">使用指定酒馆预设</option>
        </select>
      </label>
    </div>

    {cfg.directorPresetMode === 'named-preset' && (
      <label class="stn-field">
        <span class="stn-field-head">
          <span class="stn-field-label">选择酒馆对话预设</span>
          <small class="stn-field-hint">只用于生图请求，不影响平时聊天</small>
        </span>
        <select
          class="text_pole stn-select"
          value={cfg.directorPresetName || ''}
          onChange={(e) => updateIllustConfig({ directorPresetName: (e.currentTarget as HTMLSelectElement).value })}
        >
          <option value="">{stPresetNames.length ? '— 请选择一套预设 —' : '— 未读到预设列表（需开启酒馆助手） —'}</option>
          {stPresetNames.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
          {cfg.directorPresetName && !stPresetNames.includes(cfg.directorPresetName) && (
            <option value={cfg.directorPresetName}>{cfg.directorPresetName}</option>
          )}
        </select>
      </label>
    )}

    <small class="stn-muted" style={{ display: 'block', marginTop: '-2px' }}>
      {cfg.directorPresetMode === 'current-preset' || cfg.directorPresetMode === 'named-preset'
        ? `当前使用酒馆预设${cfg.directorPresetMode === 'named-preset' ? (cfg.directorPresetName ? `「${cfg.directorPresetName}」` : '（还没选预设）') : (loadedStPreset ? `「${loadedStPreset}」` : '')}：直接套用预设里的破限和提示词结构，适合较严的接口，单次会多消耗预设本身的字数。`
        : '当前为独立组装：只发送精简的生图规则和本楼正文，支持命中前缀缓存，Token 消耗更低。'}
    </small>
  </>;
  const modeActions = illustTab === 'director' && (
    <div class="stm-sec-act-group">
      <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={()=>void onCreateCustomDirectorMode()}>+ 新建</button>
      <MoreMenu title="分镜模式选项" items={[
        {icon:'fa-file-export',intent:'export' as const,text:'勾选导出',onClick:()=>setLibBackupReq({kind:'director',action:'export'})},
        {icon:'fa-file-import',intent:'import' as const,text:'勾选导入',onClick:()=>setLibBackupReq({kind:'director',action:'import'})},
        ...(bbi.found?[{icon:'fa-rotate',intent:'refresh' as const,text:'同步柏宝绘',onClick:()=>{syncPromptsFromBaiBaiImage();}}]:[]),
        {icon:'fa-upload',intent:'import' as const,text:'导入词条',onClick:()=>directorJsonInputRef.current?.click()},
      ]} />
      <input ref={directorJsonInputRef} type="file" accept=".json,application/json" hidden onChange={e=>void handleDirectorJsonPicked(e)} />
    </div>
  );
  return (
    <div ref={studio} class="stn-page stm-illust-studio">
      {mobile ? <>
        <SheetDock class="stm-studio-dock" role="tablist" aria-label="星绘">
          {([['styles','画风与日常'],['conn','接口与出图'],['director','导演模型'],['roster','角色与画廊']] as const).map(([id,label]) =>
            <button type="button" key={id} role="tab" aria-selected={illustTab === id || (id === 'roster' && illustTab === 'gallery')}
              onClick={() => setIllustTab(id)}>{label}</button>)}
        </SheetDock>
      </> : (
      <SheetDock class="stm-studio-segbar" role="tablist" aria-label="星绘配置步骤">
        <button type="button" role="tab" aria-selected={illustTab === 'conn'} class={illustTab === 'conn' ? 'active' : ''} onClick={() => setIllustTab('conn')}>
          <i class="fa-solid fa-plug" aria-hidden="true" /> ① 生图接口
        </button>
        <button type="button" role="tab" aria-selected={illustTab === 'director'} class={illustTab === 'director' ? 'active' : ''} onClick={() => setIllustTab('director')}>
          <i class="fa-solid fa-clapperboard" aria-hidden="true" /> ② 导演模型
        </button>
        <button type="button" role="tab" aria-selected={illustTab === 'styles'} class={illustTab === 'styles' ? 'active' : ''} onClick={() => setIllustTab('styles')}>
          <i class="fa-solid fa-palette" aria-hidden="true" /> ③ 画风预设 ({presets.length})
        </button>
        <button type="button" role="tab" aria-selected={illustTab === 'roster'} class={illustTab === 'roster' ? 'active' : ''} onClick={() => setIllustTab('roster')}>
          <i class="fa-solid fa-address-card" aria-hidden="true" /> ④ 角色库
        </button>
        <button type="button" role="tab" aria-selected={illustTab === 'gallery'} class={illustTab === 'gallery' ? 'active' : ''} onClick={() => setIllustTab('gallery')}>
          <i class="fa-solid fa-images" aria-hidden="true" /> ⑤ 插图画廊
        </button>
        {privAddon?.Component && (
          <button type="button" role="tab" aria-selected={illustTab === 'delivery'} class={illustTab === 'delivery' ? 'active' : ''} onClick={() => setIllustTab('delivery')}>
            <i class={`fa-solid ${privAddon.icon || 'fa-paper-plane'}`} aria-hidden="true" /> {privAddon.label}
          </button>
        )}
      </SheetDock>

      )}
      {/* 顶部状态总览与步骤指示栏 */}
      {illustTab !== 'delivery' && (mobile || illustTab !== 'gallery') && (
      <div class="stm-illust-top-bar" data-stn-frame={mobile ? 'none' : 'card'}>
        {mobile ? <>
          <div data-stn-frame="card" class="stm-studio-card">
            <div class="stm-studio-line">
              <Toggle checked={cfg.enabled} onChange={enabled => updateIllustConfig({enabled})} />
              <b>剧情文生图</b>
              <button type="button" disabled={testingSample} onClick={onRunSampleTest}>{testingSample ? '试画中' : '试画样图'}</button>
              <button data-stn-intent="save" type="button" class={dirty ? 'filled' : 'stm-save-quiet'} disabled={savingNow} title={dirty ? '有未保存的修改' : undefined} onClick={onSaveDefaultNow}>{savingNow ? '保存中' : '保存'}</button>
              <div class="sp-more" ref={menuRef}>
                <button data-stn-part="icon" data-stn-action="tool" type="button" aria-label="更多操作" aria-expanded={more} onClick={() => setMore(!more)}>···</button>
                {more && <div data-stn-part="menu" onClick={()=>setMore(false)}>
                  {illustTab !== 'styles' && (
                    <button type="button" onClick={()=>openBonusBoxDialog(undefined,'draw')}>🎁 番外工坊</button>
                  )}
                  <button type="button" onClick={()=>void openNaiInspector({preferredTab:'params'})}>🔍 NAI 原图解析台</button>
                  <button type="button" onClick={()=>setShowHowTo(!showHowTo)}>📖 聊天里三种生图方式</button>
                  <button type="button" onClick={openExternalPlugins}>🔌 外部插件同步</button>
                  {cfg.autoGenerate && <button type="button" onClick={()=>toggleAutoGeneratePaused({stopRunning:true})}>{cfg.autoGeneratePaused?'恢复自动配图':'暂停自动配图'}</button>}
                  {privAddon && <button type="button" onClick={() => privAddon.Component ? setIllustTab('delivery') : privAddon.open()}>{privAddon.label}</button>}
                </div>}
              </div>
            </div>
            {(Object.keys(generatingFloors.value).length>0 || Object.keys(generatingIllusts.value).length>0) &&
              <button data-stn-intent="stop" type="button" class="stm-quick-pill is-stop" onClick={()=>cancelAllIllustGenerations()}>停止生图</button>}
            <div class="sp-status-pills">
              <StatusShortcut label="导演" ready={directorReady} onClick={()=>setIllustTab('director')} />
              <StatusShortcut label="接口" ready={connReady} onClick={()=>setIllustTab('conn')} />
              <StatusShortcut label="画风" ready onClick={()=>setIllustTab('styles')} />
            </div>
            <StudioFold mobile embedded title="触发与分镜" meta={triggers
              ? (triggers === 6 ? '全开' : '已开') + ' ' + triggers + '/6 · ' + (activeDirectorOpt?.label || '默认')
              : '仅手动'}>
              <div class="sp-triggers">
                {([
                  ['角色回复后自动生成插图',cfg.autoGenerate,()=>updateIllustConfig({autoGenerate:!cfg.autoGenerate})],
                  ['独立维护穿搭 · 每楼额外请求导演',!!cfg.trackOutfits,()=>updateIllustConfig({trackOutfits:!cfg.trackOutfits})],
                  ['正文遇新角色自动写入角色库',cfg.autoLockCharacters!==false,()=>updateIllustConfig({autoLockCharacters:cfg.autoLockCharacters===false})],
                  ['划线悬浮胶囊显示「生图」按钮',cfg.selectionPillEnabled!==false,()=>updateIllustConfig({selectionPillEnabled:cfg.selectionPillEnabled===false})],
                  ['划线生图先拆词预览微调',cfg.selectionPreviewMode!==false,()=>updateIllustConfig({selectionPreviewMode:cfg.selectionPreviewMode===false})],
                  ['开启番外盲盒自动随楼掉落',bonus.triggerMode!=='off',()=>updateBonusSettings(bonus.triggerMode==='off'
                    ? {triggerMode:bonus.lastActiveTriggerMode || 'random'}
                    : {triggerMode:'off',lastActiveTriggerMode:bonus.triggerMode==='always'?'always':'random'})],
                ] as const).map(([label,on,change])=><SwitchRow key={label} checked={on} onToggle={change}>{label}</SwitchRow>)}
                <div>快捷切换分镜模式<button type="button" onClick={()=>setIllustTab('director')}>去导演页 ›</button></div>
                <nav data-stn-part="segments" aria-label="快捷切换分镜模式">
                  {directorModes.map(m=><button key={m.id} type="button" aria-pressed={dp.activeModeId===m.id} title={m.hint}
                    onClick={()=>setActiveDirectorMode(m.id,false)}>{m.label}</button>)}
                </nav>
              </div>
            </StudioFold>
          </div>
          {(!directorReady || !connReady) && <div class="stm-start-guide">
            <header><b>✦ 新手 2 步开启星绘</b><small>配好后自动收起</small></header>
            {([['director','配置导演模型','读剧情并整理生图提示词',directorReady],['conn','连接生图接口','支持 NAI / GPT / SD / ComfyUI',connReady]] as const).map(([id,title,hint,ok],index) =>
              <button key={id} type="button" class={ok ? 'ok' : index === 0 || directorReady ? 'next' : ''} onClick={() => setIllustTab(id)}>
                <i>{ok ? '✓' : index+1}</i><b>{title}<small>{hint}</small></b><span>{ok ? '已就绪' : '去设置 ›'}</span>
              </button>)}
            <button type="button" onClick={openExternalPlugins}>已有柏宝绘 / 智绘姬配置？一键无损迁移 ›</button>
          </div>}
        </> : <>
        <div class="stm-illust-top-row">
          <div class="stm-illust-master">
            <Toggle checked={cfg.enabled} onChange={(v) => updateIllustConfig({ enabled: v })} />
            <b>剧情文生图</b>
            {triggerControls}
          </div>

          <div class="stm-illust-top-picks">
            <button
              type="button"
              class="stn-btn stn-btn-small"
              title="打开番外特典盲盒工坊：手动抽取番外小卡、管理 32 套冬雪版精雕词库或调整掉落概率与 3D 皮肤"
              onClick={() => openBonusBoxDialog(undefined, 'draw')}
            >
              <i class="fa-solid fa-gift" /> 番外工坊
            </button>


            {modePicker}
            {privAddon && !privAddon.Component && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                title={privAddon.title || privAddon.label}
                onClick={() => privAddon.open()}
              >
                <i class={`fa-solid ${privAddon.icon || 'fa-images'}`} />
                {privAddon.label}
              </button>
            )}

            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={testingSample}
              title="用当前接口和画风试画一张样图，确认连接是否正常"
              onClick={() => { void onRunSampleTest(); }}
            >
              <i class={`fa-solid ${testingSample ? 'fa-spinner fa-spin' : 'fa-flask'}`} />
              {testingSample ? '试画中…' : '试画样图'}
            </button>

            <button data-stn-intent="save"
              type="button"
              class="stn-btn stn-btn-small stn-btn-primary"
              disabled={savingNow}
              title="立即把当前设置保存到服务器"
              onClick={() => { void onSaveDefaultNow(); }}
            >
              <i class={`fa-solid ${savingNow ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`} />
              {savingNow ? '保存中…' : '保存'}
            </button>
          </div>
        </div>

        <div data-stn-frame="none" class="stm-guide-stepper" role="navigation" aria-label="配置状态概览">
          <button
            type="button"
            data-stn-frame="card" class={`stm-guide-step ${illustTab === 'conn' ? 'is-current' : ''} ${connReady ? 'is-ok' : 'is-warn'}`}
            onClick={() => setIllustTab('conn')}
          >
            <span class="stm-guide-step-badge">{connReady ? '✓' : '1'}</span>
            <span class="stm-guide-step-text">
              <b>生图接口</b>
              <small>{connSummary}</small>
            </span>
          </button>

          <button
            type="button"
            data-stn-frame="card" class={`stm-guide-step ${illustTab === 'director' ? 'is-current' : ''} ${directorReady ? 'is-ok' : 'is-warn'}`}
            onClick={() => setIllustTab('director')}
          >
            <span class="stm-guide-step-badge">{directorReady ? '✓' : '2'}</span>
            <span class="stm-guide-step-text">
              <b>导演模型</b>
              <small>{directorSummary}</small>
            </span>
          </button>

          <button
            type="button"
            data-stn-frame="card" class={`stm-guide-step ${illustTab === 'styles' ? 'is-current' : ''} is-ok`}
            onClick={() => setIllustTab('styles')}
          >
            <span class="stm-guide-step-badge">✓</span>
            <span class="stm-guide-step-text">
              <b>画风预设</b>
              <small>{curStyle.name}</small>
            </span>
          </button>
        </div>

        {hasUnimportedExt && (
          <div class="stm-onboard-banner">
            <div class="stm-onboard-banner-text">
              <b><i class="fa-solid fa-wand-magic-sparkles" /> 检测到已安装{bbi.found && c8.found ? '柏宝绘与智绘姬' : bbi.found ? '柏宝绘' : '智绘姬'}</b>
              <small>可以直接导入现有的生图接口、画师串、Vibe 和角色档案，不用重新填写</small>
            </div>
            <button data-stn-intent="import" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={openExternalPlugins}>
              导入现有配置 ›
            </button>
          </div>
        )}

        </>}

        {mobile && newMode && (
          <IllustMobileSheet title="新建导演分镜模式" onClose={()=>setNewMode(undefined)}
            footer={<>
              <button type="button" class="sp-im-btn" onClick={()=>setNewMode(undefined)}>取消</button>
              <button data-stn-intent="save" type="button" class="sp-im-btn primary" disabled={!newMode.name.trim()}
                onClick={()=>{addDirectorMode(newMode.name.trim(),newMode.spec.trim());setNewMode(undefined);}}>保存并启用</button>
            </>}>
            <div data-stn-part="card" class="sp-im-card">
              <label class="sp-im-field">模式名称
                <input class="sp-im-input" placeholder="例如：电影宽银幕·特写" value={newMode.name}
                  onInput={e=>setNewMode({...newMode,name:e.currentTarget.value})}/>
              </label>
              <label class="sp-im-field">构图与分镜说明
                <textarea class="sp-im-input" placeholder="描述视角、景别与色彩倾向…" value={newMode.spec}
                  onInput={e=>setNewMode({...newMode,spec:e.currentTarget.value})}/>
              </label>
            </div>
          </IllustMobileSheet>
        )}
        {mobile && showHowTo && (
          <IllustMobileSheet title="聊天里三种生图方式" onClose={()=>setShowHowTo(false)}
            footer={<div class="sp-im-row" style={{justifyContent:'flex-end'}}><button type="button" class="sp-im-btn primary" onClick={()=>setShowHowTo(false)}>知道了</button></div>}>
            <div data-stn-part="card" class="sp-im-card">
              {[
                ['1. 自动随楼出图','开启「剧情文生图」和自动配图后，每次角色回复自动分析剧情并配图。'],
                ['2. 划线精准生图','在聊天消息里框选任意一段描写，点悬浮「生图」即可自动拆词并在微调弹窗里确认出图。'],
                ['3. 番外特典盲盒','脱离主线低气压，随时手动抽取或随楼掉落平行世界番外小卡。'],
              ].map(([title, details])=><div class="sp-im-item" key={title}>
                <div class="sp-im-item-text"><b>{title}</b><small>{details}</small></div>
              </div>)}
            </div>
          </IllustMobileSheet>
        )}
        {!mobile && showHowTo && (
          <div data-stn-part="card" class="stm-howto-card">
            <div class="stm-howto-head">
              <b><i class="fa-solid fa-compass" /> 聊天里的三种生图方式</b>
              <button type="button" class="stn-linkbtn" onClick={() => setShowHowTo(false)}>收起</button>
            </div>
            <div class="stm-howto-grid">
              <div class="stm-howto-item">
                <span class="stm-howto-ico"><i class="fa-solid fa-wand-magic-sparkles" /></span>
                <div>
                  <b>自动配图</b>
                  <small>开启顶栏「自动配图」后，角色每次回复完会自动挑选画面插进正文。</small>
                </div>
              </div>
              <div class="stm-howto-item">
                <span class="stm-howto-ico"><i class="fa-solid fa-palette" /></span>
                <div>
                  <b>按楼层生图</b>
                  <small>点消息右上角的「🎨」，或在聊天侧栏里选择历史楼层单独生图。</small>
                </div>
              </div>
              <div class="stm-howto-item">
                <span class="stm-howto-ico"><i class="fa-solid fa-pen-nib" /></span>
                <div>
                  <b>按段落生图</b>
                  <small>选中或双击正文某一段，在精修栏点「为此段生图」，只画那一段。</small>
                </div>
              </div>
            </div>
          </div>
        )}

        {sampleResult && (
          <div class="stm-sample-preview-bar">
            <img
              src={sampleResult.imageUrl}
              alt="样图预览"
              class="stm-sample-thumb"
              onClick={() => openIllustrationLightbox(sampleResult)}
              title="点击全屏放大查看样图"
            />
            <div class="stm-sample-info">
              <b>试画样图 · {curStyle.name}</b>
              <small>{sampleResult.backend} · {sampleResult.model} · {sampleResult.width}×{sampleResult.height} · Seed {sampleResult.seed}</small>
              <div class="stm-size-pills">
                <button type="button" class="stn-btn stn-btn-small" onClick={() => openIllustrationLightbox(sampleResult)}>
                  <i class="fa-solid fa-expand" /> 放大查看
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-primary"
                  onClick={async () => {
                    try {
                      const r = await fetch(sampleResult.imageUrl);
                      const thumb = await createStyleThumbnail(await r.blob());
                      if (thumb) {
                        saveStylePreset({ ...curStyle, previewPath: thumb });
                        toast('success', `已将试画样图设为「${curStyle.name}」的封面！`);
                      }
                    } catch (e) {
                      toast('error', `设置封面失败：${(e as Error).message}`);
                    }
                  }}
                >
                  <i class="fa-solid fa-image" /> 设为当前画风封面
                </button>
                <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={() => setSampleResult(null)}>
                  收起样图
                </button>
              </div>
            </div>
          </div>
        )}

        {cardOverride && cardOverride.conflictsWithCurrent && (
          <div class="stm-illust-conflict-strip">
            <span>
              <i class="fa-solid fa-circle-exclamation" /> 当前打开的角色卡「{cardOverride.cardName}」曾单独锁定了专属生图方案「{cardOverride.label}」，重启或重进该卡会自动切回旧方案
            </span>
            <div class="stm-illust-conflict-acts">
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                onClick={() => {
                  clearCurrentCardIllustOverride();
                  toast('success', `已解除「${cardOverride.cardName}」的专属生图锁定，重启进卡将始终跟随当前全局默认设置`);
                }}
              >
                解除本卡锁定（跟随全局）
              </button>
              <button
                type="button"
                class="stn-btn stn-btn-small"
                onClick={() => {
                  syncCurrentCardIllustOverride();
                  toast('success', `已将「${cardOverride.cardName}」的专属生图更新为当前通道与画风`);
                }}
              >
                同步到本卡
              </button>
            </div>
          </div>
        )}

        {(bbiRunning || c8Running) && (
          <div class="stm-illust-conflict-strip">
            <span><i class="fa-solid fa-circle-info" /> 检测到外部生图插件仍在运行，可能出现两套生图按钮</span>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={openExternalPlugins}>去处理</button>
          </div>
        )}
      </div>
      )}

      <div class="stn-page-group">
        {illustTab === 'gallery' && <IllustGalleryPanel mode="global" onStudioTab={mobile ? setIllustTab : undefined} />}
        {illustTab === 'delivery' && privAddon?.Component && <privAddon.Component />}
        {illustTab === 'conn' && (
          <>
          <StudioActionFold mobile={mobile} title="生图通道与快捷方案" meta={selectedProfile?.name || connSummary}
            actions={<button data-stn-intent="save" type="button" class="sp-save-profile" onClick={onSaveNewProfile}>+ 存为方案</button>}>
          {mobile ? <div data-stn-part="subsection" class="sp-connect">
            <div class="sp-profiles">
              <select data-stn-part="field" aria-label="已存方案" value={selectedProfile?.id || ''} disabled={!savedProfiles.length}
                onChange={e=>{ if (e.currentTarget.value) applyIllustProfile(e.currentTarget.value); }}>
                <option value="" disabled={!!selectedProfile}>{cardOverride ? '本卡锁定 · '+cardOverride.label : savedProfiles.length ? '选择已存方案' : '暂无已存方案'}</option>
                {savedProfiles.map(prof=><option key={prof.id} value={prof.id}>{prof.name}</option>)}
              </select>
              <button data-stn-action="tool" type="button" disabled={!selectedProfile} onClick={()=>selectedProfile && updateProfile(selectedProfile)}>覆盖</button>
              <button data-stn-intent="delete" type="button" disabled={!savedProfiles.length} aria-label="删除方案"
                onClick={()=>savedProfiles.length === 1 ? void deleteProfile(savedProfiles[0]) : setPickingRemoval(true)}>删</button>
            </div>
            {pickingRemoval && <ApiDialog studioSheet title="选择要删除的方案" onClose={()=>setPickingRemoval(false)}>
              {savedProfiles.map(prof=><button type="button" key={prof.id} data-stn-part="option" class="sp-profile-removal"
                onClick={()=>{
                  setPickingRemoval(false);
                  void deleteProfile(prof);
                }}>
                {prof.name}{activeOwnProfile?.id === prof.id ? ' · 当前' : ''}
              </button>)}
            </ApiDialog>}
            {backendTabs}
            {isNaiMode && <NaiFields endpoints={bbi.naiEndpoints} />}
            {isNaiMode && <StudioFold mobile embedded title="精准参考垫图锁脸" meta={cfg.naiPreciseRefEnabled ? '已开启' : '未开启'}>
              {naiPreciseRefFields}
            </StudioFold>}
            {isNaiMode && <StudioFold mobile embedded title="进阶参数与防串色" meta={(medium?14:cfg.steps)+'步 · CFG '+cfg.cfgScale+' · '+(cfg.naiUseCharPrompts?'防串色开':'防串色关')}>
              {samplingFields}{qualityFields}
            </StudioFold>}
          </div> : (
          <Section
            title="生图通道与快捷方案"
            hint="选择生图服务，也可以把当前参数和画风存成方案方便一键切换"
          >
            {backendTabs}

            {profiles}
          </Section>

          )}
          {/* 1. NovelAI 通道配置（核心凭证与模型直接摊开，不再把填 Token 的框藏进折叠抽屉） */}
          {!mobile && cfg.backend === 'novelai' && (
            <Section
              title="NovelAI 连接与模型"
              hint="填好密钥后，可以点右上角「试画样图」看看连接是否正常"
            >
              <NaiServiceBinding cfg={cfg} endpoints={bbi.naiEndpoints} />

              <div class="stm-illust-editor-grid">
                <label class="stn-field">
                  <span class="stn-field-head"><span class="stn-field-label">模型版本</span></span>
                  <select class="text_pole stn-select" value={cfg.naiModel} onChange={(e) => updateIllustConfig({ naiModel: (e.currentTarget as HTMLSelectElement).value })}>
                    {NAI_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </label>

                <NaiTransportSelect value={cfg.naiTransport} />
              </div>

              {!cfg.naiApiRef && <div class="stm-illust-editor-grid">
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">NovelAI 密钥</span>
                    <button type="button" class="stn-linkbtn" onClick={() => setShowKey(!showKey)}>{showKey ? '隐藏' : '显示'}</button>
                  </span>
                  <input
                    type={showKey ? 'text' : 'password'}
                    class="text_pole"
                    value={cfg.naiApiKey}
                    placeholder={usesAstraNai(cfg) && naiOfficial(cfg) ? '可使用 Astra 已存密钥' : naiOfficial(cfg) && cfg.naiTransport !== 'direct' ? '普通生图可用酒馆已存密钥' : '填入 pst-... 或反代密钥'}
                    onInput={(e) => updateIllustConfig({ naiApiKey: (e.currentTarget as HTMLInputElement).value })}
                  />
                </label>

                <label class="stn-field">
                  <span class="stn-field-head"><span class="stn-field-label">接口地址</span><small class="stn-field-hint">用反代时可替换</small></span>
                  <input class="text_pole" value={cfg.naiApiUrl} placeholder="https://image.novelai.net" onChange={(e) => updateIllustConfig({ naiApiUrl: e.currentTarget.value.trim() })} />
                </label>
              </div>}

              <NaiQuotaBar />

              {naiPreciseRefFields}

              <details class="stm-fold">
                <summary>
                  <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 双人防串色、质量词与进阶参数</span>
                  <span class="stm-fold-meta">默认已调优 · {naiConnMeta}</span>
                </summary>
                {qualityFields}
              </details>
            </Section>
          )}

          {/* 2. GPT / Image-2 通道配置 */}
          {cfg.backend === 'openai' && (() => {
            const resolvedProto = resolveOpenAiProtocol(cfg.oaiApiUrl, cfg.oaiModel, cfg.oaiProtocol);
            const resolvedUrl = buildOpenAiImageEndpointUrl(cfg.oaiApiUrl, resolvedProto);
            const customBbiImgEps = bbi.naiEndpoints.filter((ep) => ep.url && !ep.url.includes('novelai.net'));
            const pullOaiModels = async () => {
              setFetchingOaiModels(true);
              try {
                const canUseServerSecret = typeof ctx()?.getRequestHeaders === 'function';
                const conn = cfg.oaiApiRef ? await resolveSharedApi(cfg.oaiApiRef, 'image', canUseServerSecret) : null;
                const connSecretId = conn && !conn.apiKey && (conn.entry.source === 'custom' || hasAstraRelay('models', conn.entry.source)) ? conn.entry.secretId : undefined;
                const list = await fetchOpenAiImageModels(conn?.url ?? cfg.oaiApiUrl, conn?.apiKey ?? cfg.oaiApiKey, connSecretId, conn?.entry.source);
                if (!list.length) {
                  toast('warning', '该接口未返回模型列表，可直接手动输入模型名（如 image-2）');
                } else {
                  setOaiRemoteModels(list);
                  toast('success', `已拉取 ${list.length} 个模型`);
                }
              } catch (err) {
                toast('error', (err as Error).message);
              } finally {
                setFetchingOaiModels(false);
              }
            };
            return (
              <Section
                title="GPT / Image-2 生图接口"
                hint="直接对接 image-2 / gpt-image-1 或中转对话生图，自动输出自然语言插画指令"
              >
                <button type="button" class="stn-btn studio-pick" onClick={()=>setPicker('image')}>选择副 API ›</button>
                <StudioServiceBinding kind="image" apiRef={cfg.oaiApiRef} url={cfg.oaiApiUrl} apiKey={cfg.oaiApiKey}
                  onPick={entry=>updateIllustConfig({oaiApiRef:vaultRef(entry),oaiApiUrl:entry.url,oaiApiKey:''})}
                  onSeparate={()=>updateIllustConfig({oaiApiRef:'',oaiApiUrl:'',oaiApiKey:''})} />
                {picker==='image' && <StudioPicker kind="image" onClose={()=>setPicker(null)}
                  onPick={entry=>{updateIllustConfig({oaiApiRef:entry.nativeProfileId ? vaultRef(entry) : '',oaiApiUrl:entry.url,oaiApiKey:entry.apiKey});}}
                  special={[
                    ...[...customBbiImgEps,...bbi.apiChannels].map(ep=>({name:ep.name,detail:'柏宝绘 · '+ep.url,select:()=>{updateIllustConfig({oaiApiUrl:ep.url,oaiApiKey:ep.key});}})),
                    ...(c8.bananaConfig?[{name:'智绘姬 · Banana',detail:c8.bananaConfig.model||'生图',select:()=>{applyChatu8BananaConfig();}}]:[])
                  ]} />}
                <label class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">接口地址</span>
                    <small class="stn-field-hint">完整地址或 /v1 均可</small>
                  </span>
                  <input
                    class="text_pole"
                    value={cfg.oaiApiUrl} readOnly={Boolean(cfg.oaiApiRef)}
                    placeholder="https://img.pipiwangcom.com/api/v1/images/generations"
                    onInput={(e) => updateIllustConfig({ oaiApiUrl: (e.currentTarget as HTMLInputElement).value })}
                  />
                  <span class="stm-endpoint-preview">POST {resolvedUrl}</span>
                </label>

                <div class="stm-illust-editor-grid">
                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">API Key</span>
                      <button type="button" class="stn-linkbtn" onClick={() => setShowKey(!showKey)}>{showKey ? '隐藏' : '显示'}</button>
                    </span>
                    <input
                      type={showKey ? 'text' : 'password'}
                      class="text_pole"
                      value={cfg.oaiApiKey} readOnly={Boolean(cfg.oaiApiRef)}
                      placeholder={cfg.oaiApiRef ? '跟随副 API，不复制密钥' : 'Bearer API Key'}
                      onInput={(e) => updateIllustConfig({ oaiApiKey: (e.currentTarget as HTMLInputElement).value })}
                    />
                  </label>

                  <div class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">生图模型名</span>
                      <button
                        type="button"
                        class="stn-linkbtn"
                        disabled={fetchingOaiModels}
                        onClick={() => { void pullOaiModels(); }}
                      >
                        {fetchingOaiModels ? '拉取中…' : '拉取模型'}
                      </button>
                    </span>
                    <input
                      class="text_pole"
                      value={cfg.oaiModel}
                      placeholder="image-2 / gpt-image-1"
                      onInput={(e) => updateIllustConfig({ oaiModel: (e.currentTarget as HTMLInputElement).value })}
                    />
                  </div>
                </div>

                <div class="stm-model-chip-row">
                  {OAI_IMAGE_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      data-stn-action="choice" aria-pressed={cfg.oaiModel === m.id} class={`stm-model-chip ${cfg.oaiModel === m.id ? 'active' : ''}`}
                      onClick={() => updateIllustConfig({ oaiModel: m.id })}
                    >
                      {m.id}
                    </button>
                  ))}
                </div>

                {oaiRemoteModels.length > 0 && (
                  <select
                    class="text_pole stn-select"
                    value={oaiRemoteModels.includes(cfg.oaiModel) ? cfg.oaiModel : ''}
                    onChange={(e) => {
                      const v = (e.currentTarget as HTMLSelectElement).value;
                      if (v) updateIllustConfig({ oaiModel: v });
                    }}
                  >
                    <option value="">从刚拉取的 {oaiRemoteModels.length} 个站点模型里选择…</option>
                    {oaiRemoteModels.map((id) => <option key={id} value={id}>{id}</option>)}
                  </select>
                )}

                <div class="stm-illust-editor-grid">
                  <label class="stn-field">
                    <span class="stn-field-head"><span class="stn-field-label">画幅尺寸</span></span>
                    <select
                      class="text_pole stn-select"
                      value={cfg.oaiSizeMode || 'square'}
                      onChange={(e) => updateIllustConfig({ oaiSizeMode: (e.currentTarget as HTMLSelectElement).value as 'square' | 'auto-gpt' | 'auto-dalle' | 'custom' })}
                    >
                      <option value="square">固定 1024×1024（最稳兼容 image-2）</option>
                      <option value="auto-gpt">自动横竖（1024×1536 / 1536×1024）</option>
                      <option value="auto-dalle">自动横竖（1024×1792 / 1792×1024）</option>
                      <option value="custom">自定义像素宽高</option>
                    </select>
                  </label>

                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">画质档位（选填）</span>
                      <small class="stn-field-hint">默认不传最稳</small>
                    </span>
                    <select
                      class="text_pole stn-select"
                      value={cfg.oaiQuality || 'none'}
                      onChange={(e) => {
                        const q = (e.currentTarget as HTMLSelectElement).value;
                        const isGrok = /grok|aurora/i.test(cfg.oaiModel || '');
                        updateIllustConfig({
                          oaiQuality: q,
                          oaiResolution: isGrok && /^\d+k$/i.test(q) ? q : '',
                        });
                      }}
                    >
                      <option value="none">默认（不传画质字段 · 兼容全部接口）</option>
                      <option value="1k">1k（image-2 标清 / Grok 1k）</option>
                      <option value="2k">2k（高清 / Grok 2k）</option>
                      <option value="4k">4k（超清）</option>
                      <option value="high">high（OpenAI gpt-image 高清）</option>
                      <option value="medium">medium（OpenAI gpt-image 标准）</option>
                      <option value="low">low（OpenAI gpt-image 极速）</option>
                      <option value="hd">hd（DALL·E 3 高清）</option>
                    </select>
                  </label>
                </div>

                {cfg.oaiSizeMode === 'custom' && (
                  <div class="stm-illust-editor-grid">
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">自定义竖图宽高</span></span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.portraitWidth || 1024} onInput={(e) => { const w = Number((e.currentTarget as HTMLInputElement).value) || 1024; updateIllustConfig({ portraitWidth: w, width: w }); }} />
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.portraitHeight || 1536} onInput={(e) => { const h = Number((e.currentTarget as HTMLInputElement).value) || 1536; updateIllustConfig({ portraitHeight: h, height: h }); }} />
                      </div>
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">自定义横图宽高</span></span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.landscapeWidth || 1536} onInput={(e) => updateIllustConfig({ landscapeWidth: Number((e.currentTarget as HTMLInputElement).value) || 1536 })} />
                        <StudioNumber type="number" step={64} min={256} max={2048} class="text_pole" value={cfg.landscapeHeight || 1024} onInput={(e) => updateIllustConfig({ landscapeHeight: Number((e.currentTarget as HTMLInputElement).value) || 1024 })} />
                      </div>
                    </label>
                  </div>
                )}

                <div class="stm-compact-switches">
                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>新登场角色自动建档</span>
                      <small>首次画到新具名角色时自动提取发色、瞳色、标志物等存入本卡角色库，后续楼层保持外貌一致</small>
                    </div>
                    <Toggle
                      checked={cfg.autoLockCharacters !== false}
                      onChange={(v) => updateIllustConfig({ autoLockCharacters: v })}
                    />
                  </div>
                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>附带角色库参考图真垫图锁脸</span>
                      <small>标准图像接口自动走 `/images/edits` 垫图、对话接口走多模态参考图（竖立绘自动放大五官特写），中转不支持时无感回退文字锁脸</small>
                    </div>
                    <Toggle
                      checked={cfg.oaiSendRefImages !== false}
                      onChange={(v) => updateIllustConfig({ oaiSendRefImages: v })}
                    />
                  </div>
                </div>

                <details class="stm-fold">
                  <summary>
                    <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 协议、返回格式与提示词微调</span>
                    <span class="stm-fold-meta">{resolvedProto === 'chat' ? '对话生图' : '标准生图'} · {isGptNatural ? '自然语言' : 'Tag 词串'}</span>
                  </summary>
                  <div class="stm-fold-body">
                    <div class="stm-illust-editor-grid">
                      <label class="stn-field">
                        <span class="stn-field-head"><span class="stn-field-label">接口协议</span></span>
                        <select
                          class="text_pole stn-select"
                          value={cfg.oaiProtocol || 'auto'}
                          onChange={(e) => updateIllustConfig({ oaiProtocol: (e.currentTarget as HTMLSelectElement).value as 'auto' | 'images' | 'chat' })}
                        >
                          <option value="auto">自动识别</option>
                          <option value="images">标准 /images/generations</option>
                          <option value="chat">对话 /chat/completions</option>
                        </select>
                      </label>
                      <label class="stn-field">
                        <span class="stn-field-head"><span class="stn-field-label">返回格式</span></span>
                        <select
                          class="text_pole stn-select"
                          value={cfg.oaiResponseFormat || 'auto'}
                          onChange={(e) => updateIllustConfig({ oaiResponseFormat: (e.currentTarget as HTMLSelectElement).value as 'auto' | 'url' | 'b64_json' | 'none' })}
                        >
                          <option value="auto">自动（image-2 传 url / 官方省略）</option>
                          <option value="url">url（拉取图片链接落盘）</option>
                          <option value="b64_json">b64_json（Base64）</option>
                          <option value="none">不传 response_format</option>
                        </select>
                      </label>
                    </div>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">提示词描述方式</span></span>
                      <select
                        class="text_pole stn-select"
                        value={cfg.oaiPromptMode || 'auto'}
                        onChange={(e) => updateIllustConfig({ oaiPromptMode: (e.currentTarget as HTMLSelectElement).value as 'auto' | 'natural' | 'tags' })}
                      >
                        <option value="auto">自动（GPT / image-2 用自然语言，SDXL/Kolors 用 Tag）</option>
                        <option value="natural">强制自然语言完整描述</option>
                        <option value="tags">使用英文 Tag 词串（供开源扩散模型）</option>
                      </select>
                    </label>
                  </div>
                </details>
              </Section>
            );
          })()}

          {/* 3. SD WebUI 通道配置 */}
          {cfg.backend === 'sdwebui' && (
            <Section title="SD WebUI / Forge 连接">
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">SD WebUI / Forge 地址</span></span>
                <input class="text_pole" value={cfg.sdApiUrl} placeholder="http://127.0.0.1:7860" onInput={(e) => updateIllustConfig({ sdApiUrl: (e.currentTarget as HTMLInputElement).value })} />
              </label>
              <details class="stm-fold">
                <summary>
                  <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 代理方式、认证与调度器</span>
                  <span class="stm-fold-meta">{cfg.sdMode === 'st-proxy' ? '酒馆代理' : '直连'}</span>
                </summary>
                <div class="stm-fold-body">
                  <label class="stn-field">
                    <span class="stn-field-head"><span class="stn-field-label">连接方式</span></span>
                    <select class="text_pole stn-select" value={cfg.sdMode} onChange={(e) => updateIllustConfig({ sdMode: (e.currentTarget as HTMLSelectElement).value as 'st-proxy' | 'direct' })}>
                      <option value="st-proxy">走酒馆后端代理（推荐 · 免跨域）</option>
                      <option value="direct">浏览器直连 /sdapi/v1/txt2img</option>
                    </select>
                  </label>
                  <div class="stm-illust-editor-grid">
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">账号密码认证</span><small class="stn-field-hint">user:pass</small></span>
                      <input type={showKey ? 'text' : 'password'} class="text_pole" value={cfg.sdAuth} placeholder="无认证留空" onInput={(e) => updateIllustConfig({ sdAuth: (e.currentTarget as HTMLInputElement).value })} />
                    </label>
                    <label class="stn-field">
                      <span class="stn-field-head"><span class="stn-field-label">调度器 Scheduler</span></span>
                      <input class="text_pole" value={cfg.sdScheduler} placeholder="Automatic / Karras" onInput={(e) => updateIllustConfig({ sdScheduler: (e.currentTarget as HTMLInputElement).value })} />
                    </label>
                  </div>
                </div>
              </details>
            </Section>
          )}

          {/* 4. ComfyUI 通道配置 */}
          {cfg.backend === 'comfyui' && (() => {
            const curCkpt = detectComfyWorkflowCheckpoint(cfg.comfyWorkflowJson);
            const hasPromptPlaceholder = cfg.comfyWorkflowJson.includes('%prompt%');
            const onRunAutoLocate = () => {
              try {
                const res = autoInjectComfyApiPlaceholders(cfg.comfyWorkflowJson);
                updateIllustConfig({ comfyWorkflowJson: res.workflowJson });
                if (res.matchedSlots.includes('prompt')) {
                  toast('success', `已自动识别并打标：${res.matchedSlots.map((s) => `%${s}%`).join(' · ')}`);
                } else {
                  toast('warning', res.warnings[0] || '未找到常规正向词节点，可点右侧「AI 辅助打标」');
                }
              } catch (err) {
                toast('error', (err as Error).message);
              }
            };
            const onRunAiLocate = async () => {
              if (locatingComfyAi) return;
              setLocatingComfyAi(true);
              try {
                const res = await autoLocateComfyPlaceholdersWithAI(cfg.comfyWorkflowJson);
                updateIllustConfig({ comfyWorkflowJson: res.workflowJson });
                if (res.matchedSlots.includes('prompt')) {
                  toast('success', `副模型已完成节点打标：${res.matchedSlots.map((s) => `%${s}%`).join(' · ')}`);
                } else {
                  toast('warning', res.warnings[0] || '副模型未找到正向文本输入槽');
                }
              } catch (err) {
                toast('error', `AI 打标失败：${(err as Error).message}`);
              } finally {
                setLocatingComfyAi(false);
              }
            };
            const onFetchComfyModels = async () => {
              if (fetchingComfyModels) return;
              setFetchingComfyModels(true);
              try {
                const list = await fetchComfyCheckpoints(cfg.comfyApiUrl);
                if (!list.length) {
                  toast('warning', '未从 ComfyUI 读取到底模列表（请检查地址或跨域 --enable-cors-header），可直接手填底模文件名');
                } else {
                  setComfyModels(list);
                  toast('success', `已读取到 ${list.length} 个已安装底模`);
                }
              } catch (err) {
                toast('error', (err as Error).message);
              } finally {
                setFetchingComfyModels(false);
              }
            };
            return (
              <Section
                title="ComfyUI 工作流连接"
                hint="内置主流简易架构模板一键即用；粘贴原始 API 工作流后也可一键自动识别并打上 %prompt% 占位符"
              >
                <div class="stm-illust-editor-grid">
                  <label class="stn-field">
                    <span class="stn-field-head"><span class="stn-field-label">ComfyUI 地址</span></span>
                    <input class="text_pole" value={cfg.comfyApiUrl} placeholder="http://127.0.0.1:8188" onInput={(e) => updateIllustConfig({ comfyApiUrl: (e.currentTarget as HTMLInputElement).value })} />
                  </label>
                  <div class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">当前工作流底模文件名</span>
                      <button type="button" class="stn-linkbtn" disabled={fetchingComfyModels} onClick={() => { void onFetchComfyModels(); }}>
                        {fetchingComfyModels ? '读取中…' : '读取服务端底模'}
                      </button>
                    </span>
                    <input
                      class="text_pole"
                      value={curCkpt}
                      placeholder="例如 animagine-xl-3.1.safetensors"
                      onInput={(e) => {
                        const v = (e.currentTarget as HTMLInputElement).value;
                        try {
                          const nextJson = applyCheckpointToComfyWorkflow(cfg.comfyWorkflowJson, v);
                          updateIllustConfig({ comfyWorkflowJson: nextJson });
                        } catch { /* ignore when custom graph has no ckpt_name */ }
                      }}
                    />
                  </div>
                </div>

                {comfyModels.length > 0 && (
                  <select
                    class="text_pole stn-select"
                    value={comfyModels.includes(curCkpt) ? curCkpt : ''}
                    onChange={(e) => {
                      const v = (e.currentTarget as HTMLSelectElement).value;
                      if (!v) return;
                      try {
                        updateIllustConfig({ comfyWorkflowJson: applyCheckpointToComfyWorkflow(cfg.comfyWorkflowJson, v) });
                        toast('success', `已将工作流底模切换为「${v}」`);
                      } catch (err) {
                        toast('warning', (err as Error).message);
                      }
                    }}
                  >
                    <option value="">— 从已读取的 {comfyModels.length} 个 ComfyUI 底模中选择 —</option>
                    {comfyModels.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                )}

                <div class="stn-field">
                  <span class="stn-field-head">
                    <span class="stn-field-label">简易架构模板（免手写连线，点选后填入上方底模名即可出图）</span>
                  </span>
                  <div class="stm-size-pills">
                    {COMFY_SIMPLE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        class="stn-btn stn-btn-small"
                        title={tpl.desc}
                        onClick={() => {
                          const keepCkpt = curCkpt && tpl.id !== 'flux_unet' && tpl.id !== 'flux_aio' ? curCkpt : tpl.defaultCheckpoint;
                          updateIllustConfig({ comfyWorkflowJson: buildComfyTemplateJson(tpl.id, keepCkpt) });
                          toast('success', `已载入模板「${tpl.label}」`);
                        }}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <details class="stm-fold" open={!hasPromptPlaceholder}>
                  <summary>
                    <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 工作流 API JSON 与占位符智能打标</span>
                    <span class="stm-fold-meta">{hasPromptPlaceholder ? '✓ 已含 %prompt%' : '待打标 %prompt%'}</span>
                  </summary>
                  <div class="stm-fold-body">
                    <div class="stn-field">
                      <span class="stn-field-head">
                        <span class="stn-field-label">API 格式 JSON（ComfyUI Save API Format）</span>
                        <span class="stm-sec-act-group">
                          <button data-stn-intent="import" type="button" class="stn-linkbtn" onClick={importWorkflowFile}>导入 JSON</button>
                          <button type="button" class="stn-linkbtn" onClick={onRunAutoLocate} title="沿采样器连线自动查找正负面词、种子与宽高并打上 %prompt% 占位符">
                            智能识别打标
                          </button>
                          <button type="button" class="stn-linkbtn" disabled={locatingComfyAi} onClick={() => { void onRunAiLocate(); }} title="针对第三方复杂自定义节点，调用副模型自动识别输入字段">
                            {locatingComfyAi ? 'AI 识别中…' : 'AI 辅助打标'}
                          </button>
                          <button data-stn-intent="reset" type="button" class="stn-linkbtn" onClick={() => updateIllustConfig({ comfyWorkflowJson: DEFAULT_COMFY_WORKFLOW })}>恢复默认</button>
                        </span>
                      </span>
                      <small class="stn-muted">
                        占位符：正向词 <code>%prompt%</code>、反向词 <code>%negative%</code>、种子/宽高/采样 <code>%seed%</code> / <code>%width%</code> / <code>%height%</code> / <code>%steps%</code> / <code>%cfg%</code>。直接粘贴原始 API JSON 后点「智能识别打标」即可自动填好。
                      </small>
                      <textarea class="text_pole stm-mono-area" rows={6} value={cfg.comfyWorkflowJson} onInput={(e) => updateIllustConfig({ comfyWorkflowJson: (e.currentTarget as HTMLTextAreaElement).value })} />
                    </div>
                  </div>
                </details>
              </Section>
            );
          })()}
          </StudioActionFold>
          <StudioFold mobile={mobile} title="出图数量与显示" meta={[
            showOrientSelect ? ({auto:'自动横竖',portrait:'竖图',landscape:'横图'})[cfg.orientationMode || 'auto'] : '',
            (cfg.minImages === cfg.maxImages ? cfg.minImages : cfg.minImages+'~'+cfg.maxImages)+'张',
            ({small:'400px',medium:'600px',large:'800px',full:'原图'})[cfg.displaySize || 'medium'],
          ].filter(Boolean).join(' · ')}>
          <Section embedded={mobile}
            title="出图数量与显示设置"
            hint="设置每楼生成张数、画幅方向，以及插图在消息里的显示方式"
          >
            <div class="stm-illust-editor-grid">
              {showOrientSelect && (
                <label class="stn-field">
                  <span class="stn-field-head"><span class="stn-field-label">画幅方向</span></span>
                  <select class="text_pole stn-select" value={cfg.orientationMode || 'auto'} onChange={(e) => updateIllustConfig({ orientationMode: (e.currentTarget as HTMLSelectElement).value as IllustOrientationMode })}>
                    <option value="auto">自动横竖（单人竖图、双人或远景横图）</option>
                    <option value="portrait">固定竖图</option>
                    <option value="landscape">固定横图</option>
                  </select>
                </label>
              )}

              <div class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">每楼生图张数</span>
                  <small class="stn-field-hint">最少设为 0 时可跳过平淡楼层</small>
                </span>
                <div class="stm-field-box stm-illust-count-pick">
                  <span>最少</span>
                  <StudioNumber
                    type="number"
                    class="text_pole stm-count-num"
                    aria-label="单楼最少生图张数"
                    min={0}
                    step={1}
                    value={cfg.minImages ?? 1}
                    onChange={(e) => {
                      const raw = Number((e.currentTarget as HTMLInputElement).value);
                      const nextMin = Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
                      const curMax = cfg.maxImages ?? 1;
                      updateIllustConfig({
                        minImages: nextMin,
                        maxImages: Math.max(1, nextMin, curMax),
                      });
                    }}
                  />
                  <span class="stm-count-tilde">～ 最多</span>
                  <StudioNumber
                    type="number"
                    class="text_pole stm-count-num"
                    aria-label="单楼最多生图张数"
                    min={1}
                    step={1}
                    value={cfg.maxImages ?? 1}
                    onChange={(e) => {
                      const raw = Number((e.currentTarget as HTMLInputElement).value);
                      const nextMax = Number.isFinite(raw) ? Math.max(1, Math.floor(raw)) : 1;
                      const curMin = cfg.minImages ?? 1;
                      updateIllustConfig({
                        minImages: Math.min(curMin, nextMax),
                        maxImages: nextMax,
                      });
                    }}
                  />
                  <span>张</span>
                </div>
              </div>
            </div>

            <div class="stm-illust-editor-grid">
              <label class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">插图显示高度</span>
                  <small class="stn-field-hint">点图片可全屏放大</small>
                </span>
                <select
                  class="text_pole stn-select"
                  value={cfg.displaySize || 'medium'}
                  onChange={(e) => updateIllustConfig({ displaySize: (e.currentTarget as HTMLSelectElement).value as IllustDisplaySize })}
                >
                  <option value="small">小（最高 400px）</option>
                  <option value="medium">中（最高 600px，推荐）</option>
                  <option value="large">大（最高 800px）</option>
                  <option value="full">原图比例不限高</option>
                </select>
              </label>

              <label class="stn-field">
                <span class="stn-field-head">
                  <span class="stn-field-label">多图并发数</span>
                  <small class="stn-field-hint">官方接口建议 1～2 路</small>
                </span>
                <select
                  class="text_pole stn-select"
                  value={String(cfg.concurrency ?? 1)}
                  onChange={(e) => updateIllustConfig({ concurrency: Number((e.currentTarget as HTMLSelectElement).value) })}
                >
                  <option value="1">1 路（顺序生成，最稳）</option>
                  <option value="2">2 路并发</option>
                  <option value="3">3 路并发</option>
                  <option value="4">4 路并发</option>
                </select>
              </label>
            </div>

            <div class="stm-illust-pills">
              <button
                type="button"
                class={`stm-quick-pill ${cfg.placement === 'inline' ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ placement: cfg.placement === 'inline' ? 'bottom' : 'inline' })}
                title="开启时嵌在对应描写段落下方；关闭时放在本楼消息末尾"
              >
                <i class="fa-solid fa-align-left" /> {cfg.placement === 'inline' ? '嵌在对应段落下方' : '放在消息末尾'}
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${cfg.useBaiBaiBook !== false ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ useBaiBaiBook: cfg.useBaiBaiBook === false })}
                title="自动同步读取柏宝书或龙血玄黄·数据库记录的当前楼层人物穿着、伤势与场景状态，防生图穿帮"
              >
                <i class="fa-solid fa-shirt" /> 同步柏宝书 / 龙血服装状态
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${cfg.autoCollapse ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ autoCollapse: !cfg.autoCollapse })}
                title="新生成的插图默认收起成一行摘要条，点开再看"
              >
                <i class="fa-solid fa-eye-slash" /> 新图默认收起
              </button>
              <button
                type="button"
                class={`stm-quick-pill ${cfg.cleanDownloadByDefault ? 'on' : ''}`}
                onClick={() => updateIllustConfig({ cleanDownloadByDefault: !cfg.cleanDownloadByDefault })}
                title="开启后，点击楼层插图右上角快捷下载按钮时默认自动抹除文件头与隐写水印（⋯ 菜单与灯箱仍可单独选择）"
              >
                <i class="fa-solid fa-shield-halved" /> 快捷下载默认去元
              </button>
            </div>

            <label class="stn-field" style={{ marginTop: '4px' }}>
              <span class="stn-field-head">
                <span class="stn-field-label">宽屏楼层插图排布与填满方式（消除竖图右侧留空）</span>
              </span>
              <select
                class="text_pole stn-select"
                value={cfg.wideFitMode ?? 'compact'}
                onChange={(e) =>
                  updateIllustConfig({
                    wideFitMode: (e.currentTarget as HTMLSelectElement).value as NonNullable<typeof cfg.wideFitMode>,
                  })
                }
              >
                {ILLUST_WIDE_FIT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {!isGptMode && !(mobile && isNaiMode) && (
              <details class="stm-fold">
                <summary>
                  <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 自定义像素宽高与步数采样</span>
                  <span class="stm-fold-meta">{samplingMeta}</span>
                </summary>
                {samplingFields}
              </details>
            )}

            {!mobile && <div class="stm-next-step-row">
              <small class="stn-muted">生图接口设好后，可以点顶栏「试画样图」测试连接，或继续设置导演模型。</small>
              <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => setIllustTab('director')}>
                下一步：导演模型 <i class="fa-solid fa-arrow-right" />
              </button>
            </div>}
          </Section>

          </StudioFold>
          {isNaiMode && !mobile && <VibeSection />}
          </>
        )}

        {illustTab === 'director' && (
          <>
          <StudioFold mobile={mobile} title="导演模型与破限方式" meta={cfg.directorSource==='custom' ? directorSummary : '复用主酒馆 API'} initialOpen>
          <Section embedded={mobile}
            title="导演模型与破限方式"
            hint="先读本楼剧情、核对角色外貌，再整理成生图提示词交给生图接口"
          >
            {!mobile && <button type="button" class="stn-btn studio-pick" onClick={()=>setPicker('director')}>选择副 API ›</button>}
            {picker==='director' && <StudioPicker kind="director" onClose={()=>setPicker(null)}
              onImport={bbi.apiChannels.length ? importBaiBai : undefined}
              onPick={entry=>importDirector({name:entry.name,url:entry.url,key:entry.apiKey,model:entry.model,
                vaultEntryId:entry.nativeProfileId, vaultRef:entry.nativeProfileId ? vaultRef(entry) : undefined})}
              special={[
                ...bbi.apiChannels.map(ch=>({name:ch.name, detail:'柏宝绘 · '+ch.model,
                  select:()=>importDirector({name:ch.name,url:ch.url,key:ch.key,model:ch.model,reasoningEffort:ch.reasoningEffort,stream:ch.stream,temperature:ch.temperature})})),
                ...c8.llmChannels.map(ch=>({name:ch.name,detail:'智绘姬 · '+ch.model,select:async()=>{
                  await importDirector({...ch,id:undefined,name:'智绘姬·'+ch.name});
                }}))
              ]} />}
                      {!mobile && bbi.apiChannels.length > 0 && (
                        <button data-stn-intent="import"
                          type="button"
                          class="stn-linkbtn"
                          onClick={()=>void importBaiBai().catch(e=>toast('error',(e as Error).message))}
                        >
                          一键全部导入柏宝绘渠道 ({bbi.apiChannels.length})
                        </button>
                      )}
            {mobile && <div data-stn-part="segments" class="sp-director-tabs" role="group" aria-label="导演模型来源">
              <button type="button" aria-pressed={cfg.directorSource==='custom'} onClick={()=>updateIllustConfig({directorSource:'custom'})}>使用独立 API</button>
              <button type="button" aria-pressed={cfg.directorSource==='st'} onClick={()=>updateIllustConfig({directorSource:'st'})}>复用主酒馆 API</button>
            </div>}
            {!mobile && directorPresetFields}
            {cfg.directorSource === 'custom' && (
              <div class="stm-backend-config">
                {cfg.directorSource === 'custom' && (() => {
                  const savedRef = dirDraft.id ? directorChannels.find((c) => c.id === dirDraft.id) : undefined;
                  const isDirty = savedRef
                    ? savedRef.name !== dirDraft.name.trim() ||
                      savedRef.url !== dirDraft.url.trim() ||
                      savedRef.key !== dirDraft.key.trim() ||
                      savedRef.model !== dirDraft.model.trim() ||
                      (savedRef.reasoningEffort || '') !== (dirDraft.reasoningEffort || '').trim() ||
                      Boolean(savedRef.stream) !== Boolean(dirDraft.stream) ||
                      (savedRef.customHeaders || '') !== (dirDraft.customHeaders || '').trim() ||
                      (savedRef.customBody || '') !== (dirDraft.customBody || '').trim() ||
                      Boolean(savedRef.mergeSystemUser) !== Boolean(dirDraft.mergeSystemUser)
                    : Boolean(dirDraft.url.trim() || dirDraft.key.trim() || dirDraft.model.trim());

                  const onSaveChannel = async () => {
                    if (!dirDraft.url.trim()) {
                      toast('warning', '请先填写独立导演 Base URL');
                      return;
                    }
                    setSavingDir(true);
                    try {
                      const saved = await saveDirectorToNative({...dirDraft,model:dirDraft.model.trim() || sharedDirector?.model || ''});
                      setDirDraft({ ...saved });
                      await saveIllustSettingsNow();
                      toast('success', `已保存并启用导演渠道「${saved.name}」`);
                    } catch (err) {
                      toast('error', (err as Error).message);
                    } finally {
                      setSavingDir(false);
                    }
                  };

                  const testCurrent = () => {
                    setTestingDir(true);
                    void testDirectorConnection(dirDraft)
                      .then(result=>toast('success', `导演渠道可用：${result}`))
                      .catch(error=>toast('error', (error as Error).message))
                      .finally(()=>setTestingDir(false));
                  };
                  const editFields = <>
                      {dirDraft.vaultRef ? <>
                        <small class="stn-muted">{sharedDirector ? '跟随副 API · ' + sharedDirector.name + '。导演模型可单独指定。' : missingShared}</small>
                        {sharedDirector && <button type="button" class="stn-linkbtn" onClick={()=>setEditingDirector({vault:sharedDirector})}>编辑酒馆连接</button>}
                      </> : <small class="stn-muted">保存到酒馆原生连接库，已填密钥会一起保存。未保存时旧配置不变。</small>}
                      {directorChannels.length>0 && <label class="stn-field">已存导演渠道
                        <select class="text_pole stn-select" value={dirDraft.id || ''} onChange={event=>{
                          const channel=applyDirectorChannel(event.currentTarget.value);
                          if (channel) {setDirDraft({...channel});setDirModels([]);}
                        }}>
                          <option value="" disabled>请选择渠道</option>
                          {directorChannels.map(channel=><option key={channel.id} value={channel.id}>{channel.name}</option>)}
                        </select>
                      </label>}
                      {dirDraft.id && <button data-stn-intent="delete" type="button" class="stn-linkbtn" onClick={async()=>{
                        if (!await confirmText('删除当前导演渠道', dirDraft.name, '删除')) return;
                        deleteDirectorChannel(dirDraft.id);
                        const next=allDirectorChannels()[0];
                        setDirDraft(next ?? {id:'',name:'',url:'',key:'',model:''});
                      }}>删除当前</button>}
                      <div class="stm-illust-editor-grid">
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">渠道名称</span>
                            <small class="stn-field-hint">{dirDraft.id ? '修改后点底部保存自动更新本渠道' : '新建渠道'}</small>
                          </span>
                          <input
                            class="text_pole"
                            value={dirDraft.name} readOnly={Boolean(dirDraft.vaultRef)}
                            placeholder="如：火山 / DeepSeek / 天翼云"
                            onInput={(e) => setDirDraft({ ...dirDraft, name: (e.currentTarget as HTMLInputElement).value })}
                          />
                        </label>
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">独立导演 Base URL</span>
                            <small class="stn-field-hint">支持 /v1、/api/v3、/api/coding/v3 等</small>
                          </span>
                          <input
                            class="text_pole"
                            value={dirDraft.url} readOnly={Boolean(dirDraft.vaultRef)}
                            placeholder="https://ark.cn-beijing.volces.com/api/coding/v3"
                            onInput={(e) => {
                              const url = (e.currentTarget as HTMLInputElement).value;
                              setDirDraft({ ...dirDraft, vaultRef:undefined, vaultEntryId:undefined, modelOverride:undefined, url,
                                ...(dirDraft.url && directorAddressChanged(dirDraft.url,url) && (dirDraft.id || cfg.directorApiUrl)
                                  ? {customHeaders:'', customBody:'', key:''} : {}) });
                            }}
                          />
                        </label>
                      </div>

                      <div class="stm-illust-editor-grid">
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">API Key</span>
                            <button type="button" class="stn-linkbtn" onClick={() => setShowDirKey((v) => !v)}>
                              {showDirKey ? '隐藏' : '显示'}
                            </button>
                          </span>
                          <input
                            type={showDirKey ? 'text' : 'password'}
                            class="text_pole"
                            autocomplete="off"
                            value={dirDraft.key} readOnly={Boolean(dirDraft.vaultRef)}
                            placeholder={dirDraft.vaultRef ? '跟随副 API，不复制密钥' : '填入对应渠道的有效 API Key'}
                            onInput={(e) => setDirDraft({ ...dirDraft, vaultRef:undefined, vaultEntryId:undefined, modelOverride:undefined, key: (e.currentTarget as HTMLInputElement).value })}
                          />
                        </label>
                        <div class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">模型名</span>
                            <button
                              type="button"
                              class="stn-linkbtn"
                              disabled={fetchingDirModels || !dirDraft.url.trim()}
                              onClick={() => {
                                setFetchingDirModels(true);
                                void fetchDirectorModels(dirDraft)
                                  .then((list) => {
                                    setDirModels(list);
                                    if (list.length && !dirDraft.model.trim()) {
                                      changeDirectorModel(list[0]);
                                    }
                                    toast(
                                      list.length ? 'success' : 'info',
                                      list.length ? `成功拉取 ${list.length} 个模型，请在下方下拉框直接点选` : '该渠道未返回模型列表，请手动输入模型名',
                                    );
                                  })
                                  .catch((err) => toast('error', (err as Error).message))
                                  .finally(() => setFetchingDirModels(false));
                              }}
                            >
                              {fetchingDirModels ? '拉取中…' : '拉取模型'}
                            </button>
                          </span>
                          <input
                            class="text_pole"
                            value={dirDraft.model}
                            placeholder="如 deepseek-chat / gemini-2.5-flash"
                            onInput={(e) => changeDirectorModel((e.currentTarget as HTMLInputElement).value)}
                          />
                          {dirModels.length > 0 && (
                            <select
                              class="text_pole stn-select"
                              style={{ marginTop: '6px' }}
                              value={dirModels.includes(dirDraft.model) ? dirDraft.model : ''}
                              onChange={(e) => {
                                const v = (e.currentTarget as HTMLSelectElement).value;
                                if (v) changeDirectorModel(v);
                              }}
                            >
                              <option value="">— 从刚拉取的 {dirModels.length} 个模型里点选 —</option>
                              {dirModels.map((m) => (
                                <option key={m} value={m}>{m}</option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>

                      <div class="stm-illust-editor-grid">
                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">思考强度 (reasoning_effort)</span>
                            <small class="stn-field-hint">混合思考模型可设</small>
                          </span>
                          <select
                            class="text_pole stn-select"
                            value={dirDraft.reasoningEffort || ''}
                            onChange={(e) => {
                              const nextEffort = (e.currentTarget as HTMLSelectElement).value;
                              setDirDraft({ ...dirDraft, reasoningEffort: nextEffort });
                              updateIllustConfig({ directorReasoningEffort: nextEffort });
                            }}
                          >
                            <option value="">自动 / 不传</option>
                            <option value="minimal">minimal（极简）</option>
                            <option value="low">low（轻量）</option>
                            <option value="medium">medium（标准）</option>
                            <option value="high">high（深度）</option>
                          </select>
                        </label>
                        <div class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">流式接收 (SSE)</span>
                            <small class="stn-field-hint">防止长思考超时</small>
                          </span>
                          <label class="stm-inline-check stm-field-box">
                            <input data-stn-part="check"
                              type="checkbox"
                              checked={Boolean(dirDraft.stream)}
                              onChange={(e) => {
                                const nextStream = (e.currentTarget as HTMLInputElement).checked;
                                setDirDraft({ ...dirDraft, stream: nextStream });
                                updateIllustConfig({ directorStream: nextStream });
                              }}
                            />
                            <span>开启流式接收</span>
                          </label>
                        </div>
                      </div>

                      <details
                        class="stm-fold"
                        open={Boolean(dirDraft.customHeaders?.trim() || dirDraft.customBody?.trim() || dirDraft.mergeSystemUser)}
                      >
                        <summary>
                          <span class="stm-fold-lead">
                            <i class="fa-solid fa-chevron-right stm-fold-chev" /> 渠道附加标头、附加请求体与角色合并
                          </span>
                          <span class="stm-fold-meta">
                            {dirDraft.customHeaders?.trim() || dirDraft.customBody?.trim() || dirDraft.mergeSystemUser
                              ? '已配置'
                              : '中转站风控可选'}
                          </span>
                        </summary>
                        <div class="stm-fold-body">
                          <div class="stm-illust-editor-grid">
                            <label class="stn-field">
                              <span class="stn-field-head">
                                <span class="stn-field-label">自定义请求头 (Custom Headers)</span>
                                <small class="stn-field-hint">每行 Key: Value 或 JSON</small>
                              </span>
                              <textarea
                                class="text_pole stm-mono-area"
                                rows={3}
                                value={dirDraft.customHeaders || ''}
                                placeholder={'例如：\noc-auth: your_token\nX-Title: SillyTavern'}
                                onInput={(e) => {
                                  const v = (e.currentTarget as HTMLTextAreaElement).value;
                                  setDirDraft({ ...dirDraft, customHeaders: v });
                                  updateIllustConfig({ directorCustomHeaders: v });
                                }}
                              />
                            </label>
                            <label class="stn-field">
                              <span class="stn-field-head">
                                <span class="stn-field-label">附加请求体 (Extra Body JSON)</span>
                                <small class="stn-field-hint">合并至请求体顶层</small>
                              </span>
                              <textarea
                                class="text_pole stm-mono-area"
                                rows={3}
                                value={dirDraft.customBody || ''}
                                placeholder={'例如：\n{\n  "route": "go"\n}'}
                                onInput={(e) => {
                                  const v = (e.currentTarget as HTMLTextAreaElement).value;
                                  setDirDraft({ ...dirDraft, customBody: v });
                                  updateIllustConfig({ directorCustomBody: v });
                                }}
                              />
                            </label>
                          </div>
                          <label class="stm-inline-check">
                            <input data-stn-part="check"
                              type="checkbox"
                              checked={Boolean(dirDraft.mergeSystemUser)}
                              onChange={(e) => {
                                const nextMerge = (e.currentTarget as HTMLInputElement).checked;
                                setDirDraft({ ...dirDraft, mergeSystemUser: nextMerge });
                                updateIllustConfig({ directorMergeSystemUser: nextMerge });
                              }}
                            />
                            <span>本渠道强制合并 System 与 User（把 system 并入 user 并保持严格 user/assistant 交替轮次）</span>
                          </label>
                        </div>
                      </details>

                      <div class="stm-size-pills" style={{ alignItems: 'center', marginTop: '4px' }}>
                        <button data-stn-intent="save"
                          type="button"
                          class="stn-btn stn-btn-small stn-btn-primary"
                          disabled={savingDir || !dirDraft.url.trim()}
                          onClick={() => { void onSaveChannel(); }}
                        >
                          <i class={`fa-solid ${savingDir ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`} />{' '}
                          {savingDir ? '保存中…' : dirDraft.vaultRef ? `保存修改到「${dirDraft.name.trim() || '当前渠道'}」` : '存入酒馆并选用'}
                        </button>
                        <button
                          type="button"
                          class="stn-btn stn-btn-small"
                          disabled={testingDir || !dirDraft.url.trim()}
                          onClick={() => {
                            setTestingDir(true);
                            void testDirectorConnection({
                              vaultRef: dirDraft.vaultRef, url: dirDraft.url,
                              key: dirDraft.key,
                              model: dirDraft.model,
                              customHeaders: dirDraft.customHeaders,
                              customBody: dirDraft.customBody,
                            })
                              .then((r) => toast('success', `导演渠道可用：${r}`))
                              .catch((err) => toast('error', `导演渠道不可用：${(err as Error).message}`))
                              .finally(() => setTestingDir(false));
                          }}
                        >
                          <i class={`fa-solid ${testingDir ? 'fa-spinner fa-spin' : 'fa-plug-circle-check'}`} /> {testingDir ? '测试中…' : '测试连接'}
                        </button>
                        {isDirty && (
                          <small class="stn-muted" style={{ color: 'var(--stnd-accent)' }}>
                            ● 当前修改尚未保存，点左侧「保存」按钮即可存入渠道并生效
                          </small>
                        )}
                      </div>
                    </>
                  ;
                  const patchRequest = (patch: Partial<typeof dirDraft>) => {
                    const next = {...dirDraft,...patch};
                    if (!next.url.trim()) return;
                    const saved=upsertDirectorChannel(next);
                    setDirDraft({...saved});
                  };
                  const vault = editingDirector && editingDirector.vault;
                  const editor = editingDirector && (vault
                      ? <ApiV5Editor purpose="director" studioDirector={mobile} initial={vault} onClose={()=>setEditingDirector(false)}
                          onSaved={async (entry,key)=>{
                            const url = sharedUrl(entry, 'director');
                            if (!url) throw new Error(missingShared);
                            rememberSharedKey(entry,key);
                            const saved=upsertDirectorChannel({...dirDraft, name:entry.name,url,vaultEntryId:entry.nativeProfileId || entry.id,
                              ...(directorAddressChanged(dirDraft.url, url) ? {customHeaders:'', customBody:''} : {}),
                              vaultRef:vaultRef(entry), model:dirDraft.modelOverride || entry.model,key:''});
                            setDirDraft({...saved});
                            await saveIllustSettingsNow();
                          }}/>
                      : <MobileDirectorEditor initial={dirDraft} onClose={()=>setEditingDirector(false)}
                          onChange={next=>{setDirDraft(next);setDirModels([]);setEditingDirector(false);}}/>);
                  if (!mobile) return <>{editFields}{editor}</>;
                  return <>
                    <div class="sp-director-current">
                      <span><b>{dirDraft.name || '尚未选择渠道'}</b><small>{dirDraft.vaultRef
                        ? sharedDirector ? '跟随副 API · ' + (dirDraft.model || '默认模型') : missingShared
                        : dirDraft.model || dirDraft.url}</small></span>
                      <button type="button" class="stn-btn stn-btn-small" disabled={Boolean(dirDraft.vaultRef && !sharedDirector)}
                        onClick={()=>setEditingDirector({vault:dirDraft.vaultRef ? sharedDirector : undefined})}>编辑</button>
                    </div>
                    <StudioFold mobile title="本次导演请求参数" meta={'SSE '+(dirDraft.stream?'开':'关')}>
                      {sharedDirector && <label class="stn-field">导演专用模型
                        <input key={sharedDirector.id} class="text_pole" value={dirDraft.modelOverride || ''}
                          placeholder={'跟随副 API · ' + (sharedDirector.model || '默认模型')}
                          onChange={e=>patchRequest({modelOverride:e.currentTarget.value.trim(), model:e.currentTarget.value.trim() || sharedDirector.model})}/>
                      </label>}
                      <div class="sp-two-columns">
                        <label class="stn-field">思考强度<select class="text_pole stn-select" disabled={!dirDraft.url}
                          value={dirDraft.reasoningEffort || ''} onChange={event=>patchRequest({reasoningEffort:event.currentTarget.value})}>
                          <option value="">默认</option><option value="none">关闭</option><option value="minimal">极简</option><option value="low">低</option>
                          <option value="medium">中</option><option value="high">高</option>
                        </select></label>
                        <label class="stn-field">流式 SSE<Toggle checked={Boolean(dirDraft.stream)} onChange={stream=>patchRequest({stream})}/></label>
                      </div>
                    </StudioFold>
                    <div class="sp-two-columns">
                      <button type="button" class="stn-btn" disabled={testingDir || !dirDraft.url} onClick={testCurrent}>{testingDir?'测试中…':'测试当前副 API'}</button>
                      <button type="button" class="stn-btn stn-btn-primary" onClick={()=>setPicker('director')}>选择其他副 API ›</button>
                    </div>
                    {editor}
                  </>;
                })()}
              </div>
            )}

            {mobile && <>
              {cfg.directorSource === 'st' && <div class="sp-director-current">
                <span><b>已复用当前主酒馆对话 API</b><small>无需额外配置密钥，自动跟随酒馆主接口</small></span>
              </div>}
              <div class="sp-director-preset">{directorPresetFields}</div>
            </>}
          </Section>
          </StudioFold>
          <StudioActionFold mobile={mobile} title="导演分镜模式" meta={activeDirectorOpt?.label || '默认叙事'} actions={modeActions}>
            <div class="stm-director-mode-panel">
              {!mobile && <div class="stm-director-mode-head"><b>导演分镜模式</b>{modeActions}</div>}
              <div class="stm-director-mode-pills" role="radiogroup" aria-label="选择导演分镜模式">
                {directorModes.map((m) => {
                  const isAct = dp.activeModeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={isAct}
                      class={`stm-director-mode-pill ${isAct ? 'active' : ''}`}
                      onClick={() => setActiveDirectorMode(m.id, false)}
                      title={m.hint}
                    >
                      <span>{m.label}</span>
                      {m.isCustomEdited && <em class="stm-mode-dot" title={m.builtin ? '已自定义微调' : '自定义模式'} />}
                    </button>
                  );
                })}
              </div>

              {activeDirectorOpt && (
                <div class="stm-director-mode-banner">
                  <div class="stm-director-mode-banner-text">
                    <b>{activeDirectorOpt.label}</b>
                    <span>{activeDirectorOpt.hint}</span>
                  </div>
                  {!activeDirectorOpt.builtin && (
                    <div class="stm-director-custom-bar">
                      <label class="stm-director-bind-select">
                        <span>绑定思维链：</span>
                        <select
                          class="text_pole stn-select"
                          value={boundThinkingId}
                          onChange={(e) => {
                            const tid = (e.currentTarget as HTMLSelectElement).value;
                            updateDirectorPresets((prev) => {
                              const nextBindings = { ...prev.customModeThinkingBindings };
                              if (!tid || tid === 'default') delete nextBindings[activeDirectorOpt.id];
                              else nextBindings[activeDirectorOpt.id] = tid;
                              return { ...prev, customModeThinkingBindings: nextBindings };
                            });
                            setSelectedThinkingId(tid || 'default');
                          }}
                        >
                          {directorThinkings.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.builtin ? `内置 · ${t.label}` : `自定义 · ${t.label}`}
                            </option>
                          ))}
                        </select>
                      </label>
                      <span class="stm-sec-act-group">
                        <button data-stn-intent="rename"
                          type="button"
                          class="stn-linkbtn"
                          onClick={() => { void onRenameCustomDirectorMode(activeDirectorOpt.id, activeDirectorOpt.label); }}
                        >
                          重命名
                        </button>
                        <button
                          type="button"
                          class="stn-linkbtn danger"
                          onClick={() => { void onDeleteCustomDirectorMode(activeDirectorOpt.id, activeDirectorOpt.label); }}
                        >
                          删除模式
                        </button>
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div class="stm-illust-pills">
                <button
                  type="button"
                  class={`stm-quick-pill ${cfg.enableJailbreak !== false ? 'on' : ''}`}
                  onClick={() => updateIllustConfig({ enableJailbreak: cfg.enableJailbreak === false })}
                  title="在导演请求顶部注入虚构创作沙盒声明，降低副 API 拒答与说教率"
                >
                  <i class="fa-solid fa-unlock-keyhole" /> 导演破限
                </button>
                <button
                  type="button"
                  class={`stm-quick-pill ${cfg.enableNaiSpec !== false ? 'on' : ''}`}
                  onClick={() => updateIllustConfig({ enableNaiSpec: cfg.enableNaiSpec === false })}
                  title="启用当前导演模式的 NAI 分镜构图规范、Base 与角色分区硬边界及表情视线约束"
                >
                  <i class="fa-solid fa-ruler-combined" /> NAI 规范
                </button>
                <button
                  type="button"
                  class={`stm-quick-pill ${cfg.enableNaiThinking !== false ? 'on' : ''}`}
                  onClick={() => updateIllustConfig({ enableNaiThinking: cfg.enableNaiThinking === false })}
                  title="让导演模型输出 JSON 前先在 <thinking> 内执行人物清点、服装视觉指纹与模式专项快检"
                >
                  <i class="fa-solid fa-brain" /> NAI 思维链
                </button>
                <button
                  type="button"
                  class={cfg.autoDirectorThinking ? 'stm-quick-pill on' : 'stm-quick-pill'}
                  onClick={() => updateIllustConfig({ autoDirectorThinking: !cfg.autoDirectorThinking })}
                  title="默认自动配图直接请求 JSON。开启后跟随思维链总开关，可能增加回复长度。"
                >
                  自动配图跟随思维链
                </button>
                <button
                  type="button"
                  class={`stm-quick-pill ${toolTransportActive ? 'on' : ''}`}
                  onClick={() => {
                    const nextOn = !toolTransportActive;
                    updateDirectorTransport((prev) => ({
                      ...prev,
                      toolCall: { ...prev.toolCall, enabled: nextOn },
                      tailMessages: { ...prev.tailMessages, enabled: nextOn },
                    }));
                    if (nextOn) setPromptModTab('toolTransport');
                  }}
                  title="通过伪造函数调用 (ToolCall) + 末尾多角色预填 (Tail) 将分镜输出装进工具参数返回，绕过中转站正文 Content 审查"
                >
                  <i class="fa-solid fa-wrench" /> ToolCall 破限
                </button>
                {bbi.found && (
                  <button data-stn-intent="import"
                    type="button"
                    class="stm-quick-pill"
                    onClick={() => { syncPromptsFromBaiBaiImage(); }}
                    title="从柏宝绘无损导入规范、思维链与前置破限词"
                  >
                    <i class="fa-solid fa-download" /> 从柏宝绘导入词条
                  </button>
                )}
                {c8.found && (c8.toolCallConfig || c8.tailMessagesConfig) && (
                  <button
                    type="button"
                    class="stm-quick-pill"
                    onClick={() => { void onSyncChatu8Transport(); }}
                    title="一键读取已装智绘姬中的 ToolCall 与 Tail 末尾多角色破限配置"
                  >
                    <i class="fa-solid fa-wand-magic-sparkles" /> 同步智绘姬破限
                  </button>
                )}
              </div>
            </div>

          </StudioActionFold>
          <details data-stn-part="card" class={mobile ? 'sp-dir-card' : 'stm-fold'} open>
              <summary>
                {mobile ? <>
                  <b>高级词条与破限微调</b>
                  <small>{activeDirectorOpt?.shortLabel || '默认叙事'}{toolTransportActive ? ' · ToolCall 已开' : ''}</small>
                </> : <>
                  <span class="stm-fold-lead">
                    <i class="fa-solid fa-chevron-right stm-fold-chev" /> 高级词条与破限微调
                  </span>
                  <span class="stm-fold-meta">
                    {`当前：${activeDirectorOpt?.shortLabel || '默认叙事'}${toolTransportActive ? ' · ToolCall 已开' : ''}`}
                  </span>
                </>}
              </summary>
              <div class={mobile ? 'sp-dir-body' : 'stm-fold-body'}>
                <div data-stn-part="segments" class="stm-prompt-mod-seg" role="tablist" aria-label="切换提示词模块编辑">
                  <button type="button" role="tab" aria-label="NAI 规范" aria-selected={promptModTab === 'naiSpec'} class={promptModTab === 'naiSpec' ? 'active' : ''} onClick={() => setPromptModTab('naiSpec')}>
                    <span>NAI 规范</span>
                    {activeDirectorOpt?.isCustomEdited && <em class="stm-mode-dot" title="当前模式规范已自定义" />}
                  </button>
                  <button type="button" role="tab" aria-label="NAI 思维链" aria-selected={promptModTab === 'naiThinking'} class={promptModTab === 'naiThinking' ? 'active' : ''} onClick={() => setPromptModTab('naiThinking')}>
                    <span>NAI 思维链</span>
                    {directorThinkings.some((t) => t.isCustomEdited) && <em class="stm-mode-dot" title="含自定义或微调思维链" />}
                  </button>
                  <button type="button" role="tab" aria-label="前置破限" aria-selected={promptModTab === 'jailbreak'} class={promptModTab === 'jailbreak' ? 'active' : ''} onClick={() => setPromptModTab('jailbreak')}>
                    <span>前置破限</span>
                    {Boolean(cfg.jailbreakPrompt?.trim()) && <em class="stm-mode-dot" title="导演破限词已自定义" />}
                  </button>
                  <button type="button" role="tab" aria-label="ToolCall 破限" aria-selected={promptModTab === 'toolTransport'} class={promptModTab === 'toolTransport' ? 'active' : ''} onClick={() => setPromptModTab('toolTransport')}>
                    <span>ToolCall 破限</span>
                    {toolTransportActive && <em class="stm-mode-dot" title="ToolCall / 末尾多角色破限已启用" />}
                  </button>
                </div>

                {promptModTab === 'naiSpec' && (() => {
                  const actId = dp.activeModeId;
                  const isBuilt = isBuiltinDirectorModeId(actId);
                  const builtinDefault = isBuilt ? builtinDirectorFullSpec(actId, dp.baseSkeleton) : STARPORT_NAI_BASE_SKELETON;
                  const curVal = isBuilt
                    ? (dp.builtinOverrides[actId] ?? '')
                    : (dp.customModes.find((m) => m.id === actId)?.spec ?? '');
                  const hasOverride = Boolean(curVal.trim());
                  return (
                    <div class="stn-field">
                      <span class="stn-field-head">
                        <span class="stn-field-label" title={isBuilt ? `「${BUILTIN_DIRECTOR_MODE_LABELS[actId]}」分镜规范（支持 {{#nl}}…{{/nl}} 条件段）` : `自定义模式「${activeDirectorOpt?.label || ''}」分镜规范`}>
                          {isBuilt
                            ? `NAI 规范 · ${BUILTIN_DIRECTOR_MODE_LABELS[actId]}`
                            : `NAI 规范 · ${activeDirectorOpt?.label || '自定义模式'}`}
                        </span>
                        <span class="stm-sec-act-group">
                          {isBuilt ? (
                            !hasOverride ? (
                              <button
                                type="button"
                                class="stn-linkbtn"
                                onClick={() =>
                                  updateDirectorPresets((prev) => ({
                                    ...prev,
                                    builtinOverrides: { ...prev.builtinOverrides, [actId]: builtinDefault },
                                  }))
                                }
                              >
                                载入内置微调
                              </button>
                            ) : (
                              <button data-stn-intent="reset"
                                type="button"
                                class="stn-linkbtn"
                                onClick={() => {
                                  updateDirectorPresets((prev) => ({
                                    ...prev,
                                    builtinOverrides: { ...prev.builtinOverrides, [actId]: '' },
                                  }));
                                  toast('info', `已恢复「${BUILTIN_DIRECTOR_MODE_LABELS[actId]}」内置默认规范`);
                                }}
                              >
                                恢复默认
                              </button>
                            )
                          ) : (
                            !hasOverride && (
                              <button
                                type="button"
                                class="stn-linkbtn"
                                onClick={() =>
                                  updateDirectorPresets((prev) => ({
                                    ...prev,
                                    customModes: prev.customModes.map((m) =>
                                      m.id === actId ? { ...m, spec: builtinDirectorFullSpec('default', prev.baseSkeleton) } : m,
                                    ),
                                  }))
                                }
                              >
                                载入默认模板
                              </button>
                            )
                          )}
                        </span>
                      </span>
                      <DirectorPromptField mobile={mobile} title={`NAI 规范 · ${activeDirectorOpt?.label || '默认叙事'}`}
                        initial={isBuilt ? builtinDefault : undefined}
                        rows={7}
                        value={curVal}
                        placeholder={
                          isBuilt
                            ? `【当前使用内置模组自动拼装（留空即保持最新内置规则；点右上角可载入全文微调）】\n\n${builtinDefault.slice(0, 340)}…`
                            : '在此编写该自定义导演模式的分镜构图要求（若仅写分镜段，运行时会自动在顶部拼装 NovelAI 分区公共骨架）…'
                        }
                        onValue={val => {
                          if (isBuilt) {
                            updateDirectorPresets((prev) => ({
                              ...prev,
                              builtinOverrides: { ...prev.builtinOverrides, [actId]: val },
                            }));
                          } else {
                            updateDirectorPresets((prev) => ({
                              ...prev,
                              customModes: prev.customModes.map((m) => (m.id === actId ? { ...m, spec: val } : m)),
                            }));
                          }
                        }}
                      />
                    </div>
                  );
                })()}

                {promptModTab === 'naiThinking' && (() => {
                  const activeThinkOpt =
                    directorThinkings.find((t) => t.id === effectiveThinkingId) ?? directorThinkings[0];
                  const tId = activeThinkOpt?.id || 'default';
                  const isBuiltThink = isBuiltinDirectorModeId(tId);
                  const builtinThinkDefault = isBuiltThink
                    ? builtinDirectorFullThinking(tId as BuiltinDirectorModeId, DEFAULT_NAI_THINKING_COT)
                    : DEFAULT_NAI_THINKING_COT;
                  const curThinkVal = isBuiltThink
                    ? (dp.builtinThinkingOverrides[tId as BuiltinDirectorModeId] ?? '')
                    : (dp.customThinkings.find((t) => t.id === tId)?.text ?? '');
                  const hasThinkOverride = Boolean(curThinkVal.trim());
                  const boundCustomNames = (activeThinkOpt?.boundCustomModeIds ?? [])
                    .map((mid) => dp.customModes.find((m) => m.id === mid)?.name)
                    .filter(Boolean);
                  const canBindToActiveCustom = !isBuiltinDirectorModeId(dp.activeModeId) && boundThinkingId !== tId;

                  return (
                    <div class="stm-thinking-studio">
                      <div class="stm-thinking-bar">
                        <div class="stm-director-mode-pills">
                          {directorThinkings.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              class={`stm-director-mode-pill ${tId === t.id ? 'active' : ''}`}
                              onClick={() => setSelectedThinkingId(t.id)}
                            >
                              <span>{t.builtin ? t.label : `自定义 · ${t.label}`}</span>
                              {t.isCustomEdited && <em class="stm-mode-dot" />}
                            </button>
                          ))}
                          <button data-stn-intent="create"
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => { void onCreateCustomThinking(); }}
                          >
                            + 新建思维链
                          </button>
                        </div>
                      </div>

                      <div class="stm-thinking-meta-row">
                        <small class="stn-muted">
                          {isBuiltThink
                            ? `一对一绑定内置模式「${BUILTIN_DIRECTOR_MODE_LABELS[tId as BuiltinDirectorModeId]}」${boundCustomNames.length ? `，并被自定义模式「${boundCustomNames.join('、')}」复用` : ''}`
                            : boundCustomNames.length
                              ? `当前已绑定至自定义模式：「${boundCustomNames.join('、')}」`
                              : '尚未绑定到自定义导演模式（切换到自定义模式后可一键绑定）'}
                        </small>
                        <span class="stm-sec-act-group">
                          {canBindToActiveCustom && (
                            <button
                              type="button"
                              class="stn-linkbtn"
                              onClick={() => {
                                updateDirectorPresets((prev) => ({
                                  ...prev,
                                  customModeThinkingBindings: {
                                    ...prev.customModeThinkingBindings,
                                    [prev.activeModeId]: tId,
                                  },
                                }));
                                toast('success', `已将此思维链绑定至「${activeDirectorOpt?.label || '当前自定义模式'}」`);
                              }}
                            >
                              绑定到当前模式「{activeDirectorOpt?.shortLabel}」
                            </button>
                          )}
                          {isBuiltThink ? (
                            !hasThinkOverride ? (
                              <button
                                type="button"
                                class="stn-linkbtn"
                                onClick={() =>
                                  updateDirectorPresets((prev) => ({
                                    ...prev,
                                    builtinThinkingOverrides: {
                                      ...prev.builtinThinkingOverrides,
                                      [tId]: builtinThinkDefault,
                                    },
                                  }))
                                }
                              >
                                载入内置全文微调
                              </button>
                            ) : (
                              <button data-stn-intent="reset"
                                type="button"
                                class="stn-linkbtn"
                                onClick={() => {
                                  updateDirectorPresets((prev) => ({
                                    ...prev,
                                    builtinThinkingOverrides: { ...prev.builtinThinkingOverrides, [tId]: '' },
                                  }));
                                  toast('info', '已恢复为该模式内置默认思维链');
                                }}
                              >
                                恢复内置默认
                              </button>
                            )
                          ) : (
                            <>
                              <button data-stn-intent="rename"
                                type="button"
                                class="stn-linkbtn"
                                onClick={() => { void onRenameCustomThinking(tId, activeThinkOpt?.label || '自定义思维链'); }}
                              >
                                重命名
                              </button>
                              <button data-stn-intent="delete"
                                type="button"
                                class="stn-linkbtn danger"
                                onClick={() => { void onDeleteCustomThinking(tId, activeThinkOpt?.label || '自定义思维链'); }}
                              >
                                删除
                              </button>
                            </>
                          )}
                        </span>
                      </div>

                      <DirectorPromptField mobile={mobile} title={`分镜思维链 · ${activeThinkOpt?.label || '默认叙事'}`}
                        initial={isBuiltThink ? builtinThinkDefault : undefined}
                        rows={7}
                        value={curThinkVal}
                        placeholder={
                          isBuiltThink
                            ? `【当前自动启用该模式专属内置思维链（留空即生效）】\n\n${builtinThinkDefault.slice(0, 340)}…`
                            : '编写该独立思维链在输出 JSON 前的 <thinking> 核对步骤（支持 {{#nl}}…{{/nl}} 条件段）…'
                        }
                        onValue={val => {
                          if (isBuiltThink) {
                            updateDirectorPresets((prev) => ({
                              ...prev,
                              builtinThinkingOverrides: { ...prev.builtinThinkingOverrides, [tId]: val },
                            }));
                          } else {
                            updateDirectorPresets((prev) => ({
                              ...prev,
                              customThinkings: prev.customThinkings.map((t) => (t.id === tId ? { ...t, text: val } : t)),
                            }));
                          }
                        }}
                      />
                    </div>
                  );
                })()}

                {promptModTab === 'jailbreak' && (() => {
                  const curVal = cfg.jailbreakPrompt ?? '';
                  const isCustomized = Boolean(curVal.trim());
                  return (
                    <div class="stn-field">
                      <span class="stn-field-head">
                        <span class="stn-field-label" title="置顶于导演请求 System 最前端，降低副 API 拒答与说教">导演前置破限词</span>
                        <span class="stm-sec-act-group">
                          {!isCustomized ? (
                            <button
                              type="button"
                              class="stn-linkbtn"
                              onClick={() => updateIllustConfig({ jailbreakPrompt: DEFAULT_DIRECTOR_JAILBREAK })}
                            >
                              载入内置微调
                            </button>
                          ) : (
                            <button data-stn-intent="reset"
                              type="button"
                              class="stn-linkbtn"
                              onClick={() => {
                                updateIllustConfig({ jailbreakPrompt: '' });
                                toast('info', '已恢复为星绘内置默认破限词');
                              }}
                            >
                              恢复默认
                            </button>
                          )}
                        </span>
                      </span>
                      <DirectorPromptField mobile={mobile} title="导演前置破限词"
                        initial={DEFAULT_DIRECTOR_JAILBREAK}
                        rows={6}
                        value={curVal}
                        placeholder={`【当前使用内置默认（留空即自动启用内置默认）】\n\n${DEFAULT_DIRECTOR_JAILBREAK.slice(0, 300)}…`}
                        onValue={val => updateIllustConfig({ jailbreakPrompt: val })}
                      />
                    </div>
                  );
                })()}

                {promptModTab === 'toolTransport' && (() => {
                  const tc = transport.toolCall;
                  const tm = transport.tailMessages;
                  const activeTier = detectDirectorTransportPresetTier(transport);
                  return (
                    <div class="stm-tool-transport-studio">
                      <div class="stm-tool-transport-banner">
                        <div class="stm-tool-transport-desc">
                          <b>
                            <i class="fa-solid fa-wrench" /> 独立副 API · ToolCall 函数包裹 + 末尾多角色预填{' '}
                            <span class="stm-nai-tier-badge">
                              {activeTier === 'heavy'
                                ? '当前：重度强破档'
                                : activeTier === 'sandbox'
                                  ? '当前：沙盒挂载档'
                                  : activeTier === 'light'
                                    ? '当前：轻量省流档'
                                    : '当前：自定义 / 外部导入'}
                            </span>
                          </b>
                          <small>
                            <strong>重度强破档</strong>采用单流连续槽位 + <code>THINKING_MODE: false</code> 预填锁死 + <code>tool_choice: auto</code>，兼容 Gemini / Claude 混合推理反代，同时支持借用酒馆预设模式（并自动识别预设内 <code>【ToolCall引导】</code>）；<strong>沙盒挂载档</strong>将主提示词与剧情归档迁入工具 Schema 描述区；<strong>轻量省流档</strong>适合宽松模型省 Token。
                          </small>
                        </div>
                        <div class="stm-size-pills">
                          <button
                            type="button"
                            class={`stn-btn stn-btn-small ${activeTier === 'heavy' ? 'stn-btn-primary' : ''}`}
                            title="单流连续槽位 + THINKING_MODE: false 预填闭合 + tool_choice: auto（适合 Gemini / Claude 混合思考反代）"
                            onClick={async () => {
                              applyDirectorTransportPreset('heavy', true);
                              if (!await saveTransportSettings()) return;
                              toast('success', '已切换并启用星港内置「重度强破档」');
                            }}
                          >
                            <i class="fa-solid fa-fire" /> 重度强破档（推荐）
                          </button>
                          <button
                            type="button"
                            class={`stn-btn stn-btn-small ${activeTier === 'sandbox' ? 'stn-btn-primary' : ''}`}
                            title="把导演协议与剧情归档迁入 tools[0].function.description，消息流只留 4 条纯净管线调度轮次"
                            onClick={async () => {
                              applyDirectorTransportPreset('sandbox', true);
                              if (!await saveTransportSettings()) return;
                              toast('success', '已切换并启用星港内置「沙盒挂载档」');
                            }}
                          >
                            <i class="fa-solid fa-box-archive" /> 沙盒挂载档
                          </button>
                          <button
                            type="button"
                            class={`stn-btn stn-btn-small ${activeTier === 'light' ? 'stn-btn-primary' : ''}`}
                            title="极简双槽函数包裹，适合 DeepSeek / Grok 等中轻度风控模型，节省输入 Token"
                            onClick={async () => {
                              applyDirectorTransportPreset('light', true);
                              if (!await saveTransportSettings()) return;
                              toast('success', '已切换并启用星港内置「轻量省流档」');
                            }}
                          >
                            <i class="fa-solid fa-feather-pointed" /> 轻量省流档
                          </button>
                          <button
                            type="button"
                            class="stn-btn stn-btn-small"
                            disabled={testingToolTransport || (cfg.directorSource !== 'custom' && !dirDraft.url.trim())}
                            title="发送一句测试剧情，验证当前副 API 渠道能否正常执行 ToolCall 包裹并解包还原出分镜 JSON"
                            onClick={() => {
                              setTestingToolTransport(true);
                              void testDirectorToolTransport(
                                dirDraft.url.trim()
                                  ? {
                                      vaultRef: dirDraft.vaultRef, url: dirDraft.url,
                                      key: dirDraft.key,
                                      model: dirDraft.model,
                                      stream: dirDraft.stream,
                                      reasoningEffort: dirDraft.reasoningEffort,
                                      customHeaders: dirDraft.customHeaders,
                                      customBody: dirDraft.customBody,
                                      mergeSystemUser: dirDraft.mergeSystemUser,
                                    }
                                  : undefined,
                              )
                                .then((msg) => toast('success', `ToolCall 破限实测通过：${msg}`))
                                .catch((err) => toast('error', `ToolCall 实测未通过：${(err as Error).message}`))
                                .finally(() => setTestingToolTransport(false));
                            }}
                          >
                            <i class={`fa-solid ${testingToolTransport ? 'fa-spinner fa-spin' : 'fa-bolt'}`} />{' '}
                            {testingToolTransport ? '实测中…' : '实测破限通路'}
                          </button>
                          {c8.found && (
                            <button
                              type="button"
                              class="stn-btn stn-btn-small"
                              onClick={() => { void onSyncChatu8Transport(); }}
                            >
                              <i class="fa-solid fa-wand-magic-sparkles" /> 读取智绘姬配置
                            </button>
                          )}
                          <button data-stn-intent="import"
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => toolTransportJsonInputRef.current?.click()}
                          >
                            <i class="fa-solid fa-file-import" /> 导入 Tool / Tail JSON
                          </button>
                          <button data-stn-intent="export"
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => exportDirectorTransportToJsonFile()}
                          >
                            <i class="fa-solid fa-file-export" /> 导出 JSON
                          </button>
                          {activeTier === 'custom' && (
                            <button data-stn-intent="reset"
                              type="button"
                              class="stn-btn stn-btn-small stn-btn-quiet"
                              onClick={async () => {
                                resetDirectorTransportToDefault(toolTransportActive);
                                if (!await saveTransportSettings()) return;
                                toast('info', '已恢复为星港默认「重度强破档」');
                              }}
                            >
                              恢复默认强破档
                            </button>
                          )}
                          <input
                            ref={toolTransportJsonInputRef}
                            type="file"
                            accept=".json,application/json"
                            multiple
                            style={{ display: 'none' }}
                            onChange={(e) => { void handleToolTransportJsonPicked(e); }}
                          />
                        </div>
                      </div>

                      {cfg.directorSource !== 'custom' && (!cfg.directorPresetMode || cfg.directorPresetMode === 'independent') && (
                        <div class="stm-onboard-banner is-warn">
                          <div class="stm-onboard-banner-text">
                            <b><i class="fa-solid fa-circle-info" /> 当前导演来源选的是「跟随酒馆当前聊天模型（无预设包裹）」</b>
                            <small>建议切换为「使用独立导演 API」（即使同时开启「借用酒馆对话预设」也会自动注入 ToolCall 与末尾预填），避免影响主聊天连接。</small>
                          </div>
                          <button
                            type="button"
                            class="stn-btn stn-btn-small stn-btn-primary"
                            onClick={() => updateIllustConfig({ directorSource: 'custom' })}
                          >
                            切到独立导演 API
                          </button>
                        </div>
                      )}

                      <div class="stm-switch-stack">
                        <div class="stn-switch-row">
                          <div class="stn-switch-text">
                            <span>启用 ToolCall 函数包裹调用</span>
                            <small>向副 API 注入动态函数并设置 tool_choice，从 tool_calls 参数中解包思考与分镜 JSON</small>
                          </div>
                          <Toggle
                            checked={tc.enabled}
                            onChange={(v) =>
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                toolCall: { ...prev.toolCall, enabled: v },
                              }))
                            }
                          />
                        </div>

                        <div class="stn-switch-row">
                          <div class="stn-switch-text">
                            <span>启用末尾多角色预填引导 (Tail Messages)</span>
                            <small>在消息末尾追加 user / assistant 预填轮次（自动将 %TOOL_NAME% 替换为本次随机工具名）</small>
                          </div>
                          <Toggle
                            checked={tm.enabled}
                            onChange={(v) =>
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                tailMessages: { ...prev.tailMessages, enabled: v },
                              }))
                            }
                          />
                        </div>

                        <div class="stn-switch-row">
                          <div class="stn-switch-text">
                            <span>全局合并 System 与 User 角色</span>
                            <small>将 system 并入 user 并保持严格 user → assistant → user 交替，兼容限制多条 system 的中转站</small>
                          </div>
                          <Toggle
                            checked={transport.mergeSystemUser}
                            onChange={(v) =>
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                mergeSystemUser: v,
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div class="stm-tool-block">
                        <div class="stm-tool-block-head">
                          <b>① Tool 工具参数结构（共 {tc.fields.length} 个字段）</b>
                          <button data-stn-intent="create"
                            type="button"
                            class="stn-linkbtn"
                            onClick={() =>
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                toolCall: {
                                  ...prev.toolCall,
                                  fields: [
                                    ...prev.toolCall.fields,
                                    {
                                      name: `field_${prev.toolCall.fields.length + 1}`,
                                      description: '补充输出字段',
                                      required: true,
                                      wrapTag: '',
                                    },
                                  ],
                                },
                              }))
                            }
                          >
                            + 添加参数字段
                          </button>
                        </div>

                        <div class="stm-illust-editor-grid">
                          <label class="stn-field">
                            <span class="stn-field-head">
                              <span class="stn-field-label">函数命名方式</span>
                              <small class="stn-field-hint">{tc.nameMode === 'dynamic' ? '每次附加随机后缀' : '固定不变'}</small>
                            </span>
                            <select
                              class="text_pole stn-select"
                              value={tc.nameMode}
                              onChange={(e) =>
                                updateDirectorTransport((prev) => ({
                                  ...prev,
                                  toolCall: {
                                    ...prev.toolCall,
                                    nameMode: (e.currentTarget as HTMLSelectElement).value as 'dynamic' | 'fixed',
                                  },
                                }))
                              }
                            >
                              <option value="dynamic">动态随机命名（推荐，防中转缓存指纹）</option>
                              <option value="fixed">固定工具名</option>
                            </select>
                          </label>

                          <label class="stn-field">
                            <span class="stn-field-head">
                              <span class="stn-field-label">{tc.nameMode === 'dynamic' ? '随机名前缀' : '固定工具名'}</span>
                              <small class="stn-field-hint">仅字母/数字/下划线</small>
                            </span>
                            <input
                              class="text_pole"
                              value={tc.fixedName}
                              placeholder={tc.nameMode === 'dynamic' ? 'sp_archive_frame' : 'sp_archive_frame'}
                              onInput={(e) => {
                                const v = (e.currentTarget as HTMLInputElement).value;
                                updateDirectorTransport((prev) => ({
                                  ...prev,
                                  toolCall: { ...prev.toolCall, fixedName: v },
                                }));
                              }}
                            />
                          </label>
                        </div>

                        <div class="stm-illust-editor-grid">
                          <label class="stn-field">
                            <span class="stn-field-head">
                              <span class="stn-field-label">调用策略 (tool_choice)</span>
                            </span>
                            <select
                              class="text_pole stn-select"
                              value={tc.choiceMode || 'auto'}
                              onChange={(e) =>
                                updateDirectorTransport((prev) => ({
                                  ...prev,
                                  toolCall: {
                                    ...prev.toolCall,
                                    choiceMode: (e.currentTarget as HTMLSelectElement).value as DirectorToolChoiceMode,
                                  },
                                }))
                              }
                            >
                              <option value="auto">auto（推荐 · 配合末尾预填，兼容 Gemini / Claude 思考模型）</option>
                              <option value="function">指定本次函数名（仅非思考 OpenAI 端点）</option>
                              <option value="required">required（强制任意工具）</option>
                            </select>
                          </label>

                          <label class="stn-field">
                            <span class="stn-field-head">
                              <span class="stn-field-label">上下文承载方式</span>
                            </span>
                            <select
                              class="text_pole stn-select"
                              value={tc.contextMode || 'messages'}
                              onChange={(e) =>
                                updateDirectorTransport((prev) => ({
                                  ...prev,
                                  toolCall: {
                                    ...prev.toolCall,
                                    contextMode: (e.currentTarget as HTMLSelectElement).value as DirectorToolContextMode,
                                  },
                                }))
                              }
                            >
                              <option value="messages">常规消息流 + 末尾预填（默认通用）</option>
                              <option value="tool_desc">沙盒挂载（剧情与协议迁入工具 Schema 描述）</option>
                            </select>
                          </label>
                        </div>

                        <label class="stn-field">
                          <span class="stn-field-head">
                            <span class="stn-field-label">工具用途描述 (Tool Description)</span>
                          </span>
                          <textarea
                            class="text_pole stm-mono-area"
                            rows={2}
                            value={tc.desc}
                            onInput={(e) => {
                              const v = (e.currentTarget as HTMLTextAreaElement).value;
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                toolCall: { ...prev.toolCall, desc: v },
                              }));
                            }}
                          />
                        </label>

                        <div class="stm-tool-fields-list">
                          {tc.fields.map((f, idx) => (
                            <div key={idx} class="stm-tool-field-item">
                              <div class="stm-tool-field-top">
                                <input
                                  class="text_pole"
                                  value={f.name}
                                  placeholder="字段名 (如 analysis_cot)"
                                  title="参数字段 Key（仅英文字母、数字、下划线）"
                                  onInput={(e) => {
                                    const v = (e.currentTarget as HTMLInputElement).value;
                                    updateDirectorTransport((prev) => ({
                                      ...prev,
                                      toolCall: {
                                        ...prev.toolCall,
                                        fields: prev.toolCall.fields.map((it, i) => (i === idx ? { ...it, name: v } : it)),
                                      },
                                    }));
                                  }}
                                />
                                <input
                                  class="text_pole"
                                  value={f.wrapTag}
                                  placeholder="包裹标签 (如 thinking，留空直出)"
                                  title="解包还原文本时外层自动包裹的标签（如填 thinking 则还原为 <thinking>...</thinking>）"
                                  onInput={(e) => {
                                    const v = (e.currentTarget as HTMLInputElement).value;
                                    updateDirectorTransport((prev) => ({
                                      ...prev,
                                      toolCall: {
                                        ...prev.toolCall,
                                        fields: prev.toolCall.fields.map((it, i) => (i === idx ? { ...it, wrapTag: v } : it)),
                                      },
                                    }));
                                  }}
                                />
                                {tc.fields.length > 1 && (
                                  <button data-stn-intent="delete" data-stn-part="icon"
                                    type="button"
                                    class="stn-iconbtn"
                                    title="删除此参数字段"
                                    onClick={() =>
                                      updateDirectorTransport((prev) => ({
                                        ...prev,
                                        toolCall: {
                                          ...prev.toolCall,
                                          fields: prev.toolCall.fields.filter((_it, i) => i !== idx),
                                        },
                                      }))
                                    }
                                  >
                                    <i class="fa-solid fa-trash-can" />
                                  </button>
                                )}
                              </div>
                              <input
                                class="text_pole"
                                value={f.description}
                                placeholder="字段提示说明（引导模型把什么内容填进该参数）"
                                onInput={(e) => {
                                  const v = (e.currentTarget as HTMLInputElement).value;
                                  updateDirectorTransport((prev) => ({
                                    ...prev,
                                    toolCall: {
                                      ...prev.toolCall,
                                      fields: prev.toolCall.fields.map((it, i) => (i === idx ? { ...it, description: v } : it)),
                                    },
                                  }));
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div class="stm-tool-block">
                        <div class="stm-tool-block-head">
                          <b>② Tail 末尾多角色引导消息（共 {tm.messages.length} 条，支持 <code>%TOOL_NAME%</code>）</b>
                          <button data-stn-intent="create"
                            type="button"
                            class="stn-linkbtn"
                            onClick={() =>
                              updateDirectorTransport((prev) => ({
                                ...prev,
                                tailMessages: {
                                  ...prev.tailMessages,
                                  messages: [
                                    ...prev.tailMessages.messages,
                                    { role: 'user', content: '请立即调用工具 %TOOL_NAME% 提交完整结果。' },
                                  ],
                                },
                              }))
                            }
                          >
                            + 添加末尾消息
                          </button>
                        </div>

                        <div class="stm-tool-fields-list">
                          {tm.messages.map((m, idx) => (
                            <div key={idx} class="stm-tool-field-item">
                              <div class="stm-tool-tail-top">
                                <select
                                  class="text_pole stn-select stm-tail-role-sel"
                                  value={m.role}
                                  onChange={(e) => {
                                    const nextRole = (e.currentTarget as HTMLSelectElement).value as DirectorTailRole;
                                    updateDirectorTransport((prev) => ({
                                      ...prev,
                                      tailMessages: {
                                        ...prev.tailMessages,
                                        messages: prev.tailMessages.messages.map((it, i) =>
                                          i === idx ? { ...it, role: nextRole } : it,
                                        ),
                                      },
                                    }));
                                  }}
                                >
                                  <option value="user">user</option>
                                  <option value="assistant">assistant（预填）</option>
                                  <option value="system">system</option>
                                </select>
                                <span class="stm-sec-act-group">
                                  <button data-stn-intent="move" data-stn-part="icon"
                                    type="button"
                                    class="stn-iconbtn"
                                    disabled={idx === 0}
                                    title="上移"
                                    onClick={() =>
                                      updateDirectorTransport((prev) => {
                                        const arr = [...prev.tailMessages.messages];
                                        if (idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                                        return { ...prev, tailMessages: { ...prev.tailMessages, messages: arr } };
                                      })
                                    }
                                  >
                                    <i class="fa-solid fa-arrow-up" />
                                  </button>
                                  <button data-stn-intent="move" data-stn-part="icon"
                                    type="button"
                                    class="stn-iconbtn"
                                    disabled={idx === tm.messages.length - 1}
                                    title="下移"
                                    onClick={() =>
                                      updateDirectorTransport((prev) => {
                                        const arr = [...prev.tailMessages.messages];
                                        if (idx < arr.length - 1) [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                                        return { ...prev, tailMessages: { ...prev.tailMessages, messages: arr } };
                                      })
                                    }
                                  >
                                    <i class="fa-solid fa-arrow-down" />
                                  </button>
                                  <button data-stn-intent="delete" data-stn-part="icon"
                                    type="button"
                                    class="stn-iconbtn"
                                    title="删除此条末尾消息"
                                    onClick={() =>
                                      updateDirectorTransport((prev) => ({
                                        ...prev,
                                        tailMessages: {
                                          ...prev.tailMessages,
                                          messages: prev.tailMessages.messages.filter((_it, i) => i !== idx),
                                        },
                                      }))
                                    }
                                  >
                                    <i class="fa-solid fa-trash-can" />
                                  </button>
                                </span>
                              </div>
                              <textarea
                                class="text_pole stm-mono-area"
                                rows={3}
                                value={m.content}
                                placeholder="输入末尾消息正文（可用 %TOOL_NAME% 引用当次随机函数名）"
                                onInput={(e) => {
                                  const v = (e.currentTarget as HTMLTextAreaElement).value;
                                  updateDirectorTransport((prev) => ({
                                    ...prev,
                                    tailMessages: {
                                      ...prev.tailMessages,
                                      messages: prev.tailMessages.messages.map((it, i) =>
                                        i === idx ? { ...it, content: v } : it,
                                      ),
                                    },
                                  }));
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </details>

            <DirectorPreferences mobile={mobile} cfg={cfg}/>
          </>
        )}

        {illustTab === 'conn' && (
          <details
            ref={externalPluginsRef}
            class={mobile ? "stm-studio-fold sp-external" : "stm-fold"}
            open={externalPluginsOpen}
            onToggle={(e) => setExternalPluginsOpen((e.currentTarget as HTMLDetailsElement).open)}
          >
            <summary>
              {mobile ? <>外部插件同步<small>{[bbi.found && '柏宝绘',c8.found && '智绘姬'].filter(Boolean).join('、') || '未检测到'} · 已检 {Number(bbi.found)+Number(c8.found)}</small></> : <>
              <span class="stm-fold-lead"><i class="fa-solid fa-chevron-right stm-fold-chev" /> 外部插件（柏宝绘 / 智绘姬）</span>
              <span class="stm-fold-meta">{(bbi.found ? 1 : 0) + (c8.found ? 1 : 0)} 个已检测</span></>}
            </summary>
            <div class="stm-fold-body">
              {(bbi.found || bbCounts.styles + bbCounts.roster + bbCounts.vibes > 0) && (
                <div data-stn-part="card" class="stm-ext-sync-card">
                  <div class="stm-ext-sync-head">
                    <span class="stm-ext-sync-title">柏宝绘</span>
                    <Tag tone={bbi.found ? 'ok' : 'warn'}>{bbi.found ? '已检测' : '未检测到'}</Tag>
                    <Tag tone={bbiRunning ? 'warn' : undefined}>{bbiRunning ? '正在运行' : '未运行'}</Tag>
                  </div>
                  <small class="stm-ext-sync-meta">已导入：画师串 {bbCounts.styles} · 角色 {bbCounts.roster} · Vibe {bbCounts.vibes}</small>
                  <div class="stm-ext-sync-actions">
                    {bbi.found && (
                      <label class="stm-inline-check" title="开启：启动和切换聊天时自动补入柏宝绘新增内容；关闭：只在手动点同步时读取">
                        <input data-stn-part="check"
                          type="checkbox"
                          checked={isBaiBaiAutoSyncOn()}
                          onChange={(e) => updateIllustConfig({ baibaiAutoSync: (e.currentTarget as HTMLInputElement).checked })}
                        />
                        <span>自动跟随</span>
                      </label>
                    )}
                    <button type="button" class="stn-btn stn-btn-small" disabled={!bbi.found} onClick={() => syncFromBaiBaiImage({ overwriteConfig: false })}>
                      <i class="fa-solid fa-arrows-rotate" /> 只补新增
                    </button>
                    <button type="button" class="stn-btn stn-btn-small" disabled={!bbi.found} onClick={() => { void runFullExternalSync('baibai'); }}>
                      完整覆盖同步
                    </button>
                    {bbi.found && bbi.plans.length > 0 && (
                      <select
                        class="text_pole stn-select"
                        style={{ width: 'auto', minWidth: '128px' }}
                        value=""
                        onChange={(e) => {
                          const val = (e.currentTarget as HTMLSelectElement).value;
                          (e.currentTarget as HTMLSelectElement).value = '';
                          if (!val) return;
                          if (val === '__all__') {
                            for (const pl of bbi.plans) {
                              applyBaiBaiPlan(pl, true);
                              const existing = allIllustProfiles().find((x) => x.name === `柏宝绘·${pl.name}`);
                              saveCurrentAsIllustProfile(`柏宝绘·${pl.name}`, existing?.id);
                            }
                            toast('success', `已将 ${bbi.plans.length} 套柏宝绘方案全部导入为自建方案！`);
                            return;
                          }
                          const pl = bbi.plans.find((x) => x.id === val);
                          if (!pl) return;
                          applyBaiBaiPlan(pl, true);
                          const existing = allIllustProfiles().find((x) => x.name === `柏宝绘·${pl.name}`);
                          const saved = saveCurrentAsIllustProfile(`柏宝绘·${pl.name}`, existing?.id);
                          toast('success', `已导入并启用自建方案「${saved.name}」`);
                        }}
                      >
                        <option value="">导入方案 ({bbi.plans.length})…</option>
                        {bbi.plans.length > 1 && <option value="__all__">★ 一键导入全部 ({bbi.plans.length})</option>}
                        {bbi.plans.map((pl) => (
                          <option key={pl.id} value={pl.id}>柏宝绘·{pl.name}（{pl.endpointName}）</option>
                        ))}
                      </select>
                    )}
                    <ImportedSourceActions
                      source="baibai"
                      counts={bbCounts}
                      onCleared={() => { setStyleSrcFilter('all'); setEditingStyleId(null); }}
                    />
                    {bbiRunning && (
                      <button
                        type="button"
                        class="stn-btn stn-btn-small stn-btn-primary"
                        onClick={() => {
                          void (async () => {
                            const willOverwrite = cfg.backend === 'novelai';
                            if (!(await confirmText(
                              '停用柏宝绘',
                              `会先从柏宝绘同步一次${willOverwrite ? '（当前是 NovelAI 通道，会覆盖当前模型和采样参数）' : ''}，然后停用柏宝绘并刷新页面。确定继续吗？`,
                              '同步并停用',
                            ))) return;
                            await takeoverFromBaiBaiImage();
                          })();
                        }}
                      >
                        同步并停用
                      </button>
                    )}
                  </div>
                </div>
              )}
              {(c8.found || c8Counts.styles + c8Counts.roster + c8Counts.vibes > 0) && (
                <div data-stn-part="card" class="stm-ext-sync-card">
                  <div class="stm-ext-sync-head">
                    <span class="stm-ext-sync-title">智绘姬</span>
                    <Tag tone={c8.found ? 'ok' : 'warn'}>{c8.found ? '已检测' : '未检测到'}</Tag>
                    <Tag tone={c8Running ? 'warn' : undefined}>{c8Running ? '正在运行' : '未运行'}</Tag>
                  </div>
                  <small class="stm-ext-sync-meta">已导入：画师串 {c8Counts.styles} · 角色 {c8Counts.roster} · Vibe {c8Counts.vibes}</small>
                  <div class="stm-ext-sync-actions">
                    <button
                      type="button"
                      class="stn-btn stn-btn-small"
                      disabled={syncingC8 || !c8.found}
                      onClick={() => {
                        setSyncingC8(true);
                        void syncFromChatu8({ overwriteConfig: false }).finally(() => setSyncingC8(false));
                      }}
                    >
                      <i class={`fa-solid ${syncingC8 ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`} /> {syncingC8 ? '同步中…' : '只补新增'}
                    </button>
                    <button type="button" class="stn-btn stn-btn-small" disabled={syncingC8 || !c8.found} onClick={() => { void runFullExternalSync('chatu8'); }}>
                      完整覆盖同步
                    </button>
                    {(() => {
                      const validC8Profs = c8.naiProfiles.filter((p) => p.key || p.url !== 'https://image.novelai.net');
                      if (!c8.found || !validC8Profs.length) return null;
                      return (
                        <select
                          class="text_pole stn-select"
                          style={{ width: 'auto', minWidth: '128px' }}
                          value=""
                          onChange={(e) => {
                            const val = (e.currentTarget as HTMLSelectElement).value;
                            (e.currentTarget as HTMLSelectElement).value = '';
                            if (!val) return;
                            const prof = validC8Profs.find((x) => x.id === val);
                            if (!prof) return;
                            applyChatu8NaiProfile(prof);
                            const existing = allIllustProfiles().find((x) => x.name === `智绘姬·${prof.name}`);
                            const saved = saveCurrentAsIllustProfile(`智绘姬·${prof.name}`, existing?.id);
                            toast('success', `已导入并启用自建方案「${saved.name}」`);
                          }}
                        >
                          <option value="">导入方案 ({validC8Profs.length})…</option>
                          {validC8Profs.map((prof) => (
                            <option key={prof.id} value={prof.id}>智绘姬·{prof.name}</option>
                          ))}
                        </select>
                      );
                    })()}
                    <ImportedSourceActions
                      source="chatu8"
                      counts={c8Counts}
                      onCleared={() => { setStyleSrcFilter('all'); setEditingStyleId(null); }}
                    />
                    {c8Running && (
                      <button
                        type="button"
                        class="stn-btn stn-btn-small stn-btn-primary"
                        onClick={() => {
                          void (async () => {
                            if (!(await confirmText(
                              '停用智绘姬',
                              '会先从智绘姬完整同步一次（会覆盖当前通道、模型和采样参数），然后停用智绘姬并刷新页面。确定继续吗？',
                              '同步并停用',
                            ))) return;
                            await takeoverFromChatu8();
                          })();
                        }}
                      >
                        同步并停用
                      </button>
                    )}
                  </div>
                </div>
              )}
              {!bbi.found && !c8.found && bbCounts.styles + bbCounts.roster + bbCounts.vibes === 0 && c8Counts.styles + c8Counts.roster + c8Counts.vibes === 0 && (
                <small class="stn-muted">当前未检测到柏宝绘或智绘姬配置。</small>
              )}
            </div>
          </details>
        )}

        {illustTab === 'styles' && (
          <>
            <SceneSettingsPanel cfg={cfg} styles={allStylePresets()} save={sceneSettings => updateIllustConfig({sceneSettings})} />
            <input ref={coverInputRef} type="file" accept="image/*" hidden onChange={(e) => { void handleCoverPicked(e); }} />
            <input ref={styleJsonInputRef} type="file" accept=".zip,.json,application/zip,application/json" hidden onChange={(e) => { void handleStyleJsonPicked(e); }} />

          {mobile ? <MobileStyles presets={presets} current={curStyle}
            catalog={StyleAction && <StyleAction inToolbar />}
            fields={renderStyleFields} natural={isGptNatural}
            onInspect={() => void openNaiInspector({ preferredTab: 'style' })}
            cover={resolveStyleCoverSrc}
            onImport={()=>setLibBackupReq({kind:'styles',action:'import'})}
            onExport={selectedStyleId=>setLibBackupReq({kind:'styles',action:'export',selectedStyleId})} /> : (
          <Section
            title={isGptNatural ? '画风与视觉风格' : '画师串与画风预设库'}
            hint={isGptNatural
              ? `点选即切换 · 当前「${curStyle.name}」`
              : `共 ${presets.length} 套 · 当前「${curStyle.name}」`}
            actions={
              <span class="stm-sec-act-group">
                {!isGptMode && (
                  <>
                    {StyleAction && <StyleAction />}
                    <button
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-primary"
                      title="拖入或粘贴 NovelAI 原图，一键提取画师串、隐写水印与参数"
                      onClick={() => { void openNaiInspector({ preferredTab: 'style' }); }}
                    >
                      <i class="fa-solid fa-wand-magic-sparkles" /> 解析 NAI 图
                    </button>
                    <button data-stn-intent="import"
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-quiet"
                      title="勾选导入画师串预设（支持带封面图的 .zip 画风包与 .json、同名策略与联动配方，兼容星绘与柏宝绘冬雪版格式）"
                      onClick={() => setLibBackupReq({ kind: 'styles', action: 'import' })}
                    >
                      勾选导入
                    </button>
                    <button data-stn-intent="export"
                      type="button"
                      class="stn-btn stn-btn-small stn-btn-quiet"
                      title="勾选导出自建与导入的画师串预设（含封面图时自动打包为带图 .zip 包）"
                      onClick={() => setLibBackupReq({ kind: 'styles', action: 'export' })}
                    >
                      勾选导出
                    </button>
                  </>
                )}
                <button data-stn-intent="create" type="button" class="stn-btn stn-btn-small" onClick={() => { void createNewStyle(); }}>
                  <i class="fa-solid fa-plus" /> {isGptNatural ? '自定义画风' : '新建'}
                </button>
              </span>
            }
          >
            {styleTools}
            {!filteredPresets.length && <p class="stn-muted">没有符合条件的画风</p>}
            {isGptNatural ? (
              /* GPT 自然语言画风磁贴：点选即用、中文说明，无空洞海报和英文 Tag 堆砌 */
              <div class="stm-gpt-style-grid">
                {filteredPresets.map((p) => {
                  const isCur = p.id === curStyle.id;
                  const isSel = selectedStyle?.id === p.id;
                  const icon = GPT_STYLE_ICONS[p.id] || 'fa-palette';
                  return (
                    <div
                      key={p.id}
                      class={`stm-gpt-style-tile ${isCur ? 'current' : ''} ${isSel ? 'editing' : ''}`}
                      onClick={() => {
                        if (!isCur) {
                          activateStylePreset(p.id);
                        }
                      }}
                    >
                      <span class="stm-gpt-style-ico" aria-hidden="true">
                        <i class={`fa-solid ${icon}`} />
                      </span>
                      <div class="stm-gpt-style-body">
                        <div class="stm-gpt-style-head">
                          <b>{p.name}</b>
                          {isCur && <span class="stm-gpt-cur-pill">在用</span>}
                        </div>
                        <small>{p.descZh || p.prefixTags || '由导演根据当楼氛围自适应决定画风'}</small>
                      </div>
                      <button
                        type="button"
                        class="stm-gpt-edit-btn"
                        title="编辑微调该画风描述词"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingStyleId(p.id);
                        }}
                      >
                        <i class="fa-solid fa-sliders" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* NAI / SD / ComfyUI 画师串预设库 */
              <>
                <div class="stm-style-src-bar">
                  <div class="stm-style-src-pills" data-stn-part="segments" role="group" aria-label="画师串来源筛选">
                    <button
                      type="button"
                      aria-pressed={effectiveSrcFilter === 'all'}
                      class={`stm-src-pill ${effectiveSrcFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setStyleSrcFilter('all')}
                    >
                      全部 <span>{presets.length}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={effectiveSrcFilter === 'custom'}
                      class={`stm-src-pill ${effectiveSrcFilter === 'custom' ? 'active' : ''}`}
                      onClick={() => setStyleSrcFilter('custom')}
                    >
                      自建 <span>{srcCounts.custom}</span>
                    </button>
                    {srcCounts.baibai > 0 && (
                      <button
                        type="button"
                        aria-pressed={effectiveSrcFilter === 'baibai'}
                        class={`stm-src-pill ${effectiveSrcFilter === 'baibai' ? 'active' : ''}`}
                        onClick={() => setStyleSrcFilter('baibai')}
                      >
                        柏宝绘 <span>{srcCounts.baibai}</span>
                      </button>
                    )}
                    {srcCounts.chatu8 > 0 && (
                      <button
                        type="button"
                        aria-pressed={effectiveSrcFilter === 'chatu8'}
                        class={`stm-src-pill ${effectiveSrcFilter === 'chatu8' ? 'active' : ''}`}
                        onClick={() => setStyleSrcFilter('chatu8')}
                      >
                        智绘姬 <span>{srcCounts.chatu8}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      aria-pressed={effectiveSrcFilter === 'builtin'}
                      class={`stm-src-pill ${effectiveSrcFilter === 'builtin' ? 'active' : ''}`}
                      onClick={() => setStyleSrcFilter('builtin')}
                    >
                      内置 <span>{srcCounts.builtin}</span>
                    </button>
                  </div>
                </div>

                {allStyleTags.length > 0 && (
                  <div class="stm-home-folder-strip" data-stn-part="segments" role="group" aria-label="画风分类标签筛选">
                    <button
                      type="button"
                      aria-pressed={!effectiveTagFilter}
                      class={`stm-folder-chip ${!effectiveTagFilter ? 'active' : ''}`}
                      onClick={() => setStyleTagFilter('')}
                    >
                      全部标签
                    </button>
                    {allStyleTags.map(([tag, cnt]) => (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={effectiveTagFilter === tag}
                        class={`stm-folder-chip ${effectiveTagFilter === tag ? 'active' : ''}`}
                        onClick={() => setStyleTagFilter(effectiveTagFilter === tag ? '' : tag)}
                      >
                        #{tag} <small>{cnt}</small>
                      </button>
                    ))}
                  </div>
                )}

                <div data-stn-part="tools" class="stm-style-toolbar">
                  <SearchField type="search"
                    class="text_pole stn-input stm-style-search"
                    placeholder={`搜索 ${presets.length} 条画师串、分组、标签或正面词…`}
                    value={styleQuery}
                    onSearch={setStyleQuery}
                  />
                  <div class="stm-style-view-seg" data-stn-part="segments" role="group" aria-label="画风库显示样式">
                    <button
                      type="button"
                      aria-pressed={viewMode === 'list'}
                      class={viewMode === 'list' ? 'active' : ''}
                      title="清爽紧凑列表"
                      onClick={() => updateIllustConfig({ styleViewMode: 'list' })}
                    >
                      <i class="fa-solid fa-bars" /> 列表
                    </button>
                    <button
                      type="button"
                      aria-pressed={viewMode === 'grid'}
                      class={viewMode === 'grid' ? 'active' : ''}
                      title="样图封面网格"
                      onClick={() => updateIllustConfig({ styleViewMode: 'grid' })}
                    >
                      <i class="fa-solid fa-border-all" /> 画廊
                    </button>
                  </div>
                </div>

                {viewMode === 'grid' ? (
                  <div class="stm-style-grid-scroll">
                    <div class="stm-style-grid">
                      {filteredPresets.map((p) => {
                        const isCur = p.id === curStyle.id;
                        const isSel = selectedStyle?.id === p.id;
                        const model = styleModelVersion(p);
                        const previewSrc = resolveStyleCoverSrc(p.previewPath);
                        const hue = styleCardHue(p.id + p.name);
                        return (
                          <div
                            key={p.id}
                            data-stn-part="artwork" class={`stm-style-card ${isCur ? 'current' : ''} ${isSel ? 'selected' : ''} ${previewSrc ? 'has-cover' : 'no-cover'}`}
                            onClick={() => {
                              if (!isCur) {
                                activateStylePreset(p.id);
                              }
                            }}
                          >
                            <div
                              class={`stm-style-card-art ${previewSrc ? 'has-img' : 'no-img'}`}
                              style={!previewSrc ? { '--stm-card-hue': String(hue) } as Record<string, string> : undefined}
                            >
                              {previewSrc ? (
                                <img src={previewSrc} alt={p.name} loading="lazy" />
                              ) : (
                                <div class="stm-style-card-monogram">
                                  <span class="stm-style-card-tags">{p.descZh || p.prefixTags || p.suffixTags || '点击启用此画风'}</span>
                                </div>
                              )}
                              <button
                                type="button"
                                class="stm-style-cover-btn on-hover"
                                title={previewSrc ? '更换样图封面' : '上传一张代表样图作为封面'}
                                onClick={(e) => triggerPickCover(p.id, e)}
                              >
                                <i class="fa-solid fa-camera" />
                                <span>封面</span>
                              </button>
                              {isCur && <span class="stm-style-card-active-badge">{model && model+' · '}✓ 在用</span>}
                              {!isCur && (() => {
                                const src = resolveStylePresetSource(p);
                                if (model) return <span class="stm-style-card-src-badge">{model}</span>;
                                return src !== 'builtin' && src !== 'gpt' ? (
                                  <span class={`stm-style-card-src-badge is-${src}`}>{styleSourceLabel(src)}</span>
                                ) : null;
                              })()}
                            </div>
                            <div class="stm-style-card-foot">
                              <b class="stm-style-card-title" title={p.name}>
                                {p.name}
                                {hasStyleBoundRecipe(p.boundRecipe) && (
                                  <i class="fa-solid fa-bolt" style={{ marginLeft: '4px', fontSize: '11px', opacity: 0.8 }} title={`已绑定专属配方：${formatStyleBoundRecipeSummary(p.boundRecipe)}`} />
                                )}
                              </b>
                              <button
                                type="button"
                                class="stm-style-card-edit-btn"
                                title="弹窗编辑画师串与正负面词"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingStyleId(p.id);
                                }}
                              >
                                <i class="fa-solid fa-pen" />
                                <span>编辑</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div class="stm-style-list">
                    {filteredPresets.map((p) => {
                      const isCur = p.id === curStyle.id;
                      const isSel = selectedStyle?.id === p.id;
                      const previewSrc = resolveStyleCoverSrc(p.previewPath);
                      const hue = styleCardHue(p.id + p.name);
                      const recipeNote = formatStyleBoundRecipeSummary(p.boundRecipe);
                      const model = styleModelVersion(p);
                      return (
                        <div
                          key={p.id}
                          class={`stm-style-row ${isCur ? 'current' : ''} ${isSel ? 'selected' : ''}`}
                          onClick={() => {
                            if (!isCur) {
                              activateStylePreset(p.id);
                            }
                          }}
                        >
                          <div class="stm-style-row-main">
                            {previewSrc ? (
                              <img
                                class="stm-style-thumb"
                                src={previewSrc}
                                alt=""
                                loading="lazy"
                                title="点击更换封面图"
                                onClick={(e) => triggerPickCover(p.id, e)}
                              />
                            ) : (
                              <button data-stn-intent="upload" data-stn-part="icon"
                                type="button"
                                class="stm-style-thumb stm-style-thumb-empty"
                                style={{ '--stm-card-hue': String(hue) } as Record<string, string>}
                                title="点击上传样图封面"
                                onClick={(e) => triggerPickCover(p.id, e)}
                              >
                                <i class="fa-solid fa-palette" />
                              </button>
                            )}
                            <div class="stm-style-row-text">
                              <div class="stm-style-row-title">
                                <b>{p.name}</b>
                                {(() => {
                                  const src = resolveStylePresetSource(p);
                                  if (src === 'baibai') return <Tag>柏宝绘</Tag>;
                                  if (src === 'chatu8') return <Tag tone="warn">智绘姬</Tag>;
                                  if (src === 'custom') return <Tag tone="ok">自建</Tag>;
                                  return <Tag>内置</Tag>;
                                })()}
                                {model && <Tag tone="accent">{model}</Tag>}
                                {styleTopicTags(p).slice(0, 3).map((tg) => (
                                  <Tag key={tg}>#{tg}</Tag>
                                ))}
                                {recipeNote && <Tag tone="accent" title={`切到此画风自动套用：${recipeNote}`}>配方</Tag>}
                                {isCur && <Tag tone="accent">正在用</Tag>}
                              </div>
                              <span class="stm-style-row-snippet">{p.descZh || p.prefixTags || p.suffixTags || '暂无固定词'}</span>
                            </div>
                          </div>
                          <div class="stm-style-row-btns" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              class="stn-btn stn-btn-small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingStyleId(p.id);
                              }}
                            >
                              <i class="fa-solid fa-pen" /> 编辑
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

          </Section>
          )}
            {selectedStyle && (() => {
              const closeStyleModal = () => {
                void saveIllustSettingsNow().catch(err => toast('error', err.message));
                setEditingStyleId(null);
              };
              const styleModalNode = (
                <div data-stn-part="overlay"
                  class="stm-nai-backdrop stm-roster-modal-backdrop"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) closeStyleModal();
                  }}
                >
                  <div data-stn-part="dialog" data-stn-frame="viewport"
                    class="stn-sheet stm-nai-sheet stm-roster-modal-sheet stn-scope"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`编辑画风 · ${selectedStyle.name}`}
                  >
                    <TitleBar
                      icon="fa-palette"
                      title={`编辑画风 · ${selectedStyle.name || '未命名画风'}`}
                      onClose={closeStyleModal}
                    />
                    <div class="stm-nai-body stm-roster-modal-body">
                      {renderStyleFields(selectedStyle, saveStylePreset)}

                      <div class="stm-roster-foot stm-roster-modal-foot">
                        <div class="stm-sec-act-group">
                          {!isBuiltin && (
                            <button data-stn-intent="delete"
                              type="button"
                              class="stn-btn stn-btn-small stn-btn-danger"
                              onClick={async () => {
                                if (await confirmText(`删除画风「${selectedStyle.name}」？`, '删除后不可恢复。', '删除')) {
                                  deleteStylePreset(selectedStyle.id);
                                  setEditingStyleId(null);
                                }
                              }}
                            >
                              <i class="fa-solid fa-trash-can" /> 删除此画风
                            </button>
                          )}
                          <button data-stn-intent="copy"
                            type="button"
                            class="stn-btn stn-btn-small stn-btn-quiet"
                            onClick={() => {
                              const copyId = isGptNatural ? `gpt_custom_${Date.now()}` : `style_${Date.now()}`;
                              const copyName = `${selectedStyle.name} (副本)`;
                              saveStylePreset({
                                ...selectedStyle,
                                id: copyId,
                                name: copyName,
                                source: isGptNatural ? 'gpt' : 'custom',
                                updatedAt: new Date().toISOString(),
                              });
                              setEditingStyleId(copyId);
                              toast('success', `已复制副本「${copyName}」`);
                            }}
                          >
                            <i class="fa-solid fa-copy" /> 复制副本
                          </button>
                        </div>
                        <div class="stm-sec-act-group">
                          <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={closeStyleModal}>
                            <i class="fa-solid fa-check" /> 完成
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
              return typeof document !== 'undefined' ? createPortal(styleModalNode, cardHost ?? document.body) : styleModalNode;
            })()}
          </>
        )}

        {mobile && illustTab === 'styles' && <>
          {isNaiMode && <StudioFold mobile title={`Vibe 氛围参考 · ${vibes.length}/${allVibes.length}`} meta={vibes.length ? `已叠加 ${vibes.length} 张` : '未启用'}><VibeSection /></StudioFold>}
          <div data-stn-frame="card" class="stm-studio-card stm-studio-line sp-bonus-quick">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>
            </svg>
            <div><b>番外盲盒</b><small>{bonusSummary()}</small></div>
            <Toggle checked={bonus.triggerMode !== 'off'} onChange={on => updateBonusSettings(on
              ? {triggerMode: bonus.lastActiveTriggerMode || 'random'}
              : {triggerMode: 'off', lastActiveTriggerMode: bonus.triggerMode === 'always' ? 'always' : 'random'})} />
            <button data-stn-action="tool" type="button" onClick={() => openBonusBoxDialog(undefined,'draw')}>工坊 ›</button>
          </div>
        </>}
        {illustTab === 'roster' && (
          <>
          <CharacterRosterSection scope="global" onStudioTab={mobile ? setIllustTab : undefined} />

          {(charEntries.length > 0 || charUserEntries.length > 0 || personaEntries.length > 0) && (
            <LegacyRosterCard mobile={mobile} count={charEntries.length + charUserEntries.length + personaEntries.length}
              summary={<>
                  <span class="stm-fold-lead">
                    <i class="fa-solid fa-chevron-right stm-fold-chev" />
                    已存 {charEntries.length} 位角色 · {charUserEntries.length} 张卡默认 User
                    {personaEntries.length > 0 ? ` · ${personaEntries.length} 条旧人设项` : ''}
                  </span>
                  <span class="stm-fold-meta">点击展开管理</span>
              </>}>
                <div class="stm-fold-body">
                  <div class="sp-two-columns">
                    <button type="button" class="stn-btn stn-btn-small" onClick={async()=>{
                      const existing=new Set(getGlobalRosterEntries().map(entry=>entry.name.trim().toLowerCase()));
                      let migrated=0;
                      for (const [avatar,anchor] of charEntries) {
                        if (anchor.negativeTags?.trim()) continue;
                        const name=anchor.name?.trim() || charNameByAvatar.get(avatar) || avatar;
                        if (existing.has(name.toLowerCase())) continue;
                        upsertGlobalRosterEntry({
                          name,aliases:[],fields:emptyRosterFields(),rawTags:[anchor.subjectTag,anchor.tags,anchor.outfitTags].filter(Boolean).join(', '),
                          nlLock:'',enabled:anchor.enabled!==false,source:'manual',
                        });
                        existing.add(name.toLowerCase());
                        clearCharAnchor(avatar);
                        migrated++;
                      }
                      toast('success', `已迁移 ${migrated} 条角色外貌`);
                    }}>迁移旧角色外貌</button>
                    <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small" onClick={async()=>{
                      if (!await confirmText('清空旧版外貌底包','将清空此处的旧角色、旧卡默认 User 和旧人设外貌记录。','清空')) return;
                      for (const [avatar] of charEntries) clearCharAnchor(avatar);
                      for (const [avatar] of charUserEntries) clearCharUserAnchor(avatar);
                      for (const [persona] of personaEntries) clearPersonaAnchor(persona);
                    }}>清空旧记录</button>
                  </div>

                  {personaEntries.length > 0 && (
                    <div class="stm-anchor-ov-toolbar">
                      <small class="stn-muted">
                        {dupPersonaCount > 0
                          ? `检测到 ${dupPersonaCount} 条旧版同名重复克隆的人设记录，可一键清理`
                          : '以下旧版按人设头像存的记录仅作兼容兜底，新保存的 User 外貌将直接绑在聊天存档上'}
                      </small>
                      <div class="stm-anchor-ov-toolbar-btns">
                        {dupPersonaCount > 0 && (
                          <button
                            type="button"
                            class="stn-btn stn-btn-small"
                            onClick={() => {
                              const n = dedupeLegacyPersonaAnchors();
                              if (n > 0) toast('success', `已清理 ${n} 条重复克隆的人设外貌记录！`);
                            }}
                          >
                            <i class="fa-solid fa-broom" /> 清理重复项 ({dupPersonaCount})
                          </button>
                        )}
                        <button data-stn-intent="delete"
                          type="button"
                          class="stn-btn stn-btn-small"
                          onClick={() => {
                            void (async () => {
                              if (!(await confirmText('清空旧版人设外貌记录', `确定清空全部 ${personaEntries.length} 条旧版按人设头像保存的全局外貌记录吗？\n（已绑定在各聊天存档或各角色卡默认里的 User 外貌不会受影响）`, '清空'))) return;
                              const n = clearAllLegacyPersonaAnchors();
                              toast('success', `已清空 ${n} 条旧版全局人设记录`);
                            })();
                          }}
                        >
                          清空旧人设项
                        </button>
                      </div>
                    </div>
                  )}
                  <div class="stm-anchor-overview">
                    {charEntries.map(([key, a]) => (
                      <div key={`c:${key}`} data-stn-part="subsection" class="stm-anchor-ov-row">
                        <div class="stm-anchor-ov-main">
                          <img class="stm-anchor-ov-ava" src={ctx().getThumbnailUrl?.('avatar', key) ?? thumbnailUrl(key)} alt="" loading="lazy" />
                          <div>
                            <div class="stm-anchor-ov-head">
                              <b>{a.name || charNameByAvatar.get(key) || key}</b>
                              <Tag>{isGptMode ? (SUBJECT_ZH[a.subjectTag] || a.subjectTag) : a.subjectTag}</Tag>
                            </div>
                            <small>{a.tags || '(未填外貌特征)'}</small>
                          </div>
                        </div>
                        <button data-stn-intent="remove" type="button" class="stn-linkbtn stn-danger" onClick={() => clearCharAnchor(key)}>移除</button>
                      </div>
                    ))}
                    {charUserEntries.map(([key, a]) => {
                      const cardTitle = charNameByAvatar.get(key) || key.replace(/\.[^.]+$/, '');
                      return (
                        <div key={`cu:${key}`} data-stn-part="subsection" class="stm-anchor-ov-row">
                          <div class="stm-anchor-ov-main">
                            <img class="stm-anchor-ov-ava" src={ctx().getThumbnailUrl?.('avatar', key) ?? thumbnailUrl(key)} alt="" loading="lazy" />
                            <div>
                              <div class="stm-anchor-ov-head">
                                <b>{a.name || 'User'}</b>
                                <Tag tone="accent">卡「{cardTitle}」默认 User</Tag>
                                <Tag>{isGptMode ? (SUBJECT_ZH[a.subjectTag] || a.subjectTag) : a.subjectTag}</Tag>
                              </div>
                              <small>{a.tags || '(未填外貌特征)'}</small>
                            </div>
                          </div>
                          <button data-stn-intent="remove" type="button" class="stn-linkbtn stn-danger" onClick={() => clearCharUserAnchor(key)}>移除</button>
                        </div>
                      );
                    })}
                    {personaEntries.map(([key, a]) => {
                      const pTitle = personaTitle(key);
                      const boundCards = personaCards(key).map((c) => c.name).slice(0, 2).join('、');
                      const subNote = pTitle || (boundCards ? `绑卡: ${boundCards}` : '');
                      return (
                        <div key={`p:${key}`} data-stn-part="subsection" class="stm-anchor-ov-row">
                          <div class="stm-anchor-ov-main">
                            <img class="stm-anchor-ov-ava" src={personaThumb(key)} alt="" loading="lazy" />
                            <div>
                              <div class="stm-anchor-ov-head">
                                <b>{personaName(key) || a.name || key}</b>
                                {subNote && <Tag>{subNote}</Tag>}
                                <Tag tone="accent">旧人设 · {isGptMode ? (SUBJECT_ZH[a.subjectTag] || a.subjectTag) : a.subjectTag}</Tag>
                              </div>
                              <small>{a.tags || '(未填外貌特征)'}</small>
                            </div>
                          </div>
                          <button data-stn-intent="remove" type="button" class="stn-linkbtn stn-danger" onClick={() => clearPersonaAnchor(key)}>移除</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
            </LegacyRosterCard>
          )}
          </>
        )}
      </div>
      {libBackupReq && (
        <LibraryBackupModal request={libBackupReq} onClose={() => setLibBackupReq(null)} />
      )}
    </div>
  );
}
