import { StarMemNumInput } from './StarMemNumInput';
import { inspectMemory, knowledgeSource } from '../../core/starMemCare';
import { PROFILE_FIELDS, type ProfileField } from '../../core/starmem';
import { exportMemoryVault, readMemoryVault, readWikiCore } from '../../core/starMemVault';
import { memoryGraph } from '../../core/starMemGraph';
import { reconcileMemory } from '../../core/starMemMerge';
import { saveSingleBlob } from '../../st/saveFile';
import { MemoryModuleSettings } from './MemoryModuleSettings';
import { estimateTokens } from '../../core/text';
import { parseStarMemDetailTitles } from '../../core/starmemDetailFilter';
/**
 * 星港 · 星忆（StarMem）五维活档案与注入设置工作台：
 * - 全面对齐喵喵大王收纳规范：无框感圆角分组卡、44px 细线行、右侧蓝字状态摘要折叠抽屉、分段胶囊替代冗余下拉框；
 * - 横向可滑动时间树（Time Tree）：顶部可触控滑动 / 鼠标拖拽的日期与章节主干轨 + 下方单轴时间节点树，点击节点原地展开起因、结果、在场与重修操作；
 * - 一屏紧凑架构：横向角色切换胶囊、按知情人胶囊筛选与单行折叠列表、伏笔与快照分段隔离、设置页五大进阶折叠抽屉，彻底告别长滚屏；
 * - 视觉规范：100% 零 Emoji，低按钮密度。
 */

import { MemoryLesson, MemoryIcon, MemoryHand } from './MemoryLesson';
import { orbitTimelineEvents } from '../../core/orbit';
import { readOrbit, orbitTick } from '../../tools/orbit';
import { requestedOrbitTimeline, requestedRecall, openStarOrbit } from '../views';
import { MemoryModelPicker } from './MemoryModelPicker';
import { ExclusionEditor, ExclusionNotice } from './MemoryExclusions';
import { MemoryTimelineJump, TimelineListIcon } from './MemoryTimelineJump';
import { normalizeTimelineJump, type TimelineJump } from './memoryTimelineJumpModel';
import { ApiV5Editor } from './ApiV5Editor';
import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  DEFAULT_FILTER_ID, MAX_FILTER_PROFILES, bindStarMemFilter, deleteStarMemFilter,
  resolveStarMemFilter, normalizeStarMemFilterRules, saveStarMemFilterProfile, starMemFilterFingerprint,
  type StarMemFilterProfile, type StarMemFilterRules,
} from '../../core/starmemFilters';
import { MEMORY_NAME } from '../../core/name';
import {
  buildDefaultClassicSummaryPrompt,
  memoryInstructionKeys, activeMemoryTemplate, defaultMemoryTemplate, MEMORY_TEMPLATE_LIMIT,
  cleanCharacterName,
  computeStoryDayIndex,
  DEFAULT_SJC_STORY_CLOCK_PROMPT,
  extractTimelineClockLabel,
  filterKnowingForPresent,
  findMissingLeadingStarMemEndFloor,
  formatRelativeDayDelta,
  groupStarMemTimelineTree,
  resolveStarMemStateExtensionPlacement,
  summarizeStarMemInjectedSections,
  hasAnyStarMemContent,
  hasDistinctMemorySummary,
  isStarMemEffectiveForCard,
  normalizeClassicSummaryTag,
  parseIsoDateFromText,
  parseStarMemTagList,
  rebuildStarMemFrozenBlock,
  splitNameList,
  summarizeStarMemDocPlainText,
  validateStarMemExcludeRegex,
  type AssembledStarMemInjection,
  type StarMemArchive,
  type StarMemCardPolicy,
  type StarMemCertainty,
  type StarMemChapterDigest,
  type StarMemCharacterMemory,
  type StarMemCharacterRecord,
  type StarMemConfig,
  type StarMemDetailLevel,
  type StarMemFloorVisibilitySummary,
  type StarMemInjectedSectionChip,
  type StarMemInjectionMode,
  type StarMemInjectionRole,
  type StarMemKnowingItem,
  type StarMemMilestone,
  type StarMemRawUnknownPresencePolicy,
  type StarMemRecordEngine,
  type StarMemRelationCertainty,
  type StarMemRelationshipChange,
  type StarMemSeamPlacement,
  type StarMemSnapshot,
  type StarMemThread,
  THREAD_LABELS,
  type StarMemThreadStatus,
  type StarMemTimelineEvent,
  type StarMemTriggerMode,
} from '../../core/starmem';
import { charsTick } from '../../shell/characters';
import { openNativeDrawerFromSheet } from '../../shell/drawers';
import { chatTick } from '../../shell/Shell';
import { ctx, currentCharacter, toast } from '../../st/st';
import {
  abortStarMemAccounting,
  abortStarMemVectorSync,
  applyStarMemPresetInjectionPoints,
  clearStarMemPresetInjectionPoints,
  collectCleanChatFloors,
  computeCurrentStarMemPreview,
  copyCurrentStarMemMarkdown,
  countCurrentChatClassicSummaryFloors,
  currentClassicCoverage,
  countStarMemHiddenFloors,
  currentStarMemChatKey,
  detectCurrentChatCustomTags,
  detectLatestAiFloorDetailTitles,
  currentStarMemFilterPreset, currentStarMemFilterCard,
  getActiveStarMemFilter,
  exportCurrentStarMemJson,
  formatStarMemDimensionNames,
  getActiveStarMemLlmRecallModelLabel,
  getActiveStarMemModelLabel,
  getCurrentStarMemFloorVisibility,
  getCurrentStarMemInjectedSectionChips,
  getCurrentStarMemSeamPlacement,
  getStarMemConfig,
  hasIndependentStarMemLlmRecallApi,
  importCurrentStarMemJsonText,
  memoryVersions, type MemoryVersion, starMemoryVersion, pendingMerge, resolveMemoryMerge, vaultHistory,
  reviewSessions, updateReviewSession, type ReviewSession,
  previewMemoryReview, commitMemoryReview, type MemoryReview,
  commitMemoryVault,
  importLegacyPluginMemoriesNow,
  inspectActivePresetStarMem,
  isPresetProvidingClassicSummaryTag,
  isPresetProvidingStoryClock,
  currentStarMemExclusions,
  listStarMemChannelOptions,
  listStarMemRerankChannelOptions,
  listStarMemVectorChannelOptions,
  loadCurrentChatStarMemArchive,
  mergeCurrentStarMemCharacters,
  mutateActiveStarMemArchive,
  prepareCurrentProtagonistForWeaver,
  previewCurrentProtagonistWardrobeSync,
  previewLatestAiFloorCleaned,
  previewLegacyPluginMemories,
  rebuildCurrentStarMemVectorsNow,
  repairStarMemSummary,
  resetCurrentStarMemArchive,
  retryPendingStarMemGaps,
  rollbackCurrentStarMemFloor,
  runStarMemDreamConsolidation,
  setCardStarMemPolicy,
  setOmittedStarMemFloors,
  SILICONFLOW_EMBED_MODELS,
  SILICONFLOW_RERANK_MODELS,
  starMemActiveArchive,
  starMemBusy,
  starMemLastError,
  starMemLlmRecallBusy,
  starMemLlmRecallHealth,
  starMemLlmRecallStatus,
  starMemRecallDebug,
  starMemInjectionSnapshots,
  starMemStaleFromFloor,
  starMemStatusText,
  lastMemoryRequest,
  starMemTick,
  starMemUsesMainModel,
  starMemVectorBusy,
  starMemVectorHealth,
  starMemVectorProgress,
  starMemVectorStatus,
  syncCurrentProtagonistToWardrobeSnapshot,
  testStarMemLlmRecallNow,
  testStarMemVectorConnectionNow,
  triggerManualStarMemAccountLatest,
  updateStarMemConfig,
  type ActiveStarMemPresetPlacement,
} from '../../tools/starmem/engine';
import { apiLiveTick, ensureApiVaultLoaded, findApiVaultEntry, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { refreshStoryClockDisplay } from '../../tools/thinkFold';
import { ActionFeedback, Empty, Tag, TaskProgress, TextField, Toggle } from '../common';
import { MoreMenu, type MoreItem } from '../Menu';
import { SearchField } from '../SearchField';
import { SheetDock } from '../SheetDock';
import {
  memoryStudioTab,
  openStarMemory,
  openStarPortPersonaWeaver,
  type MemoryStudioTab,
} from '../views';

type DimensionTab = 'stage' | 'chars' | 'timeline' | 'threads';
type ThreadSubTab = 'active' | 'closed' | 'snapshots';

const RECALL_KIND_LABELS: Record<string, string> = {
  raw: '原话',
  'char-mem': '亲历',
  'rel-change': '关系演变',
  knowing: '知情',
  timeline: '事件',
  chapter: '章节',
};

function scrollHostChatToFloor(floor: number): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.querySelector(`#chat .mes[mesid="${floor}"]`) as HTMLElement | null;
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return true;
  }
  toast('info', `第 #${floor} 楼较早，当前聊天视窗尚未加载该楼层（可向上翻页加载历史消息）`, MEMORY_NAME);
  return false;
}

const STAGE_FIELD_LABELS: Record<string, string> = {
  date: '日期',
  time: '时间',
  location: '地点',
  present: '在场人物',
  situation: '当前态势',
};

function makeLocalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function formatRelationsLines(relations: Record<string, string>): string {
  return Object.entries(relations)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
}

function parseRelationsLines(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of String(raw || '').split(/[\r\n；;]+/)) {
    const m = /^([^=＝:：]+)[=＝:：](.+)$/.exec(line.trim());
    if (!m) continue;
    const target = cleanCharacterName(m[1]);
    const desc = m[2].trim();
    if (target && desc) out[target] = desc;
  }
  return out;
}

function formatMilestonesLines(list: readonly StarMemMilestone[]): string {
  return list.map((m) => (m.date ? `${m.event}｜${m.date}` : m.event)).join('\n');
}

function parseMilestonesLines(raw: string, startDate: string): StarMemMilestone[] {
  const startYear = Number(startDate.slice(0, 4)) || 0;
  const items: StarMemMilestone[] = [];
  for (const line of String(raw || '').split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const parts = t.split(/[|｜]/);
    const event = (parts[0] ?? '').trim();
    if (!event) continue;
    const dateRaw = (parts[1] ?? '').trim();
    const iso = parseIsoDateFromText(dateRaw, startYear);
    const dayIdx = iso && startDate ? computeStoryDayIndex(iso, startDate) : null;
    items.push({
      id: makeLocalId('ms'),
      event,
      date: iso || dateRaw,
      ...(dayIdx !== null ? { dayIndex: dayIdx } : {}),
      locked: true,
    });
  }
  return items;
}

function currentCardPolicyKey(): { key: string; name: string } {
  const c = ctx();
  const char = currentCharacter();
  if (char?.avatar) return { key: char.avatar, name: char.name || char.avatar };
  if (c?.groupId) {
    const g = (c.groups ?? []).find((x: { id?: unknown; name?: unknown }) => String(x.id) === String(c.groupId));
    return { key: `group:${c.groupId}`, name: String(g?.name || '当前群聊') };
  }
  return { key: '', name: '' };
}

function matchesKeyword(queryNorm: string, ...fields: Array<string | undefined | null>): boolean {
  if (!queryNorm) return true;
  for (const f of fields) {
    if (f && f.toLowerCase().includes(queryNorm)) return true;
  }
  return false;
}

/** 喵喵大王风格收纳折叠行：44px 单行标题 + 右侧蓝色实时摘要 + 旋转 › 箭头 */
function MemoryRow({icon,title,hint,onClick,plain=false,disabled=false,danger=false,intent}:{
  intent?:MoreItem['intent'];
  icon:string;title:string;hint:string;onClick:()=>void;plain?:boolean;disabled?:boolean;danger?:boolean;
}){
  return <button data-stn-part="list-row" data-stn-intent={intent} data-stn-action={danger?'danger':undefined} type="button" disabled={disabled} onClick={onClick} class={'mem-list-row'+(danger?' mem-warning':'')}>
    <span class={plain?'mem-flat':'mem-tile'}><MemoryIcon name={icon}/></span>
    <span class="mem-list-text"><b>{title}</b><small>{hint}</small></span>
    <MemoryIcon name="right"/>
  </button>;
}

function PersonPicker({people,selected,choose,close,title}:{people:Array<[string,string,number?]>;selected:string;
  choose:(id:string)=>void;close:()=>void;title:string}){
  const [query,filter]=useState('');
  const results=people.filter(([id,label])=>id.startsWith('__')?!query.trim():label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <MemoryWindow title={title} close={close}>
    <label data-stn-part="search-box" class="mem-find"><MemoryIcon name="search"/><SearchField type="search" placeholder="搜索人物姓名" aria-label="搜索人物姓名" value={query} onSearch={filter}/></label>
    <div data-stn-part="options" class="mem-person-results">
      {!results.length&&<small>没找到这个人，换个名字试试。</small>}
      {results.map(([id,label,count])=><button data-stn-part="option" type="button" key={id} aria-pressed={id===selected} onClick={()=>{choose(id);close()}}>
        {id.startsWith('__')?<MemoryIcon name={id==='__all__'?'manage':'person'}/>:<span class="mem-initial">{Array.from(label)[0]}</span>}
        <b>{label}</b>{count!==undefined&&<small>{count} 条</small>}{selected===id&&<MemoryIcon name="yes"/>}
      </button>)}
    </div>
  </MemoryWindow>
}

function MemoryWindow({title, close, children, lessons}: {title:string; lessons?:number[]; close:()=>void; children:ComponentChildren}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog?.isConnected) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog data-stn-part="dialog" data-stn-frame="viewport" ref={ref} class="mem-lesson mem-window" aria-label={title}
    onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>e.stopPropagation()}>
    <header class="mem-sheet-heading"><b>{title}</b>{lessons&&<MemoryLesson ids={lessons}/>}
      <button data-stn-part="icon" type="button" aria-label="关闭" onClick={close}><MemoryIcon name="close"/></button>
    </header>
    {children}
  </dialog>;
}

type MemoryQuestion = { intent?: MoreItem['intent']; title: string; message?: string; label: string; danger?: boolean; field?: { value: string; label: string } };
type AskMemoryQuestion = (question: MemoryQuestion) => Promise<string | null>;
const MemoryQuestionContext = createContext<AskMemoryQuestion>(async () => null);
function useMemoryQuestion() {
  const ask = useContext(MemoryQuestionContext);
  return {
    confirmText: async (title: string, message: string, label: string, danger = false, intent?: MemoryQuestion['intent']) =>
      (await ask({ title, message, label, danger, intent })) !== null,
    askText: (title: string, value: string, label: string, fieldLabel: string, intent: 'create' | 'save') =>
      ask({ title, label, intent, field: { value, label: fieldLabel } }),
  };
}

function MemoryQuestionWindow({ question, finish }: { question: MemoryQuestion; finish: (result: string | null) => void }) {
  const [value, setValue] = useState(question.field?.value ?? '');
  return <MemoryWindow title={question.title} close={() => finish(null)}>
    <form onSubmit={event => { event.preventDefault(); finish(value.trim()); }}>
      {question.message && <p>{question.message}</p>}
      {question.field && <label class="stm-mem-field">
        <span>{question.field.label}</span>
        <input type="text" class="text_pole" value={value} onInput={event => setValue(event.currentTarget.value)} autoFocus />
      </label>}
      <div class="mem-dialog-actions">
        <button data-stn-action="text" type="button" class="mem-help" onClick={() => finish(null)}>取消</button>
        <button type="submit" data-stn-intent={question.intent} data-stn-action={question.danger ? 'danger' : 'primary'} class={'stn-btn ' + (question.danger ? 'stn-btn-danger' : 'stn-btn-primary')}>{question.label}</button>
      </div>
    </form>
  </MemoryWindow>;
}

function useMemoryQuestionHost(chatKey: string | null | undefined) {
  const [question, setQuestion] = useState<MemoryQuestion | null>(null);
  const pending = useRef<{ chatKey: typeof chatKey; resolve: (result: string | null) => void } | null>(null);
  const ask: AskMemoryQuestion = next => {
    if (pending.current) return Promise.resolve(null);
    return new Promise(resolve => {
      pending.current = { chatKey, resolve };
      setQuestion(next);
    });
  };
  const finish = (result: string | null) => {
    const request = pending.current;
    pending.current = null;
    setQuestion(null);
    request?.resolve(request.chatKey === currentStarMemChatKey() ? result : null);
  };
  useLayoutEffect(() => {
    setQuestion(null);
    return () => {
      const request = pending.current;
      pending.current = null;
      request?.resolve(null);
    };
  }, [chatKey]);
  return { ask, dialog: question && <MemoryQuestionWindow question={question} finish={finish} /> };
}

function DreamSettings({close}: {close:()=>void}) {
  void starMemTick.value;
  const cfg = getStarMemConfig();
  const [confirming, setConfirming] = useState(false);
  const submitted = useRef(false);
  const [chat] = useState(() => currentStarMemChatKey());
  const archive = starMemActiveArchive.value;
  const ready = Boolean(chat && chat === currentStarMemChatKey() && archive?.chatKey === chat && !starMemBusy.value);
  const start = () => {
    if (!confirming || !ready || submitted.current || chat !== currentStarMemChatKey() || starMemBusy.value) return;
    submitted.current = true;
    close();
    void runStarMemDreamConsolidation({ manual: true });
  };
  if (confirming) return <MemoryWindow key="confirm" title="现在整理这份存档？" close={()=>setConfirming(false)}>
    <p>星忆会去重，并按需调用记忆模型，把早期剧情合成章节。调用模型会消耗额度，聊天原文保持不变。</p>
    <div class="mem-dialog-actions">
      <button data-stn-action="text" type="button" class="mem-help" onClick={()=>setConfirming(false)}>取消</button>
      <button type="button" data-stn-action="primary" class="stn-btn stn-btn-primary" disabled={!ready} onClick={start}>确认整理</button>
    </div>
  </MemoryWindow>;
  return <MemoryWindow key="options" title="睡眠记忆整理" lessons={[7]} close={close}>
    <div class="mem-heading"><small>{archive?.lastDreamFloor ? '上次整理到第 '+archive.lastDreamFloor+' 楼' : '尚未整理'}</small>
    </div>
    <p>合并重复记忆，梳理矛盾，把早期剧情整理成章节。</p>
    <div class="mem-heading"><b>闲置时自动整理</b>
      <Toggle checked={cfg.autoDream} onChange={v=>updateStarMemConfig(p=>({...p,autoDream:v}),{flush:true})}/>
    </div>
            <div class="stm-mem-form-row is-num-grid">
              <label class="stm-mem-field">
                <span>每新增多少楼（15–1000）</span>
                <StarMemNumInput
                  min={15}
                  max={1000}
                  value={cfg.dreamFloorInterval}
                  onCommit={(n) => {
                    updateStarMemConfig((p) => ({ ...p, dreamFloorInterval: n }), { flush: true });
                    return getStarMemConfig().dreamFloorInterval;
                  }}
                />
              </label>
              <label class="stm-mem-field">
                <span>闲置几分钟（1–30）</span>
                <StarMemNumInput
                  min={1}
                  max={30}
                  value={cfg.dreamIdleMinutes}
                  onCommit={(n) => {
                    updateStarMemConfig((p) => ({ ...p, dreamIdleMinutes: n }), { flush: true });
                    return getStarMemConfig().dreamIdleMinutes;
                  }}
                />
              </label>
            </div>

    <small>{cfg.autoDream ? '从上次整理起，新记录满 '+cfg.dreamFloorInterval+' 楼，且有足够的旧记忆，闲置 '+cfg.dreamIdleMinutes+' 分钟后自动整理。' : '自动整理已关闭。可以先设好间隔，开启后生效。'}</small>
    <button type="button" data-stn-action="primary" class="stn-btn stn-btn-primary" disabled={!ready} onClick={()=>setConfirming(true)}>立即睡眠整理</button>
    {!ready && <small>{starMemBusy.value?'请等当前任务结束。':'请先打开当前聊天的存档。'}</small>}
  </MemoryWindow>;
}

function MemFold({
  title,
  meta,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  tone,
  popup,
  mayClose,
  children,
}: {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  tone?: 'warn' | 'dim';
  popup?: string;
  mayClose?: () => Promise<boolean>;
  children: ComponentChildren;
}) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = controlledOpen !== undefined ? controlledOpen : innerOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const handleToggle = () => setOpen(!open);
  const lessons = title.includes('召回明细')?[26]:title==='记忆召回'?[10,20,23]:title.includes('提示词管理')?[22]:title.includes('关系演变')?[24]:title.includes('故事时间戳')?[18]:title.includes('睡眠记忆')?[7]:title.includes('正文清洗')?[8]:title.includes('注入预览')?[9]:title.includes('省流与注入')?[11]:title.includes('提取叮嘱')?[17]:null;
  if (title==='进阶设置') return <>
    <div class="mem-heading"><div class="mem-management-title"><b>进阶设置</b><MemoryLesson ids={[22,8,17,18,10,23,11,9]} label="?"/></div>
      <button data-stn-action="text" type="button" class="mem-help" aria-expanded={open} title={meta} onClick={()=>setOpen(!open)}>
        {open?'收起':'展开'}<MemoryIcon name="right"/>
      </button>
    </div>
    {open?children:<button type="button" class="mem-adv-caption" onClick={()=>setOpen(true)}>提示词管理、正文过滤、记忆召回与注入</button>}
  </>;
  if (popup) return <>
    <button data-stn-part="list-row" type="button" class="mem-action mem-module" aria-haspopup="dialog" onClick={()=>setOpen(true)}>
      <div><b>{title}</b><small class={tone==='warn'?'mem-warning':''}>{popup}</small></div><span>›</span>
    </button>
    {open && <MemoryWindow title={title} close={async()=>{ if (!mayClose || await mayClose()) setOpen(false); }} lessons={title==='记忆召回'?[10]:lessons||undefined}>
      {meta&&<small>{meta}</small>}
      {children}
    </MemoryWindow>}
  </>;
  return (
    <div class={`stm-mem-fold ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        data-stn-part="fold-trigger" class="stm-mem-fold-head"
        aria-expanded={open}
        onClick={handleToggle}
      >
        <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
        <b>{title}</b>
        {meta && <small class={tone ? `is-${tone}` : ''}>{meta}</small>}
      </button>
      {open && <div class="stm-mem-fold-body">{lessons && <MemoryLesson ids={lessons} />}{children}</div>}
    </div>
  );
}

function StarMemPresetInjectionPointsBox({
  cfg,
  placement,
  compact = false,
}: {
  cfg: StarMemConfig;
  placement: ActiveStarMemPresetPlacement;
  compact?: boolean;
}) {
  const hasEnabledPresetEntries = placement.enabledEntries.length > 0;
  const macroMissingWarn =
    cfg.injectionMode === 'macro-only' &&
    !placement.coversStatic &&
    !placement.coversState &&
    !placement.coversRecall;
  const isSeamSplit = cfg.dynamicSplitMode !== 'merged-tail';

  return (
    <div class="stm-mem-preset-box">
      <div class="stm-mem-preset-head">
        <strong>
          预设条目注入点{placement.presetName ? `（当前预设：${placement.presetName}）` : ''}
        </strong>
        {hasEnabledPresetEntries && cfg.injectionMode === 'auto' && (
          <Tag tone="ok">自动注入已避让 · 零重复</Tag>
        )}
        {macroMissingWarn && <Tag tone="warn">未检测到预设宏</Tag>}
      </div>

      {hasEnabledPresetEntries ? (
        <div class="stm-mem-preset-entries">
          {placement.enabledEntries.map((entry) => (
            <div key={entry.identifier} class="stm-mem-preset-entry">
              <b>「{entry.name}」</b>
              <small>
                {entry.positionLabel} · 角色 {entry.role}
              </small>
            </div>
          ))}
        </div>
      ) : macroMissingWarn ? (
        <small class="stn-muted">
          当前设为「仅用宏模式」，但当前预设中尚未检测到启用的 {'{{starmem}}'} 宏条目，记忆暂时不会发给 AI。可点击下方一键写入当前预设，或切回「自动注入」。
        </small>
      ) : (
        <small class="stn-muted">
          {compact
            ? '默认「自动注入」免改预设即可生效（但不会显示在酒馆预设条目列表中）。想在预设列表中直观看到星忆条目、实时词符数并自由拖拽位置，可一键写入当前预设：'
            : '免配自动注入默认已生效，但不会出现在酒馆预设列表中。如果你想在预设列表里亲眼看到星忆条目、实时 Token 数并自由拖拽位置（如拖进 <content> 包裹块），可一键写入当前预设，自动注入会自动避让不重复：'}
        </small>
      )}

      {placement.isChatCompletion && (
        <div class="stm-mem-preset-actions">
          {isSeamSplit ? (
            <button
              type="button"
              data-stn-action="primary" class="stn-btn stn-btn-small stn-btn-primary"
              title="长期记忆放在聊天记录前，近况放在已总结的聊天后，相关往事放在靠近末尾的位置"
              onClick={() => applyStarMemPresetInjectionPoints('seam')}
            >
              {placement.managedLayout === 'seam' ? '同步三个记忆条目' : '写入三个记忆条目 · 推荐'}
            </button>
          ) : (
            <button
              type="button"
              data-stn-action="primary" class="stn-btn stn-btn-small stn-btn-primary"
              title="在聊天记录上方写入「【星忆】长期记忆归档」，并写入按深度注入的「【星忆】本局现场与召回」，兼顾可见拖拽与前缀缓存"
              onClick={() => applyStarMemPresetInjectionPoints('split')}
            >
              {placement.managedLayout === 'split' ? '同步两个记忆条目' : '写入两个记忆条目 · 推荐'}
            </button>
          )}
          <button
            type="button"
            class="stn-btn stn-btn-small"
            title="在聊天记录上方写入单条「【星忆】记忆档案」（含 {{starmem}}），适合想把全部记忆固定放在同一预设位置的写法"
            onClick={() => applyStarMemPresetInjectionPoints('combined')}
          >
            {placement.managedLayout === 'combined' ? '同步单条注入点' : '写入单条注入点（聊天前）'}
          </button>
          {placement.hasManagedEntries && (
            <button data-stn-intent="remove"
              type="button"
              class="stn-btn stn-btn-small"
              onClick={() => clearStarMemPresetInjectionPoints()}
            >
              移除预设注入点
            </button>
          )}
          <button
            type="button"
            class="stm-mem-link-btn"
            onClick={() => openNativeDrawerFromSheet('preset')}
          >
            原生预设列表 ↗
          </button>
        </div>
      )}
    </div>
  );
}

function mapChipToDimensionTab(chipId: string): DimensionTab | null {
  if (chipId === 'stage' || chipId === 'milestones' || chipId === 'knowing') return 'stage';
  if (chipId === 'characters' || chipId === 'personal' || chipId === 'roster') return 'chars';
  if (chipId === 'timeline' || chipId === 'chapters' || chipId === 'static-archive' || chipId === 'recall') return 'timeline';
  if (chipId === 'threads' || chipId === 'closed-threads') return 'threads';
  return null;
}

function StarMemInjectionOverviewView({
  cfg,
  preview,
  placement,
  floorVis,
  seam,
  classicFloorCount = 0,
  presetHasClassicTag = false,
  presetHasSjc = false,
  onJumpTab,
}: {
  cfg: StarMemConfig;
  preview: AssembledStarMemInjection;
  placement: ActiveStarMemPresetPlacement;
  floorVis: StarMemFloorVisibilitySummary;
  seam: StarMemSeamPlacement;
  classicFloorCount?: number;
  presetHasClassicTag?: boolean;
  presetHasSjc?: boolean;
  onJumpTab?: (tab: DimensionTab) => void;
}) {
  const [rawOpen, setRawOpen] = useState(true);
  const isClassicMode = cfg.recordEngine === 'classic-summary';
  const isSeamMode = !isClassicMode && cfg.dynamicSplitMode !== 'merged-tail';
  const classicTag = normalizeClassicSummaryTag(cfg.classicSummaryTag);
  const roleLabel = cfg.injectionRole === 'user' ? 'User' : 'System';
  const activeDynamicTokens = isSeamMode || preview.placedMemory ? preview.stateTokens + preview.recallTokens : preview.dynamicTokens;

  const chips: StarMemInjectedSectionChip[] = useMemo(
    () => getCurrentStarMemInjectedSectionChips(preview),
    [preview.staticPrompt, preview.dynamicPrompt],
  );

  const staticPresetEntry = placement.enabledEntries.find(
    (e) => e.macros.includes('starmem_static') || e.macros.includes('starmem'),
  );
  const statePresetEntry = placement.enabledEntries.find(
    (e) => e.macros.includes('starmem_state') || e.macros.includes('starmem_dynamic') || e.macros.includes('starmem'),
  );
  const recallPresetEntry = placement.enabledEntries.find(
    (e) => e.macros.includes('starmem_recall') || e.macros.includes('starmem_dynamic') || e.macros.includes('starmem'),
  );
  const dynamicPresetEntry = placement.enabledEntries.find(
    (e) => e.macros.includes('starmem_dynamic') || e.macros.includes('starmem'),
  );

  const showStaticSlot =
    !isClassicMode && (cfg.enableStaticEpoch || placement.coversStatic || preview.staticTokens > 0);

  const staticLocationDesc = staticPresetEntry
    ? `预设注入点：「${staticPresetEntry.name}」— ${staticPresetEntry.positionLabel}（角色 ${staticPresetEntry.role}）`
    : placement.cardCoversStatic
      ? '角色卡内置宏（{{starmem_static}} / {{starmem}}）'
      : cfg.injectionMode === 'macro-only'
        ? '仅用宏模式 · 当前预设未放置静态宏（未发送）'
        : `在聊天记录前（${roleLabel}） · 按封存周期更新`;

  const stateMissingInMacroMode = !isClassicMode && cfg.injectionMode === 'macro-only' && !placement.coversState;
  const recallMissingInMacroMode = !isClassicMode && cfg.injectionMode === 'macro-only' && !placement.coversRecall;
  const dynamicMissingInMacroMode =
    !isClassicMode && cfg.injectionMode === 'macro-only' && !placement.coversDynamic;

  const stateExtensionSlot = resolveStarMemStateExtensionPlacement(cfg, seam);
  const useManualStateSlot = isSeamMode && cfg.injectionMode === 'auto' && !placement.coversState && cfg.statePlacement !== 'auto-seam';
  const stateLocationDesc = statePresetEntry
    ? `预设注入点：「${statePresetEntry.name}」— ${statePresetEntry.positionLabel}（角色 ${statePresetEntry.role}）`
    : placement.cardCoversState
      ? '角色卡内置宏（{{starmem_state}} / {{starmem_dynamic}} / {{starmem}}）'
      : cfg.injectionMode === 'macro-only'
        ? '仅用宏模式 · 当前预设未放置 {{starmem_state}} 或 {{starmem}} 宏（当前未发送）'
        : `${stateExtensionSlot.label}（${roleLabel}）`;

  const recallLocationDesc = recallPresetEntry
    ? `预设注入点：「${recallPresetEntry.name}」— ${recallPresetEntry.positionLabel}（角色 ${recallPresetEntry.role}）`
    : placement.cardCoversRecall
      ? '角色卡内置宏（{{starmem_recall}} / {{starmem_dynamic}} / {{starmem}}）'
      : cfg.injectionMode === 'macro-only'
        ? '仅用宏模式 · 当前预设未放置 {{starmem_recall}} 或 {{starmem}} 宏（当前未发送）'
        : `自动注入：靠近聊天末尾 · ${
            cfg.dynamicDepth === 0
              ? '最末尾 (@Depth 0)'
              : `深度 ${cfg.dynamicDepth}`
          }（角色 ${roleLabel} · 按本轮查找）`;

  const dynamicLocationDesc =
    isClassicMode && preview.dynamicTokens === 0
      ? `历史摘要已在各楼层原位替换为 <${classicTag}>；${
          cfg.injectionMode === 'macro-only'
            ? '尾随指令由预设宏控制'
            : presetHasClassicTag
              ? `当前预设已自带 <${classicTag}> 指令（已自动避让）`
              : `自动在聊天末尾 (@Depth 0) 附加 <${classicTag}> 总结指令`
        }`
      : dynamicPresetEntry
        ? `预设注入点：「${dynamicPresetEntry.name}」— ${dynamicPresetEntry.positionLabel}（角色 ${dynamicPresetEntry.role}）`
        : placement.cardCoversDynamic
          ? '角色卡内置宏（{{starmem_dynamic}} / {{starmem}}）'
          : cfg.injectionMode === 'macro-only'
            ? '仅用宏模式 · 当前预设未放置 {{starmem}} 宏（当前未发送）'
            : `自动注入：聊天历史${
                cfg.dynamicDepth === 0
                  ? '最末尾 (@Depth 0)'
                  : `深度 ${cfg.dynamicDepth}`
              }（角色 ${roleLabel}）`;

  // One preview heading per destination. The original text is kept verbatim for copying.
  const fullMacro = placement.enabledEntries.find(e=>e.macros.includes('starmem'));
  const sections = fullMacro && !isClassicMode
    ? [{label:fullMacro.positionLabel, text:[preview.staticPrompt,preview.dynamicPrompt].filter(Boolean).join('\n\n')}]
    : preview.placedMemory ?? [
        {label:staticLocationDesc, text:preview.staticPrompt},
        ...(isSeamMode ? [
          {label:stateLocationDesc,text:preview.statePrompt},
          {label:recallLocationDesc,text:preview.recallPrompt},
        ] : [{label:dynamicLocationDesc,text:preview.dynamicPrompt}]),
      ];
  const nonempty = sections.filter(s=>s.text.trim());
  const describeSection = (text:string) => {
    const frozen = preview.staticPrompt && text.startsWith(preview.staticPrompt) ? preview.staticPrompt : '';
    return summarizeStarMemInjectedSections(frozen,text.slice(frozen.length)).map(ch=>ch.label).join(' · ');
  };
  const handleCopyRaw = async () => {
    const parts = nonempty.map(s=>s.text);
    if (parts.length === 0) {
      toast('info', '当前暂无可复制的注入记忆内容', MEMORY_NAME);
      return;
    }
    try {
      await navigator.clipboard.writeText(parts.join('\n\n'));
      toast('success', '已复制本轮预览的记忆原文', MEMORY_NAME);
    } catch {
      toast('warning', '复制失败，请选中原文手动复制', MEMORY_NAME);
    }
  };

  const hasPositionOverride = useManualStateSlot || placement.coversStatic || placement.coversState || placement.coversRecall || placement.coversDynamic;

  return (
    <div class="stm-mem-inj-stack">
      <div class="stm-mem-inj-sec-head">
        <button type="button" class="stm-mem-inj-raw-head" aria-expanded={rawOpen} onClick={() => setRawOpen((open) => !open)}>
          <span>记忆原文</span>
          <span class="stm-mem-inj-raw-chevron" aria-hidden="true">›</span>
        </button>
        {!isClassicMode && (<span style={{ display: 'inline-flex', gap: '10px', alignItems: 'center' }}>
              {(preview.staticTokens > 0 || activeDynamicTokens > 0) && (
                <button data-stn-intent="copy" type="button" class="stm-mem-link-btn" onClick={() => void handleCopyRaw()}>
                  复制注入原文
                </button>
              )}
            </span>)}
      </div>
      {rawOpen && <div class="stm-mem-fold-stack">
        {isClassicMode && <div class="stm-mem-field">
          <span>古法尾随指令（starmem_classic_summary · @Depth 0）</span>
          <pre class="stm-mem-preview-box">
            {cfg.injectionMode === 'macro-only' ? '仅用宏模式，不会自动附加尾随指令。'
              : cfg.classicCustomPrompt.trim() || (presetHasClassicTag ? '预设自带摘要指令，不重复发送。' : buildDefaultClassicSummaryPrompt(classicTag))}
          </pre>
        </div>}
        {nonempty.map((slot,i)=><details key={i} class="mem-disclosure mem-preview-part">
          <summary><span>{nonempty.length===1 ? '本轮记忆' : slot.text===preview.staticPrompt ? '长期记忆'
            : slot.text===preview.recallPrompt ? '本轮相关往事' : slot.text===preview.statePrompt ? '剧情与人物近况'
            : '记忆 '+(i+1)} · 约 {estimateTokens(slot.text)} Token
            <small>{slot.label}</small></span></summary>
          <small>{describeSection(slot.text)}</small>
          {slot.text.includes('<主控角色既定状态与行动>') && <small>主控档案按内容分别由「人物状态」「人物关系」「人物亲历」控制。</small>}
          {slot.text.includes('<离场人物速查>') && <small>离场人物的身份归「人物状态」，对玩家的态度归「人物关系」。</small>}
          <pre class="stm-mem-preview-box">{slot.text}</pre>
        </details>)}
        {!nonempty.length && <small>{isClassicMode?'历史摘要已在原消息里替换，无需额外发送。':'本轮没有需要发送的记忆。'}</small>}
        {preview.trimmedByBudget && <small>已按注入预算精简。</small>}
      </div>}
      {!isClassicMode && (
        <div class="stm-mem-inj-sec-box">
          <div class="stm-mem-inj-sec-head">
            <span>预计注入的记忆板块</span>
          </div>

          {chips.length > 0 ? (
            <div class="stm-mem-pills">
              {chips.map((chip) => {
                const targetTab = onJumpTab ? mapChipToDimensionTab(chip.id) : null;
                return targetTab && onJumpTab ? (
                  <button
                    key={chip.id}
                    type="button"
                    data-stn-action="choice" class="stm-mem-pill is-click-chip"
                    title="点击跳转到对应记忆板块查看详情"
                    onClick={() => onJumpTab(targetTab)}
                  >
                    {chip.label}
                  </button>
                ) : (
                  <span key={chip.id} class="stm-mem-pill">
                    {chip.label}
                  </span>
                );
              })}
            </div>
          ) : (
            <div class="stm-mem-recall-calm">
              当前存档尚未生成可注入的记忆内容（正常聊天满 {cfg.floorInterval} 楼或点击「立即记录」后自动装填）。
            </div>
          )}
        </div>
      )}

      {fullMacro && !isClassicMode ? <small>整份记忆由预设条目「{fullMacro.name}」放置。</small> : preview.placedMemory ? <details class="stm-mem-inj-order">
        <summary>本轮发送顺序<span aria-hidden="true">›</span></summary>
        <div class="stm-mem-inj-map">
          {preview.placedMemory.map((slot,i)=><div key={i} class="stm-mem-inj-slot is-starmem">
            <div class="stm-mem-inj-slot-main"><b>{slot.label}</b>
              <small>{describeSection(slot.text) || '记忆内容'}</small>
            </div>
            <small>约 {estimateTokens(slot.text)} Token</small>
          </div>)}
          {preview.placedMemory.some(s=>s.macro) && <small>宏条目单独列出，具体顺序以预设或角色卡为准。</small>}
        </div>
      </details> : <details class="stm-mem-inj-order">
        <summary>本轮发送顺序<span aria-hidden="true">›</span></summary>
        <div class="stm-mem-inj-sec-box">
        <div class="stm-mem-inj-sec-head">
          <small>{hasPositionOverride
            ? '下面是自动布局示意；有手动位置时，以该条的位置说明为准。'
            : '从上到下是本轮预计发给聊天 AI 的顺序。'}</small>
        </div>
        {isSeamMode && !hasPositionOverride && cfg.injectionMode === 'auto' && (
          <div class="stm-mem-inj-note">
            <b>自动布局</b>
            <small>先读已总结的对话，再读当时的近况，随后是新消息。</small>
          </div>
        )}
        <div class="stm-mem-inj-map" role="list" aria-label="本轮发送顺序示意">
          <div class="stm-mem-inj-slot" role="listitem">
            <div class="stm-mem-inj-slot-main">
              <span class="stm-mem-inj-slot-title">系统与角色设定</span>
              <span class="stm-mem-inj-slot-desc">预设前置提示词、世界书（前）与角色人设</span>
            </div>
          </div>

          {showStaticSlot && (
            <div class="stm-mem-inj-slot is-starmem" role="listitem">
              <div class="stm-mem-inj-slot-main">
                <span class="stm-mem-inj-slot-title">长期静态档案</span>
                <span class="stm-mem-inj-slot-desc">{staticLocationDesc}</span>
              </div>
              <span class="stm-mem-inj-slot-tok">
                {preview.staticTokens > 0 ? `${preview.staticTokens} Token` : `0 Token（满 ${cfg.epochSize} 楼装填）`}
              </span>
            </div>
          )}

          {isSeamMode ? (
            <>
              {seam.archivedVisibleCount > 0 && (
                <div class="stm-mem-inj-slot" role="listitem">
                  <div class="stm-mem-inj-slot-main">
                    <span class="stm-mem-inj-slot-title">已总结的聊天原文</span>
                    <span class="stm-mem-inj-slot-desc">
                      {floorVis.firstVisibleFloor !== null && seam.seamAfterFloor !== null
                        ? `本轮仍可见：#${floorVis.firstVisibleFloor}~#${seam.seamAfterFloor}${
                            floorVis.starMemHiddenCount > 0 ? `（另隐藏 ${floorVis.starMemHiddenCount} 楼）` : ''
                          }`
                        : floorVis.headline}
                    </span>
                  </div>
                  <span class="stm-mem-inj-slot-tok">已归档 {seam.archivedVisibleCount} 楼</span>
                </div>
              )}

              <div
                class={`stm-mem-inj-slot ${stateMissingInMacroMode ? 'is-warn' : 'is-starmem'}`}
                role="listitem"
              >
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">剧情与人物近况</span>
                  <span class="stm-mem-inj-slot-desc">{stateLocationDesc}</span>
                </div>
                <span class="stm-mem-inj-slot-tok">
                  {preview.stateTokens} Token{preview.trimmedByBudget ? ' · 已按预算精简' : ''}
                </span>
              </div>

              <div class="stm-mem-inj-slot" role="listitem">
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">
                    {seam.archivedVisibleCount > 0 ? '新消息（还没总结）' : '最近聊天'}
                  </span>
                  <span class="stm-mem-inj-slot-desc">
                    {seam.unarchivedVisibleCount > 0 && seam.seamBeforeFloor !== null && floorVis.lastVisibleFloor !== null
                      ? `最新对话：#${seam.seamBeforeFloor}~#${floorVis.lastVisibleFloor}`
                      : seam.archivedVisibleCount > 0
                        ? '目前可见的聊天都已总结，暂时没有新消息。'
                        : floorVis.headline}
                  </span>
                </div>
                <span class="stm-mem-inj-slot-tok">
                  {seam.archivedVisibleCount > 0 ? `未归档 ${seam.unarchivedVisibleCount} 楼` : `可见 ${floorVis.visibleCount} 楼`}
                </span>
              </div>

              <div
                class={`stm-mem-inj-slot ${recallMissingInMacroMode ? 'is-warn' : 'is-starmem'}`}
                role="listitem"
              >
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">本轮相关往事</span>
                  <span class="stm-mem-inj-slot-desc">{recallLocationDesc}</span>
                </div>
                <span class="stm-mem-inj-slot-tok">
                  {preview.recallTokens > 0 ? `${preview.recallTokens} Token` : '0 Token（按需触发）'}
                </span>
              </div>

              <div class="stm-mem-inj-slot" role="listitem">
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">最新发言与故事时间戳指令</span>
                  <span class="stm-mem-inj-slot-desc">
                    {cfg.storyClockEnabled
                      ? presetHasSjc
                        ? '玩家本轮最新发言 + 预设自带故事时间戳规则（星忆已自动避让，@Depth 0）'
                        : '本轮最新发言和故事时间戳指令。'
                      : '玩家本轮发言、预设底部指令与主模型回复生成'}
                  </span>
                </div>
                {cfg.storyClockEnabled && <span class="stm-mem-inj-slot-tok">深度 0</span>}
              </div>
            </>
          ) : (
            <>
              <div class="stm-mem-inj-slot" role="listitem">
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">聊天历史原文窗口</span>
                  <span class="stm-mem-inj-slot-desc">
                    {isClassicMode
                      ? `已收 ${classicFloorCount} 层 <${classicTag}> 原位摘要 · 末尾保留 ${cfg.classicKeepFullFloors} 楼完整原文${
                          floorVis.starMemHiddenCount > 0 ? ` · 另隐藏极早期 ${floorVis.starMemHiddenCount} 楼` : ''
                        }`
                      : floorVis.headline}
                  </span>
                </div>
                <span class="stm-mem-inj-slot-tok">可见 {floorVis.visibleCount} 楼</span>
              </div>

              <div
                class={`stm-mem-inj-slot ${dynamicMissingInMacroMode ? 'is-warn' : 'is-starmem'}`}
                role="listitem"
              >
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">
                    {isClassicMode && preview.dynamicTokens === 0 ? '星忆 · 古法原位省流与指令' : '星忆 · 本局现场与按需召回'}
                  </span>
                  <span class="stm-mem-inj-slot-desc">{dynamicLocationDesc}</span>
                </div>
                <span class="stm-mem-inj-slot-tok">
                  {isClassicMode && preview.dynamicTokens === 0
                    ? '原位省流'
                    : `${preview.dynamicTokens} Token${preview.trimmedByBudget ? ' · 已按预算精简' : ''}`}
                </span>
              </div>

              <div class="stm-mem-inj-slot" role="listitem">
                <div class="stm-mem-inj-slot-main">
                  <span class="stm-mem-inj-slot-title">最新对话收尾与生成</span>
                  <span class="stm-mem-inj-slot-desc">玩家本轮发言、预设底部指令与主模型回复生成</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      </details>}

    </div>
  );
}

/** 支持触屏滑动 + 电脑端鼠标滚轮横滚与按住拖拽的横向滑轨包装器 */
function SwipeRail({
  className = '',
  ariaLabel,
  children,
}: {
  className?: string;
  ariaLabel?: string;
  children: ComponentChildren;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const onWheel = (e: WheelEvent) => {
    const el = railRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const el = railRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    const st = dragRef.current;
    const el = railRef.current;
    if (!st.active || !el) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 5) st.moved = true;
    if (st.moved) {
      el.scrollLeft = st.scrollLeft - dx;
    }
  };

  const endDrag = () => {
    dragRef.current.active = false;
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 0);
  };

  const onClickCapture = (e: MouseEvent) => {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  return (
    <div
      ref={railRef}
      class={`stm-mem-rail ${className}`.trim()}
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  );
}

// ------------------------------------------------ 1. 现场与知情分页（紧凑舞台条 + 按人名胶囊筛选折叠知情行） ---

function MemoryOrbit() {
  return <svg viewBox="0 0 192 120" fill="none" stroke="currentColor" aria-hidden="true">
<g opacity=".38" stroke-width=".8"><ellipse cx="111" cy="57" rx="83" ry="26" transform="rotate(-26 111 57)"/><ellipse cx="111" cy="57" rx="78" ry="40" transform="rotate(20 111 57)" stroke-dasharray="3 4"/><circle cx="111" cy="57" r="48"/><path d="M17 71L62 22 110 57 144 35 180 65 159 95 85 85"/></g>
<g fill="currentColor" stroke="none"><path d="M110 32Q111 54 131 57Q112 60 110 82Q108 60 89 57Q108 54 110 32M62 12Q63 21 72 22Q63 23 62 32Q61 23 52 22Q61 21 62 12M159 84Q160 94 169 95Q160 96 159 106Q158 96 149 95Q158 94 159 84"/><circle cx="17" cy="71" r="2"/><circle cx="144" cy="35" r="3"/><circle cx="180" cy="65" r="2"/><circle cx="85" cy="85" r="2"/><circle cx="48" cy="92" r="1.6"/><circle cx="132" cy="15" r="1.4"/></g></svg>;
}

function StageAndKnowingSection({ archive, filterNorm = '', children, openPerson, guide }: {
  archive: StarMemArchive; filterNorm?: string; children: ComponentChildren;
  openPerson:(name:string)=>void; guide:()=>void;
}) {
  const st = archive.stage;
  const [editingStage, setEditingStage] = useState(false);
  const [dateDraft, setDateDraft] = useState('');
  const [weekdayDraft, setWeekdayDraft] = useState('');
  const [timeDraft, setTimeDraft] = useState('');
  const [locDraft, setLocDraft] = useState('');
  const [presentDraft, setPresentDraft] = useState('');
  const [sitDraft, setSitDraft] = useState('');
  const [msDraft, setMsDraft] = useState('');

  const [choosingHolder,pickHolder] = useState(false);
  const [holderFilter, setHolderFilter] = useState<string>('__all__');
  const [expandedKnowId, setExpandedKnowId] = useState<string | null>(null);
  const [showAllKnowing, setShowAllKnowing] = useState(false);
  const [editingKnowId, setEditingKnowId] = useState<string | null>(null);
  const [knHolder, setKnHolder] = useState('');
  const [knCert, setKnCert] = useState<StarMemCertainty>('确知');
  const [knFact, setKnFact] = useState('');
  const [knSource, setKnSource] = useState('');
  const [knFloor, setKnFloor] = useState('0');

  const beginEditStage = () => {
    setDateDraft(st.date);
    setWeekdayDraft(st.weekday);
    setTimeDraft(st.time);
    setLocDraft(st.location);
    setPresentDraft(st.present.join('、'));
    setSitDraft(st.situation);
    setMsDraft(formatMilestonesLines(st.milestones));
    setEditingStage(true);
  };

  const saveStage = () => {
    mutateActiveStarMemArchive((draft) => {
      const s = draft.stage;
      const locked = new Set(s.lockedFields);
      const nextDateRaw = dateDraft.trim();
      const startYear = Number(s.startDate.slice(0, 4)) || 0;
      const parsedIso = parseIsoDateFromText(nextDateRaw, startYear);
      const finalDate = parsedIso || nextDateRaw;
      if (finalDate !== s.date) {
        s.date = finalDate;
        if (finalDate) locked.add('date');
      }
      if (parsedIso && !s.startDate) s.startDate = parsedIso;
      if (parsedIso && s.startDate) {
        s.dayIndex = computeStoryDayIndex(parsedIso, s.startDate);
      } else if (!finalDate) {
        s.dayIndex = null;
      }

      const nextWeek = weekdayDraft.trim();
      if (nextWeek !== s.weekday) s.weekday = nextWeek;

      const nextTime = timeDraft.trim();
      if (nextTime !== s.time) {
        s.time = nextTime;
        if (nextTime) locked.add('time');
      }

      const nextLoc = locDraft.trim();
      if (nextLoc !== s.location) {
        s.location = nextLoc;
        if (nextLoc) locked.add('location');
      }

      const nextPresent = splitNameList(presentDraft);
      if (nextPresent.join('|') !== s.present.join('|')) {
        s.present = nextPresent;
        if (nextPresent.length > 0) locked.add('present');
      }

      const nextSit = sitDraft.trim();
      if (nextSit !== s.situation) {
        s.situation = nextSit;
        if (nextSit) locked.add('situation');
      }

      s.milestones = parseMilestonesLines(msDraft, s.startDate);
      s.lockedFields = [...locked];
    });
    setEditingStage(false);
    toast('success', '已更新当前舞台（手改字段已自动加锁防覆写）', MEMORY_NAME);
  };

  const unlockStageField = (field: string) => {
    mutateActiveStarMemArchive((draft) => {
      draft.stage.lockedFields = draft.stage.lockedFields.filter((f) => f !== field);
    });
  };

  const beginAddKnowing = () => {
    setEditingKnowId('__new__');
    setKnHolder(st.present[0] || currentCharacter()?.name || '');
    setKnCert('确知');
    setKnFact('');
    setKnSource('亲眼目睹');
    setKnFloor(String(archive.lastRecordedFloor || 0));
  };

  const beginEditKnowing = (item: StarMemKnowingItem) => {
    setEditingKnowId(item.id);
    setKnHolder(item.holder);
    setKnCert(item.certainty);
    setKnFact(item.fact);
    setKnSource(item.source);
    setKnFloor(String(item.floor));
  };

  const saveKnowing = () => {
    const holder = cleanCharacterName(knHolder) || '众人';
    const fact = knFact.trim();
    if (!fact) {
      toast('warning', '请填写知晓的具体事实', MEMORY_NAME);
      return;
    }
    const fl = Math.max(0, Math.floor(Number(knFloor) || 0));
    mutateActiveStarMemArchive((draft) => {
      if (editingKnowId === '__new__') {
        draft.knowing.push({
          id: makeLocalId('kn'),
          holder,
          certainty: knCert,
          fact,
          source: knSource.trim(),
          floor: fl,
          locked: true,
        });
      } else {
        const hit = draft.knowing.find((x) => x.id === editingKnowId);
        if (hit) {
          hit.holder = holder;
          hit.certainty = knCert;
          hit.fact = fact;
          hit.source = knSource.trim();
          hit.floor = fl;
          hit.locked = true;
        }
      }
    });
    setEditingKnowId(null);
  };

  const deleteKnowing = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      draft.knowing = draft.knowing.filter((x) => x.id !== id);
    });
    if (editingKnowId === id) setEditingKnowId(null);
  };

  const toggleKnowingLock = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      const hit = draft.knowing.find((x) => x.id === id);
      if (hit) hit.locked = !hit.locked;
    });
  };

  const holderGroups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const k of archive.knowing) {
      for (const name of splitNameList(k.holder)) {
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [archive.knowing]);

  const visibleKnowing = useMemo(() => {
    let base = archive.knowing;
    if (holderFilter === '__present__') {
      const userName = String(ctx().name1 || '玩家');
      const present = st.present.length > 0 ? st.present : [currentCharacter()?.name || ''].filter(Boolean);
      base = filterKnowingForPresent(archive.knowing, [...present, userName], '', undefined, { archive });
    } else if (holderFilter !== '__all__') {
      base = archive.knowing.filter((k) => splitNameList(k.holder).includes(holderFilter) || k.holder === holderFilter);
    }
    const ordered = [...base].reverse();
    if (!filterNorm) return ordered;
    return ordered.filter((k) => matchesKeyword(filterNorm, k.holder, k.fact, k.source, k.certainty, `#${k.floor}`));
  }, [archive.knowing, holderFilter, st.present, filterNorm]);

  const hasStageData = Boolean(st.date || st.time || st.location || st.present.length || st.situation || st.milestones.length);
  const baseYear = st.startDate ? Number.parseInt(st.startDate.slice(0, 4), 10) : 0;
  const displayedKnowing = showAllKnowing || filterNorm ? visibleKnowing : visibleKnowing.slice(0, 6);

  return (
    <>
      <section class="mem-scene" data-stn-frame="head">
        <div class="mem-cover">
          <MemoryOrbit />
          <small>当前剧情</small>
          <h2>{st.location || '故事现场'}</h2>
          <div>{[st.date,st.weekday,st.time].filter(Boolean).join('　·　')}</div>
        </div>
        <div class="mem-now">
          <div class="mem-heading">
            <small>此刻{st.dayIndex!==null && ' · 第 '+st.dayIndex+' 天'}</small>
            <button data-stn-action="text" type="button" class="mem-help" onClick={guide}><MemoryIcon name="help"/> 使用指南</button>
          </div>
          {editingStage ? (
          <div class="stm-mem-form">
            <div class="stm-mem-form-row">
              <label class="stm-mem-field">
                <span>故事日期</span>
                <input class="text_pole" value={dateDraft} placeholder="如 2026-10-14" onInput={(e) => setDateDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stm-mem-field">
                <span>星期</span>
                <input class="text_pole" value={weekdayDraft} placeholder="如 星期三" onInput={(e) => setWeekdayDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stm-mem-field">
                <span>时刻 / 时段</span>
                <input class="text_pole" value={timeDraft} placeholder="如 傍晚 18:20" onInput={(e) => setTimeDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
            <div class="stm-mem-form-row">
              <label class="stm-mem-field">
                <span>当前地点</span>
                <input class="text_pole" value={locDraft} placeholder="如 东郊Loft公寓" onInput={(e) => setLocDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stm-mem-field">
                <span>在场人物（顿号分隔）</span>
                <input class="text_pole" value={presentDraft} placeholder="如 陆承宥、楚曜" onInput={(e) => setPresentDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
            <label class="stm-mem-field">
              <span>当前态势</span>
              <input class="text_pole" value={sitDraft} placeholder="一句话概括眼下处境与气氛" onInput={(e) => setSitDraft((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <label class="stm-mem-field">
              <span>重要约定与日程（每行一条：事件｜日期）</span>
              <textarea class="text_pole" rows={2} value={msDraft} placeholder="桥头咖啡馆兜风｜12月15日 14:00" onInput={(e) => setMsDraft((e.currentTarget as HTMLTextAreaElement).value)} />
            </label>
            <div class="stm-mem-form-acts">
              <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditingStage(false)}>取消</button>
              <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={saveStage}>保存舞台</button>
            </div>
          </div>
          ) : <>
            {st.lockedFields.length > 0 && (
              <div class="stm-mem-pills">
                {st.lockedFields.map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-stn-action="choice" class="stm-mem-pill is-lock-chip"
                    title="点击解除锁定，恢复由 AI 自动更新"
                    onClick={() => unlockStageField(f)}
                  >
                    <i class="fa-solid fa-lock" aria-hidden="true" />
                    <span>{STAGE_FIELD_LABELS[f] || f}</span>
                  </button>
                ))}
              </div>
            )}
            <p>{st.situation || (getStarMemConfig().recordEngine === 'classic-summary'
              ? '点「同步摘要」读取回复末尾的剧情。'
              : !hasStageData && '还没有记录。聊一段后点「立即记录」，也可以从档案管理里导入旧存档。')}</p>
            <div class="mem-heading">
              <div class="mem-people">{st.present.map(name=>
                <button type="button" key={name} disabled={!archive.characters[name]} onClick={()=>openPerson(name)}>
                  <span class="mem-initial">{Array.from(name)[0]}</span>{name}
                </button>)}</div>
              <button type="button" class="mem-pen" aria-label="编辑现场" onClick={beginEditStage}>
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M4 16L17 3l4 4L8 20l-5 1Z M14 6l4 4"/></svg>
              </button>
            </div>
          </>}
        </div>
      </section>
      {children}
      <section data-stn-part="card" class="stm-mem-card is-compact-box">
        <div class="stm-mem-card-head">
          <h3 class="stm-mem-card-title">
            <span>谁知道什么</span><MemoryLesson ids={[1]} label="?" />
          </h3>
          <div class="mem-holder">
            <button type="button" aria-haspopup="dialog" class="stn-more-trigger" aria-expanded={choosingHolder} onClick={()=>pickHolder(true)}>
              <span>{holderFilter==='__all__'?'全部':holderFilter==='__present__'?'当前在场':holderFilter}</span>
              <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12"><path d="M2 4L6 8 10 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            {choosingHolder&&<PersonPicker title="按知情人筛选" selected={holderFilter} close={()=>pickHolder(false)}
              people={[['__all__','全部',archive.knowing.length],...(st.present.length?[['__present__','当前在场'] as [string,string]]:[]),
                ...holderGroups.map(([name,count]):[string,string,number]=>[name,name,count])]}
              choose={id=>{setHolderFilter(id);setShowAllKnowing(false)}}/>}
            <button data-stn-intent="create" data-stn-part="icon" type="button" class="stm-mem-link-btn" aria-label="新增知情记录" onClick={beginAddKnowing}>＋</button>
          </div>
        </div>



        {editingKnowId === '__new__' && (
          <KnowingEditForm
            holder={knHolder}
            certainty={knCert}
            fact={knFact}
            source={knSource}
            floor={knFloor}
            onHolder={setKnHolder}
            onCertainty={setKnCert}
            onFact={setKnFact}
            onSource={setKnSource}
            onFloor={setKnFloor}
            onCancel={() => setEditingKnowId(null)}
            onSave={saveKnowing}
          />
        )}

        {displayedKnowing.length > 0 ? (
          <div class="stm-mem-lines">
            {displayedKnowing.map((item) => {
              if (editingKnowId === item.id) {
                return (
                  <KnowingEditForm
                    key={item.id}
                    holder={knHolder}
                    certainty={knCert}
                    fact={knFact}
                    source={knSource}
                    floor={knFloor}
                    onHolder={setKnHolder}
                    onCertainty={setKnCert}
                    onFact={setKnFact}
                    onSource={setKnSource}
                    onFloor={setKnFloor}
                    onCancel={() => setEditingKnowId(null)}
                    onSave={saveKnowing}
                    onDelete={() => deleteKnowing(item.id)}
                  />
                );
              }
              const open = expandedKnowId === item.id;
              return (
                <div key={item.id} class={`stm-mem-row ${open ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    class="stm-mem-row-main mem-fact"
                    aria-expanded={open}
                    onClick={() => setExpandedKnowId(open ? null : item.id)}
                  >
                    <span class="mem-initial" aria-hidden="true">{Array.from(item.holder)[0]}</span><span class="mem-fact-content"><span class="mem-byline"><span class="stm-mem-floor-tag">#{item.floor}</span>
                    <b class="stm-mem-row-who">{item.holder}</b>
                    {item.certainty !== '确知' && (
                      <Tag tone={item.certainty === '误解' ? 'warn' : undefined}>{item.certainty}</Tag>
                    )}
                    {knowledgeSource(item) && <Tag>{knowledgeSource(item)}</Tag>}
                    {st.present.includes(item.holder) && <Tag>在场</Tag>}</span>
                    <span class="mem-fact-text">{item.fact}</span></span>
                    {item.locked && <i class="fa-solid fa-lock stm-mem-lock-dot" aria-hidden="true" />}
                    <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
                  </button>
                  {open && (
                    <div class="stm-mem-row-detail">
                      <div class="stm-mem-row-sub">
                        <span>认知程度：{item.certainty}</span>
                        {item.source && <span>获知途径：{item.source}</span>}
                      </div>
                      <div class="stm-mem-row-acts">
                        <button
                          type="button"
                          class={`stm-mem-ghost-btn ${item.locked ? 'is-locked' : ''}`}
                          onClick={() => toggleKnowingLock(item.id)}
                        >
                          <i class={`fa-solid ${item.locked ? 'fa-lock' : 'fa-lock-open'}`} aria-hidden="true" />
                          <span>{item.locked ? '已锁' : '锁定'}</span>
                        </button>
                        <button type="button" class="stm-mem-ghost-btn" onClick={() => beginEditKnowing(item)}>
                          <i class="fa-solid fa-pen" aria-hidden="true" />
                          <span>编辑</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {!filterNorm && visibleKnowing.length > 6 && (
              <button
                type="button"
                class="stm-mem-more-row"
                onClick={() => setShowAllKnowing((v) => !v)}
              >
                {showAllKnowing ? '收起较早知情记录' : `展开其余 ${visibleKnowing.length - 6} 条知情记录`}
              </button>
            )}
          </div>
        ) : (
          <small class="stn-muted">还没有知情记录。记录后，这里会列出每个角色知道的事和消息来源。</small>
        )}
            {st.milestones.length > 0 && (
              <MemFold title="重要约定与日程" meta={`${st.milestones.length} 项`}>
                <div class="stm-mem-pills">
                  {st.milestones.map((m) => {
                    const rel = st.date && m.date ? formatRelativeDayDelta(m.date, st.date, baseYear) : '';
                    const suffix = [m.date, rel].filter(Boolean).join(' · ');
                    return (
                      <span key={m.id} class="stm-mem-pill">
                        {m.event}{suffix ? `（${suffix}）` : ''}
                      </span>
                    );
                  })}
                </div>
              </MemFold>
            )}
      </section>
    </>
  );
}

function KnowingEditForm(props: {
  holder: string;
  certainty: StarMemCertainty;
  fact: string;
  source: string;
  floor: string;
  onHolder: (v: string) => void;
  onCertainty: (v: StarMemCertainty) => void;
  onFact: (v: string) => void;
  onSource: (v: string) => void;
  onFloor: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  return (
    <div class="stm-mem-form">
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>知情人</span>
          <input class="text_pole" value={props.holder} placeholder="如 陆承月 / 众人" onInput={(e) => props.onHolder((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>认知状态</span>
          <div data-stn-part="segments" class="stm-mem-mseg">
            {(['确知', '推测', '误解'] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={props.certainty === c}
                onClick={() => props.onCertainty(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </label>
        <label class="stm-mem-field">
          <span>获知楼层</span>
          <input class="text_pole" type="number" min={0} value={props.floor} onInput={(e) => props.onFloor((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <label class="stm-mem-field">
        <span>具体事实</span>
        <input class="text_pole" value={props.fact} placeholder="例如：知道玩家右肩旧伤，但误以为是车祸所致" onInput={(e) => props.onFact((e.currentTarget as HTMLInputElement).value)} />
      </label>
      <label class="stm-mem-field">
        <span>获知途径</span>
        <input class="text_pole" value={props.source} placeholder="例如：亲眼目睹 / 听他人转述" onInput={(e) => props.onSource((e.currentTarget as HTMLInputElement).value)} />
      </label>
      <div class="stm-mem-form-acts">
        {props.onDelete && (
          <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={props.onDelete}>删除</button>
        )}
        <button type="button" class="stn-btn stn-btn-small" onClick={props.onCancel}>取消</button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={props.onSave}>保存</button>
      </div>
    </div>
  );
}

// ------------------------------------------------ 2. 在场与角色分页（横向角色胶囊切换 + 喵喵收纳行，零叠塔） ---

function OffstageHistory({ name, chatKey }: { name: string; chatKey: string }) {
  if (chatKey !== currentStarMemChatKey()) return null;
  const events = orbitTimelineEvents(readOrbit()).filter(e => e.present.includes(name)).reverse();
  if (!events.length) return null;
  return <details key={name} class="mem-offstage-history">
    <summary>离场动态 · {events.length} 条</summary>
    {events.map(e => <div key={e.id}>
      <small>{e.time || '时间未定'} · {e.location} · #{e.floor}</small>
      <p>{e.summary}</p>
    </div>)}
  </details>;
}

function CharactersSection({
  archive, initialName,
  filterNorm = '',
  defaultOpenRelHistory = false,
  onJumpToTimelineFloor,
}: {
  archive: StarMemArchive;
  initialName?: string;

  filterNorm?: string;
  defaultOpenRelHistory?: boolean;
  onJumpToTimelineFloor?: (floor: number, eventId?: string) => void;
}) {
  const userClean = cleanCharacterName(String(ctx()?.name1 || ''));
  const presentSet = useMemo(() => new Set(archive.stage.present.map((n) => cleanCharacterName(n))), [archive.stage.present]);
  const sortedChars = useMemo(() => {
    const list = Object.values(archive.characters).filter((rec) => {
      if (!filterNorm) return true;
      const relStr = Object.entries(rec.relations).map(([k, v]) => `${k} ${v}`).join(' ');
      const relHistStr = (rec.relationshipHistory ?? [])
        .map((rh) => `${rh.to} ${rh.beforeState} ${rh.afterState} ${rh.reason} ${rh.evidence} #${rh.floor}`)
        .join(' ');
      const memStr = rec.memories.map((m) => `${m.summary} ${m.detail} #${m.floor}`).join(' ');
      return matchesKeyword(
        filterNorm,
        rec.name,
        rec.identity,
        rec.currentMood,
        rec.attitudeToUser,
        rec.unresolvedMind,
        rec.recentAnswered.join(' '),
        relStr,
        relHistStr,
        memStr,
      );
    });
    return list.sort((a, b) => {
      const aUser = Boolean(userClean && a.name === userClean);
      const bUser = Boolean(userClean && b.name === userClean);
      if (aUser !== bUser) return aUser ? -1 : 1;
      const aOn = presentSet.has(a.name) ? 0 : 1;
      const bOn = presentSet.has(b.name) ? 0 : 1;
      if (aOn !== bOn) return aOn - bOn;
      return b.updatedFloor - a.updatedFloor;
    });
  }, [archive.characters, presentSet, userClean, filterNorm]);

  const [choosingPerson,pickPerson]=useState(false);
  const [selectedName, setSelectedName] = useState<string>(() => initialName || sortedChars[0]?.name || '');
  const [editingProfile, setEditingProfile] = useState(false);
  const [reshaping, setReshaping] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  useEffect(() => {setReshaping(false);setLockOpen(false)}, [archive.chatKey, selectedName]);
  const [expandedStateFull, setExpandedStateFull] = useState(false);
  const [expandedMemId, setExpandedMemId] = useState<string | null>(null);

  const [idDraft, setIdDraft] = useState('');
  const [aliasDraft, setAliasDraft] = useState('');
  const [mergeTarget, setMergeTarget] = useState('');
  const [moodDraft, setMoodDraft] = useState('');
  const [attDraft, setAttDraft] = useState('');
  const [mindDraft, setMindDraft] = useState('');
  const [relDraft, setRelDraft] = useState('');
  const [ansDraft, setAnsDraft] = useState('');

  const [editingMemId, setEditingMemId] = useState<string | null>(null);
  const [memFloor, setMemFloor] = useState('0');
  const [memSum, setMemSum] = useState('');
  const [memDetail, setMemDetail] = useState('');

  const [relTargetFilter, setRelTargetFilter] = useState<string>('__all__');
  const [relOrderAsc, setRelOrderAsc] = useState<boolean>(true);
  const [expandedRelId, setExpandedRelId] = useState<string | null>(null);
  const [editingRelId, setEditingRelId] = useState<string | null>(null);
  const [relToDraft, setRelToDraft] = useState('');
  const [relFloorDraft, setRelFloorDraft] = useState('0');
  const [relTimeDraft, setRelTimeDraft] = useState('');
  const [relBeforeDraft, setRelBeforeDraft] = useState('');
  const [relAfterDraft, setRelAfterDraft] = useState('');
  const [relReasonDraft, setRelReasonDraft] = useState('');
  const [relEvidenceDraft, setRelEvidenceDraft] = useState('');
  const [relCertDraft, setRelCertDraft] = useState<StarMemRelationCertainty>('客观事实');

  const [wardrobeSnapName, setWardrobeSnapName] = useState('');
  const [wardrobeApplyLive, setWardrobeApplyLive] = useState(true);

  const activeChar: StarMemCharacterRecord | undefined = useMemo(() => {
    return sortedChars.find((c) => c.name === selectedName) ?? sortedChars[0];
  }, [sortedChars, selectedName]);

  const wardrobeSyncPreview = useMemo(() => {
    if (!activeChar || !userClean || activeChar.name !== userClean) return null;
    return previewCurrentProtagonistWardrobeSync();
  }, [activeChar, userClean, archive]);

  useEffect(() => {
    setEditingProfile(false);
    setEditingMemId(null);
    setEditingRelId(null);
    setRelTargetFilter('__all__');
    setExpandedStateFull(false);
    if (wardrobeSyncPreview) {
      setWardrobeSnapName(wardrobeSyncPreview.defaultSnapshotName);
    }
  }, [activeChar?.name, wardrobeSyncPreview?.defaultSnapshotName]);

  const { confirmText, askText } = useMemoryQuestion();
  const handleAddCharacter = async () => {
    const missingUser = userClean && !archive.characters[userClean];
    const raw = await askText(missingUser ? '新增人物（已填入主控名，可修改）' : '新增角色档案', missingUser ? userClean : '', '创建', '角色名称', 'create');
    if (archive.chatKey !== currentStarMemChatKey()) return;
    const name = cleanCharacterName(raw ?? '');
    if (!name) return;
    mutateActiveStarMemArchive((draft) => {
      if (!draft.characters[name]) {
        draft.characters[name] = {
          name,
          identity: '',
          currentMood: '',
          attitudeToUser: '',
          unresolvedMind: '',
          recentAnswered: [],
          relations: {},
          memories: [],
          updatedFloor: draft.lastRecordedFloor,
        };
      }
    });
    setSelectedName(name);
  };

  const beginEditProfile = (rec: StarMemCharacterRecord) => {
    setIdDraft(rec.identity);
    setAliasDraft((rec.aliases ?? []).join('、'));
    const firstOther = sortedChars.find((c) => c.name !== rec.name)?.name ?? '';
    setMergeTarget(firstOther);
    setMoodDraft(rec.currentMood);
    setAttDraft(rec.attitudeToUser);
    setMindDraft(rec.unresolvedMind);
    setRelDraft(formatRelationsLines(rec.relations));
    setAnsDraft(rec.recentAnswered.join('；'));
    setEditingProfile(true);
  };

  const saveProfile = (charName: string) => {
    mutateActiveStarMemArchive((draft) => {
      const rec = draft.characters[charName];
      if (!rec) return;
      const fields = Object.keys(PROFILE_FIELDS) as ProfileField[];
      const old = fields.map(key => JSON.stringify(rec[key]));
      rec.identity = idDraft.trim();
      const parsedAliases = splitNameList(aliasDraft).filter((a) => a && a !== charName);
      if (parsedAliases.length > 0) rec.aliases = [...new Set(parsedAliases)];
      else delete rec.aliases;
      rec.currentMood = moodDraft.trim();
      rec.attitudeToUser = attDraft.trim();
      rec.unresolvedMind = mindDraft.trim();
      rec.relations = parseRelationsLines(relDraft);
      rec.recentAnswered = ansDraft
        .split(/[;；\r\n]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(-6);
      if (!rec.locked) rec.lockedFields = [...new Set([...(rec.lockedFields ?? []),
        ...fields.filter((key,i) => JSON.stringify(rec[key]) !== old[i])])];
    });
    setEditingProfile(false);
  };

  const handleMergeCharacter = async (sourceName: string) => {
    if (archive.characters[sourceName]?.lockedFields?.length) {
      toast('warning','请先解除要并入其他人物的分区锁。',MEMORY_NAME);
      return;
    }
    const target = cleanCharacterName(mergeTarget);
    if (!target || target === sourceName) return;
    const ok = await confirmText(
      `将「${sourceName}」合并入「${target}」？`,
      `「${sourceName}」的亲历记事、关系网、知情边界与在场记录将一并归入「${target}」，同时将「${sourceName}」登记为别称，后续提取自动归并。`,
      '确认合并',
      true,
    );
    if (!ok) return;
    if (mergeCurrentStarMemCharacters(sourceName, target)) {
      setEditingProfile(false);
      setSelectedName(target);
      toast('success', `已将「${sourceName}」合并入「${target}」并记为别称`, MEMORY_NAME);
    }
  };

  const deleteCharacter = async (charName: string) => {
    const ok = await confirmText(`删除角色「${charName}」的星忆档案？`, '该角色的状态与客观亲历记事将从本存档移除。', '删除', true, 'delete');
    if (!ok) return;
    mutateActiveStarMemArchive((draft) => {
      delete draft.characters[charName];
    });
    setEditingProfile(false);
  };

  const toggleCharLock = (charName: string) => {
    mutateActiveStarMemArchive((draft) => {
      const rec = draft.characters[charName];
      if (rec) rec.locked = !rec.locked;
    });
  };

  const beginAddMemory = () => {
    setEditingMemId('__new__');
    setMemFloor(String(archive.lastRecordedFloor || 0));
    setMemSum('');
    setMemDetail('');
  };

  const beginEditMemory = (m: StarMemCharacterMemory) => {
    setEditingMemId(m.id);
    setMemFloor(String(m.floor));
    setMemSum(hasDistinctMemorySummary(m.summary, m.detail) ? m.summary : '');
    setMemDetail(m.detail);
  };

  const saveMemory = (charName: string, memId: string) => {
    const detail = memDetail.trim();
    if (!detail) {
      toast('warning', '请填写角色记忆内容', MEMORY_NAME);
      return;
    }
    const fl = Math.max(0, Math.floor(Number(memFloor) || 0));
    const summary = memSum.trim() || detail.slice(0, 28);
    mutateActiveStarMemArchive((draft) => {
      const rec = draft.characters[charName];
      if (!rec) return;
      if (memId === '__new__') {
        rec.memories.push({
          id: makeLocalId('mem'),
          floor: fl,
          summary,
          detail,
          locked: true,
        });
      } else {
        const hit = rec.memories.find((x) => x.id === memId);
        if (hit) {
          hit.floor = fl;
          hit.summary = summary;
          hit.detail = detail;
          hit.locked = true;
        }
      }
      rec.memories.sort((a, b) => a.floor - b.floor);
    });
    setEditingMemId(null);
  };

  const deleteMemory = (charName: string, memId: string) => {
    mutateActiveStarMemArchive((draft) => {
      const rec = draft.characters[charName];
      if (rec) rec.memories = rec.memories.filter((x) => x.id !== memId);
    });
    setEditingMemId(null);
  };

  const togglePinMemory = (charName: string, memId: string) => {
    mutateActiveStarMemArchive((draft) => {
      const rec = draft.characters[charName];
      const hit = rec?.memories.find((x) => x.id === memId);
      if (hit) hit.pinned = !hit.pinned;
    });
  };

  const beginAddRelationChange = (recForRel: StarMemCharacterRecord) => {
    const defaultTarget =
      relTargetFilter !== '__all__'
        ? relTargetFilter
        : Object.keys(recForRel.relations)[0] ||
          (userClean && recForRel.name !== userClean ? userClean : sortedChars.find((c) => c.name !== recForRel.name)?.name ?? '');
    setEditingRelId('__new__');
    setRelToDraft(defaultTarget);
    setRelFloorDraft(String(archive.lastRecordedFloor || 0));
    setRelTimeDraft([archive.stage.date, archive.stage.time].filter(Boolean).join(' '));
    setRelBeforeDraft(defaultTarget ? (recForRel.relations[defaultTarget] ?? '') : '');
    setRelAfterDraft('');
    setRelReasonDraft('');
    setRelEvidenceDraft('');
    setRelCertDraft('客观事实');
  };

  const beginEditRelationChange = (rh: StarMemRelationshipChange) => {
    setEditingRelId(rh.id);
    setRelToDraft(rh.to);
    setRelFloorDraft(String(rh.floor));
    setRelTimeDraft(rh.storyTime);
    setRelBeforeDraft(rh.beforeState);
    setRelAfterDraft(rh.afterState);
    setRelReasonDraft(rh.reason);
    setRelEvidenceDraft(rh.evidence);
    setRelCertDraft(rh.certainty);
  };

  const saveRelationChange = (charName: string, relId: string) => {
    const toName = cleanCharacterName(relToDraft);
    const afterState = relAfterDraft.trim();
    if (!toName || toName === charName) {
      toast('warning', '请填写有效的关系对象名称', MEMORY_NAME);
      return;
    }
    if (!afterState) {
      toast('warning', '请填写变化后的关系或态度状态', MEMORY_NAME);
      return;
    }
    const fl = Math.max(0, Math.floor(Number(relFloorDraft) || 0));
    mutateActiveStarMemArchive((draft) => {
      const targetRec = draft.characters[charName];
      if (!targetRec) return;
      if (!Array.isArray(targetRec.relationshipHistory)) targetRec.relationshipHistory = [];
      if (relId === '__new__') {
        targetRec.relationshipHistory.push({
          id: makeLocalId('rel'),
          from: charName,
          to: toName,
          floor: fl,
          startFloor: fl,
          endFloor: fl,
          storyTime: relTimeDraft.trim(),
          beforeState: relBeforeDraft.trim() || targetRec.relations[toName] || '初识/未明',
          afterState,
          reason: relReasonDraft.trim(),
          evidence: relEvidenceDraft.trim(),
          certainty: relCertDraft,
          locked: true,
        });
      } else {
        const hit = targetRec.relationshipHistory.find((x) => x.id === relId);
        if (hit) {
          hit.to = toName;
          hit.floor = fl;
          hit.startFloor = Math.min(hit.startFloor, fl);
          hit.endFloor = Math.max(fl, hit.startFloor);
          hit.storyTime = relTimeDraft.trim();
          hit.beforeState = relBeforeDraft.trim();
          hit.afterState = afterState;
          hit.reason = relReasonDraft.trim();
          hit.evidence = relEvidenceDraft.trim();
          hit.certainty = relCertDraft;
          hit.locked = true;
        }
      }
      targetRec.relationshipHistory.sort((a, b) => a.floor - b.floor);
      const latestForTarget = [...targetRec.relationshipHistory]
        .filter((x) => x.to === toName)
        .sort((a, b) => b.floor - a.floor)[0];
      if (latestForTarget) {
        targetRec.relations[toName] = latestForTarget.afterState;
      }
    });
    setEditingRelId(null);
  };

  const toggleLockRelationChange = (charName: string, relId: string) => {
    mutateActiveStarMemArchive((draft) => {
      const hit = draft.characters[charName]?.relationshipHistory?.find((x) => x.id === relId);
      if (hit) hit.locked = !hit.locked;
    });
  };

  const deleteRelationChange = (charName: string, relId: string) => {
    mutateActiveStarMemArchive((draft) => {
      const targetRec = draft.characters[charName];
      if (targetRec && Array.isArray(targetRec.relationshipHistory)) {
        targetRec.relationshipHistory = targetRec.relationshipHistory.filter((x) => x.id !== relId);
      }
    });
    if (editingRelId === relId) setEditingRelId(null);
  };

  if (sortedChars.length === 0) {
    return (
      <section data-stn-part="card" class="stm-mem-card is-compact-box">
        <div class="stm-mem-card-head">
          <span class="stm-mem-item-sub">暂无匹配的角色档案</span>
          <button data-stn-intent="create" type="button" class="stm-mem-link-btn" onClick={() => void handleAddCharacter()}>+ 新增人物</button>
        </div>
        <small class="stn-muted">{getStarMemConfig().recordEngine === 'classic-summary'
          ? '古法只同步摘要。点「新增人物」手动建档，或切到五维提取后记录新楼层。'
          : '主控在待记录楼层出场时，点「立即记录」可让模型提取人物。也可点「新增人物」确认主控名。'}</small>
      </section>
    );
  }

  const rec = activeChar!;
  const isUserChar = Boolean(userClean && rec.name === userClean);
  const isOnStage =
    isUserChar || (presentSet.size === 0 ? rec.name === cleanCharacterName(currentCharacter()?.name || '') : presentSet.has(rec.name));
  const relEntries = Object.entries(rec.relations);
  const rawRelHistory = rec.relationshipHistory ?? [];
  const relTargetGroups = (() => {
    const counts = new Map<string, number>();
    for (const rh of rawRelHistory) {
      counts.set(rh.to, (counts.get(rh.to) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  })();
  const visibleRelHistory = (() => {
    let base = relTargetFilter === '__all__' ? rawRelHistory : rawRelHistory.filter((rh) => rh.to === relTargetFilter);
    if (filterNorm) {
      base = base.filter((rh) =>
        matchesKeyword(filterNorm, rec.name, rh.to, rh.beforeState, rh.afterState, rh.reason, rh.evidence, rh.storyTime, `#${rh.floor}`),
      );
    }
    const sorted = [...base].sort((a, b) => (relOrderAsc ? a.floor - b.floor : b.floor - a.floor));
    return sorted;
  })();
  const filteredMems = filterNorm
    ? rec.memories.filter((m) => matchesKeyword(filterNorm, rec.name, m.summary, m.detail, `#${m.floor}`))
    : rec.memories;
  const relAndAnsMeta = [
    relEntries.length > 0 ? `${relEntries.length} 段关系` : '',
    rec.recentAnswered.length > 0 ? `${rec.recentAnswered.length} 条${isUserChar ? '已表态' : '已回应'}` : '',
  ]
    .filter(Boolean)
    .join(' · ') || '暂无';

  return (
    <>
      <section data-stn-part="card" class="stm-mem-card is-compact-box mem-profile">
        <div class="mem-heading">
          <b>人物档案 <MemoryLesson ids={[2,24]} label="?" /></b>
          <div class="mem-char-tools">
            <button type="button" onClick={()=>void import('../Orbit').then(m=>m.openOrbit(rec.name))}>星轨</button>
            <button type="button" aria-label="查找人物" onClick={()=>pickPerson(true)}>
              <MemoryIcon name="search"/>
            </button>
            <button data-stn-intent="create" data-stn-part="icon" type="button" aria-label="新增人物" onClick={()=>void handleAddCharacter()}>＋</button>
          </div>
        </div>
      {choosingPerson && <PersonPicker title="查找人物" selected={rec.name} close={()=>pickPerson(false)}
        people={sortedChars.map(c=>[c.name,c.name])} choose={setSelectedName}/>}
      <SwipeRail ariaLabel="选择查看人物">
        {sortedChars.map((c) => {
          const cIsUser = Boolean(userClean && c.name === userClean);
          const cOnStage =
            cIsUser || (presentSet.size === 0 ? c.name === cleanCharacterName(currentCharacter()?.name || '') : presentSet.has(c.name));
          const active = c.name === rec.name;
          return (
            <button
              key={c.name}
              type="button"
              data-stn-action="choice" class={`stm-mem-chip is-char ${active ? 'is-active' : ''} ${!cOnStage ? 'is-off' : ''}`}
              onClick={() => setSelectedName(c.name)}
            >
              <span class="mem-initial" aria-hidden="true">{Array.from(c.name)[0]}</span><span>{c.name}</span>
            </button>
          );
        })}
      </SwipeRail>
        <div class="stm-mem-card-head">
          <div class="stm-mem-char-name-row">
            <b>{rec.name}</b>
            {isUserChar && <Tag tone="accent">主控</Tag>}
            {isOnStage ? <Tag tone="ok">在场</Tag> : <Tag>离场静默</Tag>}
            {rec.aliases && rec.aliases.length > 0 && <Tag>别称：{rec.aliases.join('、')}</Tag>}
            {rec.locked && <Tag tone="accent">已锁</Tag>}
          </div>
          <div class="stm-mem-card-acts">
            <button
              type="button"
              class={`stm-mem-ghost-btn ${rec.locked ? 'is-locked' : ''}`}
              title={rec.locked ? '已锁定状态防覆写' : '锁定当前人物状态'}
              onClick={() => toggleCharLock(rec.name)}
            >
              <MemoryIcon name={rec.locked?'lock':'unlock'}/>
            </button>
            <button
              type="button"
              class="stm-mem-link-btn"
              onClick={() => (editingProfile ? setEditingProfile(false) : beginEditProfile(rec))}
            >
              {editingProfile ? '收起' : '编辑'}
            </button>
          </div>
        </div>

        {!editingProfile && <div class="mem-dialog-actions">
          <button type="button" data-stn-action="text" class="stm-text-btn" onClick={()=>setLockOpen(true)}>
            分区锁{rec.lockedFields?.length ? ' · '+rec.lockedFields.length : ''}
          </button>
          <button type="button" class="stm-text-btn" data-stn-action="text"
          disabled={rec.locked || starMemBusy.value} onClick={()=>setReshaping(true)}>
          {rec.locked ? '解锁后可重塑画像' : '重塑人物画像'}
          </button>
        </div>}
        {lockOpen && <MemoryWindow title={rec.name+' · 分区锁'} close={()=>setLockOpen(false)}>
          <p>{rec.locked?'整档已锁定。解除整档锁后，以下分区锁仍然有效。':'锁定的分区不会被自动记录、画像重塑或笔记导入改写。仍可手动编辑。'}</p>
          {(Object.keys(PROFILE_FIELDS) as ProfileField[]).map(key=><div class="stm-mem-set-row" key={key}>
            <span>{PROFILE_FIELDS[key]}</span>
            <Toggle title={'锁定'+PROFILE_FIELDS[key]} checked={!!rec.lockedFields?.includes(key)}
              onChange={v=>mutateActiveStarMemArchive(d=>{
                const target=d.characters[rec.name]!;
                const fields=new Set(target.lockedFields);
                if(v) fields.add(key); else fields.delete(key);
                target.lockedFields=[...fields];
              })}/>
          </div>)}
        </MemoryWindow>}
        {reshaping && <MemoryReviewWindow key={archive.chatKey} person={rec.name} close={()=>setReshaping(false)}/>}
        <OffstageHistory name={rec.name} chatKey={archive.chatKey} />
        {editingProfile ? (
          <div class="stm-mem-form">
            <div class="stm-mem-form-row">
              <label class="stm-mem-field">
                <span>{isUserChar ? '身份与生活设定' : '身份定位'}</span>
                <input class="text_pole" value={idDraft} onInput={(e) => setIdDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
              <label class="stm-mem-field">
                <span>{isUserChar ? '此刻客观处境' : '此刻动作与状态'}</span>
                <input class="text_pole" value={moodDraft} onInput={(e) => setMoodDraft((e.currentTarget as HTMLInputElement).value)} />
              </label>
            </div>
            <label class="stm-mem-field">
              <span>常用别称 / 曾用称呼（顿号分隔）</span>
              <input
                class="text_pole"
                value={aliasDraft}
                placeholder="如：三哥、陆总（提取与召回自动归并）"
                onInput={(e) => setAliasDraft((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
            <label class="stm-mem-field">
              <span>{isUserChar ? '当前公开立场与边界' : '对玩家当前态度'}</span>
              <input class="text_pole" value={attDraft} onInput={(e) => setAttDraft((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <label class="stm-mem-field">
              <span>{isUserChar ? '已明示关注事项' : '当前顾虑与未解心事'}</span>
              <input class="text_pole" value={mindDraft} onInput={(e) => setMindDraft((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <label class="stm-mem-field">
              <span>人物关系网（每行一条：名字=关系看法）</span>
              <textarea class="text_pole" rows={2} value={relDraft} placeholder="陆承月=三哥，暂许入屋但保持距离" onInput={(e) => setRelDraft((e.currentTarget as HTMLTextAreaElement).value)} />
            </label>
            <label class="stm-mem-field">
              <span>{isUserChar ? '已表态事项（分号分隔）' : '近期已回应话题（避免重复追问，分号分隔）'}</span>
              <input class="text_pole" value={ansDraft} onInput={(e) => setAnsDraft((e.currentTarget as HTMLInputElement).value)} />
            </label>
            {sortedChars.length > 1 && (
              <div class="stm-mem-field">
                <span>合并重复档案（将「{rec.name}」并入目标角色并登记为别称）</span>
                <div class="stm-mem-keyrow">
                  <select
                    class="text_pole"
                    value={mergeTarget}
                    onChange={(e) => setMergeTarget((e.currentTarget as HTMLSelectElement).value)}
                  >
                    {sortedChars
                      .filter((c) => c.name !== rec.name)
                      .map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}{c.identity ? `（${c.identity.slice(0, 16)}）` : ''}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    class="stn-btn stn-btn-small"
                    disabled={!mergeTarget || mergeTarget === rec.name}
                    onClick={() => void handleMergeCharacter(rec.name)}
                  >
                    合并归入
                  </button>
                </div>
              </div>
            )}
            <div class="stm-mem-form-acts">
              <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={() => void deleteCharacter(rec.name)}>删除人物</button>
              <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditingProfile(false)}>取消</button>
              <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => saveProfile(rec.name)}>保存并锁定改动项</button>
            </div>
          </div>
        ) : (
          <div
            class={`stm-mem-char-grid ${expandedStateFull ? 'is-expanded' : ''}`}
            onClick={() => setExpandedStateFull((v) => !v)}
            title={expandedStateFull ? '点击收起长文' : '点击展开完整文字'}
          >
            <div class="stm-mem-kv">
              <span class="stm-mem-kv-label">身份</span>
              <span class="stm-mem-kv-val">{rec.identity || '—'}</span>
            </div>
            <div class="stm-mem-kv">
              <span class="stm-mem-kv-label">此刻</span>
              <span class="stm-mem-kv-val">{rec.currentMood || '—'}</span>
            </div>
            <div class="stm-mem-kv" style={{ gridColumn: '1 / -1' }}>
              <span class="stm-mem-kv-label">{isUserChar ? '公开立场' : '对主控态度'}</span>
              <span class="stm-mem-kv-val">{rec.attitudeToUser || '—'}</span>
            </div>
            {rec.unresolvedMind && (
              <div class="stm-mem-kv" style={{ gridColumn: '1 / -1' }}>
                <span class="stm-mem-kv-label">{isUserChar ? '关注事项' : '挂念心事'}</span>
                <span class="stm-mem-kv-val">{rec.unresolvedMind}</span>
              </div>
            )}
          </div>
        )}

        {(relEntries.length > 0 || rec.recentAnswered.length > 0) && (
          <MemFold title={isUserChar ? '当前关系快照与已表态' : '当前关系快照与近期已回应'} meta={relAndAnsMeta}>
            <div class="stm-mem-rel-box">
              {relEntries.length > 0 && (
                <div class="stm-mem-rel-list">
                  {relEntries.map(([target, desc]) => (
                    <div key={target} class="stm-mem-rel-item">
                      <b>{target}</b>
                      <span>{desc}</span>
                    </div>
                  ))}
                </div>
              )}
              {rec.recentAnswered.length > 0 && (
                <div class="stm-mem-ans-list">
                  <span class="stm-mem-kv-label">{isUserChar ? '已明确表态事项（避免重复追问）：' : '近期已回应话题（避免重复追问）：'}</span>
                  <div class="stm-mem-pills">
                    {rec.recentAnswered.map((ans, idx) => (
                      <span key={idx} class="stm-mem-pill">{ans}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </MemFold>
        )}

        <MemFold
          key={`relhist_${rec.name}_${defaultOpenRelHistory ? '1' : '0'}`}
          title="关系演变"
          meta={rawRelHistory.length > 0 ? `${rawRelHistory.length} 次变化` : '按需记录'}
          defaultOpen={defaultOpenRelHistory || Boolean(filterNorm && visibleRelHistory.length > 0)}
        >
          <div class="stm-mem-fold-stack">
            <div class="stm-mem-card-head">
              <small class="stn-muted">
                记录「{rec.name} → 他人」单向态度与关系形成脉络（支持按对象与故事时间回看）
              </small>
              <span data-stn-part="tools" class="stm-mem-form-btn-pair">
                {rawRelHistory.length > 1 && (
                  <button
                    type="button"
                    class="stm-mem-link-btn"
                    onClick={() => setRelOrderAsc((v) => !v)}
                  >
                    {relOrderAsc ? '时间正序 ↑' : '最新在前 ↓'}
                  </button>
                )}
                <button data-stn-intent="create"
                  type="button"
                  class="stm-mem-link-btn"
                  onClick={() => beginAddRelationChange(rec)}
                >
                  + 新增演变
                </button>
              </span>
            </div>

            {relTargetGroups.length > 0 && (
              <SwipeRail ariaLabel="按关系对象筛选">
                <button
                  type="button"
                  data-stn-action="choice" class={`stm-mem-chip ${relTargetFilter === '__all__' ? 'is-active' : ''}`}
                  onClick={() => setRelTargetFilter('__all__')}
                >
                  全部对象 <em>{rawRelHistory.length}</em>
                </button>
                {relTargetGroups.map(([tName, cnt]) => (
                  <button
                    key={tName}
                    type="button"
                    data-stn-action="choice" class={`stm-mem-chip ${relTargetFilter === tName ? 'is-active' : ''}`}
                    onClick={() => setRelTargetFilter(tName)}
                  >
                    对 {tName} <em>{cnt}</em>
                  </button>
                ))}
              </SwipeRail>
            )}

            {editingRelId === '__new__' && (
              <RelationshipChangeForm
                fromName={rec.name}
                to={relToDraft}
                floor={relFloorDraft}
                storyTime={relTimeDraft}
                beforeState={relBeforeDraft}
                afterState={relAfterDraft}
                reason={relReasonDraft}
                evidence={relEvidenceDraft}
                certainty={relCertDraft}
                isUserProtagonist={isUserChar}
                onTo={setRelToDraft}
                onFloor={setRelFloorDraft}
                onStoryTime={setRelTimeDraft}
                onBeforeState={setRelBeforeDraft}
                onAfterState={setRelAfterDraft}
                onReason={setRelReasonDraft}
                onEvidence={setRelEvidenceDraft}
                onCertainty={setRelCertDraft}
                onCancel={() => setEditingRelId(null)}
                onSave={() => saveRelationChange(rec.name, '__new__')}
              />
            )}

            {visibleRelHistory.length > 0 ? (
              <div class="stm-mem-lines">
                {visibleRelHistory.map((rh) => {
                  if (editingRelId === rh.id) {
                    return (
                      <RelationshipChangeForm
                        key={rh.id}
                        fromName={rec.name}
                        to={relToDraft}
                        floor={relFloorDraft}
                        storyTime={relTimeDraft}
                        beforeState={relBeforeDraft}
                        afterState={relAfterDraft}
                        reason={relReasonDraft}
                        evidence={relEvidenceDraft}
                        certainty={relCertDraft}
                        isUserProtagonist={isUserChar}
                        onTo={setRelToDraft}
                        onFloor={setRelFloorDraft}
                        onStoryTime={setRelTimeDraft}
                        onBeforeState={setRelBeforeDraft}
                        onAfterState={setRelAfterDraft}
                        onReason={setRelReasonDraft}
                        onEvidence={setRelEvidenceDraft}
                        onCertainty={setRelCertDraft}
                        onCancel={() => setEditingRelId(null)}
                        onSave={() => saveRelationChange(rec.name, rh.id)}
                        onDelete={() => deleteRelationChange(rec.name, rh.id)}
                      />
                    );
                  }
                  const open = expandedRelId === rh.id || visibleRelHistory.length === 1;
                  const linkedTimelineEv =
                    (rh.relatedEventId ? archive.timeline.find((e) => e.id === rh.relatedEventId) : undefined) ??
                    archive.timeline.find((e) => e.floor === rh.floor);
                  return (
                    <div key={rh.id} class={`stm-mem-row ${open ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        class="stm-mem-row-main"
                        aria-expanded={open}
                        onClick={() => setExpandedRelId(expandedRelId === rh.id ? '__none__' : rh.id)}
                      >
                        <span class="stm-mem-floor-tag">#{rh.floor}</span>
                        {rh.storyTime && <small class="stm-mem-rel-time">{rh.storyTime}</small>}
                        <b class="stm-mem-row-who">对 {rh.to}</b>
                        {rh.certainty !== '客观事实' && (
                          <Tag tone={rh.certainty === '误解' ? 'warn' : undefined}>{rh.certainty}</Tag>
                        )}
                        <span class={`stm-mem-row-preview ${open ? 'is-full' : ''}`}>
                          {rh.beforeState ? `${rh.beforeState} → ${rh.afterState}` : rh.afterState}
                        </span>
                        {rh.locked && <i class="fa-solid fa-lock stm-mem-lock-dot" aria-hidden="true" />}
                        <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
                      </button>
                      {open && (
                        <div class="stm-mem-row-detail is-col">
                          {(rh.reason || rh.evidence) && (
                            <div class="stm-mem-cause-tree">
                              {rh.reason && (
                                <div class="stm-mem-cause-line">
                                  <span class="stm-mem-cause-tag">变化原因</span>
                                  <span>{rh.reason}</span>
                                </div>
                              )}
                              {rh.evidence && (
                                <div class="stm-mem-cause-line is-effect">
                                  <span class="stm-mem-cause-tag">正文依据</span>
                                  <span>{rh.evidence}</span>
                                </div>
                              )}
                            </div>
                          )}
                          <div class="stm-mem-row-acts">
                            <button
                              type="button"
                              class="stm-mem-ghost-btn"
                              onClick={() => scrollHostChatToFloor(rh.floor)}
                            >
                              <span>跳至 #{rh.floor} 楼</span>
                            </button>
                            {linkedTimelineEv && onJumpToTimelineFloor && (
                              <button
                                type="button"
                                class="stm-mem-ghost-btn"
                                onClick={() => onJumpToTimelineFloor(linkedTimelineEv.floor, linkedTimelineEv.id)}
                              >
                                <span>关联事件</span>
                              </button>
                            )}
                            <button
                              type="button"
                              class={`stm-mem-ghost-btn ${rh.locked ? 'is-locked' : ''}`}
                              onClick={() => toggleLockRelationChange(rec.name, rh.id)}
                            >
                              <i class={`fa-solid ${rh.locked ? 'fa-lock' : 'fa-lock-open'}`} aria-hidden="true" />
                              <span>{rh.locked ? '已锁' : '锁定'}</span>
                            </button>
                            <button
                              type="button"
                              class="stm-mem-ghost-btn"
                              onClick={() => beginEditRelationChange(rh)}
                            >
                              <i class="fa-solid fa-pen" aria-hidden="true" />
                              <span>编辑</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <small class="stn-muted">
                暂无「{rec.name}」的关系演变记录。当剧情中发生信任建立、约定达成、戒备松动、冲突或误解等持续性转变时会自动提取，也可点击右上角手动新增。
              </small>
            )}
          </div>
        </MemFold>

        {isUserChar && wardrobeSyncPreview && (
          <MemFold
            title="同步近况至人设衣柜"
            meta={wardrobeSyncPreview.personaId ? `目标：${wardrobeSyncPreview.personaDisplayName}` : '未选生效人设'}
          >
            <div class="stm-mem-fold-stack">
              <label class="stm-mem-field">
                <span>衣柜状态快照名称（保留原基础人设随时可切回）</span>
                <input
                  class="text_pole"
                  value={wardrobeSnapName}
                  placeholder={wardrobeSyncPreview.defaultSnapshotName}
                  onInput={(e) => setWardrobeSnapName((e.currentTarget as HTMLInputElement).value)}
                />
              </label>

              <div class="stm-mem-set-row">
                <div class="stm-mem-set-text">
                  <span>存入快照后立即设为当前生效描述</span>
                  <small>若原描述末尾已有旧的「本局近况补充」，会自动原地替换不重复堆叠</small>
                </div>
                <Toggle checked={wardrobeApplyLive} onChange={setWardrobeApplyLive} />
              </div>

              <MemFold title="预览即将同步的近况补充块" meta={`${wardrobeSyncPreview.syncBlock.length} 字`}>
                <pre class="stm-mem-preview-box">{wardrobeSyncPreview.syncBlock}</pre>
              </MemFold>

              <div class="stm-mem-form-acts">
                <button
                  type="button"
                  class="stn-btn stn-btn-small"
                  onClick={() => {
                    const prep = prepareCurrentProtagonistForWeaver();
                    if (prep) openStarPortPersonaWeaver(prep.personaId || undefined, 'user');
                  }}
                >
                  送入 AI 编织融合 ↗
                </button>
                <button data-stn-intent="save"
                  type="button"
                  class="stn-btn stn-btn-small stn-btn-primary"
                  onClick={() => {
                    syncCurrentProtagonistToWardrobeSnapshot({
                      snapshotName: wardrobeSnapName,
                      applyLive: wardrobeApplyLive,
                    });
                  }}
                >
                  存为衣柜状态快照
                </button>
              </div>
            </div>
          </MemFold>
        )}

        <div class="stm-mem-subblock">
          <div class="stm-mem-card-head">
            <span class="stm-mem-subhead-title">
              亲历记事 <em>{filteredMems.length}</em>
            </span>
            <button data-stn-intent="create" type="button" class="stm-mem-link-btn" onClick={beginAddMemory}>+ 补记</button>
          </div>

          {editingMemId === '__new__' && (
            <CharacterMemForm
              floor={memFloor}
              summary={memSum}
              detail={memDetail}
              onFloor={setMemFloor}
              onSummary={setMemSum}
              onDetail={setMemDetail}
              onCancel={() => setEditingMemId(null)}
              onSave={() => saveMemory(rec.name, '__new__')}
            />
          )}

          {filteredMems.length > 0 ? (
            <div class="stm-mem-lines">
              {[...filteredMems].reverse().map((m) => {
                if (editingMemId === m.id) {
                  return (
                    <CharacterMemForm
                      key={m.id}
                      floor={memFloor}
                      summary={memSum}
                      detail={memDetail}
                      onFloor={setMemFloor}
                      onSummary={setMemSum}
                      onDetail={setMemDetail}
                      onCancel={() => setEditingMemId(null)}
                      onSave={() => saveMemory(rec.name, m.id)}
                      onDelete={() => deleteMemory(rec.name, m.id)}
                    />
                  );
                }
                const open = expandedMemId === m.id || filteredMems.length === 1;
                const distinctTitle = hasDistinctMemorySummary(m.summary, m.detail);
                return (
                  <div key={m.id} class={`stm-mem-row ${open ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      class="stm-mem-row-main"
                      aria-expanded={open}
                      onClick={() => setExpandedMemId(expandedMemId === m.id ? '__none__' : m.id)}
                    >
                      <span class="stm-mem-floor-tag">#{m.floor}</span>
                      {m.pinned && <Tag tone="accent">置顶</Tag>}
                      {distinctTitle && <b class="stm-mem-row-who">{m.summary}</b>}
                      <span class={`stm-mem-row-preview ${open ? 'is-full' : ''}`}>{m.detail}</span>
                      <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
                    </button>
                    {open && (
                      <div class="stm-mem-row-detail">
                        <div class="stm-mem-row-acts">
                          <button
                            type="button"
                            class={`stm-mem-ghost-btn ${m.pinned ? 'is-locked' : ''}`}
                            onClick={() => togglePinMemory(rec.name, m.id)}
                          >
                            <i class="fa-solid fa-thumbtack" aria-hidden="true" />
                            <span>{m.pinned ? '已置顶常驻' : '置顶常驻'}</span>
                          </button>
                          <button type="button" class="stm-mem-ghost-btn" onClick={() => beginEditMemory(m)}>
                            <i class="fa-solid fa-pen" aria-hidden="true" />
                            <span>编辑</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <small class="stn-muted">暂无该人物的客观亲历记事。</small>
          )}
        </div>
      </section>
    </>
  );
}

function CharacterMemForm(props: {
  floor: string;
  summary: string;
  detail: string;
  onFloor: (v: string) => void;
  onSummary: (v: string) => void;
  onDetail: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  return (
    <div class="stm-mem-form">
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>简短标题（选填）</span>
          <input class="text_pole" value={props.summary} placeholder="选填，留空直接展示记事首句" onInput={(e) => props.onSummary((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>楼层号</span>
          <input class="text_pole" type="number" min={0} value={props.floor} onInput={(e) => props.onFloor((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <label class="stm-mem-field">
        <span>客观亲历记事（第三人称白描）</span>
        <textarea class="text_pole" rows={3} value={props.detail} placeholder="雨夜竹舍，替受伤的同伴包扎左臂；表面未追问来历，暗中留心了染血袖口。" onInput={(e) => props.onDetail((e.currentTarget as HTMLTextAreaElement).value)} />
      </label>
      <div class="stm-mem-form-acts">
        {props.onDelete && (
          <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={props.onDelete}>删除</button>
        )}
        <button type="button" class="stn-btn stn-btn-small" onClick={props.onCancel}>取消</button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={props.onSave}>保存</button>
      </div>
    </div>
  );
}

function RelationshipChangeForm(props: {
  fromName: string;
  to: string;
  floor: string;
  storyTime: string;
  beforeState: string;
  afterState: string;
  reason: string;
  evidence: string;
  certainty: StarMemRelationCertainty;
  isUserProtagonist?: boolean;
  onTo: (v: string) => void;
  onFloor: (v: string) => void;
  onStoryTime: (v: string) => void;
  onBeforeState: (v: string) => void;
  onAfterState: (v: string) => void;
  onReason: (v: string) => void;
  onEvidence: (v: string) => void;
  onCertainty: (v: StarMemRelationCertainty) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  const certChoices: readonly StarMemRelationCertainty[] = props.isUserProtagonist
    ? ['客观事实']
    : ['客观事实', '主观判断', '推测', '误解'];
  return (
    <div class="stm-mem-form">
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>关系对象（{props.fromName} → 谁）</span>
          <input
            class="text_pole"
            value={props.to}
            placeholder="填写对象角色姓名"
            onInput={(e) => props.onTo((e.currentTarget as HTMLInputElement).value)}
          />
        </label>
        <label class="stm-mem-field">
          <span>发生楼层</span>
          <input
            class="text_pole"
            type="number"
            min={0}
            value={props.floor}
            onInput={(e) => props.onFloor((e.currentTarget as HTMLInputElement).value)}
          />
        </label>
        <label class="stm-mem-field">
          <span>故事时间（选填）</span>
          <input
            class="text_pole"
            value={props.storyTime}
            placeholder="如 10月14日 18:30"
            onInput={(e) => props.onStoryTime((e.currentTarget as HTMLInputElement).value)}
          />
        </label>
      </div>
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>变化前关系 / 态度</span>
          <input
            class="text_pole"
            value={props.beforeState}
            placeholder="如 保持戒备、客套疏离"
            onInput={(e) => props.onBeforeState((e.currentTarget as HTMLInputElement).value)}
          />
        </label>
        <label class="stm-mem-field">
          <span>变化后关系 / 态度</span>
          <input
            class="text_pole"
            value={props.afterState}
            placeholder="如 初步信任，愿意试探合作"
            onInput={(e) => props.onAfterState((e.currentTarget as HTMLInputElement).value)}
          />
        </label>
      </div>
      <label class="stm-mem-field">
        <span>变化原因</span>
        <input
          class="text_pole"
          value={props.reason}
          placeholder="如 共同经历停电危机后见对方未退缩"
          onInput={(e) => props.onReason((e.currentTarget as HTMLInputElement).value)}
        />
      </label>
      <label class="stm-mem-field">
        <span>正文中的事实依据</span>
        <input
          class="text_pole"
          value={props.evidence}
          placeholder="如 在天台将藏了半年的病历残页亲手交给对方"
          onInput={(e) => props.onEvidence((e.currentTarget as HTMLInputElement).value)}
        />
      </label>
      <label class="stm-mem-field">
        <span>认知确定性（非客观事实仅该角色自身知晓，防其他角色开天眼）</span>
        <div data-stn-part="segments" class="stm-mem-mseg">
          {certChoices.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={props.certainty === c}
              onClick={() => props.onCertainty(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </label>
      <div class="stm-mem-form-acts">
        {props.onDelete && (
          <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={props.onDelete}>
            删除
          </button>
        )}
        <button type="button" class="stn-btn stn-btn-small" onClick={props.onCancel}>
          取消
        </button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={props.onSave}>
          保存并锁定
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------ 3. 时间线分页：横向可滑动时间树（Swipeable Time Tree） ---

type TimelineView = { trunkId?: string; expandedId?: string | null };
function TimelineSection({
  archive,
  filterNorm = '',
  viewByChat,
  clearFilter,
  onRequestRepair,
}: {
  archive: StarMemArchive;
  filterNorm?: string;
  viewByChat: Map<string, TimelineView>;
  clearFilter: () => void;
  onRequestRepair?: (fromFloor: number, toFloor: number) => void;
}) {
  const [target] = useState(() => requestedOrbitTimeline.value);
  const [source, setSource] = useState<'主线'|'幕后'|'全部'>(target ? '全部' : '主线');
  const [view, setView] = useState<TimelineView>(()=>target ? {expandedId:target === 'all' ? null : target} : viewByChat.get(archive.chatKey) ?? {});
  useEffect(() => { requestedOrbitTimeline.value = null; }, []);
  const revision = orbitTick.value;
  const timeline = useMemo(() => {
    if (source === '主线' || archive.chatKey !== currentStarMemChatKey()) return archive.timeline;
    const events = orbitTimelineEvents(readOrbit());
    if (source === '幕后') return events;
    return [...archive.timeline, ...events];
  }, [archive, revision, source]);
  const chapters = source === '幕后' ? [] : archive.chapters;
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jump, setJump] = useState<Pick<TimelineJump,'targetId'>|null>(() => target?.startsWith('orbit:') ? {targetId:'event:'+target} : null);
  const [highlight, setHighlight] = useState('');
  const [filterExpanded, setFilterExpanded] = useState<string|null|undefined>(undefined);
  useEffect(()=>setFilterExpanded(undefined),[filterNorm]);
  const timelineRef = useRef<HTMLElement>(null);
  const railWrapRef = useRef<HTMLDivElement>(null);
  const updateView = (next: TimelineView) => {
    viewByChat.set(archive.chatKey, next);
    setView(next);
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tlFloor, setTlFloor] = useState('0');
  const [tlTime, setTlTime] = useState('');
  const [tlLoc, setTlLoc] = useState('');
  const [tlPresent, setTlPresent] = useState('');
  const [tlSummary, setTlSummary] = useState('');
  const [tlCause, setTlCause] = useState('');
  const [tlEffect, setTlEffect] = useState('');

  const [editingChId, setEditingChId] = useState<string | null>(null);
  const [chTitle, setChTitle] = useState('');
  const [chTimeSpan, setChTimeSpan] = useState('');
  const [chSummary, setChSummary] = useState('');

  const filteredEvents = useMemo(() => {
    if (!filterNorm) return timeline;
    return timeline.filter((ev) =>
      matchesKeyword(filterNorm, ev.summary, ev.cause, ev.effect, ev.location, ev.time, ev.present.join(' '), `#${ev.floor}`),
    );
  }, [timeline, filterNorm]);

  const filteredChapters = useMemo(() => {
    if (!filterNorm) return chapters;
    return chapters.filter((ch) =>
      matchesKeyword(filterNorm, ch.title, ch.summary, ch.timeSpan, `#${ch.fromFloor}`, `#${ch.toFloor}`),
    );
  }, [chapters, filterNorm]);

  const trunks = useMemo(
    () => groupStarMemTimelineTree(filteredEvents, filteredChapters),
    [filteredEvents, filteredChapters],
  );

  const allSelected = !view.trunkId || view.trunkId === '__all__' || !!filterNorm;
  const activeTrunk = allSelected ? null : (trunks.find(t => t.id === view.trunkId)
    ?? trunks.reduce<(typeof trunks)[number] | null>((last, next) => !last || next.toFloor >= last.toFloor ? next : last, null));
  const branchRows = allSelected
    ? trunks.filter(t=>t.kind==='era').flatMap(t=>t.events.map((ev,i)=>({ ev, date:i===0?t.label:'', era:t.label })))
    : (activeTrunk?.events ?? []).map(ev=>({ ev, date:'', era:activeTrunk?.label ?? '' }));
  const storedExpanded = filterNorm ? filterExpanded : view.expandedId;
  const expandedNodeId = storedExpanded === undefined ? branchRows[branchRows.length-1]?.ev.id : storedExpanded;
  const selectTrunk = (trunkId: string) => {
    if (filterNorm) clearFilter();
    setHighlight('');
    updateView({trunkId});
  };

  function showSelectedTrunk() {
    const rail = railWrapRef.current?.querySelector<HTMLElement>('.stm-mem-tree-trunk-rail');
    const target = rail?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!rail || !target) return;
    const offset = target.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (offset < 0 || offset + target.offsetWidth > rail.clientWidth) rail.scrollLeft += offset - 4;
  }
  useEffect(() => { showSelectedTrunk(); }, [activeTrunk?.id]);

  useEffect(() => {
    if (!jump) return;
    const id = requestAnimationFrame(() => {
      const target = Array.from(timelineRef.current?.querySelectorAll<HTMLElement>('[data-mem-timeline-target]') ?? [])
        .find(el=>el.dataset.memTimelineTarget===jump.targetId);
      if (!target) return;
      const focus = target.querySelector<HTMLElement>('.stm-mem-leaf-head') ?? target;
      focus.focus({preventScroll:true});
      target.scrollIntoView({block:'center',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    return ()=>cancelAnimationFrame(id);
  }, [jump]);

  useEffect(() => {
    if (!highlight) return;
    const id = setTimeout(()=>setHighlight(''), 2600);
    return ()=>clearTimeout(id);
  }, [highlight, jump]);

  const jumpIndex = useMemo((): TimelineJump[] => {
    if (!jumpOpen) return [];
    const items: TimelineJump[] = [];
    for (const t of groupStarMemTimelineTree(timeline, chapters)) {
      const range = `#${t.fromFloor}${t.toFloor !== t.fromFloor ? '–#' + t.toFloor : ''}`;
      const entry = { trunkId: t.id, title: t.label, floor: t.fromFloor, end: t.toFloor,
        detail: [t.subLabel, range].filter(Boolean).join(' · '),
        search: normalizeTimelineJump([t.label, t.subLabel, t.chapter?.summary, range,
          ...t.events.map(ev => ev.time)].join(' ')) };
      if (t.chapter) items.push({ ...entry, mode: 'chapter', targetId: 'chapter:' + t.chapter.id });
      else {
        const newest = t.events[t.events.length - 1]!;
        items.push({ ...entry, mode: 'date', targetId: 'event:' + newest.id, eventId: newest.id });
        for (const ev of t.events) items.push({ ...entry, mode: 'floor', eventId: ev.id, targetId: 'event:' + ev.id,
          floor: ev.floor, end: ev.floor, detail: ev.summary, clock: extractTimelineClockLabel(ev.time, t.label),
          search: normalizeTimelineJump([t.label, t.subLabel, ev.time, ev.location, ev.summary].join(' ')) });
      }
    }
    return items;
  }, [jumpOpen, timeline, chapters]);

  function chooseJump(entry: TimelineJump) {
    if (filterNorm) clearFilter();
    setJumpOpen(false);
    updateView({trunkId:entry.trunkId,expandedId:entry.eventId});
    setHighlight(entry.targetId);
    setJump(entry);
  }

  const beginEditChapter = (ch: StarMemChapterDigest) => {
    setEditingChId(ch.id);
    setChTitle(ch.title);
    setChTimeSpan(ch.timeSpan);
    setChSummary(ch.summary);
  };

  const saveChapter = (chId: string) => {
    const summary = chSummary.trim();
    if (!summary) {
      toast('warning', '请填写章节纪要正文', MEMORY_NAME);
      return;
    }
    mutateActiveStarMemArchive((draft) => {
      const hit = draft.chapters.find((c) => c.id === chId);
      if (hit) {
        hit.title = chTitle.trim() || hit.title;
        hit.timeSpan = chTimeSpan.trim();
        hit.summary = summary;
        hit.locked = true;
      }
      rebuildStarMemFrozenBlock(draft);
    });
    setEditingChId(null);
  };

  const deleteChapter = (chId: string) => {
    mutateActiveStarMemArchive((draft) => {
      draft.chapters = draft.chapters.filter((c) => c.id !== chId);
      rebuildStarMemFrozenBlock(draft);
    });
    if (editingChId === chId) setEditingChId(null);
  };

  const beginAdd = () => {
    setEditingId('__new__');
    setTlFloor(String(archive.lastRecordedFloor || 0));
    setTlTime([archive.stage.date, archive.stage.time].filter(Boolean).join(' ') || '');
    setTlLoc(archive.stage.location || '');
    setTlPresent(archive.stage.present.join('、'));
    setTlSummary('');
    setTlCause('');
    setTlEffect('');
  };

  const beginEdit = (ev: StarMemTimelineEvent) => {
    setEditingId(ev.id);
    setTlFloor(String(ev.floor));
    setTlTime(ev.time);
    setTlLoc(ev.location);
    setTlPresent(ev.present.join('、'));
    setTlSummary(ev.summary);
    setTlCause(ev.cause);
    setTlEffect(ev.effect);
  };

  const saveEvent = () => {
    const summary = tlSummary.trim();
    if (!summary) {
      toast('warning', '请填写事件经过摘要', MEMORY_NAME);
      return;
    }
    const fl = Math.max(0, Math.floor(Number(tlFloor) || 0));
    mutateActiveStarMemArchive((draft) => {
      if (editingId === '__new__') {
        draft.timeline.push({
          id: makeLocalId('tl'),
          floor: fl,
          time: tlTime.trim(),
          location: tlLoc.trim(),
          present: splitNameList(tlPresent),
          summary,
          cause: tlCause.trim(),
          effect: tlEffect.trim(),
          locked: true,
        });
      } else {
        const hit = draft.timeline.find((x) => x.id === editingId);
        if (hit) {
          hit.floor = fl;
          hit.time = tlTime.trim();
          hit.location = tlLoc.trim();
          hit.present = splitNameList(tlPresent);
          hit.summary = summary;
          hit.cause = tlCause.trim();
          hit.effect = tlEffect.trim();
          hit.locked = true;
        }
      }
      draft.timeline.sort((a, b) => a.floor - b.floor);
      rebuildStarMemFrozenBlock(draft);
    });
    setEditingId(null);
  };

  const deleteEvent = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      draft.timeline = draft.timeline.filter((x) => x.id !== id);
      rebuildStarMemFrozenBlock(draft);
    });
    if (editingId === id) setEditingId(null);
  };

  const toggleLock = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      const hit = draft.timeline.find((x) => x.id === id);
      if (hit) hit.locked = !hit.locked;
    });
  };

  return (
    <section ref={timelineRef} data-stn-part="card" class="stm-mem-card is-compact-box mem-timeline">
      <div class="stm-mem-card-head">
        <h3 class="stm-mem-card-title">
          <MemoryLesson ids={[3]} label="?" />
          <span>剧情时间树</span>
        </h3>
        {source !== '幕后' && (
          <button data-stn-intent="create" type="button" class="stm-mem-link-btn" onClick={beginAdd}>
            + 补记节点
          </button>
        )}
      </div>

      <div data-stn-part="segments" class="mem-orbit-filter" role="group" aria-label="时间树来源">
        {(['主线','幕后','全部'] as const).map(item =>
          <button key={item} type="button" aria-pressed={source===item} onClick={()=>{
            setSource(item); updateView({expandedId:null}); setFilterExpanded(null);
            setJumpOpen(false); setEditingId(null); setEditingChId(null);
          }}>{item}</button>)}
      </div>
      <small class="mem-timeline-count">{filteredEvents.length + filteredChapters.length} 个节点
        {archive.frozenThroughFloor > 0 && ` · 第 ${archive.frozenThroughFloor} 楼及以前已冻结`}
      </small>

      {editingId === '__new__' && (
        <TimelineEditForm
          floor={tlFloor}
          time={tlTime}
          location={tlLoc}
          present={tlPresent}
          summary={tlSummary}
          cause={tlCause}
          effect={tlEffect}
          onFloor={setTlFloor}
          onTime={setTlTime}
          onLocation={setTlLoc}
          onPresent={setTlPresent}
          onSummary={setTlSummary}
          onCause={setTlCause}
          onEffect={setTlEffect}
          onCancel={() => setEditingId(null)}
          onSave={saveEvent}
        />
      )}

      <div class="mem-tree-toolbar" ref={railWrapRef}>
        <SwipeRail className="stm-mem-tree-trunk-rail" ariaLabel="左右滑动切换故事日期或章节主干">
          {trunks.map(tr=>{
            const isSelected = activeTrunk?.id === tr.id;
            return <button key={tr.id} type="button" aria-pressed={isSelected}
              class={`stm-mem-trunk-node ${isSelected?'is-active':''} ${tr.kind==='chapter'?'is-chapter':''}`}
              onClick={()=>selectTrunk(tr.id)}>
              <span class="stm-mem-trunk-dot" aria-hidden="true"/>
              <b class="stm-mem-trunk-label">{tr.label}</b>
              <small class="stm-mem-trunk-sub">{tr.kind==='chapter'
                ? `卷宗 · #${tr.fromFloor}~#${tr.toFloor}`
                : `${tr.subLabel?tr.subLabel + ' · ':''}${tr.events.length} 节点`}</small>
            </button>;
          })}
        </SwipeRail>
      </div>
      <div class="mem-timeline-actions">
        <button type="button" aria-pressed={allSelected} onClick={() => selectTrunk('__all__')}>
          <TimelineListIcon/> 全部节点
        </button>
        <button type="button" disabled={!timeline.length && !chapters.length}
          onClick={() => setJumpOpen(true)}>
          <TimelineListIcon crosshair/> 快速定位
        </button>
      </div>
      {jumpOpen && <MemoryTimelineJump entries={jumpIndex} allSelected={allSelected}
        close={() => setJumpOpen(false)} choose={chooseJump} showAll={() => {
          selectTrunk('__all__');
          setJumpOpen(false);
        }}/>}
      {trunks.length > 0 ? (
        <>

          {/* 选中项为「睡眠合卷章节」主干节点时展开章节纪要 */}
          {activeTrunk?.kind === 'chapter' && activeTrunk.chapter && (
            <div data-stn-frame={highlight === 'chapter:' + activeTrunk.chapter.id ? 'focus' : undefined}
              class={`stm-mem-chapter-stage ${highlight==='chapter:'+activeTrunk.chapter.id?'mem-tree-highlight':''}`}
              data-mem-timeline-target={'chapter:'+activeTrunk.chapter.id} tabIndex={-1}>
              {editingChId === activeTrunk.chapter.id ? (
                <div class="stm-mem-form">
                  <div class="stm-mem-form-row">
                    <label class="stm-mem-field">
                      <span>章节标题</span>
                      <input class="text_pole" value={chTitle} onInput={(e) => setChTitle((e.currentTarget as HTMLInputElement).value)} />
                    </label>
                    <label class="stm-mem-field">
                      <span>时间跨度</span>
                      <input class="text_pole" value={chTimeSpan} placeholder="如 第1~4天" onInput={(e) => setChTimeSpan((e.currentTarget as HTMLInputElement).value)} />
                    </label>
                  </div>
                  <label class="stm-mem-field">
                    <span>章节纪要正文</span>
                    <textarea class="text_pole" rows={3} value={chSummary} onInput={(e) => setChSummary((e.currentTarget as HTMLTextAreaElement).value)} />
                  </label>
                  <div class="stm-mem-form-acts">
                    <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={() => deleteChapter(activeTrunk.chapter!.id)}>删除</button>
                    <button type="button" class="stn-btn stn-btn-small" onClick={() => setEditingChId(null)}>取消</button>
                    <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => saveChapter(activeTrunk.chapter!.id)}>保存</button>
                  </div>
                </div>
              ) : (
                <div data-stn-part="subsection" class="stm-mem-tree-leaf is-open">
                  <div class="stm-mem-leaf-detail">
                    <div class="stm-mem-item-badges">
                      <span class="stm-mem-floor-tag">#{activeTrunk.chapter.fromFloor}~#{activeTrunk.chapter.toFloor}</span>
                      <b>{activeTrunk.chapter.title}</b>
                      <Tag tone="accent">睡眠合卷 · 缓存冻结</Tag>
                    </div>
                    <div class="stm-mem-item-body">{activeTrunk.chapter.summary}</div>
                    <div class="stm-mem-row-acts">
                      {onRequestRepair && (
                        <button
                          type="button"
                          class="stm-mem-ghost-btn"
                          onClick={() => onRequestRepair(activeTrunk.chapter!.fromFloor, activeTrunk.chapter!.toFloor)}
                        >
                          <i class="fa-solid fa-rotate-right" aria-hidden="true" />
                          <span>重修此卷区间</span>
                        </button>
                      )}
                      <button type="button" class="stm-mem-ghost-btn" onClick={() => beginEditChapter(activeTrunk.chapter!)}>
                        <i class="fa-solid fa-pen" aria-hidden="true" />
                        <span>编辑卷宗</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 纵向紧凑时间树枝干：每条节点默认单行显示时刻与主干，点击展开该时间节点的起因、结果与操作 */}
          {allSelected && !branchRows.length && <small class="stn-muted">暂无单条事件，点上方章节可查看卷宗。</small>}
          {branchRows.length > 0 && (
            <div class="stm-mem-tree-branches" role="list">
              {branchRows.map(({ev,date,era}) => {
                if (editingId === ev.id) {
                  return (
                    <div key={ev.id} data-stn-frame={highlight === 'event:' + ev.id ? 'focus' : undefined}
                      class={`stm-mem-tree-edit-wrap ${highlight==='event:'+ev.id?'mem-tree-highlight':''}`}
                      data-mem-timeline-target={'event:'+ev.id} role="listitem" tabIndex={-1}>
                      {date && <b class="mem-tree-date">{date}</b>}
                      <TimelineEditForm
                        floor={tlFloor}
                        time={tlTime}
                        location={tlLoc}
                        present={tlPresent}
                        summary={tlSummary}
                        cause={tlCause}
                        effect={tlEffect}
                        onFloor={setTlFloor}
                        onTime={setTlTime}
                        onLocation={setTlLoc}
                        onPresent={setTlPresent}
                        onSummary={setTlSummary}
                        onCause={setTlCause}
                        onEffect={setTlEffect}
                        onCancel={() => setEditingId(null)}
                        onSave={saveEvent}
                        onDelete={() => deleteEvent(ev.id)}
                      />
                    </div>
                  );
                }

                const backstage = ev.id.startsWith('orbit:');
                const open = expandedNodeId === ev.id;
                const clock = extractTimelineClockLabel(ev.time, era);
                const isFrozen = archive.frozenThroughFloor > 0 && ev.floor <= archive.frozenThroughFloor;

                return (
                  <div key={ev.id} data-stn-frame={highlight === 'event:' + ev.id ? 'focus' : undefined}
                    data-stn-part="subsection" class={`stm-mem-tree-leaf ${open?'is-open':''} ${highlight==='event:'+ev.id?'mem-tree-highlight':''}`}
                    data-mem-timeline-target={'event:'+ev.id} role="listitem">
                    {date && <b class="mem-tree-date">{date}</b>}
                    <button
                      type="button"
                      class="stm-mem-leaf-head"
                      aria-expanded={open}
                      onClick={() => filterNorm ? setFilterExpanded(open ? null : ev.id) : updateView({...view,expandedId:open ? null : ev.id})}
                    >
                      <span class="stm-mem-leaf-dot" aria-hidden="true" />
                      <span class="stm-mem-leaf-meta">
                        <span class="stm-mem-floor-tag">{backstage ? '幕后 · ' : ''}#{ev.floor}</span>
                        {clock && <b class="stm-mem-leaf-clock">{clock}</b>}
                        {ev.location && <small class="stm-mem-leaf-loc">{ev.location}</small>}
                      </span>
                      <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
                      <span class={`stm-mem-leaf-summary ${open ? 'is-full' : ''}`}>{ev.summary}</span>
                    </button>

                    {open && (
                      <div class="stm-mem-leaf-detail">
                        {(ev.cause || ev.effect) && (
                          <div class="stm-mem-cause-tree">
                            {ev.cause && (
                              <div class="stm-mem-cause-line">
                                <span class="stm-mem-cause-tag">起因</span>
                                <span>{ev.cause}</span>
                              </div>
                            )}
                            {ev.effect && (
                              <div class="stm-mem-cause-line is-effect">
                                <span class="stm-mem-cause-tag">后果</span>
                                <span>{ev.effect}</span>
                              </div>
                            )}
                          </div>
                        )}
                        {ev.present.length > 0 && (
                          <div class="stm-mem-pills">
                            <span class="stm-mem-kv-label">在场：</span>
                            {ev.present.map((p, pIdx) => (
                              <span key={`${p}_${pIdx}`} class="stm-mem-pill">{p}</span>
                            ))}
                            {isFrozen && <Tag tone="accent">缓存冻结</Tag>}
                          </div>
                        )}
                        {backstage ? <div class="stm-mem-row-acts">
                          <button type="button" class="stm-mem-link-btn" onClick={()=>openStarOrbit('', 'knowing')}>查看星轨事件 ›</button>
                        </div> : <div class="stm-mem-row-acts">
                          {onRequestRepair && (
                            <button
                              type="button"
                              class="stm-mem-ghost-btn"
                              onClick={() => onRequestRepair(Math.max(0, ev.floor - 1), ev.floor)}
                            >
                              <i class="fa-solid fa-rotate-right" aria-hidden="true" />
                              <span>重修此段</span>
                            </button>
                          )}
                          <button
                            type="button"
                            class={`stm-mem-ghost-btn ${ev.locked ? 'is-locked' : ''}`}
                            onClick={() => toggleLock(ev.id)}
                          >
                            <i class={`fa-solid ${ev.locked ? 'fa-lock' : 'fa-lock-open'}`} aria-hidden="true" />
                            <span>{ev.locked ? '已锁' : '锁定'}</span>
                          </button>
                          <button type="button" class="stm-mem-ghost-btn" onClick={() => beginEdit(ev)}>
                            <i class="fa-solid fa-pen" aria-hidden="true" />
                            <span>编辑</span>
                          </button>
                        </div>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <small class="stn-muted">{source === '幕后' ? '暂无已发生的幕后事件。' : '暂无时间树节点。'}</small>
      )}
    </section>
  );
}

function TimelineEditForm(props: {
  floor: string;
  time: string;
  location: string;
  present: string;
  summary: string;
  cause: string;
  effect: string;
  onFloor: (v: string) => void;
  onTime: (v: string) => void;
  onLocation: (v: string) => void;
  onPresent: (v: string) => void;
  onSummary: (v: string) => void;
  onCause: (v: string) => void;
  onEffect: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  return (
    <div class="stm-mem-form">
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>楼层号</span>
          <input class="text_pole" type="number" min={0} value={props.floor} onInput={(e) => props.onFloor((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>日期与时间</span>
          <input class="text_pole" value={props.time} placeholder="如 12月14日 16:20" onInput={(e) => props.onTime((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>地点</span>
          <input class="text_pole" value={props.location} placeholder="如 新邦德街街角" onInput={(e) => props.onLocation((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <label class="stm-mem-field">
        <span>在场人物</span>
        <input class="text_pole" value={props.present} placeholder="顿号分隔" onInput={(e) => props.onPresent((e.currentTarget as HTMLInputElement).value)} />
      </label>
      <label class="stm-mem-field">
        <span>事件经过</span>
        <textarea class="text_pole" rows={2} value={props.summary} onInput={(e) => props.onSummary((e.currentTarget as HTMLTextAreaElement).value)} />
      </label>
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>直接起因（选填）</span>
          <input class="text_pole" value={props.cause} onInput={(e) => props.onCause((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>造成后果（选填）</span>
          <input class="text_pole" value={props.effect} onInput={(e) => props.onEffect((e.currentTarget as HTMLInputElement).value)} />
        </label>
      </div>
      <div class="stm-mem-form-acts">
        {props.onDelete && (
          <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={props.onDelete}>删除</button>
        )}
        <button type="button" class="stn-btn stn-btn-small" onClick={props.onCancel}>取消</button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={props.onSave}>保存</button>
      </div>
    </div>
  );
}

// ------------------------------------------------ 4. 伏笔与快照回退分页（三段分区切换，不再把历史快照挂在伏笔底下） ---

function ThreadsAndSnapshotsSection({ archive, filterNorm = '', snapshots = false }: { archive: StarMemArchive; filterNorm?: string; snapshots?: boolean }) {
  const [subView, setSubView] = useState<ThreadSubTab>(snapshots ? 'snapshots' : 'active');
  const [expandedThId, setExpandedThId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [thTitle, setThTitle] = useState('');
  const [thProgress, setThProgress] = useState('');
  const [thStatus, setThStatus] = useState<StarMemThreadStatus>('active');
  const [scope,setScope]=useState<NonNullable<StarMemThread['scope']>>('arc');
  const [kind,setKind]=useState<NonNullable<StarMemThread['kind']>>('foreshadow');

  const beginAdd = () => {
    setSubView('active');
    setEditingId('__new__');
    setThTitle('');
    setThProgress('');
    setThStatus('active');
    setScope('arc');
    setKind('foreshadow');
  };

  const beginEdit = (th: StarMemThread) => {
    setEditingId(th.id);
    setThTitle(th.title);
    setThProgress(th.progress);
    setThStatus(th.status);
    setScope(th.scope??'arc');
    setKind(th.kind??'foreshadow');
  };

  const saveThread = () => {
    const title = thTitle.trim();
    if (!title) {
      toast('warning', '请填写伏笔或事件链名称', MEMORY_NAME);
      return;
    }
    mutateActiveStarMemArchive((draft) => {
      if (editingId === '__new__') {
        draft.threads.push({
          id: makeLocalId('th'),
          title,
          status: thStatus,
          scope,kind,
          progress: thProgress.trim(),
          startedFloor: draft.lastRecordedFloor,
          updatedFloor: draft.lastRecordedFloor,
          locked: true,
        });
      } else {
        const hit = draft.threads.find((x) => x.id === editingId);
        if (hit) {
          hit.title = title;
          hit.status = thStatus;
          hit.kind=kind;
          hit.scope=scope;
          hit.progress = thProgress.trim();
          hit.updatedFloor = draft.lastRecordedFloor;
          hit.locked = true;
        }
      }
    });
    setSubView(thStatus === 'active' ? 'active' : 'closed');
    setEditingId(null);
  };

  const toggleThreadStatus = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      const hit = draft.threads.find((x) => x.id === id);
      if (hit) {
        hit.status = hit.status === 'active' ? 'done' : 'active';
        hit.locked = true;
        hit.updatedFloor = draft.lastRecordedFloor;
      }
    });
  };

  const deleteThread = (id: string) => {
    mutateActiveStarMemArchive((draft) => {
      draft.threads = draft.threads.filter((x) => x.id !== id);
    });
    if (editingId === id) setEditingId(null);
  };

  const { activeThreads, closedThreads } = useMemo(() => {
    const filtered = filterNorm
      ? archive.threads.filter((th) => matchesKeyword(filterNorm, th.title, th.progress, `#${th.startedFloor}`, `#${th.updatedFloor}`))
      : archive.threads;
    const act = filtered.filter((t) => t.status === 'active').sort((a, b) => b.updatedFloor - a.updatedFloor);
    const cls = filtered.filter((t) => t.status !== 'active').sort((a, b) => b.updatedFloor - a.updatedFloor);
    return { activeThreads: act, closedThreads: cls };
  }, [archive.threads, filterNorm]);

  const { confirmText } = useMemoryQuestion();
  const handleRollback = async (snap: StarMemSnapshot) => {
    const ok = await confirmText(
      `退回至「${snap.label}」？`,
      `将从 #${archive.lastRecordedFloor} 恢复到 #${snap.state.lastRecordedFloor}，后续快照随当前版本保存在本机时光机。聊天正文不变。`,
      '确认回退',
      true, 'undo',
    );
    if (!ok) return;
    try {
      await rollbackCurrentStarMemFloor(snap.id ?? snap.floor, snap.label);
    } catch (error) {
      toast('error', String(error), MEMORY_NAME);
    }
  };

  const shownThreads = subView === 'active' ? activeThreads : closedThreads;

  return (
    <section data-stn-part="card" class="stm-mem-card is-compact-box">
        <div class="mem-heading"><b>{subView==='snapshots'?'记忆快照':'伏笔与承诺'}</b><MemoryLesson ids={[4,5,14]} label="使用指南" /></div>
      <div class="stm-mem-card-head">
        <div data-stn-part="segments" class="stm-mem-mseg is-inline" role="tablist" aria-label="伏笔与快照分区">
          <button type="button" aria-pressed={subView === 'active'} onClick={() => setSubView('active')}>
            进行中 {activeThreads.length > 0 ? `(${activeThreads.length})` : ''}
          </button>
          <button type="button" aria-pressed={subView === 'closed'} onClick={() => setSubView('closed')}>
            已了结 {closedThreads.length > 0 ? `(${closedThreads.length})` : ''}
          </button>
          <button type="button" aria-pressed={subView === 'snapshots'} onClick={() => setSubView('snapshots')}>
            快照 {archive.snapshots.length > 0 ? `(${archive.snapshots.length})` : ''}
          </button>
        </div>
        {subView !== 'snapshots' && (
          <button data-stn-intent="create" type="button" class="stm-mem-link-btn" onClick={beginAdd}>+ 新增</button>
        )}
      </div>

      <small class="stn-muted">{subView==='snapshots'?'恢复快照会退回当时的记忆，聊天原文保持不变。':'短期 50 楼、阶段 180 楼没有进展会休眠，可重新开启。长期或锁定项不自动休眠。'}</small>
      {subView !== 'snapshots' ? (
        <>
          {editingId === '__new__' && (
            <ThreadEditForm
              title={thTitle}
              progress={thProgress}
              status={thStatus}
              {...{scope,setScope,kind,setKind}}
              onTitle={setThTitle}
              onProgress={setThProgress}
              onStatus={setThStatus}
              onCancel={() => setEditingId(null)}
              onSave={saveThread}
            />
          )}

          {shownThreads.length > 0 ? (
            <div class="stm-mem-lines">
              {shownThreads.map((th) => {
                if (editingId === th.id) {
                  return (
                    <ThreadEditForm
                      key={th.id}
                      title={thTitle}
                      progress={thProgress}
                      status={thStatus}
                      {...{scope,setScope,kind,setKind}}
                      onTitle={setThTitle}
                      onProgress={setThProgress}
                      onStatus={setThStatus}
                      onCancel={() => setEditingId(null)}
                      onSave={saveThread}
                      onDelete={() => deleteThread(th.id)}
                    />
                  );
                }
                const open = expandedThId === th.id;
                return (
                  <div key={th.id} class={`stm-mem-row ${open ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      class="stm-mem-row-main"
                      aria-expanded={open}
                      onClick={() => setExpandedThId(open ? null : th.id)}
                    >
                      {th.startedFloor > 0 && <span class="stm-mem-floor-tag">#{th.startedFloor}</span>}
                      {th.status !== 'active' && (
                        <Tag tone={th.status === 'cancelled' || th.status === 'failed' ? 'warn' : undefined}>
                          {THREAD_LABELS[th.status]}
                        </Tag>
                      )}
                      <b class="stm-mem-row-who">{th.kind==='promise'?'约定 · ':''}{th.title}</b>
                      {th.progress && <span class={`stm-mem-row-preview ${open ? 'is-full' : ''}`}>{th.progress}</span>}
                      <span class="stm-mem-fold-chev" aria-hidden="true">›</span>
                    </button>
                    {open && (
                      <div class="stm-mem-row-detail">
                        <div class="stm-mem-row-acts">
                          <button type="button" class="stm-mem-ghost-btn" onClick={() => toggleThreadStatus(th.id)}>
                            <span>{th.status === 'active' ? '标记为已完成' : '重新开启'}</span>
                          </button>
                          <button type="button" class="stm-mem-ghost-btn" onClick={() => beginEdit(th)}>
                            <i class="fa-solid fa-pen" aria-hidden="true" />
                            <span>编辑</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <small class="stn-muted">
              {subView === 'active'
                ? '暂无进行中的伏笔或未兑现承诺。'
                : '暂无已了结的伏笔。'}
            </small>
          )}
        </>
      ) : archive.snapshots.length > 0 ? (
        <div class="stm-mem-lines is-bounded">
          {[...archive.snapshots].reverse().map((snap) => (
            <div key={snap.id ?? `${snap.floor}_${snap.createdAt}`} class="stm-mem-snap-line">
              <span class="stm-mem-floor-tag">#{snap.floor}</span>
              {snap.kind === 'dream' && <Tag tone="accent">睡眠前</Tag>}
              {snap.kind === 'repair' && <Tag tone="accent">重修前</Tag>}
              <span class="stm-mem-snap-label">{snap.label}</span>
              {snap.createdAt && (
                <small class="stm-mem-item-sub">{snap.createdAt.slice(5, 16).replace('T', ' ')}</small>
              )}
              <button type="button" class="stm-mem-link-btn" onClick={() => void handleRollback(snap)}>
                退回
              </button>
            </div>
          ))}
        </div>
      ) : (
        <small class="stn-muted">每次记录、重修与睡眠整理前都会在此自动存一份干净快照（最多保留最近 40 层）。</small>
      )}
    </section>
  );
}

function ThreadEditForm(props: {
  scope:NonNullable<StarMemThread['scope']>;
  setScope:(scope:NonNullable<StarMemThread['scope']>)=>void;
  kind:NonNullable<StarMemThread['kind']>;
  setKind:(kind:NonNullable<StarMemThread['kind']>)=>void;
  title: string;
  progress: string;
  status: StarMemThreadStatus;
  onTitle: (v: string) => void;
  onProgress: (v: string) => void;
  onStatus: (v: StarMemThreadStatus) => void;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
}) {
  return (
    <div class="stm-mem-form">
      <div class="stm-mem-form-row">
        <label class="stm-mem-field">
          <span>伏笔 / 承诺名称</span>
          <input class="text_pole" value={props.title} placeholder="如 十四岁伤人案隐情" onInput={(e) => props.onTitle((e.currentTarget as HTMLInputElement).value)} />
        </label>
        <label class="stm-mem-field">
          <span>当前状态{props.status === 'resolved' && '（旧档已完结，结果未注明）'}</span>
          <div data-stn-part="segments" class="stm-mem-mseg is-grid">
            {(['active', 'done', 'cancelled', 'failed','dormant','expired'] as const).map((val) => (
              <button
                key={val}
                type="button"
                aria-pressed={props.status === val}
                onClick={() => props.onStatus(val)}
              >
                {THREAD_LABELS[val]}
              </button>
            ))}
          </div>
        </label>
      </div>
      <div class="stm-mem-form-row">
        <label class="stm-mem-field"><span>类型</span>
          <select value={props.kind} onChange={e=>props.setKind(e.currentTarget.value as typeof props.kind)}>
            <option value="foreshadow">伏笔</option><option value="promise">约定</option>
          </select></label>
        <label class="stm-mem-field"><span>期限</span>
          <select value={props.scope} onChange={e=>props.setScope(e.currentTarget.value as typeof props.scope)}>
            <option value="immediate">短期</option><option value="arc">阶段</option><option value="long_term">长期</option>
          </select></label>
      </div>
      <label class="stm-mem-field">
        <span>{props.status === 'active' || props.status==='dormant' ? '最新进展备注' : '结局原因'}</span>
        <textarea class="text_pole" rows={2} value={props.progress} onInput={(e) => props.onProgress((e.currentTarget as HTMLTextAreaElement).value)} />
      </label>
      <div class="stm-mem-form-acts">
        {props.onDelete && (
          <button data-stn-intent="delete" type="button" class="stn-btn stn-btn-small stn-btn-danger is-left" onClick={props.onDelete}>删除</button>
        )}
        <button type="button" class="stn-btn stn-btn-small" onClick={props.onCancel}>取消</button>
        <button data-stn-intent="save" type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={props.onSave}>保存</button>
      </div>
    </div>
  );
}

const STARMEM_GUIDE_DISMISSED_KEY = 'starmap_starmem_guide_dismissed_v1';

function readStarMemGuideDismissed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(STARMEM_GUIDE_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStarMemGuideDismissed(dismissed: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (dismissed) localStorage.setItem(STARMEM_GUIDE_DISMISSED_KEY, '1');
    else localStorage.removeItem(STARMEM_GUIDE_DISMISSED_KEY);
  } catch { /* ignore */ }
}

function StarMemBeginnerGuideCard(props: {
  effectiveOn: boolean;
  hasContent?: boolean;
  modelLabel: string;
  floorInterval: number;
  existingHistoryMaxFloor?: number;
  detectedLegacyPlugins?: readonly string[];
  legacyMaxFloor?: number;
  onEnableNow?: () => void;
  onBackfillHistory?: () => void;
  onTakeoverLegacy?: () => void;
  onGoSettings?: () => void;
  onClose: () => void;
}) {
  const cfg = getStarMemConfig();
  const [step,setStep] = useState(0);
  const [channel,setChannel] = useState(cfg.channelId);
  const [interval,chooseInterval] = useState(props.floorInterval);
  const [editingInterval, setEditingInterval] = useState(![2,5,10].includes(interval));
  const [timing,setTiming] = useState(cfg.triggerMode);
  const [picked,pick]=useState(false);
  const [freqPicked,setFreqPicked]=useState(false);
  const [timingPicked,setTimingPicked]=useState(false);
  const [version,roll]=useState(1);
  const [sent,send]=useState(false);
  const [raw,setRaw]=useState(String(interval));
  const card=currentCardPolicyKey();
  const classic=cfg.recordEngine==='classic-summary';
  const names=['下一楼记','立刻记录','仅手动'];
  const modes=['after-next-user','immediate','manual'] as const;
  const ready=!editingInterval || (Number.isInteger(+raw)&&+raw>=1&&+raw<=500);
  const selectedInterval=editingInterval?Number(raw):interval;
  const chosen=names[modes.indexOf(timing)];
  void apiLiveTick.value;
  const channels=listStarMemChannelOptions();
  const selected=channels.find(c=>c.id===channel);
  const channelName=classic?'聊天主模型':selected?.label||props.modelLabel;
  useEffect(()=>{void ensureApiVaultLoaded()},[]);
  function next(){
    if(step===2){
      if(!classic)updateStarMemConfig(p=>({...p,channelId:channel,floorInterval:selectedInterval,triggerMode:timing}),{flush:true});
      if(!props.effectiveOn)props.onEnableNow?.();
    }
    if(step===3){props.onClose();return}
    setStep(step+1);
  }
  const summary=[['记忆模型',channelName],['记录方式',classic?'古法同楼':'五维档案'],
    ...(classic?[['保留原文',cfg.classicKeepFullFloors+' 楼']]:[['总结间隔',timing==='manual'?'不自动总结':selectedInterval+' 楼'],['记录时机',chosen]])];
  return <section class="mem-wizard mem-options" aria-label="星忆 · 三步开始使用">
    <div class="mem-walk">{['选模型','定频率','开启星忆'].map((x,n)=>
      <span key={x} class={step>=n?'lit':''}><i/>{x}</span>)}</div>
    <div class="mem-walk-body" key={step}>
      {step===0 && <>
        <h3>让哪个模型帮你记剧情？</h3>
        {classic?<p>古法同楼由聊天模型在每次回复末尾写摘要，无需选择副 API。</p>:<>
          <p>可以直接用聊天模型。配过副 API，就能把写正文和整理记忆分开。</p>
          <MemoryModelPicker options={channels} value={channel} choose={id=>{setChannel(id);pick(true)}}/>
          <small>点选连接，不会发出请求。</small>
        </>}
      </>}
      {step===1 && (classic?<><h3>每次回复都带摘要</h3><p>最近 {cfg.classicKeepFullFloors} 楼发送全文，更早的楼层只发送摘要。</p></>:<>
        <h3>每几楼让 AI 总结一次？</h3>
        <div data-stn-part="segments" class="stm-mem-mseg mem-interval">
          {[2,5,10,0].map(n=><button type="button" key={n} aria-pressed={editingInterval?!n:interval===n}
            onClick={()=>{setEditingInterval(!n);if(n){chooseInterval(n);setRaw(String(n))}setFreqPicked(true)}}>
            {n?n+' 楼':'自定义'}{!freqPicked && (editingInterval?!n:interval===n)&&<MemoryHand/>}
          </button>)}
        </div>
        {editingInterval && <label class="mem-heading">总结间隔（1–500 楼）
          <input type="number" class="text_pole" min="1" max="500" value={raw} onInput={e=>setRaw(e.currentTarget.value)}/></label>}
        <p>{!ready?'请输入 1 到 500 的整数。':timing==='manual'?'已选仅手动，间隔会保留。':selectedInterval%2?'你和 AI 各发一条通常算 2 楼，星忆按完整对话分批。':'你发一句、AI 回一句算 2 楼。这样聊 '+selectedInterval/2+' 轮，通常总结一次。'}</p>
        <div class="mem-heading"><b>记录时机</b><MemoryLesson ids={[19]}/></div>
        <div data-stn-part="segments" class="stm-mem-mseg">{modes.map((t,i)=><button type="button" key={t} aria-pressed={timing===t}
          onClick={()=>{setTiming(t);setTimingPicked(true);roll(1);send(false)}}>{names[i]}
          {freqPicked&&!timingPicked&&timing===t&&<MemoryHand/>}</button>)}</div>
        <p>{timing==='manual'?'想记的时候，点「立即记录」。':timing==='immediate'?'到了总结楼层，AI 一回复完就记录。经常 Roll 建议选「下一楼记」。':'你发下一条消息后，星忆才会记录上一条回复。'}</p>
        <div class="mem-trial">
          <div class="mem-heading"><small>试一下 · 现在该总结了</small>
            <button data-stn-part="icon" data-stn-action="tool" class="mem-help" type="button" onClick={()=>{send(false);roll(sent?1:version+1)}}>
              {sent?'再试一次':'重新 Roll'}{version===1&&!sent&&timingPicked&&<MemoryHand/>}
            </button>
          </div>
          <b key={version}>AI 回复 · 第 {version} 版</b>
          <div class="mem-heading"><span aria-live="polite" class={timing==='immediate'&&version>1?'mem-warning':''}>
            {timing==='immediate'?(version>1?'换了回复，记忆里还是第 1 版。':'已记下第 1 版。'):sent?'已记下第 '+version+' 版。':timing==='manual'?'还没点「立即记录」。':'还没记录，可以重新 Roll。'}</span>
            {!sent&&timing!=='immediate'&&<button data-stn-action="text" type="button" class="mem-help" onClick={()=>send(true)}>
              {timing==='manual'?'立即记录':'发下一句'}{version>1&&<MemoryHand/>}</button>}
          </div>
        </div>
      </>)}
      {step===2 && <>
        <h3>{props.effectiveOn?'确认记录设置':card.key?'为当前角色卡开启星忆':'全局开启星忆'}</h3>
        <p>{!props.effectiveOn&&card.key?'只开启这张卡。':''}以下记录设置会用于所有启用星忆的角色卡。</p>
        {summary.map(([name,v])=><div data-stn-part="list-row" class="mem-heading mem-review" key={name}><span>{name}</span><b>{v}</b></div>)}
        <p>{cfg.algoRecallEnabled?'本地召回已开启，无需配置向量。':'可以在进阶设置里选择记忆召回方式。'}</p>
      </>}
      {step===3 && <>
        <h3>星忆已开启</h3>
        <p>{classic?'之后会从回复末尾读取摘要。':timing==='manual'?'需要总结时，点「立即记录」。':'已保存。继续聊天就能自动记录。'}</p>
        {!classic&&!props.hasContent&&(props.existingHistoryMaxFloor??0)>=2&&props.onBackfillHistory&&
          <MemoryRow icon="clock" title="补记历史剧情" hint={'第 0 至 '+props.existingHistoryMaxFloor+' 楼 · 将调用记忆模型'} onClick={props.onBackfillHistory}/>}
        {!!props.detectedLegacyPlugins?.length&&props.onTakeoverLegacy&&
          <MemoryRow icon="book" title="接管旧插件记忆" hint={props.detectedLegacyPlugins.join(' / ')+(props.legacyMaxFloor?' · 至第 '+props.legacyMaxFloor+' 楼':'')} onClick={props.onTakeoverLegacy}/>}
        <MemoryLesson ids={[27]} label="看看记住以后会怎样"/>
        {props.onGoSettings&&<button data-stn-action="text" type="button" class="mem-help" onClick={props.onGoSettings}>查看记忆设置</button>}
      </>}
    </div>
    <div class="mem-commit">
      {step>0&&step<3&&<button type="button" onClick={()=>setStep(step-1)}>上一步</button>}
      <button data-stn-intent={step === 2 && (!classic || props.effectiveOn) ? 'save' : undefined} type="button" data-stn-action="primary" class="mem-primary" disabled={step<3&&!classic&&((step>0&&!ready)||!selected)} onClick={next}>
        {['使用这个模型','确认记录方式',props.effectiveOn?'确认并保存':'确认并开启','完成'][step]}
        {((step===0&&(picked||classic))||step===2)&&<MemoryHand/>}
      </button>
    </div>
  </section>;
}

function StarMemRecallSummaryView(props: {
  recallDebug: NonNullable<typeof starMemRecallDebug.value> | null;
}) {
  const { recallDebug } = props;
  const injectionSnapshots = starMemInjectionSnapshots.value;
  if (!recallDebug) {
    return <div class="mem-summary"><b>本轮还没有召回记录</b><small>生成回复后，可以在这里查看找到了哪些记忆、哪些发给了 AI。</small></div>;
  }
  const injectedRecallSet = new Set(recallDebug.injectedRecallKeys ?? []);
  const allInjectedSet = new Set([
    ...(recallDebug.allInjectedKeys ?? []),
    ...injectedRecallSet,
  ]);
  const wasTrimmedByBudget = recallDebug.trimmedByBudget;

  const injectedHits = recallDebug.hits.filter((h) => injectedRecallSet.has(h.docKey));
  const alreadyCoveredHits = recallDebug.hits.filter(
    (h) => !injectedRecallSet.has(h.docKey) && allInjectedSet.has(h.docKey),
  );
  const notInjectedHits = recallDebug.hits.filter((h) => !allInjectedSet.has(h.docKey));

  const modeSummary =
    recallDebug.mode === 'cache'
      ? '复用本轮上次检索结果'
      : recallDebug.mode === 'algo'
        ? `本地混合检索 · ${recallDebug.ms}ms`
        : recallDebug.mode === 'tri-hybrid'
          ? `本地 + 向量 + LLM 三擎协同 · ${recallDebug.ms}ms`
          : recallDebug.mode === 'llm-hybrid'
            ? `本地 + LLM 双擎精挑 · ${recallDebug.ms}ms`
            : recallDebug.mode === 'llm'
              ? `副模型 LLM 智能召回 · ${recallDebug.ms}ms`
              : recallDebug.mode === 'hybrid'
                ? `本地 + 向量双擎融合 · ${recallDebug.ms}ms`
                : recallDebug.mode === 'skipped'
                  ? '对话在可见窗口内（本地匹配）'
                  : recallDebug.mode === 'fallback'
                    ? recallDebug.reason || '已自动回退本地检索'
                    : `向量检索 · ${recallDebug.ms}ms`;

  const entries = (items: typeof injectedHits) => items.map(hit=>
    <div class="mem-entry" key={hit.docKey}>
      <small>第 {hit.floor} 楼 · {RECALL_KIND_LABELS[hit.kind]??hit.kind}</small>
      {hit.preview}
      <small>{[hit.channels?.join(' / '), hit.vec > 0 && '向量匹配', hit.llmRank && '副模型第 ' + hit.llmRank + ' 位',
        hit.rerank !== undefined && '已重排'].filter(Boolean).join(' · ')} · 综合分 {hit.final.toFixed(2)}</small>
    </div>);
  return <div class="mem-report">
    <div class="mem-summary">
      <b>{recallDebug.outgoingChecked ? '已在请求中核对' : '本轮组装 · 未核对请求'} · 补充 {injectedRecallSet.size} 条</b>
      {recallDebug.assembledTokens && <small>上轮组装估算 · 长期档案 {recallDebug.assembledTokens.archive} · 近况 {recallDebug.assembledTokens.state} · 往事 {recallDebug.assembledTokens.recall} Token</small>}
      <small>{modeSummary}{recallDebug.recallBlock !== undefined && <> · 语义召回约 {estimateTokens(recallDebug.recallBlock)} Token</>}</small>
      {recallDebug.hits.length > 0 && <>
        <div style={{display:'flex', height: '8px', borderRadius: '4px', overflow: 'hidden'}} aria-hidden="true">
          {[injectedHits, alreadyCoveredHits, notInjectedHits].map((group,i) =>
            <span key={i} style={{flex:group.length, background:'var(--stnd-accent)', opacity:[1,0.55,0.2][i]}} />)}
        </div>
        <small>候选明细 {recallDebug.hits.length} 条 · 补充 {injectedHits.length} · 已涵盖 {alreadyCoveredHits.length} · 未选 {notInjectedHits.length}</small>
      </>}
      {recallDebug.llmExplicitNone&&<small>副模型判断本轮无需补充旧事。</small>}
    </div>
    {recallDebug.recallBlock && <details class="mem-disclosure">
      <summary>查看本轮语义召回原文</summary>
      <div style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere'}}>{recallDebug.recallBlock}</div>
    </details>}
    {injectionSnapshots.length > 0 && <details class="mem-disclosure">
      <summary>逐轮注入快照 · 最近 {injectionSnapshots.length} 轮</summary>
      <small>保存每轮实际组装的静态档案、近况、往事和动态现场。只保存在当前聊天的 IndexedDB 记录中。</small>
      {injectionSnapshots.slice().reverse().map((snapshot) => <details key={snapshot.id}>
        <summary>{new Date(snapshot.at).toLocaleString()} · 第 {snapshot.floor ?? '?'} 楼 · {snapshot.outgoingChecked ? '请求已核对' : '未核对'}</summary>
        <small>Token · 长期 {snapshot.assembledTokens.archive} · 近况 {snapshot.assembledTokens.state} · 往事 {snapshot.assembledTokens.recall} · 动态 {snapshot.assembledTokens.dynamic}</small>
        {([
          ['长期档案', snapshot.staticPrompt],
          ['归档近况', snapshot.statePrompt],
          ['本轮往事', snapshot.recallPrompt],
          ['动态现场', snapshot.dynamicPrompt],
        ] as const).map(([label, text]) => text && <details key={label}>
          <summary>{label}</summary>
          <div style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere'}}>{text}</div>
        </details>)}
      </details>)}
    </details>}
    {entries(injectedHits)}
    <details class="mem-disclosure">
      <summary>档案中已包含 · {alreadyCoveredHits.length} 条</summary>
      <small>这些内容已在本轮组装的档案提示中，无需重复。</small>{entries(alreadyCoveredHits)}
    </details>
    <details class="mem-disclosure">
      <summary>未发送的候选记忆 · {notInjectedHits.length} 条</summary>
      <small>{notInjectedHits.length?(wasTrimmedByBudget?'本轮注入内容超过 Token 预算，部分内容已裁剪。':'未入选本次补充发送的记忆。'):'本轮没有未发送的候选记忆。'}</small>
      {entries(notInjectedHits)}
    </details>
    <details class="mem-disclosure"><summary>详细检索通道与评分</summary>
        <div class="stm-mem-fold-stack">
          <small class="stn-muted">
            {modeSummary} · 参考上下文 {recallDebug.segments} 段
            {recallDebug.llmApplied && recallDebug.llmModel ? ` · 精挑模型：${recallDebug.llmModel}` : ''}
            {recallDebug.keywords.length > 0 ? ` · 识别线索：${recallDebug.keywords.join('、')}` : ''}
            {recallDebug.rerankApplied ? ' · 已执行语境重排' : ''}
            {recallDebug.reason && recallDebug.mode !== 'fallback' ? ` · ${recallDebug.reason}` : ''}
          </small>
          {recallDebug.hits.length > 0 && (
            <div class="stm-mem-lines">
              {recallDebug.hits.map((h) => {
                const stateLabel = injectedRecallSet.has(h.docKey)
                  ? (recallDebug.outgoingChecked ? '请求已核对' : '已组装')
                  : allInjectedSet.has(h.docKey)
                    ? '现场已涵盖'
                    : '候选未选';
                const scoreParts: string[] = [];
                if (typeof h.algo === 'number' && h.algo > 0) {
                  scoreParts.push(
                    `本地 ${h.algo.toFixed(2)}${h.channels && h.channels.length > 0 ? `(${h.channels.join('/')})` : ''}`,
                  );
                }
                if (h.vec > 0 || recallDebug.mode === 'vector') {
                  scoreParts.push(`向量 ${h.vec.toFixed(2)}`);
                }
                if (typeof h.rerank === 'number') {
                  scoreParts.push(`重排 ${h.rerank.toFixed(2)}`);
                }
                if (typeof h.llmRank === 'number') {
                  scoreParts.push(`LLM精选 #${h.llmRank}`);
                }
                return (
                  <div key={`dbg_${h.docKey}`} class="stm-mem-row">
                    <div class="stm-mem-row-main is-static">
                      <span class="stm-mem-floor-tag">#{h.floor}</span>
                      <Tag tone={injectedRecallSet.has(h.docKey) ? 'accent' : undefined}>{stateLabel}</Tag>
                      <span class="stm-mem-row-preview">{h.preview}</span>
                      <small class="stn-muted">
                        {scoreParts.length > 0 ? `${scoreParts.join(' · ')} → ` : ''}
                        总分 {h.final.toFixed(2)}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
    </details>
  </div>;
}

// ------------------------------------------------ 5. 记忆设置分页（喵喵大王风格收纳卡 + 胶囊代替下拉框，一屏看完） ---

function StarMemSettingsSection({openDream}: {openDream:()=>void}) {
  const { confirmText } = useMemoryQuestion();
  const templateCanClose = useRef<(() => Promise<boolean>) | null>(null);
  const filterCanClose = useRef<(() => Promise<boolean>) | null>(null);
  const [injectionTab, setInjectionTab] = useState<'budget'|'position'|'preset'>('budget');
  const [settingsPage, setSettingsPage] = useState<'injection'|'modules'|'modulesFromInjection'|null>(null);
  const [picker, setPicker] = useState<'model'|'frequency'|'recall'|'embed'|'rerank'|null>(null);
  void starMemTick.value;
  void apiLiveTick.value;
  void charsTick.value;
  void chatTick.value;

  useEffect(() => {
    void ensureApiVaultLoaded();
  }, []);

  const cfg = getStarMemConfig();
  const channels = listStarMemChannelOptions();
  const vecChannels = listStarMemVectorChannelOptions();
  const rerankChannels = listStarMemRerankChannelOptions();
  const vecBusy = starMemVectorBusy.value;
  const vecStatus = starMemVectorStatus.value;
  const vecHealth = starMemVectorHealth.value;
  const llmBusy = starMemLlmRecallBusy.value;
  const llmStatus = starMemLlmRecallStatus.value;
  const llmHealth = starMemLlmRecallHealth.value;
  const hasIndependentLlmApi = hasIndependentStarMemLlmRecallApi(cfg);
  const llmRecallModelLabel = getActiveStarMemLlmRecallModelLabel(cfg);
  const activeModelLabel = getActiveStarMemModelLabel(cfg);
  const independentSubChannels = channels.filter(c => c.isSubApi);
  const [recallApiEditor, setRecallApiEditor] = useState<ApiVaultEntry | 'new' | null>(null);
  const recallApiTrigger = useRef<HTMLButtonElement|null>(null);
  const boundRecallVault = cfg.llmRecallChannelId.startsWith('vault:') && !starMemUsesMainModel(cfg.llmRecallChannelId)
    ? findApiVaultEntry(cfg.llmRecallChannelId.slice('vault:'.length)) : undefined;
  const followAvailable = !starMemUsesMainModel(cfg.channelId);
  const followLabel = cfg.recordEngine === 'classic-summary' ? channels.find(c => c.id === cfg.channelId)?.label : activeModelLabel;
  const recallOptions = [
    { id: '', label: followAvailable ? '跟随记忆模型（' + (followLabel || '副 API') + '）' : '跟随记忆模型（需先配置副 API）', disabled: !followAvailable },
    ...independentSubChannels,
  ];
  if (boundRecallVault && !recallOptions.some(ch=>ch.id===cfg.llmRecallChannelId)) {
    recallOptions.push({ id: cfg.llmRecallChannelId, label: boundRecallVault.name + ' · ' + llmRecallModelLabel, disabled: false });
  }
  const recallSelection = recallOptions.find(ch=>ch.id===cfg.llmRecallChannelId);

  const openRecallApiEditor = (trigger: HTMLButtonElement, entry: ApiVaultEntry | 'new') => {
    recallApiTrigger.current = trigger;
    setRecallApiEditor(entry);
  };
  const closeRecallApiEditor = () => {
    setRecallApiEditor(null);
    requestAnimationFrame(()=>recallApiTrigger.current?.focus({preventScroll:true}));
  };
  const cardTarget = currentCardPolicyKey();
  const curPolicy: StarMemCardPolicy = cardTarget.key ? (cfg.cardPolicies[cardTarget.key] ?? 'inherit') : 'inherit';
  const effectiveOn = isStarMemEffectiveForCard(cfg, cardTarget.key || null);
  const preview = computeCurrentStarMemPreview();
  const hiddenCount = countStarMemHiddenFloors();
  const floorVis = getCurrentStarMemFloorVisibility();
  const seamInSet = getCurrentStarMemSeamPlacement();
  const presetPlacement = inspectActivePresetStarMem();
  const classicFloorCountInSet = cfg.recordEngine === 'classic-summary' ? countCurrentChatClassicSummaryFloors() : 0;

  const activeFilter = getActiveStarMemFilter(cfg);
  const filterPreset = currentStarMemFilterPreset();
  const filterCard = currentStarMemFilterCard();
  const [customScribeDraft, setCustomScribeDraft] = useState(cfg.customScribePrompt);
  const [classicTagDraft, setClassicTagDraft] = useState(cfg.classicSummaryTag);
  const [classicPromptDraft, setClassicPromptDraft] = useState(cfg.classicCustomPrompt);
  const [sjcPromptDraft, setSjcPromptDraft] = useState(cfg.storyClockCustomPrompt || DEFAULT_SJC_STORY_CLOCK_PROMPT);
  const customClock = sjcPromptDraft.trim() !== '' && sjcPromptDraft.trim() !== DEFAULT_SJC_STORY_CLOCK_PROMPT.trim();
  const [settingsGuideOpen, setSettingsGuideOpen] = useState(false);
  const [vecUrlDraft, setVecUrlDraft] = useState(cfg.vectorCustomUrl);
  const [siliconKeyDraft, setSiliconKeyDraft] = useState(cfg.vectorSiliconKey);
  const [vecKeyDraft, setVecKeyDraft] = useState(cfg.vectorCustomKey);
  const [vecModelDraft, setVecModelDraft] = useState(cfg.vectorCustomModel);
  const [rerankUrlDraft, setRerankUrlDraft] = useState(cfg.rerankCustomUrl);
  const [rerankKeyDraft, setRerankKeyDraft] = useState(cfg.rerankCustomKey);
  const [rerankModelDraft, setRerankModelDraft] = useState(cfg.rerankCustomModel);
  const filterSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCustomScribeDraft(cfg.customScribePrompt);
    setClassicTagDraft(cfg.classicSummaryTag);
    setClassicPromptDraft(cfg.classicCustomPrompt);
    setSjcPromptDraft(cfg.storyClockCustomPrompt || DEFAULT_SJC_STORY_CLOCK_PROMPT);
  }, [
    cfg.customScribePrompt,
    cfg.classicSummaryTag,
    cfg.classicCustomPrompt,
    cfg.storyClockCustomPrompt,
  ]);

  useEffect(() => {
    setVecUrlDraft(cfg.vectorCustomUrl);
    setSiliconKeyDraft(cfg.vectorSiliconKey);
    setVecKeyDraft(cfg.vectorCustomKey);
    setVecModelDraft(cfg.vectorCustomModel);
    setRerankUrlDraft(cfg.rerankCustomUrl);
    setRerankKeyDraft(cfg.rerankCustomKey);
    setRerankModelDraft(cfg.rerankCustomModel);
  }, [
    cfg.vectorCustomUrl,
    cfg.vectorSiliconKey,
    cfg.vectorCustomKey,
    cfg.vectorCustomModel,
    cfg.rerankCustomUrl,
    cfg.rerankCustomKey,
    cfg.rerankCustomModel,
  ]);

  useEffect(() => {
    return () => {
      if (filterSaveTimer.current) clearTimeout(filterSaveTimer.current);
    };
  }, []);

  const scheduleFilterCommit = (
    next: {
      customScribePrompt?: string;
      classicSummaryTag?: string;
      classicCustomPrompt?: string;
      storyClockCustomPrompt?: string;
    },
    immediate = false,
  ) => {
    if (filterSaveTimer.current) {
      clearTimeout(filterSaveTimer.current);
      filterSaveTimer.current = null;
    }
    const commit = () => {
      updateStarMemConfig(
        (p) => ({
          ...p,
          ...(next.customScribePrompt !== undefined ? { customScribePrompt: next.customScribePrompt } : {}),
          ...(next.classicSummaryTag !== undefined ? { classicSummaryTag: next.classicSummaryTag } : {}),
          ...(next.classicCustomPrompt !== undefined ? { classicCustomPrompt: next.classicCustomPrompt } : {}),
          ...(next.storyClockCustomPrompt !== undefined ? { storyClockCustomPrompt: next.storyClockCustomPrompt } : {}),
        }),
        { flush: true },
      );
    };
    if (immediate) commit();
    else filterSaveTimer.current = setTimeout(commit, 420);
  };

  const advExtractMeta = [
    `${cfg.maxConcurrency} 路`,
    cfg.lowReasoningEffort ? '低思考' : '',
    cfg.customScribePrompt ? '含叮嘱' : '',
    cfg.includeHiddenFloors ? '读隐藏' : '跳隐藏',
  ]
    .filter(Boolean)
    .join(' · ');

  const isClassicMode = cfg.recordEngine === 'classic-summary';
  const classicTag = normalizeClassicSummaryTag(cfg.classicSummaryTag);
  const presetHasClassicTag = useMemo(
    () => isPresetProvidingClassicSummaryTag(classicTag),
    [classicTag, starMemTick.value, chatTick.value, charsTick.value],
  );
  const classicFoldMeta = [
    `<${classicTag}>`,
    cfg.classicCustomPrompt ? '自定义指令' : presetHasClassicTag ? '预设自带' : '内置指令',
  ].join(' · ');

  const dreamMeta = cfg.autoDream
    ? `新增 ${cfg.dreamFloorInterval} 楼，闲置 ${cfg.dreamIdleMinutes} 分钟后整理`
    : '自动整理已关闭';
  const custom = ![2,5,10].includes(cfg.floorInterval);
  const manual = cfg.triggerMode === 'manual';

  const presetHasSjc = useMemo(
    () => isPresetProvidingStoryClock(),
    [starMemTick.value, chatTick.value, charsTick.value],
  );
  const sjcFoldMeta = [
    !cfg.storyClockEnabled
      ? '不注入'
      : cfg.injectionMode === 'macro-only'
        ? '仅宏调用'
        : presetHasSjc
          ? '预设自带'
          : cfg.storyClockCustomPrompt
            ? '自定义指令'
            : '自动注入',
    cfg.storyClockShowInChat ? '气泡可见' : '隐形注释',
  ].join(' · ');

  const customVecShortName = (cfg.vectorCustomModel || 'bge-m3').split('/').pop() || 'bge-m3';
  const vectorSourceShort =
    cfg.vectorChannelId === 'siliconflow'
      ? cfg.vectorSiliconKey
        ? `硅基 ${SILICONFLOW_EMBED_MODELS.find((m) => m.id === cfg.vectorSiliconModel)?.label.replace(' · 推荐', '') ?? cfg.vectorSiliconModel}`
        : '硅基流动 · 待填密钥'
      : cfg.vectorChannelId === 'st-transformers'
        ? '本地英文模型'
        : cfg.vectorChannelId === 'st-native'
          ? '酒馆原生'
          : cfg.vectorChannelId === 'custom-openai'
            ? `自定义 ${customVecShortName}`
            : '连接库向量';
  const vectorFoldMeta =
    !cfg.algoRecallEnabled && !cfg.vectorEnabled && !cfg.llmRecallEnabled
      ? '未启用'
      : !cfg.vectorEnabled && !cfg.llmRecallEnabled
        ? '五通道算法 · 免接口'
        : [
            [
              cfg.algoRecallEnabled ? '算法' : '',
              cfg.vectorEnabled ? `${vectorSourceShort}${cfg.rerankEnabled ? '+重排' : ''}` : '',
              cfg.llmRecallEnabled ? `LLM(${hasIndependentLlmApi ? llmRecallModelLabel : '待选副API'})` : '',
            ]
              .filter(Boolean)
              .join('+'),
            cfg.vectorEnabled && vecHealth === 'ok'
              ? '向量已通'
              : cfg.vectorEnabled && vecHealth === 'error'
                ? '向量异常'
                : cfg.llmRecallEnabled && llmHealth === 'ok'
                  ? 'LLM已通'
                  : '',
          ]
            .filter(Boolean)
            .join(' · ');
  const recallDebug = starMemRecallDebug.value;
  const injectedRecallCount = recallDebug
    ? recallDebug.hits.filter((h) =>
        (recallDebug.injectedRecallKeys ?? preview.semanticInjectedKeys ?? []).includes(h.docKey),
      ).length
    : 0;
  const recallDebugMeta = !recallDebug
    ? '等待对话触发'
    : injectedRecallCount > 0
      ? `已发给 AI ${injectedRecallCount} 段`
      : '本轮无需额外补充';

  const isSeamModeInSet = !isClassicMode && cfg.dynamicSplitMode !== 'merged-tail';
  const customLayout = !isClassicMode && cfg.injectionMode==='auto' && cfg.moduleLayout.enabled;
  const layoutSummary = cfg.moduleLayout.allBeforeChat ? '全部放在聊天前' : '逐项设置';
  const customCount = Object.values(cfg.moduleLayout.slots).filter(slot => slot.position!=='inherit').length;
  const allAtStart = customLayout && cfg.moduleLayout.allBeforeChat;
  const recallOverridden = customLayout && cfg.moduleLayout.slots.recall && cfg.moduleLayout.slots.recall.position!=='inherit';
  const stateSlot = resolveStarMemStateExtensionPlacement(cfg, seamInSet);
  const statePositionLabel = presetPlacement.coversState || cfg.injectionMode === 'macro-only'
    ? '近况按宏位置'
    : cfg.statePlacement === 'auto-seam' ? '近况跟随总结'
      : cfg.statePlacement === 'before-chat' ? '近况在聊天前' : '近况深度 ' + stateSlot.depth;
  const recallPositionLabel = presetPlacement.coversRecall || cfg.injectionMode === 'macro-only'
    ? '往事按宏位置' : '往事深度 ' + cfg.dynamicDepth;
  const statePositionFields = isSeamModeInSet && <>
    <div class="mem-placement-row">
      <span>近况</span>
      {presetPlacement.coversState ? <small>由预设或角色卡中的宏放置</small> :
        <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="近况的位置">
          {([['auto-seam','跟随总结'],['before-chat','聊天记录前'],['fixed-depth','固定深度']] as const).map(([value,label])=>
            <button key={value} type="button" aria-pressed={cfg.statePlacement===value}
              onClick={()=>updateStarMemConfig(p=>({...p,statePlacement:value}),{flush:true})}>{label}</button>)}
        </div>}
    </div>
    {!presetPlacement.coversState && (cfg.statePlacement==='fixed-depth' ?
      <label class="mem-depth-row">
        <span>近况深度</span>
        <StarMemNumInput min={0} max={9999} value={cfg.stateDepth} onCommit={n=>
          updateStarMemConfig(p=>({...p,stateDepth:n}),{flush:true}).stateDepth}/>
        {stateSlot.depth !== cfg.stateDepth && <small>本轮实际深度 {stateSlot.depth}</small>}
      </label> :
      <small aria-live="polite">{cfg.statePlacement==='auto-seam'
        ? seamInSet.positionSummary + '。' : 'AI 会先读近况，再读聊天记录。'}</small>)}
  </>;
  const activeInjectedTokensInSet =
    preview.staticTokens + (isSeamModeInSet || preview.placedMemory ? preview.stateTokens + preview.recallTokens : preview.dynamicTokens);
  const injectMeta = [
    customLayout ? layoutSummary : presetPlacement.enabledEntries.length > 0
      ? '预设注入点'
      : cfg.injectionMode === 'macro-only'
        ? '仅用宏'
        : isSeamModeInSet
          ? `${statePositionLabel} · ${recallPositionLabel}${cfg.injectionRole === 'user' ? '·User' : ''}`
          : `深度 ${cfg.dynamicDepth}${cfg.injectionRole === 'user' ? '·User' : ''}`,
    cfg.maxDynamicTokens > 0 ? `动态上限 ${cfg.maxDynamicTokens}` : '动态不限',
    cfg.autoHideOldFloors ? '藏旧楼' : '',
    cfg.summaryOnlyMode ? '仅剧情' : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const injectionOverview = <StarMemInjectionOverviewView
    cfg={cfg} preview={preview} placement={presetPlacement} floorVis={floorVis}
    seam={seamInSet} classicFloorCount={classicFloorCountInSet}
    presetHasClassicTag={presetHasClassicTag} presetHasSjc={presetHasSjc}
  />;
  const advancedSummaryMeta = [
    isClassicMode ? `古法 <${classicTag}>` : '五维档案',
    !isClassicMode
      ? cfg.triggerMode === 'after-next-user'
        ? '下一楼记'
        : cfg.triggerMode === 'immediate'
          ? '立刻记录'
          : '手动记录'
      : '',
    cfg.vectorEnabled && cfg.llmRecallEnabled
      ? '本地+向量+LLM三擎'
      : cfg.llmRecallEnabled
        ? '本地+LLM双擎'
        : cfg.vectorEnabled
          ? '本地+向量双擎'
          : cfg.algoRecallEnabled
            ? '本地召回已启用'
            : '仅基础注入',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {settingsGuideOpen && <MemoryWindow title="新手指南" close={()=>setSettingsGuideOpen(false)}>
        <StarMemBeginnerGuideCard
          effectiveOn={effectiveOn}
          hasContent={Boolean(starMemActiveArchive.value && hasAnyStarMemContent(starMemActiveArchive.value))}
          modelLabel={activeModelLabel}
          floorInterval={cfg.floorInterval}
          onEnableNow={() => {
            if (cardTarget.key) setCardStarMemPolicy(cardTarget.key, 'on');
            else updateStarMemConfig((p) => ({ ...p, enabled: true }), { flush: true });
          }}
          onClose={() => {
            writeStarMemGuideDismissed(true);
            setSettingsGuideOpen(false);
          }}
        />
      </MemoryWindow>}

      <section data-stn-part="card" class="stm-mem-card mem-options" data-stn-bookmark="current" aria-label="星忆常用设置">
        <div class="mem-heading"><b>记忆模型 <MemoryLesson ids={[15]} label="?" /></b>
          <button data-stn-part="icon" data-stn-action="tool" class="mem-help" type="button" onClick={()=>setSettingsGuideOpen(v=>!v)}>{settingsGuideOpen?'收起新手指南':'新手指南'}</button>
        </div>
        <button data-stn-part="field" type="button" class="mem-model" onClick={()=>setPicker('model')}>
          <span>{activeModelLabel}</span><span>›</span>
        </button>
        {picker==='model' && <MemoryWindow title="记忆模型" close={()=>setPicker(null)} lessons={[15]}>
          {isClassicMode ? (
            <div class="stm-mem-inline-bar">
              <small class="stn-muted">
                当前使用「古法同楼 &lt;{classicTag}&gt;」模式，由主模型在回复末尾直接附带摘要，无需独立提取 API。
              </small>
              <button
                type="button"
                class="stm-mem-link-btn"
                onClick={() => updateStarMemConfig((p) => ({ ...p, recordEngine: 'scribe' }), { flush: true })}
              >
                切回五维档案
              </button>
            </div>
          ) : (

            <MemoryModelPicker options={channels} value={cfg.channelId} choose={id=>{
              updateStarMemConfig(p=>({...p,channelId:id}),{flush:true});
              setPicker(null);
            }}/>
          )}
        </MemoryWindow>}
      </section>

      {!isClassicMode && <section data-stn-part="card" class="stm-mem-card mem-options mem-pace-panel">
        <div class="mem-heading"><b>每几楼总结一次？</b><MemoryLesson ids={[21]} label="▷ 看例子" /></div>
        <div data-stn-part="segments" class="stm-mem-mseg mem-interval" role="group" aria-label="总结间隔">
          {[2,5,10].map(n=><button key={n} type="button" disabled={manual} aria-pressed={cfg.floorInterval===n}
            onClick={()=>updateStarMemConfig(p=>({...p,floorInterval:n}),{flush:true})}>{n} 楼</button>)}
          <button type="button" disabled={manual} aria-pressed={custom} onClick={()=>setPicker('frequency')}>
            {custom ? cfg.floorInterval+' 楼 ✎':'自定义'}
          </button>
        </div>
        {picker==='frequency' && <MemoryWindow title="自定义总结间隔" close={()=>setPicker(null)}>
          <label class="stm-mem-field"><span>每几楼总结一次？（1–500 楼）</span>
                  <StarMemNumInput
                    min={1}
                    max={500}
                    disabled={cfg.triggerMode === 'manual'}
                    value={cfg.floorInterval}
                    onCommit={(n) => {
                      updateStarMemConfig((p) => ({ ...p, floorInterval: n }), { flush: true });
                      return getStarMemConfig().floorInterval;
                    }}
                  />

          </label>
          <button type="button" data-stn-action="primary" class="stn-btn stn-btn-primary" onClick={()=>setPicker(null)}>完成</button>
        </MemoryWindow>}
        <small>{manual ? '仅手动模式下，自动总结间隔不生效。' : cfg.floorInterval<=2
          ? '你发一句、AI 回一句，通常算 2 楼。每条有效的 AI 回复都会单独总结。'
          : cfg.floorInterval%2 ? '你和 AI 各发一条通常算 2 楼。若第 '+cfg.floorInterval+' 楼轮到你发言，星忆会按完整对话分批。'
          : '你发一句、AI 回一句算 2 楼。这样聊 '+cfg.floorInterval/2+' 轮，通常总结一次。'}</small>
        <label class="mem-heading mem-retry-limit">
          <b>失败后最多重试</b>
          <span><StarMemNumInput min={0} max={20} step={1} value={cfg.maxRecordRetries}
            title="总结请求失败后重试的次数，0 到 20 次"
            onCommit={n=>updateStarMemConfig(p=>({...p,maxRecordRetries:n}),{flush:true}).maxRecordRetries}/>次</span>
        </label>
        <small>填 0 可关闭重试。「立即记录」会逐批保存，仍失败的部分留待补记，后面的楼层继续记录。</small>
        <div class="mem-heading"><b>什么时候开始总结？</b><MemoryLesson ids={[19]} label="▷ 看动画" /></div>
                    <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="定稿确认方式">
                      {(
                        [
                          ['after-next-user', '下一楼记'],
                          ['immediate', '立刻记录'],
                          ['manual', '仅手动'],
                        ] as const
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          aria-pressed={cfg.triggerMode === val}
                          onClick={() => updateStarMemConfig((p) => ({ ...p, triggerMode: val as StarMemTriggerMode }), { flush: true })}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

        <small>{manual ? '想记的时候，去「当前存档」点「立即记录」。' : cfg.triggerMode==='immediate'
          ? <>到了总结楼层，AI 一回复完就记录。<span class="mem-warning">经常 Roll 建议选「下一楼记」，避免记下已弃用的回复。</span></>
          : '你发下一条消息后，星忆才会记录上一条回复。'}</small>
      </section>}

      <section data-stn-part="card" class="stm-mem-card mem-options">
        <div class="mem-heading"><b>生效范围 <MemoryLesson ids={[16]} label="?" /></b></div>
        <div class="mem-heading"><span>全局默认开启</span>
          <Toggle
            checked={cfg.enabled}
            onChange={(v) => updateStarMemConfig((p) => ({ ...p, enabled: v }), { flush: true })}
          />
        </div>

        {cardTarget.key && <>
          <small>当前角色卡「{cardTarget.name}」 · {effectiveOn?'已生效':'未启用'}</small>
            <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="当前角色卡启用状态">
              {(['inherit', 'on', 'off'] as const).map((pol) => (
                <button
                  key={pol}
                  type="button"
                  aria-pressed={curPolicy === pol}
                  onClick={() => setCardStarMemPolicy(cardTarget.key, pol)}
                >
                  {pol === 'inherit' ? '跟随全局' : pol === 'on' ? '开启' : '停用'}
                </button>
              ))}
            </div>

        </>}
      </section>
      <section data-stn-part="card" class="stm-mem-card mem-options">
        <b>记录方式</b>
                  <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="记忆记录方式">
                    {(
                      [
                        ['scribe', '五维档案 · 推荐'],
                        ['classic-summary', '古法同楼 <summary>'],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        title={lbl} aria-label={lbl}
                        aria-pressed={cfg.recordEngine === val}
                        onClick={() =>
                          updateStarMemConfig((p) => ({ ...p, recordEngine: val as StarMemRecordEngine }), { flush: true })
                        }
                      >
                        {lbl.split(' ')[0]}
                      </button>
                    ))}
                  </div>
        {!isClassicMode && <>
          <b>总结详略</b>
              <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="总结详细程度">
                {(
                  [
                    ['concise', '精简'],
                    ['standard', '标准'],
                    ['detailed', '详细'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={cfg.detailLevel === val}
                    onClick={() => updateStarMemConfig((p) => ({ ...p, detailLevel: val as StarMemDetailLevel }), { flush: true })}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
        </>}
                {isClassicMode ? (
                  <>
                    <div class="stm-mem-inline-bar">
                      <span class="stm-mem-field-title">旧楼去正文留摘要</span>
                      <label class="stm-mem-step-inline">
                        <span>保留最近</span>
                        <StarMemNumInput
                          min={2}
                          max={2000}
                          value={cfg.classicKeepFullFloors}
                          onCommit={(n) => {
                            updateStarMemConfig((p) => ({ ...p, classicKeepFullFloors: n }), { flush: true });
                            return getStarMemConfig().classicKeepFullFloors;
                          }}
                        />
                        <span>楼全文</span>
                      </label>
                    </div>
                    <small class="stn-muted">
                      最近 {cfg.classicKeepFullFloors} 楼发送完整原文以保持文风；更早楼层在发给 AI 时自动裁掉长篇正文、仅发 &lt;{classicTag}&gt; 摘要省上下文。
                    </small>

                    <div class="stm-mem-set-row">
                      <div class="stm-mem-set-text">
                        <span>聊天气泡内自动折叠 &lt;{classicTag}&gt;</span>
                        <small>将回复末尾的摘要收为「本楼摘要」紧凑折叠栏；预设已有显示正则折叠时自动避让</small>
                      </div>
                      <Toggle
                        checked={cfg.classicFoldInChat}
                        onChange={(v) => updateStarMemConfig((p) => ({ ...p, classicFoldInChat: v }), { flush: true })}
                      />
                    </div>

                    <small class="stn-muted">
                      {presetHasClassicTag
                        ? `已检测到当前预设自带 <${classicTag}> 指令，星忆已自动避让尾随提示词，直接接管气泡折叠、旧楼省流与时间树同步。`
                        : `古法同楼（每楼内嵌摘要）：无需配置副 API，主模型每次回复末尾会自动附带 <${classicTag}> 摘要，并零消耗同步进星忆时间树。`}
                    </small>
                  </>
                ) : null}
        <button data-stn-part="list-row" type="button" class="mem-action mem-dream-entry" onClick={openDream}>
          <div><b>睡眠记忆整理</b><small>{dreamMeta}</small></div><span>›</span>
        </button>
      </section>

      {!isClassicMode && <section data-stn-part="card" class="stm-mem-card mem-options" aria-label="模块发送">
        <MemFold title="模块发送与位置"
          open={settingsPage==='modules' || settingsPage==='modulesFromInjection'}
          onOpenChange={open=>setSettingsPage(open ? 'modules' : settingsPage==='modulesFromInjection' ? 'injection' : null)}
          popup={customLayout ? '自定义位置 · '+layoutSummary : '选择发送哪些记忆，默认沿用原布局'}>
          <div class="stm-mem-fold-stack mem-send-modules">
            <small>关闭后仍会记录，原文和档案都保留。知情边界始终生效。</small>
            <MemFold title="本轮注入预览" popup={`约 ${activeInjectedTokensInSet} Token · 查看将发给模型的内容`}>
              {injectionOverview}
            </MemFold>
            <MemoryModuleSettings cfg={cfg} placement={presetPlacement} seam={seamInSet}/>
          </div>
        </MemFold>
      </section>}

      {/* 渐进式进阶设置：完整保留现有全部进阶分组与能力，不拆两套独立模式 */}

      <section data-stn-part="card" class="stm-mem-card mem-advanced" aria-label="星忆高级设置">
        <MemFold title="进阶设置" meta={advancedSummaryMeta} defaultOpen={isClassicMode}>
          <div class="stm-mem-adv-inner">
            <MemFold popup="编辑总结、睡眠整理和召回规则，切换方案" title="提示词管理" meta="6 类指令与自定义方案" mayClose={() => templateCanClose.current?.() ?? Promise.resolve(true)}>
              <MemoryInstructions mayClose={templateCanClose} />
            </MemFold>


        {isClassicMode ? (
          <MemFold popup="设置摘要标签和主模型的尾随指令" title="古法标签与尾随指令" meta={classicFoldMeta}>
            <div class="stm-mem-fold-stack">
              <label class="stm-mem-field">
                <span>摘要闭合标签名（默认 summary，无需填尖括号）</span>
                <input
                  class="text_pole"
                  value={classicTagDraft}
                  placeholder="summary（也支持 plot_summary、摘录 等）"
                  onInput={(e) => {
                    const v = (e.currentTarget as HTMLInputElement).value;
                    setClassicTagDraft(v);
                    scheduleFilterCommit({ classicSummaryTag: v });
                  }}
                  onBlur={(e) => scheduleFilterCommit({ classicSummaryTag: (e.currentTarget as HTMLInputElement).value }, true)}
                />
              </label>

              <label class="stm-mem-field">
                <span>自定义尾随摘要指令（选填 · 留空使用内置规范）</span>
                <textarea
                  class="text_pole"
                  rows={3}
                  value={classicPromptDraft}
                  placeholder={buildDefaultClassicSummaryPrompt(classicTag)}
                  onInput={(e) => {
                    const v = (e.currentTarget as HTMLTextAreaElement).value;
                    setClassicPromptDraft(v);
                    scheduleFilterCommit({ classicCustomPrompt: v });
                  }}
                  onBlur={(e) => scheduleFilterCommit({ classicCustomPrompt: (e.currentTarget as HTMLTextAreaElement).value }, true)}
                />
                <small class="stn-muted">
                  注：留空时若检测到当前激活预设已包含 &lt;{classicTag}&gt; 指令将自动避让；填写自定义指令后则始终按自定义内容在 @Depth 0 注入。
                </small>
              </label>
            </div>
          </MemFold>
        ) : (
          <>
        <b class="mem-group-title">写入档案</b>
              <MemFold popup="选择要跳过的标签、状态栏或小剧场" title="正文清洗与过滤"
                meta="只影响星忆读取的内容，不改聊天原文。" mayClose={() => filterCanClose.current?.() ?? Promise.resolve(true)}>
                <StarMemFilterEditor key={JSON.stringify([activeFilter.id, filterPreset.key, filterCard.key])} card={filterCard} cfg={cfg} active={activeFilter}
                  preset={filterPreset} mayClose={filterCanClose} />
              </MemFold>

        <MemFold popup="常驻叮嘱、隐藏楼层、多人同时提取" title="提取叮嘱与并发" meta={advExtractMeta}>
          <div class="stm-mem-fold-stack">
            <label class="stm-mem-field">
              <span>提取叮嘱（选填）</span>
              <textarea class="text_pole" rows={3} value={customScribeDraft}
                placeholder="每次总结都要提醒 AI 注意什么？"
                onInput={e=>{
                  const value = e.currentTarget.value;
                  setCustomScribeDraft(value);
                  scheduleFilterCommit({ customScribePrompt: value });
                }}
                onBlur={e=>scheduleFilterCommit({ customScribePrompt:e.currentTarget.value },true)}
              />
              <small>这里和「提示词管理」里的「五维档案总结」使用同一份叮嘱。</small>
            </label>

            <div class="stm-mem-field">
              <span>四人以上同场并发数（推荐 2 路）</span>
              <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="并发分片上限">
                {([1, 2, 3, 4] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={cfg.maxConcurrency === n}
                    onClick={() => updateStarMemConfig((p) => ({ ...p, maxConcurrency: n }), { flush: true })}
                  >
                    {n} 路
                  </button>
                ))}
              </div>
            </div>

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>压低副模型思考开销（推荐）</span>
                <small>向提取接口附加低推理强度参数（reasoning_effort: low），加快推理模型总结速度并节省额度；不支持该参数的接口自动无感回退</small>
              </div>
              <Toggle
                checked={cfg.lowReasoningEffort}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, lowReasoningEffort: v }), { flush: true })}
              />
            </div>

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>读取已被其他插件隐藏的历史对话楼层</span>
                <small>自动包含曾被小白X、柏宝书隐藏过的早期楼层（已排除的楼层仍跳过）</small>
              </div>
              <Toggle
                checked={cfg.includeHiddenFloors}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, includeHiddenFloors: v }), { flush: true })}
              />
            </div>

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>自动过滤高频套话</span>
                <small>入档前自动剔除「空气仿佛凝固」等常见模板套话，避免干扰正文文风</small>
              </div>
              <Toggle
                checked={cfg.sanitizeCliches}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, sanitizeCliches: v }), { flush: true })}
              />
            </div>
          </div>
        </MemFold>
          </>
        )}



        <MemFold popup="剧情时间、聊天时间条与高级用法" title="故事时间戳" meta={sjcFoldMeta}>
          <div class="mem-clock">
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text"><b>记录故事时间</b>
                <small>让 AI 在回复开头、结尾和中途跳时处写下剧情时间。星忆据此校准当前日期与时间树。</small>
              </div>
              <Toggle checked={cfg.storyClockEnabled} onChange={v=>updateStarMemConfig(p=>({...p,storyClockEnabled:v}),{flush:true})}/>
            </div>
            <p class="mem-warning">状态栏或摘要没有持续记录日期和时刻？建议保持开启，尤其是自动隐藏旧楼时。</p>
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text"><b>在聊天中显示时间条</b>
                <small>关掉只会隐藏时间条，星忆仍能读取时间标记。</small>
              </div>
              <Toggle checked={cfg.storyClockShowInChat} onChange={v=>{
                updateStarMemConfig(p=>({...p,storyClockShowInChat:v}),{flush:true});setTimeout(()=>refreshStoryClockDisplay(),20);
              }}/>
            </div>
            {cfg.storyClockShowInChat&&<div class="mem-clockline">✦　示例 · 6 月 9 日 · 周二 · 07:30　✦</div>}
            <p class="mem-warning">{cfg.injectionMode==='macro-only'?'你选了「只用宏」。请在预设里加入下方时间宏，否则时间指令不会自动发送。':presetHasSjc?'检测到预设已有时间标记，星忆会避开重复注入。':'预设已有同类时间标记时会自动避让。只用宏时，请在预设里加入时间宏。'}</p>
            <details class="mem-disclosure" open={cfg.injectionMode==='macro-only'}>
              <summary>高级用法 · 时间标记与宏</summary>
              <p>正文前后用 <code>SJC-start</code> 和 <code>SJC-end</code>，跨天或跳时处用 <code>SJC-mid</code>。星忆检测到预设已有 <code>&lt;time-tracking&gt;</code> 或同类标记时，会避开重复注入。</p>
              <p>时间条支持 SJC、SDC、QQJ 等标记。已有正则美化时会自动避让。普通文字状态栏不一定能被识别。</p>
              <div class="mem-heading"><code>{'{{starmem_clock}}'}</code><CopyMemoryText text="{{starmem_clock}}" label="复制宏"/></div>
            </details>
            <div class="mem-heading"><b>时间戳提示词</b><CopyMemoryText text={sjcPromptDraft||DEFAULT_SJC_STORY_CLOCK_PROMPT} label="复制当前提示词"/></div>
            <textarea class="text_pole" rows={5} maxLength={MEMORY_TEMPLATE_LIMIT} value={sjcPromptDraft} aria-label="时间戳提示词"
              placeholder="留空恢复内置模板"
              onInput={e=>{const v=e.currentTarget.value;setSjcPromptDraft(v);scheduleFilterCommit({storyClockCustomPrompt:v===DEFAULT_SJC_STORY_CLOCK_PROMPT?"":v})}}
              onBlur={e=>{
                const value=e.currentTarget.value.trim();
                if(!value)setSjcPromptDraft(DEFAULT_SJC_STORY_CLOCK_PROMPT);
                scheduleFilterCommit({storyClockCustomPrompt:value===DEFAULT_SJC_STORY_CLOCK_PROMPT.trim()?'':value},true);
              }}/>
            <div class="mem-heading">
              <small>{customClock?'自定义模板':'内置模板'} · 直接编辑，自动保存</small>
              <button data-stn-intent="reset" data-stn-action="text" type="button" class="mem-help" disabled={!customClock} onClick={async()=>{
                if(!await confirmText('恢复内置时间戳提示词？', '这会替换当前正在使用的时间戳提示词。', '恢复内置', true, 'reset'))return;
                setSjcPromptDraft(DEFAULT_SJC_STORY_CLOCK_PROMPT);scheduleFilterCommit({storyClockCustomPrompt:''},true);
              }}>恢复内置</button>
            </div>
            {customClock&&<p class="mem-warning">请保留起止标记和日期、星期、时刻字段，方便星忆读取。</p>}
          </div>
        </MemFold>

        <b class="mem-group-title">生成回复前</b>
        <MemFold popup="生成正文前，找回与本轮对话有关的记忆" title="记忆召回" meta={vectorFoldMeta}>
          <div class="stm-mem-fold-stack">
            {!isClassicMode && !cfg.moduleSend.recall
              ? <small class="mem-warning">「模块发送与位置」已关闭本轮相关往事。下方设置会保留，重新开启后生效。</small>
              : cfg.algoRecallEnabled && <small class="stn-muted">长期记忆本地召回默认已可用，无需配置向量 API。</small>}
            <small class="stn-muted">隐藏旧楼能节省 Token。生成正文前，星忆会从已记录的记忆中找出相关内容，补充给 AI。</small>
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>本地混合召回 · 默认开启</span>
                <small>
                  按人物与别称、关键词和上下文检索，无需额外 API。使用 BM25F、叙事概念槽、共现关联和近两轮指代消解。
                </small>
              </div>
              <Toggle
                checked={cfg.algoRecallEnabled}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, algoRecallEnabled: v }), { flush: true })}
              />
            </div>

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>LLM 召回 · 独立副模型</span>
                <small>
                  副模型阅读候选记忆，按当前话题挑选。无需向量 API，也可以和向量检索一起用。每次筛选会额外请求副模型。
                </small>
              </div>
              <Toggle
                checked={cfg.llmRecallEnabled}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, llmRecallEnabled: v }), { flush: true })}
              />
            </div>

            {cfg.llmRecallEnabled && (
              <div data-stn-part="card" class="stm-mem-card is-compact-box">
                <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>按需精挑</b>
                  <small>本地或向量已明确命中时省去副模型调用。追问历史、候选接近时继续精挑。</small>
                </div><Toggle title="按需精挑" checked={!!cfg.conditionalRecall} onChange={v=>updateStarMemConfig(p=>({...p,conditionalRecall:v}),{flush:true})}/></div>
                <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>Decisions 评分协议</b>
                  <small>只为支持 Decisions 的连接开启。按相关度给候选打分。普通酒馆需要可直连的地址和凭据。</small>
                </div><Toggle title="Decisions 评分协议" checked={!!cfg.decisionsRecall} onChange={v=>updateStarMemConfig(p=>({...p,decisionsRecall:v}),{flush:true})}/></div>
                <div class="stm-mem-fold-stack">
                  <div class="stm-mem-field">
                    <div class="stm-mem-card-head">
                      <span>LLM 召回连接</span>
                      <button data-stn-intent="create" type="button" class="stm-mem-link-btn"
                        onClick={e=>openRecallApiEditor(e.currentTarget,'new')}>新建副 API</button>
                    </div>
                    {recallApiEditor !== null && <ApiV5Editor searchable mode="cc" purpose="director"
                      initial={recallApiEditor==='new'?undefined:recallApiEditor}
                      onClose={closeRecallApiEditor}
                      onSaved={entry=>{
                        const id = 'vault:'+entry.id;
                        if (starMemUsesMainModel(id)) throw new Error('已存入连接库，但这条连接不能用于星忆召回。');
                        updateStarMemConfig(p=>({...p,llmRecallChannelId:id}),{flush:true});
                      }}/>}
                    <button data-stn-part="field" type="button" class="mem-model" onClick={()=>setPicker('recall')}>
                      <span>{recallSelection?.label || '原连接已失效，请重新选择'}</span><MemoryIcon name="right"/>
                    </button>
                    {picker==='recall' && <MemoryWindow title="LLM 召回连接" close={()=>setPicker(null)}>
                      <MemoryModelPicker options={recallOptions} value={cfg.llmRecallChannelId} choose={id=>{
                        updateStarMemConfig(p=>({...p,llmRecallChannelId:id}),{flush:true});
                        setPicker(null);
                      }}/>
                    </MemoryWindow>}
                    <div class="mem-heading">
                      {boundRecallVault && <button type="button" class="stm-mem-link-btn"
                        onClick={e=>openRecallApiEditor(e.currentTarget,boundRecallVault)}>编辑当前连接</button>}
                    </div>
                    {!hasIndependentLlmApi ? (
                      <small class="stm-mem-ctrl-sub is-err">
                        召回需要独立的副 API。请选择已有连接，或点「新建副 API」。
                      </small>
                    ) : (
                      <small class="stn-muted">
                        正在用的召回模型：{llmRecallModelLabel}
                        {cfg.vectorEnabled ? ' · 已与下方语义向量组成「本地 + 向量检索 + LLM 筛选」三擎混用' : ' · 当前为免向量「本地初筛 + LLM 精挑」模式'}
                      </small>
                    )}
                  </div>

                  <div class="stm-mem-form-row">
                    <label class="stm-mem-field">
                      <span>提交给副模型的候选记忆上限（16~200 条，推荐 60）</span>
                      <StarMemNumInput
                        min={16}
                        max={200}
                        value={cfg.llmRecallCandidateLimit}
                        onCommit={(n) => {
                          updateStarMemConfig((p) => ({ ...p, llmRecallCandidateLimit: n }), { flush: true });
                          return getStarMemConfig().llmRecallCandidateLimit;
                        }}
                      />
                    </label>
                    <div class="stm-mem-field">
                      <span>连通性与延迟实测</span>
                      <div class="stm-mem-form-acts">
                        <button
                          type="button"
                          class="stn-btn stn-btn-small"
                          disabled={llmBusy || !hasIndependentLlmApi}
                          onClick={() => { void testStarMemLlmRecallNow(); }}
                        >
                          {llmBusy ? '测试中…' : '测试 LLM 召回'}
                        </button>
                      </div>
                    </div>
                  </div>
                  {llmStatus && (
                    <small class={`stm-mem-ctrl-sub ${llmHealth === 'error' ? 'is-err' : ''}`}>
                      {llmStatus}
                    </small>
                  )}
                  <small class="stn-muted">
                    档案条数不超过上限时，整份目录一次给全并按楼层固定顺序，支持缓存的接口会更省；超过上限时按早中近三段时间、在场角色和进行中伏笔分层抽样。每 10 条大约多 600~1000 输入 Token。
                  </small>
                </div>
              </div>
            )}

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>可选增强：叠加外部语义向量与重排（Embedding）</span>
                <small>非必需依赖；接入硅基流动或自定义向量模型可进一步增强跨措辞隐喻检索，超时或异常时自动由本地召回兜底</small>
              </div>
              <Toggle
                checked={cfg.vectorEnabled}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, vectorEnabled: v }), { flush: true })}
              />
            </div>

            {cfg.vectorEnabled && (
              <>
                <div class="stm-mem-field">
                  <span>向量来源</span>
                  <button data-stn-part="field" type="button" class="mem-model" onClick={()=>setPicker('embed')}>
                    <span>{vecChannels.find(c=>c.id===cfg.vectorChannelId)?.label || '重新选择'}</span><MemoryIcon name="right"/>
                  </button>
                  {picker==='embed' && <MemoryWindow title="向量来源" close={()=>setPicker(null)}>
                    <MemoryModelPicker mode="embed" options={vecChannels} value={cfg.vectorChannelId} choose={id=>{
                      updateStarMemConfig(p=>({...p,vectorChannelId:id}),{flush:true});
                      setPicker(null);
                    }}/>
                  </MemoryWindow>}
                </div>

                {cfg.vectorChannelId === 'siliconflow' && (
                  <div class="stm-mem-fold-stack">
                    <div class="stm-mem-field">
                      <span>硅基流动 API Key</span>
                      <div class="stm-mem-keyrow">
                        <input
                          class="text_pole"
                          type="password"
                          value={siliconKeyDraft}
                          placeholder="sk-...（硅基流动密钥，bge-m3 免费）"
                          onInput={(e) => setSiliconKeyDraft((e.currentTarget as HTMLInputElement).value)}
                          onBlur={(e) => {
                            const v = (e.currentTarget as HTMLInputElement).value.trim();
                            if (v !== cfg.vectorSiliconKey) updateStarMemConfig((p) => ({ ...p, vectorSiliconKey: v }), { flush: true });
                          }}
                        />
                        <button
                          type="button"
                          data-stn-action="primary" class="stn-btn stn-btn-small stn-btn-primary"
                          disabled={vecBusy || !siliconKeyDraft.trim()}
                          onClick={() => {
                            const v = siliconKeyDraft.trim();
                            if (v !== getStarMemConfig().vectorSiliconKey) {
                              updateStarMemConfig((p) => ({ ...p, vectorSiliconKey: v }), { flush: true });
                            }
                            void testStarMemVectorConnectionNow();
                          }}
                        >
                          {vecBusy ? '测试中…' : '测试'}
                        </button>
                      </div>
                      <small class="stn-muted">自动识别国内站与国际站密钥，向量与重排共用同一密钥</small>
                    </div>
                    <div class="stm-mem-field">
                      <span>向量模型</span>
                      <div data-stn-part="segments" class="stm-mem-mseg is-grid" role="group" aria-label="硅基流动向量模型">
                        {SILICONFLOW_EMBED_MODELS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            aria-pressed={cfg.vectorSiliconModel === m.id}
                            onClick={() => updateStarMemConfig((p) => ({ ...p, vectorSiliconModel: m.id }), { flush: true })}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {cfg.vectorChannelId === 'custom-openai' && (
                  <div class="stm-mem-fold-stack">
                    <label class="stm-mem-field">
                      <span>接口地址 Base URL（自动拼接 /embeddings）</span>
                      <input
                        class="text_pole"
                        value={vecUrlDraft}
                        placeholder="如：https://api.siliconflow.cn/v1"
                        onInput={(e) => setVecUrlDraft((e.currentTarget as HTMLInputElement).value)}
                        onBlur={(e) =>
                          updateStarMemConfig((p) => ({ ...p, vectorCustomUrl: (e.currentTarget as HTMLInputElement).value }), {
                            flush: true,
                          })
                        }
                      />
                    </label>
                    <div class="stm-mem-form-row">
                      <label class="stm-mem-field">
                        <span>API Key</span>
                        <input
                          class="text_pole"
                          type="password"
                          value={vecKeyDraft}
                          placeholder="sk-..."
                          onInput={(e) => setVecKeyDraft((e.currentTarget as HTMLInputElement).value)}
                          onBlur={(e) =>
                            updateStarMemConfig(
                              (p) => ({ ...p, vectorCustomKey: (e.currentTarget as HTMLInputElement).value }),
                              { flush: true },
                            )
                          }
                        />
                      </label>
                      <label class="stm-mem-field">
                        <span>向量模型名</span>
                        <input
                          class="text_pole"
                          value={vecModelDraft}
                          placeholder="BAAI/bge-m3"
                          onInput={(e) => setVecModelDraft((e.currentTarget as HTMLInputElement).value)}
                          onBlur={(e) =>
                            updateStarMemConfig(
                              (p) => ({ ...p, vectorCustomModel: (e.currentTarget as HTMLInputElement).value }),
                              { flush: true },
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}

                <div class={`stm-mem-vstatus is-${vecBusy ? 'busy' : vecHealth}`} role="status">
                  <span class="stm-mem-vstatus-dot" aria-hidden="true" />
                  <span class="stm-mem-vstatus-text">
                    {vecStatus ||
                      (cfg.vectorChannelId === 'siliconflow' && !cfg.vectorSiliconKey
                        ? '请填写 API Key 后点击「测试」'
                        : '尚未测试连接')}
                  </span>
                  <span class="stm-mem-vstatus-acts">
                    {vecBusy ? (
                      <button type="button" class="stm-mem-link-btn" onClick={abortStarMemVectorSync}>
                        暂停
                      </button>
                    ) : (
                      <>
                        {cfg.vectorChannelId !== 'siliconflow' && (
                          <button
                            type="button"
                            class="stm-mem-link-btn"
                            onClick={() => void testStarMemVectorConnectionNow()}
                          >
                            测试
                          </button>
                        )}
                        <button
                          type="button"
                          class="stm-mem-link-btn"
                          disabled={!currentStarMemChatKey()}
                          onClick={() => void rebuildCurrentStarMemVectorsNow()}
                        >
                          重建索引
                        </button>
                      </>
                    )}
                  </span>
                </div>

                <div class="stm-mem-set-row">
                  <div class="stm-mem-set-text">
                    <span>启用重排精筛（Rerank · 推荐）</span>
                    <small>结合当前对话语境对初筛候选二次排序，过滤字面相似但语境无关的条目</small>
                  </div>
                  <Toggle
                    checked={cfg.rerankEnabled}
                    onChange={(v) => updateStarMemConfig((p) => ({ ...p, rerankEnabled: v }), { flush: true })}
                  />
                </div>

                {cfg.rerankEnabled && (
                  <div class="stm-mem-fold-stack">
                    <div class="stm-mem-field">
                      <span>重排来源</span>
                      <button data-stn-part="field" type="button" class="mem-model" onClick={()=>setPicker('rerank')}>
                        <span>{rerankChannels.find(c=>c.id===cfg.rerankChannelId)?.label || '重新选择'}</span><MemoryIcon name="right"/>
                      </button>
                      {picker==='rerank' && <MemoryWindow title="重排来源" close={()=>setPicker(null)}>
                        <MemoryModelPicker mode="rerank" options={rerankChannels} value={cfg.rerankChannelId} choose={id=>{
                          updateStarMemConfig(p=>({...p,rerankChannelId:id}),{flush:true});
                          setPicker(null);
                        }}/>
                      </MemoryWindow>}
                    </div>
                    {cfg.rerankChannelId === 'siliconflow' && (
                      <div class="stm-mem-field">
                        <span>重排模型</span>
                        <div data-stn-part="segments" class="stm-mem-mseg is-grid" role="group" aria-label="硅基流动重排模型">
                          {SILICONFLOW_RERANK_MODELS.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              aria-pressed={cfg.rerankSiliconModel === m.id}
                              onClick={() => updateStarMemConfig((p) => ({ ...p, rerankSiliconModel: m.id }), { flush: true })}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {cfg.rerankChannelId === 'custom-rerank' && (
                      <>
                        <label class="stm-mem-field">
                          <span>重排接口地址（留空则共用自定义向量地址）</span>
                          <input
                            class="text_pole"
                            value={rerankUrlDraft}
                            placeholder={vecUrlDraft || '如：https://api.siliconflow.cn/v1'}
                            onInput={(e) => setRerankUrlDraft((e.currentTarget as HTMLInputElement).value)}
                            onBlur={(e) =>
                              updateStarMemConfig(
                                (p) => ({ ...p, rerankCustomUrl: (e.currentTarget as HTMLInputElement).value }),
                                { flush: true },
                              )
                            }
                          />
                        </label>
                        <div class="stm-mem-form-row">
                          <label class="stm-mem-field">
                            <span>重排 API Key（留空共用）</span>
                            <input
                              class="text_pole"
                              type="password"
                              value={rerankKeyDraft}
                              placeholder={vecKeyDraft ? '默认共用自定义向量 Key' : 'sk-...'}
                              onInput={(e) => setRerankKeyDraft((e.currentTarget as HTMLInputElement).value)}
                              onBlur={(e) =>
                                updateStarMemConfig(
                                  (p) => ({ ...p, rerankCustomKey: (e.currentTarget as HTMLInputElement).value }),
                                  { flush: true },
                                )
                              }
                            />
                          </label>
                          <label class="stm-mem-field">
                            <span>重排模型名</span>
                            <input
                              class="text_pole"
                              value={rerankModelDraft}
                              placeholder="BAAI/bge-reranker-v2-m3"
                              onInput={(e) => setRerankModelDraft((e.currentTarget as HTMLInputElement).value)}
                              onBlur={(e) =>
                                updateStarMemConfig(
                                  (p) => ({ ...p, rerankCustomModel: (e.currentTarget as HTMLInputElement).value }),
                                  { flush: true },
                                )
                              }
                            />
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </>
            )}

            {(cfg.algoRecallEnabled || cfg.llmRecallEnabled || cfg.vectorEnabled) && (
              <>
                <MemFold
                  title="召回细节"
                  meta={`门槛 ${cfg.vectorMinScore} · ${cfg.vectorRecallTopK} 条${cfg.vectorEnabled ? ` · ${cfg.vectorTimeoutMs / 1000} 秒` : ''}`}
                >
                  <div class="stm-mem-fold-stack">
                    {cfg.vectorEnabled && (
                    <div class="stm-mem-set-row">
                      <div class="stm-mem-set-text">
                        <span>外部向量额外检索旧楼原文</span>
                        <small>默认关闭。本地算法始终只从整理好的档案里找；开启后仅由语义向量额外找回历史原话（状态栏会先剥掉，原话最多占召回名额的三分之一）。当前对话照常发送。</small>
                      </div>
                      <Toggle
                        checked={cfg.vectorIndexRawText}
                        onChange={(v) => updateStarMemConfig((p) => ({ ...p, vectorIndexRawText: v }), { flush: true })}
                      />
                    </div>
                    )}
                    {cfg.vectorEnabled && cfg.vectorIndexRawText && (
                      <div class="stm-mem-field">
                        <span>原文切片无法推断当时在场人物时的隔离策略</span>
                        <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="未知在场原话策略">
                          {(
                            [
                              ['strict', '严格防开天眼 · 推荐'],
                              ['permissive', '宽松保留原话'],
                            ] as const
                          ).map(([val, lbl]) => (
                            <button
                              key={val}
                              type="button"
                              aria-pressed={cfg.rawUnknownPresencePolicy === val}
                              onClick={() =>
                                updateStarMemConfig(
                                  (p) => ({ ...p, rawUnknownPresencePolicy: val as StarMemRawUnknownPresencePolicy }),
                                  { flush: true },
                                )
                              }
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        <small class="stn-muted">
                          严格模式下，无法确认当时谁在场的原文切片仅对发言者本人或纯旁白场景可见，防止未确认在场角色读到私密场景。
                        </small>
                      </div>
                    )}
                    {cfg.vectorEnabled && (
                      <div class="stm-mem-set-row">
                        <div class="stm-mem-set-text">
                          <span>发送前由副模型扩展检索词</span>
                          <small>提升隐含线索召回率，但每次发送会增加一次副模型请求与数秒等待；需配置独立副 API</small>
                        </div>
                        <Toggle
                          checked={cfg.vectorQueryRewrite}
                          onChange={(v) => updateStarMemConfig((p) => ({ ...p, vectorQueryRewrite: v }), { flush: true })}
                        />
                      </div>
                    )}
                    <div class="stm-mem-form-row">
                      <label class="stm-mem-field">
                        <span>相关性门槛（0.1~0.9）</span>
                        <StarMemNumInput
                          min={0.1}
                          max={0.9}
                          step={0.02}
                          value={cfg.vectorMinScore}
                          onCommit={(n) => {
                            updateStarMemConfig((p) => ({ ...p, vectorMinScore: n }), { flush: true });
                            return getStarMemConfig().vectorMinScore;
                          }}
                        />
                      </label>
                      <label class="stm-mem-field">
                        <span>常规召回条数（0~64）</span>
                        <StarMemNumInput
                          min={0}
                          max={64}
                          value={cfg.vectorRecallTopK}
                          onCommit={(n) => {
                            updateStarMemConfig((p) => ({ ...p, vectorRecallTopK: n }), { flush: true });
                            return getStarMemConfig().vectorRecallTopK;
                          }}
                        />
                      </label>
                      {cfg.vectorEnabled && (
                        <label class="stm-mem-field">
                          <span>最长等待（秒）</span>
                          <StarMemNumInput
                            min={1}
                            max={15}
                            step={0.5}
                            value={cfg.vectorTimeoutMs / 1000}
                            onCommit={(n) => {
                              updateStarMemConfig(
                                (p) => ({ ...p, vectorTimeoutMs: Math.round(n * 1000) }),
                                { flush: true },
                              );
                              return getStarMemConfig().vectorTimeoutMs / 1000;
                            }}
                          />
                        </label>
                      )}
                    </div>
                    <div class="stm-mem-set-row">
                      <div class="stm-mem-set-text">
                        <span>追问往事时扩大召回</span>
                        <small>问「一共几次」「分别是什么」时，常规条数临时翻倍，最多扩至 24 条。仍受预算和知情范围限制。</small>
                      </div>
                      <Toggle checked={cfg.expandHistory} onChange={v=>updateStarMemConfig(p=>({...p,expandHistory:v}),{flush:true})}/>
                    </div>
                    {cfg.vectorRecallTopK > 12 && cfg.maxDynamicTokens > 0 && cfg.maxDynamicTokens <= 1500 && (
                      <small class="stn-muted">
                        提示：当前最多召回设为 {cfg.vectorRecallTopK} 条，若希望高条数全部注入不被预算裁剪，可在下方「省流与注入设置」同步调高「动态记忆上限」（或填 0 不限）。
                      </small>
                    )}
                  </div>
                </MemFold>

                <MemFold title="本轮召回明细" meta={recallDebugMeta} popup="哪些发给了 AI，哪些没发？">
                  <StarMemRecallSummaryView recallDebug={recallDebug} />
                </MemFold>
              </>
            )}
          </div>
        </MemFold>

        <MemFold popup={injectMeta} title="省流与注入设置"
          open={settingsPage==='injection'} onOpenChange={open=>setSettingsPage(open ? 'injection' : null)}>
          <div class="stm-mem-fold-stack mem-inject-panel">
            <div data-stn-part="segments" class="stm-mem-mseg mem-inject-nav" role="group" aria-label="省流与注入分区">
              {([['budget','省流'],['position','发送位置'],['preset','预设与宏']] as const).map(([key,label])=>
                <button type="button" key={key} aria-pressed={injectionTab===key} onClick={()=>setInjectionTab(key)}>{label}</button>)}
            </div>
            {injectionTab==='budget' && <>
              <div class="mem-budget-summary">
                <span>本轮记忆预估</span>
                <b>{activeInjectedTokensInSet.toLocaleString()} <small>Token</small></b>
                <small>长期记忆 {preview.staticTokens} · 近况与往事 {activeInjectedTokensInSet-preview.staticTokens}
                  {preview.trimmedByBudget ? ' · 已按预算精简' : ''}</small>
              </div>
              <div class="stm-mem-form-row is-num-grid">
              <label class="stm-mem-field">
                <span>每人亲历（2~24 条）</span>
                <StarMemNumInput
                  min={2}
                  max={24}
                  value={cfg.maxMemoriesPerChar}
                  onCommit={(n) => {
                    updateStarMemConfig((p) => ({ ...p, maxMemoriesPerChar: n }), { flush: true });
                    return getStarMemConfig().maxMemoriesPerChar;
                  }}
                />
              </label>
              <label class="stm-mem-field">
                <span>动态记忆上限（Token）</span>
                <StarMemNumInput
                  min={0}
                  max={20000}
                  step={100}
                  value={cfg.maxDynamicTokens}
                  onCommit={(n) => {
                    updateStarMemConfig(
                      (p) => ({ ...p, maxDynamicTokens: n === 0 ? 0 : n }),
                      { flush: true },
                    );
                    return getStarMemConfig().maxDynamicTokens;
                  }}
                />
              </label>
              </div>
              <InjectionLimits />
              <b class="mem-group-title">聊天原文</b>
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>
                  自动隐藏已总结的旧消息{' '}
                  {hiddenCount > 0 && <Tag tone="accent">已隐藏 {hiddenCount} 楼</Tag>}
                </span>
                <small>
                  {isClassicMode
                    ? '古法模式已自带「旧楼去正文留摘要」省流，一般无需再开此项；仅在百楼以上长对话想把极早期摘要楼层也隐藏时开启'
                    : '只隐藏星忆已记录的旧消息，关闭后自动恢复。手动隐藏的消息保持不变。'}
                </small>
              </div>
              <Toggle
                checked={cfg.autoHideOldFloors}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, autoHideOldFloors: v }), { flush: true })}
              />
            </div>

            {cfg.autoHideOldFloors && (
              <label class="stm-mem-field">
                <span>保留最近几楼原文（2~2000）</span>
                <StarMemNumInput
                  min={2}
                  max={2000}
                  value={cfg.keepVisibleFloors}
                  onCommit={(n) => {
                    updateStarMemConfig((p) => ({ ...p, keepVisibleFloors: n }), { flush: true });
                    return getStarMemConfig().keepVisibleFloors;
                  }}
                />
                <div class="stm-mem-vis-hint">
                  <strong>{floorVis.headline}</strong>
                  {floorVis.note && <span>{floorVis.note}</span>}
                </div>
              </label>
            )}

              <b class="mem-group-title">记忆内容</b>
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>仅剧情与伏笔</span>
                <small>不注入舞台与人物状态面板，仅注入时间线、知情边界、伏笔与往事召回</small>
              </div>
              <Toggle
                checked={cfg.summaryOnlyMode}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, summaryOnlyMode: v }), { flush: true })}
              />
            </div>

            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>只读联动 Horae</span>
                <small>跟随当前聊天读取事件，不写入存档。Horae 自行发送时间线时，星忆跳过 Horae 事件。关闭对方的时间线发送后由星忆使用。</small>
              </div>
              <Toggle checked={cfg.horaeLive} onChange={v => updateStarMemConfig(p => ({ ...p, horaeLive: v }), { flush: true })} />
            </div>
            <div class="stm-mem-set-row">
              <div class="stm-mem-set-text">
                <span>分批更新长期记忆</span>
                <small>让早期纪要在多轮对话间保持不变，便于模型复用缓存。</small>
              </div>
              <Toggle
                checked={cfg.enableStaticEpoch}
                onChange={(v) => updateStarMemConfig((p) => ({ ...p, enableStaticEpoch: v }), { flush: true })}
              />
            </div>
              {cfg.enableStaticEpoch && <>
              <label class="stm-mem-field">
                <span>每隔几楼更新长期记忆（6~40）</span>
                <StarMemNumInput
                  min={6}
                  max={40}
                  disabled={!cfg.enableStaticEpoch}
                  value={cfg.epochSize}
                  onCommit={(n) => {
                    updateStarMemConfig((p) => ({ ...p, epochSize: n }), { flush: true });
                    return getStarMemConfig().epochSize;
                  }}
                />
              </label>
              </>}
            </>}
            {injectionTab==='position' && <>
              <div class="stm-mem-field">
                <div class="mem-heading">
                  <b>发送方式</b>
                  {!isClassicMode && <button data-stn-part="icon" type="button" data-stn-action="tool" class="mem-help mem-routing-link"
                    onClick={()=>setSettingsPage('modulesFromInjection')}>模块发送与位置<MemoryIcon name="right"/></button>}
                </div>
              <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="提示词放置方式">
                {(
                  [
                    ['auto', '自动注入 · 推荐'],
                    ['macro-only', '仅用预设宏'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={cfg.injectionMode === val}
                    onClick={() => updateStarMemConfig((p) => ({ ...p, injectionMode: val as StarMemInjectionMode }), { flush: true })}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
              {cfg.injectionMode==='macro-only' ? <div class="mem-summary">
                <b>位置由预设或角色卡决定</b>
                <small>自定义位置和自动注入已暂停。没有对应宏的内容不会发送。</small>
                <button data-stn-action="text" type="button" class="mem-help" onClick={()=>setInjectionTab('preset')}>查看预设与宏 ›</button>
              </div> : <>
                {customLayout && (allAtStart || customCount>0) && <small>{allAtStart
                  ? '已在「模块发送与位置」统一放到聊天记录前。'
                  : customCount+' 项已单独设置位置，其余沿用下方设置。'}</small>}
                {(presetPlacement.coversState || presetPlacement.coversRecall || presetPlacement.coversStatic) &&
                  <small>预设或角色卡已放置的内容按宏位置发送，星忆会跳过这些内容。</small>}
                {!allAtStart && <div class="stm-mem-field mem-placement">
                  {!isClassicMode && <>
                    <b>近况和往事怎么放？<small>（归档快照与本轮召回）</small></b>
                    <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="近况和往事怎么放？">
                      {([['auto-seam','分开放 · 推荐'],['merged-tail','合在一起放']] as const).map(([val,lbl])=>
                        <button key={val} type="button" aria-pressed={cfg.dynamicSplitMode===val}
                          onClick={()=>updateStarMemConfig(p=>({...p,dynamicSplitMode:val}),{flush:true})}>{lbl}</button>)}
                    </div>
                  </>}
                  {statePositionFields}
                  {isSeamModeInSet && (!cfg.moduleSend.recall || presetPlacement.coversRecall || recallOverridden)
                    ? <div class="mem-placement-row"><span>往事</span><small>{!cfg.moduleSend.recall ? '已关闭发送'
                      : presetPlacement.coversRecall ? '由预设或角色卡中的宏放置' : '已在「模块发送与位置」单独设置'}</small></div>
                    : <label class="mem-depth-row">
                        <span>{isSeamModeInSet ? '往事深度' : isClassicMode ? '发送深度' : '合并发送深度'}</span>
                        <StarMemNumInput min={0} max={9999} value={cfg.dynamicDepth} onCommit={n=>
                          updateStarMemConfig(p=>({...p,dynamicDepth:n}),{flush:true}).dynamicDepth}/>
                      </label>}
                  {(!isSeamModeInSet || (!presetPlacement.coversState && cfg.statePlacement==='fixed-depth')
                    || (cfg.moduleSend.recall && !presetPlacement.coversRecall && !recallOverridden)) &&
                    <small>深度从末尾往前数，0 在末尾，1 在最后一条消息前。</small>}
                </div>}
              <div class="stm-mem-field">
                <span>自动注入消息角色</span>
                <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="自动注入角色">
                  {(
                    [
                      ['system', 'System · 默认'],
                      ['user', 'User · 兼容中转'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={cfg.injectionRole === val}
                      onClick={() => updateStarMemConfig((p) => ({ ...p, injectionRole: val as StarMemInjectionRole }), { flush: true })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              </>}
            </>}
            {injectionTab==='preset' && <>
              <StarMemPresetInjectionPointsBox cfg={cfg} placement={presetPlacement} />
              <small>宏放在哪，记忆就出现在哪。已放进宏的部分不会再由星忆自动发送。</small>
              <details class="mem-disclosure"><summary>高级用法 · 注入宏</summary>
                {['{{starmem}}','{{starmem_static}}','{{starmem_state}}','{{starmem_recall}}','{{starmem_dynamic}}'].map((x,i)=><div key={x} class="mem-heading"><code>{x}</code><CopyMemoryText text={x} label={['复制全部','复制静态','复制状态','复制召回','复制动态'][i]}/></div>)}
              </details>
            </>}
            <MemFold title="本轮注入预览" popup={`约 ${activeInjectedTokensInSet} Token · 查看发送内容与顺序`}>
              {injectionOverview}
            </MemFold>
          </div>
        </MemFold>

        <MemFold
          popup="看看哪些记忆会发给 AI" title="本轮注入预览"
          meta={
            isClassicMode
              ? `古法 <${classicTag}>${preview.dynamicTokens > 0 ? ` · +${preview.dynamicTokens} Token` : ' · 原位省流'}`
              : `${
                  customLayout ? layoutSummary + ' · ' : presetPlacement.enabledEntries.length > 0
                    ? '预设注入点 · '
                    : isSeamModeInSet
                      ? `${statePositionLabel} · ${recallPositionLabel} · `
                      : `深度 ${cfg.dynamicDepth} · `
                }${activeInjectedTokensInSet} Token${preview.trimmedByBudget ? ' · 已精简' : ''}`
          }
        >
          {injectionOverview}
        </MemFold>
          </div>
        </MemFold>
      </section>
    </>
  );
}

export function StarMemoryPage({ mode = 'global' }: { mode?: 'chat' | 'global' }) {
  void starMemTick.value;
  const usage = lastMemoryRequest.value;
  void chatTick.value;
  void charsTick.value;

  const cfg = getStarMemConfig();
  const isClassicMode = cfg.recordEngine === 'classic-summary';
  const classicTag = normalizeClassicSummaryTag(cfg.classicSummaryTag);
  const [dimTab, setDimTab] = useState<DimensionTab>(() => mode === 'global' && requestedOrbitTimeline.value ? 'timeline' : 'stage');
  const timelineViewByChat = useRef(new Map<string, TimelineView>());
  const [person, setPerson] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [repairOpen, setRepairOpen] = useState(false);
  const [repairStart, setRepairStart] = useState('0');
  const [repairEnd, setRepairEnd] = useState('0');
  const [repairFullRebuild, setRepairFullRebuild] = useState(false);
  const [repairIncludeHidden, setRepairIncludeHidden] = useState(true);
  const [repairHint, setRepairHint] = useState('');
  const [panel, setPanel] = useState<'dream'|'hits'|'report'|'preview'|'guides'|'exclusions'|'notice'|'health'|'review'|'vault'|'versions'|'prior'|null>(null);
  const [versions, setVersions] = useState<MemoryVersion[]>([]);
  const [cloud,setCloud]=useState(new Set<string>());
  const [merging,setMerging]=useState(false);
  const fileMode = useRef<'restore'|'continue'>('restore');
  const dreamWindow = panel==='dream' && <DreamSettings close={()=>setPanel(null)} />;
  const [guideDismissed, setGuideDismissed] = useState(() => readStarMemGuideDismissed());
  const [guideManualOpen, setGuideManualOpen] = useState(false);
  const [focusRelHistory, setFocusRelHistory] = useState(false);
  const [injectOverviewOpen, setInjectOverviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const chatKey = currentStarMemChatKey();
  const archive = starMemActiveArchive.value;
  const merge=pendingMerge.value?.remote.chatKey===archive?.chatKey ? pendingMerge.value:null;
  useEffect(()=>setCloud(new Set()),[merge,archive]);
  const questionHost = useMemoryQuestionHost(chatKey);
  const confirmText = async (title: string, message: string, label: string, danger = false, intent?: MemoryQuestion['intent']) =>
    (await questionHost.ask({title, message, label, danger, intent})) !== null;

  const [showSnapshots, setShowSnapshots] = useState(false);
  useEffect(() => {
    if (chatKey && (!archive || archive.chatKey !== chatKey)) {
      void loadCurrentChatStarMemArchive();
    }
    setPanel(null);
    setPerson('');
    setRepairOpen(false);
    setSearchOpen(false);
    setFilterText('');
    setFocusRelHistory(false);
  }, [chatKey]);
  const showRecall = mode === 'global' && requestedRecall.value;
  useEffect(() => {
    if (showRecall) {
      requestedRecall.value = false;
      setPanel('hits');
    }
  }, [showRecall]);

  const cardTarget = currentCardPolicyKey();
  const effectiveOn = isStarMemEffectiveForCard(cfg, cardTarget.key || null);
  const busy = starMemBusy.value;
  const statusText = starMemStatusText.value;
  const lastErr = starMemLastError.value;
  const vecBusy = starMemVectorBusy.value;
  const vecProgress = starMemVectorProgress.value;
  const staleFrom = starMemStaleFromFloor.value;
  const hasContent = Boolean(archive && hasAnyStarMemContent(archive));

  const maxChatFloor = useMemo(() => {
    const chat = Array.isArray(ctx()?.chat) ? ctx().chat : [];
    return Math.max(0, chat.length - 1);
  }, [chatKey, starMemTick.value, chatTick.value]);

  const unrecordedSpan = useMemo(() => {
    if (!chatKey || !archive) return 0;
    const floors = collectCleanChatFloors();
    const effectiveRecorded = hasAnyStarMemContent(archive) ? archive.lastRecordedFloor : 0;
    const contentFloors = floors.filter(
      (f) => f.floor >= 1 && !f.isSystem && !f.omitted && f.text.trim() && f.floor > effectiveRecorded,
    );
    if (contentFloors.length === 0) return 0;
    const maxFl = contentFloors[contentFloors.length - 1]!.floor;
    return Math.max(0, maxFl - effectiveRecorded);
  }, [chatKey, archive, starMemTick.value, chatTick.value]);

  const missingLeadEnd = useMemo(() => {
    if (!chatKey || !archive || !hasAnyStarMemContent(archive)) return null;
    return findMissingLeadingStarMemEndFloor(collectCleanChatFloors({ includeHiddenFloors: true }), archive, cfg.floorInterval);
  }, [chatKey, archive, cfg.floorInterval, starMemTick.value, chatTick.value]);

  const hiddenFloorCount = useMemo(() => countStarMemHiddenFloors(), [chatKey, starMemTick.value, chatTick.value]);
  const floorVisHome = useMemo(
    () => getCurrentStarMemFloorVisibility(),
    [chatKey, archive, cfg.autoHideOldFloors, cfg.keepVisibleFloors, cfg.floorInterval, starMemTick.value, chatTick.value],
  );
  const seamHome = useMemo(
    () => getCurrentStarMemSeamPlacement(),
    [chatKey, archive, cfg.dynamicDepth, cfg.autoHideOldFloors, cfg.keepVisibleFloors, cfg.floorInterval, starMemTick.value, chatTick.value],
  );
  const presetPlacementHome = useMemo(
    () => inspectActivePresetStarMem(),
    [chatKey, starMemTick.value, chatTick.value, charsTick.value],
  );
  const presetHasClassicTagHome = useMemo(
    () => (isClassicMode ? isPresetProvidingClassicSummaryTag(classicTag) : false),
    [isClassicMode, classicTag, starMemTick.value, chatTick.value, charsTick.value],
  );
  const presetHasSjcHome = useMemo(
    () => isPresetProvidingStoryClock(),
    [starMemTick.value, chatTick.value, charsTick.value],
  );
  const coverage = isClassicMode ? currentClassicCoverage() : null;
  const classicFloorCount = coverage?.count ?? 0;
  const coverageTitle = coverage?.count ? `首篇 #${coverage.first} · 最新 #${coverage.last}` : '尚未识别到摘要';
  const showFloors = (floors: number[]) => floors.slice(0, 8).map(n => '#' + n).join('、') +
    (floors.length > 8 ? '… 至 #' + floors[floors.length - 1] : '');
  const exclusions = useMemo(() => currentStarMemExclusions(), [chatKey, starMemTick.value, chatTick.value]);
  const excludedCount = exclusions.floors.length;
  const excludedLabel = excludedCount ? '已排除 '+excludedCount+' 楼' : '未排除';

  const preview = useMemo(() => computeCurrentStarMemPreview(), [archive, starMemTick.value, chatTick.value]);
  const legacyProbe = useMemo(
    () => (chatKey ? previewLegacyPluginMemories() : null),
    [chatKey, starMemTick.value, chatTick.value],
  );
  const activeModelLabel = useMemo(() => getActiveStarMemModelLabel(cfg), [cfg.recordEngine, cfg.classicSummaryTag, cfg.channelId, starMemTick.value]);
  const recallDebug = starMemRecallDebug.value;
  const filterNorm = filterText.trim().toLowerCase();

  const openRepairDrawer = (preset: 'recent' | 'lead' | 'stale' | 'full' | { from: number; to: number } = 'recent') => {
    const curMax = Math.max(0, maxChatFloor);
    const recMax = archive && archive.lastRecordedFloor > 0 ? Math.min(curMax, archive.lastRecordedFloor) : curMax;
    if (typeof preset === 'object') {
      setRepairStart(String(Math.max(0, preset.from)));
      setRepairEnd(String(Math.max(preset.from, Math.min(curMax, preset.to))));
      setRepairFullRebuild(false);
    } else if (preset === 'lead' && missingLeadEnd !== null) {
      setRepairStart(String(archive?.remainingLead?.startFloor ?? 0));
      setRepairEnd(String(missingLeadEnd));
      setRepairFullRebuild(false);
    } else if (preset === 'stale' && staleFrom !== null) {
      setRepairStart(String(Math.max(0, staleFrom - 1)));
      setRepairEnd(String(Math.max(staleFrom, recMax)));
      setRepairFullRebuild(false);
    } else if (preset === 'full') {
      setRepairStart('0');
      setRepairEnd(String(curMax));
      setRepairFullRebuild(true);
    } else {
      const span = Math.max(2, cfg.floorInterval);
      const start = Math.max(0, recMax - span + 1);
      setRepairStart(String(start));
      setRepairEnd(String(recMax));
      setRepairFullRebuild(false);
    }
    setRepairIncludeHidden(true);
    setRepairOpen(true);
  };

  const repairStartFloorNum = Math.max(0, Math.floor(Number(repairStart) || 0));
  const effectiveRepairFullRebuild = repairFullRebuild && repairStartFloorNum <= 1;

  const handleRunRepair = async () => {
    const s = Math.max(0, Math.floor(Number(repairStart) || 0));
    const e = Math.max(s, Math.floor(Number(repairEnd) || 0));
    setRepairOpen(false);
    await repairStarMemSummary({
      startFloor: s,
      endFloor: e,
      fullRebuild: repairFullRebuild && s <= 1,
      repairHint,
      includeHiddenFloors: repairIncludeHidden,
    });
  };

  const handleToggleCurrentEffective = (wantOn: boolean) => {
    if (cardTarget.key) {
      if (wantOn && cfg.enabled) setCardStarMemPolicy(cardTarget.key, 'inherit');
      else setCardStarMemPolicy(cardTarget.key, wantOn ? 'on' : 'off');
    } else {
      updateStarMemConfig((p) => ({ ...p, enabled: wantOn }), { flush: true });
    }
  };

  const exclusionWindow = (panel === 'exclusions' || panel === 'notice') && chatKey &&
    <MemoryWindow title="排除记忆楼层" close={()=>setPanel(null)}>
      <ExclusionEditor key={chatKey+'|'+exclusions.floors.join(',')} current={exclusions} maxFloor={maxChatFloor}
        classic={isClassicMode} busy={busy} save={floors=>{
          if (starMemBusy.value || chatKey !== currentStarMemChatKey()) return;
          const source = panel === 'notice' ? 'notice' : mode === 'chat' ? 'dock' : 'archive';
          const total = setOmittedStarMemFloors(floors, source);
          setPanel(null);
          toast('success', total ? '已排除 '+total+' 楼' : '已恢复全部楼层，星忆排除标记已清除', MEMORY_NAME);
        }}/>
    </MemoryWindow>;

  const handleImportLegacyPlugins = async () => {
    if (!chatKey) {
      toast('warning', '请先打开一段聊天存档再执行接管', MEMORY_NAME);
      return;
    }
    const probe = previewLegacyPluginMemories();
    if (probe.detectedPlugins.length === 0) {
      toast('info', '当前聊天中未检测到小白X、柏宝书、龙血数据库或 Horae 的现成记忆数据', MEMORY_NAME);
      return;
    }
    if (probe.detectedPlugins.length === 1 && probe.horae?.added === 0) {
      toast('info', '当前聊天的 Horae 事件已全部导入', MEMORY_NAME);
      return;
    }
    const parts: string[] = [];
    if (probe.chaptersAdded > 0) parts.push(`${probe.chaptersAdded} 卷章节纪要`);
    if (probe.timelineAdded > 0) parts.push(`${probe.timelineAdded} 条事件时间线`);
    if (probe.charactersAdded > 0) parts.push(`${probe.charactersAdded} 位人物档案`);
    if (probe.knowingAdded > 0) parts.push(`${probe.knowingAdded} 条设定与知情`);
    if (probe.threadsRepaired > 0) parts.push(`${probe.threadsRepaired} 条伏笔修复`);
    if (probe.threadsAdded > 0) parts.push(`${probe.threadsAdded} 条伏笔任务`);
    const ok = await confirmText(
      `接管「${probe.detectedPlugins.join(' / ')}」旧存档记忆？`,
      `检测到当前聊天包含历史总结数据（最高至 #${probe.lastRecordedFloor} 楼${parts.length ? `，可导入 ${parts.join('、')}` : ''}）。${probe.horae ? `Horae 共 ${probe.horae.count} 条事件（#${probe.horae.first} 至 #${probe.horae.last}），本次新增 ${probe.horae.added} 条。` : ''}导入前会自动创建快照，随时可一键回退。`,
      '确认接管并续接', false, 'import',
    );
    if (!ok) return;
    if (chatKey !== currentStarMemChatKey()) return toast('warning', '聊天已切换，请重新预览', MEMORY_NAME);
    await importLegacyPluginMemoriesNow();
  };

  const handleResetArchive = async () => {
    const ok = await confirmText(
      '清空当前聊天存档的星忆记录？',
      '将清空本存档的舞台、知情表、角色记忆、时间线与快照（不会改动聊天消息，建议清空前先导出 JSON 备份）。',
      '清空记忆',
      true, 'delete',
    );
    if (!ok) return;
    if (currentStarMemChatKey() === chatKey) {
      try {
        await resetCurrentStarMemArchive();
      } catch (error) {
        toast('error', String(error), MEMORY_NAME);
      }
    }
  };

  const selectArchive = (purpose: 'restore'|'continue') => {
    fileMode.current = purpose;
    fileInputRef.current?.click();
  };
  const confirmImport = async (file: File | MemoryVersion) => {
    const purpose = file instanceof File ? fileMode.current : 'restore';
    try {
      const text = file instanceof File ? await file.text() : JSON.stringify(file.archive);
      const info = JSON.parse(text) as StarMemArchive;
      if (!info?.stage || !Array.isArray(info.timeline) || info.schemaVersion !== 1) throw new Error('请选择星忆导出的 JSON 备份。');
      if (chatKey !== currentStarMemChatKey()) return;
      const moving = purpose === 'continue';
      const ok = await confirmText(moving ? '作为前史搬到当前聊天？' : '恢复当前聊天的记忆？',
        `${info.cardName || '星忆档案'} · 已记到 #${info.lastRecordedFloor}，含 ${info.timeline.length} 条事件。` +
        (moving ? '原聊天不变。旧事件独立编号，新聊天从头记录，人物与伏笔接续。' :
          '将替换当前记忆与快照，替换前的版本留在本机时光机。聊天正文不变。'), moving ? '搬家续写' : '确认恢复', !moving, 'import');
      if (!ok || chatKey !== currentStarMemChatKey()) return;
      if (starMemActiveArchive.value !== archive) throw new Error('确认期间星忆有更新，请重新核对。');
      if (await importCurrentStarMemJsonText(text, purpose)) setPanel(null);
    } catch (error) {
      toast('error', String(error), MEMORY_NAME);
    }
  };
  const openVersions = async () => {
    const saved = await memoryVersions(chatKey);
    if (currentStarMemChatKey() !== chatKey) return;
    setVersions(saved);
    setPanel('versions');
  };
  const moreItems: MoreItem[] = [
    ...(archive && mode === 'chat' ? [
      { icon: 'fa-stethoscope', text: '记忆体检', onClick: () => setPanel('health') },
      { icon: 'fa-clock-rotate-left', text: '本机时光机', onClick: () => void openVersions() },
      ...(archive.priorStory ? [{ icon: 'fa-book', text: '续写前史', onClick: () => setPanel('prior') }] : []),
      ...(!hasContent && !archive.lastRecordedFloor ? [{ icon: 'fa-file-import', text: '搬家续写', onClick: () => selectArchive('continue') }] : []),
    ] : []),
    {
      icon: 'fa-circle-question',
      text: guideManualOpen ? '收起新手指南' : '新手指南',
      onClick: () => setGuideManualOpen((v) => !v),
    },
    {
      icon: 'fa-magnifying-glass',
      text: '搜索当前档案',
      onClick: () => setSearchOpen(true),
    },
    ...(!isClassicMode
      ? [
          {
            icon: 'fa-rotate-right',
            text: '重修（重新整理历史剧情）…',
            onClick: () => openRepairDrawer(missingLeadEnd !== null ? 'lead' : 'recent'),
          },
        ]
      : []),
    {
      icon: 'fa-copy',
      intent: 'copy' as const, text: '复制全文前情纪要 (Markdown)',
      onClick: () => { void copyCurrentStarMemMarkdown(); },
    },
    ...(previewCurrentProtagonistWardrobeSync()?.personaId
      ? [
          {
            icon: 'fa-user-check',
            intent: 'save' as const, text: '同步主控近况至人设衣柜快照',
            onClick: () => {
              syncCurrentProtagonistToWardrobeSnapshot();
            },
          },
        ]
      : []),
    {
      icon: 'fa-moon',
      text: '睡眠记忆整理',
      onClick: () => setPanel('dream'),
    },
    {
      icon: 'fa-eye-slash',
      text: '排除记忆楼层（'+excludedLabel+'）',
      onClick: () => setPanel('exclusions'),
    },
    ...((mode==='global' || (legacyProbe && legacyProbe.detectedPlugins.length > 0))
      ? [
          {
            icon: 'fa-arrows-rotate',
            text: legacyProbe?.detectedPlugins.length ? `接管旧插件记忆（已检测 ${legacyProbe.detectedPlugins.join(' / ')}）` : '接管旧插件记忆',
            onClick: () => { void handleImportLegacyPlugins(); },
          },
        ]
      : []),
    {
      icon: 'fa-file-export',
      intent: 'export' as const, text: '导出存档记忆 (.json)',
      onClick: () => exportCurrentStarMemJson(),
    },
    {
      icon: 'fa-file-import',
      intent: 'import' as const, text: '导入存档记忆…',
      onClick: () => selectArchive('restore'),
    },
    ...(mode === 'chat'
      ? [
          {
            icon: 'fa-sliders',
            text: '记忆设置',
            onClick: () => openStarMemory('settings'),
          },
        ]
      : []),
    {
      icon: 'fa-trash-can',
      intent: 'delete' as const, text: '清空本档记忆',
      danger: true,
      onClick: () => { void handleResetArchive(); },
    },
  ];

  const subTab: MemoryStudioTab = mode === 'chat' ? 'archive' : memoryStudioTab.value;
  const switchSection = (next: MemoryStudioTab) => {
    memoryStudioTab.value = next;
    requestAnimationFrame(()=>document.querySelector('.stm-mem-workspace')?.scrollIntoView({block:'start'}));
  };
  const activeThreadsCount = archive ? archive.threads.filter((t) => t.status === 'active').length : 0;
  const charCount = archive ? Object.keys(archive.characters).length : 0;
  const showRepairBtn = Boolean(
    !isClassicMode && archive && (hasContent || archive.lastRecordedFloor > 0 || missingLeadEnd !== null || maxChatFloor > 0),
  );

  // 新手指南在开启星忆后、首次记忆尚未生成时保持显示，按配置与首记状态提供下一步提示
  const showGuideCard = guideManualOpen || (!hasContent && !guideDismissed);
  const closeGuideCard = () => {
    writeStarMemGuideDismissed(true);
    setGuideDismissed(true);
    setGuideManualOpen(false);
  };
  const goToSettingsTab = () => {
    if (mode === 'chat') openStarMemory('settings');
    else switchSection('settings');
  };
  const handleBackfillExistingHistory = () => {
    if (!effectiveOn) handleToggleCurrentEffective(true);
    if (maxChatFloor >= 1) {
      void repairStarMemSummary({
        startFloor: 0,
        endFloor: maxChatFloor,
        fullRebuild: false,
        includeHiddenFloors: true,
      });
    } else {
      void triggerManualStarMemAccountLatest();
    }
  };

  const isSeamModeHome = !isClassicMode && cfg.dynamicSplitMode !== 'merged-tail';
  const totalInjectedTokensHome =
    preview.staticTokens + (isSeamModeHome || preview.placedMemory ? preview.stateTokens + preview.recallTokens : preview.dynamicTokens);
  const pendingGaps = isClassicMode ? [] : archive?.pendingGaps ?? [];
  const lastSummary = isClassicMode ? null : archive?.lastExtractSummary ?? null;
  const remainToNextAuto = Math.max(0, cfg.floorInterval - unrecordedSpan);
  const injectedRecallNowCount = recallDebug
    ? recallDebug.hits.filter((h) =>
        (recallDebug.injectedRecallKeys ?? preview.semanticInjectedKeys ?? []).includes(h.docKey),
      ).length
    : 0;

  const openResult = (tab:DimensionTab,history=false)=>{
    setPanel(null);setFocusRelHistory(history);setShowSnapshots(false);
    setDimTab(tab);setFilterText('');setSearchOpen(false);switchSection('archive');
  };
  const issues = useMemo(() => panel === 'health' && archive ? inspectMemory(archive) : [], [panel, archive]);
  const graph=useMemo(()=>panel==='health' && archive ? memoryGraph(archive):null,[panel,archive]);
  const differences=useMemo(()=>panel==='versions' && archive && merge ? reconcileMemory(archive,merge).conflicts:[],[panel,archive,merge]);
  const results = archive && (panel==='vault' ?
    <VaultWindow key={archive.chatKey} archive={archive} close={()=>setPanel(null)}/> : panel==='review' ?
    <MemoryReviewWindow key={archive.chatKey} close={()=>setPanel(null)}/> : panel==='health' ?
    <MemoryWindow title="记忆体检" close={()=>setPanel(null)}>
      <div class="mem-summary">
        <b>{issues.length ? `${issues.length} 处值得核对` : '未发现可疑条目'}</b>
        <small>检查重复事件、失效引用、知情分歧和久未推进的伏笔。点开核对原记录，不会自动修改档案。</small>
        <button type="button" class="stm-text-btn" data-stn-action="text" disabled={busy} onClick={()=>setPanel('review')}>AI 维护助手</button>
      </div>
      {graph && graph.links.size>0 && <details class="mem-summary"><summary>跨视角关联 · {graph.links.size} 个条目</summary>
        <small>按关系来源或同楼唯一事件关联，仅供核对，不代表人物知道对方的想法。</small>
        {[...graph.links].map(([key,adj])=><details key={key}><summary>{graph.labels.get(key)}</summary>
          {[...adj].map(id=><small key={id}>{graph.labels.get(id)}</small>)}
        </details>)}
      </details>}
      {issues.map((issue,i)=><MemoryRow key={i} icon="search" title={issue.title} hint={issue.detail} onClick={()=>{
        openResult(issue.tab);
        setFilterText(issue.query);
        setSearchOpen(true);
      }}/>)}
    </MemoryWindow> : panel==='versions' ?
    <MemoryWindow title="本机时光机" close={()=>{if(!merging)setPanel(null)}}>
      {merge && <div class="mem-summary"><b>云端有更新 · {differences.length} 处待选</b>
        <small>单方改动自动合并。有分歧的条目默认保留本机，打开开关改用云端。确认后同步到两端。</small>
        {differences.map(d=><div key={d.path}>
          <div class="stm-mem-set-row"><b>{(JSON.parse(d.path) as string[]).map(k=>({
            stage:'舞台',characters:'人物',timeline:'事件',threads:'伏笔',knowing:'知情',chapters:'章节',
            summary:'摘要',fact:'事实',progress:'进展',memories:'亲历',detail:'详情',...STAGE_FIELD_LABELS,...PROFILE_FIELDS,
          } as Record<string,string>)[k]??k).join(' · ')}</b>
            <Toggle title="采用云端" checked={cloud.has(d.path)} disabled={merging} onChange={v=>{
              const next=new Set(cloud);
              if(v)next.add(d.path);else next.delete(d.path);
              setCloud(next);
            }}/></div>
          <details><summary>本机与云端内容</summary><small>本机　{d.local}</small><small>云端　{d.remote}</small></details>
        </div>)}
        <button type="button" class="mem-primary" data-stn-action="primary" disabled={merging||busy} onClick={async()=>{
          setMerging(true);
          try {await resolveMemoryMerge(archive,merge,cloud);await openVersions();toast('success','已合并并同步。',MEMORY_NAME)}
          catch(err){toast('error',String(err),MEMORY_NAME)} finally {setMerging(false)}
        }}>确认合并并同步</button>
      </div>}
      <p>星标版本单独保留，另存最近 3 份。清除浏览器数据前请导出 JSON。</p>
      {!versions.length && <p>回退、清空或导入前会自动保存一份。</p>}
      {versions.map(v=><div key={v.at} class="stm-mem-set-row"><MemoryRow icon="clock" disabled={merging||!!merge} title={v.label+' · #'+v.archive.lastRecordedFloor}
        hint={new Date(v.at).toLocaleString()+' · '+v.archive.timeline.length+' 条事件'} onClick={()=>void confirmImport(v)} />
        <button class="stm-text-btn" type="button" data-stn-action="text" style={{whiteSpace:'nowrap',flexShrink:0}} disabled={merging} onClick={async()=>{
          try {await starMemoryVersion(v);await openVersions()} catch(err){toast('error',String(err),MEMORY_NAME)}
        }}>{v.starred?'取消星标':'星标'}</button></div>)}
    </MemoryWindow> : panel==='prior' && archive.priorStory ?
    <MemoryWindow title="续写前史" close={()=>setPanel(null)}>
      <p>旧档至 F{archive.priorStory.through}，新聊天 #1 对应 F{archive.priorStory.through+1}。按新聊天楼号记录和删楼。</p>
      {archive.priorStory.entries.slice().reverse().map((e,i)=><div class="mem-summary" key={i}><b>F{e.floor}</b><small>{e.text}</small></div>)}
    </MemoryWindow> : panel==='hits' ?
    <MemoryWindow key="hits" title="本轮召回明细" lessons={[26]} close={()=>setPanel(null)}>
      <div class="mem-summary">
        <b>当前注入预览 · 约 {totalInjectedTokensHome} Token</b>
        <small>长期档案 {preview.staticTokens} · 近况 {preview.stateTokens} · 往事 {preview.recallTokens}</small>
        <InjectionLimits showDynamic={!isClassicMode} />
        <button type="button" class="stm-text-btn" data-stn-action="text" onClick={()=>setPanel('preview')}>查看注入原文</button>
      </div>
      <StarMemRecallSummaryView recallDebug={recallDebug}/>
      <button type="button" data-stn-action="primary" class="mem-primary" onClick={()=>setPanel(null)}>知道了</button>
    </MemoryWindow> : panel==='report' ?
    <MemoryWindow key="report" title="最近一次记录" lessons={[25]} close={()=>setPanel(null)}>
      <b class="mem-kicker">当前存档</b>
      <div class="mem-summary">{isClassicMode ? coverageTitle : <>
        {hasContent?'已记到 '+archive.lastRecordedFloor+' 楼':'尚未记录'} · {pendingGaps.length ? '还有 '+pendingGaps.length+' 段待补。' : unrecordedSpan?'还有 '+unrecordedSpan+' 楼未记录。':'已是最新。'}
      </>}</div>
      {lastSummary && <div class="mem-report">
        <button type="button" data-stn-part="list-row" class="mem-review" onClick={()=>openResult('timeline')}>剧情事件<b>{lastSummary.eventsAdded} 条 · 第 {lastSummary.endFloor} 楼</b></button>
        <button type="button" data-stn-part="list-row" class="mem-review" onClick={()=>openResult('chars',true)}>关系变化<b>{lastSummary.relationsAdded} 条</b></button>
        <details class="mem-disclosure" open><summary>本批更新详情</summary>
          <div class="mem-entry"><small>整理范围</small>第 {lastSummary.startFloor} 至 {lastSummary.endFloor} 楼</div>
          <div class="mem-entry">
            <button type="button" onClick={()=>openResult('stage')}>当前现场 · {lastSummary.stageUpdated?'已更新':'无变化'}</button>
            <div class="mem-result-links">
              <button type="button" onClick={()=>openResult('chars')}>人物 {lastSummary.charactersUpdated} 位</button>
              <button type="button" onClick={()=>openResult('stage')}>知情记录 {lastSummary.knowingAdded} 条</button>
              <button type="button" onClick={()=>openResult('threads')}>伏笔 {lastSummary.threadsUpdated} 条</button>
            </div>
          </div>
          <small>{pendingGaps.some(g=>g.failedDimensions.includes('timeline') && g.startFloor<=lastSummary.endFloor && g.endFloor>=lastSummary.startFloor)?'时间树待补。':lastSummary.eventsAdded>0?'时间树已更新。':'本批没有新增剧情事件。'}</small>
          <small>记忆模型 · {activeModelLabel}</small>
        </details>
      </div>}
      {pendingGaps.length>0 && <MemoryRow icon="repair" title="查看待补记录" hint={pendingGaps.length+' 段未完整写入'} onClick={()=>openResult('stage')}/>}
      <MemoryRow icon="book" plain title="本轮召回明细" hint="已发送、已包含和未发送" onClick={()=>setPanel('hits')}/>
    </MemoryWindow> : null);

  const rowIcons: Record<string,string> = {
    'fa-rotate-right':'repair','fa-moon':'moon','fa-eye-slash':'hide','fa-file-import':'upload',
    'fa-file-export':'save','fa-arrows-rotate':'manage','fa-copy':'copy','fa-user-check':'person',
    'fa-magnifying-glass':'search','fa-circle-question':'help','fa-trash-can':'trash',
  };
  const actions:Record<string,[number,string,string]> = {
    'fa-rotate-right':[0,'重修总结','改过旧回复，重新整理那几楼'],
    'fa-moon':[0,'睡眠整理','合并重复旧事，整理早期章节'],
    'fa-eye-slash':[0,'排除记忆楼层',excludedLabel+' · 跳过番外或小剧场'],
    'fa-file-import':[1,'导入星忆存档','从 JSON 备份恢复'],
    'fa-file-export':[1,'导出星忆存档','把这份记忆另存为 JSON'],
    'fa-arrows-rotate':[1,'接管旧插件记忆',legacyProbe?.detectedPlugins.join(' / ') || '小白X、柏宝书、龙血数据库、Horae'],
    'fa-copy':[1,'复制前情纪要','复制成 Markdown 文本'],
    'fa-user-check':[2,'同步主控近况到人设衣柜','保存为人设快照'],
    'fa-magnifying-glass':[2,'搜索当前档案','搜索人物、事件、伏笔或楼层'],
    'fa-circle-question':[2,'新手指南','选记忆模型，设置记录间隔和时机'],
    'fa-trash-can':[2,'清空本档记忆','保留聊天原文'],
  };
  const manageRows = (group:number) => Object.entries(actions).map(([icon,[index,name,hint]])=>{
    if(index!==group) return null;
    const item = moreItems.find(entry=>entry.icon===icon);
    if(!item) return null;
    return <MemoryRow icon={rowIcons[icon]} key={icon} intent={item.intent} danger={item.danger} title={name} hint={hint}
      disabled={busy && !['fa-moon','fa-magnifying-glass','fa-circle-question'].includes(icon)} onClick={()=>{
        if(['fa-rotate-right','fa-circle-question','fa-magnifying-glass'].includes(icon))switchSection('archive');
        item.onClick();
      }}/>;
  });
  const archiveHeader = archive && <>
      <div data-stn-part="card" data-stn-frame={dimTab==='stage'?'body':'card'} class={'mem-record'+(dimTab==='stage'?' mem-joined':'')}>
        <div class="mem-rec-row">
          <div>
            <div class="mem-enabled">
            <Toggle
              checked={effectiveOn}
              onChange={handleToggleCurrentEffective}
              title={effectiveOn ? '本卡星忆已启用（点击停用本卡）' : '点击为本卡开启星忆'}
            />
              <b>{effectiveOn?'星忆已开启':'本卡已停用'}</b>
            </div>
            <small>{isClassicMode ? coverageTitle : <>
              {hasContent?'已记到 '+archive.lastRecordedFloor+' 楼':'尚未记录'}{pendingGaps.length ? ' · 待补 '+pendingGaps.length+' 段' : unrecordedSpan?' · 未记 '+unrecordedSpan+' 楼':hasContent?' · 已是最新':''}
            </>}</small>
            <button data-stn-part="icon" type="button" data-stn-action="tool" class="mem-help mem-pace" onClick={goToSettingsTab}>
              {isClassicMode?'古法同楼':cfg.triggerMode==='manual'?'仅手动记录':cfg.floorInterval<=2?'每轮总结':'每 '+cfg.floorInterval+' 楼总结'}　›
            </button>
          </div>
          <div class="mem-main-action">
            {busy ? (
              <button data-stn-intent="stop" type="button" class="stn-btn stn-btn-small stn-btn-danger" onClick={abortStarMemAccounting}>
                <i class="fa-solid fa-stop" aria-hidden="true" /> 停止
              </button>
            ) : (
              <button
                type="button"
                data-stn-action="primary" class="stn-btn stn-btn-small stn-btn-primary"
                title={isClassicMode ? `扫描当前对话各楼层的 <${classicTag}> 并同步至时间树（零 API 消耗）` : '按顺序补齐缺失和新楼层，逐批保存，可随时停止'}
                onClick={() => void triggerManualStarMemAccountLatest()}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z"/></svg>
                {isClassicMode ? '同步摘要' : '立即记录'}
              </button>
            )}
          </div>
        </div>
        <ExclusionNotice count={excludedCount} open={()=>setPanel('notice')}/>
        <div class="mem-alerts">
              {!isClassicMode && pendingGaps.length > 0 && (
                <button
                  type="button"
                  class="stm-mem-pill is-warn-chip"
                  disabled={busy}
                  title="点击仅针对缺失板块一键补记，不重复跑已成功板块"
                  onClick={() => void retryPendingStarMemGaps()}
                >
                  <span>
                    补记缺失 · {pendingGaps.length} 段　#{pendingGaps[0]!.startFloor}~#{pendingGaps[0]!.endFloor}（缺{formatStarMemDimensionNames(pendingGaps[0]!.failedDimensions)}）
                  </span>
                </button>
              )}
              {!isClassicMode && missingLeadEnd !== null && (
                <button
                  type="button"
                  class="stm-mem-pill is-warn-chip"
                  title="点击打开重修面板补齐前段楼层"
                  onClick={() => openRepairDrawer('lead')}
                >
                  <span>缺 #{archive?.remainingLead?.startFloor ?? 0}~#{missingLeadEnd} 楼</span>
                </button>
              )}
              {!isClassicMode && !hasContent && maxChatFloor >= 2 && !busy && (
                <button
                  type="button"
                  data-stn-action="choice" class="stm-mem-pill is-lock-chip"
                  title="当前存档已有历史对话，点击一键补记"
                  onClick={handleBackfillExistingHistory}
                >
                  <span>补记历史 #0~#{maxChatFloor} 楼</span>
                </button>
              )}
              {!isClassicMode && staleFrom !== null && (
                <button
                  type="button"
                  class="stm-mem-pill is-warn-chip"
                  title="已入档楼层曾切换回复或修改正文，点击重修同步"
                  onClick={() => openRepairDrawer('stale')}
                >
                  <span>#{staleFrom} 楼待同步</span>
                </button>
              )}
        </div>
        {busy ? (
          <ActionFeedback tone="loading" text={statusText || '后台正在整理记忆…'} />
        ) : lastErr ? (
          <ActionFeedback tone="error" text={lastErr} />
        ) : vecBusy && vecProgress && vecProgress.total > 0 ? (
          <div class="stm-mem-ctrl-sub">
            <TaskProgress label="同步向量索引" done={vecProgress.done} total={vecProgress.total} />
            <button type="button" class="stm-mem-link-btn is-inline-sub" onClick={abortStarMemVectorSync}>
              暂停
            </button>
          </div>
        ) : null}
        <div class="mem-quick">
          <div>
            {isClassicMode ? '已收 '+classicFloorCount+' 层摘要 · 留 '+cfg.classicKeepFullFloors+' 楼全文' :
              (!effectiveOn?'已停用':cfg.triggerMode==='manual'?'手动记录':remainToNextAuto?'再聊 '+remainToNextAuto+' 楼就总结':
              cfg.triggerMode==='after-next-user'?'下一次发言后总结':'即将总结')+' · 已隐藏 '+hiddenFloorCount+' 楼'}
            <button type="button" onClick={()=>setPanel('preview')}>{isClassicMode?'查看摘要指令':'注入约 '+totalInjectedTokensHome+' Token'} ›</button>
          </div>
          <button type="button" onClick={()=>setPanel('hits')}>最近一轮召回 {injectedRecallNowCount} 条 ›</button>
        </div>
        {coverage && <details class="mem-disclosure">
          <summary>摘要检查 · {coverage.missing.length} 层回复未识别到摘要</summary>
          <div class="mem-entry">
            {!!coverage.missing.length && <p>未识别到独立的 &lt;{classicTag}&gt;　{showFloors(coverage.missing)}</p>}
            {!!coverage.empty.length && <p>空白或未读取　{showFloors(coverage.empty)}</p>}
            {!!coverage.skipped.length && <p>已排除或系统消息　{showFloors(coverage.skipped)}</p>}
            <small>古法只同步原文中已有的摘要。请核对标签和回复原文。人物档案和伏笔需要五维提取或手动填写。</small>
          </div>
        </details>}
        {panel==='preview' && <MemoryWindow title="本轮注入预览" lessons={[9]} close={()=>setPanel(null)}>
          <StarMemInjectionOverviewView
            cfg={cfg} preview={preview} placement={presetPlacementHome} floorVis={floorVisHome} seam={seamHome}
            classicFloorCount={classicFloorCount} presetHasClassicTag={presetHasClassicTagHome}
            presetHasSjc={presetHasSjcHome} onJumpTab={tab=>{setDimTab(tab);setPanel(null)}}
          />
        </MemoryWindow>}
        {mode==='chat' && <div class="mem-heading">
                {showRepairBtn && (
                  <button
                    type="button"
                    class={`stn-btn stn-btn-small ${repairOpen ? 'is-active' : ''}`}
                    title="重新整理历史剧情（指定楼层区间或从头重修）"
                    onClick={() => (repairOpen ? setRepairOpen(false) : openRepairDrawer(missingLeadEnd !== null ? 'lead' : 'recent'))}
                  >
                    重修
                  </button>
                )}
            <MoreMenu title="星忆档案操作" items={moreItems} />
        </div>}
      </div>
      <button data-stn-part="card" type="button" class="mem-action mem-begin" onClick={()=>void import('../Orbit').then(m=>m.openOrbit())}>星轨<small class="mem-orbit-link">幕后动向<MemoryIcon name="right"/></small></button>
      {showGuideCard && !guideManualOpen && <button data-stn-part="card" type="button" class="mem-action mem-begin" onClick={()=>setGuideManualOpen(true)}>新手指南<span>开始设置 ›</span></button>}
      {panel==='guides' && <MemoryWindow title="星忆使用指南" close={()=>setPanel(null)}>
        <MemoryRow icon="star" plain title="新手指南" hint="亲手设置模型、总结间隔和记录时机。" onClick={()=>{setPanel(null);setGuideManualOpen(true)}}/>
        <div class="mem-directory">
          <b>模块讲解</b>
          <MemoryLesson ids={[0,1,2,24,3,4]} label="当前存档"/>
          <MemoryLesson ids={[12,7,13,5,6,14,25,26]} label="档案管理"/>
          <MemoryLesson ids={[15,21,19,16,27,22,8,17,18,10,20,23,11,9]} label="记忆设置"/>
        </div>
      </MemoryWindow>}
      {guideManualOpen && <MemoryWindow title="新手指南" close={closeGuideCard}>
        <StarMemBeginnerGuideCard
          effectiveOn={effectiveOn}
          hasContent={hasContent}
          modelLabel={activeModelLabel}
          floorInterval={cfg.floorInterval}
          existingHistoryMaxFloor={maxChatFloor}
          detectedLegacyPlugins={legacyProbe?.detectedPlugins}
          legacyMaxFloor={legacyProbe?.lastRecordedFloor}
          onEnableNow={() => handleToggleCurrentEffective(true)}
          onBackfillHistory={()=>{closeGuideCard();handleBackfillExistingHistory()}}
          onTakeoverLegacy={() => {closeGuideCard();void handleImportLegacyPlugins()}}
          onGoSettings={()=>{closeGuideCard();goToSettingsTab()}}
          onClose={closeGuideCard}
        />
      </MemoryWindow>}

      {(searchOpen || Boolean(filterText)) && hasContent && (
        <div data-stn-part="search-box" class="stm-mem-searchbar" aria-label="搜索当前档案">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <SearchField
            class="text_pole"
            value={filterText}
            placeholder="搜人名 / 事件 / 秘密 / 伏笔 / #楼层…"
            onSearch={setFilterText}
          />
          <button
            type="button"
            class="stm-mem-ghost-btn"
            aria-label="关闭搜索"
            onClick={() => {
              setFilterText('');
              setSearchOpen(false);
            }}
          >
            <i class="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      {!isClassicMode && repairOpen && !busy && (
        <section data-stn-part="card" class="stm-mem-card is-compact-box stm-mem-repair-drawer">
          <div class="stm-mem-card-head">
            <h3 class="stm-mem-card-title">
              <span>重修 · 重新整理历史剧情</span>
              <Tag tone="accent">共 #{maxChatFloor} 楼</Tag>
            </h3>
            <button type="button" class="stm-mem-link-btn" onClick={() => setRepairOpen(false)}>收起</button>
          </div>

          <div data-stn-part="segments" class="stm-mem-mseg" role="group" aria-label="快捷重修范围">
            {missingLeadEnd !== null && (
              <button
                type="button"
                aria-pressed={!repairFullRebuild && repairStart === String(archive?.remainingLead?.startFloor ?? 0) && repairEnd === String(missingLeadEnd)}
                onClick={() => openRepairDrawer('lead')}
              >
                补 #{archive?.remainingLead?.startFloor ?? 0}~#{missingLeadEnd}
              </button>
            )}
            <button
              type="button"
              aria-pressed={!effectiveRepairFullRebuild && !(missingLeadEnd !== null && repairStart === String(archive?.remainingLead?.startFloor ?? 0) && repairEnd === String(missingLeadEnd))}
              onClick={() => openRepairDrawer('recent')}
            >
              最近一段
            </button>
            <button
              type="button"
              aria-pressed={effectiveRepairFullRebuild}
              onClick={() => openRepairDrawer('full')}
            >
              从头重修
            </button>
          </div>

          <div class="stm-mem-repair-range">
            <label class="stm-mem-step-inline">
              <span>起始 #</span>
              <input
                class="text_pole"
                type="number"
                min={0}
                max={maxChatFloor}
                value={repairStart}
                onInput={(e) => {
                  const val = (e.currentTarget as HTMLInputElement).value;
                  setRepairStart(val);
                  if (Math.floor(Number(val) || 0) > 1 && repairFullRebuild) {
                    setRepairFullRebuild(false);
                  }
                }}
              />
            </label>
            <span class="stn-muted">至</span>
            <label class="stm-mem-step-inline">
              <span>结束 #</span>
              <input
                class="text_pole"
                type="number"
                min={0}
                max={maxChatFloor}
                value={repairEnd}
                onInput={(e) => setRepairEnd((e.currentTarget as HTMLInputElement).value)}
              />
            </label>
          </div>

          <input
            class="text_pole"
            value={repairHint}
            placeholder="重修叮嘱（选填，如：补齐主控行动与前段细节）"
            onInput={(e) => setRepairHint((e.currentTarget as HTMLInputElement).value)}
          />

          <MemFold
            title="重修范围选项"
            meta={`${effectiveRepairFullRebuild ? '清空重建' : '仅覆盖区间'} · ${repairIncludeHidden ? '含隐藏楼' : '跳过隐藏'}`}
          >
            <div class="stm-mem-fold-stack">
              <div class="stm-mem-set-row">
                <div class="stm-mem-set-text">
                  <span>全量干净重建（清空未锁旧摘要后从 #0 楼提取）</span>
                  <small>
                    {repairStartFloorNum > 1
                      ? `当前起始为 #${repairStartFloorNum} 楼，已自动锁定为局部重修，#0~#${repairStartFloorNum - 1} 楼前序节点全部保留`
                      : '手改加锁或置顶的条目完整保留'}
                  </small>
                </div>
                <Toggle
                  checked={effectiveRepairFullRebuild}
                  onChange={(v) => {
                    if (v && repairStartFloorNum > 1) {
                      setRepairStart('0');
                    }
                    setRepairFullRebuild(v);
                  }}
                />
              </div>
              <div class="stm-mem-set-row">
                <div class="stm-mem-set-text">
                  <span>一并读取已隐藏的历史对话楼层</span>
                  <small>包含曾被小白X、柏宝书隐藏的早期楼层</small>
                </div>
                <Toggle checked={repairIncludeHidden} onChange={setRepairIncludeHidden} />
              </div>
            </div>
          </MemFold>

          <div class="stm-mem-form-acts">
            <small class="stn-muted is-left">重修前自动保存快照，可随时一键退回</small>
            <span data-stn-part="tools" class="stm-mem-form-btn-pair">
              <button type="button" class="stn-btn stn-btn-small" onClick={() => setRepairOpen(false)}>取消</button>
              <button type="button" data-stn-action="primary" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => void handleRunRepair()}>
                开始重修
              </button>
            </span>
          </div>
        </section>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          const file = (e.currentTarget as HTMLInputElement).files?.[0];
          (e.currentTarget as HTMLInputElement).value = '';
          if (!file) return;
          void confirmImport(file);
        }}
      />

      <div data-stn-part="segments" class="stm-mem-seg" role="tablist" aria-label="星忆五维档案分区">
        <button type="button" role="tab" aria-selected={dimTab === 'stage'} class={dimTab === 'stage' ? 'active' : ''} onClick={() => setDimTab('stage')}>
          现场与知情
          {archive.knowing.length > 0 && <span class="stm-mem-seg-cnt">{archive.knowing.length}</span>}
        </button>
        <button type="button" role="tab" aria-selected={dimTab === 'chars'} class={dimTab === 'chars' ? 'active' : ''} onClick={() => setDimTab('chars')}>
          角色
          {charCount > 0 && <span class="stm-mem-seg-cnt">{charCount}</span>}
        </button>
        <button type="button" role="tab" aria-selected={dimTab === 'timeline'} class={dimTab === 'timeline' ? 'active' : ''} onClick={() => setDimTab('timeline')}>
          时间树
          {archive.timeline.length + archive.chapters.length > 0 && (
            <span class="stm-mem-seg-cnt">{archive.timeline.length + archive.chapters.length}</span>
          )}
        </button>
        <button type="button" role="tab" aria-selected={dimTab === 'threads'} class={dimTab === 'threads' ? 'active' : ''} onClick={() => {setShowSnapshots(false);setDimTab('threads')}}>
          伏笔
          {activeThreadsCount > 0 && <span class="stm-mem-seg-cnt">{activeThreadsCount}</span>}
        </button>
      </div>
    </>;

  const archiveWorkspace = !chatKey ? (
    <div data-stn-part="card" class="mem-no-chat">
      <div class="mem-cover"><MemoryOrbit /><small>当前剧情</small><h2>故事现场</h2></div>
      {guideManualOpen && (
        <MemoryWindow title="新手指南" close={closeGuideCard}>
        <StarMemBeginnerGuideCard
          effectiveOn={effectiveOn}
          hasContent={false}
          modelLabel={activeModelLabel}
          floorInterval={cfg.floorInterval}
          onEnableNow={() => handleToggleCurrentEffective(true)}
          onGoSettings={()=>{closeGuideCard();goToSettingsTab()}}
          onClose={closeGuideCard}
        />
        </MemoryWindow>
      )}
      <Empty>
        请先打开一段角色或群聊对话以查看对应的五维记忆档案。
        <div style={{ marginTop: '10px', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {!guideManualOpen && (
            <button type="button" class="stn-btn stn-btn-small" onClick={() => setGuideManualOpen(true)}>
              新手指南
            </button>
          )}
          {mode === 'chat' && (
            <button type="button" class="stn-btn stn-btn-small" onClick={() => openStarMemory('settings')}>
              前往记忆设置
            </button>
          )}
        </div>
      </Empty>
    </div>
  ) : !archive || archive.chatKey !== chatKey ? (
    <ActionFeedback tone="loading" text="正在读取本存档的星忆数据…" />
  ) : (
    <>
      {dimTab === 'stage' ? <StageAndKnowingSection key={archive.chatKey} archive={archive} filterNorm={filterNorm}
        openPerson={name=>{setPerson(name);setDimTab('chars');setFilterText('')}}
        guide={()=>setPanel('guides')}>{archiveHeader}</StageAndKnowingSection> : archiveHeader}
      {dimTab === 'chars' && (
        <CharactersSection
          key={archive.chatKey}
          archive={archive} initialName={person}
          filterNorm={filterNorm}
          defaultOpenRelHistory={focusRelHistory}
          onJumpToTimelineFloor={(fl) => {
            setFilterText(`#${fl}`);
            setSearchOpen(true);
            setDimTab('timeline');
          }}
        />
      )}
      {dimTab === 'timeline' && (
        <TimelineSection
          key={archive.chatKey}
          archive={archive}
          filterNorm={filterNorm}
          viewByChat={timelineViewByChat.current}
          clearFilter={()=>setFilterText('')}
          onRequestRepair={isClassicMode ? undefined : (fromFl, toFl) => openRepairDrawer({ from: fromFl, to: toFl })}
        />
      )}
      {dimTab === 'threads' && <ThreadsAndSnapshotsSection key={archive.chatKey+String(showSnapshots)} snapshots={showSnapshots} archive={archive} filterNorm={filterNorm} />}
    </>
  );

  if (mode === 'chat') {
    return <MemoryQuestionContext.Provider value={questionHost.ask}><div class="stm-mem-root is-chat-dock">{dreamWindow}{exclusionWindow}{results}{archiveWorkspace}{questionHost.dialog}</div></MemoryQuestionContext.Provider>;
  }

  return (
    <MemoryQuestionContext.Provider value={questionHost.ask}><div class="stn-page stm-mem-workspace">
      <SheetDock class="stm-resource-tabs" role="tablist" aria-label="星忆工作台">
        {([['archive','当前存档','book'],['manage','档案管理','manage'],['settings','记忆设置','gear']] as const).map(([id,title,icon])=>
          <button type="button" key={id} role="tab" aria-selected={subTab===id} onClick={()=>switchSection(id)}>
            <MemoryIcon name={icon}/> {title}
          </button>)}
      </SheetDock>
      <div class="stm-mem-root">{dreamWindow}{exclusionWindow}{results}{questionHost.dialog}
        {subTab==='settings' ? <StarMemSettingsSection openDream={()=>setPanel('dream')} /> : subTab!=='manage' ? archiveWorkspace :
          !chatKey || !archive ? <Empty>请先打开角色或群聊对话。</Empty> : <>
            <section data-stn-part="card" class="stm-mem-card mem-management" data-stn-bookmark="current">
              <div class="mem-management-title"><b>整理记忆</b><MemoryLesson ids={[12,7,13,5,6,14,25,26]} label="?"/></div>
              <div class="mem-stats"><span><b>{archive.timeline.length}</b> 事件</span><span><b>{charCount}</b> 人物</span><span><b>{archive.snapshots.length}</b> 快照</span></div>
              <div class="mem-usage">
                {usage?.chatKey===chatKey?<><small>上次{usage.task} · 估算</small><span>输入 <b>{usage.input.toLocaleString()}</b>　输出 <b>{usage.output.toLocaleString()}</b> Token</span></>:
                  <><small>本轮注入约 {totalInjectedTokensHome} Token</small><span>已隐藏 {hiddenFloorCount} 楼</span></>}
              </div>
              <MemoryRow icon="clock" plain title="最近一次记录" hint={hasContent?'已记到第 '+archive.lastRecordedFloor+' 楼 · 查看提取结果':'尚未记录'} onClick={()=>setPanel('report')}/>
              <MemoryRow icon="search" plain title="本轮召回明细" hint="哪些发给了 AI，哪些没发？" onClick={()=>setPanel('hits')}/>
              <MemoryRow icon="search" title="记忆体检" hint="核对重复事件、知情分歧和长期伏笔" onClick={()=>setPanel('health')}/>
              {archive.priorStory && <MemoryRow icon="clock" title="续写前史" hint={`旧档至 F${archive.priorStory.through} · 续写至 F${archive.priorStory.through + archive.lastRecordedFloor}`} onClick={()=>setPanel('prior')}/>}
              {manageRows(0)}
              <MemoryRow icon="clock" title="恢复快照" hint={'找回上次改动前的记忆 · '+archive.snapshots.length+' 份'}
                onClick={()=>{setFilterText('');setSearchOpen(false);setShowSnapshots(true);setDimTab('threads');switchSection('archive')}}/>
            </section>
            <section data-stn-part="card" class="stm-mem-card mem-management">
              <div class="mem-management-title"><b>导入与备份</b><MemoryLesson ids={[6]} label="?"/></div>
              {manageRows(1)}
              <MemoryRow icon="clock" title="Obsidian 笔记" hint="导出 Markdown 笔记库，核对并导回修改" onClick={()=>setPanel('vault')}/>
              <MemoryRow icon="clock" title="本机时光机" hint={merge?'云端与本机版本不同，点此核对并合并':'找回回退、清空或导入前的完整版本'} onClick={()=>void openVersions()}/>
              <MemoryRow icon="clock" title="搬家续写" intent="import" disabled={busy || hasContent || archive.lastRecordedFloor > 0}
                hint={hasContent || archive.lastRecordedFloor > 0 ? '请在新聊天的空白星忆档案中使用' : '选择旧聊天导出的星忆 JSON，接续人物与前史'} onClick={()=>selectArchive('continue')}/>
            </section>
            <section data-stn-part="card" class="stm-mem-card mem-management"><div class="mem-management-title"><b>其他操作</b></div>{manageRows(2)}</section>
            <input hidden type="file" accept=".json,application/json" ref={fileInputRef} onChange={e=>{
              const file=e.currentTarget.files?.[0]; e.currentTarget.value='';
              if(file)void confirmImport(file);
            }}/>
          </>}
      </div>
    </div></MemoryQuestionContext.Provider>
  );
}

export default StarMemoryPage;

function VaultWindow({archive,close}:{archive:StarMemArchive;close:()=>void}) {
  const input=useRef<HTMLInputElement>(null);
  const wikiInput=useRef<HTMLInputElement>(null);
  const [raw,includeRaw]=useState(false);
  const [wiki,setWiki]=useState<(Awaited<ReturnType<typeof readWikiCore>> & {source:StarMemArchive})|null>(null);
  const empty=!hasAnyStarMemContent(archive)&&!archive.lastRecordedFloor;
  const [preview,setPreview]=useState<(Awaited<ReturnType<typeof readMemoryVault>> & {source:StarMemArchive})|null>(null);
  const [selected,select]=useState(new Set<string>());
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const run=async(action:'export'|'preview'|'save'|'wiki',file?:File)=>{
    setBusy(true);
    setError('');
    try {
      if(action==='export') {
        const bytes=exportMemoryVault(archive,raw?await vaultHistory(archive):undefined);
        await saveSingleBlob(new Blob([bytes.slice().buffer],{type:'application/zip'}),'星忆-'+(archive.cardName||'笔记')+'.zip','zip');
      } else if(action==='wiki' && file) {
        setWiki({...await readWikiCore(new Uint8Array(await file.arrayBuffer())),source:archive});
      } else if(wiki && action==='save') {
        if(starMemActiveArchive.value!==wiki.source || currentStarMemChatKey()!==wiki.source.chatKey) throw new Error('预览后聊天或档案已更新，请重新导入。');
        if(await importCurrentStarMemJsonText(JSON.stringify(wiki.draft),'continue')) close();
      } else if(file) {
        const result=await readMemoryVault(archive,new Uint8Array(await file.arrayBuffer()));
        setPreview({...result,source:archive});
        select(new Set(result.edits.filter(e=>!e.conflict&&!e.locked).map(e=>e.id)));
      } else if(preview) {
        await commitMemoryVault(preview.source,preview.edits.filter(e=>selected.has(e.id)));
        toast('success','已导入 '+selected.size+' 项修改，可从本机时光机恢复。',MEMORY_NAME);
        close();
      }
    } catch(err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return <MemoryWindow title="Obsidian 笔记" close={()=>{if(!busy)close()}}>
    <input type="file" hidden ref={wikiInput} accept=".zip,application/zip" onChange={e=>{
      const file=e.currentTarget.files?.[0];
      e.currentTarget.value='';
      if(file) void run('wiki',file);
    }}/>
    <input type="file" hidden ref={input} accept=".zip,application/zip" onChange={e=>{
      const file=e.currentTarget.files?.[0];
      e.currentTarget.value='';
      if(file) void run('preview',file);
    }}/>
    {wiki ? <>
      <div class="mem-summary"><b>WikiCore · 至 F{wiki.draft.priorStory!.through}</b>
        <small>人物 {Object.keys(wiki.draft.characters).length} 位，已知事实 {wiki.draft.knowing.length} 条，伏笔和约定 {wiki.draft.threads.length} 条，前史 {wiki.draft.priorStory!.entries.length} 条。</small>
        <small>将保存 {wiki.meta.wikiCount} 份笔记和 {wiki.rawCount} 份原文到本档和云端。秘密、非事实记录及其他未映射内容只作资料保留。不会回写原库或隐藏现有楼层。</small>
        <details><summary>核对人物和前史</summary>
          {Object.values(wiki.draft.characters).map(c=><small key={c.name}>{c.name} · {c.identity}</small>)}
          {wiki.draft.priorStory!.entries.map((e,i)=><small key={i}>F{e.floor} · {e.text}</small>)}
        </details>
      </div>
      <div class="mem-dialog-actions">
        <button type="button" class="stm-text-btn" data-stn-action="text" disabled={busy} onClick={()=>{setWiki(null);setError('')}}>返回</button>
        <button type="button" class="mem-primary" data-stn-action="primary" disabled={busy||!empty} onClick={()=>void run('save')}>作为前史导入</button>
      </div>
    </> : !preview ? <>
      <div class="mem-summary"><b>编辑当前聊天的记忆</b>
        <small>解压后用 Obsidian 打开文件夹，从「记忆索引」进入各页。编辑标题下的正文，保留注释和 starmem-vault.json，再将文件夹压成 ZIP 导回。</small>
        <small>仅更新现有条目。笔记含人物和私密记忆，请妥善保存。完整备份请用星忆 JSON。</small>
        <div class="stm-mem-set-row"><b>附带过滤后的聊天原文</b><Toggle title="附带聊天原文" checked={raw} disabled={busy} onChange={includeRaw}/></div>
        <small>原文仅供核对，导回时不改聊天记录。{archive.priorStory?.sources?.length?'迁入的旧库资料仅在开启时附带。':''}</small>
      </div>
      <div class="mem-dialog-actions">
        <button type="button" class="stm-text-btn" data-stn-action="text" data-stn-intent="export" disabled={busy} onClick={()=>void run('export')}>导出笔记</button>
        <button type="button" class="mem-primary" data-stn-action="primary" data-stn-intent="import" disabled={busy} onClick={()=>input.current?.click()}>导入笔记</button>
      </div>
      <MemoryRow icon="clock" title="迁入 WikiCore" hint={empty?'预览完整库或纯笔记 ZIP，按旧档楼号续写':'请先打开一份空白星忆档案'} disabled={busy||!empty} onClick={()=>wikiInput.current?.click()}/>
    </> : <>
      <p>{preview.edits.length} 项变化，跳过 {preview.skipped} 个缺失或空白的条目。冲突项默认保留星忆版本。</p>
      {preview.edits.map(e=><div class="mem-summary" key={e.id}>
        <div class="stm-mem-set-row"><b>{e.label}{e.locked?' · 已锁定':e.conflict?' · 双方已改':''}</b>
          <Toggle title={'导入'+e.label} checked={selected.has(e.id)} disabled={busy||e.locked} onChange={v=>{
            const next=new Set(selected);
            if(v)next.add(e.id);else next.delete(e.id);
            select(next);
          }}/>
        </div>
        {e.conflict && <small>导出时　{e.base}</small>}
        <small>星忆　{e.value||'空'}</small><div>笔记　{e.text}</div>
      </div>)}
      <div class="mem-dialog-actions">
        <button type="button" class="stm-text-btn" data-stn-action="text" disabled={busy} onClick={()=>{setPreview(null);setError('')}}>返回</button>
        <button type="button" class="mem-primary" data-stn-action="primary" disabled={busy||!selected.size} onClick={()=>void run('save')}>应用选中项（{selected.size}）</button>
      </div>
    </>}
    {busy ? <ActionFeedback tone="loading" text="正在处理笔记…"/> : <ActionFeedback tone="error" text={error}/>}
  </MemoryWindow>;
}

function MemoryReviewWindow({person, close}: {person?:string; close:()=>void}) {
  const key=currentStarMemChatKey();
  const [sessions,setSessions]=useState<ReviewSession[]>([]);
  const [allPeople,setAllPeople]=useState(false);
  const [nativeTools,setNativeTools]=useState(false);
  const [contextTokens,setContextTokens]=useState(128000);
  const [conversation,setConversation]=useState('');
  const [follow,setFollow]=useState('');
  const [keyword,setKeyword] = useState('');
  const [instruction,setInstruction] = useState('');
  const [size,setSize] = useState(40);
  const [fullScan,setFullScan] = useState(false);
  const [searches,setSearches] = useState(3);
  const [preview,setPreview] = useState<MemoryReview|null>(null);
  const [selected,setSelected] = useState(new Set<string>());
  const [pending,setPending] = useState<'read'|'write'|null>(null);
  const [error,setError] = useState('');
  const cfg = getStarMemConfig();
  const label = getActiveStarMemModelLabel({...cfg,recordEngine:'scribe'});
  const running = useRef(false);
  useEffect(()=>()=>{ if (running.current) abortStarMemAccounting(); },[]);
  useEffect(()=>{
    let active=true;
    void reviewSessions(key).then(rows=>{
      if(active)setSessions(rows.filter(s=>s.request.person===person));
    }).catch(err=>setError(String(err)));
    return ()=>{active=false};
  },[key,person,pending]);
  const run = async (resume?:ReviewSession) => {
    setError('');
    setPending(preview ? 'write' : 'read');
    try {
      if (preview) {
        await commitMemoryReview(preview,selected);
        toast('success','已应用 '+selected.size+' 项修改。可从本机时光机恢复。',MEMORY_NAME);
        close();
      } else {
        const task = previewMemoryReview(resume?.request??{person,keyword:fullScan||allPeople?'':keyword,instruction,batchSize:size,
          fullScan,searches,allPeople,nativeTools,contextTokens,conversation,persist:true},resume);
        running.current = true;
        const result=await task;
        setPreview(result);
        setAllPeople(!!result.session.request.allPeople);
        setFullScan(!!result.session.request.fullScan);
        setKeyword(result.session.request.keyword);
        setSize(result.session.request.batchSize);
        setNativeTools(!!result.session.request.nativeTools);
        setSearches(result.session.request.searches??3);
        setContextTokens(result.session.request.contextTokens??0);
        setInstruction(result.session.request.instruction);
        setConversation(result.session.request.conversation??'');
        setSelected(new Set());
      }
    } catch (err) {
      setError((err as Error).name==='AbortError' ? '已停止。已完成的批次可从本机会话继续，档案未修改。' : (err as Error).message);
    } finally {
      running.current = false;
      setPending(null);
    }
  };
  return <MemoryWindow title={person ? '重塑人物画像' : 'AI 维护助手'} close={()=>{if (pending!=='write') close()}}>
    {!preview ? <>
      <div class="mem-summary">
        <b>{person ? '仅更新「'+person+'」' : '逐条核对原文'}</b>
        <small>{person ? '分批读取当前聊天，整理身份、状态、关系和约定。保留原有别名、亲历和关系历史。' :
          '默认只核对体检结果。可按关键词查找，或开启全档检查。助手可追加搜索原文和查楼，去重须单独勾选。'}</small>
        <small>将向「{label}」发送相关档案和过滤后的原文。按批调用，可能产生费用。建议和摘录保存在本浏览器，勾选并应用后才会修改档案。</small>
        {conversation && <small>正接续上轮建议。<button type="button" class="stm-text-btn" data-stn-action="text" onClick={()=>{setConversation('');setInstruction('')}}>新会话</button></small>}
      </div>
      {!pending && <div class="stm-mem-form">
        {!!sessions.length && <details class="mem-summary"><summary>本机会话 · {sessions.length}</summary>
          {sessions.map(s=><div key={s.id}>
            <b>{s.request.person|| (s.request.allPeople?'全员画像':s.request.keyword||'维护')} · {new Date(s.updated).toLocaleString()}</b>
            <small>{s.request.instruction||'核对原文'} · {s.finished?'已完成':('已处理 '+(s.point?.offset??0)+' 楼')} · {s.point?.changes.length??0} 项建议</small>
            <div class="mem-dialog-actions">
              <button type="button" class="stm-text-btn" data-stn-action="text" disabled={starMemBusy.value} onClick={()=>void run(s)}>{s.finished?'查看建议':'继续核对'}</button>
              <button type="button" class="stm-text-btn" data-stn-action="text" data-stn-intent="delete" onClick={async()=>{
                try {await updateReviewSession(s,true);setSessions(rows=>rows.filter(row=>row.id!==s.id))}
                catch(err){setError(String(err))}
              }}>移除会话</button>
            </div>
          </div>)}
        </details>}
        {!person && <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>重塑全员画像</b>
          <small>逐个处理未锁定的人物，每人分批读取全部可用楼层，保留锁定分区。可能消耗较多用量。</small>
        </div><Toggle title="重塑全员画像" checked={allPeople} onChange={setAllPeople}/></div>}
        {!person && !allPeople && <>
          <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>全档语义检查</b>
            <small>比对事件、知情、伏笔、章节与亲历，分批通读聊天核对矛盾。长聊天会增加用量。</small>
          </div><Toggle title="全档语义检查" checked={fullScan} onChange={setFullScan}/></div>
          <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>原生工具查证</b>
            <small>兼容的副连接可并行查楼、搜索原文。工具轮次使用非流式请求，不支持时改用 JSON。</small>
          </div><Toggle title="原生工具查证" checked={nativeTools} onChange={setNativeTools}/></div>
          {nativeTools && <label class="stm-mem-field"><span>上下文容量（Token）</span>
            <StarMemNumInput value={contextTokens} min={0} step={1000} onCommit={n=>setContextTokens(Math.round(n))}/>
            <small>用到八成时合并重复查证内容，保留原文依据。0 关闭压缩。</small>
          </label>}
          <label class="stm-mem-field"><span>每批最多追加查证（0 关闭）</span>
            <StarMemNumInput value={searches} min={0} step={1} onCommit={n=>setSearches(Math.round(n))}/>
          </label>
        </>}
        {!person && !allPeople && !fullScan && <TextField label="核对关键词" value={keyword} placeholder="留空核对体检结果" onInput={setKeyword}/>}
        <TextField label="特别要求（可选）" rows={2} value={instruction} onInput={setInstruction}
          placeholder={person?'例如，区分他人的评价和本人的真实想法':'例如，核对两次约定是否为同一件事'}/>
        <label class="stm-mem-field"><span>每批楼数（0 为一次读完）</span>
          <StarMemNumInput value={size} min={0} step={1} onCommit={n=>setSize(Math.round(n))}/>
        </label>
      </div>}
    </> : <>
      <p>{preview.changes.length ? '选择要应用的修改。写入前会自动保留一份完整档案。' : '未发现有原文依据的修改建议。档案保持原样。'}</p>
      {preview.changes.length>1 && <button type="button" class="stm-text-btn" data-stn-action="text" disabled={!!pending}
        onClick={()=>setSelected(new Set(selected.size ? [] : preview.changes.filter(c=>!c.duplicateOf).map(c=>c.key)))}>
        {selected.size ? '取消选择' : '选中全部文字修订'}
      </button>}
      {preview.changes.map(c=><div class="mem-summary" key={c.key}>
        <div class="stm-mem-set-row"><b>{c.label}{c.floor!==undefined?' · #'+c.floor:''}</b>
          <Toggle title={'应用'+c.label} disabled={!!pending} checked={selected.has(c.key)} onChange={v=>{
            const next = new Set(selected);
            if (v) next.add(c.key); else next.delete(c.key);
            setSelected(next);
          }}/>
        </div>
        <small>原记录　{c.before || '空'}</small>
        <div>{c.duplicateOf ? '移除此条，保留 '+c.retained : '建议　'+(c.after || '清空')}</div>
        <small>依据 #{c.evidence}　「{c.quote}」</small>
        <small>{c.reason}</small>
      </div>)}
      <TextField label="继续追问" value={follow} onInput={setFollow} placeholder="补充核对要求"/>
      {follow.trim() && <button type="button" class="stm-text-btn" data-stn-action="text" disabled={!!pending} onClick={()=>{
        setConversation(JSON.stringify({instruction,changes:preview.changes.map(({key,after,evidence,reason})=>({key,after,evidence,reason}))}));
        setInstruction(follow.trim());setFollow('');setPreview(null);setError('');
      }}>带上上轮建议</button>}
    </>}
    <ActionFeedback tone="error" text={error}/>
    {pending==='read' ? <div class="mem-dialog-actions">
      <ActionFeedback tone="loading" text={starMemStatusText.value || '正在准备…'}/>
      <button type="button" class="stm-text-btn" data-stn-action="text" data-stn-intent="stop" onClick={abortStarMemAccounting}>停止</button>
    </div> : <div class="mem-dialog-actions">
      {preview && <button type="button" class="stm-text-btn" data-stn-action="text" disabled={!!pending}
        onClick={()=>{setPreview(null);setError('')}}>重新核对</button>}
      <button type="button" class="mem-primary" data-stn-action="primary" onClick={()=>void run()}
        disabled={!!pending || (preview ? selected.size===0 : starMemBusy.value)}>
        {pending ? '正在保存…' : preview ? '应用选中项（'+selected.size+'）' : '生成建议'}
      </button>
    </div>}
  </MemoryWindow>;
}

function InjectionLimits({ showDynamic = false }: { showDynamic?: boolean }) {
  const cfg = getStarMemConfig();
  return <>
    <div class={showDynamic ? 'stm-mem-form-row is-num-grid' : ''}>
      <label class="stm-mem-field">
        <span>记忆正文总上限</span>
        <StarMemNumInput min={0} max={20000} step={100} value={cfg.maxInjectionTokens} onCommit={n=>{
          updateStarMemConfig(p=>({...p,maxInjectionTokens:n}),{flush:true});
          return getStarMemConfig().maxInjectionTokens;
        }}/>
      </label>
      {showDynamic && <label class="stm-mem-field">
        <span>近况与往事上限</span>
        <StarMemNumInput min={0} max={20000} step={100} value={cfg.maxDynamicTokens} onCommit={n=>{
          updateStarMemConfig(p=>({...p,maxDynamicTokens:n}),{flush:true});
          return getStarMemConfig().maxDynamicTokens;
        }}/>
      </label>}
    </div>
    <small>总上限含长期档案、近况和往事，不含聊天正文。按本地估算，0 不限，非零最低 400 Token。</small>
    <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>聊天输入框上方显示进度</b>
      <small>原版和三栏界面都可显示。记录、整理或同步索引时可点「停止」，完成后自动收起。</small>
    </div><Toggle title="聊天进度" checked={cfg.composerProgress} onChange={v=>updateStarMemConfig(p=>({...p,composerProgress:v}),{flush:true})}/></div>
    <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>严格视角（POV）</b>
      <small>仅发送共同知情和见证的事件。单人保留本人的画像与亲历。排除无视角摘要和伏笔。查原话时只发经原楼验证的公开对白。</small>
    </div><Toggle title="严格视角" checked={cfg.strictPov} onChange={v=>updateStarMemConfig(p=>({...p,strictPov:v}),{flush:true})}/></div>
    <div class="stm-mem-set-row"><div class="stm-mem-set-text"><b>指定楼层查原话</b>
      <small>例如「第 8 楼说了什么」。只查已加载且被星忆隐藏的楼层，须有当前角色在场记录。{cfg.strictPov?'没有公开对白记录就跳过。':'最多摘录 240 字。'}</small>
    </div><Toggle title="指定楼层查原话" checked={cfg.directQuote} onChange={v=>updateStarMemConfig(p=>({...p,directQuote:v}),{flush:true})}/></div>
  </>;
}

function CopyMemoryText({text,label}:{text:string;label:string}) {
  const [status,setStatus]=useState('');
  return <button data-stn-action="text" type="button" class="mem-help" onClick={async()=>{
    try{await navigator.clipboard.writeText(text);setStatus('已复制')}
    catch{setStatus('请长按原文复制')}
    setTimeout(()=>setStatus(''),1600);
  }}>{status||label}</button>;
}

function MemoryInstructions({ mayClose }: { mayClose: { current: (() => Promise<boolean>) | null } }) {
  const { confirmText } = useMemoryQuestion();
  void starMemTick.value;
  const cfg = getStarMemConfig();
  const titles = ['五维档案总结','睡眠记忆整理','LLM 记忆召回','检索词扩展','古法同楼摘要','故事时间戳'];
  const formats = ['保留【舞台】【时间线】【角色】等块名和字段名。','保留各整理段的格式和条目编号。','保留 <pick> 标签。{{topK}} 会替换为本轮可选条数。','保留 <keywords> 标签，用中文逗号分隔关键词。','请保留 <'+cfg.classicSummaryTag+'> 摘要标签。','请保留起止、跳时标记及日期、星期、时刻字段。'];
  const [index, choose] = useState(0);
  const key = memoryInstructionKeys[index];
  const base = defaultMemoryTemplate(key,cfg.classicSummaryTag);
  const current = activeMemoryTemplate(cfg,key);
  const [draft,edit]=useState(current);
  const [extra,append]=useState(cfg.customScribePrompt);
  const [name,rename]=useState('');
  const loadedName = useRef('');
  const [message,notify]=useState('');
  const presets=cfg.instructionPresets.filter(x=>x.key===key);
  const activePreset=presets.find(x=>(x.full||index>=4)&&x.text===current);
  const dirty=draft!==current || (index<4 && extra!==cfg[key]) || name!==loadedName.current;
  function load(text:string,note:string,title='') {
    loadedName.current = title;
    edit(text);append(note);rename(title);notify('');
  }
  async function discard() {
    return !dirty || confirmText('放弃未保存的修改？', '还没保存的提示词或方案名称不会保留。', '放弃修改', true);
  }
  useLayoutEffect(() => {
    mayClose.current = discard;
    return () => { mayClose.current = null; };
  });
  function save(reset=false) {
    const text=reset?base:draft.trim(),title=reset?'':name.trim();
    if(!text){notify('提示词不能为空。要使用默认内容，请点「恢复内置」。');return}
    const stored=text===base?'':text;
    const note=extra.trim();
    updateStarMemConfig(p=>{
      const systemTemplates={...p.systemTemplates};
      if(index<4){
        if(stored)systemTemplates[key]=stored;
        else delete systemTemplates[key];
      }
      return {...p,systemTemplates,[key]:index<4?note:stored,
        instructionPresets:title?[...p.instructionPresets.filter(x=>x.key!==key||x.name!==title),
          {key,name:title,text,full:true}]:p.instructionPresets};
    },{flush:true});
    load(text,note,title);
    notify(reset?'已恢复内置模板'+(note&&index<4?'，保留附加要求。':'。'):'已保存，下次使用这份提示词。');
  }
  return <div class="mem-editor">
    <div data-stn-part="segments" class="stm-mem-mseg mem-instruction-keys">{titles.map((title,i)=>
      <button type="button" key={title} aria-pressed={index===i} onClick={async()=>{
        if(i===index||!await discard())return;
        const next=memoryInstructionKeys[i];choose(i);load(activeMemoryTemplate(cfg,next),i<4?cfg[next]:'');
      }}>{title}</button>)}</div>
    <div class="mem-heading"><b>{titles[index]}</b><CopyMemoryText text={draft} label="复制提示词"/></div>
    {presets.length>0 && <SwipeRail ariaLabel="已保存的提示词方案">{presets.map(x=>{
      const legacy=!x.full&&index<4;
      return <button type="button" key={x.name} data-stn-action="choice" class="stm-mem-chip" aria-pressed={x===activePreset} onClick={async()=>{
        if(await discard())load(legacy?current:x.text,legacy?x.text:extra,legacy?'':x.name);
      }}>{x.name}{legacy?' · 附加要求':''}</button>;
    })}</SwipeRail>}
    <textarea key={key} class="text_pole mem-template" rows={11} aria-label="完整提示词" maxLength={MEMORY_TEMPLATE_LIMIT}
      value={draft} onInput={e=>{edit(e.currentTarget.value);notify('')}}/>
    <small>{dirty?'尚未保存':activePreset?'使用中 · '+activePreset.name:current===base?'当前使用内置模板':'当前使用自定义模板'} · {formats[index]}</small>
    {index<4&&<details class="mem-disclosure" key={key+'extra'} open={!!cfg[key]}>
      <summary>{index===0?'提取叮嘱':'附加要求'}{cfg[key]?' · 已启用':' · 选填'}</summary>
      <textarea class="text_pole" rows={3} value={extra} maxLength={index===0?600:2000} aria-label="附加要求"
        placeholder="还有什么要特别提醒 AI 的？" onInput={e=>{append(e.currentTarget.value);notify('')}}/>
      <small>{index===0?'与「提取叮嘱与并发」共用，随每次总结的正文发送。':'在完整提示词后追加，切换模板时保留。'}</small>
    </details>}
    <details class="mem-disclosure" key={key+'preview'}>
      <summary>预览提示词</summary>
      <pre class="stm-mem-preview-box">{draft}</pre>
      {index<4 && extra && <><small>附加要求</small><pre class="stm-mem-preview-box">{extra}</pre></>}
      <button data-stn-action="text" type="button" class="mem-help" onClick={async()=>{if(await discard())load(base,extra)}}>填入内置模板</button>
    </details>
    <input class="text_pole" value={name} aria-label="方案名称" maxLength={48} placeholder="方案名称（选填，同名会覆盖）" onInput={e=>rename(e.currentTarget.value)}/>
    {message && <small role="status">{message}</small>}
    <div class="mem-commit">
      <button data-stn-intent="reset" type="button" onClick={async()=>{if(await confirmText('恢复这项的内置模板？', '已保存的方案会保留。', '恢复内置', true, 'reset'))save(true)}}>恢复内置</button>
      <button data-stn-intent="save" type="button" data-stn-action="primary" class="mem-primary" onClick={()=>save()}>保存并使用</button>
    </div>
  </div>;
}

/** 保存的是星忆怎么读正文；不会改动酒馆消息，也不会重写已有档案。 */
function StarMemFilterEditor({cfg, active, preset, card, mayClose}: {
  cfg: StarMemConfig;
  active: StarMemFilterProfile;
  preset: ReturnType<typeof currentStarMemFilterPreset>;
  card: ReturnType<typeof currentStarMemFilterCard>;
  mayClose: { current: (() => Promise<boolean>) | null };
}) {
  const {askText, confirmText} = useMemoryQuestion();
  const [draft, setDraft] = useState<StarMemFilterRules>(() => normalizeStarMemFilterRules(active));
  const [details, setDetails] = useState<ReturnType<typeof detectLatestAiFloorDetailTitles> | undefined>(undefined);
  const activeFingerprint = starMemFilterFingerprint(active);
  const dirty = starMemFilterFingerprint(normalizeStarMemFilterRules(draft)) !== activeFingerprint;
  const detected = useMemo(() => detectCurrentChatCustomTags(), [chatTick.value, starMemTick.value]);
  const example = useMemo(() => previewLatestAiFloorCleaned(), [chatTick.value, starMemTick.value, activeFingerprint]);
  const errors = validateStarMemExcludeRegex(draft.excludeRegex);
  const selectedDetailTitles = parseStarMemDetailTitles(draft.excludeDetailTitles);
  const [picker, setPicker] = useState<'card' | 'preset' | 'manage' | null>(null);
  const [excludeOpen, setExcludeOpen] = useState(false);
  const binding = (key: string) => cfg.filterBindings.find(b => b.key === key)?.profileId;
  const source = cfg.filterSelection !== null ? '手动选择' : binding(card.key) ? '来自角色卡绑定'
    : binding(preset.key) ? '来自预设绑定' : '默认规则';
  const count = (n: number) => n ? n+' 条' : '未设置';
  const currentScope = () => currentStarMemFilterCard().key === card.key && currentStarMemFilterPreset().key === preset.key;
  const discard = () => dirty
    ? confirmText('放弃未保存的过滤修改？', '上次保存的方案不会变。', '放弃修改', true)
    : Promise.resolve(true);
  useLayoutEffect(() => {
    mayClose.current = discard;
    return () => { mayClose.current = null; };
  });
  const edit = (key: keyof StarMemFilterRules, value: string) => setDraft(d => ({...d, [key]: value}));
  const toggleTag = (key: 'excludeTags' | 'extractTags', tag: string) => {
    const tags = parseStarMemTagList(draft[key]);
    const eq = (x: string) => x.toLowerCase() === tag.toLowerCase();
    edit(key, (tags.some(eq) ? tags.filter(t => !eq(t)) : [...tags, tag]).join(', '));
  };
  const update = (fn: (current: StarMemConfig) => StarMemConfig) => updateStarMemConfig(fn, {flush:true});
  const choose = async (id: string | null) => {
    if (cfg.filterSelection === id || !await discard() || !currentScope()) return;
    const next = update(p => ({...p, filterSelection: id}));
    setDraft(normalizeStarMemFilterRules(getActiveStarMemFilter(next)));
  };
  const bind = async (key: string, id: string | null) => {
    if (!key || !currentScope()) return;
    const changed = bindStarMemFilter(cfg, key, id);
    const changesActive = resolveStarMemFilter(changed, preset.key, card.key).id !== active.id;
    if (changesActive && (!await discard() || !currentScope())) return;
    // Editing an automatic rule never silently cancels the user's manual choice.
    update(p => bindStarMemFilter(p, key, id));
    setPicker(null);
  };
  const save = () => {
    if (errors.length || !dirty || !currentScope()) return;
    update(p => saveStarMemFilterProfile(p, {...active, ...draft}));
    setDraft(normalizeStarMemFilterRules(draft));
  };
  const saveAs = async () => {
    if (errors.length || cfg.filterProfiles.length >= MAX_FILTER_PROFILES) return;
    const entered = await askText('另存过滤方案', '', '保存并使用', '方案名称', 'save');
    const name = entered?.slice(0, 48).trim();
    if (!name) return;
    if (getStarMemConfig().filterProfiles.some(p => p.name === name) || name === '默认规则') {
      toast('warning', '已有同名过滤方案，请换个名字。', MEMORY_NAME);
      return;
    }
    update(p => saveStarMemFilterProfile(p, {id: makeLocalId('filter'), name, ...draft}));
  };
  const remove = async () => {
    if (active.id === DEFAULT_FILTER_ID) return;
    if (!await confirmText('删除「' + active.name + '」？', '方案和它的全部角色卡、预设绑定会移除；聊天原文和已记录的记忆不会改变。', '删除方案', true, 'delete')) return;
    update(p => deleteStarMemFilter(p, active.id));
  };
  const labels = {
    excludeTags: ['自定义排除标签', '如：水印, gw_status, 小剧场', '已排除'],
    extractTags: ['仅提取正文标签（留空读整楼）', '如：正文, content', '仅提'],
  } as const;
  const bindingRow = (scope: 'card' | 'preset', label: string, {key, name}: typeof card) => {
    const boundId = binding(key);
    const boundName = cfg.filterProfiles.find(p=>p.id===boundId)?.name;
    return <div>
      <button data-stn-part="list-row" class="mem-review" type="button" aria-expanded={picker===scope} disabled={!key}
        onClick={()=>setPicker(picker===scope ? null : scope)}>
        <span>{label} · {name || '未选择'}</span><b>{key ? (boundName || '绑定方案')+' ›' : '不可绑定'}</b>
      </button>
      {picker===scope && <div class="mem-result-links">
        {cfg.filterProfiles.map(p=><button key={p.id} type="button" data-stn-action="choice" class="stm-mem-chip" aria-pressed={boundId===p.id}
          onClick={()=>void bind(key,p.id)}>{p.name}</button>)}
        {boundId && <button data-stn-action="text" type="button" class="mem-help" onClick={()=>void bind(key,null)}>解除绑定</button>}
        {!cfg.filterProfiles.length && <button data-stn-intent="save" data-stn-action="text" type="button" class="mem-help" onClick={()=>void saveAs()}>先另存为方案</button>}
      </div>}
    </div>;
  };
  return <div class="stm-mem-fold-stack mem-filter-editor">
    <div class="mem-summary mem-heading">
      <div><small>当前使用</small><b>{active.name}</b></div>
      <span data-stn-part="badge" class="mem-filter-source">{source}</span>
    </div>
    <div class="mem-heading">
      <SwipeRail ariaLabel="切换正文过滤方案">
        <button type="button" data-stn-action="choice" class="stm-mem-chip" aria-pressed={cfg.filterSelection===null} onClick={()=>void choose(null)}>自动跟随</button>
        <button type="button" data-stn-action="choice" class="stm-mem-chip" aria-pressed={cfg.filterSelection===DEFAULT_FILTER_ID} onClick={()=>void choose(DEFAULT_FILTER_ID)}>默认规则</button>
        {cfg.filterProfiles.map(p=><button type="button" key={p.id} data-stn-action="choice" class="stm-mem-chip"
          aria-pressed={cfg.filterSelection===p.id} onClick={()=>void choose(p.id)}>{p.name}</button>)}
      </SwipeRail>
      <button data-stn-action="text" type="button" class="mem-help" aria-expanded={picker==='manage'} onClick={()=>setPicker(picker==='manage'?null:'manage')}>管理 ›</button>
    </div>
    {picker==='manage' && <div class="mem-result-links">
      {cfg.filterProfiles.map(p=><button data-stn-part="icon" type="button" key={p.id} data-stn-action="tool" class="mem-help" onClick={()=>void choose(p.id)}>{p.name}</button>)}
      <button data-stn-intent="save" data-stn-action="text" type="button" class="mem-help" onClick={()=>void saveAs()}>另存为方案</button>
      {active.id!==DEFAULT_FILTER_ID && <button data-stn-intent="delete" data-stn-part="icon" type="button" class="mem-help mem-warning" onClick={()=>void remove()}>删除此方案</button>}
    </div>}
    <div>
      <b>自动应用</b>
      {bindingRow('card','当前角色卡',card)}
      {bindingRow('preset','当前聊天预设',preset)}
      <small>{cfg.filterSelection!==null ? '手动选择优先，点「自动跟随」启用绑定。' : '角色卡优先，其次预设，都没绑定就用默认规则。'}</small>
    </div>
    <div class="mem-heading"><b>清洗规则</b>
      <button data-stn-intent="check" data-stn-action="text" type="button" class="mem-help" onClick={()=>{setDetails(detectLatestAiFloorDetailTitles());setExcludeOpen(true);}}>检测本楼</button>
    </div>
    {(['excludeTags','extractTags'] as const).map(key=>{
      const chosen = new Set(parseStarMemTagList(draft[key]).map(t=>t.toLowerCase()));
      const exclude = key==='excludeTags';
      return <MemFold key={key} title={exclude ? '排除标签' : '只读取正文标签'}
        open={exclude ? excludeOpen : undefined} onOpenChange={exclude ? setExcludeOpen : undefined}
        meta={count(chosen.size + (exclude ? selectedDetailTitles.length : 0))}>
        <label class="stm-mem-field"><span>{labels[key][0]}</span>
          <input class="text_pole" value={draft[key]} placeholder={labels[key][1]} onInput={e=>edit(key,e.currentTarget.value)} />
        </label>
        {detected.length>0 && <div class="stm-mem-pills">{detected.map(tag=><button key={tag} type="button"
          class={'stm-mem-pill is-pick'+(chosen.has(tag.toLowerCase())?' is-active':'')}
          aria-pressed={chosen.has(tag.toLowerCase())} onClick={()=>toggleTag(key,tag)}>
          {chosen.has(tag.toLowerCase()) ? labels[key][2]+' ' : ''}{'<'+tag+'>'}
        </button>)}</div>}
        {exclude && <div class="stm-mem-field">
          <label class="stm-mem-field"><span>排除的折叠标题（每行一个，完整相同才匹配）</span>
            <textarea class="text_pole" rows={2} value={draft.excludeDetailTitles}
              onInput={e=>edit('excludeDetailTitles',e.currentTarget.value)}/>
          </label>
          {details!==undefined && <div role="status" class="stm-mem-field">
            <small>{details?.titles.length ? '第 '+details.floor+' 楼找到以下折叠：' : '最近一条 AI 回复没有检测到带标题的折叠。'}</small>
            {details?.titles.map(title=><button data-stn-part="icon" type="button" key={title} data-stn-action="tool" class="mem-help"
              disabled={selectedDetailTitles.includes(title) || selectedDetailTitles.length>=60}
              onClick={()=>edit('excludeDetailTitles',[...selectedDetailTitles,title].join("\n"))}
            >{selectedDetailTitles.includes(title)?'已加入：':'加入排除：'}{title}</button>)}
          </div>}
          <small>检测不会自动删除。加入后点「保存修改」，当前方案才会排除所有同名折叠；聊天原文不变。</small>
        </div>}
      </MemFold>;
    })}
    <MemFold title="排除正则" meta={count(draft.excludeRegex.split(/\r?\n/).filter(line=>line.trim()).length)}>
    <label class="stm-mem-field"><span>自定义排除正则（每行一条，可留空）</span>
      <textarea class="text_pole" rows={3} value={draft.excludeRegex} onInput={e=>edit('excludeRegex',e.currentTarget.value)} />
    </label>
    </MemFold>
    {errors.length>0 && <small role="status" class="mem-warning">{errors.map(e=>'第 '+e.line+' 行正则有误：'+e.error).join('；')}</small>}
    {example && <MemFold title="最新一楼清洗结果预览" meta={'使用已保存规则 · 第 '+example.floor+' 楼：'+example.rawLength+'→'+example.cleanedLength+' 字'}>
      <pre class="stm-mem-preview-box">{example.cleanedText || '（清洗后为空，请检查规则）'}</pre>
    </MemFold>}
    <small>{dirty?'有修改尚未保存。':'点开一项再编辑，不用把全部规则铺满。'}</small>
    <div class="mem-dialog-actions">
      {active.id!==DEFAULT_FILTER_ID && <button data-stn-intent="delete" data-stn-part="icon" type="button" class="mem-help mem-warning" onClick={()=>void remove()}>删除方案</button>}
      <button data-stn-intent="save" data-stn-action="text" type="button" class="mem-help" disabled={!!errors.length || cfg.filterProfiles.length>=MAX_FILTER_PROFILES} onClick={()=>void saveAs()}>另存为方案</button>
      <button data-stn-intent="save" type="button" class="stn-btn stn-btn-primary" disabled={!dirty || !!errors.length} onClick={save}>保存修改</button>
    </div>
  </div>;
}
