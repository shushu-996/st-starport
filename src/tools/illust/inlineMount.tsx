import { chatToolEnabled } from '../chatFeatures';
import { shellActive } from '../../ui/views';
import { naiUnconfirmedHint } from '../../core/naiTransport';
import { VersionCompare } from '../../ui/VersionCompare';
import { bonusPromptChanged, captureIllustrationTarget, stillOnIllustrationTarget } from './bonusRun';
import { staleBonusRedraw } from '../../core/bonusScene';
/**
 * 聊天消息楼层插图挂载器：
 * 1. 在每条 AI 消息右上角操作栏挂载「🎨 插图」按钮；
 * 2. 开启「AI 回复自动配图」时，监听 MESSAGE_RECEIVED 自动为最新 AI 回复生成插图；
 * 3. 根据配置（默认 `inline` 轻小说原句下方内嵌）利用 `findBestParagraphIndex` 匹配 `.mes_text` 段落，
 *    将交互式插图卡片精准挂在对应描写段落正下方（找不到原句时自动挂在 `.mes_text` 末尾兜底）；
 * 4. 插图卡支持：点击大图灯箱预览、展开分槽 Tag 微调重绘、一键设为当前 User 头像、用此图新建人设、下载与删除。
 */
import { render } from 'preact';
import { readRenderedStoryTextForFloor } from './domStory';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import {
  advanceAutoIllustSessionForChat,
  createLiveAutoIllustSession,
  DISPLAY_SIZE_HEIGHTS,
  drawRandomBonusThemes,
  extractStoryBodyForDirector,
  findBestParagraphIndex,
  findIllustrationParagraph,
  fmtPct1,
  formatNaiSpendCompact,
  formatNaiSpendShort,
  formatNaiSpendTooltip,
  formatNaiTierLabel,
  ILLUST_WIDE_FIT_OPTIONS,
  isAiStoryChatMessage,
  isErroredOrRateLimitedFloorMessage,
  isStoryChatMessage,
  listDirectorModeOptions,
  NAI_MODELS,
  normalizeBonusSettings,
  normalizeDirectorPresets,
  OAI_IMAGE_MODELS,
  resolveAutoIllustTargetFloor,
  resolveSwipeIllustrations,
  shouldTriggerAutoBonusOnFloor,
  syncPlanSlotsFromPresentCharacters,
  type CastKind,
  type DirectorScenePlan,
  type LiveAutoIllustSession,
  type MessageIllustration,
  type SceneCharacterAppearance,
} from '../../core/illust';
import { confirmText, ctx, currentCharacter, settings, toast, type Any, type IllustBackendId } from '../../st/st';
import {
  activeUserInfo,
  addIllustrationToUserRotation,
  backfillChatGalleryArchiveFromCurrentChat,
  bindImageAsCharacterRef,
  cancelFloorGeneration,
  cancelIllustCardGeneration,
  createNewUserPersonaFromIllustration,
  fetchNaiSubscriptionQuota,
  floorErrors,
  generateBonusBlindBoxForMessage,
  generateIllustrationForMessage,
  generateSelectionPlanDrafts,
  generatingFloorAnchors,
  generatingFloors,
  generatingIllusts,
  getDirectorPresets,
  getIllustConfig,
  trackReplyOutfits,
  handleMessageSwipedOrRegenerated,
  illustErrors,
  illustTick,
  writtenIllustFloor,
  naiQuotaLoading,
  naiQuotaError,
  naiQuotaSnap,
  openBonusBoxDialog,
  previewAssembledPromptForPlan,
  pruneChatIllustrationsByImagePaths,
  pruneChatTimelineForCurrentFloors,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
  resetGalleryReconciliation,
  refreshNaiSubscriptionQuota,
  removeIllustrationAndFile,
  setAutoGeneratePaused,
  setFloorBonusDeckUnwrapped,
  setIllustrationAsCurrentUserAvatar,
  setMessageIllustrationCollapsed,
  switchIllustrationVersion,
  detachMovedIllustrationJobs,
  dismissFloorError,
  pendingBonusCount,
  floorGenerationSignal,
  retryFloorIllustration,
  updateIllustConfig,
} from './engine';
import { BonusDeckStage } from './BonusDeckStage';
import { openStarPaint } from '../../ui/views';
import { collectStoryParagraphBlocks, MOUNT_CLS, mountHostInStory, storySegments, STATUS_MOUNT_CLS } from './domStory';
import { openNaiInspector } from './naiInspect';
import { downloadCleanImage, downloadOriginalImage } from './cleanDownload';
import { Tag } from '../../ui/common';
import { MoreMenu, type MoreItem } from '../../ui/Menu';
import { GenerationRecord } from '../../ui/GenerationRecord';
import { NaiQuotaBar } from '../../ui/NaiQuotaBar';

const BTN_CLS = 'stm-mes-illust-btn';
const BONUS_BTN_CLS = 'stm-mes-bonus-btn';

/** 全屏灯箱预览状态 */
export const lightboxIllust = signal<MessageIllustration | null>(null);
export const lightboxContext = signal<{ messageId: number; illustId: string } | null>(null);

export function openIllustrationLightbox(item: MessageIllustration, messageId?: number): void {
  lightboxIllust.value = item;
  lightboxContext.value = typeof messageId === 'number' && messageId >= 0 ? { messageId, illustId: item.id } : null;
}

const CAST_LABELS: Record<CastKind, string> = {
  char: '角色',
  user: '玩家',
  both: '双人',
  scenery: '空镜',
};

/** 会话内手动展开/折叠状态记忆（避免楼层重绘冲掉手动开关） */
const manualCollapseMap = new Map<string, boolean>();
/** 会话内单张插图卡展开的 NovelAI 剩余点数抽屉记忆 */
const manualQuotaOpenSet = new Set<string>();

function IllustCard({
  messageId,
  item,
  embeddedInBonusDeck = false,
}: {
  messageId: number;
  item: MessageIllustration;
  embeddedInBonusDeck?: boolean;
}) {
  const liveQuotaSnap = naiQuotaSnap.value;
  const quotaLoading = naiQuotaLoading.value;
  const cfg = getIllustConfig();
  const editorRef = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const [quotaOpen, setQuotaOpen] = useState<boolean>(() => manualQuotaOpenSet.has(item.id));
  const [quickRailOpen, setQuickRailOpen] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => manualCollapseMap.get(item.id) ?? Boolean(item.collapsed ?? cfg.autoCollapse),
  );
  const [cast, setCast] = useState<CastKind>(item.plan.cast);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(item.plan.orientation ?? (item.width > item.height ? 'landscape' : 'portrait'));
  const [captionZh, setCaptionZh] = useState(item.plan.captionZh);
  const [anchorText, setAnchorText] = useState(item.plan.anchorText);
  const [charTags, setCharTags] = useState(
    () => item.plan.charDynamicTags || item.plan.presentCharacters?.[0]?.dynamicTags || '',
  );
  const [userTags, setUserTags] = useState(
    () => item.plan.userDynamicTags || item.plan.presentCharacters?.[1]?.dynamicTags || '',
  );
  const [presentChars, setPresentChars] = useState<SceneCharacterAppearance[]>(
    () => item.plan.presentCharacters?.map((c) => ({ ...c })) ?? [],
  );
  const [nlSummary, setNlSummary] = useState(() => item.plan.nlSummary ?? '');
  const [interTags, setInterTags] = useState(item.plan.interactionTags);
  const [sceneTags, setSceneTags] = useState(item.plan.sceneTags);
  const [busyAvatar, setBusyAvatar] = useState(false);

  const [instruction, setInstruction] = useState('');
  const [rewriting, setRewriting] = useState(false);
  const dp = getDirectorPresets();
  const directorModeOptions = useMemo(() => listDirectorModeOptions(dp), [dp]);
  const [tempDirectorModeId, setTempDirectorModeId] = useState<string>(
    () => item.plan.directorModeId || dp.activeModeId || 'default',
  );
  const rewrite = useRef<AbortController | null>(null);
  const stopRewrite = () => {
    rewrite.current?.abort();
    rewrite.current = null;
    setRewriting(false);
  };
  const loadFields = (plan: DirectorScenePlan) => {
    setCast(plan.cast);
    setOrientation(plan.orientation ?? (item.width > item.height ? 'landscape' : 'portrait'));
    setCaptionZh(plan.captionZh);
    setAnchorText(plan.anchorText);
    setCharTags(plan.charDynamicTags || plan.presentCharacters?.[0]?.dynamicTags || '');
    setUserTags(plan.userDynamicTags || plan.presentCharacters?.[1]?.dynamicTags || '');
    setPresentChars(plan.presentCharacters?.map((c) => ({ ...c })) ?? []);
    setNlSummary(plan.nlSummary ?? '');
    setInterTags(plan.interactionTags);
    setSceneTags(plan.sceneTags);
    if (plan.directorModeId) setTempDirectorModeId(plan.directorModeId);
  };
  useEffect(() => {
    loadFields(item.plan);
    setTempDirectorModeId(item.plan.directorModeId || getDirectorPresets().activeModeId || 'default');
    setInstruction('');
    setRewriting(false);
    return () => {
      rewrite.current?.abort();
      rewrite.current = null;
    };
  }, [messageId, item.id, item.activeVersionIndex, item.imageUrl]);

  useEffect(() => {
    if (typeof item.collapsed === 'boolean') {
      manualCollapseMap.set(item.id, item.collapsed);
      setCollapsed(item.collapsed);
    }
  }, [item.collapsed, item.id]);

  useEffect(() => {
    if (!quickRailOpen) return;
    const onOutside = (e: PointerEvent) => {
      if (railRef.current && !railRef.current.contains(e.target as Node)) {
        setQuickRailOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutside, true);
    return () => document.removeEventListener('pointerdown', onOutside, true);
  }, [quickRailOpen]);

  const cardBusy = generatingIllusts.value[item.id];
  const cardErr = illustErrors.value[item.id];
  const verCount = item.versions?.length ?? 1;
  const verIdx = typeof item.activeVersionIndex === 'number' ? item.activeVersionIndex : Math.max(0, verCount - 1);
  const wideFit = cfg.wideFitMode ?? 'compact';
  const maxHeightPx = wideFit === 'compact' || wideFit === 'ambient'
    ? DISPLAY_SIZE_HEIGHTS[cfg.displaySize ?? 'medium']
    : null;
  const nextWideFitCycle = (): NonNullable<typeof cfg.wideFitMode> => {
    const order = ILLUST_WIDE_FIT_OPTIONS.map((o) => o.id);
    const idx = order.indexOf(wideFit);
    return order[(idx + 1) % order.length] ?? 'compact';
  };
  const curFitMeta = ILLUST_WIDE_FIT_OPTIONS.find((o) => o.id === wideFit) ?? ILLUST_WIDE_FIT_OPTIONS[0];

  const toggleCollapse = (next: boolean) => {
    if (next) stopRewrite();
    manualCollapseMap.set(item.id, next);
    setCollapsed(next);
    setMessageIllustrationCollapsed(messageId, item.id, next);
  };

  const setQuotaOpenState = (next: boolean) => {
    if (next) manualQuotaOpenSet.add(item.id);
    else manualQuotaOpenSet.delete(item.id);
    setQuotaOpen(next);
  };

  const toggleQuotaDrawer = (forceOpen?: boolean) => {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !quotaOpen;
    setQuotaOpenState(next);
    if (next && cfg.backend === 'novelai') {
      const cur = naiQuotaSnap.value;
      if (!cur || Date.now() - cur.fetchedAt > 20_000) {
        void fetchNaiSubscriptionQuota(cfg, { force: true });
      }
    }
  };

  const clearCardErr = () => {
    if (!illustErrors.value[item.id]) return;
    const next = { ...illustErrors.value };
    delete next[item.id];
    illustErrors.value = next;
  };

  const cardCharName = String(currentCharacter()?.name || ctx()?.chat?.[messageId]?.name || '');
  const cardUserName = activeUserInfo().name;

  const updatePresentCharsSynced = (nextList: SceneCharacterAppearance[], nextCastOverride?: CastKind) => {
    setPresentChars(nextList);
    if (nextList.length > 0) {
      const synced = syncPlanSlotsFromPresentCharacters(
        { cast: nextCastOverride ?? cast, charDynamicTags: charTags, userDynamicTags: userTags },
        nextList,
        { charName: cardCharName, userName: cardUserName },
      );
      setCharTags(synced.charDynamicTags);
      setUserTags(synced.userDynamicTags);
    }
  };

  const buildCurrentPlan = (): DirectorScenePlan => {
    const cleanedPresent =
      cast !== 'scenery'
        ? presentChars
            .map((c) => ({
              name: c.name.trim(),
              ...(c.form ? { form: c.form } : {}),
              ...(c.dynamicTags?.trim() ? { dynamicTags: c.dynamicTags.trim() } : {}),
              ...(c.nl?.trim() ? { nl: c.nl.trim() } : {}),
            }))
            .filter((c) => Boolean(c.name || c.dynamicTags))
        : [];
    const syncedSlots =
      cleanedPresent.length > 0
        ? syncPlanSlotsFromPresentCharacters(
            { cast, charDynamicTags: charTags, userDynamicTags: userTags },
            cleanedPresent,
            { charName: cardCharName, userName: cardUserName },
          )
        : null;
    const trimmedNl = nlSummary.trim();
    const effectiveMode = (tempDirectorModeId || item.plan.directorModeId || '').trim();
    return {
      cast,
      orientation,
      captionZh: captionZh.trim() || item.plan.captionZh,
      anchorText: anchorText.trim() || item.plan.anchorText,
      charDynamicTags: syncedSlots ? syncedSlots.charDynamicTags : charTags,
      userDynamicTags: syncedSlots ? syncedSlots.userDynamicTags : userTags,
      interactionTags: interTags,
      sceneTags: sceneTags,
      ...(effectiveMode ? { directorModeId: effectiveMode } : {}),
      ...(item.bonusMeta ? { bonusPresetId: item.bonusMeta.themeId } : {}),
      ...(item.plan.bonusPromptEdited ? { bonusPromptEdited: true } : {}),
      ...(trimmedNl ? { nlSummary: trimmedNl } : {}),
      ...(cleanedPresent.length > 0 ? { presentCharacters: cleanedPresent } : {}),
    };
  };

  const liveAssembledPreview = useMemo(() => {
    if (!editing) return null;
    try {
      const p = buildCurrentPlan();
      return previewAssembledPromptForPlan(messageId, p, p.anchorText, p.directorModeId, item);
    } catch {
      return null;
    }
  }, [
    editing,
    messageId,
    cast,
    orientation,
    captionZh,
    anchorText,
    charTags,
    userTags,
    presentChars,
    nlSummary,
    interTags,
    sceneTags,
    tempDirectorModeId,
    illustTick.peek(),
  ]);

  const refine = async (redraw: boolean) => {
    const note = instruction.trim();
    if (item.bonusMeta || rewrite.current || cardBusy) return;
    if (redraw && !note) return;
    const plan = buildCurrentPlan();
    const target = captureIllustrationTarget(ctx(), messageId);
    const controller = new AbortController();
    rewrite.current = controller;
    setRewriting(true);
    const version = item.activeVersionIndex;
    const url = item.imageUrl;
    const valid = () => {
      if (controller.signal.aborted || !stillOnIllustrationTarget(ctx(), target) || generatingIllusts.peek()[item.id]) return false;
      const live = readMessageIllustrations(ctx().chat[messageId]).find(t => t.id === item.id);
      return live && live.activeVersionIndex === version && live.imageUrl === url;
    };
    try {
      const selectedText = plan.anchorText?.trim() || readRenderedStoryTextForFloor(messageId) ||
        extractStoryBodyForDirector(String(target.text ?? ''), settings().thinkTags);
      const [draft] = await generateSelectionPlanDrafts({
        messageId,
        selectedText,
        anchorText: plan.anchorText,
        instruction: note || undefined,
        existingDrafts: note ? [plan] : undefined,
        directorModeId: tempDirectorModeId || plan.directorModeId,
        count: 1,
        refineOnly: true,
        signal: controller.signal,
      });
      if (!valid()) return;
      if (!draft) throw Error('没有收到可用的生图词');
      const next: DirectorScenePlan = {
        ...draft,
        directorModeId: tempDirectorModeId || draft.directorModeId || plan.directorModeId,
        anchorText: plan.anchorText,
        orientation: draft.orientation ?? plan.orientation,
      };
      if (next.presentCharacters?.length) {
        const slots = syncPlanSlotsFromPresentCharacters(next, next.presentCharacters, { charName: cardCharName, userName: cardUserName });
        next.charDynamicTags = slots.charDynamicTags;
        next.userDynamicTags = slots.userDynamicTags;
      }
      loadFields(next);
      setInstruction('');
      if (redraw) submitRedraw(next);
      else toast('success', '已更新本图提示词，可继续微调或重绘。');
    } catch (e) {
      if (valid()) toast('warning', '改词失败，原稿已保留。' + (e instanceof Error ? e.message : '请检查划线生图渠道。'), '星绘', { escapeHtml: true });
    } finally {
      if (rewrite.current === controller) stopRewrite();
    }
  };

  const submitRedraw = (nextPlan: DirectorScenePlan) => {
    if (item.bonusMeta) {
      // Compare the unsynchronised inputs. Automatic alias/slot filling in
      // buildCurrentPlan is not evidence that the user edited a drawing tag.
      const edited = bonusPromptChanged(item.plan, {
        ...nextPlan, charDynamicTags: charTags, userDynamicTags: userTags, presentCharacters: presentChars,
      });
      if (!edited && staleBonusRedraw(item, cfg.bonus)) {
        toast('warning', '旧图的提示词与盲盒主题不符，请先修改画面内容或重新抽取该主题。');
        return;
      }
      if (edited) nextPlan.bonusPromptEdited = true;
    }
    setEditing(false);
    void generateIllustrationForMessage(messageId, {
      overridePlan: nextPlan,
      previewStyleIds: [liveAssembledPreview?.sceneChoice?.styleId],
      replaceIllustId: item.id,
      forceRandomSeed: true,
      directorModeId: nextPlan.directorModeId || tempDirectorModeId,
    });
  };

  const onRedraw = () => {
    if (rewrite.current) return;
    if (!item.bonusMeta && instruction.trim()) void refine(true);
    else submitRedraw(buildCurrentPlan());
  };

  const onQuickRegenerate = () => {
    if (rewrite.current) return;
    if (staleBonusRedraw(item,cfg.bonus)) {
      setEditing(true);
      toast('warning', '这张旧图的提示词和盲盒主题不符。请先修改画面再重绘，或在盲盒中重新选择该主题。');
      return;
    }
    void generateIllustrationForMessage(messageId, {
      overridePlan: item.bonusMeta ? { ...item.plan, bonusPresetId: item.bonusMeta.themeId } : buildCurrentPlan(),
      replaceIllustId: item.id,
      forceRandomSeed: true,
    });
  };

  const onUseAvatar = async () => {
    if (busyAvatar) return;
    setBusyAvatar(true);
    try {
      await setIllustrationAsCurrentUserAvatar(item.imageUrl);
    } catch (e) {
      toast('error', (e as Error).message);
    } finally {
      setBusyAvatar(false);
    }
  };

  const onInspectImage = async () => {
    try {
      const res = await fetch(item.imageUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      await openNaiInspector({ blob, fileName: `${item.plan.captionZh || 'illust'}.png` });
    } catch (e) {
      toast('error', `无法读取插图原文件：${(e as Error).message}`);
    }
  };

  if (!embeddedInBonusDeck && collapsed) {
    return (
      <div class="stm-illust-collapsed" onClick={() => toggleCollapse(false)} title="点击展开插图">
        <span>
          <i class={`fa-solid ${cardBusy ? 'fa-spinner fa-spin' : 'fa-image'}`} /> {item.plan.captionZh || '剧情插图'}
        </span>
        <span class="stm-collapsed-right">
          <small>{cardBusy ? '正在重新生成… · 点击展开' : `${verCount > 1 ? `${verIdx + 1}/${verCount} 版 · ` : ''}点击展开`}</small>
        </span>
      </div>
    );
  }

  const isNaiContext = cfg.backend === 'novelai' || item.backend === 'novelai' || Boolean(item.naiSpend);
  const moreItems: MoreItem[] = [
    ...(isNaiContext
      ? [
          {
            icon: 'fa-coins',
            text: quotaOpen ? '收起 Key 剩余点数' : '查看当前 Key 剩余点数',
            onClick: () => toggleQuotaDrawer(),
          },
        ]
      : []),
    {
      icon: 'fa-id-card-clip',
      text: '将此图设为角色参考图',
      onClick: () => { void bindImageAsCharacterRef(item.imageUrl, item.plan.presentCharacters?.[0]?.name); },
    },
    { icon: 'fa-user-check', text: busyAvatar ? '正在设为头像…' : '设为当前 User 头像', onClick: () => { void onUseAvatar(); } },
    { icon: 'fa-images', text: '加入当前 User 头像轮换池', onClick: () => { void addIllustrationToUserRotation(item.imageUrl, item.plan.captionZh); } },
    { icon: 'fa-user-plus', intent: 'create', text: '用此图新建 User 人设', onClick: () => { void createNewUserPersonaFromIllustration(item.imageUrl); } },
    { icon: 'fa-wand-magic-sparkles', text: '解析此图画师串与参数', onClick: () => { void onInspectImage(); } },
    {
      icon: 'fa-left-right',
      text: `宽屏排布：${curFitMeta.shortLabel}（点此切换填满方式）`,
      onClick: () => {
        const nextMode = nextWideFitCycle();
        const nextMeta = ILLUST_WIDE_FIT_OPTIONS.find((o) => o.id === nextMode);
        updateIllustConfig({ wideFitMode: nextMode });
        toast('info', `已切换插图宽屏排布为「${nextMeta?.label ?? nextMode}」`);
      },
    },
    ...(!embeddedInBonusDeck
      ? [{ icon: 'fa-eye-slash', text: '隐藏收起插图', onClick: () => toggleCollapse(true) }]
      : []),
    {
      icon: 'fa-shield-halved',
      intent: 'download', text: '去元数据纯净下载（防扒串）',
      onClick: () => { void downloadCleanImage(item.imageUrl, item.plan.captionZh || 'illust'); },
    },
    { icon: 'fa-download', intent: 'download', text: '下载保存原图（含参数）', onClick: () => downloadOriginalImage(item.imageUrl, item.plan.captionZh || 'illust') },
    { icon: 'fa-trash-can', intent: 'delete', text: '从本楼移除并清理原图', danger: true, onClick: () => { void removeIllustrationAndFile(messageId, item.id, { deleteDiskFile: true }); } },
  ];

  const oaiKnownModels = OAI_IMAGE_MODELS.map((m) => m.id as string);
  const curOaiModel = cfg.oaiModel || 'image-2';

  const isBonusCard = Boolean(item.bonusMeta) && !embeddedInBonusDeck;

  return (
    <figure
      data-stn-part="artwork" class={`stm-illust-card fit-${wideFit} ${cardBusy ? 'is-regenerating' : ''} ${isBonusCard ? 'is-bonus-frame' : ''}`}
      data-illust-id={item.id}
    >
      <div
        class="stm-illust-img-wrap"
        style={
          wideFit === 'ambient'
            ? ({ '--stm-ambient-url': `url("${item.imageUrl.replace(/"/g, '\\"')}")` } as Record<string, string>)
            : undefined
        }
        onClick={() => openIllustrationLightbox(item, messageId)}
        title="点击放大查看原图"
      >
        <img
          src={item.imageUrl}
          alt={item.plan.captionZh}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={maxHeightPx ? { maxHeight: `${maxHeightPx}px`, objectFit: 'contain' } : undefined}
          onError={() => { void reconcileMissingChatIllustrations([item.imageUrl]); }}
        />
        <div
          ref={railRef}
          class={`stm-img-top-actions ${quickRailOpen ? 'is-open' : 'is-folded'} ${cardBusy ? 'is-busy' : ''}`}
          onClick={(e) => e.stopPropagation()}
          role="group"
          aria-label="插图快捷操作"
        >
          {!quickRailOpen ? (
            <button
              type="button"
              class="stm-img-orb-trigger"
              aria-expanded={false}
              aria-label="展开插图快捷操作"
              title={cardBusy ? cardBusy : '展开快捷操作（重绘 / 原图 / 隐藏）'}
              onClick={() => setQuickRailOpen(true)}
            >
              {cardBusy ? (
                <i class="fa-solid fa-rotate-right fa-spin" aria-hidden="true" />
              ) : (
                <span class="stm-orb-star" aria-hidden="true">✦</span>
              )}
            </button>
          ) : (
            <>
              <button
                type="button"
                class="stm-img-act-btn"
                disabled={Boolean(cardBusy)}
                title={cardBusy ? cardBusy : '重新生成此图（换新随机种子重画，旧图自动保留）'}
                aria-label="重新生成"
                onClick={() => {
                  setQuickRailOpen(false);
                  onQuickRegenerate();
                }}
              >
                <i class={`fa-solid fa-rotate-right ${cardBusy ? 'fa-spin' : ''}`} />
                <span>重绘</span>
              </button>
              <button data-stn-intent="download" data-stn-part="icon"
                type="button"
                class="stm-img-act-btn"
                title={cfg.cleanDownloadByDefault ? '去元数据纯净下载（已开启快捷下载默认去元）' : '下载保存原图（可在 ⋯ 菜单选去元数据纯净下载）'}
                aria-label={cfg.cleanDownloadByDefault ? '去元数据纯净下载' : '下载原图'}
                onClick={() => {
                  setQuickRailOpen(false);
                  if (cfg.cleanDownloadByDefault) {
                    void downloadCleanImage(item.imageUrl, item.plan.captionZh || 'illust');
                  } else {
                    downloadOriginalImage(item.imageUrl, item.plan.captionZh || 'illust');
                  }
                }}
              >
                <i class={`fa-solid ${cfg.cleanDownloadByDefault ? 'fa-shield-halved' : 'fa-download'}`} />
                <span>{cfg.cleanDownloadByDefault ? '纯净' : '原图'}</span>
              </button>
              <button
                type="button"
                class="stm-img-act-btn"
                title={embeddedInBonusDeck ? '收起合回 3D 盲盒' : '隐藏收起此插图（点击折叠细条可随时展开）'}
                aria-label={embeddedInBonusDeck ? '收起盲盒' : '隐藏插图'}
                onClick={() => {
                  setQuickRailOpen(false);
                  if (embeddedInBonusDeck) setFloorBonusDeckUnwrapped(messageId, false);
                  else toggleCollapse(true);
                }}
              >
                <i class="fa-solid fa-eye-slash" />
                <span>{embeddedInBonusDeck ? '合盒' : '隐藏'}</span>
              </button>
              <button
                type="button"
                class="stm-img-act-btn stm-img-rail-close"
                title="收起快捷条"
                aria-label="收起快捷条"
                onClick={() => setQuickRailOpen(false)}
              >
                <i class="fa-solid fa-xmark" />
              </button>
            </>
          )}
        </div>
        {verCount > 1 && (
          <div class="stm-ver-overlay" onClick={(e) => e.stopPropagation()} role="group" aria-label="切换重绘版本">
            <button type="button" class="stm-ver-btn" title="上一版重绘结果" aria-label="上一版" onClick={() => switchIllustrationVersion(messageId, item.id, -1)}>‹</button>
            <VersionCompare key={verIdx} versions={item.versions!} active={verIdx}
              onLoad={cardBusy || rewriting ? undefined : version => {
                loadFields({ ...version.plan, anchorText: item.plan.anchorText, captionZh: item.plan.captionZh,
                  orientation: version.plan.orientation ?? (version.width > version.height ? 'landscape' : 'portrait') });
                setTempDirectorModeId(version.plan.directorModeId || dp.activeModeId || 'default');
                setInstruction('');
                setEditing(true);
                requestAnimationFrame(() => editorRef.current?.scrollIntoView({ block: 'nearest' }));
              }} />
            <button type="button" class="stm-ver-btn" title="下一版重绘结果" aria-label="下一版" onClick={() => switchIllustrationVersion(messageId, item.id, 1)}>›</button>
          </div>
        )}
      </div>
      <figcaption class="stm-illust-bar">
        <div class="stm-illust-meta">
          <span class="stm-illust-caption" title={item.plan.captionZh || '剧情插图'}>{item.plan.captionZh || '剧情插图'}</span>
          <Tag>{CAST_LABELS[item.plan.cast] ?? '插图'}</Tag>
          {item.naiSpend && (() => {
            const compactSpend = formatNaiSpendCompact(item.naiSpend);
            return (
              <button
                type="button"
                class={`stm-nai-card-spend ${quotaOpen ? 'is-open' : ''} ${compactSpend.isBatteryOnly ? 'is-battery' : ''}`}
                title={`${formatNaiSpendTooltip(item.naiSpend)}（点击展开当前 Key 实时剩余点数）`}
                aria-expanded={quotaOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleQuotaDrawer();
                }}
              >
                <i class={`fa-solid ${compactSpend.isBatteryOnly ? 'fa-battery-three-quarters' : 'fa-bolt'}`} aria-hidden="true" />
                <span>{compactSpend.text}</span>
              </button>
            );
          })()}
        </div>
        <div class="stm-illust-actions">
          <button
            type="button"
            class={`stn-btn stn-btn-small ${editing ? 'stn-btn-primary' : ''}`}
            disabled={!!cardBusy}
            onClick={() => { if (editing) stopRewrite(); setEditing(!editing); }}
            title="查看分槽提示词、切换模型并微调重绘（自动保留旧图版本）"
          >
            <i class="fa-solid fa-sliders" /> {editing ? '收起' : <>微调<span class="stm-illust-edit-tail">重绘</span></>}
          </button>
          <MoreMenu title={item.plan.captionZh || '剧情插图'} img={item.imageUrl} items={moreItems} />
        </div>
      </figcaption>

      {quotaOpen && (
        <div class="stm-card-quota-pop" onClick={(e) => e.stopPropagation()}>
          <div class="stm-nai-quota-items">
            {naiQuotaError.value ? <small role="alert">{naiQuotaError.value}</small>
              : !quotaLoading && liveQuotaSnap?.routeLabel && <small class="stm-nai-q-muted">额度查询 · {liveQuotaSnap.routeLabel}</small>}
            {liveQuotaSnap ? (
              <>
                <span class="stm-nai-q-pill">
                  <i class="fa-solid fa-coins" aria-hidden="true" />
                  <span>当前 Key 剩余</span>
                  <b>{liveQuotaSnap.totalAnlas.toLocaleString('zh-CN')}</b>
                  <small>Anlas（赠 {liveQuotaSnap.fixedAnlas.toLocaleString('zh-CN')} + 永 {liveQuotaSnap.purchasedAnlas.toLocaleString('zh-CN')}）</small>
                  {formatNaiTierLabel(liveQuotaSnap.tier) && (
                    <span class="stm-nai-tier-badge">{formatNaiTierLabel(liveQuotaSnap.tier)}</span>
                  )}
                </span>
                {liveQuotaSnap.batteryPercent !== null && (
                  <span class="stm-nai-q-pill is-battery">
                    <i class="fa-solid fa-battery-three-quarters" aria-hidden="true" />
                    <span>V5 电量</span>
                    <b>{fmtPct1(liveQuotaSnap.batteryPercent)}%</b>
                  </span>
                )}
              </>
            ) : quotaLoading ? (
              <span class="stm-nai-q-muted">
                <i class="fa-solid fa-spinner fa-spin" aria-hidden="true" /> 正在查询当前 Key 剩余 Anlas 与 V5 电量…
              </span>
            ) : item.naiSpend ? (
              <>
                <span class="stm-nai-q-pill">
                  <i class="fa-solid fa-coins" aria-hidden="true" />
                  <span>生图后剩余</span>
                  <b>{item.naiSpend.remainingAnlas.toLocaleString('zh-CN')}</b>
                  <small>Anlas（赠 {item.naiSpend.remainingFixedAnlas.toLocaleString('zh-CN')} + 永 {item.naiSpend.remainingPurchasedAnlas.toLocaleString('zh-CN')}）</small>
                </span>
                {item.naiSpend.remainingBatteryPercent !== null && (
                  <span class="stm-nai-q-pill is-battery">
                    <i class="fa-solid fa-battery-three-quarters" aria-hidden="true" />
                    <span>V5 电量</span>
                    <b>{fmtPct1(item.naiSpend.remainingBatteryPercent)}%</b>
                  </span>
                )}
              </>
            ) : (
              <span class="stm-nai-q-muted">点击右侧刷新读取当前 NovelAI Key 的剩余 Anlas 与 V5 电量</span>
            )}

            {item.naiSpend && (
              <span class="stm-nai-q-pill is-spend">
                <i class="fa-solid fa-bolt" aria-hidden="true" />
                <span>
                  本张：{formatNaiSpendShort(item.naiSpend)}
                  {item.naiSpend.anlasSpent > 0 ? `（赠 ${item.naiSpend.fixedSpent} / 永 ${item.naiSpend.purchasedSpent}）` : ''}
                </span>
              </span>
            )}
          </div>

          <div class="stm-card-quota-acts">
            <button data-stn-intent="refresh" data-stn-part="icon"
              type="button"
              class="stn-iconbtn stm-nai-q-refresh"
              disabled={quotaLoading}
              title="实时刷新当前 Key 剩余 Anlas 与 V5 电池额度"
              aria-label="刷新当前 Key 额度"
              onClick={() => { void refreshNaiSubscriptionQuota({ quiet: false }); }}
            >
              <i class={`fa-solid fa-rotate ${quotaLoading ? 'fa-spin' : ''}`} />
            </button>
            <button data-stn-part="icon"
              type="button"
              class="stn-iconbtn stm-nai-q-refresh"
              title="收起额度详情"
              aria-label="收起额度详情"
              onClick={() => setQuotaOpenState(false)}
            >
              <i class="fa-solid fa-xmark" />
            </button>
          </div>
        </div>
      )}

      {(cardBusy || cardErr) && (
        <div class={`stm-card-regen-status ${cardErr && !cardBusy ? 'is-error' : 'is-busy'}`} onClick={(e) => e.stopPropagation()}>
          {cardBusy && (
            <div class="stm-floor-busy-line">
              <div class="stm-floor-busy-main">
                <span class="stn-think-spin" />
                <span>{cardBusy}</span>
              </div>
              <div class="stm-floor-busy-acts">
                <button data-stn-intent="stop"
                  type="button"
                  class="stn-btn stn-btn-small stm-stop-btn"
                  title="立即停止本次重绘"
                  onClick={() => cancelIllustCardGeneration(item.id)}
                >
                  <i class="fa-solid fa-stop" /> 停止
                </button>
              </div>
            </div>
          )}
          {!cardBusy && cardErr && (
            <div class="stm-floor-err-box">
              <div class="stm-floor-err-main">
                <i class="fa-solid fa-triangle-exclamation" />
                <span>重新生成未完成：{cardErr}</span>
              </div>
              <div class="stm-floor-err-btns">
                <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={onQuickRegenerate}>重试重绘</button>
                <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditing(true)}>微调参数</button>
                <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={clearCardErr}>关闭提示</button>
              </div>
            </div>
          )}
        </div>
      )}

      {editing && (
        <div ref={editorRef} class="stm-illust-editor" onClick={(e) => e.stopPropagation()}>
          <NaiQuotaBar compact />
          {!item.bonusMeta && (
            <div class="stm-floor-refine">
              <label class="stn-field">
                <span class="stn-field-label">AI 修改要求（可选）</span>
                <textarea class="text_pole" rows={2} value={instruction} disabled={rewriting}
                  placeholder="可选：输入 AI 修改要求（如：换成俯视特写，保留人物服装和背景），留空点重写即按所选模式换一版构图"
                  onInput={e => setInstruction(e.currentTarget.value)} />
              </label>
              <div class="stm-floor-refine-bar">
                <select
                  class="text_pole stn-select stm-floor-temp-mode"
                  aria-label="临时导演分镜模式"
                  title="仅对本图的「AI 重写」与本次重绘生效，不影响全局默认导演模式"
                  value={tempDirectorModeId}
                  disabled={rewriting || Boolean(cardBusy)}
                  onChange={(e) => setTempDirectorModeId((e.currentTarget as HTMLSelectElement).value)}
                >
                  {directorModeOptions.map((m) => (
                    <option key={m.id} value={m.id}>临时：{m.shortLabel}</option>
                  ))}
                </select>
                {rewriting
                  ? <button data-stn-intent="stop" type="button" class="stn-btn stn-btn-small" onClick={stopRewrite}>停止改词</button>
                  : <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!!cardBusy}
                      onClick={() => void refine(false)}><i class="fa-solid fa-wand-magic-sparkles" /> AI 重写</button>}
              </div>
              <small class="stn-muted stm-floor-refine-hint">
                所选临时模式将同时用于「AI 重写」与本次重绘，不影响全局导演模式（沿用划线生图渠道，重写后可先检查提示词）。
              </small>
            </div>
          )}
          <fieldset class="stm-floor-slots" disabled={rewriting}>
          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">生图通道</span></span>
              <select
                class="text_pole stn-select"
                value={cfg.backend}
                onChange={(e) => updateIllustConfig({ backend: (e.currentTarget as HTMLSelectElement).value as IllustBackendId }, { syncCardOverride: true })}
              >
                <option value="novelai">NovelAI</option>
                <option value="openai">GPT / Image-2 生图</option>
                <option value="sdwebui">SD WebUI</option>
                <option value="comfyui">ComfyUI</option>
              </select>
            </label>
            {cfg.backend === 'novelai' && (
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">NovelAI 模型</span></span>
                <select
                  class="text_pole stn-select"
                  value={cfg.naiModel}
                  onChange={(e) => updateIllustConfig({ naiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                >
                  {NAI_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
            )}
            {cfg.backend === 'openai' && (
              <label class="stn-field">
                <span class="stn-field-head"><span class="stn-field-label">GPT 生图模型</span></span>
                <select
                  class="text_pole stn-select"
                  value={curOaiModel}
                  onChange={(e) => updateIllustConfig({ oaiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                >
                  {!oaiKnownModels.includes(curOaiModel) && <option value={curOaiModel}>{curOaiModel}（当前自定义）</option>}
                  {OAI_IMAGE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
            )}
          </div>
          <div class="stm-illust-editor-grid">
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">登场人物范围</span></span>
              <select
                class="text_pole stn-select"
                value={cast}
                onChange={(e) => {
                  const nextCast = (e.currentTarget as HTMLSelectElement).value as CastKind;
                  setCast(nextCast);
                  if (presentChars.length > 0 && nextCast !== 'scenery') {
                    updatePresentCharsSynced(presentChars, nextCast);
                  }
                }}
              >
                <option value="char">仅角色 (Char + solo)</option>
                <option value="user">仅玩家 (User + solo)</option>
                <option value="both">双人同框 (自动去 solo + 分区)</option>
                <option value="scenery">纯环境空镜 (no humans)</option>
              </select>
            </label>
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">画幅方向</span></span>
              <select class="text_pole stn-select" value={orientation} onChange={(e) => setOrientation((e.currentTarget as HTMLSelectElement).value as 'portrait' | 'landscape')}>
                <option value="portrait">竖版立绘 ({cfg.portraitWidth || 832}×{cfg.portraitHeight || 1216})</option>
                <option value="landscape">横版剧照 ({cfg.landscapeWidth || 1216}×{cfg.landscapeHeight || 832})</option>
              </select>
            </label>
          </div>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">画面小标题</span></span>
            <input class="text_pole" value={captionZh} onInput={(e) => setCaptionZh((e.currentTarget as HTMLInputElement).value)} />
          </label>
          {cast !== 'scenery' && presentChars.length > 0 && (
            <div data-stn-part="subsection" class="stm-sel-chars-box" style={{ marginBottom: '6px' }}>
              <div class="stm-sel-chars-head">
                <span>出场人物与神态动作（直接写入对应角色分区）</span>
                <button data-stn-intent="create"
                  type="button"
                  class="stm-subapi-cfg-btn"
                  onClick={() => updatePresentCharsSynced([...presentChars, { name: '', dynamicTags: 'looking at viewer' }])}
                >
                  + 添加人物
                </button>
              </div>
              <div class="stm-sel-char-rows">
                {presentChars.map((ch, idx) => (
                  <div key={idx} class="stm-sel-char-row">
                    <input
                      type="text"
                      class="text_pole stn-input stm-sel-char-name"
                      placeholder="角色真名"
                      value={ch.name}
                      onInput={(e) => {
                        const val = (e.currentTarget as HTMLInputElement).value;
                        updatePresentCharsSynced(
                          presentChars.map((c, i) => (i === idx ? { ...c, name: val } : c)),
                        );
                      }}
                    />
                    <input
                      type="text"
                      class="text_pole stn-input stm-sel-char-tags"
                      placeholder="本幕神态、动作、临时服饰（英文 Tag，逗号分隔）"
                      value={ch.dynamicTags || ''}
                      onInput={(e) => {
                        const val = (e.currentTarget as HTMLInputElement).value;
                        updatePresentCharsSynced(
                          presentChars.map((c, i) => {
                            if (i !== idx) return c;
                            const { nl: _staleNl, ...rest } = c;
                            return { ...rest, dynamicTags: val };
                          }),
                        );
                      }}
                    />
                    <button data-stn-intent="remove" data-stn-part="icon"
                      type="button"
                      class="stm-sel-char-del"
                      title="移除此人物分槽"
                      onClick={() => updatePresentCharsSynced(presentChars.filter((_, i) => i !== idx))}
                    >
                      <i class="fa-solid fa-xmark" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cast !== 'user' && cast !== 'scenery' && presentChars.length === 0 && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">角色动态神态 / 动作 / 临时服饰 Tag</span></span>
              <input class="text_pole" value={charTags} placeholder="例如 smiling, looking at viewer, white dress" onInput={(e) => setCharTags((e.currentTarget as HTMLInputElement).value)} />
            </label>
          )}
          {(cast === 'user' || cast === 'both') && presentChars.length === 0 && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">User 动态神态 / 动作 / 临时服饰 Tag</span></span>
              <input class="text_pole" value={userTags} placeholder="例如 surprised, holding umbrella" onInput={(e) => setUserTags((e.currentTarget as HTMLInputElement).value)} />
            </label>
          )}
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">镜头构图与互动姿势 Tag</span></span>
            <input class="text_pole" value={interTags} placeholder="例如 cowboy shot, facing each other, holding hands" onInput={(e) => setInterTags((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">场景环境与光影氛围 Tag</span></span>
            <input class="text_pole" value={sceneTags} placeholder="例如 night, rain, warm indoor lighting" onInput={(e) => setSceneTags((e.currentTarget as HTMLInputElement).value)} />
          </label>
          {(Boolean(nlSummary.trim()) || (cfg.backend === 'novelai' && cfg.naiNaturalLanguage)) && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">英文自然语言画面补充（NAI 自然语言增强）</span></span>
              <input
                class="text_pole"
                value={nlSummary}
                placeholder="可留空；若与新改的 Tag 不符可直接清空或改写"
                onInput={(e) => setNlSummary((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
          )}
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">锚定正文原句</span><small class="stn-field-hint">用于定位内嵌段落</small></span>
            <input class="text_pole" value={anchorText} onInput={(e) => setAnchorText((e.currentTarget as HTMLInputElement).value)} />
          </label>
          </fieldset>
          {liveAssembledPreview && (
            <details class="stm-illust-raw-preview">
              <summary>查看重绘将发送给 {liveAssembledPreview.sceneChoice?.backend ?? cfg.backend} 的实时合成提示词</summary>
              {liveAssembledPreview.sceneChoice && <small>{liveAssembledPreview.sceneChoice.adult ? 'NSFW' : 'SFW'} · {liveAssembledPreview.sceneChoice.model} · {liveAssembledPreview.sceneChoice.styleName} · 命中 {liveAssembledPreview.sceneChoice.matched.join(' / ') || '无'}</small>}
              {liveAssembledPreview.characterPrompts.length > 0 ? (
                <div data-stn-part="subsection" class="stm-sel-preview-box">
                  <div>
                    <b>全局底包 (Base Prompt)：</b>
                    <code>{liveAssembledPreview.basePrompt}</code>
                  </div>
                  <div class="stm-sel-preview-parts">
                    {liveAssembledPreview.characterPrompts.map((cp, idx) => (
                      <div key={idx}>
                        <b>角色分区 {idx + 1}：</b>
                        <code>{cp.prompt}{cfg.naiNaturalLanguage && cp.nl ? `. ${cp.nl}` : ''}</code>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <code>{liveAssembledPreview.fullPrompt}</code>
              )}
            </details>
          )}
          <details class="stm-illust-raw-preview">
            <summary>查看上次出图记录（{item.backend} · Seed: {item.seed}）</summary>
            {item.assembled?.sceneChoice && <small>{item.assembled.sceneChoice.adult ? 'NSFW' : 'SFW'} · {item.model} · {item.assembled.sceneChoice.styleName}</small>}
            <code>{item.assembled?.fullPrompt ?? '旧记录未保存提示词'}</code>
          </details>
          <div class="stm-illust-editor-foot">
            <button type="button" class="stn-btn stn-btn-small" onClick={() => { stopRewrite(); setInstruction(''); setEditing(false); }}>取消</button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!!cardBusy || rewriting} onClick={onRedraw}>
              <i class="fa-solid fa-rotate" /> {rewriting ? '正在改词…' : instruction.trim() ? 'AI 重写并重绘' : '按修改后的槽位重绘'}
            </button>
          </div>
        </div>
      )}
    </figure>
  );
}

function FloorStatusBox({ messageId }: { messageId: number }) {
  const cfg = getIllustConfig();
  const busy = generatingFloors.value[messageId];
  const err = floorErrors.value[messageId];
  const unconfirmed = err === naiUnconfirmedHint;
  const retryCount = pendingBonusCount(messageId);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualScene, setManualScene] = useState('upper body, looking at viewer, detailed background');
  const [manualCast, setManualCast] = useState<CastKind>('char');

  if (!busy && !err) return null;

  return (
    <div class={`stm-floor-status ${unconfirmed ? 'is-notice' : err ? 'is-error' : 'is-busy'}`}>
      {busy && (
        <div class="stm-floor-busy-line">
          <div class="stm-floor-busy-main">
            <span class="stn-think-spin" />
            <span>{busy}</span>
          </div>
          <div class="stm-floor-busy-acts">
            <button data-stn-intent="stop"
              type="button"
              class="stn-btn stn-btn-small stm-stop-btn"
              title="立即停止本楼正在进行的生图"
              onClick={() => cancelFloorGeneration(messageId)}
            >
              <i class="fa-solid fa-stop" /> 停止
            </button>
            {cfg.autoGenerate && !cfg.autoGeneratePaused && (
              <button
                type="button"
                class="stn-btn stn-btn-small"
                title="停止当前生图并临时暂停自动配图（后续可随时在侧栏或星绘顶栏一键恢复）"
                onClick={() => setAutoGeneratePaused(true, { stopRunning: true })}
              >
                <i class="fa-solid fa-pause" /> 暂停自动
              </button>
            )}
          </div>
        </div>
      )}
      {!busy && err && (
        <div class="stm-floor-err-box">
          <div class="stm-floor-err-main">
            {!unconfirmed && <i class="fa-solid fa-triangle-exclamation" />}
            <span>{unconfirmed ? err : '生图未完成：' + err}</span>
          </div>
          <div class="stm-floor-err-btns">
            <button data-stn-intent="retry" type="button" class="stn-btn stn-btn-small stn-btn-primary"
              onClick={() => { void retryFloorIllustration(messageId, retryCount > 0); }}>
              {retryCount ? `重试未完成的盲盒（${retryCount} 张）` : '重试生图'}
            </button>
            {!retryCount && <>
              <button
                type="button"
                class="stn-btn stn-btn-small"
                title="跳过导演模型，直接按本卡角色锁脸与通用构图调用生图接口"
                onClick={() => {
                  void generateIllustrationForMessage(messageId, {
                    overridePlan: {
                      cast: 'char',
                      anchorText: '',
                      captionZh: '角色插图',
                      charDynamicTags: '',
                      userDynamicTags: '',
                      interactionTags: 'upper body, looking at viewer',
                      sceneTags: 'detailed background, atmospheric lighting',
                    },
                  });
                }}
              >
                免导演直接出图
              </button>
              <button type="button" class="stn-btn stn-btn-small" onClick={() => setManualOpen(!manualOpen)}>{manualOpen ? '收起手写框' : '手写 Tag 出图'}</button>
            </>}
            <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={() => dismissFloorError(messageId)}>关闭提示</button>
          </div>
          {!retryCount && manualOpen && (
            <div class="stm-floor-manual">
              <div class="stm-illust-editor-grid">
                <select class="text_pole" value={manualCast} onChange={(e) => setManualCast((e.currentTarget as HTMLSelectElement).value as CastKind)}>
                  <option value="char">仅角色 (Char)</option>
                  <option value="user">仅玩家 (User)</option>
                  <option value="both">双人同框</option>
                  <option value="scenery">纯环境空镜</option>
                </select>
                <input class="text_pole" value={manualScene} placeholder="输入英文动作与场景 Tag，逗号分隔" onInput={(e) => setManualScene((e.currentTarget as HTMLInputElement).value)} />
              </div>
              <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => {
                setManualOpen(false);
                void generateIllustrationForMessage(messageId, {
                  overridePlan: {
                    cast: manualCast,
                    anchorText: '',
                    captionZh: '手动指定插图',
                    charDynamicTags: '',
                    userDynamicTags: '',
                    interactionTags: '',
                    sceneTags: manualScene,
                  },
                });
              }}>直接调用生图后端</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function IllustLightbox() {
  void illustTick.value;
  const rawItem = lightboxIllust.value;
  const lbCtx = lightboxContext.value;
  const liveItem = !rawItem
    ? null
    : lbCtx
      ? readMessageIllustrations(ctx().chat?.[lbCtx.messageId]).find((x) => x.id === lbCtx.illustId) ?? rawItem
      : rawItem;

  useEffect(() => {
    if (!liveItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        lightboxIllust.value = null;
        lightboxContext.value = null;
      } else if (lbCtx && (liveItem.versions?.length ?? 1) > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, e.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [liveItem, lbCtx]);

  if (!liveItem) return null;
  const verCount = liveItem.versions?.length ?? 1;
  const verIdx = typeof liveItem.activeVersionIndex === 'number' ? liveItem.activeVersionIndex : Math.max(0, verCount - 1);
  const closeLb = () => {
    lightboxIllust.value = null;
    lightboxContext.value = null;
  };

  return (
    <div data-stn-part="viewer" class="stm-lightbox stn-scope" role="dialog" aria-modal="true" aria-label={liveItem.plan.captionZh || '插图预览'} onClick={closeLb}>
      <div class="stm-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <div class="stm-lightbox-stage">
          <img src={liveItem.imageUrl} alt={liveItem.plan.captionZh} referrerPolicy="no-referrer" />
          {verCount > 1 && (
            <div class="stm-ver-overlay" role="group" aria-label="切换重绘版本">
              {lbCtx && <button type="button" class="stm-ver-btn" title="上一版 (←)" aria-label="上一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, -1)}>‹</button>}
              <VersionCompare key={verIdx} versions={liveItem.versions!} active={verIdx} />
              {lbCtx && <button type="button" class="stm-ver-btn" title="下一版 (→)" aria-label="下一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, 1)}>›</button>}
            </div>
          )}
          <button
            type="button"
            class="stm-lightbox-close"
            aria-label="关闭大图预览"
            title="关闭 (Esc)"
            onClick={closeLb}
          >
            <i class="fa-solid fa-xmark" />
          </button>
        </div>
        <div class="stm-lightbox-foot">
          <div class="stm-lightbox-meta">
            <b>{liveItem.plan.captionZh}</b>
            <small>
              {liveItem.assembled?.sceneChoice?.line && <>{liveItem.assembled.sceneChoice.line.rank?'备用 '+liveItem.assembled.sceneChoice.line.rank:'主线路'} · {liveItem.assembled.sceneChoice.line.name} · {liveItem.assembled.sceneChoice.line.reason}<br/>{!!liveItem.assembled.sceneChoice.line.skipped?.length && <small>未用：{liveItem.assembled.sceneChoice.line.skipped.join('；')}<br/></small>}</>}
              {liveItem.backend} · {liveItem.model} · {liveItem.width}×{liveItem.height} · Seed {liveItem.seed}
              {liveItem.naiSpend && ` · ⚡ ${formatNaiSpendShort(liveItem.naiSpend)}（剩 ${liveItem.naiSpend.remainingAnlas.toLocaleString('zh-CN')} Anlas${liveItem.naiSpend.remainingBatteryPercent !== null ? ` / 电量 ${liveItem.naiSpend.remainingBatteryPercent}%` : ''}）`}
            </small>
          </div>
          <div class="stm-lightbox-btns">
            <GenerationRecord key={liveItem.imageUrl} url={liveItem.imageUrl} item={liveItem} />
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => {
                closeLb();
                openStarPaint('gallery');
              }}
            >
              <i class="fa-solid fa-images" /> 打开画廊
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => { void setIllustrationAsCurrentUserAvatar(liveItem.imageUrl); }}>
              <i class="fa-solid fa-user-check" /> 设为当前 User 头像
            </button>
            <button data-stn-intent="add" type="button" class="stn-btn stn-btn-small" title="加入当前 User 的轮换池，不替换头像"
              onClick={() => { void addIllustrationToUserRotation(liveItem.imageUrl, liveItem.plan.captionZh); }}>
              <i class="fa-solid fa-images" /> 加入头像轮换池
            </button>
            <button data-stn-intent="download"
              type="button"
              class="stn-btn stn-btn-small"
              title="抹除文件头块与透明通道/RGB隐写水印，导出安全晒图用纯净 PNG"
              onClick={() => { void downloadCleanImage(liveItem.imageUrl, liveItem.plan.captionZh || 'illust'); }}
            >
              <i class="fa-solid fa-shield-halved" /> 去元下载
            </button>
            <button data-stn-intent="download" type="button" class="stn-btn stn-btn-small" onClick={() => downloadOriginalImage(liveItem.imageUrl, liveItem.plan.captionZh || 'illust')}>
              <i class="fa-solid fa-download" /> 下载原图
            </button>
            {lbCtx && (
              <button data-stn-intent="delete"
                type="button"
                class="stn-btn stn-btn-small stm-stop-btn"
                onClick={() => {
                  const targetFloor = lbCtx.messageId;
                  const targetId = lbCtx.illustId;
                  void (async () => {
                    if (!(await confirmText('删除这张插图？', '将从所在楼层移除并同步清理原图文件。', '删除'))) return;
                    closeLb();
                    await removeIllustrationAndFile(targetFloor, targetId, { deleteDiskFile: true });
                    toast('info', '已删除该插图');
                  })();
                }}
              >
                <i class="fa-solid fa-trash-can" /> 删除此图
              </button>
            )}
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={closeLb}>关闭</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------ 单楼层 DOM 挂载同步 ---

function ensureMesButton(mesEl: Element, mesId: number, enabled: boolean): void {
  const existing = mesEl.querySelector<HTMLElement>(`.${BTN_CLS}`);
  if (!enabled) {
    existing?.remove();
    return;
  }
  const buttons = mesEl.querySelector('.mes_buttons');
  if (!buttons) return;

  const syncBtnState = (el: HTMLElement) => {
    el.dataset.mesid = String(mesId);
    const busy = Boolean(generatingFloors.value[mesId]);
    const failed = Boolean(floorErrors.value[mesId]);
    el.classList.toggle('is-busy', busy);
    el.classList.toggle('is-error', failed && !busy);
    el.classList.toggle('fa-palette', !busy);
    el.classList.toggle('fa-spinner', busy);
    el.classList.toggle('fa-spin', busy);
    el.title = busy
      ? `第 #${mesId} 楼：${generatingFloors.value[mesId]}（点击立即停止）`
      : failed
        ? `第 #${mesId} 楼提词失败（点击重试）`
        : `为第 #${mesId} 楼手动生成插图`;
    el.setAttribute('aria-label', el.title);
  };

  if (existing) {
    // 始终挂在每层楼的 .mes_buttons 外层可见位（不塞进折叠的 .extraMesButtons ⋯ 菜单），任何历史楼层都能一键单独生图
    if (existing.parentElement !== buttons) {
      buttons.insertBefore(existing, buttons.firstChild);
    }
    syncBtnState(existing);
    return;
  }

  const btn = document.createElement('div');
  btn.className = `mes_button ${BTN_CLS} fa-solid fa-palette interactable`;
  btn.tabIndex = 0;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (!Number.isFinite(id) || id < 0) return;
    if (generatingFloors.value[id]) {
      cancelFloorGeneration(id);
      return;
    }
    if (floorErrors.value[id]) void retryFloorIllustration(id);
    else void generateIllustrationForMessage(id);
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      btn.click();
    }
  });
  syncBtnState(btn);
  buttons.insertBefore(btn, buttons.firstChild);
}

function ensureMesBonusButton(mesEl: Element, mesId: number, show: boolean): void {
  const existing = mesEl.querySelector<HTMLElement>(`.${BONUS_BTN_CLS}`);
  if (!show) {
    existing?.remove();
    return;
  }
  const host = mesEl.querySelector('.extraMesButtons') ?? mesEl.querySelector('.mes_buttons');
  if (!host) return;
  if (existing) {
    existing.dataset.mesid = String(mesId);
    existing.title = `抽取第 #${mesId} 楼番外特典盲盒`;
    existing.setAttribute('aria-label', existing.title);
    return;
  }
  const btn = document.createElement('div');
  btn.className = `mes_button ${BONUS_BTN_CLS} fa-solid fa-gift interactable`;
  btn.tabIndex = 0;
  btn.dataset.mesid = String(mesId);
  btn.title = `抽取第 #${mesId} 楼番外特典盲盒`;
  btn.setAttribute('aria-label', btn.title);
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const id = Number(btn.dataset.mesid);
    if (Number.isFinite(id) && id >= 0) openBonusBoxDialog(id, 'draw');
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      btn.click();
    }
  });
  host.insertBefore(btn, host.firstChild);
}

function clearMounts(mesText: Element): void {
  mesText.querySelectorAll(`.${MOUNT_CLS}`).forEach((el) => {
    render(null, el);
    el.remove();
  });
}

// 宿主的 updateMessageBlock 可以只换掉 .mes_text 内容，不另发 MESSAGE_UPDATED。
// 只监视已挂载的楼层；内部渲染不触发同步，整段被替换才补挂，不触发生图。
const releaseMounts = new WeakMap<Element, () => void>();
const HOST_EDITOR = '.mes_text #curEditTextarea, .mes_text textarea.edit_textarea';
function watchMounts(mesEl: Element, id: number): void {
  if (typeof MutationObserver === 'undefined') return;
  const hosts = Array.from(mesEl.querySelectorAll(`.${MOUNT_CLS}, .${STATUS_MOUNT_CLS}`));
  const observer = new MutationObserver(changes => {
    if (hosts.length) {
      if (hosts.every(host => mesEl.contains(host))) return;
    } else if (!changes.some(change => change.target instanceof Element &&
      (change.target.matches('.mes_text, .mes_block') || change.target.closest('.mes_text')))) return;
    if (mesEl.querySelector(HOST_EDITOR)) return;
    releaseMounts.get(mesEl)?.();
    if (mesEl.isConnected && mesEl.getAttribute('mesid') === String(id)) syncFloorsSoon(0, id);
  });
  releaseMounts.set(mesEl, () => {
    observer.disconnect();
    releaseMounts.delete(mesEl);
    for (const host of hosts) {
      if (!mesEl.contains(host)) render(null, host);
    }
  });
  observer.observe(mesEl, { childList: true, subtree: true });
}

function syncSingleMessageDom(mesEl: Element, c: ReturnType<typeof ctx>, cfg: ReturnType<typeof getIllustConfig>): void {
  const rawId = mesEl.getAttribute('mesid');
  if (rawId === null) return;
  const mesId = Number(rawId);
  if (!Number.isFinite(mesId) || mesId < 0) return;

  const message = c.chat?.[mesId];
  if (mesEl.querySelector(HOST_EDITOR)) return;
  releaseMounts.get(mesEl)?.();
  if (!isStoryChatMessage(message)) {
    ensureMesButton(mesEl, mesId, false);
    ensureMesBonusButton(mesEl, mesId, false);
    clearMounts(mesEl);
    mesEl.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach(el => { render(null, el); el.remove(); });
    return;
  }

  ensureMesButton(mesEl, mesId, cfg.enabled);
  ensureMesBonusButton(mesEl, mesId, Boolean(cfg.enabled && !message.is_user && cfg.bonus?.showFloorBtn !== false));

  const mesText = mesEl.querySelector(':scope > .mes_block .mes_text') ?? mesEl.querySelector('.mes_text');
  if (!mesText) return;

  // 先清掉旧的状态条并临时移出插图挂载点，再按当前叶子段落精准挂载（包含「划线生图」的段落级原位状态条）
  mesEl.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach((el) => {
    render(null, el);
    el.remove();
  });
  // 复用同楼同组的挂载根，避免生成别的图时重置正在微调的面板。
  const active = mesEl.ownerDocument.activeElement;
  const field = active && mesText.contains(active) && active.matches('textarea, input[type=text]') &&
    active.closest(`.${MOUNT_CLS}`) ? active as HTMLTextAreaElement | HTMLInputElement : null;
  const cursor = field && [field.selectionStart, field.selectionEnd, field.selectionDirection] as const;
  const reusable = new Map<string, HTMLElement>();
  mesText.querySelectorAll<HTMLElement>(`.${MOUNT_CLS}`).forEach(host => {
    const key = host.dataset.stmGroup;
    if (key && !reusable.has(key)) reusable.set(key, host);
    else render(null, host);
    host.remove();
  });
  const groupHost = (key: string) => {
    const host = reusable.get(key) ?? document.createElement('div');
    reusable.delete(key);
    host.dataset.stmGroup = key;
    host.className = `${MOUNT_CLS} stn-scope`;
    return host;
  };
  const releaseUnused = () => reusable.forEach(host => render(null, host));

  // 先清理旧挂载，再决定是否需要遍历正文。空楼仍要维护按钮和移除已失效的卡片。
  const hasStatus = Boolean(generatingFloors.value[mesId] || floorErrors.value[mesId]);
  const list = cfg.enabled ? readMessageIllustrations(message) : [];
  if (!hasStatus && !list.length) {
    releaseUnused();
    // 正文被改写后挂载点可能暂时为零；撤销编辑也可能只更新 DOM 而没有宿主事件。
    if (cfg.enabled && resolveSwipeIllustrations(message, settings().thinkTags, true).length) watchMounts(mesEl, mesId);
    return;
  }

  const blocks = collectStoryParagraphBlocks(mesText);
  const segments = storySegments(blocks);
  const paraTexts = segments.map(s => s.text);

  // 1) 同步整楼加载中 / 报错状态条（单图重绘已在对应 IllustCard 底部原位渲染，不再跑到整楼末尾；划线生图直接挂在所选段落下方）
  if (hasStatus) {
    const statusHost = document.createElement('div');
    statusHost.className = `${STATUS_MOUNT_CLS} stn-scope`;
    const anchorHint = generatingFloorAnchors.value[mesId];
    const statusParaIdx = cfg.placement === 'inline' && anchorHint
      ? findBestParagraphIndex(paraTexts, anchorHint, { allowLooseKeywordMatch: true })
      : -1;
    if (statusParaIdx >= 0) {
      segments[statusParaIdx].lastNode.after(statusHost);
    } else if (mesText.parentElement) {
      mesText.after(statusHost);
    } else {
      mesText.appendChild(statusHost);
    }
    render(<FloorStatusBox messageId={mesId} />, statusHost);
  }

  // 2) 同步本楼层的所有插图卡片（支持轻小说式正文原句下方精准内嵌）
  if (!list.length) {
    releaseUnused();
    watchMounts(mesEl, mesId);
    return;
  }

  // 聚合正文段落插图与当楼末尾的番外特典 3D 盲盒卡组
  // 有些宿主原地替换同一记录的 URL。给复用的组件传浅快照，防止 signals 将同引用误判为无变化。
  const snapshots = list.map(item => ({ ...item }));
  const storyItems = snapshots.filter((it) => !it.bonusMeta);
  const bonusItems = snapshots.filter((it) => Boolean(it.bonusMeta));

  const groupedByPara = new Map<number, MessageIllustration[]>();
  for (const item of storyItems) {
    const idx = cfg.placement === 'inline' ? findIllustrationParagraph(paraTexts, item) : -1;
    const arr = groupedByPara.get(idx) ?? [];
    arr.push(item);
    groupedByPara.set(idx, arr);
  }

  for (const [pIdx, items] of groupedByPara.entries()) {
    const host = groupHost(`story:${pIdx}`);
    if (pIdx >= 0) segments[pIdx].lastNode.after(host);
    else mountHostInStory(mesText, blocks, host);
    render(
      <>
        {items.map((it) => (
          <IllustCard key={it.id} messageId={mesId} item={it} />
        ))}
      </>,
      host,
    );
  }

  if (bonusItems.length > 0) {
    // 宿主或画廊切换开合时，同步对齐首帧，不能等旧卡组的 useEffect 再切状态。
    const bonusHost = groupHost(bonusItems.some(it => it.bonusMeta?.unwrapped) ? 'bonus:open' : 'bonus:sealed');
    mountHostInStory(mesText, blocks, bonusHost);
    render(
      <BonusDeckStage
        messageId={mesId}
        items={bonusItems}
        renderCard={(it) => <IllustCard key={it.id} messageId={mesId} item={it} embeddedInBonusDeck />}
      />,
      bonusHost,
    );
  }
  releaseUnused();
  if (field?.isConnected && cursor && mesText.contains(field) && document.activeElement === document.body) {
    field.focus({ preventScroll: true });
    field.setSelectionRange(cursor[0], cursor[1], cursor[2] ?? undefined);
  }
  watchMounts(mesEl, mesId);
}

// 同一轮的状态、插图写回与宿主事件合并为一次 DOM 同步；未知范围或全局设置变更仍全量核对。
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncAll = false;
let syncDeadline = 0;
const dirtyFloors = new Set<number>();
let chatArtEnabled = false;
function syncFloorsSoon(delay: number, id?: number): void {
  if (!chatArtEnabled) return;
  if (id === undefined || !Number.isSafeInteger(id) || id < 0) syncAll = true;
  else dirtyFloors.add(id);
  const deadline = Date.now() + delay;
  if (syncTimer) {
    // 定点更新不能把已排队的更早刷新一直往后推。显式全量同步仍尊重调用者延迟。
    if (id !== undefined && syncDeadline <= deadline) return;
    clearTimeout(syncTimer);
  }
  syncDeadline = deadline;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    const selector = syncAll ? '#chat > .mes' : Array.from(dirtyFloors, i => `#chat > .mes[mesid="${i}"]`).join(',');
    syncAll = false;
    dirtyFloors.clear();
    const c = ctx();
    const cfg = getIllustConfig();
    document.querySelectorAll(selector).forEach(el => syncSingleMessageDom(el, c, cfg));
  }, delay);
}

export function syncAllChatIllustrationsSoon(delay = 20): void {
  syncFloorsSoon(delay);
}

function watchFloorState(state: typeof generatingFloors): void {
  let previous: Record<number, string> = {};
  state.subscribe(next => {
    const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);
    for (const key of keys) {
      const id = Number(key);
      if (previous[id] !== next[id]) syncFloorsSoon(10, id);
    }
    previous = next;
  });
}

let installed = false;
export function installIllustChatIntegration(): void {
  if (installed) return;
  installed = true;

  let reconcileTimer: ReturnType<typeof setTimeout> | undefined;
  function scheduleReconciliation(delay: number) {
    clearTimeout(reconcileTimer);
    if (!chatArtEnabled) return;
    reconcileTimer = setTimeout(() => {
      if (chatArtEnabled && !document.hidden) void reconcileMissingChatIllustrations();
    }, delay);
  }
  function protectGallery() {
    clearTimeout(reconcileTimer);
    // Regenerate can pop the old reply before the first event. Protect it
    // even for disabled chat art, without walking the rest of that chat.
    const hasPictures = backfillChatGalleryArchiveFromCurrentChat(chatArtEnabled ? 'all' : 'tail');
    if (hasPictures) scheduleReconciliation(700);
  }
  function updateAvailability() {
    const enabled = chatToolEnabled('illust');
    if (chatArtEnabled === enabled) return;
    chatArtEnabled = enabled;
    if (enabled) { protectGallery(); syncAllChatIllustrationsSoon(); return; }
    clearTimeout(reconcileTimer);
    resetGalleryReconciliation();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = null;
    dirtyFloors.clear();
    syncAll = false;
    for (const el of document.querySelectorAll('#chat > .mes')) {
      releaseMounts.get(el)?.();
      clearMounts(el);
      el.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach(n => { render(null, n); n.remove(); });
      el.querySelectorAll(`.${BTN_CLS}, .${BONUS_BTN_CLS}`).forEach(n => n.remove());
    }
  }
  getIllustConfig(); // Restore saved device preferences before checking availability.
  shellActive.subscribe(() => {
    updateAvailability();
    if (chatArtEnabled) syncAllChatIllustrationsSoon();
  });
  let lastTick = illustTick.peek();
  illustTick.subscribe(tick => {
    updateAvailability();
    const curCtx = lightboxContext.value;
    if (curCtx) {
      const msg = ctx().chat?.[curCtx.messageId];
      const alive = msg ? readMessageIllustrations(msg).find((x) => x.id === curCtx.illustId) : undefined;
      if (!alive) {
        lightboxIllust.value = null;
        lightboxContext.value = null;
      } else if (lightboxIllust.value !== alive) {
        lightboxIllust.value = alive;
      }
    }
    const floor = tick === lastTick + 1 ? writtenIllustFloor(tick) : undefined;
    if (floor !== null) syncFloorsSoon(15, floor);
    lastTick = tick;
  });
  watchFloorState(generatingFloors);
  watchFloorState(generatingFloorAnchors);
  watchFloorState(floorErrors);
  // 单图忙碌/失败由 IllustCard 自己订阅，不能因另一张图的进度重建整段会话。

  const bootCtx = ctx();
  const es = bootCtx.eventSource;
  const et = bootCtx.eventTypes ?? {};

  // 记录本轮真实对话生成生命周期（含开局基准楼层与快照）与已触发过自动生图的 (chatId, mesId, swipeId)，
  // 杜绝开局玩家消息尚未推入 chat[] 时渲染钩子误把上一轮旧 AI 楼层（如 #988）抢跑生图，同时兼容 TRT / Luker / 原版酒馆流式与非流式
  let activeAutoSession: LiveAutoIllustSession | null = null;
  let outfitJob: AbortController | undefined;
  let lastGenerationStoppedAt = 0;
  const autoTriggeredSwipeKeys = new Set<string>();
  let pendingAuto: ReturnType<typeof captureIllustrationTarget> | null = null;

  const currentAutoChatScopeKey = (liveCtx: Any): string => {
    const cid = typeof liveCtx?.getCurrentChatId === 'function' ? String(liveCtx.getCurrentChatId() || '') : '';
    return cid || String(liveCtx?.chatId || liveCtx?.characterId || liveCtx?.groupId || 'chat');
  };

  const isHostStillGeneratingNow = (liveCtx: Any): boolean => {
    const sp = liveCtx?.streamingProcessor;
    if (sp && !sp.isFinished && !sp.isStopped) return true;
    if (typeof document !== 'undefined') {
      const stopEl = document.getElementById('mes_stop');
      if (stopEl && getComputedStyle(stopEl).display !== 'none') return true;
    }
    return false;
  };

  const syncSessionForIncomingUserTurn = () => {
    if (!activeAutoSession) return;
    const liveCtx = ctx();
    if (activeAutoSession.chatScopeKey !== currentAutoChatScopeKey(liveCtx)) return;
    const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
    advanceAutoIllustSessionForChat(activeAutoSession, liveChat);
  };

  for (const k of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED']) {
    if (et[k]) {
      es?.on(et[k], (arg1?: unknown, arg2?: unknown) => {
        if (k === 'CHAT_CHANGED' || k === 'MESSAGE_UPDATED') detachMovedIllustrationJobs();
        if (k === 'CHAT_CHANGED') {
          activeAutoSession = null;
          outfitJob?.abort();
          pendingAuto = null;
          autoTriggeredSwipeKeys.clear();
          resetGalleryReconciliation();
          protectGallery();
          illustTick.value++;
        }
        if (k === 'USER_MESSAGE_RENDERED') {
          syncSessionForIncomingUserTurn();
        }
        const id = typeof arg1 === 'number' || (typeof arg1 === 'string' && /^\d+$/.test(arg1)) ? Number(arg1) : undefined;
        syncFloorsSoon(30, k === 'CHAT_CHANGED' || k === 'MORE_MESSAGES_LOADED' ? undefined : id);
        if (k === 'CHARACTER_MESSAGE_RENDERED' && activeAutoSession !== null) {
          scheduleAutoIllustForReply(arg1, arg2, 'rendered');
        }
      });
    }
  }
  if (et.MESSAGE_SENT) {
    es?.on(et.MESSAGE_SENT, () => {
      syncSessionForIncomingUserTurn();
    });
  }
  if (!chatArtEnabled) protectGallery();

  if (et.MESSAGE_DELETED) {
    es?.on(et.MESSAGE_DELETED, () => {
      detachMovedIllustrationJobs();
      // 删除末尾后下一轮可能复用原楼号和 swipe；保留尚在聊天里的去重键。
      const length = ctx().chat?.length ?? 0;
      for (const key of autoTriggeredSwipeKeys) {
        if (Number(key.split('::').at(-2)) >= length) autoTriggeredSwipeKeys.delete(key);
      }
      pruneChatTimelineForCurrentFloors();
      backfillChatGalleryArchiveFromCurrentChat('tail');
      syncAllChatIllustrationsSoon(30);
    });
  }
  const mediaDeletedEvent = et.MEDIA_ATTACHMENT_DELETED || 'media_attachment_deleted';
  es?.on(mediaDeletedEvent, (deletedUrl: unknown) => {
    if (typeof deletedUrl === 'string' && deletedUrl.trim()) {
      const removed = pruneChatIllustrationsByImagePaths([deletedUrl]);
      if (removed > 0) syncAllChatIllustrationsSoon(0);
    }
  });

  // 右滑新 Roll (MESSAGE_SWIPED) 时：先把旧 Swipe 的插图锁回旧槽位，再立即清掉顶层 message.extra 并在 0ms 内移除旧 DOM，防止旧图被酒馆克隆进新回复
  if (et.MESSAGE_SWIPED) {
    es?.on(et.MESSAGE_SWIPED, (mesId: unknown, meta?: { pendingGeneration?: boolean; previousSwipeId?: number }) => {
      const id = typeof mesId === 'number' || (typeof mesId === 'string' && /^\d+$/.test(mesId)) ? Number(mesId) : NaN;
      if (Number.isSafeInteger(id) && id >= 0) {
        if (meta?.pendingGeneration) {
          pendingAuto = null;
          lastGenerationStoppedAt = 0;
          const liveCtx = ctx();
          const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
          activeAutoSession = createLiveAutoIllustSession({
            chatScopeKey: currentAutoChatScopeKey(liveCtx),
            genType: 'swipe',
            chat: liveChat,
          });
        }
        handleMessageSwipedOrRegenerated(id, {
          previousSwipeId: typeof meta?.previousSwipeId === 'number' ? meta.previousSwipeId : undefined,
          pendingGeneration: Boolean(meta?.pendingGeneration),
        });
      }
      syncFloorsSoon(0, id);
    });
  }

  // 点击「重新生成 (regenerate)」或「swipe 生成」启动瞬间：先确保本存档已有插图已归档进 chatMetadata（防酒馆 regenerate pop 消息后画廊丢图），再清理待生成槽位残留防旧图粘在新正文上
  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: unknown, _opts: unknown, dryRun: unknown) => {
      if (dryRun) return;
      const genType = typeof type === 'string' ? type : '';
      const liveCtx = ctx();
      const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
      const scopeKey = currentAutoChatScopeKey(liveCtx);
      if (genType !== 'quiet' && genType !== 'impersonate') {
        pendingAuto = null;
        lastGenerationStoppedAt = 0;
        activeAutoSession = createLiveAutoIllustSession({
          chatScopeKey: scopeKey,
          genType,
          chat: liveChat,
        });
      }
      if (genType === 'regenerate' || genType === 'swipe') {
        const lastIdx = liveChat.length - 1;
        for (const k of [...autoTriggeredSwipeKeys]) {
          if (k.startsWith(`${scopeKey}::${Math.max(0, lastIdx)}::`)) {
            autoTriggeredSwipeKeys.delete(k);
          }
        }
        const lastMsg = lastIdx >= 0 ? liveChat[lastIdx] : null;
        if (lastMsg && !lastMsg.is_user) {
          const rawMes = typeof lastMsg.mes === 'string' ? lastMsg.mes.trim() : '';
          // 酒馆点击 Regenerate 时常在 GENERATION_STARTED 前先 pop 掉最后一条 AI 消息；此时 lastIdx 指向的是上一条已完结消息，绝不能误清上一楼的正文插图
          const isInPlacePlaceholder = !rawMes || rawMes === '...';
          if (genType === 'swipe' || isInPlacePlaceholder) {
            handleMessageSwipedOrRegenerated(lastIdx, {
              isRegenerate: genType === 'regenerate',
              pendingGeneration: true,
            });
          } else backfillChatGalleryArchiveFromCurrentChat('tail');
          syncFloorsSoon(0, lastIdx);
        }
      }
    });
  }

  if (et.GENERATION_STOPPED) {
    es?.on(et.GENERATION_STOPPED, () => {
      outfitJob?.abort();
      activeAutoSession = null;
      pendingAuto = null;
      lastGenerationStoppedAt = Date.now();
    });
  }

  // 开启「AI 回复自动配图」或「番外特典盲盒自动掉落」时，每次回调实时读取最新 ctx().chat（禁止使用启动期快照），
  // 严格校验候选楼层属于本轮新落地的最新对话尾楼，等待流式输出完全结束后按 (chat, floor, swipe) 唯一去重触发一次生图
  function scheduleAutoIllustForReply(
    rawMesId: unknown,
    rawType: unknown,
    source: 'received' | 'rendered' | 'ended',
  ): void {
    const evtType = typeof rawType === 'string' ? rawType : '';
    if (evtType === 'first_message' || evtType === 'impersonate' || evtType === 'quiet') return;
    if (Date.now() - lastGenerationStoppedAt < 1200) return;

    const cfg = getIllustConfig();
    const wantAutoStory = Boolean(cfg.autoGenerate);
    const wantAutoBonus = Boolean(cfg.bonus && cfg.bonus.triggerMode !== 'off');
    if (!cfg.enabled || cfg.autoGeneratePaused || (!wantAutoStory && !wantAutoBonus && !cfg.trackOutfits)) {
      if (source === 'ended') activeAutoSession = null;
      return;
    }

    const liveCtx = ctx();
    const liveChat: Any[] = Array.isArray(liveCtx?.chat) ? liveCtx.chat : [];
    const scopeKey = currentAutoChatScopeKey(liveCtx);
    const sp = liveCtx?.streamingProcessor;
    const isStillStreaming = Boolean(sp && !sp.isFinished && !sp.isStopped);
    if (isStillStreaming && source !== 'ended') {
      // ENDED 可能略早于宿主清理流状态；只让它预约复核，不允许未完稿直接开工。
      return;
    }

    const id = resolveAutoIllustTargetFloor({
      chat: liveChat,
      rawMesId,
      source,
      session: activeAutoSession,
      currentChatScopeKey: scopeKey,
    });
    if (id === null) return;

    const m: Any = liveChat[id];
    const swipeId = typeof m?.swipe_id === 'number' ? m.swipe_id : 0;
    const runKey = `${scopeKey}::${id}::${swipeId}`;
    if (autoTriggeredSwipeKeys.has(runKey)) return;
    if (pendingAuto?.floor === id && stillOnIllustrationTarget(liveCtx, pendingAuto)) return;
    const target = captureIllustrationTarget(liveCtx, id);
    const session = activeAutoSession;
    pendingAuto = target;

    // 多个完成通知共用同一份目标快照。延迟重试不能换绑新消息、其他会话或用户编辑过的正文。
    const attempt = (retryDepth = 0) => {
      if (pendingAuto !== target) return;
      pendingAuto = null;
      if (activeAutoSession !== session || Date.now() - lastGenerationStoppedAt < 1200) return;
      const nowCtx = ctx();
      if (!stillOnIllustrationTarget(nowCtx, target)) return;
      if (isHostStillGeneratingNow(nowCtx)) {
        if (retryDepth < 40 && session) {
          pendingAuto = target;
          setTimeout(() => attempt(retryDepth + 1), 580);
        }
        return;
      }

      const nowCfg = getIllustConfig();
      const nowWantStory = Boolean(nowCfg.autoGenerate);
      const nowWantBonus = Boolean(nowCfg.bonus && nowCfg.bonus.triggerMode !== 'off');
      if (!nowCfg.enabled || nowCfg.autoGeneratePaused || (!nowWantStory && !nowWantBonus && !nowCfg.trackOutfits)) return;

      const nowChat: Any[] = Array.isArray(nowCtx?.chat) ? nowCtx.chat : [];
      const nowScopeKey = currentAutoChatScopeKey(nowCtx);
      const verifiedId = resolveAutoIllustTargetFloor({
        chat: nowChat,
        rawMesId: id,
        source,
        session: activeAutoSession,
        currentChatScopeKey: nowScopeKey,
      });
      if (verifiedId === null || verifiedId !== id) return;

      const liveMsg: Any = nowChat[id];
      if (!isAiStoryChatMessage(liveMsg)) return;
      const nowSwipeId = typeof liveMsg?.swipe_id === 'number' ? liveMsg.swipe_id : 0;
      const nowKey = `${nowScopeKey}::${id}::${nowSwipeId}`;
      if (autoTriggeredSwipeKeys.has(nowKey)) return;

      const existingStoryIllusts = readMessageIllustrations(liveMsg).filter((it) => !it.bonusMeta);
      if (existingStoryIllusts.length > 0 && nowWantStory && !nowWantBonus && !nowCfg.trackOutfits) {
        autoTriggeredSwipeKeys.add(nowKey);
        activeAutoSession = null;
        return;
      }

      const errGuard = isErroredOrRateLimitedFloorMessage(liveMsg, settings().thinkTags);
      if (errGuard.blocked) {
        console.info(`[StarPort] 主楼 #${id} 检测到 429 或报错输出（${errGuard.reason ?? 'error'}），跳过自动生图`);
        activeAutoSession = null;
        return;
      }

      autoTriggeredSwipeKeys.add(nowKey);
      activeAutoSession = null;

      void (async () => {
        if (nowCfg.trackOutfits) {
          outfitJob?.abort();
          const job = outfitJob = new AbortController();
          try { await trackReplyOutfits(target, job.signal); }
          catch (err) { if (!job.signal.aborted) toast('warning','穿搭分析失败 · ' + err); }
          if (job.signal.aborted || !stillOnIllustrationTarget(ctx(),target)) return;
          const latest = getIllustConfig();
          if (!latest.enabled || latest.autoGeneratePaused || (!latest.autoGenerate && !nowWantBonus)) return;
          if (latest.autoGenerate !== nowWantStory || latest.bonus?.triggerMode !== nowCfg.bonus?.triggerMode) return;
        }
        const bonusCfg = normalizeBonusSettings(nowCfg.bonus);
        const triggerBonusNow = shouldTriggerAutoBonusOnFloor(bonusCfg);
        const activeMode = normalizeDirectorPresets(nowCfg.directorPresets).activeModeId;
        const canSameRound =
          Boolean(nowCfg.autoGenerate) && !existingStoryIllusts.length &&
          triggerBonusNow &&
          bonusCfg.apiMode === 'same_round' &&
          activeMode !== 'comic';

        if (canSameRound) {
          const rolled = drawRandomBonusThemes(bonusCfg, { count: bonusCfg.drawCount });
          await generateIllustrationForMessage(id, {
            isAutoTrigger: true,
            sameRoundBonusThemes: rolled.length > 0 ? rolled : undefined,
          });
          return;
        }

        if (nowCfg.autoGenerate && existingStoryIllusts.length === 0) {
          if (floorGenerationSignal(id)) return;
          const job = generateIllustrationForMessage(id, { isAutoTrigger: true });
          const storySignal = floorGenerationSignal(id);
          await job;
          if (storySignal?.aborted) return;
        }
        const afterCfg = getIllustConfig();
        if (
          stillOnIllustrationTarget(ctx(), target) &&
          afterCfg.enabled && afterCfg.bonus?.triggerMode !== 'off' &&
          !afterCfg.autoGeneratePaused &&
          Date.now() - lastGenerationStoppedAt >= 1200 &&
          triggerBonusNow
        ) {
          await generateBonusBlindBoxForMessage(id, { isAutoBonus: true });
        }
      })();
    };
    setTimeout(() => attempt(), 260);
  }

  es?.on('astra_offline_reply', (message: Any) => {
    const chat = ctx().chat;
    if (message.extra?.astraOffline && chat.at(-1) === message) {
      scheduleAutoIllustForReply(chat.length - 1, 'normal', 'received');
    }
  });

  if (et.MESSAGE_RECEIVED) {
    es?.on(et.MESSAGE_RECEIVED, (mesId: unknown, type: unknown) => {
      scheduleAutoIllustForReply(mesId, type, 'received');
    });
  }

  if (et.GENERATION_ENDED) {
    es?.on(et.GENERATION_ENDED, (chatLen?: unknown) => {
      if (!activeAutoSession) return;
      scheduleAutoIllustForReply(chatLen, undefined, 'ended');
    });
  }

  // 支持外部插件主动派发批量删图事件，并在切回页面或初始进入存档时静默核对磁盘文件是否已被移除
  if (typeof window !== 'undefined') {
    const onExternalDeleted = (ev: Event) => {
      const detail = (ev as CustomEvent<{ paths?: unknown; url?: unknown }>).detail;
      const list: string[] = [];
      if (Array.isArray(detail?.paths)) {
        for (const p of detail.paths) if (typeof p === 'string' && p.trim()) list.push(p);
      }
      if (typeof detail?.url === 'string' && detail.url.trim()) list.push(detail.url);
      if (list.length) {
        const removed = pruneChatIllustrationsByImagePaths(list);
        if (removed > 0) syncAllChatIllustrationsSoon(0);
      }
    };
    window.addEventListener('starmap:images-deleted', onExternalDeleted);
    window.addEventListener('bai-discord-gallery:images-deleted', onExternalDeleted);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') scheduleReconciliation(500);
      else clearTimeout(reconcileTimer);
    });
  }

  syncAllChatIllustrationsSoon(80);
}
