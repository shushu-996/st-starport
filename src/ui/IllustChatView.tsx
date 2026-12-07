/**
 * 聊天工具箱 › 「插图」页签：
 * 1. 顶部高频配图台：通道状态速览 + 一键为最新楼出图 + 画风/方案快切 + 张数/并发/自动配图；
 * 2. 角色锁脸库（同角色卡共用）：顶部内置「直接用本卡封面锁脸」与「按需开启 User 锁脸」两个一键槽位，下方管理本卡共用的全部具名角色锁脸档案；
 * 3. 本存档插图画廊：时间轴缩略图网格，支持放大预览、定位楼层、一键钉为角色锁脸参考图或设为 User 头像。
 */
import { useEffect, useState } from 'preact/hooks';
import {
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
  activeUserInfo,
  addIllustrationToUserRotation,
  activeVibeItems,
  allIllustProfiles,
  allVibeItems,
  applyIllustProfile,
  bindImageAsCharacterRef,
  cancelAllIllustGenerations,
  clearCurrentCardIllustOverride,
  currentCardIllustOverrideInfo,
  generateIllustrationForMessage,
  generateManualFloorIllustration,
  generatingFloors,
  generatingIllusts,
  getDirectorPresets,
  getIllustConfig,
  hasBaiBaiBookAvailable,
  illustTick,
  inspectBaiBaiSnapshot,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
  saveCurrentAsIllustProfile,
  setActiveDirectorMode,
  setAllChatIllustrationsCollapsed,
  setAutoGeneratePaused,
  setIllustrationAsCurrentUserAvatar,
  setVibeStrength,
  toggleAutoGeneratePaused,
  toggleVibeActive,
  updateIllustConfig,
  visibleStylePresets,
} from '../tools/illust/engine';
import { openIllustrationLightbox } from '../tools/illust/inlineMount';
import { privateGalleryAddon } from '../privateSlot';
import { CharacterRosterSection } from './CharacterRosterSection';
import { Empty, Tag, Toggle } from './common';
import { personaTick, Section, watchPersonas } from './pages/parts';
import { ILLUSTRATION_NAME } from '../core/name';
import { openStarPaint } from './views';

const CHAT_BACKENDS: { id: IllustBackendId; label: string; icon: string }[] = [
  { id: 'novelai', label: 'NovelAI', icon: 'fa-wand-sparkles' },
  { id: 'openai', label: 'GPT 生图', icon: 'fa-cloud-bolt' },
  { id: 'sdwebui', label: 'SD', icon: 'fa-microchip' },
  { id: 'comfyui', label: 'Comfy', icon: 'fa-diagram-project' },
];

export function IllustChatView() {
  void illustTick.value;
  void charsTick.value;
  void personaTick.value;
  const c = ctx();
  const char = currentCharacter();
  const privAddon = privateGalleryAddon.value;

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
  const activeVibeSet = new Set(activeVibes.map((v) => v.id));
  const bookOnline = hasBaiBaiBookAvailable();
  const user = activeUserInfo();

  const [chatSubTab, setChatSubTab] = useState<'draw' | 'roster' | 'gallery'>('draw');
  const [manualMode, setManualMode] = useState<'zh-director' | 'en-tags'>('zh-director');
  const [manualCast, setManualCast] = useState<CastKind>('char');
  const [manualInput, setManualInput] = useState('');
  const [pickedFloor, setPickedFloor] = useState<number>(-1);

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

  const busyFloorList = Object.entries(generatingFloors.value);
  const busyCardCount = Object.keys(generatingIllusts.value).length;
  const anyGenerating = busyFloorList.length > 0 || busyCardCount > 0;
  const autoPaused = Boolean(cfg.autoGenerate && cfg.autoGeneratePaused);

  const jumpToFloor = (floor: number) => {
    const el = document.querySelector(`#chat > .mes[mesid="${floor}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (!char && !c.groupId) {
    return (
      <div class="stn-page">
        <Empty>
          先打开一张角色卡开始聊天，就能在这里使用角色库、生成轻小说式内嵌插图。
          <div style={{ marginTop: '12px' }}>
            <button type="button" class="stn-btn stn-btn-primary" onClick={() => openStarPaint()}>打开{ILLUSTRATION_NAME}全局设置 ›</button>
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
    <div class="stn-page stn-card-page">
      <div class="stm-studio-segbar" role="tablist" aria-label="聊天星绘分区">
        <button
          type="button"
          role="tab"
          aria-selected={chatSubTab === 'draw'}
          class={chatSubTab === 'draw' ? 'active' : ''}
          onClick={() => setChatSubTab('draw')}
        >
          <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> 配图出图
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
          aria-selected={chatSubTab === 'gallery'}
          class={chatSubTab === 'gallery' ? 'active' : ''}
          onClick={() => setChatSubTab('gallery')}
        >
          <i class="fa-regular fa-images" aria-hidden="true" /> 画廊 ({gallery.length})
        </button>
      </div>

      {chatSubTab === 'draw' && (() => {
        const missingBackendKey =
          (isGptMode && !cfg.oaiApiKey.trim()) ||
          (cfg.backend === 'novelai' && cfg.naiMode === 'direct' && !cfg.naiApiKey.trim());
        return (
      <Section
        title="当前聊天配图"
        actions={
          <button type="button" class="stn-btn stn-btn-small" onClick={() => openStarPaint()}>
            全局{ILLUSTRATION_NAME}设置 <i class="fa-solid fa-chevron-right" />
          </button>
        }
      >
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

        {/* 首屏主操作区：目标楼层选择与一键生成 */}
        <div class="stm-chat-hero-box">
          <div class="stm-quick-gen-row">
            {storyFloors.length > 0 && (
              <select
                class="text_pole stn-select stm-floor-pick"
                aria-label="选择目标生图楼层"
                value={pickedFloor >= 0 && storyFloors.some((f) => f.id === pickedFloor) ? String(pickedFloor) : 'latest'}
                onChange={(e) => {
                  const v = (e.currentTarget as HTMLSelectElement).value;
                  setPickedFloor(v === 'latest' ? -1 : Number(v));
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
            <button
              type="button"
              class="stn-btn stn-btn-primary stm-main-gen-btn"
              disabled={activeTargetFloor < 0 || Boolean(generatingFloors.value[activeTargetFloor])}
              onClick={() => { if (activeTargetFloor >= 0) void generateIllustrationForMessage(activeTargetFloor); }}
            >
              <i class={`fa-solid ${activeTargetFloor >= 0 && generatingFloors.value[activeTargetFloor] ? 'fa-spinner fa-spin' : 'fa-palette'}`} />
              {activeTargetFloor < 0
                ? '还没有可生图的楼层'
                : generatingFloors.value[activeTargetFloor]
                  ? `第 #${activeTargetFloor} 楼：${generatingFloors.value[activeTargetFloor]}`
                  : activeTargetFloor === lastAiFloor
                    ? `生成最新楼插图 (#${activeTargetFloor})`
                    : `生成第 #${activeTargetFloor} 楼插图`}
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
          {busyFloorList.length > 0 ? (
            <small class="stn-muted">正在生成：{busyFloorList.map(([f, st]) => `#${f} ${st}`).join('；')}</small>
          ) : (
            <small class="stm-chat-hero-tip">
              也可以点消息右上角的「🎨」整楼生图，或双击正文某一段单独为那一段生图。
            </small>
          )}
        </div>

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
          {bookOnline && cfg.useBaiBaiBook !== false && <Tag tone="ok">柏宝书穿搭已联动</Tag>}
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

        <details class="stm-fold">
          <summary>
            <span class="stm-fold-lead">
              <i class="fa-solid fa-chevron-right stm-fold-chev" /> ✍️ 手写指定画面入楼
            </span>
            <span class="stm-fold-meta">中文描述或英文 Tag 均可</span>
          </summary>
          <div class="stm-fold-body">
            <div class="stm-illust-editor-grid">
              <select
                class="text_pole stn-select"
                value={manualMode}
                onChange={(e) => setManualMode((e.currentTarget as HTMLSelectElement).value as 'zh-director' | 'en-tags')}
              >
                <option value="zh-director">中文画面描述（AI 拆解 + 角色库）</option>
                <option value="en-tags">纯英文 Tag / 自然语言直出</option>
              </select>
              {manualMode === 'en-tags' && (
                <select
                  class="text_pole stn-select"
                  value={manualCast}
                  onChange={(e) => setManualCast((e.currentTarget as HTMLSelectElement).value as CastKind)}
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
              onInput={(e) => setManualInput((e.currentTarget as HTMLTextAreaElement).value)}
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
        </details>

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

        {cfg.backend === 'novelai' && allVibes.length > 0 && (
          <details class="stm-fold">
            <summary>
              <span class="stm-fold-lead">
                <i class="fa-solid fa-chevron-right stm-fold-chev" /> Vibe 氛围叠加
              </span>
              <span class="stm-fold-meta">已选 {activeVibes.length} / {allVibes.length} 张</span>
            </summary>
            <div class="stm-fold-body">
              <div class="stm-chat-vibe-list">
                {allVibes.map((v) => {
                  const on = activeVibeSet.has(v.id);
                  return (
                    <div key={v.id} class={`stm-chat-vibe-row ${on ? 'on' : ''}`}>
                      <button type="button" class="stm-chat-vibe-pick" onClick={() => toggleVibeActive(v.id)}>
                        <i class={`fa-solid ${on ? 'fa-square-check' : 'fa-regular fa-square'}`} />
                        <span>{v.name}</span>
                        {v.group && <small>({v.group})</small>}
                      </button>
                      {on && (
                        <label class="stm-chat-vibe-str">
                          <input
                            type="range"
                            min={0.05}
                            max={1}
                            step={0.05}
                            value={v.strength}
                            onInput={(e) => setVibeStrength(v.id, (e.currentTarget as HTMLInputElement).value)}
                          />
                          <b>{v.strength.toFixed(2)}</b>
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </details>
        )}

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
            <div class="stn-switch-text">
              <span>AI 回复后自动配图{autoPaused ? '（已暂停）' : ''}</span>
              <small>主楼返回 429 或报错时自动跳过不出图</small>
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
          <div class="stn-switch-row">
            <div class="stn-switch-text"><span>插在正文对应描写段落下方</span></div>
            <Toggle checked={cfg.placement === 'inline'} onChange={(v) => updateIllustConfig({ placement: v ? 'inline' : 'bottom' })} />
          </div>
        </div>
        <small class="stn-muted">提示：在聊天正文里框选任意一句或一段话，可直接点击悬浮「🎨 划线生图」为该处单独配图。</small>
      </Section>
        );
      })()}

      {chatSubTab === 'roster' && <CharacterRosterSection scope="card" />}

      {chatSubTab === 'gallery' && (
      <Section
        title={`本存档画廊 (${gallery.length})`}
        actions={(gallery.length > 0 || privAddon) ? (
          <span class="stm-sec-act-group">
            {privAddon && (
              <button
                type="button"
                class="stn-btn stn-btn-small stn-btn-primary"
                title={privAddon.title || privAddon.label}
                onClick={() => privAddon.open()}
              >
                <i class={`fa-solid ${privAddon.icon || 'fa-images'}`} /> {privAddon.label}
              </button>
            )}
            {gallery.length > 0 && (
              <>
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  title="一键将本存档正文中所有插图收起为折叠细条（防窥省屏）"
                  onClick={() => {
                    const n = setAllChatIllustrationsCollapsed(true);
                    toast('info', `已隐藏收起本存档 ${n} 张插图`);
                  }}
                >
                  全部隐藏
                </button>
                <button
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-quiet"
                  title="一键展开本存档正文中所有已隐藏的插图"
                  onClick={() => {
                    const n = setAllChatIllustrationsCollapsed(false);
                    toast('info', `已展开本存档 ${n} 张插图`);
                  }}
                >
                  全部展开
                </button>
              </>
            )}
          </span>
        ) : undefined}
      >
        {gallery.length === 0 ? (
          <small class="stn-muted">本段聊天还没有插图。点上方按钮或聊天楼层右上角调色盘即可生成。</small>
        ) : (
          <div class="stm-gallery-grid">
            {gallery.slice().reverse().map(({ floor, item }) => (
              <div key={item.id} class="stm-gallery-item">
                <button type="button" class="stm-gallery-thumb" onClick={() => openIllustrationLightbox(item, floor)} title="点击放大查看原图">
                  <img
                    src={item.imageUrl}
                    alt={item.plan.captionZh}
                    loading="lazy"
                    onError={() => {
                      void reconcileMissingChatIllustrations([item.imageUrl]);
                    }}
                  />
                  <span class="stm-gallery-floor">#{floor}</span>
                </button>
                <div class="stm-gallery-foot">
                  <span class="stm-gallery-cap" title={item.plan.captionZh}>{item.plan.captionZh || '剧情插图'}</span>
                  <div class="stm-gallery-btns">
                    <button type="button" class="stn-linkbtn" onClick={() => jumpToFloor(floor)} title="定位到所在楼层">定位</button>
                    <button
                      type="button"
                      class="stn-linkbtn"
                      onClick={() => { void bindImageAsCharacterRef(item.imageUrl, item.plan.presentCharacters?.[0]?.name || char?.name); }}
                      title="将这张满意的插图存为角色参考图"
                    >
                      存角色
                    </button>
                    <button type="button" class="stn-linkbtn" onClick={() => { void setIllustrationAsCurrentUserAvatar(item.imageUrl); }} title={`设为「${user.name}」的头像`}>设头像</button>
                    <button type="button" class="stn-linkbtn" title={`加入「${user.name}」的头像轮换池，不替换头像`}
                      onClick={() => { void addIllustrationToUserRotation(item.imageUrl, item.plan.captionZh); }}>加轮换池</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
      )}
    </div>
  );
}
