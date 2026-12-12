/**
 * 聊天工具箱 › 「插图」页签：
 * 1. 顶部高频配图台：通道状态速览 + 一键为最新楼出图 + 画风/方案快切 + 张数/并发/自动配图；
 * 2. 角色锁脸库（同角色卡共用）：顶部内置「直接用本卡封面锁脸」与「按需开启 User 锁脸」两个一键槽位，下方管理本卡共用的全部具名角色锁脸档案；
 * 3. 本存档插图画廊：时间轴缩略图网格，支持放大预览、定位楼层、一键钉为角色锁脸参考图或设为 User 头像。
 */
import { useEffect, useState } from 'preact/hooks';
import {
  ILLUST_WIDE_FIT_OPTIONS,
  isStoryChatMessage,
  listDirectorModeOptions,
  NAI_MODELS,
  OAI_IMAGE_MODELS,
  resolveStylePresetSource,
  summarizeFloorPreviewText,
  type CastKind,
} from '../core/illust';
import { charsTick } from '../shell/characters';
import { askText, ctx, currentCharacter, settings, toast, type Any, type IllustBackendId } from '../st/st';
import {
  activateStylePreset,
  activeStylePreset,
  activeVibeItems,
  allIllustProfiles,
  allVibeItems,
  applyIllustProfile,
  cancelAllIllustGenerations,
  clearCurrentCardIllustOverride,
  currentCardIllustOverrideInfo,
  generateIllustrationForMessage,
  generateManualFloorIllustration,
  generatingFloors,
  generatingIllusts,
  getBonusSettings,
  getDirectorPresets,
  getIllustConfig,
  activeMemoryBookNames,
  hasBaiBaiBookAvailable,
  illustTick,
  inspectBaiBaiSnapshot,
  openBonusBoxDialog,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
  saveCurrentAsIllustProfile,
  setActiveDirectorMode,
  setAutoGeneratePaused,
  toggleAutoGeneratePaused,
  updateBonusSettings,
  updateIllustConfig,
  visibleStylePresets,
} from '../tools/illust/engine';
import { CharacterRosterSection } from './CharacterRosterSection';
import { IllustGalleryPanel } from './IllustGalleryPanel';
import { NaiQuotaBar } from './NaiQuotaBar';
import { Empty, Tag, Toggle } from './common';
import { personaTick, watchPersonas } from './pages/parts';
import { ILLUSTRATION_NAME } from '../core/name';
import type { IllustStudioTab } from './views';
import { openCardLocal, openCurrent } from './current/navigation';
import { CurrentLine } from './current/Line';
import type { DrawDraft, DrawFold } from './current/drawDraft';
import { openNaiInspector } from '../tools/illust/naiInspect';
import { openIllustrationLightbox } from '../tools/illust/inlineMount';
import { CardDirectorConnection } from './pages/CardDirectorConnection';
const openStarPaint = (tab: IllustStudioTab) => openCardLocal({ kind: 'illust', tab });

const CHAT_BACKENDS: { id: IllustBackendId; label: string; icon: string }[] = [
  { id: 'novelai', label: 'NovelAI', icon: 'fa-wand-sparkles' },
  { id: 'openai', label: 'GPT 生图', icon: 'fa-cloud-bolt' },
  { id: 'sdwebui', label: 'SD', icon: 'fa-microchip' },
  { id: 'comfyui', label: 'Comfy', icon: 'fa-diagram-project' },
];

export function IllustChatView({ draft, initialTab = 'draw' }: { draft: DrawDraft; initialTab?: 'draw' | 'roster' | 'gallery' }) {
  void illustTick.value;
  void charsTick.value;
  void personaTick.value;
  const c = ctx();
  const char = currentCharacter();

  useEffect(watchPersonas, []);
  useEffect(() => {
    void reconcileMissingChatIllustrations();
  }, [char?.avatar, c.chatId]);
  const chat: Any[] = Array.isArray(c.chat) ? c.chat : [];
  const cfg = getIllustConfig();
  const isGptMode = cfg.backend === 'openai';
  const style = activeStylePreset();
  const allStyles = visibleStylePresets();
  const bbi = inspectBaiBaiSnapshot();
  const savedProfiles = allIllustProfiles();
  const hasAnyProfiles = savedProfiles.length > 0;
  const dp = getDirectorPresets();
  const directorModes = listDirectorModeOptions(dp);
  const activeDirectorOpt = directorModes.find((m) => m.id === dp.activeModeId) ?? directorModes[0];
  const allVibes = cfg.backend === 'novelai' ? allVibeItems() : [];
  const activeVibes = cfg.backend === 'novelai' ? activeVibeItems(cfg) : [];
  const bookOnline = hasBaiBaiBookAvailable();

  const [chatSubTab, setChatSubTab] = useState(initialTab);
  const manualOpen = draft.manualOpen.value;
  const manualMode = draft.manualMode.value;
  const manualCast = draft.manualCast.value;
  const manualInput = draft.manualInput.value;
  const pickedFloor = draft.pickedFloor.value;
  const foldProps = (name: DrawFold) => ({
    open: draft.expanded.has(name),
    onToggle: (e: Event) => {
      if ((e.currentTarget as HTMLDetailsElement).open) draft.expanded.add(name);
      else draft.expanded.delete(name);
    },
  });

  // 收集全部剧情楼层（包含被酒馆 /hide 或总结插件自动隐藏的历史楼层 #0..#N 以及玩家楼层，剔除真系统通知并剥离预设水印）
  const extraThinkTags = settings().thinkTags;
  const storyFloors: { id: number; isUser: boolean; snippet: string }[] = [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    if (isStoryChatMessage(m)) {
      const clean = summarizeFloorPreviewText(String(m.mes ?? ''), extraThinkTags, 20);
      storyFloors.push({
        id: i,
        isUser: Boolean(m.is_user),
        snippet: clean || (m.name ? String(m.name) : '剧情楼层'),
      });
    }
  }
  const lastAiFloor = storyFloors.find((f) => !f.isUser)?.id ?? (storyFloors[0]?.id ?? -1);
  const activeTargetFloor = pickedFloor >= 0 && storyFloors.some((f) => f.id === pickedFloor) ? pickedFloor : lastAiFloor;

  // 收集本存档在当前生效 Swipe 下的所有插图
  const gallery: { floor: number; item: ReturnType<typeof readMessageIllustrations>[number] }[] = [];
  chat.forEach((m, idx) => {
    for (const it of readMessageIllustrations(m)) {
      gallery.push({ floor: idx, item: it });
    }
  });

  const targetPic = gallery.find(row => row.floor === activeTargetFloor && row.item.imageUrl)?.item;
  const targetText = activeTargetFloor >= 0
    ? summarizeFloorPreviewText(String(chat[activeTargetFloor]?.mes ?? ''), extraThinkTags, 85) : '';
  const busyFloorList = Object.entries(generatingFloors.value);
  const busyCardCount = Object.keys(generatingIllusts.value).length;
  const anyGenerating = busyFloorList.length > 0 || busyCardCount > 0;
  const autoPaused = Boolean(cfg.autoGenerate && cfg.autoGeneratePaused);

  if (!char && !c.groupId) {
    return (
      <div class="stn-page">
        <Empty>
          先打开一张角色卡开始聊天，就能在这里使用角色库、生成轻小说式内嵌插图。
          <div class="stm-sec-act-group" style={{ marginTop: '12px' }}>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => openStarPaint('gallery')}>大屏画廊</button>
            <button type="button" class="stn-btn stn-btn-primary" onClick={() => openStarPaint('conn')}>打开{ILLUSTRATION_NAME}全局设置 ›</button>
          </div>
        </Empty>
      </div>
    );
  }

  const gptSizeText = cfg.oaiSizeMode === 'auto-gpt' || cfg.oaiSizeMode === 'auto-dalle'
    ? '自动横竖'
    : cfg.oaiSizeMode === 'custom'
      ? `${cfg.portraitWidth || 1024}×${cfg.portraitHeight || 1536}`
      : '1024×1024';
  const gptQualitySuffix = cfg.oaiQuality && cfg.oaiQuality !== 'none' ? ` · ${cfg.oaiQuality}` : '';
  const orientLabel = isGptMode
    ? `${gptSizeText}${gptQualitySuffix}`
    : (cfg.orientationMode === 'auto' ? '自动横竖' : cfg.orientationMode === 'landscape' ? '固定横图' : '固定竖图');
  const cardOverride = currentCardIllustOverrideInfo();
  const oaiKnownIds = OAI_IMAGE_MODELS.map((m) => m.id as string);
  const curOaiModel = cfg.oaiModel || 'image-2';

  const promptCustomOaiModel = async () => {
    const val = await askText('自定义 GPT / OpenAI 生图模型名', curOaiModel, '保存模型');
    if (val) {
      updateIllustConfig({ oaiModel: val }, { syncCardOverride: true });
      toast('success', `已切换生图模型为「${val}」`);
    }
  };

  return (
    <div class="stn-page stn-card-page stm-draw-view">
      <div class="stm-studio-segbar" role="tablist" aria-label="聊天星绘分区">
        <button
          type="button"
          role="tab"
          aria-selected={chatSubTab === 'draw'}
          class={chatSubTab === 'draw' ? 'active' : ''}
          onClick={() => setChatSubTab('draw')}
        >
          <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 配图
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={chatSubTab === 'roster'}
          class={chatSubTab === 'roster' ? 'active' : ''}
          onClick={() => setChatSubTab('roster')}
        >
          <i class="fa-solid fa-users-viewfinder" aria-hidden="true" /> 角色库
        </button>
        <button
          type="button"
          role="tab"
          title={'画廊 · ' + gallery.length}
          aria-selected={chatSubTab === 'gallery'}
          class={chatSubTab === 'gallery' ? 'active' : ''}
          onClick={() => setChatSubTab('gallery')}
        >
          <i class="fa-solid fa-images" aria-hidden="true" /> 画廊
        </button>
      </div>

      {chatSubTab === 'draw' && (() => {
        const missingBackendKey =
          (isGptMode && (!cfg.oaiApiUrl.trim() || (!cfg.oaiApiKey.trim() && !cfg.oaiApiRef))) ||
          (cfg.backend === 'novelai' && cfg.naiMode === 'direct' && !cfg.naiApiKey.trim());
        return (
          <div class="stm-draw-face">
            <section class="stm-current-box stm-current-pad stm-draw-lead">
              <div class="stm-draw-pick">
                <b>本次配图</b>
                {storyFloors.length > 0 && (
                  <select
                    class="text_pole stn-select stm-floor-pick"
                    aria-label="选择目标生图楼层"
                    value={pickedFloor >= 0 && storyFloors.some((f) => f.id === pickedFloor) ? String(pickedFloor) : 'latest'}
                    onChange={(e) => {
                      const v = (e.currentTarget as HTMLSelectElement).value;
                      draft.pickedFloor.value = v === 'latest' ? -1 : Number(v);
                    }}
                  >
                    <option value="latest">最新楼 (#{lastAiFloor})</option>
                    {storyFloors.map((f) => (
                      <option key={f.id} value={String(f.id)}>
                        #{f.id}{f.id === lastAiFloor ? ' (最新)' : ''}{f.isUser ? ' [玩家]' : ''} · {f.snippet}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {targetPic && <button type="button" class="stm-draw-preview" aria-label="查看这层的插图"
                onClick={() => openIllustrationLightbox(targetPic, activeTargetFloor)}>
                <img src={targetPic.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
              </button>}
              {targetText && <p class="stm-draw-snippet">{targetText}</p>}
              {missingBackendKey && (
                <div class="stm-onboard-banner is-warn">
                  <div class="stm-onboard-banner-text">
                    <b><i class="fa-solid fa-key" /> 还没填{isGptMode ? ' GPT 生图密钥' : ' NovelAI 密钥'}</b>
                    <small>填好密钥，或从外部插件导入现有配置后就能开始生图</small>
                  </div>
                  <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => openStarPaint('conn')}>
                    去填写 ›
                  </button>
                </div>
              )}
              <div class="stm-draw-buttons">
                <button
                  type="button"
                  class="stn-btn stn-btn-primary"
                  disabled={activeTargetFloor < 0 || Boolean(generatingFloors.value[activeTargetFloor])}
                  title={activeTargetFloor >= 0 && generatingFloors.value[activeTargetFloor]
                    ? `第 #${activeTargetFloor} 楼：${generatingFloors.value[activeTargetFloor]}`
                    : undefined}
                  onClick={() => { if (activeTargetFloor >= 0) void generateIllustrationForMessage(activeTargetFloor); }}
                >
                  <i class={`fa-solid ${activeTargetFloor >= 0 && generatingFloors.value[activeTargetFloor] ? 'fa-spinner fa-spin' : 'fa-palette'}`} />
                  <span class="stm-main-gen-label">
                    {activeTargetFloor < 0
                      ? '还没有可生图的楼层'
                      : generatingFloors.value[activeTargetFloor]
                        ? `第 #${activeTargetFloor} 楼：${generatingFloors.value[activeTargetFloor]}`
                        : '为这层配图'}
                  </span>
                </button>
                <button type="button" class="stn-btn stm-draw-hand" aria-expanded={manualOpen} aria-controls="stm-draw-manual"
                  onClick={() => { draft.manualOpen.value = !manualOpen; }}>
                  <i class="fa-solid fa-pen" aria-hidden="true" /> 手动插图
                </button>
                {anyGenerating && (
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stm-stop-btn"
                    title="立即停止当前全部正在进行的生图或重绘任务"
                    onClick={() => cancelAllIllustGenerations()}
                  >
                    <i class="fa-solid fa-stop" /> 停止
                  </button>
                )}
              </div>
              {manualOpen && (
                <div class="stm-draw-manual" id="stm-draw-manual">
                  <div class="stm-illust-editor-grid">
                    <select
                      class="text_pole stn-select"
                      value={manualMode}
                      onChange={(e) => { draft.manualMode.value = e.currentTarget.value as 'zh-director' | 'en-tags'; }}
                    >
                      <option value="zh-director">中文画面描述（AI 拆解 + 角色库）</option>
                      <option value="en-tags">纯英文 Tag / 自然语言直出</option>
                    </select>
                    {manualMode === 'en-tags' && (
                      <select
                        class="text_pole stn-select"
                        value={manualCast}
                        onChange={(e) => { draft.manualCast.value = e.currentTarget.value as CastKind; }}
                      >
                        <option value="char">仅角色 (Char)</option>
                        <option value="both">双人同框</option>
                        <option value="user">仅玩家 (User)</option>
                        <option value="scenery">纯环境空镜</option>
                      </select>
                    )}
                  </div>
                  <textarea
                    class="text_pole"
                    rows={2}
                    value={manualInput}
                    placeholder={manualMode === 'zh-director' ? '写下你想画的镜头，如：夜雨里他在车窗边替你拂去额前碎发…' : '如 leaning against wall, gentle smile, warm indoor lighting'}
                    onInput={(e) => { draft.manualInput.value = e.currentTarget.value; }}
                  />
                  <button
                    type="button"
                    class="stn-btn stn-btn-small stn-btn-primary"
                    disabled={activeTargetFloor < 0 || !manualInput.trim() || Boolean(generatingFloors.value[activeTargetFloor])}
                    onClick={() => {
                      if (activeTargetFloor >= 0) {
                        void generateManualFloorIllustration(activeTargetFloor, manualInput, { mode: manualMode, cast: manualCast });
                      }
                    }}
                  >
                    <i class="fa-solid fa-wand-magic-sparkles" /> 生成此画面并挂入第 #{activeTargetFloor >= 0 ? activeTargetFloor : '?'} 楼
                  </button>
                </div>
              )}
              {cfg.autoGenerate && (
                <div class={`stm-auto-pause-bar ${autoPaused ? 'is-paused' : ''}`}>
                  <span>
                    <i class={`fa-solid ${autoPaused ? 'fa-circle-pause' : 'fa-wand-magic-sparkles'}`} />{' '}
                    {autoPaused ? '自动配图已手动暂停（手动点生图仍可用）' : '自动配图运行中（主楼 429 或报错时自动跳过）'}
                  </span>
                  <button
                    type="button"
                    class={`stn-btn stn-btn-small ${autoPaused ? 'stn-btn-primary' : ''}`}
                    title={autoPaused ? '恢复 AI 回复后自动配图' : '临时暂停自动配图（若正在生图则一并停止）'}
                    onClick={() => toggleAutoGeneratePaused({ stopRunning: true })}
                  >
                    <i class={`fa-solid ${autoPaused ? 'fa-play' : 'fa-pause'}`} /> {autoPaused ? '恢复自动' : '暂停自动'}
                  </button>
                </div>
              )}
              {busyFloorList.length > 0 && (
                <small class="stn-muted">正在生成：{busyFloorList.map(([f, st]) => `#${f} ${st}`).join('；')}</small>
              )}
            </section>
            <div class="stm-current-section">
              <b>这张卡</b>
              <button type="button" onClick={() => openStarPaint('gallery')}>大屏画廊{gallery.length > 0 && ' · ' + gallery.length} ›</button>
            </div>
            <section class="stm-current-box">
              <details class="stm-draw-fold" {...foldProps('style')}>
                <summary><i class="fa-solid fa-palette" aria-hidden="true" /> 画风 <span>{style.name}</span></summary>
                <div class="stm-draw-foldbody">
                  <div class={hasAnyProfiles ? 'stm-illust-editor-grid' : ''}>
                    <label class="stn-field">
                      <span class="stn-field-head">
                        <span class="stn-field-label">{isGptMode ? '当前视觉画风' : '当前画风预设'}</span>
                        <button
                          type="button"
                          class="stn-linkbtn"
                          title="将当前的通道、模型、画风与参数一键保存为生图方案"
                          onClick={async () => {
                            const defaultName = `${cfg.backend === 'novelai' ? 'NAI' : cfg.backend === 'openai' ? 'GPT' : cfg.backend} · ${style.name}`.slice(0, 24);
                            const nm = await askText('保存当前配置为生图方案', defaultName, '保存方案');
                            if (nm) {
                              const p = saveCurrentAsIllustProfile(nm);
                              toast('success', `已保存方案「${p.name}」`);
                            }
                          }}
                        >
                          + 存为方案
                        </button>
                      </span>
                      <select
                        class="text_pole stn-select"
                        value={style.id}
                        onChange={(e) => activateStylePreset((e.currentTarget as HTMLSelectElement).value, { syncCardOverride: true })}
                      >
                        {isGptMode ? (
                          allStyles.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))
                        ) : (
                          <>
                            {(() => {
                              const groups: Array<{ label: string; list: typeof allStyles }> = [
                                { label: '我的自建画师串', list: allStyles.filter((s) => resolveStylePresetSource(s) === 'custom') },
                                { label: '柏宝绘画师串', list: allStyles.filter((s) => resolveStylePresetSource(s) === 'baibai') },
                                { label: `${ILLUSTRATION_NAME}内置画风`, list: allStyles.filter((s) => { const k = resolveStylePresetSource(s); return k === 'builtin' || k === 'gpt'; }) },
                                { label: '智绘姬导入预设', list: allStyles.filter((s) => resolveStylePresetSource(s) === 'chatu8') },
                              ].filter((g) => g.list.length > 0);
                              return groups.map((g) => (
                                <optgroup key={g.label} label={`${g.label} (${g.list.length})`}>
                                  {g.list.map((s) => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                  ))}
                                </optgroup>
                              ));
                            })()}
                          </>
                        )}
                      </select>
                    </label>
                    {hasAnyProfiles && (
                      <label class="stn-field">
                        <span class="stn-field-head"><span class="stn-field-label">整套方案快切</span></span>
                        <select
                          class="text_pole stn-select"
                          value={cfg.activeProfileId && savedProfiles.some((p) => p.id === cfg.activeProfileId) ? cfg.activeProfileId : ''}
                          onChange={(e) => {
                            const val = (e.currentTarget as HTMLSelectElement).value;
                            if (val) applyIllustProfile(val, false, { syncCardOverride: true });
                          }}
                        >
                          <option value="">-- 选择已存方案 --</option>
                          {savedProfiles.map((prof) => (
                            <option key={prof.id} value={prof.id}>{prof.name}（{prof.backend}）</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                </div>
              </details>
              <CurrentLine icon="link" label="绘图接口" value={CHAT_BACKENDS.find(b => b.id === cfg.backend)?.label}
                onClick={() => openStarPaint('conn')} />
              <CurrentLine icon="user" label="绘图角色库" onClick={() => openCurrent({ id: 'roster' })} />
              {cfg.backend === 'novelai' && <CurrentLine icon="layer-group" label="参考图"
                value={allVibes.length ? `已选 ${activeVibes.length} / ${allVibes.length} 张` : '未添加'}
                onClick={() => openCurrent({ id: 'vibe' })} />}
              <details class="stm-draw-fold" {...foldProps('backend')}>
                <summary><i class="fa-solid fa-sliders" aria-hidden="true" /> 通道与模型快调 <span>{orientLabel}</span></summary>
                <div class="stm-draw-foldbody">
                  <NaiQuotaBar compact />
                  <div class="stm-chat-backend-bar" role="tablist" aria-label="切换生图通道">
                    {CHAT_BACKENDS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        role="tab"
                        aria-selected={cfg.backend === b.id}
                        class={cfg.backend === b.id ? 'active' : ''}
                        onClick={() => updateIllustConfig({ backend: b.id }, { syncCardOverride: true })}
                      >
                        <i class={`fa-solid ${b.icon}`} aria-hidden="true" />
                        <span>{b.label}</span>
                      </button>
                    ))}
                  </div>

                  <div class="stm-status-strip">
                    <Tag>{orientLabel}</Tag>
                    {cfg.backend === 'novelai' && activeVibes.length > 0 && <Tag tone="accent">Vibe ×{activeVibes.length}</Tag>}
                    {(cfg.directorPresetMode === 'current-preset' || cfg.directorPresetMode === 'named-preset') && (
                      <Tag tone="accent">
                        {cfg.directorPresetMode === 'named-preset' && cfg.directorPresetName
                          ? `预设: ${cfg.directorPresetName.slice(0, 12)}`
                          : '酒馆当前预设'}
                      </Tag>
                    )}
                    {bookOnline && cfg.useBaiBaiBook !== false && (
                      <Tag tone="ok">{(activeMemoryBookNames().join('+') || '记忆台账')}穿搭已联动</Tag>
                    )}
                    {(() => {
                      const bonusCfg = getBonusSettings();
                      const bonusOn = bonusCfg.triggerMode !== 'off';
                      return (
                        <button
                          type="button"
                          class={`stm-quick-pill ${bonusOn ? 'on' : ''}`}
                          style={{ height: '22px', padding: '0 8px', fontSize: '11px' }}
                          onClick={() => {
                            if (bonusOn) {
                              updateBonusSettings({
                                triggerMode: 'off',
                                lastActiveTriggerMode: bonusCfg.triggerMode === 'always' ? 'always' : 'random',
                              });
                              toast('info', '已关闭番外盲盒自动随楼掉落');
                            } else {
                              const nextMode = bonusCfg.lastActiveTriggerMode || 'random';
                              updateBonusSettings({ triggerMode: nextMode });
                              toast(
                                'success',
                                nextMode === 'always'
                                  ? '已开启番外盲盒每楼常驻掉落'
                                  : `已开启番外盲盒自动掉落（${bonusCfg.dropChance}%）`,
                              );
                            }
                          }}
                          title={bonusOn ? '点此关闭番外盲盒自动掉落' : '点此开启番外盲盒自动掉落'}
                        >
                          <i class={`fa-solid ${bonusOn ? 'fa-check' : 'fa-gift'}`} />{' '}
                          {bonusOn
                            ? bonusCfg.triggerMode === 'always'
                              ? '番外自动:常驻'
                              : `番外自动:${bonusCfg.dropChance}%`
                            : '番外自动:关'}
                        </button>
                      );
                    })()}
                    {cfg.backend === 'novelai' && (
                      <>
                        <button
                          type="button"
                          class={`stm-quick-pill ${cfg.enableJailbreak !== false ? 'on' : ''}`}
                          style={{ height: '22px', padding: '0 7px', fontSize: '11px' }}
                          onClick={() => updateIllustConfig({ enableJailbreak: cfg.enableJailbreak === false })}
                          title="开关导演前置破限模块"
                        >
                          破限
                        </button>
                        <button
                          type="button"
                          class={`stm-quick-pill ${cfg.enableNaiSpec !== false ? 'on' : ''}`}
                          style={{ height: '22px', padding: '0 7px', fontSize: '11px' }}
                          onClick={() => updateIllustConfig({ enableNaiSpec: cfg.enableNaiSpec === false })}
                          title="开关 NAI 分区提示词规范"
                        >
                          NAI规范
                        </button>
                        <button
                          type="button"
                          class={`stm-quick-pill ${cfg.enableNaiThinking !== false ? 'on' : ''}`}
                          style={{ height: '22px', padding: '0 7px', fontSize: '11px' }}
                          onClick={() => updateIllustConfig({ enableNaiThinking: cfg.enableNaiThinking === false })}
                          title="开关 NAI 三层输出前思维链 (<thinking>)"
                        >
                          思维链
                        </button>
                      </>
                    )}
                    {cardOverride && (
                      <span class="stm-status-strip-end" title={`本卡已绑定专属生图「${cardOverride.label}」`}>
                        <Tag tone="warn">本卡专属</Tag>
                        <button
                          type="button"
                          class="stn-linkbtn"
                          title="解除当前角色卡单独锁定的生图方案，改为跟随全局默认"
                          onClick={() => {
                            clearCurrentCardIllustOverride();
                            toast('success', `已解除「${cardOverride.cardName}」的专属生图锁定，现跟随全局默认设置`);
                          }}
                        >
                          改跟随全局
                        </button>
                      </span>
                    )}
                  </div>

                  {cfg.backend === 'novelai' && (
                    <div class={bbi.naiEndpoints.length > 1 ? 'stm-illust-editor-grid' : ''}>
                      <label class="stn-field">
                        <span class="stn-field-head"><span class="stn-field-label">NovelAI 模型版本</span></span>
                        <select
                          class="text_pole stn-select"
                          value={cfg.naiModel}
                          onChange={(e) => updateIllustConfig({ naiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                        >
                          {NAI_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        </select>
                      </label>
                      {bbi.naiEndpoints.length > 1 && (
                        <label class="stn-field">
                          <span class="stn-field-head"><span class="stn-field-label">NAI 接入点</span></span>
                          <select
                            class="text_pole stn-select"
                            value={bbi.naiEndpoints.find((ep) => cfg.naiApiUrl.replace(/\/+$/, '') === ep.url.replace(/\/+$/, '') && (!ep.key || cfg.naiApiKey === ep.key))?.id ?? ''}
                            onChange={(e) => {
                              const ep = bbi.naiEndpoints.find((x) => x.id === (e.currentTarget as HTMLSelectElement).value);
                              if (!ep) return;
                              const cleanEpUrl = ep.url.replace(/\/+$/, '');
                              const isOfficial = cleanEpUrl === 'https://image.novelai.net';
                              updateIllustConfig({
                                naiApiUrl: cleanEpUrl,
                                ...(ep.key ? { naiApiKey: ep.key } : {}),
                                naiMode: ep.key || !isOfficial ? 'direct' : 'st-proxy',
                              }, { syncCardOverride: true });
                              toast('success', `已切换接入点「${ep.name}」`);
                            }}
                          >
                            <option value="">当前：{cfg.naiMode === 'st-proxy' ? '酒馆代理' : cfg.naiApiUrl}</option>
                            {bbi.naiEndpoints.map((ep) => <option key={ep.id} value={ep.id}>{ep.name}</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                  )}

                  {isGptMode && (
                    <div class="stm-illust-editor-grid">
                      <label class="stn-field">
                        <span class="stn-field-head">
                          <span class="stn-field-label">生图模型</span>
                          <button type="button" class="stn-linkbtn" onClick={() => { void promptCustomOaiModel(); }}>自定义模型</button>
                        </span>
                        <select
                          class="text_pole stn-select"
                          value={curOaiModel}
                          onChange={(e) => updateIllustConfig({ oaiModel: (e.currentTarget as HTMLSelectElement).value }, { syncCardOverride: true })}
                        >
                          {!oaiKnownIds.includes(curOaiModel) && <option value={curOaiModel}>{curOaiModel}（自定义）</option>}
                          {OAI_IMAGE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                        </select>
                      </label>
                      <label class="stn-field">
                        <span class="stn-field-head"><span class="stn-field-label">画幅尺寸</span></span>
                        <select
                          class="text_pole stn-select"
                          value={cfg.oaiSizeMode || 'square'}
                          onChange={(e) => updateIllustConfig({ oaiSizeMode: (e.currentTarget as HTMLSelectElement).value as 'square' | 'auto-gpt' | 'auto-dalle' | 'custom' })}
                        >
                          <option value="square">固定 1024×1024</option>
                          <option value="auto-gpt">自动横竖 (1024×1536)</option>
                          <option value="auto-dalle">自动横竖 (1024×1792)</option>
                          <option value="custom">自定义像素宽高</option>
                        </select>
                      </label>
                    </div>
                  )}

                  {(cfg.backend === 'sdwebui' || cfg.backend === 'comfyui') && (
                    <small class="stn-muted">
                      当前接口：{cfg.backend === 'sdwebui' ? (cfg.sdApiUrl || 'http://127.0.0.1:7860') : (cfg.comfyApiUrl || 'http://127.0.0.1:8188')}
                    </small>
                  )}
                </div>
              </details>
            </section>

            <div class="stm-current-section"><b>自动配图</b></div>
            <section class="stm-current-box">
              <div class="stn-switch-row stm-draw-auto">
                <div class="stn-switch-text">
                  <span>新消息自动配图{autoPaused ? '（已暂停）' : ''}</span>
                </div>
                <div class="stm-chat-count-range">
                  {cfg.autoGenerate && (
                    <button
                      type="button"
                      class={`stm-quick-pill ${autoPaused ? 'is-paused' : ''}`}
                      style={{ height: '24px', padding: '0 8px', fontSize: '11.5px' }}
                      onClick={() => setAutoGeneratePaused(!autoPaused, { stopRunning: true })}
                      title={autoPaused ? '恢复自动配图' : '临时暂停自动配图'}
                    >
                      <i class={`fa-solid ${autoPaused ? 'fa-play' : 'fa-pause'}`} /> {autoPaused ? '恢复' : '暂停'}
                    </button>
                  )}
                  <Toggle checked={cfg.autoGenerate} onChange={(v) => updateIllustConfig({ autoGenerate: v })} />
                </div>
              </div>
              <details class="stm-draw-fold" {...foldProps('layout')}>
                <summary><i class="fa-solid fa-layer-group" aria-hidden="true" /> 张数、并发与排版</summary>
                <div class="stm-draw-foldbody">
                  <div class="stm-compact-switches">
                    <div class="stn-switch-row">
                      <div class="stn-switch-text">
                        <span>单楼生图张数</span>
                        <small>最少设 0 允许平淡楼层跳过，最多不限</small>
                      </div>
                      <div class="stm-chat-count-range">
                        <input
                          type="number"
                          class="text_pole stm-count-num"
                          aria-label="最少张数"
                          min={0}
                          step={1}
                          value={cfg.minImages ?? 1}
                          onChange={(e) => {
                            const raw = Number((e.currentTarget as HTMLInputElement).value);
                            const nextMin = Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
                            const curMax = cfg.maxImages ?? 1;
                            updateIllustConfig({ minImages: nextMin, maxImages: Math.max(1, nextMin, curMax) });
                          }}
                        />
                        <span>～</span>
                        <input
                          type="number"
                          class="text_pole stm-count-num"
                          aria-label="最多张数"
                          min={1}
                          step={1}
                          value={cfg.maxImages ?? 1}
                          onChange={(e) => {
                            const raw = Number((e.currentTarget as HTMLInputElement).value);
                            const nextMax = Number.isFinite(raw) ? Math.max(1, Math.floor(raw)) : 1;
                            const curMin = cfg.minImages ?? 1;
                            updateIllustConfig({ minImages: Math.min(curMin, nextMax), maxImages: nextMax });
                          }}
                        />
                        <span>张</span>
                      </div>
                    </div>
                    <div class="stn-switch-row">
                      <div class="stn-switch-text">
                        <span>同时出图并发</span>
                        <small>自动 1.5s 错峰发包 + 429 限流自愈重试</small>
                      </div>
                      <div class="stm-chat-count-range">
                        <select
                          class="text_pole stn-select"
                          aria-label="同时出图并发路数"
                          value={String(cfg.concurrency ?? 1)}
                          onChange={(e) => updateIllustConfig({ concurrency: Number((e.currentTarget as HTMLSelectElement).value) })}
                        >
                          <option value="1">1 路</option>
                          <option value="2">2 路</option>
                          <option value="3">3 路</option>
                          <option value="4">4 路</option>
                        </select>
                      </div>
                    </div>
                    <div class="stn-switch-row">
                      <div class="stn-switch-text"><span>插在正文对应描写段落下方</span></div>
                      <Toggle checked={cfg.placement === 'inline'} onChange={(v) => updateIllustConfig({ placement: v ? 'inline' : 'bottom' })} />
                    </div>
                    <label class="stn-field" style={{ marginTop: '4px', marginBottom: 0 }}>
                      <span class="stn-field-label">宽屏插图排布 / 填满方式</span>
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
                  </div>
                </div>
              </details>
              <details class="stm-draw-fold" {...foldProps('director')}>
                <summary><i class="fa-solid fa-film" aria-hidden="true" /> 配图导演 <span>{activeDirectorOpt?.label}</span></summary>
                <div class="stm-draw-foldbody">
                  {char?.avatar && <CardDirectorConnection avatar={char.avatar} onManage={() => openCardLocal({ kind: 'models' })} />}
                  <label class="stn-field">
                    <span class="stn-field-head">
                      <span class="stn-field-label">导演分镜模式</span>
                      <button
                        type="button"
                        class="stn-linkbtn"
                        title="前往星绘导演设置编辑分镜规范与独立思维链"
                        onClick={() => openStarPaint('director')}
                      >
                        管理分镜 ›
                      </button>
                    </span>
                    <select
                      class="text_pole stn-select"
                      value={dp.activeModeId}
                      title={activeDirectorOpt?.hint || '切换导演分镜模式'}
                      onChange={(e) => setActiveDirectorMode((e.currentTarget as HTMLSelectElement).value, false)}
                    >
                      {directorModes.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </details>
              <details class="stm-draw-fold" {...foldProps('memory')}>
                <summary><i class="fa-solid fa-book" aria-hidden="true" /> 剧情与造型记忆
                  <span>{!bookOnline ? '未接入' : cfg.useBaiBaiBook === false ? '未开启' : '已开启'}</span>
                </summary>
                <div class="stm-draw-foldbody">
                  <div class="stn-switch-row">
                    <div class="stn-switch-text">
                      <span>参考台账里的场景和服装</span>
                      <small>{activeMemoryBookNames().join('、') || '接入柏宝书或龙血后生效'}</small>
                    </div>
                    <Toggle checked={cfg.useBaiBaiBook !== false} onChange={(v) => updateIllustConfig({ useBaiBaiBook: v })} />
                  </div>
                  <CurrentLine icon="book-open" label="查看剧情台账" onClick={() => openCurrent({ id: 'ledger' })} />
                </div>
              </details>
            </section>
            <div class="stm-current-section"><b>更多创作</b>
              <button
                type="button"
                class="stn-btn stn-btn-small"
                disabled={activeTargetFloor < 0 || Boolean(generatingFloors.value[activeTargetFloor])}
                title="为所选楼层手动抽取番外特典盲盒（32 套画报/日常/AU变身/私密词库）"
                onClick={() => openBonusBoxDialog(activeTargetFloor >= 0 ? activeTargetFloor : undefined, 'draw')}
              >
                <i class="fa-solid fa-gift" /> 抽番外
              </button>
            </div>
            <section class="stm-current-box">
              <CurrentLine icon="gift" label="番外工坊" onClick={() => openBonusBoxDialog(activeTargetFloor >= 0 ? activeTargetFloor : undefined, 'draw')} />
              <CurrentLine icon="palette" label="画风与方案" onClick={() => openStarPaint('styles')} />
              <CurrentLine icon="sliders" label={cfg.backend === 'novelai' ? 'NAI 参数与全局设置' : '绘图参数与全局设置'} onClick={() => openStarPaint('conn')} />
              <CurrentLine icon="image" label="NAI 原图解析台" onClick={() => void openNaiInspector({ preferredTab: 'params' })} />
            </section>
            <p class="stn-muted">也可以点消息上的绘图按钮为整楼配图，或在正文选中一段单独生图。</p>
          </div>
        );
      })()}

      {chatSubTab === 'roster' && <CharacterRosterSection scope="card" />}

      {chatSubTab === 'gallery' && <IllustGalleryPanel mode="chat" />}
    </div>
  );
}
