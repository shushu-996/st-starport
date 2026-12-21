import { chatOption, chatOptionRevision, chooseChatOption } from './tools/chatFeatures';
import { detectLukerNai } from './core/naiTransport';
import { installFloatingQr } from './tools/floatingQr';
/**
 * 星港 — SillyTavern extension entry.
 *
 * Views (see ui/views.ts): 信息流 / 变量 live in the right-side dock; 这张卡 / 全局 / 维护 open as
 * large overlays when the three-column shell is active, and as dock tabs otherwise.
 */
import { installOrbit, readOrbit, stamp as orbitStamp } from './tools/orbit';
import { playerMemories, surfacedFloors } from './core/playerClues';
import { installThemeExtras } from './look/themeExtras';
import { installChatGuard } from './st/chatGuard';
import { installUploadProgress } from './st/upload';
import { installSlowLoadNotice } from './tools/diag';
import { Component, render, type ComponentChildren } from 'preact';
import './style.css';
import { installViewportStyles } from './ui/viewportStyles';
import { installSurfaceStyles } from './ui/surfaceStyles';
import { closeStarSelect, installStarSelect } from './ui/StarSelect';
import './shell/shell.css';
import './look/look.css';
import './look/thoughtLook.css';
import { installThoughtLook } from './look/thoughtLook';
import './shell/drawerPolish.css';
import './ui/illust.css';
import './ui/navigationRefresh.css';
import './ui/personaWeaver.css';
import './ui/starmem.css';
import './ui/xingzhuan.css';
import './ui/studioMobile.css';
// Load the shared template independently of the pet controller. Keep the cascade explicit.
import './shell/commands.css';
import './shell/desktop.css';
import './look/paperTemplate.css';
import './look/paperLayout.css';
import './look/paperControls.css';
import './look/paperHost.css';
import './look/paperWriter.css';
import './look/paperStates.css';
import './look/paperRoles.css';
import './look/paperFrames.css';
import './look/paperDock.css';
import './look/paperTypography.css';
import { LOOK_COPY } from './ui/copy';
import { installLongTaskLog, slow, withTimeout } from './st/perf';
import { applyLook, syncShellTheme, lookOn, setLook, useBuiltInLook, watchStThemeSwitch, watchSurface } from './look/look';
import { watchBackground } from './look/bgShade';
import { installCardLook } from './look/cardLook';
import { APP_NAME, ctx, preloadModules, reloadChatSafe, saveSettings, settings, toast } from './st/st';
import { ILLUSTRATION_NAME, MEMORY_NAME, ORBIT_NAME, WRITER_NAME } from './core/name';
import { DEFAULT_THINK_TAGS, parseThinkTags, prefixTag } from './core/think';
import { installThinkFold, refreshThinkFold, thinkFoldSupported, thinkTags } from './tools/thinkFold';
import { installStore } from './st/store';
import { checkForUpdate, checkingUpdate, newVersion, updateNow, installedManifest, installedVersion, installUpdateCheck, loadInstalledManifest } from './tools/update';
import { installModelGuard } from './tools/model';
import { installCharactersWatch } from './shell/characters';
import { closeDrawer, installDrawers, openDrawers } from './shell/drawers';
import { installDrawerPolish } from './shell/drawerPolish';
import { installWorldNote } from './shell/worldNote';
import { installTTBackdrop } from './shell/ttBackdrop';
import { installWorldEntries } from './shell/worldEntries';
import { installMesActions, mesLayoutOn, setMesLayout } from './shell/mesActions';
import { installThWatch } from './tools/scripts/th';
import { installScriptNotice } from './tools/scripts/notice';
import { installChatSaves } from './shell/chatSaves';
import { installRecentWatch } from './shell/recent';
import { installCardScanWatch } from './tools/cards/chatScan';
import { SheetHost } from './shell/Sheet';
import { PaperUpgradeHost } from './ui/PaperUpgrade';
import { handleHubMenuBack } from './ui/hubBack';
import { closeImport, importModalActive, importOpen } from './ui/quickImport';
import { CompassHost } from './shell/CompassHost';
import { compass, dismissCompass, initCompass } from './shell/compassSettings';
import { installStorePolicy } from './look/installStorePolicy';
import { backCurrent, currentStack } from './ui/current/navigation';
import { Shell, preloadHomeGallery, leaveShelfForLoadedChat, homeActive, navOpen, setNavOpen, initShellState, leaveShell, setShellEnabled, shellOn, shellActivation } from './shell/Shell';
import { initNativeDrawerMode, nativeDrawersOn, setNativeDrawersEnabled } from './shell/nativeMode';
import { installCardsWatch, migrateRegexOwners } from './tools/cards/cards';
import { readGlobalWorldNames, syncWorldInfoSelectElement } from './st/worldInfoGlobal';
import { afterSwitches, autoApplyOnSwitch } from './tools/env/autoapply';
import { installEnvWatch, refreshEnv, scheduleRefreshEnv } from './tools/env/env';
import { migrateAll, migrateGlobalModel, migratePresetModels } from './tools/env/setup';
import { refreshStatus } from './shell/EnvStatus';
import { captures, installFlowCapture } from './tools/flow/capture';
import { installUsage } from './tools/flow/usage';
import { installKeep } from './tools/flow/keep';
import { installVarsWatch } from './tools/vars/vars';
import {
  bonusBoxDialogState,
  bumpIllust,
  closeBonusBoxDialog,
  collectCurrentChatGalleryRefs,
  installBaiBaiAutoTakeover,
  pruneChatIllustrationsByImagePaths,
  readGalleryMessageIllustrations,
  readMessageIllustrations,
  reconcileMissingChatIllustrations,
} from './tools/illust/engine';
import {
  installStarPortIllustPublicApi,
  registerStarPortIllustSlashCommands,
} from './tools/illust/publicApi';
import { registerPrivateGalleryAddon } from './privateSlot';
import { startPrivateEdition } from './privateEntry';
import { installBundledCompanionsIdleBoot } from './tools/ecosystem';
import { installChatPersonaMismatchGuard } from './st/personas';
import { installAvatarRotation } from './st/avatarRotation';
import { IllustLightbox, installIllustChatIntegration, lightboxIllust } from './tools/illust/inlineMount';
import { bumpTts } from './tools/tts/engine';
import { installTtsChatIntegration } from './tools/tts/chatIntegration';
import { TtsMiniPlayer } from './ui/TtsMiniPlayer';
import { closeNaiInspector, naiInspectorOpen, naiInspectorState, openNaiInspector } from './tools/illust/naiInspect';
import { closeParaEditor, closeSelectionIllust, getParaEditTrigger, installParagraphQuickEdit, paraEditorOpen, paraEditorState, selectionIllustOpen, selectionIllustState, setParaEditTrigger, type ParaEditTrigger } from './tools/paraEdit';
import { LazyErrorFallback, useLazyComponent, useLazyState, ViewErrorBoundary } from './ui/LazyMount';
import { dismissBlockingHostOverlays } from './ui/hostCompat';
import { Panel, closePanel, openPanel, panelOpen } from './ui/Panel';
import { PersonaQuickPopover, closePersonaPopover, personaPopoverOpen } from './ui/PersonaQuickPopover';
import { charFolderModalState, closeCharFolderManager, closeGacha, closeSheet, configureViews, detailStack, gachaOpen, goBack, openGlobal, openStarMemory, openStarOrbit, openStarPaint, openStarPortPersonaWeaver, openStarPortWardrobe, openStarWriter, openView, resolveView, sheetOpen, hubSheetOpen, shellActive, compactLayout, VIEW_ICONS, VIEW_LABELS } from './ui/views';
import { installThemeScriptBindWatch } from './tools/studio/themeBind';
import { applyActiveThemeModsToDom, applyMaterialLabToDom, applyFontsAndTypoToDom, installThemeStudioRuntime, reconcileThemeStudioFromServer } from './tools/studio/themeStudio';
import {
  installPerfPolicy, installPerfEngine, perfEngineOn, perfLoadLimitOn, perfStreamLimitOn,
  setPerfEngineEnabled, setPerfLoadLimitEnabled, setPerfStreamLimitEnabled,
} from './tools/perfEngine';
import { hostWindow, virtualChat } from './tools/hostPerf';
import { nativePerfOn, setNativePerfEnabled } from './tools/perfMode';
import { installDeleteScrollGuard, lockLatestOnDeleteOn, setLockLatestOnDeleteEnabled } from './tools/deleteScrollGuard';
import { installChatVision } from './tools/chatVision';
import { installComposer } from './tools/composer';
import { installMemoryProgress } from './tools/starmem/progress';
import { installFullscreenSync } from './ui/browserFullscreen';
import { closeFloorCatalog, exitPureReading, floorCatalogOpen, installReadingExperience, openFloorCatalog, PureReadingHost, pureReadingActive } from './ui/FloorCatalogDialog';
import { installPersonaWeaverAutoWatch } from './tools/studio/personaWeaver';
import { PersonaWeaverAutoConfirmHost } from './ui/pages/PersonaWeaverConfirm';
import { installStarMemRuntime, isStarMemActiveNow, playerArchive, starMemStaleFromFloor, starMemRecallDebug, starMemTick } from './tools/starmem/engine';
import { requestedModelsTab, openStarPortSettings } from './ui/views';

const loadImportDialog = () => import('./ui/ImportDialog');
const loadNaiInspector = () => import('./ui/NaiInspectorDialog');
const loadParagraphEditor = () => import('./ui/ParagraphEditorDialog');
const loadSelectionIllust = () => import('./ui/SelectionIllustDialog');
const loadGachaDialog = () => import('./ui/GachaDialog');
const loadCharFolderModal = () => import('./ui/CharFolderModal');
const loadBonusBoxDialog = () => import('./ui/BonusBoxDialog');

class HostIsolationBoundary extends Component<
  { name: string; onFault?: () => void; children: ComponentChildren },
  { faulted: boolean }
> {
  state = { faulted: false };
  static getDerivedStateFromError(): { faulted: boolean } {
    return { faulted: true };
  }
  componentDidCatch(error: unknown): void {
    console.error(`[StarPort] host boundary (${this.props.name}) isolated error`, error);
    try {
      this.props.onFault?.();
    } catch {
      /* ignore */
    }
  }
  render() {
    return this.state.faulted ? null : this.props.children;
  }
}

function LazyGachaHost() {
  const open = gachaOpen.value;
  const Comp = useLazyComponent(open, loadGachaDialog);
  return open && Comp ? <Comp /> : null;
}

function LazyCharFolderHost() {
  const open = charFolderModalState.value.open;
  const Comp = useLazyComponent(open, loadCharFolderModal);
  return open && Comp ? <Comp /> : null;
}

function LazyImportHost() {
  const open = importModalActive.value;
  const Comp = useLazyComponent(open, loadImportDialog);
  return open && Comp ? <Comp /> : null;
}

function LazyNaiInspectorHost() {
  const open = naiInspectorState.value.open;
  const Comp = useLazyComponent(open, loadNaiInspector);
  return open && Comp ? <Comp /> : null;
}

function LazyParagraphEditorHost() {
  const open = paraEditorState.value.open;
  const Comp = useLazyComponent(open, loadParagraphEditor);
  return open && Comp ? <Comp /> : null;
}

function LazySelectionIllustHost() {
  const open = selectionIllustState.value.open;
  const Comp = useLazyComponent(open, loadSelectionIllust);
  return open && Comp ? <Comp /> : null;
}

function LazyBonusBoxHost() {
  const open = bonusBoxDialogState.value.open;
  const { Comp, error, retry } = useLazyState(open, loadBonusBoxDialog);
  if (!open) return null;
  // 与星绘主面板同一层级；即使旧分包失效或读取旧词库报错也不能让点击静默失效。
  return <div class="sp-bonus-host">
    <ViewErrorBoundary onClose={closeBonusBoxDialog}>
      {Comp ? <Comp /> : error ? (
        <LazyErrorFallback title="番外工坊未能载入" onRetry={retry} onClose={closeBonusBoxDialog} />
      ) : (
        <div class="sp-bonus-loading" role="status">
          正在打开番外工坊…
          <button type="button" class="stn-btn" onClick={closeBonusBoxDialog}>取消</button>
        </div>
      )}
    </ViewErrorBoundary>
  </div>;
}

/** 换卡时最多让酒馆等工具箱多久（见 init 里的 onSwitch） */
const SWITCH_WAIT_MS = 4000;

function addMenuButton(): boolean {
  const menu = document.getElementById('extensionsMenu');
  if (!menu) return false;
  const itemClass = 'list-group-item flex-container flexGap5 interactable';
  if (!menu.querySelector('#stn_workbench_menu_button')) {
    const workbench = document.createElement('div');
    workbench.id = 'stn_workbench_menu_button';
    workbench.className = itemClass;
    workbench.tabIndex = 0;
    workbench.setAttribute('role', 'button');
    workbench.innerHTML = `<div class="fa-solid ${VIEW_ICONS.global} extensionsMenuExtensionButton" aria-hidden="true"></div><span>${VIEW_LABELS.global}</span>`;
    workbench.addEventListener('click', () => {
      dismissBlockingHostOverlays();
      openGlobal();
    });
    menu.append(workbench);
  }
  if (document.getElementById('stm_menu_button')) return true;
  const item = document.createElement('div');
  item.id = 'stm_menu_button';
  item.className = itemClass;
  item.tabIndex = 0;
  item.innerHTML = `<div class="fa-solid fa-compass extensionsMenuExtensionButton"></div><span>${APP_NAME}</span>`;
  item.addEventListener('click', () => {
    if (panelOpen.value) closePanel();
    else openPanel();
  });
  // 星绘独立直开按钮：无需先进星航台再切分页，点一下直接打开星绘大面板
  const paint = document.createElement('div');
  paint.id = 'stm_paint_button';
  paint.className = item.className;
  paint.tabIndex = 0;
  paint.innerHTML = `<div class="fa-solid fa-wand-magic-sparkles extensionsMenuExtensionButton"></div><span>${ILLUSTRATION_NAME}</span>`;
  paint.addEventListener('click', () => {
    dismissBlockingHostOverlays();
    openStarPaint();
  });
  // 三栏界面的开关：从哪进就从哪出，三栏界面出问题时这里（酒馆自己的输入框旁边）也一定能退出去
  const shell = document.createElement('div');
  shell.id = 'stm_shell_button';
  shell.className = item.className;
  shell.tabIndex = 0;
  shell.innerHTML = '<div class="fa-solid fa-table-columns extensionsMenuExtensionButton"></div><span class="stn-wand-open">打开三栏界面</span><span class="stn-wand-close">关闭三栏界面</span>';
  shell.addEventListener('click', () => {
    dismissBlockingHostOverlays();
    if (shellOn.value) void leaveShell();
    else setShellEnabled(true, '魔法棒菜单');
  });
  menu.append(item, paint, shell);
  return true;
}

/** The one place for the toolbox's switches. */
function addSettingsDrawer(): boolean {
  const host = document.getElementById('extensions_settings2') ?? document.getElementById('extensions_settings');
  if (!host) return false;
  if (document.getElementById('stm_settings')) return true;
  const wrap = document.createElement('div');
  wrap.id = 'stm_settings';
  const row = (id: string, title: string, desc: string, compact?: string) =>
    `<label class="stn-check-row stn-set-row"><input data-stn-part="check" type="checkbox" class="stn-cb" id="${id}" /><span class="stn-check-text"><span>${title}</span><small>${desc}</small>${compact ? `<small class="stm-plugin-short">${compact}</small>` : ''}</span></label>`;
  wrap.innerHTML = `
    <div class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>${APP_NAME}</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-up up"></div>
      </div>
      <div class="inline-drawer-content stn-set">
        <!-- 有新版本时才显示，放在最上面 -->
        <div class="stn-set-group" id="stn_update_row" hidden>
          <div class="stn-set-item">
            <span class="stn-set-ico accent"><i class="fa-solid fa-circle-arrow-up"></i></span>
            <span class="stn-set-text"><span id="stn_update_title">有新版本</span><small>更新后刷新页面生效</small></span>
            <div class="menu_button stn-set-primary" id="stn_update_now">更新</div>
          </div>
        </div>
        <div class="stn-set-group">
          <div class="stn-set-title">快捷入口</div>
          <div class="stn-set-item stn-set-nav" id="stn_open_chat" role="button" tabindex="0">
            <span class="stn-set-ico"><i class="fa-solid fa-compass"></i></span>
            <span class="stn-set-text"><span>当前聊天面板</span><small>当前这张卡、外貌锚点、插图与花费</small></span>
            <i class="fa-solid fa-chevron-right stn-set-chev"></i>
          </div>
          <div class="stn-set-item stn-set-nav" id="stm_open_illust" role="button" tabindex="0">
            <span class="stn-set-ico"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
            <span class="stn-set-text"><span>${ILLUSTRATION_NAME} · 剧情生图</span><small>独立打开星绘工坊（GPT Image-2 / NovelAI / SD / ComfyUI）</small></span>
            <i class="fa-solid fa-chevron-right stn-set-chev"></i>
          </div>
          <div class="stn-set-item stn-set-nav" id="stn_open_global" role="button" tabindex="0">
            <span class="stn-set-ico"><i class="fa-solid fa-compass"></i></span>
            <span class="stn-set-text"><span>星航台</span><small>人设衣柜、预设/世界书工作台、正则与备份</small></span>
            <i class="fa-solid fa-chevron-right stn-set-chev"></i>
          </div>
        </div>
        <div class="stn-set-group">
          <div class="stn-set-title">界面</div>
          ${row('stn_shell_switch', '三栏界面', '关闭后还原酒馆顶栏、输入栏和楼层布局。可从魔法棒继续打开星港工具。', '左栏入口、中间聊天、右边侧栏')}
          ${row('stn_native_drawers', '左栏入口使用酒馆原版面板', '默认关闭（左栏与顶栏入口直达星航台）；开启后保留三栏界面，点击入口改为弹出酒馆原版抽屉', '关闭时，点击入口直达星航台')}
          ${row('stn_look_switch', LOOK_COPY.lookLabel, LOOK_COPY.lookDesc)}
          ${row('stn_mes_layout', LOOK_COPY.mesLayoutLabel, LOOK_COPY.mesLayoutDesc, '内置美化下，头像移到名字旁，正文铺满屏幕')}
        </div>
        <div class="stn-set-group" id="stm_perf_group">
          <div class="stn-set-title">性能与阅读保护</div>
          ${row('stn_perf_native', '在原版酒馆界面中也启用性能优化', '仅控制关闭三栏后的性能项目，不开启三栏布局或界面增强。')}
          ${row('stn_perf_engine', '长聊天性能优化', '两种界面共用。首楼样式、屏外渲染等选项可在星航台的常规设置中调整。')}
          ${row('stn_perf_load', '限制首次加载楼层数', '手机最多 28 楼，电脑最多 64 楼。保留更低的原生设置，上滑仍可加载历史。')}
          ${row('stn_perf_stream', '手机流式显示限帧', '每秒最多刷新 15 次，沿用更低的原生帧率。下次生成时生效。')}
          ${row('stn_lock_latest_on_del', '删楼防跳回顶部（锁定最新楼层）', '删除消息后自动稳在最新楼层底部。')}
        </div>
        <div class="stn-set-group" id="stm_chat_group">
          <div class="stn-set-title">聊天</div>
          <div class="stn-set-item">
            <span class="stn-set-text"><span>正文局部精修 / AI 重写</span><small>默认先选中文字再双击（或点胶囊），不认错段落；不用全文重 roll</small></span>
            <select class="text_pole" id="stm_para_edit_mode" style="width:auto;min-width:116px;">
              <option value="select">先选中再双击（默认）</option>
              <option value="dblclick">直接双击段落</option>
              <option value="triple">直接三击段落</option>
              <option value="off">关闭</option>
            </select>
          </div>
          <div id="stm_think_block">
            ${row('stn_think_fold', '收起回复开头的思考过程', '折叠显示思考过程，历史思考不再重复发给 AI。')}
            <div class="stn-set-item" id="stn_think_tags_row">
              <span class="stn-set-text"><span>当作思考的标签</span><small class="stn-set-wrap" id="stn_think_tags_val"></small><small class="stn-set-wrap" id="stn_think_prefix" hidden></small></span>
              <button type="button" class="stn-set-link" id="stn_think_tags_edit">修改</button>
            </div>
            <div class="stn-set-edit" id="stn_think_tags_form" hidden>
              <input type="text" class="text_pole" id="stn_think_tags_input" />
              <small>用逗号分开。只看回复最开头的那一段。</small>
              <div class="stn-set-btns">
                <button data-stn-intent="save" type="button" class="menu_button" id="stn_think_tags_save">保存</button>
                <button data-stn-intent="reset" type="button" class="menu_button" id="stn_think_tags_reset">恢复默认</button>
              </div>
            </div>
          </div>
        </div>
        <div class="stn-set-group">
          <div class="stn-set-title">换卡时</div>
          ${row('stn_auto_world', '自动导入卡里自带的世界书', '换卡时自动导入并绑定，不覆盖同名书。')}
        </div>
        <div class="stn-set-foot">
          <span>版本 <span id="stn_version"></span></span>
          <button data-stn-intent="check" type="button" class="stn-set-link" id="stn_check_update">检查更新</button>
          <a class="stn-set-link" id="stn_readme_link" href="https://github.com/Wellilam/st-starport#readme" target="_blank" rel="noopener">使用说明 ↗</a>
        </div>
      </div>
    </div>`;
  host.appendChild(wrap);
  const homeUrl = installedManifest()?.homePage?.replace(/\/+$/, '');
  const readmeLink = wrap.querySelector<HTMLAnchorElement>('#stn_readme_link');
  if (readmeLink && homeUrl) readmeLink.href = `${homeUrl}#readme`;
  // 「工具箱」三行：整行都能点，也能用键盘（Enter / 空格）；先收起宿主设置窗再打开，避免被 Claude Web 等主题设置层挡住
  const navRow = (id: string, go: () => void) => {
    const el = wrap.querySelector<HTMLElement>(`#${id}`);
    const run = () => { dismissBlockingHostOverlays({ fromSettings: true }); go(); };
    el?.addEventListener('click', run);
    el?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
  };
  navRow('stn_open_global', () => openGlobal());
  navRow('stm_open_illust', () => openStarPaint());
  navRow('stn_open_chat', () => openPanel());
  const bind = (id: string, get: () => boolean, set: (v: boolean) => void) => {
    const cb = wrap.querySelector<HTMLInputElement>(`#${id}`)!;
    cb.checked = get();
    cb.addEventListener('change', () => set(cb.checked));
    return cb;
  };
  const lookCb = bind('stn_look_switch', () => lookOn.value, (v) => { if (v) void useBuiltInLook(); else setLook(false); });
  lookOn.subscribe((v) => { lookCb.checked = v; });
  const shellCb = bind('stn_shell_switch', () => shellOn.value, (v) => setShellEnabled(v, '扩展设置'));
  const lastActivation = document.createElement('small');
  lastActivation.id = 'stn_shell_activation';
  shellCb.closest('label')?.querySelector('.stn-check-text')?.append(lastActivation);
  shellActivation.subscribe(source => {
    lastActivation.hidden = !source;
    lastActivation.textContent = source ? '本页最近开启三栏的来源 · ' + source : '';
  });
  shellOn.subscribe((v) => { shellCb.checked = v; lookCb.closest('label')?.toggleAttribute('hidden', !v); });
  const nativeCb = bind('stn_native_drawers', () => nativeDrawersOn.value, (v) => setNativeDrawersEnabled(v));
  nativeDrawersOn.subscribe((v) => { nativeCb.checked = v; });
  // 只在三栏界面里有用：三栏界面关着时不显示这一项
  const mesCb = bind('stn_mes_layout', () => mesLayoutOn.value, (v) => setMesLayout(v));
  mesLayoutOn.subscribe((v) => { mesCb.checked = v; });
  shellOn.subscribe((v) => { mesCb.closest('label')?.toggleAttribute('hidden', !v); });
  const worldCb = bind('stn_auto_world', () => chatOption('autoImportWorld'), v => chooseChatOption('autoImportWorld', v));
  const syncWorldCb = () => { worldCb.checked = chatOption('autoImportWorld'); };
  shellActive.subscribe(syncWorldCb);
  chatOptionRevision.subscribe(syncWorldCb);
  const perfNative = bind('stn_perf_native', () => nativePerfOn.peek(), setNativePerfEnabled);
  nativePerfOn.subscribe(on => { perfNative.checked = on; });
  const perfEngine = bind('stn_perf_engine', () => perfEngineOn.peek(), setPerfEngineEnabled);
  const perfLoad = bind('stn_perf_load', () => perfLoadLimitOn.peek(), setPerfLoadLimitEnabled);
  const perfStream = bind('stn_perf_stream', () => perfStreamLimitOn.peek(), setPerfStreamLimitEnabled);
  perfEngineOn.subscribe(on => {
    perfEngine.checked = on;
    for (const cb of [perfLoad, perfStream]) cb.closest('label')?.toggleAttribute('hidden', !on || hostWindow());
  });
  perfLoadLimitOn.subscribe(on => { perfLoad.checked = on; });
  perfStreamLimitOn.subscribe(on => { perfStream.checked = on; });
  const delLockCb = bind('stn_lock_latest_on_del', () => lockLatestOnDeleteOn.value, (v) => setLockLatestOnDeleteEnabled(v));
  delLockCb.closest('label')?.toggleAttribute('hidden', virtualChat());
  lockLatestOnDeleteOn.subscribe((v) => { delLockCb.checked = v; });
  bindThinkFold(wrap, bind);
  const ver = wrap.querySelector<HTMLElement>('#stn_version');
  if (ver) ver.textContent = installedVersion() || '?';
  const checkButton = wrap.querySelector<HTMLButtonElement>('#stn_check_update');
  if (checkButton) {
    checkButton.addEventListener('click', () => { void checkForUpdate(true); });
    checkingUpdate.subscribe((busy) => {
      checkButton.disabled = busy;
      checkButton.textContent = busy ? '检查中…' : '检查更新';
    });
  }
  // 有新版本时，在设置里直接给一个「更新」按钮（启动后查一次 GitHub 上的版本号）
  wrap.querySelector('#stn_update_now')?.addEventListener('click', () => { void updateNow(); });
  newVersion.subscribe((v) => {
    const title = wrap.querySelector<HTMLElement>('#stn_update_title');
    if (title && v) title.textContent = `有新版本 ${v.version}`;
    wrap.querySelector<HTMLElement>('#stn_update_row')?.toggleAttribute('hidden', !v);
  });
  return true;
}

let slashRegistered = false;
let backBridgeInstalled = false;

/** 确保魔法棒菜单、扩展设置抽屉与斜杠命令都已挂上（兼容 Luker / 异步模板渲染延迟）。 */
function ensureEntryPoints(): boolean {
  const menuOk = addMenuButton();
  const settingsOk = addSettingsDrawer();
  if (!slashRegistered) {
    addSlashCommand();
    registerStarPortIllustSlashCommands();
    slashRegistered = true;
  }
  if (!backBridgeInstalled) {
    installTauriTavernBackBridge();
    backBridgeInstalled = true;
  }
  return menuOk && settingsOk;
}

function safeInstall(name: string, fn: () => void): void {
  try {
    fn();
  } catch (e) {
    console.error(`[StarMap] subsystem "${name}" failed to initialize`, e);
  }
}

/** 设置里的「聊天」分组：收起思考过程的开关，和当作思考的标签名单（看得见、改得了、能恢复默认）。 */
function bindThinkFold(wrap: HTMLElement, bind: (id: string, get: () => boolean, set: (v: boolean) => void) => HTMLInputElement): void {
  const $ = <T extends HTMLElement>(id: string) => wrap.querySelector<T>(`#${id}`)!;
  const paraSel = $<HTMLSelectElement>('stm_para_edit_mode');
  shellActive.subscribe(() => { paraSel.value = getParaEditTrigger(); });
  paraSel.addEventListener('change', () => setParaEditTrigger(paraSel.value as ParaEditTrigger));
  wrap.addEventListener('focusin', () => { paraSel.value = getParaEditTrigger(); });

  if (!thinkFoldSupported()) { $('stm_think_block').hidden = true; return; }
  const row = $('stn_think_tags_row');
  const form = $('stn_think_tags_form');
  const input = $<HTMLInputElement>('stn_think_tags_input');
  const show = () => {
    const on = chatOption('thinkFold');
    $<HTMLInputElement>('stn_think_fold').checked = on;
    row.hidden = !on;
    if (!on) form.hidden = true;
    const list = settings().thinkTags ?? DEFAULT_THINK_TAGS;
    $('stn_think_tags_val').textContent = list.join('、');
    const own = prefixTag(String(ctx().powerUserSettings?.reasoning?.prefix ?? ''));
    const p = $('stn_think_prefix');
    p.hidden = !own || list.includes(own);
    p.textContent = own ? `另外也认酒馆「推理」里填的前缀 <${own}>。` : '';
  };
  const saveTags = (tags: string[] | undefined) => {
    const old = thinkTags();
    if (!tags || tags.join() === DEFAULT_THINK_TAGS.join()) delete settings().thinkTags;
    else settings().thinkTags = tags;
    saveSettings();
    refreshThinkFold(old);
    form.hidden = true;
    show();
  };
  bind('stn_think_fold', () => chatOption('thinkFold'), v => { chooseChatOption('thinkFold', v); refreshThinkFold(); });
  shellActive.subscribe(show);
  chatOptionRevision.subscribe(show);
  $('stn_think_tags_edit').addEventListener('click', () => {
    form.hidden = !form.hidden;
    if (!form.hidden) { input.value = (settings().thinkTags ?? DEFAULT_THINK_TAGS).join(', '); input.focus(); }
  });
  $('stn_think_tags_save').addEventListener('click', () => {
    const tags = parseThinkTags(input.value);
    if (!tags.length) { toast('warning', '至少填一个标签，比如 thinking。'); return; }
    saveTags(tags);
  });
  $('stn_think_tags_reset').addEventListener('click', () => saveTags(undefined));
  // 酒馆「推理」里的前缀改了，名单下面那行跟着变
  wrap.addEventListener('focusin', show);
  show();
}

function nativeLayerOpen(): boolean {
  if (document.querySelector('dialog[open]:not(.ugd-main), .openDrawer:not(.pinnedOpen), .extraMesButtons.visible')) return true;
  const layers = '#options, #extensionsMenu, #select_chat_popup, #character_popup, #dialogue_popup, #dialogue_del_mes_cancel, #logprobsViewer, #movingDivs .floating_panel_close, .actionButtonsModal';
  return Array.from(document.querySelectorAll(layers)).some(el =>
    el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
}

function installTauriTavernBackBridge(): void {
  const g = globalThis as unknown as { __TAURITAVERN_HANDLE_BACK__?: () => boolean };
  const prev = g.__TAURITAVERN_HANDLE_BACK__;
  if (!('__TAURITAVERN__' in g) && typeof prev !== 'function') return;
  g.__TAURITAVERN_HANDLE_BACK__ = (): boolean => {
    if (closeStarSelect()) return true;
    // 让酒馆先接住返回键。不能同时关闭下层的导入页或有草稿的右栏。
    if (document.querySelector('dialog.popup[open]')) return typeof prev === 'function' ? Boolean(prev()) : false;
    const preview = document.querySelector<HTMLDialogElement>('dialog[data-stn-theme-preview][open]');
    if (preview) { preview.dispatchEvent(new Event('cancel', {cancelable:true})); return true; }
    const stitcherCancel = document.querySelector<HTMLElement>(
      '#stm_ps_group_picker_dialog[open] [data-grp-action="cancel"], #stm_ps_confirm_dialog[open] [data-dialog-action="cancel"]',
    ) ?? document.querySelector<HTMLElement>('#stm_ps_preset_content_editor[open] [data-preset-content-close]');
    if (stitcherCancel) {
      stitcherCancel.click();
      return true;
    }
    if (pureReadingActive.value) { exitPureReading(); return true; }
    if (floorCatalogOpen.value) { closeFloorCatalog(); return true; }
    if (lightboxIllust.value) { lightboxIllust.value = null; return true; }
    if (personaPopoverOpen()) { closePersonaPopover(); return true; }
    if (bonusBoxDialogState.value.open) { closeBonusBoxDialog(); return true; }
    if (selectionIllustOpen()) { closeSelectionIllust(); return true; }
    if (paraEditorOpen()) { closeParaEditor(); return true; }
    if (naiInspectorOpen()) { closeNaiInspector(); return true; }
    if (importOpen()) { closeImport(); return true; }
    if (document.querySelector('.stm-plugin-header')) {
      if (document.querySelector('dialog[open]:not(.ugd-main)')) return typeof prev === 'function' ? Boolean(prev()) : false;
      const close = Array.from(document.querySelectorAll<HTMLElement>('.stm-rsp-modal-head > .stn-titlebar-x')).at(-1);
      if (close) { close.click(); return true; }
    }
    if (compass.peek().enabled && dismissCompass()) return true;
    const menuBack = handleHubMenuBack(prev);
    if (menuBack !== undefined) return menuBack;
    if (detailStack.value.length > 0) { goBack(); return true; }
    if (sheetOpen.value) { closeSheet(); return true; }
    if (shellActive.peek() && (window as Window & { __TAURITAVERN__?: unknown }).__TAURITAVERN__) {
      // TRT 2.5.1 用原生欢迎页是否可见判断能否退出。书架隐藏了它，
      // 直接转交会反复触发关闭聊天。原生浮层仍交给宿主优先处理。
      if (nativeLayerOpen()) return typeof prev === 'function' && Boolean(prev());
      if (charFolderModalState.peek().open) { closeCharFolderManager(); return true; }
      if (gachaOpen.peek()) { closeGacha(); return true; }
      if (navOpen.peek()) { setNavOpen(false); return true; }
      if (panelOpen.peek()) {
        if (currentStack.peek().length) void backCurrent();
        else closePanel();
        return true;
      }
      if (homeActive.peek()) return false;
    }
    if (!shellActive.value && panelOpen.value) { closePanel(); return true; }
    return typeof prev === 'function' ? Boolean(prev()) : false;
  };
}

function addSlashCommand(): void {
  const c = ctx();
  const handle = (_args: unknown, tab: string) => {
    const arg = String(tab ?? '').trim();
    if (arg === 'shell') { setShellEnabled(!shellOn.value, '斜杠命令'); return ''; }
    if (arg === 'nai') { void openNaiInspector(); return ''; }
    if (arg === 'paint' || arg === 'draw' || arg === 'starpaint' || arg === 'xinghui') { openStarPaint(); return ''; }
    if (arg === 'memory' || arg === 'starmem' || arg === 'xingyi') { openStarMemory(); return ''; }
    if (arg === 'orbit' || arg === 'startrack' || arg === 'xinggui') { openStarOrbit(); return ''; }
    if (arg === 'writer' || arg === 'xingzhuan' || arg === 'cardstudio') { openStarWriter(); return ''; }
    if (arg === 'catalog' || arg === 'toc' || arg === '目录') { openFloorCatalog(); return ''; }
    const r = arg ? resolveView(arg) : null;
    if (r?.view === 'global') openGlobal(r.tab);
    else if (r) openView(r.view);
    else if (panelOpen.value) closePanel();
    else openPanel();
    return '';
  };
  const helpString = `打开/关闭${APP_NAME}。参数：card（角色档案）/ writer（独立打开${WRITER_NAME}写卡台）/ orbit（${ORBIT_NAME}离场推演）/ memory（${MEMORY_NAME}五维记忆）/ illust（当前聊天星绘与角色库）/ paint（独立打开${ILLUSTRATION_NAME}）/ flow（花费明细）/ vars（变量）/ table（角色配套总表）/ personas、presets、worlds、regex、scripts、plugins、backup（星航台各分页）；/stp shell 开关三栏界面。`;
  try {
    c.SlashCommandParser.addCommandObject(c.SlashCommand.fromProps({ name: 'stp', callback: handle, helpString }));
    if (!c.SlashCommandParser.commands?.stn) {
      c.SlashCommandParser.addCommandObject(c.SlashCommand.fromProps({ name: 'stn', callback: handle, helpString }));
    }
    if (!c.SlashCommandParser.commands?.stm) {
      c.SlashCommandParser.addCommandObject(c.SlashCommand.fromProps({ name: 'stm', callback: handle, helpString }));
    }
  } catch (e) {
    console.warn('[StarPort] slash command registration failed', e);
  }
}

async function init(): Promise<void> {
  // The host can reopen the last chat while the manifest is still loading.
  safeInstall('perfPolicy', installPerfPolicy);
  const hostReady = preloadModules();
  preloadHomeGallery();
  await Promise.all([hostReady, loadInstalledManifest()]);
  void detectLukerNai();
  installViewportStyles();
  installStarSelect();
  installLongTaskLog();
  applyLook();
  installThemeExtras();
  watchStThemeSwitch();
  let removeInk: (() => void) | undefined;
  shellActive.subscribe(on => {
    if (!on) { removeInk?.(); removeInk = undefined; return; }
    if (document.getElementById('color-picker-block')) {
      void import('./ui/pages/HostInkEditor').then(m => {
        if (shellActive.peek() && !removeInk) removeInk = m.installHostInkEditor();
      }).catch(e => console.warn('[StarPort] 段落试色未加载', e));
    }
  });
  // 别人的主题底色是半透明的时候，三栏界面的底色垫一层实色（见 look.ts）
  watchSurface();
  // 有背景图时聊天区盖多深（星航自带美化）
  watchBackground();
  // 卡的美化（试用）：和记了美化的卡聊天时，整个界面换成那套美化
  installCardLook();
  // 工具箱自己的存档：后台异步与 starmap-tools.json 对账合并，不阻塞首屏入口挂载与插件流水线
  void withTimeout(installStore(), 5000, false, '读取工具箱存档').then((changed) => {
    if (changed) {
      migrateAll();
      if (shellActive.peek() || panelOpen.peek() || sheetOpen.peek()) refreshEnv();
      refreshStatus();
      bumpIllust();
      bumpTts();
      void reconcileThemeStudioFromServer();
    }
  });
  installModelGuard(() => shellActive.peek());
  // 旧版「记住的配套」转成本卡专用（store 合并回来的旧格式，读的时候也会再转）
  migrateAll();
  // 世界书的迁移要知道哪本书是哪张卡的：角色列表读完（酒馆准备好）再转一遍。已经准备好时酒馆会马上调用
  ctx().eventSource.on(ctx().eventTypes.APP_READY, migrateAll);
  // 以前给全局正则选的「属于」：移进选好的卡和预设（要等角色列表和预设读完）
  ctx().eventSource.on(ctx().eventTypes.APP_READY, () => { void migrateRegexOwners().catch((e) => console.error('[StarMap] regex owner migration failed', e)); });
  // 以前给预设记的「推荐模型」写进预设文件，变成预设专用模型（要等预设读完）；再把 0.6.52 另记的全局模型换上 API 面板
  ctx().eventSource.on(ctx().eventTypes.APP_READY, () => { void migratePresetModels().then(() => afterSwitches(migrateGlobalModel)).catch((e) => console.error('[StarMap] model migration failed', e)); });

  configureViews({
    openInDock: (v) => openPanel(v),
    beforeSheet: () => { for (const k of openDrawers.value) closeDrawer(k); },
  });
  // Older call sites still name the former pages.
  const recordUsage = () => shellActive.peek() || settings().recordNativeUsage === true;
  installFlowCapture(recordUsage);
  installUsage(recordUsage, () => {
    // 包括本卡单独启停，切换时不必等下一次生成。
    starMemTick.value;
    return isStarMemActiveNow() ? starMemRecallDebug.value?.injectedRecallKeys : null;
  });
  installTTBackdrop();
  installKeep(() => shellActive.value || panelOpen.value || sheetOpen.value || settings().recordNativeUsage === true);
  installVarsWatch();
  installEnvWatch(() => shellActive.peek() || panelOpen.peek() || sheetOpen.peek());
  // Keep the archive invalidation ahead of mounting the shelf on the way back.
  const es = ctx().eventSource;
  if (typeof es.makeFirst !== 'function') es.on(ctx().eventTypes.CHAT_CHANGED, leaveShelfForLoadedChat);
  installCardsWatch();

  const root = document.createElement('div');
  root.id = 'stn-root';
  document.body.appendChild(root);
  render(<Panel />, root);

  initNativeDrawerMode();
  initShellState();
  let previousCompact = compactLayout.peek();
  compactLayout.subscribe(next => {
    if (next === previousCompact) return;
    previousCompact = next;
    if (shellActive.peek()) applyLook();
  });
  let shellWasActive = false;
  shellActive.subscribe((enabled) => {
    if (enabled || shellWasActive) syncShellTheme(enabled);
    shellWasActive = enabled;
    applyLook();
    applyActiveThemeModsToDom();
    applyMaterialLabToDom();
    applyFontsAndTypoToDom();
    document.getElementById('chat')?.dispatchEvent(new Event('stm-thought-apply'));
  });
  safeInstall('floatingQr', installFloatingQr);
  safeInstall('themeStorePolicy', installStorePolicy);
  initCompass();
  const shellRoot = document.createElement('div');
  shellRoot.id = 'stn-shell-root';
  document.body.appendChild(shellRoot);
  installSurfaceStyles(root, shellRoot, installedVersion());
  render(
    <>
      <HostIsolationBoundary name="Shell"><Shell /></HostIsolationBoundary>
      <HostIsolationBoundary name="CompassHost"><CompassHost /></HostIsolationBoundary>
      <HostIsolationBoundary
        name="SheetHost"
        onFault={() => {
          document.body.classList.remove('stn-sheet-open');
          document.documentElement.removeAttribute('data-stn-sheet-open');
          document.documentElement.classList.remove('stn-trt-sheet-open');
          closeSheet();
        }}
      >
        <SheetHost />
      </HostIsolationBoundary>
      <HostIsolationBoundary name="PaperUpgrade"><PaperUpgradeHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="PersonaQuickPopover"><PersonaQuickPopover /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyGachaHost"><LazyGachaHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyCharFolderHost"><LazyCharFolderHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyImportHost"><LazyImportHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyNaiInspectorHost"><LazyNaiInspectorHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyParagraphEditorHost"><LazyParagraphEditorHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazySelectionIllustHost"><LazySelectionIllustHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="LazyBonusBoxHost"><LazyBonusBoxHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="IllustLightbox"><IllustLightbox /></HostIsolationBoundary>
      <HostIsolationBoundary name="TtsMiniPlayer"><TtsMiniPlayer floating /></HostIsolationBoundary>
      <HostIsolationBoundary name="PureReadingHost"><PureReadingHost /></HostIsolationBoundary>
      <HostIsolationBoundary name="PersonaWeaverAutoConfirmHost"><PersonaWeaverAutoConfirmHost /></HostIsolationBoundary>
    </>,
    shellRoot,
  );

  // Debug handle & public gallery compatibility bridge (e.g. ST-Bai-Discord-Gallery & private edition slot)
  const debugApi = { captures, openPanel, openView, openGlobal, openStarPaint, openStarMemory, openStarOrbit, openStarWriter, openFloorCatalog, setShellEnabled: (on: boolean) => setShellEnabled(on, '外部接口'), reloadChatSafe };
  const starMapBridge = {
    openConnections() {
      requestedModelsTab.value = 'connections';
      openGlobal('models', { asSheet: true });
    },
    openInterfaceSettings: () => openStarPortSettings(undefined, { asSheet: true }),
    openMemorySettings: () => openStarMemory('settings'),
    openOrbitSettings: () => openStarOrbit('', 'settings'),
    playerMemories() {
      if (!isStarMemActiveNow()) throw new Error('当前聊天未开启星忆。');
      const archive = playerArchive();
      if (!archive) throw new Error('星忆正在核对当前对话，请稍后再查。');
      return playerMemories(archive, ctx().name1, starMemStaleFromFloor.value);
    },
    surfacedFloors() {
      return surfacedFloors(readOrbit(), orbitStamp);
    },
    get version() {
      return installedVersion() || '3.0.2';
    },
    openStarPaint,
    readMessageIllustrations,
    readGalleryMessageIllustrations,
    getChatGalleryImages: collectCurrentChatGalleryRefs,
    notifyImagesDeleted: pruneChatIllustrationsByImagePaths,
    reconcileMissingImages: reconcileMissingChatIllustrations,
    registerPrivateAddon: registerPrivateGalleryAddon,
  };
  (window as unknown as { StarNavTools: unknown; StarMapTools: unknown; STStarMap: unknown }).StarNavTools = debugApi;
  (window as unknown as { StarMapTools: unknown }).StarMapTools = debugApi;
  (window as unknown as { STStarMap: unknown }).STStarMap = starMapBridge;
  safeInstall('starPortIllustPublicApi', () => { installStarPortIllustPublicApi(); });

  // 尽早挂载菜单与设置入口，并在宿主异步渲染完模板后自愈补挂
  if (!ensureEntryPoints()) {
    let tries = 0;
    const retryTimer = window.setInterval(() => {
      tries += 1;
      if (ensureEntryPoints() || tries >= 25) window.clearInterval(retryTimer);
    }, 800);
  }
  ctx().eventSource.on(ctx().eventTypes.APP_READY, () => { ensureEntryPoints(); });
  if (ctx().eventTypes.EXTENSION_SETTINGS_LOADED) {
    ctx().eventSource.on(ctx().eventTypes.EXTENSION_SETTINGS_LOADED, () => { ensureEntryPoints(); });
  }

  safeInstall('drawers', installDrawers);
  safeInstall('drawerPolish', installDrawerPolish);
  safeInstall('recentWatch', installRecentWatch);
  safeInstall('cardScanWatch', installCardScanWatch);
  safeInstall('charactersWatch', installCharactersWatch);
  safeInstall('avatarRotation', installAvatarRotation);

  // One focus at a time: an ST panel opening closes our overlay.
  openDrawers.subscribe((open) => { if (open.length && sheetOpen.value) closeSheet(); });
  shellActive.subscribe((on) => {
    // 关闭三栏时保留独立工作台和正在操作三栏开关的插件详情，允许立即切回。
    if (!on && hubSheetOpen.value
      && !document.querySelector('.stm-plugin-slot #stm_settings[data-stm-plugin-path] #stn_shell_switch')) {
      closeSheet();
    }
  });

  // 换卡自动套用配套环境。必须排在所有监听者最前面并等它做完：酒馆按顺序 await 每个监听者，
  // 这样酒馆助手 / MVU 在初始化变量时看到的已经是切换好的世界书和预设。
  // 但最多等 4 秒：导入世界书、换预设要发请求，网慢（手机远程）时一个请求卡住，酒馆就一直不显示聊天，看起来像卡死。
  // 超时就先放行，没做完的接着在后台做完。
  const onSwitch = async () => {
    leaveShelfForLoadedChat();
    const t0 = performance.now();
    const work = autoApplyOnSwitch(() => openView('card'), () => shellActive.peek()).catch((e) => console.error('[StarMap] auto apply failed', e));
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<boolean>(resolve => { timeout = setTimeout(() => resolve(true), SWITCH_WAIT_MS); });
    const late = await Promise.race([work.then(() => false), limit]);
    clearTimeout(timeout);
    if (late) console.warn(`[StarMap] 换卡的自动切换超过 ${SWITCH_WAIT_MS}ms，先让酒馆显示聊天，剩下的在后台继续`);
    slow('换卡自动切换', t0);
  };
  installOrbit();
  if (typeof es.makeFirst === 'function') es.makeFirst(ctx().eventTypes.CHAT_CHANGED, onSwitch);
  else es.on(ctx().eventTypes.CHAT_CHANGED, onSwitch);
  // 刷新页面不算离卡：上次换上的本卡专用先留着，打开别的聊天时再换回全局（autoApplyOnSwitch）。
  // 以前一打开页面就换回全局，回到同一张卡又换一次：带脚本的预设每次都要重新加载脚本，卡好几秒

  // 模型 / API / 预设 / 世界书在酒馆里改了：刷新「需要注意」和工具箱按钮上的小点，并同步全局世界书视图与 Select2 下标
  for (const ev of ['CHATCOMPLETION_MODEL_CHANGED', 'CHATCOMPLETION_SOURCE_CHANGED', 'OAI_PRESET_CHANGED_AFTER', 'WORLDINFO_SETTINGS_UPDATED']) {
    const name = ctx().eventTypes[ev];
    if (name) es.on(name, () => {
      refreshStatus();
      scheduleRefreshEnv();
    });
  }
  const wiUpdatedName = ctx().eventTypes.WORLDINFO_UPDATED;
  if (wiUpdatedName) {
    es.on(wiUpdatedName, () => {
      if (shellActive.peek() && openDrawers.peek().includes('worldinfo')) {
        syncWorldInfoSelectElement(
          document.getElementById('world_info') as HTMLSelectElement | null,
          readGlobalWorldNames(),
          { triggerChange: false },
        );
      }
    });
  }

  // 世界书面板：标题栏列出实际加载的书（可点），换卡后第一次打开且未选书时才打开这张卡的书
  safeInstall('worldNote', installWorldNote);
  safeInstall('worldEntries', installWorldEntries);
  // 手机上每条消息的「‹ 2/5 › ✎ ⋯」挪到消息最下面一行
  safeInstall('mesActions', installMesActions);
  // 百楼防卡防烫加速 + 首楼 <style> 驻留守护 + 楼层剧情目录与纯享阅读
  safeInstall('perfEngine', installPerfEngine);
  safeInstall('deleteScrollGuard', installDeleteScrollGuard);
  safeInstall('fullscreenSync', () => installFullscreenSync(exitPureReading));
  safeInstall('readingExperience', installReadingExperience);
  safeInstall('chatVision', installChatVision);
  safeInstall('composer', installComposer);
  // 回复开头的思考过程收进框里，也不再发给 AI（只改显示和发出去的那份）
  safeInstall('thinkFold', installThinkFold);
  safeInstall('thoughtLook', installThoughtLook);
  safeInstall('paragraphQuickEdit', installParagraphQuickEdit);
  safeInstall('bundledCompanions', installBundledCompanionsIdleBoot);
  safeInstall('privateEdition', startPrivateEdition);
  safeInstall('chatPersonaMismatchGuard', () => installChatPersonaMismatchGuard(() => shellActive.peek()));
  safeInstall('baiBaiAutoTakeover', installBaiBaiAutoTakeover);
  safeInstall('illustChatIntegration', installIllustChatIntegration);
  safeInstall('ttsChatIntegration', installTtsChatIntegration);
  safeInstall('personaWeaverAutoWatch', installPersonaWeaverAutoWatch);
  safeInstall('starMemRuntime', installStarMemRuntime);
  safeInstall('starMemProgress', installMemoryProgress);
  window.addEventListener('stm:open-persona-weaver', ((ev: CustomEvent<{ avatarId?: string }>) => {
    openStarPortPersonaWeaver(ev.detail?.avatarId, 'user', { asSheet: true });
  }) as EventListener);
  window.addEventListener('stm:open-starport-wardrobe', ((ev: CustomEvent<{ avatarId?: string }>) => {
    ev.preventDefault();
    openStarPortWardrobe(ev.detail?.avatarId);
  }) as EventListener);
  safeInstall('thWatch', installThWatch);
  safeInstall('themeScriptBindWatch', installThemeScriptBindWatch);
  void installThemeStudioRuntime().catch((e) => console.warn('[StarNav] theme studio boot failed', e));
  safeInstall('scriptNotice', installScriptNotice);
  // 存档页每一条：存档名 + ⋯、两行预览、时间和大小
  safeInstall('chatSaves', installChatSaves);

  // 有新版本时提醒（每天最多一次）
  safeInstall('updateCheck', installUpdateCheck);
  console.log(`[StarPort] ${APP_NAME}已加载`);
}

// 最先装上：酒馆一启动就可能读上次的聊天，读失败时会把存档覆盖成只剩开场白（见 st/chatGuard.ts）
installChatGuard();
// 导入角色卡时显示上传了多少（手机远程连接时一张大卡要传十几秒）
installUploadProgress(importOpen);
// 浏览器默认只记前 250 个请求，酒馆加载到这里时早就满了；调大后，接下来下载角色卡列表的大小才记得下（导出诊断里用）
try { performance.setResourceTimingBufferSize(1000); } catch { /* 老浏览器没有 */ }
// 酒馆加载完（APP_READY）时看角色卡下载了多大，手机上太大就提醒一次；要在 init 之前挂上，免得错过
installSlowLoadNotice();
const start = () => { init().catch((e) => console.error('[StarMap] init failed', e)); };
if (window.jQuery) window.jQuery(start);
else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
