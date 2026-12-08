/**
 * 聊天消息楼层插图挂载器：
 * 1. 在每条 AI 消息右上角操作栏挂载「🎨 插图」按钮；
 * 2. 开启「AI 回复自动配图」时，监听 MESSAGE_RECEIVED 自动为最新 AI 回复生成插图；
 * 3. 根据配置（默认 `inline` 轻小说原句下方内嵌）利用 `findBestParagraphIndex` 匹配 `.mes_text` 段落，
 *    将交互式插图卡片精准挂在对应描写段落正下方（找不到原句时自动挂在 `.mes_text` 末尾兜底）；
 * 4. 插图卡支持：点击大图灯箱预览、展开分槽 Tag 微调重绘、一键设为当前 User 头像、用此图新建人设、下载与删除。
 */
import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import {
  DISPLAY_SIZE_HEIGHTS,
  findBestParagraphIndex,
  fmtPct1,
  formatNaiSpendCompact,
  formatNaiSpendShort,
  formatNaiSpendTooltip,
  formatNaiTierLabel,
  isAiStoryChatMessage,
  isErroredOrRateLimitedFloorMessage,
  isStoryChatMessage,
  NAI_MODELS,
  OAI_IMAGE_MODELS,
  shouldTriggerAutoBonusOnFloor,
  type CastKind,
  type DirectorScenePlan,
  type MessageIllustration,
} from '../../core/illust';
import { confirmText, ctx, settings, toast, type Any, type IllustBackendId } from '../../st/st';
import {
  addIllustrationToUserRotation,
  bindImageAsCharacterRef,
  cancelFloorGeneration,
  cancelIllustCardGeneration,
  createNewUserPersonaFromIllustration,
  fetchNaiSubscriptionQuota,
  floorErrors,
  generateBonusBlindBoxForMessage,
  generateIllustrationForMessage,
  generatingFloorAnchors,
  generatingFloors,
  generatingIllusts,
  getIllustConfig,
  handleMessageSwipedOrRegenerated,
  illustErrors,
  illustTick,
  naiQuotaLoading,
  naiQuotaSnap,
  openBonusBoxDialog,
  pruneChatIllustrationsByImagePaths,
  pruneChatTimelineForCurrentFloors,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
  refreshNaiSubscriptionQuota,
  removeIllustrationAndFile,
  setAutoGeneratePaused,
  setIllustrationAsCurrentUserAvatar,
  setMessageIllustrationCollapsed,
  switchIllustrationVersion,
  unwrapMessageBonusIllustration,
  updateIllustConfig,
} from './engine';
import { openStarPaint } from '../../ui/views';
import { collectStoryParagraphBlocks, MOUNT_CLS, mountHostInStory, STATUS_MOUNT_CLS } from './domStory';
import { openNaiInspector } from './naiInspect';
import { Tag } from '../../ui/common';
import { MoreMenu, type MoreItem } from '../../ui/Menu';
import { NaiQuotaBar } from '../../ui/NaiQuotaBar';

const BTN_CLS = 'stm-mes-illust-btn';
const BONUS_BTN_CLS = 'stm-mes-bonus-btn';
/** 会话内刚拆开盲盒的插图 ID（触发典藏画框揭晓闪光动画） */
const recentlyUnwrappedSet = new Set<string>();

/** 全屏灯箱预览状态 */
export const lightboxIllust = signal<MessageIllustration | null>(null);
export const lightboxContext = signal<{ messageId: number; illustId: string } | null>(null);

export function openIllustrationLightbox(item: MessageIllustration, messageId?: number): void {
  lightboxIllust.value = item;
  lightboxContext.value = typeof messageId === 'number' && messageId >= 0 ? { messageId, illustId: item.id } : null;
}

function downloadImage(url: string, name: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/[\\/:*?"<>|]+/g, '_')}.png`;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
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

function IllustCard({ messageId, item }: { messageId: number; item: MessageIllustration }) {
  void illustTick.value;
  const liveQuotaSnap = naiQuotaSnap.value;
  const quotaLoading = naiQuotaLoading.value;
  const cfg = getIllustConfig();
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
  const [charTags, setCharTags] = useState(item.plan.charDynamicTags);
  const [userTags, setUserTags] = useState(item.plan.userDynamicTags);
  const [interTags, setInterTags] = useState(item.plan.interactionTags);
  const [sceneTags, setSceneTags] = useState(item.plan.sceneTags);
  const [busyAvatar, setBusyAvatar] = useState(false);

  // 切换历史版本或外部折叠状态变更时同步
  useEffect(() => {
    setCast(item.plan.cast);
    setOrientation(item.plan.orientation ?? (item.width > item.height ? 'landscape' : 'portrait'));
    setCaptionZh(item.plan.captionZh);
    setAnchorText(item.plan.anchorText);
    setCharTags(item.plan.charDynamicTags);
    setUserTags(item.plan.userDynamicTags);
    setInterTags(item.plan.interactionTags);
    setSceneTags(item.plan.sceneTags);
  }, [item.activeVersionIndex, item.imageUrl]);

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
  const maxHeightPx = DISPLAY_SIZE_HEIGHTS[cfg.displaySize ?? 'medium'];

  const toggleCollapse = (next: boolean) => {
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

  const buildCurrentPlan = (): DirectorScenePlan => ({
    cast,
    orientation,
    captionZh: captionZh.trim() || item.plan.captionZh,
    anchorText: anchorText.trim() || item.plan.anchorText,
    charDynamicTags: charTags,
    userDynamicTags: userTags,
    interactionTags: interTags,
    sceneTags: sceneTags,
    ...(item.plan.nlSummary ? { nlSummary: item.plan.nlSummary } : {}),
    ...(cast !== 'scenery' && item.plan.presentCharacters?.length
      ? { presentCharacters: item.plan.presentCharacters }
      : {}),
  });

  const onRedraw = () => {
    const nextPlan = buildCurrentPlan();
    setEditing(false);
    void generateIllustrationForMessage(messageId, {
      overridePlan: nextPlan,
      replaceIllustId: item.id,
      forceRandomSeed: true,
    });
  };

  const onQuickRegenerate = () => {
    void generateIllustrationForMessage(messageId, {
      overridePlan: buildCurrentPlan(),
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

  if (item.bonusMeta && !item.bonusMeta.unwrapped) {
    const boxStyle = item.bonusMeta.boxStyle || 'starlight';
    const boxIcon =
      boxStyle === 'capsule'
        ? 'fa-circle-dot'
        : boxStyle === 'envelope'
          ? 'fa-envelope-open-text'
          : 'fa-gift';
    return (
      <div
        class={`stm-bonus-sealed-box theme-${boxStyle}`}
        role="button"
        tabIndex={0}
        onClick={() => {
          recentlyUnwrappedSet.add(item.id);
          unwrapMessageBonusIllustration(messageId, item.id);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            recentlyUnwrappedSet.add(item.id);
            unwrapMessageBonusIllustration(messageId, item.id);
          }
        }}
        title="点击拆开番外特典盲盒，揭晓典藏小卡"
      >
        <div class="stm-bonus-box-emblem" aria-hidden="true">
          <i class={`fa-solid ${boxIcon}`} />
        </div>
        <div class="stm-bonus-box-copy">
          <span class="stm-bonus-box-kicker">✦ 星绘番外特典盲盒 · 待拆封</span>
          <b>「{item.bonusMeta.categoryLabel}」系列特典小卡已送达</b>
          <small>轻点任意处拆开盲盒 ✨</small>
        </div>
        <button
          type="button"
          class="stm-bonus-box-del"
          title="移除此盲盒"
          onClick={(e) => {
            e.stopPropagation();
            void removeIllustrationAndFile(messageId, item.id, { deleteDiskFile: true });
          }}
        >
          <i class="fa-solid fa-xmark" />
        </button>
      </div>
    );
  }

  if (collapsed) {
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
    { icon: 'fa-user-plus', text: '用此图新建 User 人设', onClick: () => { void createNewUserPersonaFromIllustration(item.imageUrl); } },
    { icon: 'fa-magnifying-glass-sparkles', text: '解析此图画师串与参数', onClick: () => { void onInspectImage(); } },
    { icon: 'fa-eye-slash', text: '隐藏收起插图', onClick: () => toggleCollapse(true) },
    { icon: 'fa-download', text: '下载保存原图', onClick: () => downloadImage(item.imageUrl, item.plan.captionZh || 'illust') },
    { icon: 'fa-trash-can', text: '从本楼移除并清理原图', danger: true, onClick: () => { void removeIllustrationAndFile(messageId, item.id, { deleteDiskFile: true }); } },
  ];

  const oaiKnownModels = OAI_IMAGE_MODELS.map((m) => m.id as string);
  const curOaiModel = cfg.oaiModel || 'image-2';

  const isBonusCard = Boolean(item.bonusMeta);
  const justUnwrapped = isBonusCard && recentlyUnwrappedSet.has(item.id);

  return (
    <figure
      class={`stm-illust-card ${cardBusy ? 'is-regenerating' : ''} ${isBonusCard ? 'is-bonus-frame' : ''} ${justUnwrapped ? 'is-just-unwrapped' : ''}`}
      data-illust-id={item.id}
    >
      {item.bonusMeta && (
        <div class="stm-bonus-frame-ribbon">
          <span>
            <i class="fa-solid fa-sparkles fa-wand-magic-sparkles" /> 番外特典 · {item.bonusMeta.categoryLabel}
          </span>
          <b>{item.bonusMeta.themeName}</b>
        </div>
      )}
      <div class="stm-illust-img-wrap" onClick={() => openIllustrationLightbox(item, messageId)} title="点击放大查看原图">
        <img
          src={item.imageUrl}
          alt={item.plan.captionZh}
          loading="lazy"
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
              <button
                type="button"
                class="stm-img-act-btn"
                title="下载保存原图"
                aria-label="下载原图"
                onClick={() => {
                  setQuickRailOpen(false);
                  downloadImage(item.imageUrl, item.plan.captionZh || 'illust');
                }}
              >
                <i class="fa-solid fa-download" />
                <span>原图</span>
              </button>
              <button
                type="button"
                class="stm-img-act-btn"
                title="隐藏收起此插图（点击折叠细条可随时展开）"
                aria-label="隐藏插图"
                onClick={() => {
                  setQuickRailOpen(false);
                  toggleCollapse(true);
                }}
              >
                <i class="fa-solid fa-eye-slash" />
                <span>隐藏</span>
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
            <span class="stm-ver-num">{verIdx + 1} / {verCount}</span>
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
            onClick={() => setEditing(!editing)}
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
            <button
              type="button"
              class="stn-iconbtn stm-nai-q-refresh"
              disabled={quotaLoading}
              title="实时刷新当前 Key 剩余 Anlas 与 V5 电池额度"
              aria-label="刷新当前 Key 额度"
              onClick={() => { void refreshNaiSubscriptionQuota({ quiet: false }); }}
            >
              <i class={`fa-solid fa-rotate ${quotaLoading ? 'fa-spin' : ''}`} />
            </button>
            <button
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
                <button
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
                <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={onQuickRegenerate}>重试重绘</button>
                <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditing(true)}>微调参数</button>
                <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={clearCardErr}>关闭提示</button>
              </div>
            </div>
          )}
        </div>
      )}

      {editing && (
        <div class="stm-illust-editor" onClick={(e) => e.stopPropagation()}>
          <NaiQuotaBar compact />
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
              <select class="text_pole stn-select" value={cast} onChange={(e) => setCast((e.currentTarget as HTMLSelectElement).value as CastKind)}>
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
          {cast !== 'user' && cast !== 'scenery' && (
            <label class="stn-field">
              <span class="stn-field-head"><span class="stn-field-label">角色动态神态 / 动作 / 临时服饰 Tag</span></span>
              <input class="text_pole" value={charTags} placeholder="例如 smiling, looking at viewer, white dress" onInput={(e) => setCharTags((e.currentTarget as HTMLInputElement).value)} />
            </label>
          )}
          {(cast === 'user' || cast === 'both') && (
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
          <label class="stn-field">
            <span class="stn-field-head"><span class="stn-field-label">锚定正文原句</span><small class="stn-field-hint">用于定位内嵌段落</small></span>
            <input class="text_pole" value={anchorText} onInput={(e) => setAnchorText((e.currentTarget as HTMLInputElement).value)} />
          </label>
          <details class="stm-illust-raw-preview">
            <summary>查看上次发送给 {item.backend} 的完整提示词（Seed: {item.seed}）</summary>
            <code>{item.assembled.fullPrompt}</code>
          </details>
          <div class="stm-illust-editor-foot">
            <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditing(false)}>取消</button>
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!!cardBusy} onClick={onRedraw}>
              <i class="fa-solid fa-rotate" /> 按修改后的槽位重绘
            </button>
          </div>
        </div>
      )}
    </figure>
  );
}

function FloorStatusBox({ messageId }: { messageId: number }) {
  void illustTick.value;
  const cfg = getIllustConfig();
  const busy = generatingFloors.value[messageId];
  const err = floorErrors.value[messageId];
  const [manualOpen, setManualOpen] = useState(false);
  const [manualScene, setManualScene] = useState('upper body, looking at viewer, detailed background');
  const [manualCast, setManualCast] = useState<CastKind>('char');

  if (!busy && !err) return null;

  return (
    <div class={`stm-floor-status ${err ? 'is-error' : 'is-busy'}`}>
      {busy && (
        <div class="stm-floor-busy-line">
          <div class="stm-floor-busy-main">
            <span class="stn-think-spin" />
            <span>{busy}</span>
          </div>
          <div class="stm-floor-busy-acts">
            <button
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
            <i class="fa-solid fa-triangle-exclamation" />
            <span>生图未完成：{err}</span>
          </div>
          <div class="stm-floor-err-btns">
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => { void generateIllustrationForMessage(messageId); }}>重试生图</button>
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
            <button type="button" class="stn-btn stn-btn-small stn-btn-quiet" onClick={() => {
              const next = { ...floorErrors.value };
              delete next[messageId];
              floorErrors.value = next;
            }}>关闭提示</button>
          </div>
          {manualOpen && (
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
    <div class="stm-lightbox stn-scope" role="dialog" aria-modal="true" aria-label={liveItem.plan.captionZh || '插图预览'} onClick={closeLb}>
      <div class="stm-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <div class="stm-lightbox-stage">
          <img src={liveItem.imageUrl} alt={liveItem.plan.captionZh} />
          {lbCtx && verCount > 1 && (
            <div class="stm-ver-overlay" role="group" aria-label="切换重绘版本">
              <button type="button" class="stm-ver-btn" title="上一版 (←)" aria-label="上一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, -1)}>‹</button>
              <span class="stm-ver-num">{verIdx + 1} / {verCount}</span>
              <button type="button" class="stm-ver-btn" title="下一版 (→)" aria-label="下一版" onClick={() => switchIllustrationVersion(lbCtx.messageId, lbCtx.illustId, 1)}>›</button>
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
              {liveItem.backend} · {liveItem.model} · {liveItem.width}×{liveItem.height} · Seed {liveItem.seed}
              {liveItem.naiSpend && ` · ⚡ ${formatNaiSpendShort(liveItem.naiSpend)}（剩 ${liveItem.naiSpend.remainingAnlas.toLocaleString('zh-CN')} Anlas${liveItem.naiSpend.remainingBatteryPercent !== null ? ` / 电量 ${liveItem.naiSpend.remainingBatteryPercent}%` : ''}）`}
            </small>
          </div>
          <div class="stm-lightbox-btns">
            <button
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => {
                closeLb();
                openStarPaint('gallery');
              }}
            >
              <i class="fa-regular fa-images" /> 打开画廊
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => { void setIllustrationAsCurrentUserAvatar(liveItem.imageUrl); }}>
              <i class="fa-solid fa-user-check" /> 设为当前 User 头像
            </button>
            <button type="button" class="stn-btn stn-btn-small" title="加入当前 User 的轮换池，不替换头像"
              onClick={() => { void addIllustrationToUserRotation(liveItem.imageUrl, liveItem.plan.captionZh); }}>
              <i class="fa-solid fa-images" /> 加入头像轮换池
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => downloadImage(liveItem.imageUrl, liveItem.plan.captionZh || 'illust')}>
              <i class="fa-solid fa-download" /> 下载原图
            </button>
            {lbCtx && (
              <button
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
    el.classList.toggle('is-busy', busy);
    el.classList.toggle('fa-palette', !busy);
    el.classList.toggle('fa-spinner', busy);
    el.classList.toggle('fa-spin', busy);
    el.title = busy
      ? `第 #${mesId} 楼：${generatingFloors.value[mesId]}（点击立即停止）`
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
    void generateIllustrationForMessage(id);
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

function syncSingleMessageDom(mesEl: Element): void {
  const rawId = mesEl.getAttribute('mesid');
  if (rawId === null) return;
  const mesId = Number(rawId);
  if (!Number.isFinite(mesId) || mesId < 0) return;

  const c = ctx();
  const message = c.chat?.[mesId];
  if (!isStoryChatMessage(message)) return;

  const cfg = getIllustConfig();
  ensureMesButton(mesEl, mesId, cfg.enabled);
  ensureMesBonusButton(mesEl, mesId, Boolean(cfg.enabled && !message.is_user && cfg.bonus?.showFloorBtn !== false));

  const mesText = mesEl.querySelector(':scope > .mes_block .mes_text') ?? mesEl.querySelector('.mes_text');
  if (!mesText) return;

  // 先清掉旧的状态条与插图挂载点，再按当前叶子段落精准挂载（包含「划线生图」的段落级原位状态条）
  mesEl.querySelectorAll(`.${STATUS_MOUNT_CLS}`).forEach((el) => {
    render(null, el);
    el.remove();
  });
  clearMounts(mesText);

  const blocks = collectStoryParagraphBlocks(mesText);
  const paraTexts = blocks.map((el) => (el.textContent || '').trim());

  // 1) 同步整楼加载中 / 报错状态条（单图重绘已在对应 IllustCard 底部原位渲染，不再跑到整楼末尾；划线生图直接挂在所选段落下方）
  const hasStatus = Boolean(generatingFloors.value[mesId] || floorErrors.value[mesId]);
  if (hasStatus) {
    const statusHost = document.createElement('div');
    statusHost.className = `${STATUS_MOUNT_CLS} stn-scope`;
    const anchorHint = generatingFloorAnchors.value[mesId];
    const statusParaIdx = cfg.placement === 'inline' && anchorHint
      ? findBestParagraphIndex(paraTexts, anchorHint, { allowLooseKeywordMatch: true })
      : -1;
    if (statusParaIdx >= 0) {
      mountHostInStory(mesText, blocks, statusParaIdx, anchorHint, statusHost);
    } else if (mesText.parentElement) {
      mesText.after(statusHost);
    } else {
      mesText.appendChild(statusHost);
    }
    render(<FloorStatusBox messageId={mesId} />, statusHost);
  }

  // 2) 同步本楼层的所有插图卡片（支持轻小说式正文原句下方精准内嵌）
  const list = cfg.enabled ? readMessageIllustrations(message) : [];
  if (!list.length) {
    return;
  }

  // 聚合落到同一段落后的多张插图（保持生成先后顺序；番外特典盲盒统一挂在当楼末尾典藏位 idx = -1）
  const groupedByPara = new Map<number, MessageIllustration[]>();
  for (const item of list) {
    let idx = item.bonusMeta
      ? -1
      : cfg.placement === 'inline'
        ? findBestParagraphIndex(paraTexts, item.plan.anchorText)
        : -1;
    // 若开启了文中内嵌但原句因跨轮微调仍未直接命中，尝试结合中文画面标题做宽松定位
    if (!item.bonusMeta && cfg.placement === 'inline' && idx === -1 && item.plan.captionZh) {
      idx = findBestParagraphIndex(paraTexts, `${item.plan.anchorText} ${item.plan.captionZh}`, { allowLooseKeywordMatch: true });
    }
    const arr = groupedByPara.get(idx) ?? [];
    arr.push(item);
    groupedByPara.set(idx, arr);
  }

  for (const [pIdx, items] of groupedByPara.entries()) {
    const host = document.createElement('div');
    host.className = `${MOUNT_CLS} stn-scope`;
    mountHostInStory(mesText, blocks, pIdx, items[0]?.plan.anchorText ?? '', host);
    render(
      <>
        {items.map((it) => (
          <IllustCard key={it.id} messageId={mesId} item={it} />
        ))}
      </>,
      host,
    );
  }
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;
export function syncAllChatIllustrationsSoon(delay = 20): void {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    document.querySelectorAll('#chat > .mes').forEach(syncSingleMessageDom);
  }, delay);
}

let installed = false;
export function installIllustChatIntegration(): void {
  if (installed) return;
  installed = true;

  illustTick.subscribe(() => {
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
    syncAllChatIllustrationsSoon(15);
  });
  generatingFloors.subscribe(() => syncAllChatIllustrationsSoon(10));
  generatingFloorAnchors.subscribe(() => syncAllChatIllustrationsSoon(10));
  floorErrors.subscribe(() => syncAllChatIllustrationsSoon(10));
  generatingIllusts.subscribe(() => syncAllChatIllustrationsSoon(10));
  illustErrors.subscribe(() => syncAllChatIllustrationsSoon(10));

  const c = ctx();
  const es = c.eventSource;
  const et = c.eventTypes ?? {};

  for (const k of ['CHAT_CHANGED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MORE_MESSAGES_LOADED']) {
    if (et[k]) {
      es?.on(et[k], () => {
        if (k === 'CHAT_CHANGED') {
          illustTick.value++;
          setTimeout(() => { void reconcileMissingChatIllustrations(); }, 700);
        }
        syncAllChatIllustrationsSoon(30);
      });
    }
  }

  if (et.MESSAGE_DELETED) {
    es?.on(et.MESSAGE_DELETED, () => {
      pruneChatTimelineForCurrentFloors();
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
      const id = Number(mesId);
      if (Number.isFinite(id) && id >= 0) {
        handleMessageSwipedOrRegenerated(id, {
          previousSwipeId: typeof meta?.previousSwipeId === 'number' ? meta.previousSwipeId : undefined,
          pendingGeneration: Boolean(meta?.pendingGeneration),
        });
      }
      syncAllChatIllustrationsSoon(0);
    });
  }

  // 点击「重新生成 (regenerate)」或「swipe 生成」启动瞬间：提前清理目标楼层残留顶层插图，杜绝生成期间或落盘后旧图回魂
  if (et.GENERATION_STARTED) {
    es?.on(et.GENERATION_STARTED, (type: unknown, _opts: unknown, dryRun: unknown) => {
      if (dryRun) return;
      if (type === 'regenerate' || type === 'swipe') {
        const lastIdx = Array.isArray(c.chat) ? c.chat.length - 1 : -1;
        if (lastIdx >= 0 && c.chat[lastIdx] && !c.chat[lastIdx].is_user) {
          handleMessageSwipedOrRegenerated(lastIdx, {
            isRegenerate: type === 'regenerate',
            pendingGeneration: true,
          });
          syncAllChatIllustrationsSoon(0);
        }
      }
    });
  }

  let lastGenerationStoppedAt = 0;
  if (et.GENERATION_STOPPED) {
    es?.on(et.GENERATION_STOPPED, () => {
      lastGenerationStoppedAt = Date.now();
    });
  }

  // 开启「AI 回复自动配图」或「番外特典盲盒自动掉落」时，在收到角色新回复后自动触发导演拆解与生图（遇到手动暂停、玩家中途点停止、主楼 429 或报错时静默跳过）
  if (et.MESSAGE_RECEIVED) {
    es?.on(et.MESSAGE_RECEIVED, (mesId: unknown, type: unknown) => {
      if (type === 'first_message' || type === 'impersonate') return;
      if (Date.now() - lastGenerationStoppedAt < 1200) return;
      const cfg = getIllustConfig();
      const wantAutoStory = Boolean(cfg.autoGenerate);
      const wantAutoBonus = Boolean(cfg.bonus && cfg.bonus.triggerMode !== 'off');
      if (!cfg.enabled || cfg.autoGeneratePaused || (!wantAutoStory && !wantAutoBonus)) return;
      const id = Number(mesId);
      const m: Any = c.chat?.[id];
      if (!Number.isFinite(id) || id < 0 || !isAiStoryChatMessage(m)) return;
      const errGuard = isErroredOrRateLimitedFloorMessage(m, settings().thinkTags);
      if (errGuard.blocked) {
        console.info(`[StarPort] 主楼 #${id} 检测到 429 或报错输出（${errGuard.reason ?? 'error'}），跳过自动生图`);
        return;
      }
      setTimeout(() => {
        if (Date.now() - lastGenerationStoppedAt < 1200) return;
        const liveCfg = getIllustConfig();
        if (!liveCfg.enabled || liveCfg.autoGeneratePaused) return;
        const liveMsg: Any = c.chat?.[id];
        if (!isAiStoryChatMessage(liveMsg)) return;
        if (isErroredOrRateLimitedFloorMessage(liveMsg, settings().thinkTags).blocked) return;

        void (async () => {
          if (liveCfg.autoGenerate) {
            await generateIllustrationForMessage(id, { isAutoTrigger: true });
          }
          const afterCfg = getIllustConfig();
          if (
            afterCfg.enabled &&
            !afterCfg.autoGeneratePaused &&
            Date.now() - lastGenerationStoppedAt >= 1200 &&
            shouldTriggerAutoBonusOnFloor(afterCfg.bonus)
          ) {
            await generateBonusBlindBoxForMessage(id, { isAutoBonus: true });
          }
        })();
      }, 220);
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
      if (document.visibilityState === 'visible') {
        setTimeout(() => { void reconcileMissingChatIllustrations(); }, 500);
      }
    });
  }
  setTimeout(() => { void reconcileMissingChatIllustrations(); }, 1200);

  syncAllChatIllustrationsSoon(80);
}
