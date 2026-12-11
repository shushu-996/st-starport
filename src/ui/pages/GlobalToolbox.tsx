import { BgShadeRow } from './BgShadeRow';
/**
 * 全局工具箱：按酒馆自己的东西分标签——预设、世界书、正则、插件、美化，加一个备份。
 * 「对所有卡生效」不再是一个标签，而是每样东西身上的标记（全局开着 / 正在用）。
 *
 * 交互规则（整个工具箱一致）：
 * - 结尾有 › 的整行：在这里打开详情，顶部「‹ 返回」回来，不跳去别处；
 * - 结尾有 ↗ 的：去酒馆自己的面板或网页；
 * - 开关就是开关，按钮就是按钮；其余文字不可点，也不上色。
 */
import { signal } from '@preact/signals';
import { createPortal } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  MAX_PINNED_GLOBAL_TABS,
  desktopGlobalTabOrder,
  pinGlobalTab,
  resolveOrderedGlobalTabs,
  setPinnedGlobalTabs,
  toggleGlobalTabVisible,
  unpinGlobalTab,
  type GlobalTabPrefs,
} from '../../core/tabPrefs';
import { recordRecentModule, type ModuleSearchEntry } from '../../core/recentModules';
import { APP_NAME, askText, confirmText, ctx, currentCharacter, loaded, saveSettings, settings, toast, type Any } from '../../st/st';
import { createPersona, currentPersona, deletePersona, lockChatPersona, personaCards, personaDesc, personaImage, personaLabel, personaName, personaThumb, personaTitle, pickAvatar, renamePersona, setPersonaAvatar, setPersonaDesc, setPersonaTitle, switchUserAvatarSafely, type PickedAvatar } from '../../st/personas';
import {
  allCharacters,
  archiveVersion,
  buildOverview,
  cardInfo,
  cardsMissingWorld,
  cardsWithRegexSummary,
  currentPresetName,
  globalRegexScripts,
  dropRecord,
  exportArchive,
  importAllMissingWorlds,
  importArchive,
  presetNames,
  presetPromptGroupCount,
  presetsWithRegexCounts,
  relink,
  setCardTheme,
  switchPreset,
  thumbnailUrl,
  worldNames,
  zhCompare,
  type CardInfo,
} from '../../tools/cards/cards';
import { envReport, refreshEnv } from '../../tools/env/env';
import { currentBookScopes } from '../../tools/flow/capture';
import { compareVersions, setSeries, sourceFor, sourcesTick, updateSource, type SourceKind } from '../../tools/sources';
import { openDrawer } from '../../shell/drawers';
import { shortSaveName } from '../../shell/recent';
import { openBookInEditor } from '../../shell/worldNote';
import { Empty, NavRow, CheckRow, Tag, Toggle, useTokenCount } from '../common';
import { attachBook, detachBook, globalValue, heldByCard, keptForCard, modelHolder, presetModel, setCardItem, setGlobal, setGlobalModel, setPresetModel, trueGlobalWorlds } from '../../tools/env/setup';
import { currentModel, modelLabel, modelsApply, presetBindsConnection, presetConnection, sameModel, SOURCE_LABEL, stModelList, type ModelChoice } from '../../tools/model';
import type { ComponentChildren } from 'preact';
import { nativeDrawersOn } from '../../shell/nativeMode';
import {
  activeLooksSubMode,
  currentDetail,
  detailStack,
  GLOBAL_TAB_GROUPS,
  GLOBAL_TAB_ICONS,
  GLOBAL_TAB_LABELS,
  globalTab,
  goBack,
  openDetail,
  openStarPortPreset,
  openStarPortWorldbook,
  requestedLooksSubMode,
  requestedPluginFocus,
  requestedPreset,
  requestedPresetParamField,
  requestedSettingsFocus,
  requestedWardrobeTarget,
  requestedWorldBook,
  setGlobalTab,
  VIEW_LABELS,
  type GlobalTab,
  type LooksSubMode,
} from '../views';
import { ExtensionSettingsHost } from '../ExtensionSettingsHost';
import { GeneralSettingsPage } from './GeneralSettingsPage';
import { PresetParamsView } from './PresetParamsView';
import { getBoundScriptsForTheme, listGlobalScriptOptions, themeBindTick, toggleThemeScriptBinding } from '../../tools/studio/themeBind';
import { thInstalled, thTick } from '../../tools/scripts/th';
import { ApiModelsPage } from './ApiModelsPage';
import { apiLiveTick, apiVaultEntries, apiVaultLoaded, ensureApiVaultLoaded } from '../../tools/studio/apiVault';
import { studioTick, themeModsMap, updateThemePalette } from '../../tools/studio/themeStudio';
import { RegexHubSection } from './RegexHubSection';
import { BigAvatarStudioCard, CoversAndTextsPanel, FontsTypoPanel, MaterialLabPanel, PaletteRemapPanel } from './ThemeStudioView';
import {
  BottomSheetDrawer,
  ChatBackgroundSection,
  CollapsibleSectionCard,
  FullScreenCharacterPicker,
  FullScreenGlobalWorldPicker,
  FullScreenPresetModelPicker,
  LazyFolderList,
  SymmetricDetailHead,
  type DetailOverflowItem,
} from './LibraryWorkbench';
import { perfEngineOn, perfFloorWindowOn, setPerfEngineEnabled, setPerfFloorWindowEnabled } from '../../tools/perfEngine';
import { lockLatestOnDeleteOn, setLockLatestOnDeleteEnabled } from '../../tools/deleteScrollGuard';
import { openFloorCatalog, tapPureReadingOn, setTapPureReadingEnabled } from '../FloorCatalogDialog';
import { chatVisionOn, chatVisionQuickBtnOn, setChatVisionEnabled, setChatVisionQuickBtnEnabled } from '../../tools/chatVision';
import { DuplicatePluginScanner } from '../DuplicatePluginScanner';
import { installPlugin } from '../../tools/importer';
import { askUpdate, checkForUpdate, checkingUpdate, installedVersion, newVersion } from '../../tools/update';
import { DropHint, ImportButton, installWindowDrop, openImport, useDropImport, windowDrag } from '../quickImport';
import { getCompatStorage, STN_LOOK } from '../../core/legacyCompat';
import { CardPage } from './CardPage';
import { GlobalRegexList, ItemRow, openRegexManager, PluginList, SubItemList } from './GlobalPage';
import { trash, TRASH_LABEL, type TrashKind } from '../../tools/trash';
import { isBuiltinOnlyTheme } from '../../tools/nativeThemeTrash';
import { charsTick } from '../../shell/characters';
import { bindPersona, NotesSection, organizing, personaTick, Section, unbindPersona, useOrganize, watchPersonas } from './parts';
import { QUOTE_COLORS, type LookKind } from '../../core/quote';
import { personaStatus } from '../../shell/StatusBar';
import { CardsTablePage } from './CardsTable';
import { scopeSegment, ScopePage, ScopeRows, useScopeData } from './scope';
import { regexHubTick } from '../../tools/studio/regexHub';
import { LOOK_COPY, LOOK_NAME } from '../copy';
import {
  applyWardrobeSnapshot,
  ecosystemTick,
  openPersonaWardrobe,
  openPromptStitcher,
  stitcherAvailable,
  wardrobeAvailable,
  wardrobeMetaOf,
} from '../../tools/ecosystem';
import { CompanionTakeoverBanner, EmbeddedStitcherView, EmbeddedWardrobeView } from '../EmbeddedWorkbenches';
import { mesLayoutOn, setMesLayout } from '../../shell/mesActions';
import { compact, shellOn } from '../../shell/Shell';
import { PresetScriptsSection, ScriptsPage } from './ScriptsPage';
import { IllustGlobalPage } from './IllustGlobalPage';
import { VoiceStudioPage } from './VoiceStudioPage';
import { WishPoolPage } from './WishPoolPage';
import { NotebookView } from '../NotebookView';
import { AvatarRotationPage, AvatarRotationWorkspace } from './AvatarRotationPage';
import { MenuHead, MenuOpt, ModelForm, PickRow, Popup, type Opt } from './setupParts';
import { MoreMenu } from '../Menu';
import { applyStoredLookProfile, allLookProfiles, deleteLookProfile, importLookProfileJson, lookProfilesTick, saveCurrentAsLookProfile } from '../../tools/lookProfiles';
import { serializeLookProfile, type LookProfile } from '../../core/lookProfile';
import {
  ACCENTS, AUTO_ACCENT_ID, accentId, currentStTheme, derivedAccent, loadThemes, LOOKS, lookId, lookOn, quoteId, READ_WIDTHS, readWidth, setAccent, setQuoteColor, setReadWidth, setStChatWidth, stChatWidth, stThemes, themeHasCss, themesLoading,
  useBuiltInLook, useStTheme, type StTheme,
} from '../../look/look';

// ------------------------------------------------------------ shared ---

/** Names of every preset / worldbook / theme, for series and version lists. */

/** 全部卡的总览：几百张卡时一次要几十毫秒。卡、档案、来源都没变时，各页面重画直接用上次的 */
let ovCache: { key: string; val: ReturnType<typeof buildOverview> } | null = null;
function overview(): ReturnType<typeof buildOverview> {
  const key = `${archiveVersion.value}|${charsTick.value}|${sourcesTick.value}|${ctx().characters?.length ?? 0}`;
  if (ovCache?.key !== key) ovCache = { key, val: buildOverview() };
  return ovCache.val;
}

function namesOf(kind: SourceKind): string[] {
  if (kind === 'preset') return presetNames();
  if (kind === 'theme') return stThemes.value.map((t) => t.name);
  return worldNames();
}

function openItem(kind: SourceKind, name: string, back: string): void {
  if (kind === 'preset') openDetail({ kind: 'preset', name }, back);
  else if (kind === 'theme') openDetail({ kind: 'theme', name }, back);
  else openDetail({ kind: 'world', name }, back);
}

function cardsOf(list: CardInfo[] | undefined): string {
  if (!list?.length) return '';
  return list.length <= 2 ? list.map((c) => c.name).join('、') : `${list.slice(0, 2).map((c) => c.name).join('、')} 等 ${list.length} 张卡`;
}

function openWorldInST(name: string): void {
  openDrawer('worldinfo');
  setTimeout(() => openBookInEditor(name), 300);
}

function useDesktopLibrarySplit(hostRef: { current: HTMLElement | null }): boolean {
  const [wide, setWide] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 900px)').matches
      : false,
  );
  const [inDock, setInDock] = useState(false);

  useEffect(() => {
    setInDock(Boolean(hostRef.current?.closest('.stn-dock')));
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = (ev: MediaQueryListEvent) => setWide(ev.matches);
    setWide(mq.matches);
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    else mq.addListener?.(onChange);
    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange);
      else mq.removeListener?.(onChange);
    };
  }, [hostRef]);

  return wide && !inDock;
}

function DeleteOne({ kind, name, locked, note, onDeleted }: { kind: TrashKind; name: string; locked?: string | null; note?: string; onDeleted?: () => void }) {
  const [busy, setBusy] = useState(false);
  const label = TRASH_LABEL[kind];
  if (locked) return null;
  return (
    <div class="stm-danger-foot">
      {kind === 'theme' && note && <small class="stn-muted">{note}</small>}
      <button type="button" class="stn-btn stn-btn-small stn-btn-danger" disabled={busy} onClick={async () => {
        const ok = kind === 'theme' || await confirmText(`删除${label}「${name}」？`, `${note ? `${note}\n\n` : ''}删除前自动备份。删除后 15 秒内可撤销。`, '删除');
        if (!ok) return;
        setBusy(true);
        try { if (await trash(kind, [name])) { if (kind !== 'regex') updateSource(kind as SourceKind, name, { author: '', links: [], series: '', version: '', notes: '' }); if (onDeleted) onDeleted(); else goBack(); } } finally { setBusy(false); }
      }}>{busy ? '正在删除…' : `删除此${label}`}</button>
    </div>
  );
}

/** 详情工作台顶卡：标题、状态徽标与操作按钮收纳在同一张现代横幅卡内，告别裸标题 + 空灰盒堆叠。 */
function DetailHead({ title, tags, note, actions, children }: { title: string; tags?: preact.ComponentChildren; note?: preact.ComponentChildren; actions?: preact.ComponentChildren; children?: preact.ComponentChildren }) {
  return (
    <section class="stm-detail-hero-card">
      <div class="stm-detail-hero-row">
        <div class="stm-detail-hero-title">
          <h2>{title}</h2>
          {tags}
        </div>
        {actions && <div class="stm-detail-hero-acts">{actions}</div>}
      </div>
      {note && <div class="stm-detail-hero-note">{note}</div>}
      {children}
    </section>
  );
}

/**
 * 关联/专属角色卡：扁平单层卡 + 胶囊芯片展示，点击「+ 分配角色 / + 关联角色」打开全屏可搜索大屏选择器。
 */
function BoundCards({ title, hint, cards, back, onAdd, onRemove, removeText = '取消专用', addLabel = '+ 分配角色', fixed }: {
  title: string; hint?: string; cards: { avatar: string; name: string }[]; back: string; empty?: string;
  onAdd: (c: { avatar: string; name: string }) => unknown; onRemove: (c: { avatar: string; name: string }) => unknown;
  removeText?: string; addLabel?: string; fixed?: (avatar: string) => string | null; note?: string;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const boundSet = useMemo(() => new Set(cards.map((c) => c.avatar)), [cards]);

  return (
    <section class="stm-flat-card stm-bound-card">
      <div class="stm-bound-head">
        <div class="stm-bound-head-left">
          <h3 class="stm-flat-card-title">{title}{cards.length > 0 ? ` (${cards.length})` : ''}</h3>
          {hint && <small class="stn-muted">{hint}</small>}
        </div>
        <button type="button" class="stn-btn stn-btn-small" onClick={() => setPickerOpen(true)}>
          {addLabel}
        </button>
      </div>
      {cards.length > 0 ? (
        <div class="stm-bound-pills">
          {cards.map((c) => {
            const why = fixed?.(c.avatar);
            return (
              <span key={c.avatar} class={`stm-bound-pill ${why ? 'is-fixed' : ''}`} title={why ?? undefined}>
                <button
                  type="button"
                  class="stm-bound-pill-name"
                  onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back)}
                >
                  {c.name}
                  {why && <small class="stm-bound-fixed-tag">主绑</small>}
                </button>
                {!why && (
                  <button
                    type="button"
                    class="stm-bound-pill-x"
                    aria-label={`${removeText}「${c.name}」`}
                    title={removeText}
                    onClick={() => { void onRemove(c); }}
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>
      ) : (
        <small class="stn-muted">暂未分配角色卡。</small>
      )}
      <FullScreenCharacterPicker
        open={pickerOpen}
        title={title}
        boundAvatars={boundSet}
        fixedReason={fixed}
        onToggle={async (c, nextBound) => {
          if (nextBound) await onAdd(c);
          else await onRemove(c);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </section>
  );
}

/**
 * 点了没在用的预设的「编辑预设」「编辑正则」：酒馆只能编辑正在用的预设，问一句要不要先换到它；换好就直接打开编辑面板。
 */
async function editOtherPreset(name: string, what: 'preset' | 'regex'): Promise<void> {
  const [title, text, ok] = what === 'preset' ? POP_PRESET : POP_REGEX;
  if (!(await confirmText(title, text, ok))) return;
  if (!(await switchPreset(name))) return;
  if (what === 'preset') openDrawer('preset');
  else openRegexManager('preset');
}
const POP_PRESET = ['换到这个预设再编辑？', '酒馆只能编辑正在用的预设。', '换好就编辑'];
const POP_REGEX = ['换到这个预设再编辑正则？', '酒馆只能编辑正在用的预设里的正则。', '换好就编辑'];

/**
 * 预设自带正则：默认折叠为单行手风琴（展示已启用 X / Y 条 + 右侧「允许运行」总开关），
 * 仅在点击展开后才挂载搜索框和逐条开关 DOM，彻底杜绝初次进入卡顿。
 */
function PresetRegexSection({ name, isCurrent }: { name: string; isCurrent: boolean }) {
  const report = envReport.value;
  let list: { scriptName?: string; disabled?: boolean }[] = [];
  try { list = ctx().getPresetManager()?.getCompletionPresetByName?.(name)?.extensions?.regex_scripts ?? []; } catch { /* 读不到就当没有 */ }
  if (!list.length) return null;
  const on = list.filter((r) => !r.disabled).length;
  const live = isCurrent ? report?.items.find((i) => i.id === 'rx:p') : undefined;
  return (
    <CollapsibleSectionCard
      title="预设自带正则"
      summary={`已启用 ${on} / ${list.length} 条 · 默认折叠不拖卡`}
      trailing={
        live?.toggle ? (
          <Toggle
            checked={live.enabled}
            onChange={(v) => { void Promise.resolve(live.toggle?.(v)).then(() => refreshEnv()); }}
            title="允许 / 不允许这个预设的正则运行"
          />
        ) : undefined
      }
    >
      {() => (
        <>
          <div class="stm-acc-inner-bar">
            <small class="stn-muted">
              {isCurrent ? '使用此预设时生效。' : '未启用此预设；酒馆仅支持直接开关正在用的预设正则。'}
            </small>
            <button
              type="button"
              class="stn-btn stn-btn-small"
              aria-disabled={!isCurrent}
              onClick={() => (isCurrent ? openRegexManager('preset') : void editOtherPreset(name, 'regex'))}
            >
              编辑正则 ↗
            </button>
          </div>
          {live?.subItems ? (
            <SubItemList items={live.subItems} groupOff={!live.enabled} />
          ) : (
            <div class="stn-rx-list">
              {list.map((r, i) => (
                <div key={i} class={`stn-rx-line ${r.disabled ? 'off' : ''}`}>
                  <i class="fa-solid fa-circle stn-rx-dot" aria-hidden="true" />
                  <span>{r.scriptName || '(未命名正则)'}</span>
                  {r.disabled && <small>已停用</small>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </CollapsibleSectionCard>
  );
}

/** Up to three overlapping card avatars, then +N. */
function AvatarStack({ cards }: { cards: { avatar: string; name: string }[] }) {
  if (!cards.length) return null;
  return (
    <span class="stn-avstack" title={cards.map((c) => c.name).join('、')}>
      {cards.slice(0, 3).map((c) => <img key={c.avatar} src={thumbnailUrl(c.avatar)} alt="" loading="lazy" />)}
      {cards.length > 3 && <span class="stn-avstack-more">+{cards.length - 3}</span>}
    </span>
  );
}

// ----------------------------------------------------------- presets ---

let stitcherTargetSeq = 0;

function PresetsPage() {
  void archiveVersion.value;
  void sourcesTick.value;
  const pageRef = useRef<HTMLDivElement>(null);
  const desktopLibSplit = useDesktopLibrarySplit(pageRef);
  const presetRequest = requestedPreset.value;
  const paramFieldRequest = requestedPresetParamField.value;
  const [tabMode, setTabMode] = useState<'manage' | 'stitch' | 'params' | 'library'>(() =>
    paramFieldRequest ? 'params' : 'manage',
  );
  const [focusParamField, setFocusParamField] = useState<'context' | 'reply' | null>(() => paramFieldRequest);
  const [focusReq, setFocusReq] = useState<{ name: string; seq: number } | null>(() =>
    presetRequest ? { name: presetRequest, seq: ++stitcherTargetSeq } : null,
  );
  useEffect(() => {
    if (presetRequest === null) return;
    if (presetRequest) setFocusReq({ name: presetRequest, seq: ++stitcherTargetSeq });
    setTabMode('manage');
    requestedPreset.value = null;
  }, [presetRequest]);
  useEffect(() => {
    if (!paramFieldRequest) return;
    setFocusParamField(paramFieldRequest);
    setTabMode('params');
    requestedPresetParamField.value = null;
  }, [paramFieldRequest]);
  const names = presetNames();
  const cur = currentPresetName();
  const [selectedPreset, setSelectedPreset] = useState<string | null>(() => cur || names[0] || null);
  const [mobileDetailName, setMobileDetailName] = useState<string | null>(null);
  const activePreset = selectedPreset && names.includes(selectedPreset)
    ? selectedPreset
    : (names.includes(cur) ? cur : names[0] ?? null);
  const ov = tabMode === 'library' ? overview() : null;
  const global = String(globalValue('preset') ?? cur);
  const held = heldByCard('preset');
  const back = GLOBAL_TAB_LABELS.presets;
  const orgCtrl = useOrganize('preset');
  const org = orgCtrl.on;

  const openPresetPick = (name: string) => {
    setSelectedPreset(name);
    if (!desktopLibSplit) setMobileDetailName(name);
  };

  const openPresetInWorkbench = (name: string, mode: 'manage' | 'stitch' = 'manage') => {
    setMobileDetailName(null);
    setFocusReq({ name, seq: ++stitcherTargetSeq });
    setTabMode(mode);
  };

  // 紧凑单层「全局预设」条：移除 209 项 <select> 与 4 个重复跳转按钮
  const globalStrip = !org && (
    <section class="stm-flat-card stm-global-strip">
      <div class="stm-global-strip-main">
        <div class="stm-global-strip-meta">
          <span class="stm-global-strip-label">全局预设</span>
          {global === cur ? <Tag tone="accent">正在用</Tag> : held ? <Tag>当前卡用专用</Tag> : null}
        </div>
        <div class="stm-global-strip-name">{global || '未设置'}</div>
      </div>
      {global && (
        <button type="button" class="stn-btn stn-btn-small" onClick={() => openPresetPick(global)}>
          详情
        </button>
      )}
    </section>
  );

  // 列表行严禁调用 presetPromptGroupCount / presetRegexCount，仅展示轻量标签（零全量扫描）
  const presetFolderList = (
    <LazyFolderList
      kind="preset"
      names={names}
      title="预设库"
      unit="套"
      back={back}
      organize={orgCtrl}
      showOverflowMenu
      selectedName={desktopLibSplit ? activePreset : null}
      onSelectItem={openPresetPick}
      sub={(n) => {
        const v = sourceFor('preset', n);
        return [v.author && `作者 ${v.author}`, v.version && `v${v.version}`].filter(Boolean).join(' · ');
      }}
      trail={(n) => {
        const cnt = ov?.byPreset.get(n)?.length ?? 0;
        return (
          <span class="stm-row-tags">
            {cnt > 0 && <Tag>{cnt} 卡</Tag>}
            {n === cur ? <Tag tone="accent">正在用</Tag> : n === global ? <Tag>全局</Tag> : null}
          </span>
        );
      }}
      locked={(n) => (n === cur ? '正在用' : n === global ? '全局预设' : null)}
      deleteNote={(list) => {
        const used = list.filter((n) => ov?.byPreset.get(n)?.length);
        return used.length ? `这些预设有卡专用：${used.map((n) => `「${n}」`).join('')}。删除后这些卡改用全局的预设。` : '';
      }}
      searchPlaceholder={`搜索 ${names.length} 个预设名称或备注…`}
    />
  );

  const isWorkbench = tabMode === 'manage' || tabMode === 'stitch';

  return (
    <div ref={pageRef} class={`stn-page${isWorkbench ? ' stm-resource-workbench-page' : ''}${org ? ' stm-org-page' : ''}`}>
      <CompanionTakeoverBanner />
      {!org && (
        <div class="stm-resource-tabs" role="group" aria-label="预设工作台">
          <button type="button" aria-pressed={tabMode === 'manage'} onClick={() => setTabMode('manage')}>排序管理</button>
          <button type="button" aria-pressed={tabMode === 'stitch'} onClick={() => setTabMode('stitch')}>预设缝合</button>
          <button type="button" aria-pressed={tabMode === 'params'} onClick={() => setTabMode('params')}>生成参数</button>
          <button type="button" aria-pressed={tabMode === 'library'} onClick={() => setTabMode('library')}>全局与预设库</button>
        </div>
      )}
      {isWorkbench ? (
        <EmbeddedStitcherView domain="preset" view={tabMode} targetRequest={focusReq} />
      ) : tabMode === 'params' ? (
        <PresetParamsView focusField={focusParamField} onFocusHandled={() => setFocusParamField(null)} />
      ) : org ? (
        presetFolderList
      ) : desktopLibSplit ? (
        <div class="stm-lib-split">
          <div class="stm-lib-left">
            {globalStrip}
            {presetFolderList}
          </div>
          <div class="stm-lib-right">
            {activePreset ? (
              <PresetDetail
                key={activePreset}
                name={activePreset}
                onOpenWorkbench={(n, m) => openPresetInWorkbench(n, m)}
                onDeleted={() => setSelectedPreset(null)}
              />
            ) : (
              <div class="stm-lib-empty">在左侧选择任意预设即可查看详情、专用模型、角色卡与备注</div>
            )}
          </div>
        </div>
      ) : (
        <div class="stm-lib-mobile-stack">
          {globalStrip}
          {presetFolderList}
          <BottomSheetDrawer
            open={Boolean(mobileDetailName)}
            title={mobileDetailName ?? '预设详情'}
            onClose={() => setMobileDetailName(null)}
          >
            {mobileDetailName && (
              <PresetDetail
                key={mobileDetailName}
                name={mobileDetailName}
                onOpenWorkbench={(n, m) => openPresetInWorkbench(n, m)}
                onDeleted={() => {
                  setMobileDetailName(null);
                  setSelectedPreset(null);
                }}
              />
            )}
          </BottomSheetDrawer>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------ models ---

// ----------------------------------------------------------- personas ---

/**
 * 全局人设 = 酒馆的默认人设：没设专用人设（没绑定、存档没锁定）的卡都用它。
 * 正在聊的卡用自己的人设时，换全局不动现在的人设，离开这张卡后生效。
 * 下面是全部人设：头像、名字、描述，点进去改（PersonaDetail），不用先换成正在用的。
 */
function openWardrobeAvatarRotation(id: string): void {
  openDetail({ kind: 'persona-avatar-rotation', id }, GLOBAL_TAB_LABELS.personas);
}

function PersonasPage() {
  const target = requestedWardrobeTarget.value;
  return (
    <div class="stn-page">
      <EmbeddedWardrobeView openRequest={target} initialAvatarId={target?.avatarId} openAvatarRotation={openWardrobeAvatarRotation} />
    </div>
  );
}

/** 设成全局人设。正在聊的卡用的就是全局人设时，马上换上。 */
async function setGlobalPersona(id: string): Promise<void> {
  const c = ctx();
  const now = personaStatus();
  const held = !!currentCharacter() && (now.source === 'chat' || now.source === 'character' || now.source === 'group');
  c.powerUserSettings.default_persona = id;
  c.saveSettingsDebounced();
  if (currentCharacter() && !held && now.avatar !== id) await switchUserAvatarSafely(id);
  personaTick.value++;
}

/** 一个人设自己的页面：头像、名字、描述，改完自动保存；下面是专用它的卡。 */
/** 正在用的人设是从哪来的（和酒馆选人设的顺序一样：存档锁定 > 卡 / 群专用 > 全局人设 > 手动换上）。 */
function personaWhy(source: string): string {
  if (source === 'chat') return '当前人设来源：存档锁定';
  if (source === 'character') return `当前人设来源：角色卡「${currentCharacter()?.name ?? ''}」专用`;
  if (source === 'group') return '当前人设来源：群聊专用';
  if (source === 'default') return '当前人设来源：全局人设';
  return '当前人设来源：手动选择';
}

function PersonaDetail({ id }: { id: string }) {
  void personaTick.value;
  void ecosystemTick.value;
  useEffect(watchPersonas, []);
  const pu = ctx().powerUserSettings ?? {};
  const [name, setName] = useState(personaName(id));
  const [desc, setDesc] = useState(personaDesc(id));
  const [title, setTitle] = useState(personaTitle(id));
  const [busy, setBusy] = useState(false);
  const tokens = useTokenCount(desc);
  if (pu.personas?.[id] === undefined) return <div class="stn-warn">找不到这个人设，可能被删除了。</div>;
  const cards = personaCards(id);
  const isDef = String(pu.default_persona ?? '') === id;
  const isNow = currentPersona() === id;
  const hasWardrobe = wardrobeAvailable();
  const wm = hasWardrobe ? wardrobeMetaOf(id) : null;
  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    try { await f(); } catch (e) { toast('error', `没能保存人设「${personaName(id)}」。请再试一次。（${(e as Error).message}）`); } finally { setBusy(false); personaTick.value++; }
  };
  const copy = () => run(async () => {
    const to = `${personaName(id)} 副本`;
    const nid = await createPersona({ name: to, description: personaDesc(id), from: id });
    toast('success', `已复制成「${to}」。`);
    openDetail({ kind: 'persona', id: nid }, personaName(id));
  });
  // 不常用的设置（描述放在哪一段、人设世界书、改名后同步旧消息）留在酒馆的人设面板里。
  // 酒馆只能改正在用的人设：不是正在用的，先问要不要换过去
  const advanced = async () => {
    if (!isNow) {
      if (!(await confirmText('切换人设并打开高级设置？', `酒馆只能编辑当前人设。继续会切换到「${personaName(id)}」（不会改锁当前存档）。`, '切换并打开'))) return;
      await switchUserAvatarSafely(id);
      personaTick.value++;
    }
    openDrawer('persona');
  };
  return (
    <div class="stn-page stn-card-page">
      <DetailHead title={personaName(id)}
        tags={<>{personaTitle(id) && <span class="stn-muted">{personaTitle(id)}</span>}{isNow && <Tag tone="accent">正在用</Tag>}{isDef && <Tag>全局</Tag>}{wm?.durationText && <Tag>已游玩 {wm.durationText}</Tag>}</>}
        note={isNow ? personaWhy(personaStatus().source) : undefined}
        actions={<>
          {!isDef && <button type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={busy} onClick={() => void run(() => setGlobalPersona(id))}>设为全局人设</button>}
          {hasWardrobe && <button type="button" class="stn-btn stn-btn-small" onClick={() => void openPersonaWardrobe()}><i class="fa-solid fa-shirt" aria-hidden="true" /> 在衣柜打开 ↗</button>}
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void copy()}><i class="fa-solid fa-copy" aria-hidden="true" /> 复制一份</button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => void advanced()}>高级设置 <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /></button>
        </>} />
      {wm && (wm.presets.length > 0 || wm.groups.length > 0 || wm.note) && (
        <Section title="衣柜分组与状态快照" hint="同步读取自「User 人设衣柜」，点击快照即可一键换上对应时期的描述与附加世界书">
          {wm.groups.length > 0 && (
            <div class="stn-row"><small class="stn-muted">所属分组：</small>{wm.groups.map((g) => <Tag key={g}>{g}</Tag>)}</div>
          )}
          {wm.note && <small class="stn-muted">衣柜备注：{wm.note}</small>}
          {wm.presets.length > 0 && (
            <div class="stm-folder-pills">
              {wm.presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  class={`stm-pill ${wm.activePresetId === p.id ? 'active' : ''}`}
                  onClick={() => void run(async () => {
                    await applyWardrobeSnapshot(id, p.id, false, isNow);
                    setDesc(personaDesc(id));
                  })}
                >
                  <i class="fa-solid fa-camera-retro" aria-hidden="true" /> {p.name}{wm.activePresetId === p.id ? ' · 当前' : ''}
                </button>
              ))}
            </div>
          )}
        </Section>
      )}
      <Section title="头像和资料">
        <div class="stn-persona-av">
          <img src={personaImage(id)} alt="" />
          <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => { const p = await pickAvatar(); if (p) await run(() => setPersonaAvatar(id, p)); }}>换头像</button>
          <button type="button" class="stn-btn stn-btn-small" onClick={() => openDetail({ kind: 'persona-avatar-rotation', id }, personaName(id))}>头像轮换 <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>
        </div>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">名字</span><small class="stn-field-hint">发送给 AI，作为故事中的称呼。</small></span>
          <input class="text_pole" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur(); }}
            onBlur={(e) => { const v = (e.currentTarget as HTMLInputElement).value.trim(); if (v) void run(() => renamePersona(id, v)); else setName(personaName(id)); }} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">备注名</span><small class="stn-field-hint">不发送给 AI，用于区分同名人设。</small></span>
          <input class="text_pole" value={title} placeholder="选填" onInput={(e) => setTitle((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur(); }}
            onBlur={(e) => { const v = (e.currentTarget as HTMLInputElement).value.trim(); setTitle(v); void run(() => setPersonaTitle(id, v)); }} />
        </label>
        <label class="stn-field">
          <span class="stn-field-head"><span class="stn-field-label">描述</span><small class="stn-field-hint">{tokens === null ? '发给 AI。' : `发给 AI · 约 ${tokens} Token`}</small></span>
          <textarea class="text_pole" rows={6} placeholder="简述人设的身份或背景。" value={desc} onInput={(e) => { const v = (e.currentTarget as HTMLTextAreaElement).value; setDesc(v); setPersonaDesc(id, v); }} />
        </label>
      </Section>
      <BoundCards title="专用角色卡" hint="与以下角色聊天时，自动切换至此人设。" cards={cards} back={personaName(id)} empty="暂无专用角色卡。"
        onAdd={(c) => { bindPersona(id, c.avatar); personaTick.value++; }} onRemove={(c) => { unbindPersona(id, c.avatar); personaTick.value++; }} />
      <button type="button" class="stn-btn stn-btn-small stn-btn-danger stn-delete-one" disabled={busy} onClick={async () => { if (await deletePersona(id, () => { personaTick.value++; })) { personaTick.value++; goBack(); } }}>删除人设</button>
    </div>
  );
}

/** 新建人设：头像、名字、描述。从某张卡点进来的（forCard），建好就给这张卡用；从某段聊天点进来的（forChat），建好就锁定在这段聊天上。 */
function PersonaNew({ forCard, forChat }: { forCard?: string; forChat?: string }) {
  const card = forCard ? (ctx().characters ?? []).find((x: { avatar: string }) => x.avatar === forCard) : null;
  const chatName = forChat ? shortSaveName(forChat, currentCharacter()?.name) : '';
  const [avatar, setAvatar] = useState<PickedAvatar | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const create = async () => {
    const n = name.trim();
    if (!n) return;
    setBusy(true);
    try {
      const id = await createPersona({ name: n, description: desc, avatar });
      // 还在那段聊天里才锁定（建的时候换了聊天，就只建不锁）
      if (forChat && ctx().getCurrentChatId?.() === forChat) {
        await lockChatPersona(id);
        toast('success', `已创建「${n}」，这段聊天现在用它。`);
      } else if (card) {
        bindPersona(id, card.avatar);
        if (currentCharacter()?.avatar === card.avatar && !ctx().chatMetadata?.persona) await switchUserAvatarSafely(id);
        toast('success', `已创建「${n}」，「${card.name}」现在用它。`);
      } else toast('success', `已创建「${n}」。`);
      personaTick.value++;
      goBack();
      openDetail({ kind: 'persona', id }, GLOBAL_TAB_LABELS.personas);
    } catch (e) {
      toast('error', `没能创建人设。请再试一次。（${(e as Error).message}）`);
    } finally { setBusy(false); }
  };
  return (
    <div class="stn-page">
      <div class="stn-detail-head"><h2>新建人设</h2></div>
      {forChat ? <small class="stn-muted">建好后只有这段聊天「{chatName}」用这个人设。</small>
        : card && <small class="stn-muted">建好后「{card.name}」就用这个人设。</small>}
      <div class="stn-page-cols">
        <div class="stn-page-group">
          <section class="stn-card-section">
            <div class="stn-persona-av">
              <img src={avatar?.url ?? 'img/user-default.png'} alt="" />
              <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={async () => { const p = await pickAvatar(); if (p) { if (avatar) URL.revokeObjectURL(avatar.url); setAvatar(p); } }}>选图片</button>
            </div>
            <label class="stn-field">
              <span class="stn-field-label">名字</span>
              <input class="text_pole" placeholder="比如：旅人" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)} />
            </label>
            <label class="stn-field">
              <span class="stn-field-label">描述</span>
              <textarea class="text_pole" rows={6} placeholder="简述人设的身份或背景。" value={desc} onInput={(e) => setDesc((e.currentTarget as HTMLTextAreaElement).value)} />
              <small class="stn-muted">这段会发给 AI。可以先空着，以后再写。</small>
            </label>
            <div class="stn-form-row">
              <button type="button" class="stn-btn stn-btn-primary" disabled={busy || !name.trim()} onClick={() => void create()}>创建</button>
              <button type="button" class="stn-btn" disabled={busy} onClick={goBack}>取消</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function PresetDetail({
  name,
  onDeleted,
  onOpenWorkbench,
}: {
  name: string;
  onDeleted?: () => void;
  onOpenWorkbench?: (name: string, mode?: 'manage' | 'stitch') => void;
}) {
  void archiveVersion.value;
  useEffect(() => { refreshEnv(); }, [name]);
  const cur = currentPresetName();
  const global = String(globalValue('preset') ?? cur);
  const ov = overview();
  const exists = presetNames().includes(name);
  const cards = ov.byPreset.get(name) ?? [];
  const hasStitcher = stitcherAvailable();
  const grpCount = exists ? presetPromptGroupCount(name) : 0;
  const [busy, setBusy] = useState(false);
  const toGlobal = name !== global && exists;
  const lockedReason = name === cur ? '正在用' : name === global ? '全局预设' : null;

  const handleDelete = async () => {
    if (lockedReason) return;
    const note = cards.length ? `有 ${cards.length} 张卡专用这个预设，删除后这些卡改用全局的预设。\n\n` : '';
    const ok = await confirmText(`删除预设「${name}」？`, `${note}删除前自动备份。删除后 15 秒内可撤销。`, '删除');
    if (!ok) return;
    setBusy(true);
    try {
      if (await trash('preset', [name])) {
        updateSource('preset', name, { author: '', links: [], series: '', version: '', notes: '' });
        if (onDeleted) onDeleted();
        else goBack();
      }
    } finally {
      setBusy(false);
    }
  };

  const overflowItems: DetailOverflowItem[] = exists
    ? [
        ...(hasStitcher
          ? [
              {
                key: 'stitch',
                label: '去双栏缝合 ↗',
                onClick: () => {
                  if (onOpenWorkbench) onOpenWorkbench(name, 'stitch');
                  else void openPromptStitcher('preset', name);
                },
              },
              {
                key: 'convert',
                label: '转世界书 ↗',
                onClick: () => { void openPromptStitcher('convert', name); },
              },
            ]
          : []),
        ...(nativeDrawersOn.value
          ? [{
              key: 'native',
              label: '酒馆原生面板 ↗',
              onClick: () => {
                if (name === cur) openDrawer('preset');
                else void editOtherPreset(name, 'preset');
              },
            }]
          : []),
        {
          key: 'delete',
          label: '删除此预设',
          danger: true,
          disabled: Boolean(lockedReason) || busy,
          note: lockedReason ? `不可删（${lockedReason}）` : undefined,
          onClick: () => { void handleDelete(); },
        },
      ]
    : [];

  return (
    <div class="stm-detail-stack">
      <SymmetricDetailHead
        title={name}
        tags={
          <>
            {name === cur && <Tag tone="accent">正在用</Tag>}
            {name === global && <Tag>全局预设</Tag>}
            {grpCount > 0 && <Tag>{grpCount} 个条目组</Tag>}
          </>
        }
        primaryAction={
          exists ? (
            <button
              type="button"
              class="stn-btn stn-btn-primary stn-btn-small stm-detail-primary-btn"
              onClick={() => (onOpenWorkbench ? onOpenWorkbench(name, 'manage') : openStarPortPreset(name))}
            >
              去工作台编辑
            </button>
          ) : undefined
        }
        secondaryAction={
          toGlobal ? (
            <button
              type="button"
              class="stn-btn stn-btn-small"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try { await setGlobal('preset', name); } finally { setBusy(false); }
              }}
            >
              设为全局
            </button>
          ) : undefined
        }
        overflowItems={overflowItems}
      />
      {!exists && <div class="stn-warn">找不到这个预设，可能被删除或改名了。</div>}
      <PresetModelSection name={name} />
      <PresetRegexSection name={name} isCurrent={name === cur} />
      <PresetScriptsSection name={name} />
      <BoundCards
        title="专用角色卡"
        hint="与以下角色聊天时自动切换至此预设。"
        addLabel="+ 分配角色"
        cards={cards}
        back={name}
        onAdd={async (c) => { await setCardItem(c.avatar, c.name, 'preset', name); archiveVersion.value++; refreshEnv(); }}
        onRemove={async (c) => { await setCardItem(c.avatar, c.name, 'preset', null); archiveVersion.value++; refreshEnv(); }}
      />
      <CollapsibleSectionCard
        title="来源与版本备注"
        summary={(() => {
          const v = sourceFor('preset', name);
          return [v.author && `作者 ${v.author}`, v.notes && v.notes.split('\n')[0].slice(0, 36)].filter(Boolean).join(' · ') || '点击展开编辑作者与备注';
        })()}
      >
        {() => <NotesSection sub kind="preset" id={name} />}
      </CollapsibleSectionCard>
    </div>
  );
}

// ------------------------------------------------------------ worlds ---

function openWorldInStarPortWorkbench(name: string): void {
  openStarPortWorldbook(name);
}

function WorldsPage() {
  void archiveVersion.value;
  void sourcesTick.value;
  const pageRef = useRef<HTMLDivElement>(null);
  const desktopLibSplit = useDesktopLibrarySplit(pageRef);
  const requestedBook = requestedWorldBook.value;
  const [tabMode, setTabMode] = useState<'manage' | 'stitch' | 'library'>('manage');
  const [focusReq, setFocusReq] = useState<{ name: string; seq: number } | null>(() =>
    requestedBook ? { name: requestedBook, seq: ++stitcherTargetSeq } : null,
  );
  useEffect(() => {
    if (requestedBook === null) return;
    if (requestedBook) setFocusReq({ name: requestedBook, seq: ++stitcherTargetSeq });
    setTabMode('manage');
    requestedWorldBook.value = null;
  }, [requestedBook]);
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(settings().autoImportWorld);
  const [globalPickerOpen, setGlobalPickerOpen] = useState(false);
  const [mobileDetailName, setMobileDetailName] = useState<string | null>(null);
  const ov = tabMode === 'library' ? overview() : null;
  const missing = cardsMissingWorld();
  const names = worldNames();
  const back = GLOBAL_TAB_LABELS.worlds;
  const scopes = currentBookScopes();
  const globalBooks = trueGlobalWorlds().sort((a, b) => zhCompare(a, b));
  const curChar = currentCharacter();
  const curCardWorld = curChar ? cardInfo(curChar).world : null;
  const activeCardBook =
    (curCardWorld?.state === 'ok' && curCardWorld.name) ||
    [...scopes.character][0] ||
    [...scopes.chat][0] ||
    '';
  const [selectedWorld, setSelectedWorld] = useState<string | null>(() => activeCardBook || names[0] || null);
  const activeWorld = selectedWorld && names.includes(selectedWorld)
    ? selectedWorld
    : (activeCardBook && names.includes(activeCardBook) ? activeCardBook : names[0] ?? null);
  const orgCtrl = useOrganize('world');
  const org = orgCtrl.on;

  const openWorldPick = (name: string) => {
    setSelectedWorld(name);
    if (!desktopLibSplit) setMobileDetailName(name);
  };

  const openWorldWorkbench = (name: string, mode: 'manage' | 'stitch' = 'manage') => {
    setMobileDetailName(null);
    setFocusReq({ name, seq: ++stitcherTargetSeq });
    setTabMode(mode);
  };

  // 紧凑「全局世界书」卡：内联 + 添加（全屏大选择器）、已启用全局胶囊（带 × 快删）、底部收纳「自动导入卡里的世界书」开关（消灭独立设置卡）
  const globalWorldCard = !org && (
    <section class="stm-flat-card stm-gw-card">
      <div class="stm-lib-card-head">
        <div class="stm-lib-card-title-wrap">
          <h3 class="stm-lib-card-title">全局世界书</h3>
          <span class="stm-lib-card-count">{globalBooks.length} 本</span>
        </div>
        <button type="button" class="stn-btn stn-btn-small" onClick={() => setGlobalPickerOpen(true)}>
          + 添加
        </button>
      </div>
      {globalBooks.length > 0 ? (
        <div class="stm-bound-pills">
          {globalBooks.map((w) => (
            <span key={w} class="stm-bound-pill">
              <button type="button" class="stm-bound-pill-name" onClick={() => openWorldPick(w)}>
                {w}
              </button>
              <button
                type="button"
                class="stm-bound-pill-x"
                aria-label={`移除全局世界书「${w}」`}
                title="取消全局"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try { await setGlobal(`w:${w}`, false); refreshEnv(); } finally { setBusy(false); }
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : (
        <small class="stn-muted">暂无全局世界书，所有角色的聊天均会加载此处世界书。</small>
      )}
      <div class="stm-gw-auto-row">
        <div class="stm-gw-auto-text">
          <span>自动导入卡里的世界书</span>
          <small>打开新卡时自动导入并绑定自带世界书，不覆盖同名书</small>
        </div>
        <Toggle
          checked={auto}
          onChange={(x) => {
            settings().autoImportWorld = x;
            saveSettings();
            setAuto(x);
          }}
          title="自动导入卡里的世界书"
        />
      </div>
      <FullScreenGlobalWorldPicker open={globalPickerOpen} onClose={() => setGlobalPickerOpen(false)} />
    </section>
  );

  const worldFolderList = (
    <LazyFolderList
      kind="world"
      names={names}
      title="世界书库"
      unit="本"
      back={back}
      organize={orgCtrl}
      showOverflowMenu
      selectedName={desktopLibSplit ? activeWorld : null}
      onSelectItem={openWorldPick}
      sub={(n) => {
        const v = sourceFor('world', n);
        const cs = cardsOf(ov?.byWorld.get(n));
        return [v.author && `作者 ${v.author}`, cs ? `关联：${cs}` : '', v.version && `v${v.version}`].filter(Boolean).join(' · ');
      }}
      filters={[
        { label: '全部', test: () => true },
        { label: '已关联', test: (n) => !!ov?.byWorld.has(n) },
        { label: '未关联', test: (n) => !ov?.byWorld.has(n) },
      ]}
      defaultFilter={0}
      deleteNote={(list) => {
        const used = list.filter((n) => ov?.byWorld.has(n));
        return used.length ? `这些世界书有关联角色卡：${used.map((n) => `「${n}」（${cardsOf(ov?.byWorld.get(n))}）`).join('、')}。删除后，这些角色的聊天将无法加载它们。` : '';
      }}
      trail={(n) => (
        <span class="stm-row-tags">
          {scopes.global.has(n) && <Tag tone="accent">全局</Tag>}
          <AvatarStack cards={ov?.byWorld.get(n) ?? []} />
        </span>
      )}
      searchPlaceholder={`搜索 ${names.length} 本世界书名称或备注…`}
    />
  );

  return (
    <div ref={pageRef} class={`stn-page${tabMode !== 'library' ? ' stm-resource-workbench-page' : ''}${org ? ' stm-org-page' : ''}`}>
      <CompanionTakeoverBanner />
      {!org && (
        <div class="stm-resource-tabs" role="group" aria-label="世界书工作台">
          <button type="button" aria-pressed={tabMode === 'manage'} onClick={() => setTabMode('manage')}>排序管理</button>
          <button type="button" aria-pressed={tabMode === 'stitch'} onClick={() => setTabMode('stitch')}>世界书缝合</button>
          <button type="button" aria-pressed={tabMode === 'library'} onClick={() => setTabMode('library')}>全局与书库</button>
        </div>
      )}
      {!org && missing.length > 0 && (
        <div class="stn-warn stn-row-between stm-missing-world-banner">
          <span>{missing.length} 张卡自带的世界书还没导入：{missing.map((m) => m.name).join('、')}</span>
          <button type="button" class="stn-btn stn-btn-primary stn-btn-small" disabled={busy} onClick={async () => { setBusy(true); try { await importAllMissingWorlds(); } finally { setBusy(false); } }}>全部导入</button>
        </div>
      )}
      {tabMode !== 'library' ? (
        <EmbeddedStitcherView domain="worldbook" view={tabMode} targetRequest={focusReq} defaultTargetName={activeCardBook || undefined} />
      ) : org ? (
        worldFolderList
      ) : desktopLibSplit ? (
        <div class="stm-lib-split">
          <div class="stm-lib-left">
            {globalWorldCard}
            {worldFolderList}
          </div>
          <div class="stm-lib-right">
            {activeWorld ? (
              <WorldDetail
                key={activeWorld}
                name={activeWorld}
                onOpenWorkbench={(n, m) => openWorldWorkbench(n, m)}
                onDeleted={() => setSelectedWorld(null)}
              />
            ) : (
              <div class="stm-lib-empty">在左侧选择任意世界书即可查看详情、关联角色卡与备注</div>
            )}
          </div>
        </div>
      ) : (
        <div class="stm-lib-mobile-stack">
          {globalWorldCard}
          {worldFolderList}
          <BottomSheetDrawer
            open={Boolean(mobileDetailName)}
            title={mobileDetailName ?? '世界书详情'}
            onClose={() => setMobileDetailName(null)}
          >
            {mobileDetailName && (
              <WorldDetail
                key={mobileDetailName}
                name={mobileDetailName}
                onOpenWorkbench={(n, m) => openWorldWorkbench(n, m)}
                onDeleted={() => {
                  setMobileDetailName(null);
                  setSelectedWorld(null);
                }}
              />
            )}
          </BottomSheetDrawer>
        </div>
      )}
    </div>
  );
}

function WorldDetail({
  name,
  onDeleted,
  onOpenWorkbench,
}: {
  name: string;
  onDeleted?: () => void;
  onOpenWorkbench?: (name: string, mode?: 'manage' | 'stitch') => void;
}) {
  void archiveVersion.value;
  const ov = overview();
  const cards = ov.byWorld.get(name) ?? [];
  const on = trueGlobalWorlds().includes(name);
  const hasStitcher = stitcherAvailable();
  const [busy, setBusy] = useState(false);

  const toggle = async (v: boolean) => {
    setBusy(true);
    try { await setGlobal(`w:${name}`, v); } finally { setBusy(false); refreshEnv(); }
  };

  const handleDelete = async () => {
    const note = cards.length ? `关联角色卡：${cardsOf(cards)}。删除后，这些角色的聊天将无法加载它。\n\n` : '';
    const ok = await confirmText(`删除世界书「${name}」？`, `${note}删除前自动备份。删除后 15 秒内可撤销。`, '删除');
    if (!ok) return;
    setBusy(true);
    try {
      if (await trash('world', [name])) {
        updateSource('world', name, { author: '', links: [], series: '', version: '', notes: '' });
        if (onDeleted) onDeleted();
        else goBack();
      }
    } finally {
      setBusy(false);
    }
  };

  const overflowItems: DetailOverflowItem[] = [
    ...(hasStitcher
      ? [{
          key: 'stitch',
          label: '去双栏缝合 ↗',
          onClick: () => {
            if (onOpenWorkbench) onOpenWorkbench(name, 'stitch');
            else void openPromptStitcher('wb', name);
          },
        }]
      : []),
    ...(nativeDrawersOn.value
      ? [{
          key: 'native',
          label: '酒馆原生面板 ↗',
          onClick: () => openWorldInST(name),
        }]
      : []),
    {
      key: 'delete',
      label: '删除此世界书',
      danger: true,
      disabled: busy,
      onClick: () => { void handleDelete(); },
    },
  ];

  return (
    <div class="stm-detail-stack">
      <SymmetricDetailHead
        title={name}
        tags={on ? <Tag tone="accent">全局世界书</Tag> : undefined}
        note={on ? '所有角色的聊天均会加载此世界书。' : undefined}
        primaryAction={
          <button
            type="button"
            class="stn-btn stn-btn-primary stn-btn-small stm-detail-primary-btn"
            onClick={() => (onOpenWorkbench ? onOpenWorkbench(name, 'manage') : openWorldInStarPortWorkbench(name))}
          >
            去工作台编辑
          </button>
        }
        secondaryAction={
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={busy}
            onClick={() => void toggle(!on)}
          >
            {on ? '取消全局' : '设为全局'}
          </button>
        }
        overflowItems={overflowItems}
      />
      <BoundCards
        title="关联角色卡"
        hint="与以下角色聊天时自动加载此世界书（虚线为主绑，需在角色档案修改）。"
        addLabel="+ 关联角色"
        cards={cards}
        back={name}
        removeText="解除关联"
        fixed={(avatar) => (cards.find((c) => c.avatar === avatar)?.world.name === name ? '角色卡主绑 · 在角色档案中管理' : null)}
        onAdd={(c) => attachBook(c.avatar, name)}
        onRemove={(c) => detachBook(c.avatar, name)}
      />
      <CollapsibleSectionCard
        title="来源与版本备注"
        summary={(() => {
          const v = sourceFor('world', name);
          return [v.author && `作者 ${v.author}`, v.notes && v.notes.split('\n')[0].slice(0, 36)].filter(Boolean).join(' · ') || '点击展开编辑作者与备注';
        })()}
      >
        {() => <NotesSection sub kind="world" id={name} />}
      </CollapsibleSectionCard>
    </div>
  );
}

// ------------------------------------------------------------- regex ---

function RegexPage() {
  const org = organizing.value === 'regex';
  const seg = org ? 'now' : scopeSegment('regex');
  const report = envReport.value;
  const curAvatar = currentCharacter()?.avatar as string | undefined;
  const cur = currentPresetName();
  const revision = JSON.stringify([archiveVersion.value, charsTick.value, regexHubTick.value, report?.presetApi, cur, curAvatar]);
  const cards = useScopeData(seg === 'cards', cardsWithRegexSummary, revision);
  const presets = useScopeData(seg === 'presets', presetsWithRegexCounts, revision);
  const cardRx = useMemo(() => cards?.slice().sort(
    (a, b) => Number(b.avatar === curAvatar) - Number(a.avatar === curAvatar) || b.total - a.total,
  ), [cards, curAvatar]);
  const presetRx = useMemo(() => presets?.slice().sort((a, b) => Number(b.p === cur) - Number(a.p === cur)), [presets, cur]);
  const back = GLOBAL_TAB_LABELS.regex;
  const [foldOpen, setFoldOpen] = useState(false);
  const globalCount = globalRegexScripts().length;
  return (
    <ScopePage id="regex" nowCount={globalCount} presetCount={presetRx?.length} cardCount={cardRx?.length} focus={org}
      now={
        <>
          {!org && <RegexHubSection />}
          <details
            class="stm-fold"
            open={org || foldOpen}
            style={org ? { border: 'none', background: 'transparent', padding: 0 } : undefined}
            onToggle={(e) => {
              if (!org) setFoldOpen(e.currentTarget.open);
            }}
          >
            <summary style={org ? { display: 'none' } : undefined}>
              <span class="stm-fold-lead">
                <i class="fa-solid fa-chevron-right stm-fold-chev" /> 批量迁移与删除全局正则 ({globalCount})
              </span>
              <span class="stm-fold-meta">点击展开批量管理或打开原生面板</span>
            </summary>
            {(foldOpen || org) && <div class="stm-fold-body" style={org ? { padding: 0, borderTop: 'none' } : undefined}>
              <GlobalRegexList footer={<div class="stn-row"><button type="button" class="stn-btn" onClick={() => openRegexManager()}>打开酒馆原生正则面板 <i class="fa-solid fa-arrow-up-right-from-square" /></button></div>} />
            </div>}
          </details>
        </>
      }
      presets={
        <Section title="含正则的预设" hint="使用这个预设时生效">
          <ScopeRows items={presetRx} empty="暂无含正则的预设。" render={({ p, n }) =>
            <NavRow key={p} title={p} sub={`${n} 条正则`} trailing={p === cur ? <Tag tone="accent">正在用</Tag> : undefined} onClick={() => openDetail({ kind: 'preset', name: p }, back, '预设自带正则')} />} />
        </Section>
      }
      cards={
        <Section title="含正则的角色卡" hint="和对应的角色聊天时生效">
          <ScopeRows items={cardRx} empty="暂无含正则的角色卡。" render={(c) =>
            <NavRow key={c.avatar} img={thumbnailUrl(c.avatar)} title={c.name} sub={`${c.total} 条正则`}
              trailing={!c.allowed ? <Tag tone="bad">未允许运行</Tag> : c.avatar === curAvatar ? <Tag tone="accent">正在聊</Tag> : undefined}
              onClick={() => openDetail({ kind: 'card', avatar: c.avatar }, back, '正则')} />} />
        </Section>
      }
    />
  );
}

// ----------------------------------------------------------- plugins ---

function PluginsPage() {
  const curVer = installedVersion();
  const latest = newVersion.value;
  const checking = checkingUpdate.value;
  const focusReq = requestedPluginFocus.value;
  const [subTab, setSubTab] = useState<'manage' | 'ext-settings'>(() => (focusReq ? 'ext-settings' : 'manage'));
  const [focusTarget, setFocusTarget] = useState<string | HTMLElement | null>(() => focusReq?.target ?? null);

  useEffect(() => {
    if (!focusReq) return;
    setFocusTarget(focusReq.target || null);
    setSubTab('ext-settings');
    requestedPluginFocus.value = null;
  }, [focusReq]);

  return (
    <div class="stn-page">
      <div class="stm-resource-tabs" role="group" aria-label="扩展管理与功能设置">
        <button type="button" aria-pressed={subTab === 'manage'} onClick={() => setSubTab('manage')}>已装扩展管理</button>
        <button type="button" aria-pressed={subTab === 'ext-settings'} onClick={() => setSubTab('ext-settings')}>扩展功能设置</button>
      </div>

      {subTab === 'ext-settings' ? (
        <ExtensionSettingsHost focusTarget={focusTarget} onFocusHandled={() => setFocusTarget(null)} />
      ) : (
        <>
          <Section
            title="星港版本与更新"
            hint={latest ? `发现 ${latest.version}（${latest.whatsNew}）` : `当前已装版本 v${curVer || '?'} · 支持私有仓库与公开仓库一键拉取更新`}
            actions={
              <>
                <button type="button" class="stm-ghost-pill" disabled={checking} onClick={() => void checkForUpdate(true)}>
                  <i class={`fa-solid fa-arrows-rotate ${checking ? 'fa-spin' : ''}`} aria-hidden="true" /> {checking ? '检查中…' : '检查更新'}
                </button>
                {latest && (
                  <button type="button" class="stm-ghost-pill primary" onClick={() => void askUpdate(latest)}>
                    <i class="fa-solid fa-circle-arrow-up" aria-hidden="true" /> 立即更新
                  </button>
                )}
              </>
            }
          >
            {latest && (
              <div class="stm-update-banner">
                <span class="stm-update-banner-dot" aria-hidden="true" />
                <span>已检测到 <b>{latest.version}</b>，点击右上角「立即更新」拉取最新代码后刷新页面即可生效。</span>
              </div>
            )}
          </Section>
          <Section title="安装插件" hint="粘贴插件仓库链接，由酒馆安装。">
            <InstallPlugin />
          </Section>
          <DuplicatePluginScanner />
          <Section title="已安装">
            <PluginList />
          </Section>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------ backup ---

function BackupPage() {
  void archiveVersion.value;
  const ov = overview();
  const s = settings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'merge' | 'overwrite'>('merge');
  const backups = s.worldBackups.slice(-8).reverse();
  const pickFile = (m: 'merge' | 'overwrite') => { setMode(m); fileRef.current?.click(); };
  const onFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try { await importArchive(await file.text(), mode); } catch (err) { window.toastr?.error?.((err as Error).message, '导入失败'); }
  };
  return (
    <div class="stn-page">
      <div class="stn-page-cols">
        <div class="stn-page-group">
          <Section title="导出和导入">
            <small class="stn-muted">导出工具箱设置，用于备份或换电脑。文件包含角色卡来源、说明、专用设置，以及预设、世界书和插件的备注。</small>
            <div class="stn-row">
              <button type="button" class="stn-btn stn-btn-primary" onClick={() => exportArchive()}>导出</button>
              <button type="button" class="stn-btn" onClick={() => pickFile('merge')}>导入并合并</button>
              <button type="button" class="stn-btn" onClick={() => pickFile('overwrite')}>导入并覆盖</button>
              <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={onFile} />
            </div>
            <small class="stn-muted">合并：同一条记录保留较新的版本。覆盖：全部换成文件里的内容。</small>
          </Section>
          {ov.orphans.length > 0 && (
            <Section title="未匹配角色卡的档案" hint="角色卡可能已删除，或重新导入后文件名变了。">
              {ov.orphans.map((o) => (
                <div key={o.avatar} class="stn-link-row">
                  <span>「{o.cardName}」</span>
                  {o.candidates.map((c) => <button key={c} type="button" class="stn-btn stn-btn-small" onClick={() => relink(o.avatar, c)}>关联至「{c}」</button>)}
                  <button type="button" class="stn-btn stn-btn-small stn-push" onClick={async () => { if (await confirmText(`删除「${o.cardName}」的档案？`, '这张卡的来源、说明和本卡专用的设置都会删除。', '删除')) dropRecord(o.avatar); }}>删除</button>
                </div>
              ))}
            </Section>
          )}
        </div>
        <div class="stn-page-group">
          <Section title="世界书备份" hint="替换世界书或更新角色卡前，都会自动备份原版本">
            {backups.map((b) => <div key={b.file} class="stn-link-row" title={`酒馆的 user/files 文件夹里：${b.file}`}><span>「{b.world}」</span><small class="stn-muted stn-push">{new Date(b.at).toLocaleString()}</small></div>)}
            {!backups.length && <small class="stn-muted">还没有备份。</small>}
          </Section>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- looks ---
// 美化：工具箱自带的一套，加上装在酒馆里的界面主题（别人做的美化）。左边全局美化，右边全部。

/** 几个关键颜色的小色块：面板底色、正文、斜体、引号。 */
function Swatches({ t, big }: { t: StTheme; big?: boolean }) {
  const cols = [t.blur_tint_color, t.main_text_color, t.italics_text_color, t.quote_text_color].filter(Boolean) as string[];
  if (!cols.length) return null;
  return <span class={`stn-swatches ${big ? 'big' : ''}`} aria-hidden="true">{cols.map((c, i) => <i key={i} style={{ background: c }} />)}</span>;
}

function useThemes(): void {
  useEffect(() => { if (!stThemes.value.length && !themesLoading.value) void loadThemes(); }, []);
}

/** 星航适配美化的一套：小样（纸色、卡片、两行字、强调色点）+ 名字 + 一句话。点了就换上。 */
function LookCard({ l }: { l: (typeof LOOKS)[number] }) {
  const p = l.preview;
  const on = lookOn.value && lookId.value === l.id;
  return (
    <button type="button" class={`stn-lookcard ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => { void useBuiltInLook(l.id); }}>
      <span class="stn-lookcard-art" style={{ background: p.canvas }}>
        <span class="stn-lookcard-panel" style={{ background: p.panel }}>
          <i style={{ background: p.text }} />
          <i style={{ background: p.sub }} />
          <b style={{ background: 'var(--stnd-accent)' }} />
        </span>
      </span>
      <span class="stn-lookcard-name">{l.label}{on && <i class="fa-solid fa-check" aria-label="正在用" />}</span>
      <span class="stn-lookcard-desc">{l.desc}</span>
    </button>
  );
}

/** 别的美化的阅读宽度：就是酒馆「用户设置 › 聊天宽度」，两边改哪个都一样。 */
function ChatWidthRow() {
  const [v, setV] = useState(stChatWidth());
  return (
    <>
      <div class="stn-frow">
        <span class="stn-frow-k">阅读宽度</span>
        {/* 有的美化给滑条画填充色，长度看滑条身上写的 background-size（酒馆自己的滑条会写）：这里也写上，填充和圆点才对得上 */}
        <input type="range" min={25} max={100} step={1} value={v} aria-label="阅读宽度（屏幕宽度的百分比）" style={{ backgroundSize: `${((v - 25) / 75) * 100}% 100%` }}
          onInput={(e) => setV(Number((e.currentTarget as HTMLInputElement).value))}
          onChange={(e) => setStChatWidth(Number((e.currentTarget as HTMLInputElement).value))} />
        <span class="stn-frow-k">{v}%</span>
        <span />
      </div>
      <small class="stn-width-note">和酒馆「用户设置」里的「聊天宽度」是同一个设置。</small>
    </>
  );
}

/** 对白（引号里的话）的颜色：不上色，或者六种颜色之一。圆点画的是现在这套美化上的颜色，选中的名字写在标签里。 */
function QuoteColorRow() {
  const look = (lookId.value === 'light' || lookId.value === 'warm' ? lookId.value : 'dark') as LookKind;
  const cur = quoteId.value;
  return (
    <div class="stn-look-accents stn-quote-row">
      <small>对白颜色</small>
      <button type="button" class={`stn-accent-dot stn-quote-none ${cur ? '' : 'on'}`} title="不上色" aria-label="不上色" aria-pressed={!cur} onClick={() => setQuoteColor(null)} />
      {QUOTE_COLORS.map((q) => (
        <button key={q.id} type="button" class={`stn-accent-dot ${cur === q.id ? 'on' : ''}`} title={q.label} aria-label={q.label} aria-pressed={cur === q.id} style={{ '--c': q[look] }} onClick={() => setQuoteColor(q.id)} />
      ))}
    </div>
  );
}

/** 把主题里可能出现的 #rgb / rgb() / rgba() 安全转为 <input type="color"> 需要的 #rrggbb */
function toColorPickerHex(raw: string | undefined, fallback = '#5975a8'): string {
  const s = String(raw ?? '').trim();
  const h6 = s.match(/^#([0-9a-fA-F]{6})/);
  if (h6) return `#${h6[1].toLowerCase()}`;
  const h3 = s.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (h3) return `#${h3[1]}${h3[1]}${h3[2]}${h3[2]}${h3[3]}${h3[3]}`.toLowerCase();
  const rgb = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgb) {
    const hex = (v: string) => Math.max(0, Math.min(255, Number(v))).toString(16).padStart(2, '0');
    return `#${hex(rgb[1])}${hex(rgb[2])}${hex(rgb[3])}`;
  }
  return fallback;
}

type LooksTopTab = 'library' | 'style' | 'layout' | 'reading';
type LooksStyleTab = 'palette' | 'typo' | 'material' | 'bg_cover';

function looksRouteFromSubMode(mode: LooksSubMode): { top: LooksTopTab; style: LooksStyleTab } {
  if (mode === 'backgrounds' || mode === 'assets') return { top: 'style', style: 'bg_cover' };
  if (mode === 'fonts') return { top: 'style', style: 'typo' };
  if (mode === 'lab') return { top: 'style', style: 'material' };
  if (mode === 'palette') return { top: 'style', style: 'palette' };
  return { top: 'library', style: 'palette' };
}

function subModeFromLooksRoute(top: LooksTopTab, style: LooksStyleTab): LooksSubMode {
  if (top === 'style') {
    if (style === 'bg_cover') return 'backgrounds';
    if (style === 'typo') return 'fonts';
    if (style === 'material') return 'lab';
    return 'palette';
  }
  return 'lib';
}

function LooksPage() {
  useThemes();
  void sourcesTick.value;
  void archiveVersion.value;
  void themeBindTick.value;
  void lookProfilesTick.value;
  const pageRef = useRef<HTMLDivElement>(null);
  const desktopSplit = useDesktopLibrarySplit(pageRef);
  const reqSub = requestedLooksSubMode.value;
  const initRoute = looksRouteFromSubMode(reqSub ?? activeLooksSubMode.value);
  const [topTab, setTopTabState] = useState<LooksTopTab>(initRoute.top);
  const [styleTab, setStyleTabState] = useState<LooksStyleTab>(initRoute.style);
  const setTopTab = (next: LooksTopTab) => {
    setTopTabState(next);
    activeLooksSubMode.value = subModeFromLooksRoute(next, styleTab);
  };
  const setStyleTab = (next: LooksStyleTab) => {
    setStyleTabState(next);
    activeLooksSubMode.value = subModeFromLooksRoute('style', next);
  };
  useEffect(() => {
    if (!reqSub) return;
    const mapped = looksRouteFromSubMode(reqSub);
    setTopTabState(mapped.top);
    setStyleTabState(mapped.style);
    activeLooksSubMode.value = reqSub;
    requestedLooksSubMode.value = null;
  }, [reqSub]);
  const [rollingTheme, setRollingTheme] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [mobileDetailName, setMobileDetailName] = useState<string | null>(null);
  const profileFileRef = useRef<HTMLInputElement>(null);

  const ov = overview();
  const list = stThemes.value;
  const themeByName = useMemo(() => new Map(list.map((t) => [t.name, t])), [list]);
  const savedProfiles = allLookProfiles();
  const cur = currentStTheme();
  const builtIn = lookOn.value;
  const back = GLOBAL_TAB_LABELS.looks;
  const curLook = LOOKS.find((l) => l.id === lookId.value) ?? LOOKS[0];
  const orgCtrl = useOrganize('theme');
  const org = orgCtrl.on;

  const rollRandomTheme = async () => {
    if (list.length <= 1 || rollingTheme) return;
    const pool = list.filter((t) => builtIn || t.name !== cur);
    const winner = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
    if (!winner) return;
    setRollingTheme(true);
    try {
      await useStTheme(winner.name);
      toast('success', `已随机切换至美化「${winner.name}」`);
    } finally {
      setRollingTheme(false);
    }
  };

  const saveNewLookProfile = async () => {
    const name = await askText('将当前美化设置保存为方案', '当前主题方案', '保存方案');
    if (!name) return;
    const saved = saveCurrentAsLookProfile(name);
    toast('success', `已保存美化方案「${saved.name}」`);
  };

  const exportLookProfile = (profile: LookProfile) => {
    const blob = new Blob([serializeLookProfile(profile)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name}-星航美化方案.json`.replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, '_');
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1200);
    setTimeout(() => URL.revokeObjectURL(url), 300_000);
    toast('success', `已导出美化方案「${profile.name}」`);
  };

  const importLookProfile = async (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    (e.currentTarget as HTMLInputElement).value = '';
    if (!file) return;
    try {
      const saved = importLookProfileJson(await file.text());
      toast('success', `已导入美化方案「${saved.name}」`);
    } catch (err) {
      toast('error', `美化方案导入失败：${(err as Error).message}`);
    }
  };

  const openThemePick = (name: string) => {
    setSelectedTheme(name);
    if (!desktopSplit) setMobileDetailName(name);
  };

  const currentHeroCard = (
    <section class="stm-flat-card stm-look-hero-card">
      <div class="stm-lib-card-head">
        <div class="stm-lib-card-title-wrap">
          <h3 class="stm-lib-card-title">当前使用</h3>
          <Tag tone="accent">正在生效</Tag>
        </div>
        <div class="stm-lib-card-acts">
          {list.length > 1 && (
            <button
              type="button"
              class="stm-icon-32 stm-overflow-btn"
              title="随机换一套第三方美化"
              aria-label="随机换美化"
              disabled={rollingTheme}
              onClick={() => void rollRandomTheme()}
            >
              <i class={`fa-solid fa-dice ${rollingTheme ? 'fa-spin' : ''}`} aria-hidden="true" />
            </button>
          )}
          <button type="button" class="stn-btn stn-btn-small" onClick={() => setProfilesOpen(true)}>
            方案{savedProfiles.length > 0 ? ` (${savedProfiles.length})` : ''}
          </button>
        </div>
      </div>
      <div class="stm-look-hero-box">
        <span class="stm-look-hero-art" style={{ background: builtIn ? curLook.preview.canvas : 'var(--g3)' }}>
          <span class="stm-look-hero-lines">
            <i style={{ background: builtIn ? curLook.preview.text : 'var(--t1)' }} />
            <i style={{ background: builtIn ? curLook.preview.sub : 'var(--t2)' }} />
            <b style={{ background: 'var(--stnd-accent)' }} />
          </span>
        </span>
        <div class="stm-look-hero-main">
          <div class="stm-look-hero-name">{builtIn ? curLook.label : (cur || '酒馆默认')}</div>
          <div class="stm-look-hero-sub">{builtIn ? LOOK_NAME : '第三方界面主题'}</div>
          <div class="stm-look-hero-jumps">
            <button type="button" class="stn-btn stn-btn-small stm-accent-soft-btn" onClick={() => setTopTab('style')}>
              调整样式 →
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => setTopTab('layout')}>
              调整布局
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  const builtInCard = (
    <section class="stm-flat-card stm-builtin-looks-card">
      <div class="stm-lib-card-head">
        <h3 class="stm-lib-card-title">内置主题</h3>
        <span class="stm-lib-card-count">官方适配</span>
      </div>
      <div class="stn-lookcards stm-lookcards-3col">
        {LOOKS.map((l) => <LookCard key={l.id} l={l} />)}
      </div>
    </section>
  );

  const thirdPartyList = themesLoading.value && !list.length ? (
    <section class="stm-flat-card"><small class="stn-muted">主题库读取中…</small></section>
  ) : (
    <LazyFolderList
      kind="theme"
      names={list.map((t) => t.name)}
      title="第三方主题"
      unit="套"
      back={back}
      organize={orgCtrl}
      showOverflowMenu
      selectedName={desktopSplit ? selectedTheme : null}
      onSelectItem={openThemePick}
      sub={(n) => {
        const t = themeByName.get(n);
        const v = sourceFor('theme', n);
        const used = ov.byTheme.get(n)?.length;
        const bindCnt = getBoundScriptsForTheme(n).length;
        return [
          themeHasCss(t) ? '含自定义样式' : '仅配色',
          v.author && `作者 ${v.author}`,
          bindCnt > 0 && `已绑 ${bindCnt} 脚本`,
          used && `${used} 卡专用`,
        ].filter(Boolean).join(' · ');
      }}
      trail={(n) => {
        const t = themeByName.get(n);
        const isOn = !builtIn && n === cur;
        return (
          <span class="stm-row-tags">
            {t && <Swatches t={t} />}
            {isOn ? (
              <Tag tone="accent">正在用</Tag>
            ) : (
              <button
                type="button"
                class="stm-inline-apply-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  void useStTheme(n);
                }}
              >
                应用
              </button>
            )}
          </span>
        );
      }}
      locked={(n) => (n === cur ? '正在用这套美化' : isBuiltinOnlyTheme(n) ? '酒馆内置美化' : null)}
      extraOverflowItems={[
        { key: 'refresh-themes', label: '刷新主题列表', onClick: () => { void loadThemes(); } },
      ]}
      searchPlaceholder={`搜索 ${list.length} 个主题名称或作者…`}
    />
  );

  return (
    <div ref={pageRef} class={`stn-page${org ? ' stm-org-page' : ''}`}>
      {!org && (
        <div class="stm-resource-tabs" role="tablist" aria-label="主题美化导航">
          <button type="button" role="tab" aria-selected={topTab === 'library'} onClick={() => setTopTab('library')}>主题库</button>
          <button type="button" role="tab" aria-selected={topTab === 'style'} onClick={() => setTopTab('style')}>样式调整</button>
          <button type="button" role="tab" aria-selected={topTab === 'layout'} onClick={() => setTopTab('layout')}>布局设置</button>
          <button type="button" role="tab" aria-selected={topTab === 'reading'} onClick={() => setTopTab('reading')}>阅读防卡</button>
        </div>
      )}

      {/* 1. 主题库 */}
      {(org || topTab === 'library') && (
        org ? (
          thirdPartyList
        ) : desktopSplit ? (
          <div class="stm-lib-split stm-looks-split">
            <div class="stm-lib-left">
              {currentHeroCard}
              {builtInCard}
            </div>
            <div class="stm-lib-right">
              {selectedTheme && themeByName.has(selectedTheme) ? (
                <div class="stm-looks-detail-wrap">
                  <div class="stm-looks-detail-backbar">
                    <button type="button" class="stm-text-btn" onClick={() => setSelectedTheme(null)}>
                      ‹ 返回第三方主题列表 ({list.length})
                    </button>
                  </div>
                  <ThemeDetail
                    key={selectedTheme}
                    name={selectedTheme}
                    onDeleted={() => setSelectedTheme(null)}
                  />
                </div>
              ) : (
                thirdPartyList
              )}
            </div>
          </div>
        ) : (
          <div class="stm-lib-mobile-stack">
            {currentHeroCard}
            {builtInCard}
            {thirdPartyList}
            <BottomSheetDrawer
              open={Boolean(mobileDetailName)}
              title={mobileDetailName ?? '主题详情'}
              onClose={() => setMobileDetailName(null)}
            >
              {mobileDetailName && (
                <ThemeDetail
                  key={mobileDetailName}
                  name={mobileDetailName}
                  onDeleted={() => {
                    setMobileDetailName(null);
                    setSelectedTheme(null);
                  }}
                />
              )}
            </BottomSheetDrawer>
          </div>
        )
      )}

      {/* 2. 样式调整（4 子页签：调色 / 字体排版 / 材质效果 / 背景与换图） */}
      {!org && topTab === 'style' && (
        <div class="stm-looks-subpage">
          <div class="stm-sub-pills stm-sub-tabs" role="tablist" aria-label="样式调整分类">
            <button type="button" role="tab" aria-selected={styleTab === 'palette'} class={`stm-chip-btn ${styleTab === 'palette' ? 'is-active' : ''}`} onClick={() => setStyleTab('palette')}>调色</button>
            <button type="button" role="tab" aria-selected={styleTab === 'typo'} class={`stm-chip-btn ${styleTab === 'typo' ? 'is-active' : ''}`} onClick={() => setStyleTab('typo')}>字体排版</button>
            <button type="button" role="tab" aria-selected={styleTab === 'material'} class={`stm-chip-btn ${styleTab === 'material' ? 'is-active' : ''}`} onClick={() => setStyleTab('material')}>材质效果</button>
            <button type="button" role="tab" aria-selected={styleTab === 'bg_cover'} class={`stm-chip-btn ${styleTab === 'bg_cover' ? 'is-active' : ''}`} onClick={() => setStyleTab('bg_cover')}>背景与换图</button>
          </div>

          {styleTab === 'palette' && (
            <div class="stm-looks-section-stack">
              <section class="stm-flat-card">
                <div class="stm-lib-card-head">
                  <h3 class="stm-lib-card-title">星港强调色与对白染色</h3>
                </div>
                <div class="stn-look-accents">
                  <small>强调色</small>
                  {!builtIn && (
                    <button
                      type="button"
                      class={`stn-accent-dot stn-accent-auto ${accentId.value === AUTO_ACCENT_ID ? 'on' : ''}`}
                      title="自动跟随当前主题色调"
                      aria-label="自动跟随当前主题色调"
                      aria-pressed={accentId.value === AUTO_ACCENT_ID}
                      style={{ '--c': derivedAccent.value ?? ACCENTS[0].color }}
                      onClick={() => setAccent(AUTO_ACCENT_ID)}
                    >
                      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                    </button>
                  )}
                  {ACCENTS.map((a) => {
                    const isOn = builtIn && accentId.value === AUTO_ACCENT_ID
                      ? a.id === ACCENTS[0].id
                      : accentId.value === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        class={`stn-accent-dot ${isOn ? 'on' : ''}`}
                        title={a.label}
                        aria-label={a.label}
                        aria-pressed={isOn}
                        style={{ '--c': a.color }}
                        onClick={() => setAccent(a.id)}
                      />
                    );
                  })}
                </div>
                {builtIn && <QuoteColorRow />}
                {!builtIn && (
                  <small class="stn-muted">星港面板已自动跟随「{cur || '当前主题'}」的底面对比度与主题色调，也可手动指定强调色。</small>
                )}
              </section>
              <PaletteRemapPanel />
            </div>
          )}

          {styleTab === 'typo' && <FontsTypoPanel />}
          {styleTab === 'material' && <MaterialLabPanel />}
          {styleTab === 'bg_cover' && (
            <div class="stm-looks-section-stack">
              <ChatBackgroundSection />
              <div class="stm-covers-group-wrap">
                <div class="stm-covers-group-note">
                  <strong>第三方主题 CSS 插图替换 & 装饰文案</strong>
                  <small>仅作用于第三方主题 CSS 中的 url(...) 装饰插图，与上方酒馆聊天背景图相互独立。</small>
                </div>
                <CoversAndTextsPanel />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. 布局设置 */}
      {!org && topTab === 'layout' && (
        <div class="stm-looks-section-stack">
          <BigAvatarStudioCard />
          {!compact.value && (
            <section class="stm-flat-card">
              <div class="stm-lib-card-head">
                <h3 class="stm-lib-card-title">对话正文阅读宽度</h3>
              </div>
              {builtIn ? (
                <div class="stn-frow stn-look-frow">
                  <span class="stn-frow-k">阅读宽度</span>
                  <select class="text_pole stn-select" value={readWidth.value} onChange={(e) => setReadWidth((e.currentTarget as HTMLSelectElement).value as 'normal' | 'wide' | 'full')}>
                    {READ_WIDTHS.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
                  </select>
                </div>
              ) : shellOn.value ? (
                <ChatWidthRow />
              ) : (
                <small class="stn-muted">当前为外部主题模式，聊天宽度由当前主题样式控制。</small>
              )}
            </section>
          )}
        </div>
      )}

      {/* 4. 阅读防卡（完整承接原 7 项非主题开关 + 楼层目录与书签） */}
      {!org && topTab === 'reading' && (
        <div class="stm-looks-section-stack">
          <section class="stm-flat-card stm-reading-card">
            <div class="stm-lib-card-head">
              <h3 class="stm-lib-card-title">阅读体验与百楼防卡</h3>
              <button type="button" class="stn-btn stn-btn-small" onClick={openFloorCatalog}>
                楼层目录与书签
              </button>
            </div>
            {shellOn.value && <CheckRow label={LOOK_COPY.mesLayoutLabel} detail={LOOK_COPY.mesLayoutDesc} checked={mesLayoutOn.value} onChange={setMesLayout} />}
            <CheckRow
              label="百楼防卡防烫与首楼美化守护"
              detail="长对话自动启用离屏休眠、手机流式限帧防烫，并在折叠历史楼层时把第 0 楼美化样式稳稳留在页面里"
              checked={perfEngineOn.value}
              onChange={setPerfEngineEnabled}
            />
            {perfEngineOn.value && (
              <CheckRow
                label="长对话自动折叠早期楼层"
                detail="手机保留最近 28 楼、电脑保留最近 64 楼；上滑点顶部横条或从「楼层剧情目录」跳楼时自动展开"
                checked={perfFloorWindowOn.value}
                onChange={setPerfFloorWindowEnabled}
              />
            )}
            <CheckRow
              label="轻触正文进入纯享全屏阅读"
              detail="在聊天正文空白或普通段落处轻点一下即可平滑收起顶栏与输入栏，再点或按 Esc 恢复"
              checked={tapPureReadingOn.value}
              onChange={setTapPureReadingEnabled}
            />
            <CheckRow
              label="删楼防跳回顶部（锁定最新楼层）"
              detail="删除单条或多条消息后自动稳在最新楼层底部，修复移动端删楼意外跳回第 1 楼的问题"
              checked={lockLatestOnDeleteOn.value}
              onChange={setLockLatestOnDeleteEnabled}
            />
            <CheckRow
              label="发图与表情包自动压图防 413 及识图守护"
              detail="粘贴截图或选图时自动瘦身防反代 413 报错、显示缩略图预览，并在多模态模型下自动帮开内联识图"
              checked={chatVisionOn.value}
              onChange={setChatVisionEnabled}
            />
            {chatVisionOn.value && (
              <CheckRow
                label="输入栏右侧显示快捷发图图标"
                detail="关掉后仅隐藏输入框旁的图片小图标，粘贴截图与原生附加图片自动压图依然生效"
                checked={chatVisionQuickBtnOn.value}
                onChange={setChatVisionQuickBtnEnabled}
              />
            )}
          </section>
        </div>
      )}

      {/* 美化方案抽屉（存为新方案 / 导入 / 应用 / 更新 / 导出 / 删除） */}
      <BottomSheetDrawer open={profilesOpen} title="美化方案" onClose={() => setProfilesOpen(false)}>
        <div class="stm-profiles-sheet">
          <div class="stm-profiles-sheet-acts">
            <button type="button" class="stn-btn stn-btn-small stn-btn-primary" onClick={() => { void saveNewLookProfile(); }}>
              + 存为新方案
            </button>
            <button type="button" class="stn-btn stn-btn-small" onClick={() => profileFileRef.current?.click()}>
              导入方案
            </button>
            <input ref={profileFileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={(e) => { void importLookProfile(e); }} />
          </div>
          {savedProfiles.length === 0 ? (
            <div class="stm-lib-empty-inline">可将当前主题、大头模式、字体排版、调色重映射与换图文案打包保存为方案。</div>
          ) : (
            <div class="stm-profiles-list">
              {savedProfiles.map((profile) => {
                const isActive = settings().activeLookProfileId === profile.id;
                return (
                  <div key={profile.id} class={`stm-profile-row ${isActive ? 'is-active' : ''}`}>
                    <button
                      type="button"
                      class="stm-profile-row-main"
                      onClick={() => { void applyStoredLookProfile(profile.id); }}
                    >
                      <span>{profile.name}</span>
                      {isActive && <Tag tone="accent">当前方案</Tag>}
                    </button>
                    <div class="stm-profile-row-acts">
                      {isActive && (
                        <button type="button" class="stn-btn stn-btn-small" onClick={() => { saveCurrentAsLookProfile(profile.name, profile.id); toast('success', `已更新美化方案「${profile.name}」`); }}>
                          更新
                        </button>
                      )}
                      <button type="button" class="stn-btn stn-btn-small" onClick={() => exportLookProfile(profile)}>导出</button>
                      <button
                        type="button"
                        class="stn-btn stn-btn-small stn-btn-danger"
                        onClick={async () => {
                          if (await confirmText(`删除美化方案「${profile.name}」`, '仅删除方案快捷记录，不会删除本地字体或主题改装内容。', '删除')) deleteLookProfile(profile.id);
                        }}
                      >
                        删
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </BottomSheetDrawer>
    </div>
  );
}

/**
 * 美化的预览图：玩家自己上传的一张截图，存在酒馆的 user/files 里，路径记在这个美化的备注里。
 * 换一张时删掉旧的那张文件，移除时也删。
 */
function PreviewSection({ name }: { name: string }) {
  void sourcesTick.value;
  const cur = sourceFor('theme', name).preview;
  const [busy, setBusy] = useState(false);
  const drop = (path: string) => fetch('/api/files/delete', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ path }) }).catch(() => undefined);
  const upload = async () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif' });
    const file = await new Promise<File | null>((resolve) => {
      input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
      input.addEventListener('cancel', () => resolve(null), { once: true });
      input.click();
    });
    if (!file) return;
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(',')[1] ?? ''); r.onerror = () => reject(r.error); r.readAsDataURL(file); });
      const ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const res = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: `stn-look-preview-${Date.now().toString(36)}.${ext}`, data }) });
      if (!res.ok) throw new Error(`${res.status}`);
      const { path } = await res.json();
      if (cur) void drop(cur);
      updateSource('theme', name, { preview: String(path) });
    } catch (e) {
      toast('error', `没能上传「${name}」的预览图。请换一张图片再试。（${(e as Error).message}）`);
    } finally {
      setBusy(false);
    }
  };
  const remove = () => { void drop(cur); updateSource('theme', name, { preview: '' }); };
  if (!cur) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-image" aria-hidden="true" /> 主题界面截图 <small>未上传</small></span>
        <button type="button" class="stm-ghost-pill" disabled={busy} onClick={() => void upload()}>
          <i class="fa-solid fa-upload" aria-hidden="true" /> {busy ? '上传中…' : '上传预览图'}
        </button>
      </div>
    );
  }
  return (
    <Section title="主题预览图" actions={<>
      <button type="button" class="stm-ghost-pill" disabled={busy} onClick={() => void upload()}>{busy ? '正在上传…' : '更换截图'}</button>
      <button type="button" class="stm-ghost-pill" disabled={busy} onClick={remove}>移除</button>
    </>}>
      <img class="stn-look-preview" src={cur} alt={`「${name}」的预览图`} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
    </Section>
  );
}

function ThemeBindScriptsSection({ themeName }: { themeName: string }) {
  void themeBindTick.value;
  void thTick.value;
  const [open, setOpen] = useState(false);
  if (!thInstalled()) return null;
  const allScripts = listGlobalScriptOptions();
  const boundIds = new Set(getBoundScriptsForTheme(themeName));

  if (!open && boundIds.size === 0) {
    return (
      <div class="stm-slim-action-row">
        <span class="stm-slim-label"><i class="fa-solid fa-scroll" aria-hidden="true" /> 主题绑定脚本 <small>未绑定</small></span>
        <button type="button" class="stm-ghost-pill" disabled={!allScripts.length} onClick={() => setOpen(true)}>
          <i class="fa-solid fa-link" aria-hidden="true" /> {allScripts.length ? '关联配套脚本' : '无全局脚本'}
        </button>
      </div>
    );
  }

  return (
    <Section
      title={`主题绑定脚本${boundIds.size > 0 ? ` (${boundIds.size})` : ''}`}
      hint="切到此美化时自动开启勾选的全局脚本，切到其他美化时自动关闭（已删除的脚本会自动清理）。"
      actions={
        <button type="button" class="stm-ghost-pill" onClick={() => setOpen(!open)}>
          {open ? '收起列表' : '管理绑定'}
        </button>
      }
    >
      {!open ? (
        <div class="stm-folder-pills">
          {allScripts.filter((s) => boundIds.has(s.id)).map((s) => (
            <span key={s.id} class="stm-pill active">
              <i class="fa-solid fa-scroll" aria-hidden="true" /> {s.folderName ? `${s.folderName} / ${s.name}` : s.name}
            </span>
          ))}
        </div>
      ) : (
        <div class="stm-bind-script-list">
          {allScripts.map((s) => (
            <label key={s.id} class="stn-check-row">
              <input
                type="checkbox"
                class="stn-cb"
                checked={boundIds.has(s.id)}
                onChange={() => toggleThemeScriptBinding(themeName, s.id)}
              />
              <span class="stn-check-text">
                <span>{s.name}</span>
                {s.folderName && <small>文件夹：{s.folderName}</small>}
              </span>
            </label>
          ))}
        </div>
      )}
    </Section>
  );
}

function ThemeDetail({ name, onDeleted }: { name: string; onDeleted?: () => void }) {
  useThemes();
  void archiveVersion.value;
  void themeBindTick.value;
  void studioTick.value;
  const users = overview().byTheme.get(name) ?? [];
  const t = stThemes.value.find((x) => x.name === name);
  const cur = currentStTheme();
  const inUse = !lookOn.value && name === cur;
  const [busy, setBusy] = useState(false);
  const css = t?.custom_css?.trim() ?? '';
  const palMod = themeModsMap.value[name]?.palette;
  const hasPalMod = Boolean(
    palMod && (palMod.blurTint || palMod.chatTint || palMod.mainText || palMod.italicsText || palMod.quoteText),
  );
  const swatchFields: { key: 'blurTint' | 'chatTint' | 'mainText' | 'italicsText' | 'quoteText'; label: string; orig?: string }[] = t
    ? [
        { key: 'blurTint', label: '面板', orig: t.blur_tint_color },
        { key: 'chatTint', label: '聊天', orig: t.chat_tint_color },
        { key: 'mainText', label: '正文', orig: t.main_text_color },
        { key: 'italicsText', label: '动作·旁白', orig: t.italics_text_color },
        { key: 'quoteText', label: '对白', orig: t.quote_text_color },
      ]
    : [];

  const lockedReason = name === cur ? '正在用这套美化' : isBuiltinOnlyTheme(name) ? '酒馆内置美化' : null;

  const handleDeleteTheme = async () => {
    if (lockedReason) return;
    setBusy(true);
    try {
      if (await trash('theme', [name])) {
        updateSource('theme', name, { author: '', links: [], series: '', version: '', notes: '' });
        if (onDeleted) onDeleted();
        else goBack();
      }
    } finally {
      setBusy(false);
    }
  };

  const overflowItems: DetailOverflowItem[] = t
    ? [
        ...(nativeDrawersOn.value
          ? [{
              key: 'native',
              label: '调色与 CSS ↗',
              onClick: () => openDrawer('settings'),
            }]
          : []),
        {
          key: 'delete',
          label: '删除此美化',
          danger: true,
          disabled: Boolean(lockedReason) || busy,
          note: lockedReason ? `不可删（${lockedReason}）` : users.length ? `${users.length} 卡专用` : undefined,
          onClick: () => { void handleDeleteTheme(); },
        },
      ]
    : [];

  return (
    <div class="stm-detail-stack">
      <SymmetricDetailHead
        title={name}
        tags={
          <>
            {inUse && <Tag tone="accent">当前启用</Tag>}
            <Tag>{css ? '含自定义 CSS' : '纯色板'}</Tag>
            {hasPalMod && <Tag tone="accent">已改色</Tag>}
          </>
        }
        note={lookOn.value && t ? LOOK_COPY.willTurnOff : undefined}
        primaryAction={
          t && !inUse ? (
            <button
              type="button"
              class="stn-btn stn-btn-primary stn-btn-small stm-detail-primary-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try { await useStTheme(name); } finally { setBusy(false); }
              }}
            >
              启用此主题
            </button>
          ) : undefined
        }
        secondaryAction={
          t && nativeDrawersOn.value ? (
            <button type="button" class="stn-btn stn-btn-small" onClick={() => openDrawer('settings')}>
              调色与 CSS ↗
            </button>
          ) : undefined
        }
        overflowItems={overflowItems}
      >
        {t && (
          <div class="stm-swatch-interactive-wrap">
            <div class="stm-swatch-strip">
              {swatchFields.map((sf) => {
                const activeColor = palMod?.[sf.key] || sf.orig;
                if (!activeColor) return null;
                const hex = toColorPickerHex(activeColor);
                return (
                  <label key={sf.key} class={`stm-swatch-chip is-editable ${palMod?.[sf.key] ? 'is-modified' : ''}`} title={`点击修改「${sf.label}」颜色（无损覆盖）`}>
                    <i style={{ background: activeColor }} />
                    <span>{sf.label}</span>
                    <input
                      type="color"
                      class="stm-swatch-color-in"
                      value={hex}
                      onInput={(e) => {
                        const v = (e.currentTarget as HTMLInputElement).value;
                        updateThemePalette(name, { [sf.key]: v });
                      }}
                    />
                  </label>
                );
              })}
            </div>
            {hasPalMod && (
              <button
                type="button"
                class="stm-text-btn"
                onClick={() => {
                  updateThemePalette(name, null);
                  toast('info', `已还原「${name}」的原主题配色`);
                }}
              >
                还原原色
              </button>
            )}
          </div>
        )}
      </SymmetricDetailHead>
      {!t && !themesLoading.value && <div class="stn-warn">找不到这个主题，可能已被删除。</div>}
      <ThemeBindScriptsSection themeName={name} />
      <PreviewSection name={name} />
      <BoundCards
        title="专属角色卡"
        hint="与以下角色聊天时自动切换至此主题。"
        addLabel="+ 分配角色"
        cards={users}
        back={name}
        onAdd={(c) => setCardTheme(c.avatar, c.name, name)}
        onRemove={(c) => setCardTheme(c.avatar, c.name, null)}
      />
      <CollapsibleSectionCard
        title="来源与版本备注"
        summary={(() => {
          const v = sourceFor('theme', name);
          return [v.author && `作者 ${v.author}`, v.notes && v.notes.split('\n')[0].slice(0, 36)].filter(Boolean).join(' · ') || '点击展开编辑作者与备注';
        })()}
      >
        {() => <NotesSection sub kind="theme" id={name} />}
      </CollapsibleSectionCard>
    </div>
  );
}

// -------------------------------------------------------------- host ---

function DetailBody() {
  const e = currentDetail()!;
  // data-stn-detail：从别处点进来要滚到的那一块，只在这里面找（见 useFocusSection）
  return (
    <div class="stn-detail-body" data-stn-detail>
      <button type="button" class="stn-back" onClick={goBack}><i class="fa-solid fa-chevron-left" /> {e.back}</button>
      {e.d.kind === 'card' && <CardPage avatar={e.d.avatar} embedded />}
      {e.d.kind === 'preset' && <PresetDetail name={e.d.name} />}
      {e.d.kind === 'world' && <WorldDetail name={e.d.name} />}
      {e.d.kind === 'theme' && <ThemeDetail name={e.d.name} />}
      {e.d.kind === 'persona' && <PersonaDetail key={e.d.id} id={e.d.id} />}
      {e.d.kind === 'persona-avatar-rotation' && <AvatarRotationPage key={e.d.id} id={e.d.id} />}
      {e.d.kind === 'character-avatar-rotation' && <AvatarRotationWorkspace key={e.d.id}
        target={{ kind: 'character', id: e.d.id }} name={e.d.name} avatarUrl={`/characters/${encodeURIComponent(e.d.id)}`} />}
      {e.d.kind === 'persona-new' && <PersonaNew forCard={e.d.forCard} forChat={e.d.forChat} />}
    </div>
  );
}

/**
 * 全局工具箱导航：
 * - 电脑端宽屏面板左侧栏（vertical）：按四大模块分类纵排；
 * - 手机端与侧栏模式（horizontal）：前 6 格常驻顶栏（可轻滑，右侧渐隐遮罩）+ 右侧固定「全部 ⊞」搜索宫格与拖拽页签管理。
 */
const DEFAULT_PINNED_GLOBAL_TABS: GlobalTab[] = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
];

const HORIZONTAL_GLOBAL_TABS: GlobalTab[] = [
  'personas',
  'presets',
  'worlds',
  'models',
  'illust',
  'looks',
  'cards',
  'voice',
  'regex',
  'plugins',
  'scripts',
  'settings',
  'notebook',
  'backup',
  'wishes',
];

const DESKTOP_GLOBAL_TABS = GLOBAL_TAB_GROUPS.flatMap((group) => group.tabs);

const TAB_PREF_OPTIONS = {
  defaultPinned: DEFAULT_PINNED_GLOBAL_TABS,
  maxPinned: MAX_PINNED_GLOBAL_TABS,
} as const;

const GLOBAL_TAB_CATEGORY_LABEL: Record<GlobalTab, string> = (() => {
  const map = {} as Record<GlobalTab, string>;
  for (const g of GLOBAL_TAB_GROUPS) {
    for (const t of g.tabs) map[t] = g.label;
  }
  return map;
})();

const GLOBAL_TAB_SEARCH_ALIASES: Partial<Record<GlobalTab, string>> = {
  cards: '角色 卡片 书架 列表 分组 角色总表 cards',
  personas: '人设 衣柜 快照 user persona wardrobe',
  illust: '星绘 生图 画图 插图 锁脸 画师串 nai illust',
  voice: '星声 配音 语音 音色 tts voice',
  presets: '预设 提示词 缝合 生成参数 prompt preset',
  worlds: '世界书 设定 词条 lorebook wi world',
  models: '模型 api 接口 连接 副api 副 api mvu 嵌入 重排序 配置 model',
  regex: '正则 替换 隐藏思考 清理 regex',
  looks: '主题 美化 外观 样式 背景 字体 css theme look',
  plugins: '扩展 插件 查重 更新 安装 extension plugin',
  scripts: '脚本 酒馆助手 前端 script',
  settings: '常规设置 酒馆设置 原版面板 格式化 用户设置 general settings',
  notebook: '手账 笔记 备忘 金句 记录 notebook',
  backup: '备份 导出 恢复 存档 backup',
  wishes: '许愿池 抽卡 反馈 wish',
};

const GLOBAL_TAB_DESCRIPTIONS: Record<GlobalTab, string> = {
  cards: '角色卡总览、分类文件夹与配套管理',
  personas: 'User 人设、状态快照与常用预设衣柜',
  illust: '剧情配图、画师串、Vibe 与角色锁脸',
  voice: '角色音色配置、群像分角色与剧情朗读',
  presets: '提示词排序管理、双栏缝合与生成参数',
  worlds: '世界书条目管理、双栏缝合与全局世界书',
  models: '对话/嵌入/重排序连接库、模型绑定与 MVU 副 API',
  regex: '全局/预设/角色卡正则快切、分组与批量整理',
  looks: '主题美化库、配色排版工坊与聊天背景',
  plugins: '扩展启用停用、版本更新与同类插件查重',
  scripts: '酒馆助手全局/预设/角色卡脚本开关与管理',
  settings: '酒馆常用设置、原版面板与开关总览',
  notebook: '小剧场指令备忘录与聊天金句摘录',
  backup: '星港配置导出导入与世界书备份记录',
  wishes: '向开发者投递需求与问题反馈',
};

export const GLOBAL_TAB_SEARCH_META: readonly ModuleSearchEntry[] = HORIZONTAL_GLOBAL_TABS.map((id) => ({
  id,
  label: GLOBAL_TAB_LABELS[id],
  group: GLOBAL_TAB_CATEGORY_LABEL[id] ?? '',
  desc: GLOBAL_TAB_DESCRIPTIONS[id] ?? '',
  aliases: GLOBAL_TAB_SEARCH_ALIASES[id] ?? '',
}));

export function isGlobalTabPinned(tab: GlobalTab): boolean {
  const prefs = readGlobalTabPrefs();
  return resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefs, tab, TAB_PREF_OPTIONS).pinnedTabs.includes(tab);
}

const globalTabPrefsTick = signal(0);

function readGlobalTabPrefs(): GlobalTabPrefs<GlobalTab> | undefined {
  void globalTabPrefsTick.value;
  return settings().globalTabPrefs as GlobalTabPrefs<GlobalTab> | undefined;
}

function writeGlobalTabPrefs(next: GlobalTabPrefs<GlobalTab> | undefined): void {
  const s = settings();
  if (!next || (next.pinned === undefined && next.desktopOrder === undefined && !next.order?.length && !next.hidden?.length)) {
    delete s.globalTabPrefs;
  } else {
    s.globalTabPrefs = next;
  }
  saveSettings();
  globalTabPrefsTick.value++;
}

function withDesktopTabOrder(next: GlobalTabPrefs<GlobalTab> | undefined, prev?: GlobalTabPrefs<GlobalTab>): GlobalTabPrefs<GlobalTab> {
  return { ...next, desktopOrder: prev?.desktopOrder ?? prev?.order ?? [] };
}

export function GridFourIcon({ size = 12 }: { size?: number } = {}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function DragGripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

function EyeVisibilityIcon({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function GlobalTabsCustomizeModal({ onClose, desktop = false }: { onClose: () => void; desktop?: boolean }) {
  void globalTabPrefsTick.value;
  const prefs = readGlobalTabPrefs();
  const resolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefs, undefined, TAB_PREF_OPTIONS);
  const desktopTabs = desktopGlobalTabOrder(DESKTOP_GLOBAL_TABS, prefs);
  const customDesktop = desktopTabs.some((tab, i) => tab !== DESKTOP_GLOBAL_TABS[i]);
  const pinnedListRef = useRef<HTMLDivElement>(null);
  const [draggingTab, setDraggingTab] = useState<GlobalTab | null>(null);
  const dragStateRef = useRef<{ tab: GlobalTab; pointerId: number } | null>(null);
  const pinnedRef = useRef<GlobalTab[]>(resolved.pinnedTabs);
  const prefsRef = useRef(prefs);
  pinnedRef.current = desktop ? desktopTabs : resolved.pinnedTabs;
  prefsRef.current = prefs;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  useEffect(() => {
    if (!draggingTab) return;
    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds || e.pointerId !== ds.pointerId) return;
      const listEl = pinnedListRef.current;
      if (!listEl) return;
      const currentPinned = pinnedRef.current;
      const curIdx = currentPinned.indexOf(ds.tab);
      if (curIdx < 0) return;

      const rows = Array.from(listEl.querySelectorAll<HTMLElement>('.stm-gtab-cust-row[data-pinned-tab]'));
      for (let i = 0; i < rows.length; i += 1) {
        if (i === curIdx) continue;
        const rect = rows[i].getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if ((i < curIdx && e.clientY < midY - 4) || (i > curIdx && e.clientY > midY + 4)) {
          const nextPinned = [...currentPinned];
          const [moved] = nextPinned.splice(curIdx, 1);
          nextPinned.splice(i, 0, moved);
          pinnedRef.current = nextPinned;
          const nextPrefs = desktop
            ? { ...prefsRef.current, desktopOrder: nextPinned }
            : withDesktopTabOrder(setPinnedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefsRef.current, nextPinned, TAB_PREF_OPTIONS), prefsRef.current);
          prefsRef.current = nextPrefs;
          writeGlobalTabPrefs(nextPrefs);
          break;
        }
      }
    };
    const endDrag = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds || e.pointerId !== ds.pointerId) return;
      dragStateRef.current = null;
      setDraggingTab(null);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [draggingTab, desktop]);

  const handleDragStart = (tab: GlobalTab, e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    dragStateRef.current = { tab, pointerId: e.pointerId };
    setDraggingTab(tab);
    try {
      (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    } catch { /* ignore */ }
  };

  const handleUnpin = (tab: GlobalTab) => {
    const next = unpinGlobalTab(HORIZONTAL_GLOBAL_TABS, prefs, tab, TAB_PREF_OPTIONS);
    writeGlobalTabPrefs(withDesktopTabOrder(next, prefs));
    toast('info', `已将「${GLOBAL_TAB_LABELS[tab]}」移至全部宫格`);
  };

  const handlePin = (tab: GlobalTab) => {
    const res = pinGlobalTab(HORIZONTAL_GLOBAL_TABS, prefs, tab, TAB_PREF_OPTIONS);
    if (res.full) {
      toast('info', `顶栏最多放 ${MAX_PINNED_GLOBAL_TABS} 个，请先点上方 − 移出一个`);
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(res.prefs, prefs));
    toast('success', `已将「${GLOBAL_TAB_LABELS[tab]}」置顶到第 ${res.slot} 格`);
  };

  const handleToggleVisible = (tab: GlobalTab, wantVisible: boolean) => {
    const res = toggleGlobalTabVisible(HORIZONTAL_GLOBAL_TABS, prefs, tab, wantVisible, TAB_PREF_OPTIONS);
    if (res.blockedLast) {
      toast('info', '至少需要保留 1 个可见页签');
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(res.prefs, prefs));
    if (!wantVisible && globalTab.value === tab) {
      const nextResolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, res.prefs, undefined, TAB_PREF_OPTIONS);
      const fallback = nextResolved.pinnedTabs[0] ?? nextResolved.visibleTabs[0];
      if (fallback) setGlobalTab(fallback);
    }
  };

  const handleReset = () => {
    if (desktop) {
      writeGlobalTabPrefs({ ...prefs, desktopOrder: [] });
      toast('success', '已恢复电脑侧栏的默认分组');
      return;
    }
    writeGlobalTabPrefs(withDesktopTabOrder(undefined, prefs));
    toast('success', '已恢复默认前 6 格常驻与全部显示');
  };

  if (typeof document === 'undefined') return null;

  const isFull = resolved.pinnedTabs.length >= MAX_PINNED_GLOBAL_TABS;
  const remainingSlots = MAX_PINNED_GLOBAL_TABS - resolved.pinnedTabs.length;

  return createPortal(
    <div class="stn-scope stm-gtab-cust-backdrop" onClick={onClose}>
      <div
        class="stm-gtab-cust-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="自定义星航台页签"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-gtab-cust-head">
          <div>
            <strong>自定义星航台页签</strong>
            <p>{desktop ? '拖动排序，或用箭头调整电脑侧栏。手机常驻顺序不变。' : <>按住 ⋮⋮ 上下拖动排前 {MAX_PINNED_GLOBAL_TABS} 格常驻顶栏；其余收进「全部 ⊞」，隐藏页签不会关闭后台功能。</>}</p>
          </div>
          <button type="button" class="stn-iconbtn" aria-label="关闭" onClick={onClose}>
            <i class="fa-solid fa-xmark" />
          </button>
        </div>

        <div class="stm-gtab-cust-body">
          {desktop ? (
            <div ref={pinnedListRef}>
              {desktopTabs.map((tab, i) => {
                const visible = resolved.visibleTabs.includes(tab);
                const move = (delta: number) => {
                  const order = [...desktopTabs];
                  [order[i], order[i + delta]] = [order[i + delta], order[i]];
                  writeGlobalTabPrefs({ ...prefs, desktopOrder: order });
                };
                return (
                  <div key={tab} data-pinned-tab={tab} class={`stm-gtab-cust-row ${visible ? '' : 'is-hidden'} ${draggingTab === tab ? 'is-dragging' : ''}`}>
                    <div class="stm-gtab-cust-left">
                      <span class="stm-gtab-drag-handle" aria-hidden="true" onPointerDown={(e) => handleDragStart(tab, e)}><DragGripIcon /></span>
                      <span class="stm-gtab-cust-meta">
                        <span class="stm-gtab-mod-name">{GLOBAL_TAB_LABELS[tab]}</span>
                      </span>
                    </div>
                    <div class="stm-gtab-cust-acts">
                      <button type="button" class="stm-gtab-eye-btn" disabled={i === 0} aria-label={`上移 ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => move(-1)}>↑</button>
                      <button type="button" class="stm-gtab-eye-btn" disabled={i === desktopTabs.length - 1} aria-label={`下移 ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => move(1)}>↓</button>
                      <button type="button" class={`stm-gtab-eye-btn ${visible ? '' : 'is-off'}`} aria-label={`${visible ? '隐藏' : '恢复显示'} ${GLOBAL_TAB_LABELS[tab]}`} onClick={() => handleToggleVisible(tab, !visible)}><EyeVisibilityIcon hidden={!visible} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <>
          <div class="stm-gtab-sec-head">
            <span class="stm-gtab-sec-title-wrap">
              <span class="stm-gtab-sec-title">顶栏常驻（前 {MAX_PINNED_GLOBAL_TABS} 格）</span>
              <span class="stm-gtab-sec-badge">{resolved.pinnedTabs.length} / {MAX_PINNED_GLOBAL_TABS}</span>
            </span>
            <span class="stm-gtab-sec-hint">按住 ⋮⋮ 上下拖动排序</span>
          </div>

          <div ref={pinnedListRef} class="stm-gtab-pinned-list">
            {resolved.pinnedTabs.map((tab, idx) => (
              <div
                key={tab}
                data-pinned-tab={tab}
                class={`stm-gtab-cust-row ${draggingTab === tab ? 'is-dragging' : ''}`}
              >
                <div class="stm-gtab-cust-left">
                  <span
                    class="stm-gtab-drag-handle"
                    title="按住上下拖动排序"
                    aria-label={`拖动排序 ${GLOBAL_TAB_LABELS[tab]}`}
                    onPointerDown={(e) => handleDragStart(tab, e)}
                  >
                    <DragGripIcon />
                  </span>
                  <span class="stm-gtab-slot-num">{idx + 1}</span>
                  <div class="stm-gtab-cust-meta">
                    <span class="stm-gtab-mod-name">{GLOBAL_TAB_LABELS[tab]}</span>
                    <span class="stm-gtab-mod-cat">{GLOBAL_TAB_CATEGORY_LABEL[tab] ?? ''}</span>
                  </div>
                </div>
                <div class="stm-gtab-cust-acts">
                  <button
                    type="button"
                    class="stm-gtab-unpin-btn"
                    title="移出顶栏"
                    aria-label={`移出顶栏 ${GLOBAL_TAB_LABELS[tab]}`}
                    onClick={() => handleUnpin(tab)}
                  >
                    −
                  </button>
                </div>
              </div>
            ))}
            {remainingSlots > 0 && (
              <div class="stm-gtab-empty-slot">
                还可添加 {remainingSlots} 个常驻页签，点下方「+ 置顶」放入
              </div>
            )}
          </div>

          <div class="stm-gtab-sec-head is-divider">
            <span class="stm-gtab-sec-title-wrap">
              <span class="stm-gtab-sec-title">收进「全部 ⊞」</span>
              <span class="stm-gtab-sec-badge is-neutral">{resolved.overflowEntries.length}</span>
            </span>
            <span class="stm-gtab-sec-hint">可置顶或隐藏</span>
          </div>

          <div class="stm-gtab-overflow-list">
            {resolved.overflowEntries.map(({ tab, visible }) => (
              <div key={tab} class={`stm-gtab-cust-row ${visible ? '' : 'is-hidden'}`}>
                <div class="stm-gtab-cust-left is-plain">
                  <div class="stm-gtab-cust-meta">
                    <span class="stm-gtab-mod-name">
                      {GLOBAL_TAB_LABELS[tab]}
                      {!visible && <span class="stm-gtab-hidden-tag"> · 已隐藏</span>}
                    </span>
                    <span class="stm-gtab-mod-cat">{GLOBAL_TAB_CATEGORY_LABEL[tab] ?? ''}</span>
                  </div>
                </div>
                <div class="stm-gtab-cust-acts">
                  <button
                    type="button"
                    class={`stm-gtab-pin-btn ${isFull ? 'is-full' : ''}`}
                    onClick={() => handlePin(tab)}
                  >
                    {isFull ? '顶栏已满' : '+ 置顶'}
                  </button>
                  <button
                    type="button"
                    class={`stm-gtab-eye-btn ${visible ? '' : 'is-off'}`}
                    title={visible ? `隐藏「${GLOBAL_TAB_LABELS[tab]}」` : `恢复显示「${GLOBAL_TAB_LABELS[tab]}」`}
                    aria-label={visible ? `隐藏 ${GLOBAL_TAB_LABELS[tab]}` : `恢复显示 ${GLOBAL_TAB_LABELS[tab]}`}
                    onClick={() => handleToggleVisible(tab, !visible)}
                  >
                    <EyeVisibilityIcon hidden={!visible} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          </>}
        </div>

        <div class="stm-gtab-cust-foot">
          <button
            type="button"
            class="stn-btn stn-btn-small"
            disabled={desktop ? !customDesktop : !resolved.isCustomOrder && !resolved.hasHidden}
            onClick={handleReset}
          >
            <i class="fa-solid fa-rotate-left" /> 恢复默认
          </button>
          <button
            type="button"
            class="stn-btn stn-btn-small stn-btn-primary"
            onClick={() => {
              onClose();
              if (!desktop) toast('success', `已保存：前 ${resolved.pinnedTabs.length} 格常驻顶栏`);
            }}
          >
            完成
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function GlobalTabsAllDrawer({
  anchorEl,
  cur,
  pinnedCount,
  hiddenSet,
  hiddenCount,
  onPick,
  onOpenManage,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  cur: GlobalTab;
  pinnedCount: number;
  hiddenSet: ReadonlySet<GlobalTab>;
  hiddenCount: number;
  onPick: (tab: GlobalTab) => void;
  onOpenManage: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const [box, setBox] = useState<{ top: number; left: number; width: number; scrimTop: number } | null>(null);

  useEffect(() => {
    const syncPos = () => {
      if (!anchorEl || !anchorEl.isConnected) {
        onClose();
        return;
      }
      const r = anchorEl.getBoundingClientRect();
      const vw = window.innerWidth || 390;
      const width = Math.min(Math.max(280, Math.round(r.width)), vw - 16);
      const left = Math.max(8, Math.min(Math.round(r.left), vw - width - 8));
      const scrimTop = Math.max(0, Math.round(r.bottom));
      const next = { top: scrimTop + 6, left, width, scrimTop };
      setBox((prev) =>
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.width === next.width &&
        prev.scrimTop === next.scrimTop
          ? prev
          : next,
      );
    };
    syncPos();
    window.addEventListener('resize', syncPos);
    window.addEventListener('scroll', syncPos, true);
    return () => {
      window.removeEventListener('resize', syncPos);
      window.removeEventListener('scroll', syncPos, true);
    };
  }, [anchorEl, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOBAL_TAB_GROUPS.map((g) => ({
      id: g.id,
      label: g.label,
      tabs: g.tabs.filter((t) => {
        if (hiddenSet.has(t) && (q || t !== cur)) return false;
        if (!q) return true;
        const label = GLOBAL_TAB_LABELS[t].toLowerCase();
        const cat = g.label.toLowerCase();
        const aliases = (GLOBAL_TAB_SEARCH_ALIASES[t] ?? '').toLowerCase();
        return label.includes(q) || cat.includes(q) || aliases.includes(q);
      }),
    })).filter((g) => g.tabs.length > 0);
  }, [query, hiddenSet, cur]);

  if (typeof document === 'undefined' || !box) return null;

  return createPortal(
    <div class="stn-scope stm-gtab-drawer-layer" onClick={onClose}>
      <div class="stm-gtab-drawer-scrim" style={{ top: `${box.scrimTop}px` }} />
      <div
        class="stm-gtab-drawer"
        role="dialog"
        aria-label="全部模块"
        style={{
          top: `${box.top}px`,
          left: `${box.left}px`,
          width: `${box.width}px`,
          maxHeight: `calc(100dvh - ${box.top + 12}px)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div class="stm-gtab-drawer-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="搜索模块（如 正则 / 备份 / API）"
            autocomplete="off"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />
          {query && (
            <button
              type="button"
              class="stm-gtab-search-clear"
              aria-label="清空搜索"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              ×
            </button>
          )}
        </div>

        <div class="stm-gtab-drawer-scroll">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((g) => (
              <div key={g.id} class="stm-gtab-cat-block">
                <div class="stm-gtab-cat-title">{g.label}</div>
                <div class="stm-gtab-cat-grid">
                  {g.tabs.map((t) => (
                    <button
                      key={t}
                      type="button"
                      class={`stm-gtab-mod-chip ${cur === t ? 'active' : ''}`}
                      onClick={() => onPick(t)}
                    >
                      {GLOBAL_TAB_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div class="stm-gtab-drawer-empty">没有找到匹配的模块</div>
          )}
        </div>

        <div class="stm-gtab-drawer-foot">
          <span>
            {hiddenCount > 0
              ? `常驻 ${pinnedCount} 格 · 已隐藏 ${hiddenCount} 项`
              : `前 ${pinnedCount} 格常驻 · 支持搜索定位`}
          </span>
          <button type="button" class="stm-gtab-manage-link" onClick={onOpenManage}>
            <i class="fa-solid fa-gear" aria-hidden="true" />
            <span>页签管理</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function GlobalTabs({
  vertical,
  trailing,
  hideAllTrigger = false,
  drawerOpen: controlledDrawerOpen,
  onDrawerOpenChange,
}: {
  vertical?: boolean;
  trailing?: ComponentChildren;
  hideAllTrigger?: boolean;
  drawerOpen?: boolean;
  onDrawerOpenChange?: (open: boolean) => void;
} = {}) {
  const cur = globalTab.value;
  const barRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [innerDrawerOpen, setInnerDrawerOpen] = useState(false);
  const drawerOpen = controlledDrawerOpen !== undefined ? controlledDrawerOpen : innerDrawerOpen;
  const setDrawerOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolvedNext = typeof next === 'function' ? next(drawerOpen) : next;
    if (onDrawerOpenChange) onDrawerOpenChange(resolvedNext);
    else setInnerDrawerOpen(resolvedNext);
  };
  const [custOpen, setCustOpen] = useState(false);
  const [fade, setFade] = useState<{ left: boolean; right: boolean }>({ left: false, right: false });
  const prefs = readGlobalTabPrefs();
  const resolved = resolveOrderedGlobalTabs(HORIZONTAL_GLOBAL_TABS, prefs, cur, TAB_PREF_OPTIONS);
  const displaySet = new Set<GlobalTab>(resolved.displayTabs);
  const hiddenSet = useMemo(
    () => new Set<GlobalTab>(resolved.allOrdered.filter((x) => !x.visible).map((x) => x.tab)),
    [resolved.allOrdered],
  );
  const hiddenCount = HORIZONTAL_GLOBAL_TABS.length - resolved.visibleTabs.length;
  const isPinnedActive = resolved.pinnedTabs.includes(cur);

  useEffect(() => {
    if (vertical) return;
    const activeEl = trackRef.current?.querySelector<HTMLElement>('.stm-gtab-item.active');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }, [cur, vertical, resolved.pinnedTabs]);

  useEffect(() => {
    if (vertical) return;
    const el = trackRef.current;
    if (!el) return;
    const syncFade = () => {
      const left = el.scrollLeft > 4;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    syncFade();
    el.addEventListener('scroll', syncFade, { passive: true });
    window.addEventListener('resize', syncFade);
    const raf = requestAnimationFrame(syncFade);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', syncFade);
      window.removeEventListener('resize', syncFade);
    };
  }, [vertical, resolved.pinnedTabs, cur]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [cur, vertical]);

  if (vertical) {
    const desktopTabs = desktopGlobalTabOrder(DESKTOP_GLOBAL_TABS, prefs);
    const groups = desktopTabs.some((t, i) => t !== DESKTOP_GLOBAL_TABS[i])
      ? [{ id: 'custom', label: '自定义导航', tabs: desktopTabs }]
      : GLOBAL_TAB_GROUPS;
    return (
      <>
        <nav class="stn-sheet-rail stm-atlas-rail" aria-label="全局管理分区">
          {groups.map((g) => {
            const shown = g.tabs.filter((t) => displaySet.has(t));
            if (!shown.length) return null;
            return (
              <div key={g.id} class="stm-rail-group">
                <div class="stm-rail-group-title">{g.label}</div>
                {shown.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={cur === t}
                    class={cur === t ? 'active' : ''}
                    onClick={() => setGlobalTab(t)}
                  >
                    <i class={`fa-solid ${GLOBAL_TAB_ICONS[t]} fa-fw`} aria-hidden="true" />
                    <span>{GLOBAL_TAB_LABELS[t]}</span>
                  </button>
                ))}
              </div>
            );
          })}
          <div class="stm-rail-foot">
            <button
              type="button"
              class="stm-rail-cust-btn"
              title="自定义星航台页签显示与排序"
              onClick={() => setCustOpen(true)}
            >
              <i class="fa-solid fa-sliders fa-fw" aria-hidden="true" />
              <span>页签管理{hiddenCount > 0 ? ` (${hiddenCount}隐藏)` : ''}</span>
            </button>
          </div>
        </nav>
        {custOpen && <GlobalTabsCustomizeModal desktop onClose={() => setCustOpen(false)} />}
      </>
    );
  }

  return (
    <>
      <div ref={barRef} class={`stm-gtabs-bar ${hideAllTrigger ? 'is-full-width' : ''}`}>
        <div
          class="stm-gtabs-scroll-wrap"
          data-fade-left={fade.left ? '1' : undefined}
          data-fade-right={fade.right ? '1' : undefined}
        >
          <div ref={trackRef} class="stm-gtabs-track" role="tablist" aria-label="全局管理常驻分区">
            {resolved.pinnedTabs.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={cur === t}
                class={`stm-gtab-item ${cur === t ? 'active' : ''}`}
                onClick={() => {
                  setDrawerOpen(false);
                  recordRecentModule(t);
                  setGlobalTab(t);
                }}
              >
                {GLOBAL_TAB_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        {(!hideAllTrigger || trailing) && (
          <div class="stm-gtabs-trail">
            {!hideAllTrigger && (
              <button
                type="button"
                class={`stm-gtab-all-btn ${drawerOpen || !isPinnedActive ? 'is-open' : ''}`}
                aria-label={isPinnedActive ? '全部模块' : `全部模块，当前：${GLOBAL_TAB_LABELS[cur]}`}
                aria-expanded={drawerOpen}
                aria-haspopup="dialog"
                title="查看全部模块、搜索或自定义顶栏页签"
                onClick={() => setDrawerOpen((v) => !v)}
              >
                <GridFourIcon />
                <span>{!isPinnedActive ? GLOBAL_TAB_LABELS[cur] : '全部'}</span>
              </button>
            )}
            {trailing}
          </div>
        )}
      </div>
      {drawerOpen && (
        <GlobalTabsAllDrawer
          anchorEl={barRef.current}
          cur={cur}
          pinnedCount={resolved.pinnedTabs.length}
          hiddenSet={hiddenSet}
          hiddenCount={hiddenCount}
          onPick={(t) => {
            setDrawerOpen(false);
            recordRecentModule(t);
            setGlobalTab(t);
          }}
          onOpenManage={() => {
            setDrawerOpen(false);
            setCustOpen(true);
          }}
          onClose={() => setDrawerOpen(false)}
        />
      )}
      {custOpen && <GlobalTabsCustomizeModal onClose={() => setCustOpen(false)} />}
    </>
  );
}

/** The body of 全局工具箱 (tabs are drawn by the host: the overlay header, or the dock). */
export function GlobalToolbox() {
  void detailStack.value;
  const t: GlobalTab = globalTab.value;
  if (currentDetail()) return <DetailBody />;
  if (t === 'cards') return <CardsTablePage />;
  if (t === 'presets') return <PresetsPage />;
  if (t === 'models') return <ApiModelsPage />;
  if (t === 'personas') return <PersonasPage />;
  if (t === 'illust') return <IllustGlobalPage />;
  if (t === 'voice') return <VoiceStudioPage />;
  if (t === 'worlds') return <WorldsPage />;
  if (t === 'regex') return <RegexPage />;
  if (t === 'scripts') return <ScriptsPage />;
  if (t === 'plugins') return <PluginsPage />;
  if (t === 'looks') return <LooksPage />;
  if (t === 'settings') {
    return (
      <GeneralSettingsPage
        focusBlock={requestedSettingsFocus.value}
        onFocusHandled={() => { requestedSettingsFocus.value = null; }}
      />
    );
  }
  if (t === 'notebook') return <NotebookView mode="global" />;
  if (t === 'backup') return <BackupPage />;
  if (t === 'wishes') return <WishPoolPage />;
  return <Empty>没有这个标签。</Empty>;
}

export { DropHint, ImportButton, installWindowDrop, useDropImport, windowDrag };

/** 插件 tab: install from a Git link. */
function InstallPlugin() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = /^https?:\/\/\S+$/i.test(url.trim());
  const go = async () => {
    if (!ok) return;
    setBusy(true);
    try { if (await installPlugin(url)) setUrl(''); } finally { setBusy(false); }
  };
  return (
    <div class="stn-form-row">
      <input class="text_pole stn-input" placeholder="插件的 Git 链接，比如 https://github.com/作者/插件名" value={url} onInput={(e) => setUrl((e.currentTarget as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') void go(); }} />
      <button type="button" class="stn-btn stn-btn-primary" disabled={!ok || busy} onClick={go}>{busy ? '正在安装…' : '安装'}</button>
    </div>
  );
}

/**
 * 全局模型 = API 面板里的模型（和全局预设一样，不另外存）。
 * 正在聊的卡用自己的模型时，换了先不生效，离开这张卡后换上。
 */
/**
 * 预设专用模型：页内直选接入点 + 模型（零横向滚动条，桌面双栏 / 手机纵排两步）。
 */
function PresetModelSection({ name }: { name: string }) {
  void archiveVersion.value;
  void apiLiveTick.value;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!apiVaultLoaded.value) void ensureApiVaultLoaded();
  }, []);

  if (!modelsApply()) return null;
  const saved = presetConnection(name);
  const value = saved?.model ? saved : null;
  const matchedVault = value
    ? apiVaultEntries.value.find((e) => e.source === value.source && e.model === value.model) ||
      apiVaultEntries.value.find((e) => e.source === value.source)
    : null;

  const set = async (m: ModelChoice | null) => {
    setBusy(true);
    try {
      await setPresetModel(name, m);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section class="stm-flat-card stm-pm-card">
      <div class="stm-pm-head">
        <h3 class="stm-flat-card-title">预设专用模型</h3>
        <small class="stn-muted">切到此预设时自动切换接入点与模型，无需跳去别的面板。</small>
      </div>
      <div class="stm-pm-box">
        <div class="stm-pm-info">
          {value ? (
            <>
              <div class="stm-pm-meta">
                <span class="stm-pm-source-tag">{SOURCE_LABEL[value.source] ?? value.source}</span>
                {matchedVault?.name && <span class="stm-pm-ep-name">{matchedVault.name}</span>}
              </div>
              <div class="stm-pm-model-name">{value.model}</div>
            </>
          ) : (
            <div class="stm-pm-empty">未指定专用模型（沿用全局或角色卡模型）</div>
          )}
        </div>
        <div class="stm-pm-acts">
          {value && (
            <button type="button" class="stn-btn stn-btn-small" disabled={busy} onClick={() => void set(null)}>
              不指定
            </button>
          )}
          <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={busy} onClick={() => setPickerOpen(true)}>
            选择模型
          </button>
        </div>
      </div>
      {!presetBindsConnection() && (
        <small class="stn-muted">酒馆当前关闭了「将预设与 API 配置绑定」，换预设时不会自动换模型。</small>
      )}
      <FullScreenPresetModelPicker
        open={pickerOpen}
        value={value}
        onPick={set}
        onClose={() => setPickerOpen(false)}
      />
    </section>
  );
}
