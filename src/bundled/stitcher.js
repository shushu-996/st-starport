import { tokenPanel, cancelTokenCount, mountTokenPanel, refreshTokenRows, watchEditorTokens } from './workbenchTokens';
import { previewWorldbookOrder } from '../core/worldbookInjectionOrder';
import { splitWorldKeys } from '../core/worldbookKeys';
import { bindSearchInput } from '../core/searchInput';
import { applyPresetSwitches, capturePresetSwitches, presetSwitchProfileKey } from '../core/presetSwitchProfiles';
import { activateChatPreset } from '../st/presetSwitch';
import { saveSingleBlob } from '../st/saveFile';
import { confirmText } from '../st/st';
import { syncWorldInfoSelectElement } from '../st/worldInfoGlobal';
import './stitcher.css';
import { detectDynamicMemoryWorldEntry } from '../core/ecosystem';
import { matchHybridQuery } from '../core/hybridSearch';
import { openStarPortPreset, openStarPortWorldbook } from '../ui/views';
/**
 * st-prompt-stitcher — 预设与世界书缝合管理
 * Copyright (C) 2026 Wellilam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

const SEARCH_BATCH = 24;
const MODULE_ID = 'st-prompt-stitcher';
const EXTENSION_FOLDER = 'third-party/st-prompt-stitcher';
const CURRENT_EXT_VERSION = '1.5.2';
const UPDATE_CHECK_COOLDOWN_MS = 15 * 60 * 1000;
const SESSION_UPDATE_TS_KEY = 'st_ps_last_update_check_ts';
const SESSION_HAS_UPDATE_KEY = 'st_ps_update_available_cache';

const BUILTIN_PRESET_SLOTS = Object.freeze({
  main: { label: 'Main 主提示词', isPureMarker: false },
  worldInfoBefore: { label: '世界书 (角色前)', isPureMarker: true },
  personaDescription: { label: 'User 人设描述', isPureMarker: true },
  charDescription: { label: '角色设定描述', isPureMarker: true },
  charPersonality: { label: '角色性格', isPureMarker: true },
  scenario: { label: '场景设定', isPureMarker: true },
  enhanceDefinitions: { label: 'Enhance 增强定义', isPureMarker: false },
  nsfw: { label: 'Auxiliary 辅助提示词', isPureMarker: false },
  worldInfoAfter: { label: '世界书 (角色后)', isPureMarker: true },
  dialogueExamples: { label: '示例对话', isPureMarker: true },
  chatHistory: { label: '聊天记录 (Chat History)', isPureMarker: true },
  jailbreak: { label: '底部指令 (Post-History)', isPureMarker: false },
});

const DEFAULT_ORDER_IDENTIFIERS_100000 = Object.freeze([
  'main',
  'worldInfoBefore',
  'charDescription',
  'charPersonality',
  'scenario',
  'enhanceDefinitions',
  'nsfw',
  'worldInfoAfter',
  'dialogueExamples',
  'chatHistory',
  'jailbreak',
]);

const DEFAULT_ORDER_IDENTIFIERS_100001 = Object.freeze([
  'main',
  'worldInfoBefore',
  'personaDescription',
  'charDescription',
  'charPersonality',
  'scenario',
  'enhanceDefinitions',
  'nsfw',
  'worldInfoAfter',
  'dialogueExamples',
  'chatHistory',
  'jailbreak',
]);

const WB_POSITION_LABELS = Object.freeze({
  0: '角色前',
  1: '角色后',
  2: '注释前',
  3: '注释后',
  4: '@D 深度',
  5: '示例前',
  6: '示例后',
  7: '➡️ 锚点',
});

const WB_ROLE_TO_PRESET = Object.freeze({
  0: 'system',
  1: 'user',
  2: 'assistant',
});

const PRESET_ROLE_TO_WB = Object.freeze({
  system: 0,
  user: 1,
  assistant: 2,
});

const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  showTopbarButton: true,
  showWandButton: true,
  autoCheckUpdate: true,
  lastWorkspaceView: 'stitch',
  presetSwitchProfiles: {},
  ledger: {
    presets: {},
    worldbooks: {},
  },
});

const state = {
  initialized: false,
  disposers: [],
  modalOpen: false,
  workspaceView: 'stitch', // 'stitch' | 'manage'
  manageOrganize: { preset: false, worldbook: false },
  isSavingPreset: false,
  isSavingWb: false,
  manageRegexOrganize: false,
  manageRegexCollapsed: false,
  manageScriptCollapsed: false,
  manageDomain: 'preset', // 'preset' | 'worldbook'
  manageSearch: '',
  managePresetSearchLimit: SEARCH_BATCH,
  manageWbSearchLimit: SEARCH_BATCH,
  managePresetFilter: 'all_ordered', // 'all_ordered' | 'custom_only' | 'enabled_only' | 'disabled_only'
  manageWbFilter: 'all', // 'all' | 'constant' | 'keyword' | 'enabled'
  manageSelectedPresetIds: new Set(),
  manageLastClickedPresetId: '',
  manageSelectedWbUids: new Set(),
  manageLastClickedWbUid: null,
  manageBatchTargetRow: '1',
  wbInjectionPreview: false,
  wbAutoSyncOrderOnMove: true,
  wbOrderSortDir: 'asc', // 'asc' | 'desc'
  wbSourceOrderSortDir: 'asc', // A 的浏览顺序与 B、排序管理互不影响
  mode: 'preset', // 'preset' | 'worldbook' | 'convert'
  convertDir: 'preset_to_wb', // 'preset_to_wb' | 'wb_to_preset'
  mobilePane: 'left', // 'left' | 'right'

  hostPresetNames: [],
  hostWorldbookNames: [],
  apiFetchedWorldbookNames: [],
  hasFetchedWorldbookListFromApi: false,
  hostAccountHandle: '',
  loadedHostPresets: new Map(),
  loadedHostWorldbooks: new Map(),
  externalFiles: new Map(),

  // 左侧预设素材状态
  presetSourceType: 'host', // 'host' | 'external'
  presetSourceKey: '',
  presetSourceFilter: 'custom', // 'custom' | 'regex_only' | 'script_only' | 'prompt_only' | 'with_builtin' | 'enabled' | 'all'
  presetSourceSearch: '',
  presetSourceGroupMode: 'auto', // 'auto' | 'grouped' | 'flat'
  expandedPresetSourceGroupKeys: new Set(),
  sourceGroupsInitializedFor: '',
  selectedPresetItemIds: new Set(),
  selectedPresetRegexIds: new Set(),
  selectedPresetScriptIds: new Set(),
  lastClickedPresetItemId: '',
  expandedPresetPreviewIds: new Set(),
  expandedPresetRegexPreviewIds: new Set(),
  expandedPresetScriptPreviewIds: new Set(),

  // 右侧目标预设草稿与任意条目定位状态
  presetTargetName: '',
  presetDraft: null, // { baseName, data, stagedMeta: Map, stagedRegexMeta: Map, stagedScriptMeta: Map, dirty: boolean }
  presetAnchorTargetId: 'chatHistory', // '__TOP__' | '__BOTTOM__' | entry identifier
  presetAnchorPos: 'before', // 'before' | 'after'
  presetDefaultEnable: true,
  presetAddSourcePrefix: false,
  presetSaveMode: 'save_as', // 'save_as' | 'overwrite'
  presetNewName: '',
  presetNewNameDirty: false,
  presetSwitchActiveAfterSave: true,
  presetShowHistoryDrawer: false,
  presetTargetGroupMode: 'auto', // 'auto' | 'grouped' | 'flat'
  expandedPresetTargetGroupKeys: new Set(),
  targetGroupsInitializedFor: '',
  expandedTargetPresetIds: new Set(),
  expandedTargetRegexIds: new Set(),
  expandedTargetScriptIds: new Set(),
  presetTargetFind: '',
  presetTargetFindIdx: 0,
  managePresetSelected: null, // { type: 'entry' | 'group' | 'regex' | 'script', id: string } | null
  manageWbSelectedUid: null, // number | null

  // 左侧世界书素材状态
  wbSourceType: 'host', // 'host' | 'external'
  wbSourceKey: '',
  wbSourceFilter: 'all', // 'all' | 'constant' | 'keyword' | 'enabled'
  wbSourceSearch: '',
  selectedWbItemUids: new Set(),
  lastClickedWbUid: null,
  expandedWbPreviewUids: new Set(),

  // 右侧目标世界书草稿与任意条目定位状态
  wbTargetName: '',
  wbUserExplicitlyPickedBlank: false,
  wbDraft: null, // { baseName, data, uidOrder: number[], stagedMeta: Map<uid, { sourceName, sourceKind, name }>, dirty: boolean }
  wbAnchorTargetUid: '__BOTTOM__', // '__TOP__' | '__BOTTOM__' | number uid
  wbAnchorPos: 'after', // 'before' | 'after'
  wbConflictStrategy: 'coexist', // 'coexist' | 'skip_same_title' | 'overwrite_same_title'
  wbAddSourcePrefix: false,
  wbSaveMode: 'save_as', // 'save_as' | 'overwrite'
  wbNewName: '',
  wbNewNameDirty: false,
  wbShowHistoryDrawer: false,
  expandedTargetWbUids: new Set(),
  expandedWbAdvancedUids: new Set(),
  wbTargetFind: '',
  wbTargetFindIdx: 0,
  pendingScrollToFindKind: '', // '' | 'preset' | 'wb'

  // 互转转换参数
  convToWbTriggerMode: 'constant', // 'constant' | 'keyword'
  convToWbDefaultKey: '',
  convToWbPositionMode: 'auto', // 'auto' | '0' | '1' | '4'
  convToWbDepth: 4,
  convToPresetPositionMode: 'auto', // 'auto' | 'relative' | 'depth'
  convToPresetDepth: 4,

  // 拖拽排序临时状态
  dragContext: null, // { kind: 'preset'|'wb', id: string|number }
  pointerDrag: null,

  // 可搜索、可分类筛选的 A/B 资源选择器弹层状态
  pickerOpenFor: '', // '' | 'source' | 'target'
  pickerTab: 'preset', // 'preset' | 'worldbook' | 'external' | 'all'
  pickerSearch: '',

  // 「放进 B」的目标插入位置选择弹层与新插入定位高亮状态
  insertPickerOpen: false,
  insertPickerSearch: '',
  insertPickerPending: null, // { mode: 'checked' | 'single' | 'group', itemId?: string, uid?: number, itemIds?: string[], groupLabel?: string }
  insertPickerSelectedRegexIds: new Set(),
  insertPickerSelectedScriptIds: new Set(),
  insertPickerSyncScriptVars: false,
  insertPickerSyncPromptGroups: true,
  insertPickerMacroMode: 'unwrap', // 'unwrap' | 'bundle_chain' | 'keep_raw'
  justInsertedPresetIds: new Set(),
  justInsertedRegexIds: new Set(),
  justInsertedScriptIds: new Set(),
  justInsertedWbUids: new Set(),
  pendingScrollToInserted: false,

  // 更新检测状态
  updateAvailable: false,
  updateDismissedThisSession: false,
  updateScopeGlobal: false,
  isCheckingUpdate: false,
  isUpdatingExtension: false,
  updateCheckTimerId: null,
  hasShownAutoUpdateToast: false,

  hostWorldInfoModule: null,
  hostPopupModule: null,
  prevBackHandler: null,
};

function getContext() {
  const ctx = globalThis.SillyTavern?.getContext?.();
  if (!ctx) {
    throw new Error(`[${MODULE_ID}] SillyTavern.getContext() 不可用`);
  }
  return ctx;
}

function isTauriTavernHost() {
  return Boolean(
    globalThis.__TAURITAVERN__ ||
      globalThis.__TAURITAVERN_MAIN_READY__ ||
      globalThis.__TAURI_RUNNING__ ||
      globalThis.__TAURI__
  );
}

async function waitForTauriTavernReady() {
  const readyCandidate =
    globalThis.__TAURITAVERN__?.ready ?? globalThis.__TAURITAVERN_MAIN_READY__;
  if (readyCandidate && typeof readyCandidate.then === 'function') {
    try {
      await Promise.race([
        readyCandidate,
        new Promise((resolve) => setTimeout(resolve, 8000)),
      ]);
    } catch (err) {
      console.warn(`[${MODULE_ID}] 等待 TauriTavern 就绪告警:`, err);
    }
  }
}

async function probeHostModules() {
  if (!state.hostWorldInfoModule) {
    try {
      state.hostWorldInfoModule = await import(/* @vite-ignore */ '/scripts/world-info.js');
    } catch (_e) {
      try {
        state.hostWorldInfoModule = await import(/* @vite-ignore */ '/scripts/world-info.js');
      } catch (_e2) {}
    }
  }
  if (!state.hostPopupModule) {
    try {
      state.hostPopupModule = await import(/* @vite-ignore */ '/scripts/popup.js');
    } catch (_e) {
      try {
        state.hostPopupModule = await import(/* @vite-ignore */ '/scripts/popup.js');
      } catch (_e2) {}
    }
  }
}

function escapeHtml(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(val) {
  return escapeHtml(val);
}

function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (typeof globalThis.structuredClone === 'function') {
    try {
      return globalThis.structuredClone(obj);
    } catch (_e) {}
  }
  return JSON.parse(JSON.stringify(obj));
}

function notifyToast(type, message, title = '预设与世界书缝合管理') {
  const toastrObj = globalThis.toastr;
  if (toastrObj && typeof toastrObj[type] === 'function') {
    toastrObj[type](message, title);
    return;
  }
  console.log(`[${MODULE_ID}] [${type}] ${title}: ${message}`);
}

function getSettings() {
  const ctx = getContext();
  const extSettings = ctx.extensionSettings;
  if (!extSettings[MODULE_ID] || typeof extSettings[MODULE_ID] !== 'object') {
    extSettings[MODULE_ID] = deepClone(DEFAULT_SETTINGS);
  }
  const store = extSettings[MODULE_ID];
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    if (store[k] === undefined) {
      store[k] = deepClone(v);
    }
  }
  if (!store.ledger || typeof store.ledger !== 'object') {
    store.ledger = { presets: {}, worldbooks: {} };
  }
  if (!store.ledger.presets || typeof store.ledger.presets !== 'object') {
    store.ledger.presets = {};
  }
  if (!store.ledger.worldbooks || typeof store.ledger.worldbooks !== 'object') {
    store.ledger.worldbooks = {};
  }
  return store;
}

function saveSettings() {
  try {
    const ctx = getContext();
    ctx.saveSettingsDebounced?.();
  } catch (err) {
    console.warn(`[${MODULE_ID}] saveSettingsDebounced 失败:`, err);
  }
}

function getRequestHeadersJson() {
  try {
    const ctx = getContext();
    if (typeof ctx.getRequestHeaders === 'function') {
      return {
        ...ctx.getRequestHeaders(),
        'Content-Type': 'application/json',
      };
    }
  } catch (_e) {}
  return { 'Content-Type': 'application/json' };
}

function confirmUserAction(title, messageHtml, { okText = '确认', cancelText = '取消', danger = false, intent = '' } = {}) {
  return new Promise((resolve) => {
    const existing = document.getElementById('stm_ps_confirm_dialog');
    if (existing) existing.remove();

    const dialog = document.createElement('dialog');
    dialog.setAttribute('data-stn-part', 'overlay');
    dialog.id = 'stm_ps_confirm_dialog';
    dialog.className = 'st-ps-async-dialog';
    dialog.innerHTML = `
      <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-ps-dialog-card">
        <div class="st-ps-dialog-title">${escapeHtml(title)}</div>
        <div class="st-ps-dialog-body">${messageHtml}</div>
        <div class="st-ps-dialog-actions" data-stn-part="tools">
          <button type="button" class="menu_button interactable" data-stn-action="secondary" data-dialog-action="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="menu_button interactable ${danger ? 'st-ps-btn-danger' : 'st-ps-btn-accent'}" data-stn-action="${danger ? 'danger' : 'primary'}" ${intent ? `data-stn-intent="${escapeAttr(intent)}"` : ''} data-dialog-action="ok">${escapeHtml(okText)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      try {
        if (dialog.open) dialog.close();
      } catch (_e) {}
      dialog.remove();
      resolve(val);
    };

    dialog.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      finish(false);
    });
    dialog.addEventListener('click', (ev) => {
      if (ev.target === dialog) {
        finish(false);
        return;
      }
      const btn = ev.target.closest('[data-dialog-action]');
      if (!btn) return;
      finish(btn.getAttribute('data-dialog-action') === 'ok');
    });

    try {
      dialog.showModal();
    } catch (_e) {
      dialog.setAttribute('open', 'open');
    }
  });
}

function promptUserInput(
  title,
  bodyHtml,
  initialValue = '',
  { okText = '保存', cancelText = '取消', placeholder = '', intent = 'save' } = {}
) {
  return new Promise((resolve) => {
    const existing = document.getElementById('stm_ps_confirm_dialog');
    if (existing) existing.remove();

    const dialog = document.createElement('dialog');
    dialog.setAttribute('data-stn-part', 'overlay');
    dialog.id = 'stm_ps_confirm_dialog';
    dialog.className = 'st-ps-async-dialog';
    dialog.innerHTML = `
      <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-ps-dialog-card">
        <div class="st-ps-dialog-title">${escapeHtml(title)}</div>
        ${bodyHtml ? `<div class="st-ps-dialog-body">${bodyHtml}</div>` : ''}
        <input type="text" class="text_pole st-ps-dialog-input" value="${escapeAttr(initialValue)}" placeholder="${escapeAttr(placeholder)}" />
        <div class="st-ps-dialog-actions" data-stn-part="tools">
          <button type="button" class="menu_button interactable" data-stn-action="secondary" data-dialog-action="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="menu_button interactable st-ps-btn-accent" data-stn-action="primary" ${intent ? `data-stn-intent="${escapeAttr(intent)}"` : ''} data-dialog-action="ok">${escapeHtml(okText)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    const inputEl = dialog.querySelector('.st-ps-dialog-input');

    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      try {
        if (dialog.open) dialog.close();
      } catch (_e) {}
      dialog.remove();
      resolve(val);
    };

    dialog.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      finish(null);
    });
    inputEl?.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229) {
        ev.preventDefault();
        finish(String(inputEl.value ?? ''));
      }
    });
    dialog.addEventListener('click', (ev) => {
      if (ev.target === dialog) {
        finish(null);
        return;
      }
      const btn = ev.target.closest('[data-dialog-action]');
      if (!btn) return;
      if (btn.getAttribute('data-dialog-action') === 'ok') {
        finish(String(inputEl?.value ?? ''));
      } else {
        finish(null);
      }
    });

    try {
      dialog.showModal();
    } catch (_e) {
      dialog.setAttribute('open', 'open');
    }
    setTimeout(() => {
      inputEl?.focus();
      inputEl?.select?.();
    }, 10);
  });
}

const GROUP_PICKER_DIALOG_ID = 'stm_ps_group_picker_dialog';

function dismissBaibaiGroupPicker() {
  const button = document.getElementById(GROUP_PICKER_DIALOG_ID)?.querySelector('[data-grp-action="cancel"]');
  button?.click();
  return Boolean(button);
}

function promptBaibaiGroupPicker({ selectedItems, groups }) {
  if (document.getElementById(GROUP_PICKER_DIALOG_ID)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('data-stn-part', 'overlay');
    dialog.id = GROUP_PICKER_DIALOG_ID;
    dialog.setAttribute('aria-labelledby', 'stm_ps_group_picker_title');
    dialog.className = 'st-ps-async-dialog st-ps-group-picker-dialog';
    dialog.innerHTML = `
      <div data-stn-part="dialog" data-stn-dialog="picker" class="st-ps-dialog-card st-ps-grp-card">
        <div class="st-ps-grp-head">
          <div class="st-ps-grp-head-left">
            <div class="st-ps-dialog-title" id="stm_ps_group_picker_title">归入分组</div>
            <span class="st-ps-grp-count-pill">已选 ${selectedItems.length} 项</span>
          </div>
          <button data-stn-part="icon" type="button" class="st-ps-grp-close" data-grp-action="cancel" aria-label="关闭">×</button>
        </div>

        <div class="st-ps-grp-body">
          <div class="st-ps-grp-hint st-ps-grp-selection-summary">本次：${selectedItems.slice(0, 3).map((item) => escapeHtml(item.name)).join('、')}${selectedItems.length > 3 ? ` 等 ${selectedItems.length} 项` : ''}</div>
          <div class="st-ps-grp-section">
            <div class="st-ps-grp-section-head">
              <span class="st-ps-grp-section-label">选择已有分组</span>
              <span class="st-ps-grp-section-count">${groups.length > 0 ? `共 ${groups.length} 组` : '暂无分组'}</span>
            </div>
            ${groups.length > 4 ? `
              <div class="st-ps-grp-search-wrap">
                <input data-stn-part="search" type="text" class="text_pole st-ps-grp-search-input" placeholder="筛选已有分组..." aria-label="筛选已有分组" autocomplete="off" />
              </div>
            ` : ''}
            <div class="st-ps-grp-list"></div>
          </div>
        </div>

        <div class="st-ps-grp-create-area">
          <div class="st-ps-grp-divider"></div>
          <div data-stn-frame="card" class="st-ps-grp-create-card">
            <button data-stn-intent="create" type="button" class="st-ps-grp-create-trigger" data-grp-action="activate-create" aria-controls="stm_ps_group_picker_create">
              <span class="st-ps-grp-plus">+</span>
              <span>新建分组</span>
            </button>
            <div class="st-ps-grp-create-field" id="stm_ps_group_picker_create">
              <input type="text" class="text_pole st-ps-grp-new-input" placeholder="输入新分组名称，如：世界观设定" aria-label="新分组名称" autocomplete="off" />
              <div class="st-ps-grp-hint" aria-live="polite">保存后与柏宝箱（ST-BaiBai-Tools）分组双向同步</div>
            </div>
          </div>
        </div>

        <div class="st-ps-grp-order">
          <label><input data-stn-part="check" type="checkbox" data-grp-keep-order /><span>不调整条目顺序</span></label>
          <button type="button" class="st-ps-grp-help-button" data-grp-action="order-help" aria-label="查看排序说明" aria-expanded="false" aria-controls="stm_ps_group_order_help"><span class="st-ps-grp-help-glyph" aria-hidden="true">?</span></button>
          <div data-stn-part="subsection" id="stm_ps_group_order_help" class="st-ps-grp-hint" hidden>只改分组，条目留在原位。相隔的条目可能显示成几段同名分组。</div>
        </div>
        <div class="st-ps-dialog-actions st-ps-grp-foot">
          <button type="button" class="menu_button interactable" data-grp-action="cancel">取消</button>
          <button type="button" class="menu_button interactable st-ps-btn-accent st-ps-grp-confirm-btn" data-grp-action="confirm" disabled>请选择或新建分组</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    const listEl = dialog.querySelector('.st-ps-grp-list');
    const searchEl = dialog.querySelector('.st-ps-grp-search-input');
    const createCardEl = dialog.querySelector('.st-ps-grp-create-card');
    const createButton = dialog.querySelector('.st-ps-grp-create-trigger');
    const newInputEl = dialog.querySelector('.st-ps-grp-new-input');
    const hintEl = dialog.querySelector('.st-ps-grp-create-field .st-ps-grp-hint');
    const confirmBtn = dialog.querySelector('.st-ps-grp-confirm-btn');

    let creating = groups.length === 0;
    let selectedIndex = creating ? -1 : 0;
    const indexedGroups = groups.map((group, index) => ({ ...group, index, searchName: group.name.toLowerCase() }));

    const renderList = () => {
      const searchQuery = searchEl?.value.trim() ?? '';
      const q = searchQuery.toLowerCase();
      const filtered = indexedGroups.filter((group) => group.searchName.includes(q));
      if (!filtered.some((group) => group.index === selectedIndex)) selectedIndex = -1;

      if (groups.length === 0) {
        listEl.innerHTML = `<div class="st-ps-grp-empty">当前预设还没有分组，请在下方新建一个分组</div>`;
      } else if (filtered.length === 0) {
        listEl.innerHTML = `<div class="st-ps-grp-empty">未找到包含「${escapeHtml(searchQuery)}」的分组，可直接点击下方「新建分组」</div>`;
      } else {
        listEl.innerHTML = filtered
          .map((g) => `
              <button type="button" data-stn-part="option" class="st-ps-grp-option" data-pick-group-index="${g.index}">
                <span class="st-ps-grp-option-left">
                  <span class="st-ps-grp-radio"></span>
                  <span class="st-ps-grp-option-name">${escapeHtml(g.name)}</span>
                </span>
                <span class="st-ps-grp-option-meta">${g.count} 条 · ${g.enabled ? '已开' : '已停'}</span>
              </button>
            `)
          .join('');
      }
    };

    const getSelection = () => {
      if (!creating) return groups[selectedIndex] ?? null;
      const name = newInputEl.value.trim();
      if (!name) return null;
      return groups.find((group) => group.name.toLowerCase() === name.toLowerCase()) ?? { name };
    };

    const syncSelection = () => {
      for (const button of listEl.querySelectorAll('[data-pick-group-index]')) {
        const selected = !creating && Number(button.dataset.pickGroupIndex) === selectedIndex;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
      createCardEl.classList.toggle('is-active', creating);
      createButton.setAttribute('aria-expanded', String(creating));
      const selection = getSelection();
      const duplicate = creating && selection?.id;
      hintEl.classList.toggle('is-warn', Boolean(duplicate));
      hintEl.textContent = duplicate
        ? `已存在同名分组「${selection.name}」，确认后将直接归入该组`
        : '保存预设后即可在柏宝箱中使用此分组';
      confirmBtn.disabled = !selection;
      if (selection && !selection.id) confirmBtn.dataset.stnIntent = 'create';
      else delete confirmBtn.dataset.stnIntent;
      confirmBtn.textContent = selection
        ? `${selection.id ? '归入' : '新建并归入'}「${selection.name}」`
        : creating ? '请输入新分组名称' : '请选择或新建分组';
    };

    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      try {
        if (dialog.open) dialog.close();
      } catch (_e) {}
      dialog.remove();
      resolve(val);
    };

    const submitSelection = () => {
      const selection = getSelection();
      if (selection) finish({ ...selection, keepOrder: dialog.querySelector('[data-grp-keep-order]').checked });
    };

    dialog.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      finish(null);
    });
    dialog.addEventListener('close', () => finish(null), { once: true });

    bindSearchInput(searchEl, () => {
      renderList();
      syncSelection();
    });
    newInputEl.addEventListener('input', syncSelection);

    dialog.addEventListener('keydown', (ev) => {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        finish(null);
      } else if (ev.key === 'Enter' && ev.target === newInputEl && !confirmBtn.disabled) {
        ev.preventDefault();
        submitSelection();
      }
    });

    dialog.addEventListener('click', (ev) => {
      if (ev.target === dialog) {
        finish(null);
        return;
      }
      const pickBtn = ev.target.closest('[data-pick-group-index]');
      if (pickBtn) {
        creating = false;
        selectedIndex = Number(pickBtn.dataset.pickGroupIndex);
        syncSelection();
        return;
      }
      const actBtn = ev.target.closest('[data-grp-action]');
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-grp-action');
      if (act === 'cancel') {
        finish(null);
      } else if (act === 'order-help') {
        const help = dialog.querySelector('#stm_ps_group_order_help');
        help.hidden = !help.hidden;
        actBtn.setAttribute('aria-expanded', String(!help.hidden));
      } else if (act === 'activate-create') {
        creating = true;
        if (!newInputEl.value.trim()) newInputEl.value = searchEl?.value.trim() ?? '';
        syncSelection();
        newInputEl.focus();
      } else if (act === 'confirm') {
        submitSelection();
      }
    });

    renderList();
    syncSelection();
    try {
      dialog.showModal();
    } catch (_e) {
      dialog.setAttribute('open', 'open');
    }
    if (creating) newInputEl.focus();
  });
}

const PRESET_CONTENT_EDITOR_ID = 'stm_ps_preset_content_editor';

function renderPresetContentExpandButton(identifier, label = '') {
  return `<button type="button" class="st-ps-preset-content-expand" data-action="expand-draft-preset-content" data-item-id="${escapeAttr(identifier)}" aria-label="全屏编辑条目正文" title="全屏编辑条目正文"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5H2.5V6m7.5-3.5h3.5V6M2.5 10v3.5H6m4 0h3.5V10"/></svg>${label}</button>`;
}

function openPresetContentEditor(itemId) {
  const draft = state.presetDraft;
  const item = draft?.data?.prompts?.find((entry) => entry?.identifier === itemId);
  if (!item || isPureMarkerPrompt(item) || document.getElementById(PRESET_CONTENT_EDITOR_ID)) return;
  openDraftContentEditor(item, item.name, draft, () => state.presetDraft === draft
    && draft.data.prompts.find((entry) => entry?.identifier === itemId) === item);
}

function openDraftContentEditor(item, title, draft, isCurrent, opts = {}) {
  if (document.getElementById(PRESET_CONTENT_EDITOR_ID)) return;
  const isWb = Boolean(opts && opts.isWorldbook);
  const originalValue = String(item.content ?? '');
  const advSnapshot = isWb ? extractWbAdvancedSnapshot(item) : null;
  const originalAdvJson = isWb ? JSON.stringify(advSnapshot) : '';
  let advDraft = isWb ? deepClone(advSnapshot) : null;
  let advOpen = false;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'overlay');
  dialog.id = PRESET_CONTENT_EDITOR_ID;
  dialog.className = 'st-ps-async-dialog st-ps-preset-content-dialog';
  dialog.setAttribute('aria-labelledby', 'stm_ps_preset_content_title');
  dialog.innerHTML = `
    <div data-stn-part="dialog" data-stn-frame="viewport" class="st-ps-dialog-card st-ps-preset-content-card">
      <header class="st-ps-preset-content-header">
        <button type="button" class="st-ps-preset-content-close" data-preset-content-close aria-label="关闭全屏编辑" autofocus>×</button>
        <div class="st-ps-dialog-title" id="stm_ps_preset_content_title">${escapeHtml(title || '编辑条目')}</div>
        <button data-stn-intent="save" type="button" class="menu_button st-ps-btn-accent" data-preset-content-save>保存条目</button>
      </header>
      <small class="st-ps-tk-editor"></small>
      <textarea class="text_pole st-ps-preset-content-text" aria-label="条目正文" spellcheck="false"></textarea>
      ${isWb ? '<div class="st-ps-dialog-wb-adv-host"></div>' : ''}
    </div>
  `;
  const field = dialog.querySelector('.st-ps-preset-content-text');
  field.value = originalValue;
  watchEditorTokens(field, dialog.querySelector('.st-ps-tk-editor'));

  const advHost = isWb ? dialog.querySelector('.st-ps-dialog-wb-adv-host') : null;
  const renderDialogAdv = () => {
    if (!advHost || !advDraft) return;
    advHost.innerHTML = renderWbAdvancedStripHtml(advDraft, item.uid, advOpen, { forDialog: true });
  };
  if (advHost && advDraft) {
    renderDialogAdv();
    advHost.addEventListener('click', (ev) => {
      const btn = ev.target?.closest?.('[data-wb-dlg-action]');
      if (!btn) return;
      const act = btn.getAttribute('data-wb-dlg-action');
      if (act === 'open-adv-help') {
        ev.stopPropagation();
        openWbAdvancedHelpDialog();
        return;
      }
      if (act === 'toggle-adv') {
        advOpen = !advOpen;
        renderDialogAdv();
      } else if (act === 'set-logic') {
        advDraft.selectiveLogic = Number(btn.getAttribute('data-logic')) || 0;
        advDraft.selective = true;
        renderDialogAdv();
      } else if (act === 'toggle-flag') {
        const flag = btn.getAttribute('data-flag');
        if (flag === 'excludeRecursion' || flag === 'preventRecursion') {
          advDraft[flag] = !advDraft[flag];
        } else if (flag === 'delayUntilRecursion') {
          advDraft.delayUntilRecursion = Number(advDraft.delayUntilRecursion) > 0 ? 0 : 1;
        }
        renderDialogAdv();
      }
    });
    advHost.addEventListener('input', (ev) => {
      const target = ev.target;
      const key = target?.getAttribute?.('data-wb-dlg-input');
      if (!key || !advDraft) return;
      if (key === 'keysecondary') {
        advDraft.keysecondary = normalizeStringArray(target.value);
        advDraft.selective = true;
      } else if (key === 'probability' || key === 'probability-num') {
        const rawStr = String(target.value ?? '').trim();
        const n = rawStr === '' ? 0 : Math.max(0, Math.min(100, Math.round(Number(rawStr) || 0)));
        advDraft.probability = n;
        advDraft.useProbability = true;
        const rangeEl = advHost.querySelector('[data-wb-dlg-input="probability"]');
        const numEl = advHost.querySelector('[data-wb-dlg-input="probability-num"]');
        if (key === 'probability' && numEl) numEl.value = String(n);
        if (key === 'probability-num' && rangeEl) rangeEl.value = String(n);
      } else if (key === 'sticky' || key === 'cooldown' || key === 'delay') {
        const raw = String(target.value ?? '').trim();
        const n = raw === '' ? null : Math.max(0, Math.round(Number(raw) || 0));
        advDraft[key] = n && n > 0 ? n : null;
      }
      refreshWbAdvSummaryDom(advHost, advDraft);
    });
  }

  let asking = false;
  const close = () => {
    if (dialog.open) dialog.close();
    dialog.remove();
  };
  const isDirtyNow = () =>
    field.value !== originalValue || (isWb && JSON.stringify(advDraft) !== originalAdvJson);
  const cancel = async () => {
    if (asking) return;
    if (isDirtyNow()) {
      asking = true;
      try {
        if (!await confirmUserAction('放弃本次编辑？', '条目内容或高级触发有未保存的改动。', { okText: '放弃改动', cancelText: '继续编辑', danger: true })) return;
      } finally { asking = false; }
    }
    close();
  };
  dialog.querySelector('[data-preset-content-close]').addEventListener('click', cancel);
  dialog.addEventListener('cancel', (ev) => { ev.preventDefault(); void cancel(); });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.querySelector('[data-preset-content-save]').addEventListener('click', () => {
    if (!isCurrent() || String(item.content ?? '') !== originalValue) {
      notifyToast('warning', '这个条目已在别处改动，请先复制当前正文，再重新打开条目。');
      return;
    }
    if (isDirtyNow()) {
      item.content = field.value;
      if (isWb && advDraft) applyWbAdvancedSnapshotToEntry(item, advDraft);
      draft.dirty = true;
    }
    close();
    renderWorkbenchModal();
  });
  document.body.appendChild(dialog);
  try { dialog.showModal(); } catch (_e) { dialog.setAttribute('open', 'open'); }
}

function notifyHostResourcesMutated() {
  try {
    globalThis.dispatchEvent?.(new CustomEvent('stm:resources-mutated'));
  } catch (_e) {}
}

function encodeUtf8ToBase64(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function uploadAutoBackupBeforeDelete(kind, name, dataObj) {
  if (!dataObj) return '';
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\..+$/, '')
    .replace('T', '-');
  const file = `stn-deleted-${kind}-${stamp}.json`;
  const payloadText = JSON.stringify(
    {
      stnDeleted: kind,
      at: new Date().toISOString(),
      items: [{ name, data: dataObj }],
    },
    null,
    2
  );
  try {
    const resp = await fetch('/api/files/upload', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({ name: file, data: encodeUtf8ToBase64(payloadText) }),
    });
    if (resp.ok) return file;
  } catch (_e) {}
  downloadJsonFile(`${sanitizeFileStem(name, kind)}_删除前自动备份.json`, dataObj);
  return '本地下载备份';
}

async function exportDraftJson(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  await saveSingleBlob(blob, `${sanitizeFileStem(name)}.json`, 'json');
}

function downloadJsonFile(fileName, dataObj) {
  const safeName = String(fileName || 'export.json').endsWith('.json')
    ? String(fileName)
    : `${fileName}.json`;
  const jsonText = JSON.stringify(dataObj, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => link.remove(), 1200);
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
}

function sanitizeFileStem(raw, fallback = '未命名') {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/\.(jsonl|json)$/i, '')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

/* ============================================================================
 * 宿主预设与世界书读写层
 * ========================================================================== */

function getOpenAiPresetManager() {
  try {
    const ctx = getContext();
    return ctx.getPresetManager?.('openai') || null;
  } catch (_e) {
    return null;
  }
}

function getActiveOpenAiPresetName() {
  const pm = getOpenAiPresetManager();
  if (!pm) return '';
  try {
    return String(pm.getSelectedPresetName?.() || '').trim();
  } catch (_e) {
    return '';
  }
}

/**
 * SillyTavern openai.js settingsToUpdate 精确映射表：[presetJsonKey, oaiSettingsKey, isConnectionField]
 * 注意：oai_settings 中温度等 8 项采样键名为 temp_openai / freq_pen_openai 等，与预设 JSON 键名不同！
 */
const OAI_PRESET_SETTINGS_BINDINGS = Object.freeze([
  ['chat_completion_source', 'chat_completion_source', true],
  ['temperature', 'temp_openai', false],
  ['frequency_penalty', 'freq_pen_openai', false],
  ['presence_penalty', 'pres_pen_openai', false],
  ['top_p', 'top_p_openai', false],
  ['top_k', 'top_k_openai', false],
  ['top_a', 'top_a_openai', false],
  ['min_p', 'min_p_openai', false],
  ['repetition_penalty', 'repetition_penalty_openai', false],
  ['max_context_unlocked', 'max_context_unlocked', false],
  ['group_models', 'group_models', true],
  ['sort_models', 'sort_models', true],
  ['openai_model', 'openai_model', true],
  ['claude_model', 'claude_model', true],
  ['openrouter_model', 'openrouter_model', true],
  ['openrouter_use_fallback', 'openrouter_use_fallback', true],
  ['openrouter_providers', 'openrouter_providers', true],
  ['openrouter_quantizations', 'openrouter_quantizations', true],
  ['openrouter_allow_fallbacks', 'openrouter_allow_fallbacks', true],
  ['openrouter_middleout', 'openrouter_middleout', true],
  ['tool_reasoning_mode', 'tool_reasoning_mode', false],
  ['ai21_model', 'ai21_model', true],
  ['mistralai_model', 'mistralai_model', true],
  ['cohere_model', 'cohere_model', true],
  ['perplexity_model', 'perplexity_model', true],
  ['groq_model', 'groq_model', true],
  ['chutes_model', 'chutes_model', true],
  ['siliconflow_model', 'siliconflow_model', true],
  ['siliconflow_endpoint', 'siliconflow_endpoint', true],
  ['minimax_model', 'minimax_model', true],
  ['minimax_endpoint', 'minimax_endpoint', true],
  ['electronhub_model', 'electronhub_model', true],
  ['nanogpt_model', 'nanogpt_model', true],
  ['nanogpt_provider', 'nanogpt_provider', true],
  ['nanogpt_payg_override', 'nanogpt_payg_override', true],
  ['deepseek_model', 'deepseek_model', true],
  ['aimlapi_model', 'aimlapi_model', true],
  ['xai_model', 'xai_model', true],
  ['pollinations_model', 'pollinations_model', true],
  ['pollinations_endpoint', 'pollinations_endpoint', true],
  ['moonshot_model', 'moonshot_model', true],
  ['fireworks_model', 'fireworks_model', true],
  ['cometapi_model', 'cometapi_model', true],
  ['custom_model', 'custom_model', true],
  ['custom_url', 'custom_url', true],
  ['custom_include_body', 'custom_include_body', true],
  ['custom_exclude_body', 'custom_exclude_body', true],
  ['custom_include_headers', 'custom_include_headers', true],
  ['custom_prompt_post_processing', 'custom_prompt_post_processing', true],
  ['google_model', 'google_model', true],
  ['vertexai_model', 'vertexai_model', true],
  ['zai_model', 'zai_model', true],
  ['zai_endpoint', 'zai_endpoint', true],
  ['workers_ai_model', 'workers_ai_model', true],
  ['workers_ai_account_id', 'workers_ai_account_id', true],
  ['openai_max_context', 'openai_max_context', false],
  ['openai_max_tokens', 'openai_max_tokens', false],
  ['names_behavior', 'names_behavior', false],
  ['send_if_empty', 'send_if_empty', false],
  ['impersonation_prompt', 'impersonation_prompt', false],
  ['new_chat_prompt', 'new_chat_prompt', false],
  ['new_group_chat_prompt', 'new_group_chat_prompt', false],
  ['new_example_chat_prompt', 'new_example_chat_prompt', false],
  ['continue_nudge_prompt', 'continue_nudge_prompt', false],
  ['bias_preset_selected', 'bias_preset_selected', false],
  ['reverse_proxy', 'reverse_proxy', true],
  ['wi_format', 'wi_format', false],
  ['scenario_format', 'scenario_format', false],
  ['personality_format', 'personality_format', false],
  ['group_nudge_prompt', 'group_nudge_prompt', false],
  ['stream_openai', 'stream_openai', false],
  ['prompts', 'prompts', false],
  ['prompt_order', 'prompt_order', false],
  ['show_external_models', 'show_external_models', true],
  ['proxy_password', 'proxy_password', true],
  ['assistant_prefill', 'assistant_prefill', false],
  ['assistant_impersonation', 'assistant_impersonation', false],
  ['use_sysprompt', 'use_sysprompt', false],
  ['vertexai_auth_mode', 'vertexai_auth_mode', true],
  ['vertexai_region', 'vertexai_region', true],
  ['vertexai_express_project_id', 'vertexai_express_project_id', true],
  ['squash_system_messages', 'squash_system_messages', false],
  ['media_inlining', 'media_inlining', false],
  ['inline_image_quality', 'inline_image_quality', false],
  ['continue_prefill', 'continue_prefill', false],
  ['continue_postfix', 'continue_postfix', false],
  ['function_calling', 'function_calling', false],
  ['tool_call_recurse_limit', 'tool_call_recurse_limit', false],
  ['show_thoughts', 'show_thoughts', false],
  ['reasoning_effort', 'reasoning_effort', false],
  ['verbosity', 'verbosity', false],
  ['enable_web_search', 'enable_web_search', false],
  ['seed', 'seed', false],
  ['n', 'n', false],
  ['bypass_status_check', 'bypass_status_check', true],
  ['request_images', 'request_images', false],
  ['request_image_aspect_ratio', 'request_image_aspect_ratio', false],
  ['request_image_resolution', 'request_image_resolution', false],
  ['azure_base_url', 'azure_base_url', true],
  ['azure_deployment_name', 'azure_deployment_name', true],
  ['azure_api_version', 'azure_api_version', true],
  ['azure_openai_model', 'azure_openai_model', true],
]);

function tryParsePresetObj(raw) {
  if (!raw) return null;
  let obj = raw;
  if (typeof obj === 'string') {
    try {
      obj = JSON.parse(obj);
    } catch (_e) {
      return null;
    }
  }
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    return obj;
  }
  return null;
}

/**
 * 直接从宿主 PresetManager 内存列表读取指定预设的最新已保存对象（绕过旧会话缓存）
 */
function readStoredOpenAiPresetFromManager(name) {
  const target = String(name || '').trim();
  if (!target) return null;
  const pm = getOpenAiPresetManager();
  if (!pm) return null;

  try {
    const { presets, preset_names } = pm.getPresetList?.('openai') || pm.getPresetList?.() || {};
    let raw = null;
    if (Array.isArray(presets) && preset_names) {
      let idx = -1;
      if (Array.isArray(preset_names)) {
        idx = preset_names.indexOf(target);
        if (idx < 0) {
          idx = preset_names.findIndex(
            (n) => String(n || '').trim().toLowerCase() === target.toLowerCase()
          );
        }
      } else if (typeof preset_names === 'object') {
        if (preset_names[target] !== undefined) {
          idx = Number(preset_names[target]);
        } else {
          const hitKey = Object.keys(preset_names).find(
            (k) => k.trim().toLowerCase() === target.toLowerCase()
          );
          if (hitKey !== undefined) idx = Number(preset_names[hitKey]);
        }
      }
      if (Number.isInteger(idx) && idx >= 0 && presets[idx]) {
        raw = tryParsePresetObj(presets[idx]);
      }
    }

    if (!raw) {
      const knownNames = pm.getAllPresets?.();
      const maybeExists = !Array.isArray(knownNames) || knownNames.includes(target);
      if (maybeExists) {
        raw = tryParsePresetObj(pm.getCompletionPresetByName?.(target));
      }
    }

    return raw ? deepClone(raw) : null;
  } catch (err) {
    console.warn(`[${MODULE_ID}] 读取预设 "${target}" 失败:`, err);
    return null;
  }
}

/**
 * 读取酒馆面板内当前激活预设的内存实时状态（含未点更新预设按钮的条目开关、人称/文风选项、正文修改、采样滑块与助手变量）
 */
function readLivePanelOpenAiPresetIfActive(name) {
  const target = String(name || '').trim();
  if (!target) return null;
  const activeName = getActiveOpenAiPresetName();
  if (!activeName || activeName.toLowerCase() !== target.toLowerCase()) {
    return null;
  }

  // 始终优先取 PresetManager 最新已保存对象作为基底，避免首次打开或点击刷新后基底为空对象
  const baseStored =
    readStoredOpenAiPresetFromManager(activeName) ||
    (activeName !== target && readStoredOpenAiPresetFromManager(target)) ||
    deepClone(state.loadedHostPresets.get(target)) ||
    {};

  try {
    const ctx = getContext();
    const liveOai = ctx?.chatCompletionSettings;
    if (
      liveOai &&
      typeof liveOai === 'object' &&
      !Array.isArray(liveOai) &&
      Array.isArray(liveOai.prompts) &&
      liveOai.prompts.length > 0
    ) {
      const merged = { ...baseStored };
      const bindConn = liveOai.bind_preset_to_connection !== false;

      for (const [presetKey, settingsKey, isConnection] of OAI_PRESET_SETTINGS_BINDINGS) {
        if (isConnection && !bindConn && merged[presetKey] !== undefined) {
          continue;
        }
        if (liveOai[settingsKey] !== undefined) {
          merged[presetKey] = deepClone(liveOai[settingsKey]);
        } else if (liveOai[presetKey] !== undefined) {
          // 兼容单测或部分宿主直接以预设键名暴露在 chatCompletionSettings 上的情况
          merged[presetKey] = deepClone(liveOai[presetKey]);
        }
      }

      const mergedExt = {
        ...(baseStored.extensions || {}),
        ...(liveOai.extensions || {}),
      };
      merged.extensions = deepClone(mergedExt);

      // 确保 100001（酒馆 OpenAI 实时激活桶）中的开关状态同步覆盖到 100000 备用桶
      const normalized = ensureValidOpenAiPresetStructure(merged);
      const bucket100001 = normalized.prompt_order?.find(
        (b) => Number(b?.character_id) === 100001
      );
      const bucket100000 = normalized.prompt_order?.find(
        (b) => Number(b?.character_id) === 100000
      );
      if (Array.isArray(bucket100001?.order) && Array.isArray(bucket100000?.order)) {
        const liveEnableMap = new Map(
          bucket100001.order.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
        );
        for (const item of bucket100000.order) {
          const id = String(item?.identifier || '');
          if (liveEnableMap.has(id)) {
            item.enabled = liveEnableMap.get(id);
          }
        }
      }
      return normalized;
    }
  } catch (_e) {}

  const pm = getOpenAiPresetManager();
  if (pm && typeof pm.getPresetSettings === 'function') {
    try {
      const liveSettings = pm.getPresetSettings(activeName);
      if (
        liveSettings &&
        typeof liveSettings === 'object' &&
        !Array.isArray(liveSettings) &&
        Array.isArray(liveSettings.prompts) &&
        liveSettings.prompts.length > 0
      ) {
        const mergedExt = {
          ...(baseStored.extensions || {}),
          ...(liveSettings.extensions || {}),
        };
        const merged = deepClone({ ...baseStored, ...liveSettings, extensions: mergedExt });
        return ensureValidOpenAiPresetStructure(merged);
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] pm.getPresetSettings 读取异常:`, err);
    }
  }

  return null;
}

function syncLiveActivePresetFromHostPanel() {
  const activeName = getActiveOpenAiPresetName();
  if (!activeName) return null;
  const live = readLivePanelOpenAiPresetIfActive(activeName);
  if (live) {
    state.loadedHostPresets.set(activeName, deepClone(live));
  }
  return live;
}

function refreshHostPresetNames() {
  const pm = getOpenAiPresetManager();
  const seen = new Set();
  const names = [];
  const pushName = (raw) => {
    const s = String(raw ?? '').trim();
    if (!s || s === '---' || s.startsWith('--') || s.startsWith('—') || seen.has(s)) return;
    seen.add(s);
    names.push(s);
  };

  if (pm) {
    try {
      const all = pm.getAllPresets?.();
      if (Array.isArray(all)) {
        for (const n of all) pushName(n);
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] pm.getAllPresets 读取异常:`, err);
    }

    try {
      const listInfo = pm.getPresetList?.('openai') || pm.getPresetList?.();
      const pn = listInfo?.preset_names;
      if (Array.isArray(pn)) {
        for (const n of pn) pushName(n);
      } else if (pn && typeof pn === 'object') {
        for (const n of Object.keys(pn)) pushName(n);
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] pm.getPresetList 读取异常:`, err);
    }
  }

  document.querySelectorAll('#settings_preset_openai option').forEach((opt) => {
    if (opt.value === '' || opt.disabled) return;
    pushName(opt.textContent);
  });

  state.hostPresetNames = names;
  return names;
}

function readHostOpenAiPreset(name) {
  const target = String(name || '').trim();
  if (!target) return null;

  // 1) 若读取的是当前正在使用的激活预设，始终优先读取酒馆内存实时状态（保留刚改过的人称/开关/滑块/变量）
  const liveActive = readLivePanelOpenAiPresetIfActive(target);
  if (liveActive) {
    state.loadedHostPresets.set(target, deepClone(liveActive));
    return liveActive;
  }

  // 2) 直接从 PresetManager 内存列表读取最新已保存预设（绝不因旧缓存而读回刚导入时的初始状态）
  const freshStored = readStoredOpenAiPresetFromManager(target);
  if (freshStored && !freshStored._summary) {
    const normalized = ensureValidOpenAiPresetStructure(freshStored);
    state.loadedHostPresets.set(target, normalized);
    return deepClone(normalized);
  }

  // 3) 兜底：异步拉取缓存（如 Luker 按需加载的非当前预设或离线单测注入）
  if (state.loadedHostPresets.has(target)) {
    return ensureValidOpenAiPresetStructure(deepClone(state.loadedHostPresets.get(target)));
  }
  return null;
}

async function resolveHostAccountQueryParam() {
  if (state.hostAccountHandle) return state.hostAccountHandle;
  try {
    const resp = await fetch('/api/bootstrap/metadata', {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (resp.ok) {
      const data = await resp.json();
      if (typeof data?.account === 'string' && data.account.trim()) {
        state.hostAccountHandle = data.account.trim();
        return state.hostAccountHandle;
      }
    }
  } catch (_e) {}
  return '';
}

async function hydrateHostOpenAiPresetIfNeeded(name, { forceBackendRefresh = false } = {}) {
  const target = String(name || '').trim();
  if (!target) return null;

  const liveActive = readLivePanelOpenAiPresetIfActive(target);
  if (liveActive) {
    state.loadedHostPresets.set(target, deepClone(liveActive));
    return deepClone(liveActive);
  }

  if (!forceBackendRefresh) {
    const syncHit = readHostOpenAiPreset(target);
    if (syncHit) return syncHit;
  } else {
    const managerHit = readStoredOpenAiPresetFromManager(target);
    if (managerHit) {
      const normalized = ensureValidOpenAiPresetStructure(deepClone(managerHit));
      state.loadedHostPresets.set(target, normalized);
      return deepClone(normalized);
    }
  }

  // 1) Luker v2.9+ 原生 context.readPresetDocument('openai', target)
  try {
    const ctx = getContext();
    if (typeof ctx.readPresetDocument === 'function') {
      const doc = await ctx.readPresetDocument('openai', target);
      if (doc && typeof doc === 'object' && !Array.isArray(doc)) {
        const normalized = ensureValidOpenAiPresetStructure(deepClone(doc));
        state.loadedHostPresets.set(target, normalized);
        return deepClone(normalized);
      }
    }
  } catch (_e) {}

  // 2) 带 account 参数的 /api/presets/get（兼容 Luker 账号作用域资源校验）及无 account 回退
  try {
    const account = await resolveHostAccountQueryParam();
    const urls = account
      ? [
          `/api/presets/get?account=${encodeURIComponent(account)}&apiId=openai&name=${encodeURIComponent(target)}`,
          `/api/presets/get?apiId=openai&name=${encodeURIComponent(target)}`,
        ]
      : [`/api/presets/get?apiId=openai&name=${encodeURIComponent(target)}`];

    for (const url of urls) {
      const resp = await fetch(url, { headers: getRequestHeadersJson(), cache: 'no-store' });
      if (!resp.ok) continue;
      const doc = await resp.json();
      const unwrapped =
        doc && typeof doc === 'object' && doc.value && typeof doc.value === 'object'
          ? doc.value
          : doc;
      if (unwrapped && typeof unwrapped === 'object' && !Array.isArray(unwrapped)) {
        const normalized = ensureValidOpenAiPresetStructure(unwrapped);
        state.loadedHostPresets.set(target, normalized);
        return deepClone(normalized);
      }
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 异步拉取预设 "${target}" 跳过:`, err);
  }
  return readHostOpenAiPreset(target);
}

async function readPresetForSwitchProfile(name, targetRef) {
  if (targetRef) {
    // Do not merge a card's preset with a global preset of the same name.
    const live = getContext().presets?.getLive?.('openai');
    return Array.isArray(live?.prompt_order) ? deepClone(live) : null;
  }
  const stored = readStoredOpenAiPresetFromManager(name);
  if (Array.isArray(stored?.prompt_order)) return stored;

  const doc = await getContext().readPresetDocument?.('openai', name);
  if (doc && Array.isArray(doc.prompt_order)) return deepClone(doc);
  return null;
}

function updateStoredPresetInManagerMemory(presetName, presetObj) {
  const pm = getOpenAiPresetManager();
  if (!pm) return false;
  try {
    const { presets, preset_names } = pm.getPresetListRaw?.('openai') || pm.getPresetList?.('openai') || pm.getPresetList?.() || {};
    if (!Array.isArray(presets) || !preset_names) return false;
    let idx = -1;
    if (Array.isArray(preset_names)) {
      idx = preset_names.findIndex(
        (n) => String(n || '').trim().toLowerCase() === String(presetName || '').trim().toLowerCase()
      );
    } else if (typeof preset_names === 'object') {
      const hitKey = Object.keys(preset_names).find(
        (k) => k.trim().toLowerCase() === String(presetName || '').trim().toLowerCase()
      );
      if (hitKey !== undefined) idx = Number(preset_names[hitKey]);
    }
    if (Number.isInteger(idx) && idx >= 0 && idx < presets.length) {
      presets[idx] = deepClone(presetObj);
      return true;
    }
  } catch (_e) {}
  return false;
}

function waitForOaiPresetChangeSettle(timeoutMs = 350) {
  try {
    const ctx = getContext();
    const evSource = ctx?.eventSource;
    const afterEvt = ctx?.event_types?.OAI_PRESET_CHANGED_AFTER || 'oai_preset_changed_after';
    if (!evSource || typeof evSource.once !== 'function') {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let done = false;
      let timer = 0;
      const finish = () => {
        if (done) return;
        done = true;
        if (timer) clearTimeout(timer);
        try {
          evSource.removeListener?.(afterEvt, finish);
        } catch (_e) {}
        resolve();
      };
      timer = setTimeout(finish, timeoutMs);
      evSource.once(afterEvt, finish);
    });
  } catch (_e) {
    return Promise.resolve();
  }
}

// 卡内与全局可同名。记录打开草稿时的来源，切卡后禁止按旧名字写回。
function cardPresetTarget(name) {
  const api = getContext().presets;
  const ref = api?.getSelected?.('openai');
  if (ref?.origin?.kind === 'character' && ref.name === name) return ref;
  const selected = document.querySelector('#settings_preset_openai option:checked');
  if (selected?.getAttribute('data-luker-char-bound') === '1' && selected.textContent.trim() === name) {
    return { name, unsupported: true };
  }
  return null;
}

function assertPresetTarget(name, expected) {
  const ref = cardPresetTarget(name);
  if (ref?.unsupported || (ref && !getContext().presets?.save)) {
    throw new Error('当前酒馆不支持直接保存卡内预设，请用原生面板保存。');
  }
  if (expected !== undefined && (expected?.origin?.avatar !== ref?.origin?.avatar || !!expected !== !!ref)) {
    throw new Error('预设来源已改变，请回到原角色和预设再保存。');
  }
  return ref;
}

function presetApplied(name, payload) {
  if (getActiveOpenAiPresetName() !== name) return false;
  const ctx = getContext();
  const live = ctx.chatCompletionSettings;
  const expected = getPrimaryOrderListFromPreset(payload);
  return [live, ctx.promptManager?.serviceSettings].filter((v,i) => i === 0 || (v && v !== live)).every(settings => {
    const order = getPrimaryOrderListFromPreset(settings);
    if (!order || !Array.isArray(settings?.prompts)) return false;
    const byId = new Map(settings.prompts.map(p => [p.identifier, p]));
    const ids = new Set(expected.map(o => o.identifier));
    const actual = order.filter(o => ids.has(o.identifier));
    return expected.length === actual.length && expected.every((o,i) =>
      o.identifier === actual[i].identifier && !!o.enabled === !!actual[i].enabled)
      && payload.prompts.every(p => p.marker || (byId.has(p.identifier)
        && (p.content ?? '') === (byId.get(p.identifier)?.content ?? '')));
  });
}

// 保存请求完成后才取得本次应用任务。旧宿主没有这个接口时，检查实际生成配置。
async function confirmPresetApplied(name, payload, host) {
  const task = host?.getPresetApplicationPromise?.();
  if (task) {
    let timer;
    try {
      await Promise.race([task, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('等待酒馆应用预设超时，已保留草稿。')), 15000);
      })]);
    } finally { clearTimeout(timer); }
  }
  for (let i = 0; i < (task ? 1 : 100); i++) {
    if (presetApplied(name, payload)) return;
    if (!task) await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error('已写入，但酒馆当前条目与提交内容不一致。已保留草稿，请检查当前预设。');
}

// 只覆盖正在使用的全局预设条目时，避免重新选择预设并触发整套插件切换流程。
function captureActivePromptEdit(name, base, payload, host) {
  const ctx = getContext();
  const live = ctx.chatCompletionSettings;
  const getManager = context => context.openai?.promptManager ?? context.promptManager ?? host?.promptManager;
  const manager = getManager(ctx);
  if (!base || getActiveOpenAiPresetName() !== name || !Array.isArray(live?.prompts)
    || !Array.isArray(live.prompt_order) || typeof manager?.render !== 'function'
    || typeof ctx.saveSettingsDebounced !== 'function'
    || (manager.serviceSettings && manager.serviceSettings !== live)
    || JSON.stringify(base.extensions) !== JSON.stringify(payload.extensions)) return null;

  const revision = () => JSON.stringify([live.prompts, live.prompt_order]);
  const before = revision();
  return async () => {
    const current = getContext();
    if (getActiveOpenAiPresetName() !== name || cardPresetTarget(name)
      || current.chatCompletionSettings !== live || getManager(current) !== manager
      || revision() !== before) {
      throw new Error('已写入，但酒馆当前预设或条目有变化。已保留草稿，请核对后再保存。');
    }
    live.prompts = deepClone(payload.prompts);
    live.prompt_order = deepClone(payload.prompt_order);
    current.saveSettingsDebounced();
    await manager.render(false);
    if (cardPresetTarget(name) || !presetApplied(name, payload)) {
      throw new Error('已写入，酒馆当前条目尚未同步，已保留草稿。');
    }
  };
}

async function saveHostOpenAiPreset(
  targetName,
  presetData,
  { switchActive = true, silentDiskAndMemoryOnly = false, expectedTarget, normalize = true, activeEditBase = null } = {}
) {
  const cleanName = state.hostPresetNames.includes(targetName) || targetName === getActiveOpenAiPresetName() ? targetName : sanitizeFileStem(targetName, '缝合预设');
  const payload = deepClone(presetData);
  if (normalize) ensureValidOpenAiPresetStructure(payload);
  const pm = getOpenAiPresetManager();
  const prevSelected = getActiveOpenAiPresetName();
  const isSameAsPrevActive =
    Boolean(prevSelected) && prevSelected.toLowerCase() === cleanName.toLowerCase();

  const syncActiveHostPresetExtensions = (savedName) => {
    try {
      const ctx = getContext();
      const curActive = getActiveOpenAiPresetName();
      if (
        ctx?.chatCompletionSettings &&
        curActive &&
        curActive.toLowerCase() === String(savedName || '').toLowerCase()
      ) {
        const nextExt = {
          ...(ctx.chatCompletionSettings.extensions || {}),
          ...(payload.extensions || {}),
          regex_scripts: deepClone(payload.extensions?.regex_scripts || []),
        };
        if (payload.extensions?.tavern_helper !== undefined) {
          nextExt.tavern_helper = deepClone(payload.extensions.tavern_helper);
        }
        if (payload.extensions?.baibaiToolkit !== undefined) {
          nextExt.baibaiToolkit = deepClone(payload.extensions.baibaiToolkit);
        }
        if (payload.extensions?.luker !== undefined) {
          nextExt.luker = deepClone(payload.extensions.luker);
        }
        ctx.chatCompletionSettings.extensions = nextExt;
        if (ctx.promptManager?.serviceSettings && typeof ctx.promptManager.serviceSettings === 'object') {
          ctx.promptManager.serviceSettings.extensions = deepClone(nextExt);
        }
        // 仅当预设带柏宝箱分组扩展时，异步通知柏宝箱刷新其内存缓存，避免与 pm.savePreset 的 OAI_PRESET_CHANGED_AFTER 叠在同一帧造成长卡顿
        if (payload.extensions?.baibaiToolkit !== undefined && ctx.eventTypes?.OAI_PRESET_IMPORT_READY) {
          const emitPresetName = curActive;
          const emitPayload = payload;
          setTimeout(() => {
            try {
              ctx.eventSource?.emit?.(ctx.eventTypes.OAI_PRESET_IMPORT_READY, {
                presetName: emitPresetName,
                data: emitPayload,
              });
            } catch (_err) {}
          }, 0);
        }
      }
    } catch (_e) {}
  };

  const card = assertPresetTarget(cleanName, expectedTarget);
  if (card) {
    const result = await getContext().presets.save(card, payload);
    if (!result?.ok) throw new Error('酒馆未确认卡内预设保存。');
    assertPresetTarget(cleanName, card);
    if (!silentDiskAndMemoryOnly && !presetApplied(cleanName, payload)) {
      throw new Error('卡内预设已写入，当前条目尚未同步，已保留草稿。');
    }
    state.loadedHostPresets.set(cleanName, deepClone(payload));
    notifyHostResourcesMutated();
    return cleanName;
  }

  if (pm && typeof pm.savePreset === 'function') {
    const activate = switchActive || isSameAsPrevActive;
    const editingActive = activeEditBase && prevSelected === cleanName;
    const host = !silentDiskAndMemoryOnly && activate
      ? await import(/* @vite-ignore */ '/scripts/openai.js').catch(() => null) : null;
    assertPresetTarget(cleanName, null);
    if (editingActive && getActiveOpenAiPresetName() !== cleanName) {
      throw new Error('当前预设已切换，已保留草稿，请核对后再保存。');
    }
    const applyEdit = editingActive && captureActivePromptEdit(cleanName, activeEditBase, payload, host);
    if (applyEdit && readStoredOpenAiPresetFromManager(cleanName)) {
      await pm.savePreset(cleanName, payload, { skipUpdate: true });
      if (!updateStoredPresetInManagerMemory(cleanName, payload)) {
        throw new Error('已写入，但酒馆预设列表未同步。已保留草稿，请刷新后核对。');
      }
      state.loadedHostPresets.set(cleanName, deepClone(payload));
      await applyEdit();
      notifyHostResourcesMutated();
      return cleanName;
    }
    const shouldSkipUiTrigger = silentDiskAndMemoryOnly ||
      (!activate && Boolean(readStoredOpenAiPresetFromManager(cleanName)));

    if (shouldSkipUiTrigger) {
      await pm.savePreset(cleanName, payload, { skipUpdate: true });
      updateStoredPresetInManagerMemory(cleanName, payload);
      refreshHostPresetNames();
      const resolvedSavedName = state.hostPresetNames.includes(cleanName)
        ? cleanName
        : state.hostPresetNames.find((n) => n.toLowerCase() === cleanName.toLowerCase()) ||
          cleanName;
      state.loadedHostPresets.set(resolvedSavedName, deepClone(payload));
      if (normalize) syncActiveHostPresetExtensions(resolvedSavedName);
      notifyHostResourcesMutated();
      return resolvedSavedName;
    }

    await pm.savePreset(cleanName, payload, {
      skipUpdate: false,
      select: activate,
    });
    if (activate) await confirmPresetApplied(cleanName, payload, host);

    refreshHostPresetNames();
    const resolvedSavedName = state.hostPresetNames.includes(cleanName)
      ? cleanName
      : state.hostPresetNames.find((n) => n.toLowerCase() === cleanName.toLowerCase()) ||
        cleanName;
    state.loadedHostPresets.set(resolvedSavedName, deepClone(payload));

    // Luker 支持 select:false。只有旧宿主实际选中了导入项时才恢复，不能重启原预设脚本。
    if (!activate && prevSelected && getActiveOpenAiPresetName() === resolvedSavedName) {
      try {
        const prevOptionVal = pm.findPreset?.(prevSelected);
        if (prevOptionVal !== undefined && prevOptionVal !== null && prevOptionVal !== '') {
          await pm.selectPreset?.(prevOptionVal);
        }
      } catch (_e) {}
    }
    if (normalize) syncActiveHostPresetExtensions(resolvedSavedName);
    notifyHostResourcesMutated();
    return resolvedSavedName;
  }

  const resp = await fetch('/api/presets/save', {
    method: 'POST',
    headers: getRequestHeadersJson(),
    body: JSON.stringify({
      preset: payload,
      name: cleanName,
      apiId: 'openai',
    }),
  });
  if (!resp.ok) {
    throw new Error(`保存预设失败 (HTTP ${resp.status})`);
  }
  const resJson = await resp.json();
  const savedName = String(resJson?.name || cleanName);
  updateStoredPresetInManagerMemory(savedName, payload);
  state.loadedHostPresets.set(savedName, deepClone(payload));
  refreshHostPresetNames();
  if ((normalize || !silentDiskAndMemoryOnly) && (switchActive || isSameAsPrevActive)) await confirmPresetApplied(savedName, payload, null);
  if (normalize) syncActiveHostPresetExtensions(savedName);
  notifyHostResourcesMutated();
  return savedName;
}

function isPlaceholderWorldbookName(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return true;
  if (
    s === '---' ||
    s.startsWith('--') ||
    s.startsWith('—') ||
    /^[-—\s]*pick to edit/i.test(s) ||
    /^[-—\s]*world info not found/i.test(s) ||
    /^[-—\s]*select/i.test(s) ||
    s.includes('未找到世界书') ||
    s.includes('选择以编辑') ||
    s.includes('请选择')
  ) {
    return true;
  }
  return false;
}

function refreshHostWorldbookNames() {
  const seen = new Set();
  const names = [];
  const pushName = (raw) => {
    const s = String(raw ?? '').trim();
    if (isPlaceholderWorldbookName(s) || seen.has(s)) return;
    seen.add(s);
    names.push(s);
  };

  if (Array.isArray(state.apiFetchedWorldbookNames)) {
    for (const w of state.apiFetchedWorldbookNames) pushName(w);
  }

  try {
    const ctx = getContext();
    if (typeof ctx.getWorldInfoNames === 'function') {
      const ctxNames = ctx.getWorldInfoNames();
      if (Array.isArray(ctxNames)) {
        for (const w of ctxNames) pushName(w);
      }
    }
    if (Array.isArray(ctx.world_names)) {
      for (const w of ctx.world_names) pushName(w);
    }
  } catch (_e) {}

  if (Array.isArray(globalThis.world_names)) {
    for (const w of globalThis.world_names) pushName(w);
  }
  if (Array.isArray(state.hostWorldInfoModule?.world_names)) {
    for (const w of state.hostWorldInfoModule.world_names) pushName(w);
  }

  if (names.length === 0) {
    for (const sel of [
      '#world_editor_select option',
      '#world_info option',
      '#character_world option',
      '#persona_description_lorebook option',
    ]) {
      document.querySelectorAll(sel).forEach((opt) => {
        if (opt.value === '' || opt.disabled) return;
        pushName(opt.textContent);
      });
    }
  }

  state.hostWorldbookNames = names;
  return names;
}

async function fetchHostWorldbookListFromApi({ force = false } = {}) {
  if (!force) {
    const inMemory = refreshHostWorldbookNames();
    if (inMemory.length > 0) {
      state.hasFetchedWorldbookListFromApi = true;
      return inMemory;
    }
    if (state.hasFetchedWorldbookListFromApi && state.hostWorldbookNames.length > 0) {
      return state.hostWorldbookNames;
    }
  }
  state.hasFetchedWorldbookListFromApi = true;

  try {
    const resp = await fetch('/api/worldinfo/list', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({}),
      cache: 'no-store',
    });
    if (resp.ok) {
      const data = await resp.json();
      const list = Array.isArray(data)
        ? data
            .map((item) =>
              typeof item === 'string'
                ? item.trim()
                : String(item?.file_id || item?.name || '').trim()
            )
            .filter((s) => !isPlaceholderWorldbookName(s))
        : Array.isArray(data?.names)
          ? data.names.map((s) => String(s || '').trim()).filter((s) => !isPlaceholderWorldbookName(s))
          : [];
      if (list.length > 0) {
        state.apiFetchedWorldbookNames = list;
        return refreshHostWorldbookNames();
      }
    }
  } catch (_e) {}

  return refreshHostWorldbookNames();
}

/**
 * 若用户在酒馆原生世界书面板刚新增/修改了条目但防抖尚未落盘（<1s），从 worldInfoCache 读取实时最新快照
 */
function tryReadUnflushedLiveWorldInfoCache(bookName) {
  try {
    const wiDrawer = document.getElementById('WorldInfo');
    const isEditorVisible = wiDrawer && !wiDrawer.classList?.contains('closedDrawer');
    if (!isEditorVisible) return null;
    const curSel = document
      .querySelector('#world_editor_select option:checked')
      ?.textContent?.trim();
    if (!curSel || curSel !== bookName) return null;
    const cache = state.hostWorldInfoModule?.worldInfoCache;
    if (cache?.has?.(bookName)) {
      const cached = cache.get(bookName);
      if (cached && typeof cached === 'object') {
        return ensureValidWorldbookObject(cached);
      }
    }
  } catch (_e) {}
  return null;
}

async function readHostWorldbook(name, { forceRefresh = false } = {}) {
  const bookName = String(name || '')
    .trim()
    .replace(/\.json$/i, '');
  if (!bookName || bookName === '__NEW_BLANK__' || isPlaceholderWorldbookName(bookName)) {
    return { entries: {} };
  }
  if (!forceRefresh && state.loadedHostWorldbooks.has(bookName)) {
    return deepClone(state.loadedHostWorldbooks.get(bookName));
  }

  const pickFresherWithUnflushedCache = (diskNormalized) => {
    const liveCacheNorm = tryReadUnflushedLiveWorldInfoCache(bookName);
    if (!liveCacheNorm) return diskNormalized;
    const cacheCount = Object.keys(liveCacheNorm.entries || {}).length;
    const diskCount = Object.keys(diskNormalized.entries || {}).length;
    if (cacheCount !== diskCount || JSON.stringify(liveCacheNorm) !== JSON.stringify(diskNormalized)) {
      return liveCacheNorm;
    }
    return diskNormalized;
  };

  // 1) 优先直接调用 POST /api/worldinfo/get（加 cache: 'no-store' 杜绝 TRT / 移动端 WebView 缓存旧世界书）
  try {
    const resp = await fetch('/api/worldinfo/get', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({ name: bookName }),
      cache: 'no-store',
    });
    if (resp.ok) {
      const raw = await resp.json();
      const unwrapped =
        raw && typeof raw === 'object' && raw.value && typeof raw.value === 'object'
          ? raw.value
          : raw;
      if (unwrapped && typeof unwrapped === 'object') {
        const normalized = pickFresherWithUnflushedCache(
          ensureValidWorldbookObject(unwrapped)
        );
        state.loadedHostWorldbooks.set(bookName, normalized);
        return deepClone(normalized);
      }
    }
  } catch (_e) {}

  // 2) 回退到宿主 context.loadWorldInfo(bookName)
  try {
    const ctx = getContext();
    if (typeof ctx.loadWorldInfo === 'function') {
      if (forceRefresh) {
        state.hostWorldInfoModule?.worldInfoCache?.delete?.(bookName);
      }
      const loaded = await ctx.loadWorldInfo(bookName);
      if (loaded && typeof loaded === 'object') {
        const normalized = ensureValidWorldbookObject(loaded);
        state.loadedHostWorldbooks.set(bookName, normalized);
        return deepClone(normalized);
      }
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] loadWorldInfo("${bookName}") 失败:`, err);
  }

  // 3) 兼容 Luker GET /api/worldinfo/get?account=...&name=...
  try {
    const account = await resolveHostAccountQueryParam();
    if (account) {
      const resp = await fetch(
        `/api/worldinfo/get?account=${encodeURIComponent(account)}&name=${encodeURIComponent(bookName)}`,
        { headers: getRequestHeadersJson(), cache: 'no-store' }
      );
      if (resp.ok) {
        const raw = await resp.json();
        const unwrapped =
          raw && typeof raw === 'object' && raw.value && typeof raw.value === 'object'
            ? raw.value
            : raw;
        if (unwrapped && typeof unwrapped === 'object') {
          const normalized = ensureValidWorldbookObject(unwrapped);
          state.loadedHostWorldbooks.set(bookName, normalized);
          return deepClone(normalized);
        }
      }
    }
  } catch (_e) {}

  // 4) 离线测试环境兜底
  if (state.loadedHostWorldbooks.has(bookName)) {
    return deepClone(state.loadedHostWorldbooks.get(bookName));
  }

  throw new Error(`读取世界书 "${bookName}" 失败`);
}

function sameWorldData(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameWorldData(a[k], b[k]));
}

async function saveHostWorldbook(targetName, worldData, { prepared = false } = {}) {
  const cleanName = sanitizeFileStem(targetName, '缝合世界书');
  const normalized = prepared ? deepClone(worldData) : ensureValidWorldbookObject(deepClone(worldData));
  const ctx = getContext();

  const savedViaContext = typeof ctx.saveWorldInfo === 'function';
  if (savedViaContext) {
    try {
      // Luker 的原生保存会检查冲突和状态码。失败时不能绕开它再覆盖一次。
      const result = await ctx.saveWorldInfo(cleanName, normalized, true);
      if (result === false || result?.ok === false) throw new Error('酒馆拒绝保存世界书');
      // ST 的 saveWorldInfo 先改缓存，而且 HTTP 失败也会正常返回。绕过缓存核对正文。
      if (!globalThis.Luker && !document.getElementById('luker_update_controls')) {
        const check = await fetch('/api/worldinfo/get', {
          method: 'POST', headers: getRequestHeadersJson(), cache: 'no-store',
          body: JSON.stringify({ name: cleanName }),
        });
        if (!check.ok) throw new Error('世界书回读失败，请保留草稿');
        const raw = await check.json();
        const data = raw?.value?.entries ? raw.value : raw;
        if (!data?.entries || !sameWorldData(data.entries, JSON.parse(JSON.stringify(normalized.entries)))) {
          throw new Error('世界书回读与提交内容不一致，已保留草稿');
        }
      }
    } catch (err) {
      state.hostWorldInfoModule?.worldInfoCache?.delete?.(cleanName);
      state.loadedHostWorldbooks.delete(cleanName);
      throw err;
    }
  } else {
    const resp = await fetch('/api/worldinfo/edit', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({ name: cleanName, data: normalized }),
    });
    if (!resp.ok) {
      throw new Error(`保存世界书失败 (HTTP ${resp.status})`);
    }
  }

  state.loadedHostWorldbooks.set(cleanName, deepClone(normalized));

  try {
    await probeHostModules();
    state.hostWorldInfoModule?.worldInfoCache?.delete?.(cleanName);
    if (!savedViaContext) {
      const evTypes = ctx?.event_types || ctx?.eventTypes || {};
      const worldUpdatedEvt = evTypes.WORLDINFO_UPDATED || 'worldinfo_updated';
      await ctx?.eventSource?.emit?.(worldUpdatedEvt, cleanName, normalized);
    }
    if (typeof ctx.updateWorldInfoList === 'function') {
      await ctx.updateWorldInfoList();
    } else if (typeof state.hostWorldInfoModule?.updateWorldInfoList === 'function') {
      await state.hostWorldInfoModule.updateWorldInfoList();
    }
    syncHostWorldInfoSelectDom();
    // 若酒馆原生世界书面板当前正打开着同一本书，主动触发 reloadEditor 原地热重绘条目 DOM（无需 F5 刷新网页）
    if (typeof state.hostWorldInfoModule?.reloadEditor === 'function') {
      state.hostWorldInfoModule.reloadEditor(cleanName, false);
    } else {
      const curEditorName = document
        .querySelector('#world_editor_select option:checked')
        ?.textContent?.trim();
      if (curEditorName && curEditorName === cleanName) {
        if (typeof state.hostWorldInfoModule?.showWorldEditor === 'function') {
          await state.hostWorldInfoModule.showWorldEditor(cleanName);
        } else {
          document
            .getElementById('world_editor_select')
            ?.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 刷新世界书下拉列表提示:`, err);
  }

  refreshHostWorldbookNames();
  if (!state.hostWorldbookNames.includes(cleanName)) {
    state.hostWorldbookNames.push(cleanName);
  }
  if (Array.isArray(state.apiFetchedWorldbookNames) && !state.apiFetchedWorldbookNames.includes(cleanName)) {
    state.apiFetchedWorldbookNames.push(cleanName);
  }
  notifyHostResourcesMutated();
  return cleanName;
}

async function deleteHostOpenAiPreset(targetName, { fallbackPreset = '' } = {}) {
  const cleanName = String(targetName || '').trim();
  if (!cleanName) return false;
  const pm = getOpenAiPresetManager();
  const activeName = getActiveOpenAiPresetName();
  if (
    fallbackPreset &&
    activeName &&
    activeName.toLowerCase() === cleanName.toLowerCase() &&
    pm &&
    typeof pm.selectPreset === 'function'
  ) {
    const optVal = pm.findPreset?.(fallbackPreset);
    if (optVal !== undefined && optVal !== null && optVal !== '') {
      const settle = waitForOaiPresetChangeSettle(350);
      await pm.selectPreset(optVal);
      await settle;
    }
  }

  let deleted = false;
  if (pm && typeof pm.deletePreset === 'function') {
    deleted = (await pm.deletePreset(cleanName)) !== false;
  } else {
    const resp = await fetch('/api/presets/delete', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({ name: cleanName, apiId: 'openai' }),
    });
    deleted = resp.ok;
  }
  if (!deleted) return false;

  clearPresetSwitchProfiles(presetSwitchProfileKey(cleanName));
  state.loadedHostPresets.delete(cleanName);
  for (const k of [...state.loadedHostPresets.keys()]) {
    if (k.toLowerCase() === cleanName.toLowerCase()) state.loadedHostPresets.delete(k);
  }
  refreshHostPresetNames();
  state.hostPresetNames = state.hostPresetNames.filter(
    (n) => n.toLowerCase() !== cleanName.toLowerCase()
  );
  notifyHostResourcesMutated();
  return true;
}

async function deleteHostWorldbook(targetName) {
  const cleanName = String(targetName || '')
    .trim()
    .replace(/\.json$/i, '');
  if (!cleanName || cleanName === '__NEW_BLANK__') return false;

  await probeHostModules();
  const ctx = getContext();
  let deleted = false;

  if (typeof state.hostWorldInfoModule?.deleteWorldInfo === 'function') {
    deleted = Boolean(await state.hostWorldInfoModule.deleteWorldInfo(cleanName));
  } else if (typeof ctx?.deleteWorldInfo === 'function') {
    deleted = Boolean(await ctx.deleteWorldInfo(cleanName));
  } else {
    const resp = await fetch('/api/worldinfo/delete', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({ name: cleanName }),
    });
    deleted = resp.ok;
    if (deleted) {
      try {
        await (ctx?.updateWorldInfoList?.() ?? state.hostWorldInfoModule?.updateWorldInfoList?.());
        syncHostWorldInfoSelectDom();
      } catch (_e) {}
    }
  }
  if (!deleted) return false;

  state.loadedHostWorldbooks.delete(cleanName);
  state.hostWorldInfoModule?.worldInfoCache?.delete?.(cleanName);
  if (Array.isArray(state.apiFetchedWorldbookNames)) {
    state.apiFetchedWorldbookNames = state.apiFetchedWorldbookNames.filter(
      (n) => n.toLowerCase() !== cleanName.toLowerCase()
    );
  }
  refreshHostWorldbookNames();
  state.hostWorldbookNames = state.hostWorldbookNames.filter(
    (n) => n.toLowerCase() !== cleanName.toLowerCase()
  );
  notifyHostResourcesMutated();
  return true;
}

function syncHostWorldInfoSelectDom() {
  try {
    const selEl = document.getElementById('world_info');
    if (!selEl || !selEl.options) return;
    const active = Array.isArray(state.hostWorldInfoModule?.selected_world_info)
      ? state.hostWorldInfoModule.selected_world_info
      : Array.isArray(state.hostWorldInfoModule?.world_info?.globalSelect)
        ? state.hostWorldInfoModule.world_info.globalSelect
        : null;
    if (!active) return;
    syncWorldInfoSelectElement(selEl, active);
  } catch (_e) {}
}

function retargetWorldbookReferencesAfterRename(oldName, newName) {
  try {
    const ctx = getContext();
    const selList = state.hostWorldInfoModule?.selected_world_info;
    if (Array.isArray(selList)) {
      const idx = selList.indexOf(oldName);
      if (idx >= 0 && !selList.includes(newName)) selList[idx] = newName;
    }
    if (ctx?.powerUserSettings?.persona_description_lorebook === oldName) {
      ctx.powerUserSettings.persona_description_lorebook = newName;
    }
    if (ctx?.chatMetadata?.world_info === oldName) {
      ctx.chatMetadata.world_info = newName;
      ctx.saveMetadataDebounced?.();
    }
    ctx?.saveSettingsDebounced?.();
  } catch (_e) {}
}

/* ============================================================================
 * 预设与世界书结构规范化 + 任意条目前后插入与草稿工作区引擎
 * ========================================================================== */

function isPureMarkerPrompt(promptObj) {
  if (!promptObj || typeof promptObj !== 'object') return false;
  if (promptObj.marker === true) return true;
  const slot = BUILTIN_PRESET_SLOTS[promptObj.identifier];
  return Boolean(slot?.isPureMarker);
}

function isBuiltinSystemPrompt(promptObj) {
  if (!promptObj || typeof promptObj !== 'object') return false;
  if (isPureMarkerPrompt(promptObj)) return true;
  if (promptObj.system_prompt === true) return true;
  return Boolean(BUILTIN_PRESET_SLOTS[promptObj.identifier]);
}

function getPrimaryOrderListFromPreset(presetData) {
  if (!presetData || !Array.isArray(presetData.prompt_order)) return null;
  const globalBucket =
    presetData.prompt_order.find((b) => Number(b?.character_id) === 100001) ||
    presetData.prompt_order.find((b) => Number(b?.character_id) === 100000) ||
    presetData.prompt_order[0];
  return Array.isArray(globalBucket?.order) ? globalBucket.order : null;
}

function ensureValidOpenAiPresetStructure(presetData) {
  const next = presetData && typeof presetData === 'object' ? presetData : {};
  if (!Array.isArray(next.prompts)) {
    next.prompts = [];
  }

  const existingIds = new Set(next.prompts.map((p) => String(p?.identifier || '')).filter(Boolean));
  for (const [slotId, meta] of Object.entries(BUILTIN_PRESET_SLOTS)) {
    if (!existingIds.has(slotId)) {
      if (meta.isPureMarker) {
        next.prompts.push({
          identifier: slotId,
          name: meta.label,
          system_prompt: true,
          marker: true,
        });
      } else {
        next.prompts.push({
          identifier: slotId,
          name: meta.label,
          system_prompt: true,
          marker: false,
          role: 'system',
          content: '',
        });
      }
      existingIds.add(slotId);
    }
  }

  if (!Array.isArray(next.prompt_order)) {
    next.prompt_order = [];
  }

  const ensureBucket = (charId, defaultSlots) => {
    let bucket = next.prompt_order.find((b) => Number(b?.character_id) === charId);
    if (!bucket) {
      const donor = getPrimaryOrderListFromPreset(next);
      bucket = {
        character_id: charId,
        order: donor
          ? deepClone(donor)
          : defaultSlots.map((id) => ({
              identifier: id,
              enabled: id !== 'enhanceDefinitions',
            })),
      };
      next.prompt_order.push(bucket);
    }
    if (!Array.isArray(bucket.order)) {
      bucket.order = defaultSlots.map((id) => ({
        identifier: id,
        enabled: id !== 'enhanceDefinitions',
      }));
    }
  };

  ensureBucket(100000, DEFAULT_ORDER_IDENTIFIERS_100000);
  ensureBucket(100001, DEFAULT_ORDER_IDENTIFIERS_100001);

  if (!next.extensions || typeof next.extensions !== 'object' || Array.isArray(next.extensions)) {
    next.extensions = {};
  }
  const rawRegexList = Array.isArray(next.extensions.regex_scripts)
    ? next.extensions.regex_scripts
    : Array.isArray(next.regex_scripts)
      ? next.regex_scripts
      : Array.isArray(next.extensions.regex)
        ? next.extensions.regex
        : [];
  const usedRegexIds = new Set();
  next.extensions.regex_scripts = rawRegexList
    .filter((r) => r && typeof r === 'object' && !Array.isArray(r))
    .map((r, idx) => normalizeSinglePresetRegexScript(r, idx, usedRegexIds));

  // 若预设包含 tavern_helper（对象或旧版二元数组格式），无损规范化其预设绑定脚本树与预设变量
  const rawThContainer = extractRawTavernHelperContainer(next);
  if (rawThContainer.present) {
    const usedScriptIds = new Set();
    const normScripts = rawThContainer.scripts
      .filter((s) => s && typeof s === 'object' && !Array.isArray(s))
      .map((s, idx) => normalizeSinglePresetHelperScriptNode(s, idx, usedScriptIds));
    writeBackTavernHelperContainer(next.extensions, {
      scripts: normScripts,
      variables: rawThContainer.variables,
      baseContainer: rawThContainer,
    });
  }

  return next;
}

function unwrapLegacyHelperNodeEnvelope(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return {};
  if (
    (item.type === 'script' || item.type === 'folder') &&
    item.value &&
    typeof item.value === 'object' &&
    !Array.isArray(item.value)
  ) {
    const merged = {
      ...deepClone(item.value),
      type: item.type,
    };
    return merged;
  }
  return deepClone(item);
}

function looksLikeHelperScriptNode(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const u =
    (item.type === 'script' || item.type === 'folder') &&
    item.value &&
    typeof item.value === 'object' &&
    !Array.isArray(item.value)
      ? { ...item.value, type: item.type }
      : item;
  if (u.type === 'script' && typeof u.content === 'string') return true;
  if (
    u.type === 'folder' &&
    (Array.isArray(u.scripts) || Array.isArray(u.value))
  ) {
    return true;
  }
  return (
    typeof u.content === 'string' &&
    (Object.hasOwn(u, 'button') ||
      Object.hasOwn(u, 'buttons') ||
      Object.hasOwn(u, 'export_with')) &&
    !Object.hasOwn(u, 'key') &&
    !Object.hasOwn(u, 'uid') &&
    !Object.hasOwn(u, 'findRegex')
  );
}

function extractRawTavernHelperContainer(presetData) {
  const th = presetData?.extensions?.tavern_helper ?? presetData?.tavern_helper;
  if (th === undefined || th === null) {
    return {
      present: false,
      isTupleArray: false,
      scripts: [],
      variables: {},
      restObj: {},
      restTuples: [],
    };
  }
  if (Array.isArray(th)) {
    let scripts = [];
    let variables = {};
    const restTuples = [];
    for (const entry of th) {
      if (Array.isArray(entry) && entry.length >= 2) {
        const [k, v] = entry;
        if (k === 'scripts' && Array.isArray(v)) {
          scripts = deepClone(v);
        } else if (k === 'variables' && v && typeof v === 'object' && !Array.isArray(v)) {
          variables = deepClone(v);
        } else {
          restTuples.push(deepClone(entry));
        }
      }
    }
    return {
      present: true,
      isTupleArray: true,
      scripts,
      variables,
      restObj: {},
      restTuples,
    };
  }
  if (typeof th === 'object') {
    const cloned = deepClone(th);
    const scripts = Array.isArray(cloned.scripts) ? cloned.scripts : [];
    const variables =
      cloned.variables && typeof cloned.variables === 'object' && !Array.isArray(cloned.variables)
        ? cloned.variables
        : {};
    delete cloned.scripts;
    delete cloned.variables;
    return {
      present: true,
      isTupleArray: false,
      scripts,
      variables,
      restObj: cloned,
      restTuples: [],
    };
  }
  return {
    present: false,
    isTupleArray: false,
    scripts: [],
    variables: {},
    restObj: {},
    restTuples: [],
  };
}

function writeBackTavernHelperContainer(
  extensionsObj,
  { scripts = [], variables = {}, baseContainer = null } = {}
) {
  if (!extensionsObj || typeof extensionsObj !== 'object') return;
  const hasScripts = Array.isArray(scripts) && scripts.length > 0;
  const hasVars =
    variables && typeof variables === 'object' && Object.keys(variables).length > 0;
  if (!baseContainer?.present && !hasScripts && !hasVars) {
    return;
  }
  if (baseContainer?.isTupleArray) {
    extensionsObj.tavern_helper = [
      ...(baseContainer.restTuples || []),
      ['scripts', deepClone(scripts)],
      ['variables', deepClone(variables || {})],
    ];
    return;
  }
  extensionsObj.tavern_helper = {
    ...(baseContainer?.restObj || {}),
    scripts: deepClone(scripts),
    variables: deepClone(variables || {}),
  };
}

function normalizeHelperButtonConfig(rawButton, legacyButtons) {
  if (rawButton && typeof rawButton === 'object' && !Array.isArray(rawButton)) {
    const btns = Array.isArray(rawButton.buttons)
      ? rawButton.buttons
          .filter((b) => b && typeof b === 'object')
          .map((b) => ({
            ...b,
            name: String(b.name ?? '').trim(),
            visible: b.visible !== false,
          }))
          .filter((b) => b.name)
      : [];
    return {
      ...rawButton,
      enabled: rawButton.enabled !== false,
      buttons: btns,
    };
  }
  if (Array.isArray(legacyButtons)) {
    const btns = legacyButtons
      .filter((b) => b && typeof b === 'object')
      .map((b) => ({
        ...b,
        name: String(b.name ?? '').trim(),
        visible: b.visible !== false,
      }))
      .filter((b) => b.name);
    return { enabled: true, buttons: btns };
  }
  return { enabled: true, buttons: [] };
}

function normalizeSinglePresetHelperScriptNode(rawNode, fallbackIdx = 0, usedIdsSet = null) {
  const r = unwrapLegacyHelperNodeEnvelope(rawNode);
  const allocScriptId = (preferred, tag = 'sc', subIdx = 0) => {
    const clean = String(preferred || '').trim();
    if (clean && (!usedIdsSet || !usedIdsSet.has(clean))) {
      if (usedIdsSet) usedIdsSet.add(clean);
      return clean;
    }
    let candidate = '';
    let attempt = 0;
    do {
      candidate = `st_ps_${tag}_${Date.now().toString(36)}_${fallbackIdx}_${subIdx}_${Math.random().toString(36).slice(2, 6)}${attempt ? `_${attempt}` : ''}`;
      attempt += 1;
    } while (usedIdsSet && usedIdsSet.has(candidate));
    if (usedIdsSet) usedIdsSet.add(candidate);
    return candidate;
  };

  const isFolder =
    r.type === 'folder' || Array.isArray(r.scripts) || Array.isArray(r.value);

  if (isFolder) {
    const folderId = allocScriptId(r.id, 'fd', 0);
    const rawChildren = Array.isArray(r.scripts)
      ? r.scripts
      : Array.isArray(r.value)
        ? r.value
        : [];
    const children = rawChildren
      .filter((c) => c && typeof c === 'object' && !Array.isArray(c))
      .map((child, cIdx) => {
        const c = unwrapLegacyHelperNodeEnvelope(child);
        const childId = allocScriptId(c.id, 'sc', cIdx + 1);
        const button = normalizeHelperButtonConfig(c.button, c.buttons);
        return {
          ...c,
          type: 'script',
          id: childId,
          name: String(c.name ?? `子脚本_${cIdx + 1}`).trim(),
          enabled: c.enabled !== false,
          content: String(c.content ?? ''),
          info: String(c.info ?? ''),
          button,
          data:
            c.data && typeof c.data === 'object' && !Array.isArray(c.data)
              ? c.data
              : {},
          export_with:
            c.export_with && typeof c.export_with === 'object'
              ? {
                  ...c.export_with,
                  data: c.export_with.data !== false,
                  button: c.export_with.button !== false,
                }
              : { data: true, button: true },
        };
      });

    const outFolder = {
      ...r,
      type: 'folder',
      id: folderId,
      name: String(r.name ?? `脚本夹_${fallbackIdx + 1}`).trim(),
      enabled: r.enabled !== false,
      icon: String(r.icon ?? 'fa-folder'),
      color: String(r.color ?? ''),
      scripts: children,
    };
    if (Object.hasOwn(r, 'value') && !Object.hasOwn(r, 'scripts')) {
      delete outFolder.value;
    } else if (Object.hasOwn(r, 'value')) {
      outFolder.value = deepClone(children);
    }
    return outFolder;
  }

  const scriptId = allocScriptId(r.id, 'sc', 0);
  const button = normalizeHelperButtonConfig(r.button, r.buttons);
  return {
    ...r,
    type: 'script',
    id: scriptId,
    name: String(r.name ?? `助手脚本_${fallbackIdx + 1}`).trim(),
    enabled: r.enabled !== false,
    content: String(r.content ?? ''),
    info: String(r.info ?? ''),
    button,
    data:
      r.data && typeof r.data === 'object' && !Array.isArray(r.data) ? r.data : {},
    export_with:
      r.export_with && typeof r.export_with === 'object'
        ? {
            ...r.export_with,
            data: r.export_with.data !== false,
            button: r.export_with.button !== false,
          }
        : { data: true, button: true },
  };
}

function extractPresetHelperVariablesObject(presetData) {
  const container = extractRawTavernHelperContainer(presetData);
  return container.variables || {};
}

function extractPresetHelperScriptInspectItems(presetData) {
  if (!presetData || typeof presetData !== 'object') return [];
  const container = extractRawTavernHelperContainer(presetData);
  if (!container.scripts.length) return [];
  const usedIds = new Set();
  return container.scripts
    .filter((s) => s && typeof s === 'object' && !Array.isArray(s))
    .map((s, idx) => {
      const norm = normalizeSinglePresetHelperScriptNode(s, idx, usedIds);
      const isFolder = norm.type === 'folder';
      if (isFolder) {
        const children = Array.isArray(norm.scripts) ? norm.scripts : [];
        const buttonNames = [];
        let totalChars = 0;
        let totalLines = 0;
        for (const ch of children) {
          const code = String(ch.content || '');
          totalChars += code.length;
          totalLines += code ? code.split(/\r?\n/).length : 0;
          if (ch.button?.enabled !== false && Array.isArray(ch.button?.buttons)) {
            for (const b of ch.button.buttons) {
              if (b?.name) buttonNames.push(b.name);
            }
          }
        }
        const previewText = children
          .map(
            (ch, cIdx) =>
              `// [${cIdx + 1}/${children.length}] ${ch.name} (${ch.enabled !== false ? '启用' : '停用'})\n${String(ch.content || '')}`
          )
          .join('\n\n');
        return {
          id: norm.id,
          isFolder: true,
          name: norm.name,
          enabled: norm.enabled !== false,
          content: previewText,
          info: '',
          childCount: children.length,
          lineCount: totalLines,
          charCount: totalChars,
          buttonNames,
          scopeLabel: `脚本夹·${children.length}项`,
          raw: norm,
        };
      }

      const content = String(norm.content || '');
      const lineCount = content ? content.split(/\r?\n/).length : 0;
      const buttonNames =
        norm.button?.enabled !== false && Array.isArray(norm.button?.buttons)
          ? norm.button.buttons.map((b) => String(b?.name || '').trim()).filter(Boolean)
          : [];
      const btnSummary =
        buttonNames.length === 0
          ? '无按钮'
          : buttonNames.length === 1
            ? `按钮:${buttonNames[0]}`
            : `按钮:${buttonNames[0]}+${buttonNames.length - 1}`;
      return {
        id: norm.id,
        isFolder: false,
        name: norm.name,
        enabled: norm.enabled !== false,
        content,
        info: String(norm.info || ''),
        childCount: 0,
        lineCount,
        charCount: content.length,
        buttonNames,
        scopeLabel: btnSummary,
        raw: norm,
      };
    });
}

/* ============================================================================
 * 宏变量耦合链（{{setvar}} ↔ {{getvar}}）平衡解析与一键剥壳引擎
 * ========================================================================== */

function scanBalancedMacroBlocks(text) {
  const src = String(text ?? '');
  const blocks = [];
  let i = 0;
  while (i < src.length - 1) {
    if (src[i] === '{' && src[i + 1] === '{') {
      const start = i;
      let j = i + 2;
      let depth = 1;
      while (j < src.length - 1 && depth > 0) {
        if (src[j] === '{' && src[j + 1] === '{') {
          depth += 1;
          j += 2;
        } else if (src[j] === '}' && src[j + 1] === '}') {
          depth -= 1;
          j += 2;
        } else {
          j += 1;
        }
      }
      if (depth === 0) {
        blocks.push({
          start,
          end: j,
          inner: src.slice(start + 2, j - 2),
          raw: src.slice(start, j),
        });
        i = j;
        continue;
      }
    }
    i += 1;
  }
  return blocks;
}

function parseMacroVarInstruction(inner) {
  const rawInner = String(inner ?? '');
  const trimmed = rawInner.trim();
  if (!trimmed) return { kind: 'other' };
  if (trimmed.startsWith('//')) return { kind: 'comment' };
  if (trimmed.toLowerCase() === 'trim') return { kind: 'trim' };

  const firstSep = rawInner.indexOf('::');
  if (firstSep < 0) return { kind: 'other' };
  const op = rawInner.slice(0, firstSep).trim().toLowerCase();
  const afterOp = rawInner.slice(firstSep + 2);

  if (
    op === 'setvar' ||
    op === 'addvar' ||
    op === 'setglobalvar' ||
    op === 'addglobalvar'
  ) {
    const secondSep = afterOp.indexOf('::');
    const varName = (secondSep >= 0 ? afterOp.slice(0, secondSep) : afterOp).trim();
    const valBody = secondSep >= 0 ? afterOp.slice(secondSep + 2) : '';
    if (!varName) return { kind: 'other' };
    return {
      kind: 'write',
      op,
      varName,
      valBody,
      isReset: valBody.trim().length === 0,
    };
  }

  if (op === 'getvar' || op === 'getglobalvar' || op === 'var') {
    const secondSep = afterOp.indexOf('::');
    const varName = (secondSep >= 0 ? afterOp.slice(0, secondSep) : afterOp).trim();
    if (!varName) return { kind: 'other' };
    return {
      kind: 'read',
      op,
      varName,
    };
  }

  return { kind: 'other' };
}

function collectNestedReadVarsFromText(text, targetSet) {
  const blocks = scanBalancedMacroBlocks(text);
  for (const blk of blocks) {
    const parsed = parseMacroVarInstruction(blk.inner);
    if (parsed.kind === 'read') {
      targetSet.add(parsed.varName);
    } else if (parsed.kind === 'write' && parsed.valBody) {
      collectNestedReadVarsFromText(parsed.valBody, targetSet);
    } else if (blk.inner.includes('{{')) {
      collectNestedReadVarsFromText(blk.inner, targetSet);
    }
  }
}

function analyzeSinglePromptMacroUsage(content) {
  const src = String(content ?? '');
  if (!src.includes('{{')) {
    return {
      setVarsNonEmpty: [],
      resetVars: [],
      getVars: [],
      isPureSetvarWrapper: false,
      isPureResetHeader: false,
    };
  }

  const topBlocks = scanBalancedMacroBlocks(src);
  const setVarsNonEmpty = [];
  const resetVars = [];
  const getVarsSet = new Set();

  let cursor = 0;
  const outsideChunks = [];

  for (const blk of topBlocks) {
    if (blk.start > cursor) {
      outsideChunks.push(src.slice(cursor, blk.start));
    }
    cursor = blk.end;
    const parsed = parseMacroVarInstruction(blk.inner);
    if (parsed.kind === 'write') {
      if (parsed.isReset) {
        resetVars.push(parsed.varName);
      } else {
        setVarsNonEmpty.push({
          name: parsed.varName,
          body: parsed.valBody,
          op: parsed.op,
        });
        collectNestedReadVarsFromText(parsed.valBody, getVarsSet);
      }
    } else if (parsed.kind === 'read') {
      getVarsSet.add(parsed.varName);
    } else if (parsed.kind === 'trim' || parsed.kind === 'comment') {
      // 不产生直出文本
    } else {
      outsideChunks.push(blk.raw);
      if (blk.inner.includes('{{')) {
        collectNestedReadVarsFromText(blk.inner, getVarsSet);
      }
    }
  }
  if (cursor < src.length) {
    outsideChunks.push(src.slice(cursor));
  }

  const outsideLiteral = outsideChunks.join('').trim();
  const getVars = [...getVarsSet];
  const isPureSetvarWrapper =
    outsideLiteral.length === 0 && setVarsNonEmpty.length > 0 && getVars.length === 0;
  const isPureResetHeader =
    outsideLiteral.length === 0 &&
    setVarsNonEmpty.length === 0 &&
    resetVars.length > 0 &&
    getVars.length === 0;

  return {
    setVarsNonEmpty,
    resetVars,
    getVars,
    isPureSetvarWrapper,
    isPureResetHeader,
  };
}

function unwrapSetvarContent(content) {
  const src = String(content ?? '');
  if (!src.includes('{{')) return src;
  const topBlocks = scanBalancedMacroBlocks(src);
  if (topBlocks.length === 0) return src;

  let cursor = 0;
  const out = [];
  for (const blk of topBlocks) {
    if (blk.start > cursor) {
      out.push(src.slice(cursor, blk.start));
    }
    cursor = blk.end;
    const parsed = parseMacroVarInstruction(blk.inner);
    if (parsed.kind === 'write') {
      if (!parsed.isReset) {
        const cleanBody = parsed.valBody.replace(/^\r?\n/, '').replace(/\r?\n$/, '');
        out.push(cleanBody);
      }
    } else if (parsed.kind === 'trim') {
      // 剥壳后无需保留空的 {{trim}}
    } else {
      out.push(blk.raw);
    }
  }
  if (cursor < src.length) {
    out.push(src.slice(cursor));
  }
  return out.join('').replace(/^\s*\r?\n/, '').trim();
}

function analyzePresetMacroVariableGraph(promptItems) {
  const byItemId = new Map();
  const readersByVar = new Map(); // varLower -> Set<itemId>
  const writersByVar = new Map(); // varLower -> Set<itemId>
  const resetsByVar = new Map(); // varLower -> Set<itemId>

  const addSetMap = (map, key, val) => {
    const k = String(key || '').trim().toLowerCase();
    if (!k) return;
    if (!map.has(k)) map.set(k, new Set());
    map.get(k).add(val);
  };

  for (const item of promptItems || []) {
    if (!item || item.isPureMarker) continue;
    const info = analyzeSinglePromptMacroUsage(item.content);
    byItemId.set(item.identifier, info);
    for (const w of info.setVarsNonEmpty) {
      addSetMap(writersByVar, w.name, item.identifier);
    }
    for (const r of info.resetVars) {
      addSetMap(resetsByVar, r, item.identifier);
    }
    for (const g of info.getVars) {
      addSetMap(readersByVar, g, item.identifier);
    }
  }

  return { byItemId, readersByVar, writersByVar, resetsByVar };
}

function findMacroChainDiagnosisForInsert(
  pendingPromptItems,
  sourcePromptItems,
  targetPresetData
) {
  if (!Array.isArray(pendingPromptItems) || pendingPromptItems.length === 0) {
    return {
      isolatedWrapperItems: [],
      companionChainItems: [],
      unfedGateItems: [],
      suggestedEnabledWriterItems: [],
    };
  }

  const srcList = Array.isArray(sourcePromptItems) ? sourcePromptItems : [];
  const srcById = new Map(srcList.map((x) => [x.identifier, x]));
  const srcGraph = analyzePresetMacroVariableGraph(srcList);
  const tgtItems = extractPresetInspectItems(targetPresetData);
  const tgtGraph = analyzePresetMacroVariableGraph(tgtItems);

  const pendingIdSet = new Set(pendingPromptItems.map((x) => x.identifier));
  const pendingReadVarsLower = new Set();
  const pendingWriteVarsLower = new Set();

  for (const item of pendingPromptItems) {
    const info =
      srcGraph.byItemId.get(item.identifier) || analyzeSinglePromptMacroUsage(item.content);
    for (const g of info.getVars) pendingReadVarsLower.add(g.trim().toLowerCase());
    for (const w of info.setVarsNonEmpty) pendingWriteVarsLower.add(w.name.trim().toLowerCase());
  }

  const isolatedWrapperItems = [];
  const companionChainIds = new Set();

  for (const item of pendingPromptItems) {
    const info =
      srcGraph.byItemId.get(item.identifier) || analyzeSinglePromptMacroUsage(item.content);
    if (!info.isPureSetvarWrapper) continue;

    const missingVars = info.setVarsNonEmpty.filter((w) => {
      const k = w.name.trim().toLowerCase();
      return !pendingReadVarsLower.has(k) && !tgtGraph.readersByVar.has(k);
    });

    if (missingVars.length > 0) {
      isolatedWrapperItems.push({
        item,
        varNames: missingVars.map((w) => w.name),
      });
      for (const w of missingVars) {
        const k = w.name.trim().toLowerCase();
        for (const readerId of srcGraph.readersByVar.get(k) || []) {
          if (!pendingIdSet.has(readerId)) companionChainIds.add(readerId);
        }
        for (const resetId of srcGraph.resetsByVar.get(k) || []) {
          const resetInfo = srcGraph.byItemId.get(resetId);
          if (resetInfo?.isPureResetHeader && !pendingIdSet.has(resetId)) {
            companionChainIds.add(resetId);
          }
        }
      }
    }
  }

  const companionChainItems = srcList.filter((x) => companionChainIds.has(x.identifier));

  // 反向检测：用户只选了 {{getvar}} 总闸门条目，却没选它读取的 {{setvar}} 子条目
  const unfedGateItems = [];
  const suggestedWriterIds = new Set();
  for (const item of pendingPromptItems) {
    const info =
      srcGraph.byItemId.get(item.identifier) || analyzeSinglePromptMacroUsage(item.content);
    if (info.getVars.length === 0) continue;
    const missingReadVars = info.getVars.filter((vName) => {
      const k = vName.trim().toLowerCase();
      return !pendingWriteVarsLower.has(k) && !tgtGraph.writersByVar.has(k);
    });
    if (missingReadVars.length > 0) {
      unfedGateItems.push({ item, missingReadVars });
      for (const vName of missingReadVars) {
        const k = vName.trim().toLowerCase();
        for (const writerId of srcGraph.writersByVar.get(k) || []) {
          const wItem = srcById.get(writerId);
          if (wItem && wItem.enabled && !pendingIdSet.has(writerId)) {
            suggestedWriterIds.add(writerId);
          }
        }
        for (const resetId of srcGraph.resetsByVar.get(k) || []) {
          const rInfo = srcGraph.byItemId.get(resetId);
          if (rInfo?.isPureResetHeader && !pendingIdSet.has(resetId)) {
            suggestedWriterIds.add(resetId);
          }
        }
      }
    }
  }
  const suggestedEnabledWriterItems = srcList.filter((x) =>
    suggestedWriterIds.has(x.identifier)
  );

  return {
    isolatedWrapperItems,
    companionChainItems,
    unfedGateItems,
    suggestedEnabledWriterItems,
  };
}

/* ============================================================================
 * 提示词分组折叠模型（兼容 baibaiToolkit.presetPromptGroups 与视觉成对/分隔头）
 * ========================================================================== */

function extractCleanVisualGroupTitle(rawName) {
  const s = String(rawName || '').trim();
  return s
    .replace(/^[┏┗┌└╔╚╭╰]+/, '')
    .replace(/[┓┛┐┘╗╝╮╯]+$/, '')
    .replace(/^[-─━═<【〖]+/, '')
    .replace(/[-─━═>】〗]+$/, '')
    .trim() || s;
}

function isVisualOpenBracketTitle(name) {
  const s = String(name || '').trim();
  if (!s) return false;
  if (/^[┏┌╔╭]/.test(s)) return true;
  if (/开始[】〗>\-─━═]*$/u.test(s) && !s.includes('打开前置开始')) return true;
  return false;
}

function isVisualCloseBracketTitle(name) {
  const s = String(name || '').trim();
  if (!s) return false;
  if (/^[┗└╚╰]/.test(s)) return true;
  if (/结束[】〗>\-─━═]*$/u.test(s) && !s.includes('打开后置结束')) return true;
  return false;
}

function isZeroLengthVisualDividerItem(item) {
  if (!item || item.isBuiltin || item.isPureMarker) return false;
  if (item.charCount > 0) return false;
  const s = String(item.name || '').trim();
  if (!s) return false;
  if (isVisualOpenBracketTitle(s) || isVisualCloseBracketTitle(s)) return false;
  return /^(?:——|──|━━|══|--|<==|【|〖|◈|❖|✦|▼|▲)/.test(s);
}

const GENERIC_UNNAMED_GROUP_RE = /^(?:未命名分组|新建分组|默认分组|分组|柏宝组|unnamed|group)$/iu;

function normalizeExplicitGroupName(raw) {
  const s = String(raw ?? '').trim();
  return s;
}

function getLukerPresetGroups(presetData) {
  return Array.isArray(presetData?.extensions?.luker?.prompt_groups)
    ? presetData.extensions.luker.prompt_groups
    : Array.isArray(presetData?.extensions?.prompt_groups)
      ? presetData.extensions.prompt_groups
      : Array.isArray(presetData?.prompt_groups)
        ? presetData.prompt_groups
        : [];
}

function getLukerPresetGroupMemberKey(group) {
  return ['identifiers', 'promptIds', 'memberIdentifiers'].find(key => Array.isArray(group?.[key]));
}

function extractExplicitPresetGroupingState(presetData, list) {
  if (!presetData || typeof presetData !== 'object' || !Array.isArray(list) || !list.length) {
    return null;
  }
  const promptIds = list.map((x) => x.identifier);
  const validSet = new Set(promptIds);

  // 1) 柏宝箱系列结构：extensions.baibaiToolkit / baibai_toolkit / baibai / 顶层 presetPromptGroups
  const bbtCandidates = [
    { raw: presetData?.extensions?.baibaiToolkit?.presetPromptGroups, native: true },
    { raw: presetData?.extensions?.baibai_toolkit?.presetPromptGroups, native: false },
    { raw: presetData?.extensions?.baibai?.presetPromptGroups, native: false },
    { raw: presetData?.baibaiToolkit?.presetPromptGroups, native: false },
    { raw: presetData?.presetPromptGroups, native: false },
  ];

  for (const cand of bbtCandidates) {
    const ppg = cand.raw;
    if (!ppg || typeof ppg !== 'object') continue;
    const rawGroups = Array.isArray(ppg.groups)
      ? ppg.groups
      : ppg.groups && typeof ppg.groups === 'object'
        ? Object.entries(ppg.groups).map(([k, v]) =>
            v && typeof v === 'object' ? { id: k, ...v } : null
          )
        : [];
    if (!rawGroups.length) continue;

    const groupById = new Map();
    const orderedGroups = [];
    rawGroups.forEach((g, idx) => {
      if (!g || typeof g !== 'object') return;
      const gid = String(g.id ?? g.groupId ?? g.key ?? `bbt_grp_${idx}`).trim();
      if (!gid || groupById.has(gid)) return;
      const rawTitle = normalizeExplicitGroupName(
        g.name ?? g.title ?? g.label ?? g.groupName ?? g.folderName ?? ''
      );
      const grpObj = {
        id: gid,
        name: rawTitle || '未命名分组',
        hasCustomName: Boolean(rawTitle && !GENERIC_UNNAMED_GROUP_RE.test(rawTitle)),
        order: orderedGroups.length,
        collapsed: g.collapsed !== false,
        enabled: g.enabled !== false && g.disabled !== true,
        isNativeBaibai: cand.native,
        rawGroup: g,
      };
      groupById.set(gid, grpObj);
      orderedGroups.push(grpObj);
    });
    const authoritative = cand.native && ppg.starportExplicitGroups === true;
    if (!orderedGroups.length && !authoritative) continue;

    const promptsMap = {};
    const rawPrompts = ppg.prompts && typeof ppg.prompts === 'object' ? ppg.prompts : null;
    if (rawPrompts) {
      for (const [pid, meta] of Object.entries(rawPrompts)) {
        if (!validSet.has(pid)) continue;
        const gid =
          typeof meta === 'string'
            ? meta.trim()
            : String(meta?.groupId ?? meta?.group_id ?? meta?.id ?? '').trim();
        if (gid && groupById.has(gid)) {
          promptsMap[pid] = { groupId: gid };
        }
      }
    }

    // 兼容部分预设直接把条目 ID 列表或起止锚点写在 group 对象内
    for (const grpObj of authoritative ? [] : orderedGroups) {
      const g = grpObj.rawGroup;
      const directList =
        g.promptIds ?? g.identifiers ?? g.memberIdentifiers ?? g.items ?? g.prompts;
      if (Array.isArray(directList)) {
        for (const rawPid of directList) {
          const pid =
            typeof rawPid === 'string'
              ? rawPid.trim()
              : String(rawPid?.identifier ?? rawPid?.id ?? '').trim();
          if (pid && validSet.has(pid) && !promptsMap[pid]) {
            promptsMap[pid] = { groupId: grpObj.id };
          }
        }
      } else if (g.startIdentifier && g.endIdentifier) {
        const sIdx = promptIds.indexOf(String(g.startIdentifier));
        const eIdx = promptIds.indexOf(String(g.endIdentifier));
        if (sIdx >= 0 && eIdx >= 0) {
          const exclusive = String(g.mode || 'inclusive').toLowerCase() === 'exclusive';
          const from = Math.min(sIdx, eIdx) + (exclusive ? 1 : 0);
          const to = Math.max(sIdx, eIdx) - (exclusive ? 1 : 0);
          for (let k = from; k <= to; k += 1) {
            const pid = promptIds[k];
            if (pid && !promptsMap[pid]) promptsMap[pid] = { groupId: grpObj.id };
          }
        }
      }
    }

    if (authoritative || Object.keys(promptsMap).length > 0) {
      return {
        groups: orderedGroups,
        prompts: promptsMap,
        isNativeBaibai: cand.native,
        authoritative,
      };
    }
  }

  // 2) Luker / 酒馆原生提示词分组：extensions.luker.prompt_groups / extensions.prompt_groups / prompt_groups
  const lukerGroupsRaw = getLukerPresetGroups(presetData);
  if (lukerGroupsRaw.length > 0) {
    const rawMap = new Map();
    lukerGroupsRaw.forEach((g, idx) => {
      if (!g || typeof g !== 'object') return;
      const gid = String(g.id ?? `luker_grp_${idx}`).trim();
      if (gid) rawMap.set(gid, { ...g, id: gid });
    });

    const resolveHierarchicalName = (g) => {
      const chain = [];
      let cur = g;
      let guard = 0;
      while (cur && guard < 16) {
        const nm = normalizeExplicitGroupName(cur.name ?? cur.title ?? cur.label ?? '');
        if (nm) chain.unshift(nm);
        cur = cur.parentId ? rawMap.get(String(cur.parentId)) : null;
        guard += 1;
      }
      return chain.join(' / ');
    };

    const groups = [];
    const prompts = {};
    // 先遍历子组再遍历父组，确保嵌套分组优先归入最具体的子分组
    const sortedByDepthDesc = [...rawMap.values()].sort((a, b) => {
      const depthOf = (node) => {
        let d = 0;
        let c = node;
        while (c?.parentId && rawMap.has(String(c.parentId)) && d < 16) {
          d += 1;
          c = rawMap.get(String(c.parentId));
        }
        return d;
      };
      return depthOf(b) - depthOf(a);
    });

    const usedGroupIds = new Set();
    for (const g of sortedByDepthDesc) {
      const ids = g[getLukerPresetGroupMemberKey(g)] || [];
      const claimed = [];
      for (const rawPid of ids) {
        const pid = String(rawPid || '').trim();
        if (pid && validSet.has(pid) && !prompts[pid]) {
          prompts[pid] = { groupId: g.id };
          claimed.push(pid);
        }
      }
      if (claimed.length > 0) usedGroupIds.add(g.id);
    }

    if (usedGroupIds.size > 0) {
      for (const g of rawMap.values()) {
        if (!usedGroupIds.has(g.id)) continue;
        const fullTitle = resolveHierarchicalName(g);
        groups.push({
          id: g.id,
          name: fullTitle || '未命名分组',
          hasCustomName: Boolean(fullTitle && !GENERIC_UNNAMED_GROUP_RE.test(fullTitle)),
          order: groups.length,
          collapsed: g.collapsed !== false,
          enabled: g.enabled !== false && g.disabled !== true,
          isNativeBaibai: false,
        });
      }
      if (groups.length > 0) {
        return { groups, prompts, fromLuker: true };
      }
    }
  }

  // 3) 兼容 entryGrouping 结构
  const rawCompat = presetData?.extensions?.entryGrouping;
  if (rawCompat) {
    const entries = Array.isArray(rawCompat)
      ? rawCompat
      : Array.isArray(rawCompat.groups)
        ? rawCompat.groups
        : Array.isArray(rawCompat.entries)
          ? rawCompat.entries
          : Array.isArray(rawCompat.entryGroups)
            ? rawCompat.entryGroups
            : Array.isArray(rawCompat.items)
              ? rawCompat.items
              : [];
    if (entries.length > 0) {
      const assigned = new Set();
      const groups = [];
      const prompts = {};

      entries.forEach((entry, idx) => {
        if (!entry || typeof entry !== 'object') return;
        const gid = String(entry.id || `compat_grp_${idx}`);
        const rawTitle = normalizeExplicitGroupName(
          entry.name ?? entry.title ?? entry.label ?? entry.groupName ?? ''
        );
        let memberIds = [];
        if (Array.isArray(entry.memberIdentifiers || entry.identifiers || entry.promptIds)) {
          const srcArr = entry.memberIdentifiers || entry.identifiers || entry.promptIds;
          memberIds = srcArr
            .map((id) => String(id || ''))
            .filter((id) => validSet.has(id) && !assigned.has(id));
        } else if (entry.startIdentifier && entry.endIdentifier) {
          const sIdx = promptIds.indexOf(String(entry.startIdentifier));
          const eIdx = promptIds.indexOf(String(entry.endIdentifier));
          if (sIdx >= 0 && eIdx >= 0) {
            const exclusive = String(entry.mode || 'inclusive').toLowerCase() === 'exclusive';
            const from = Math.min(sIdx, eIdx) + (exclusive ? 1 : 0);
            const to = Math.max(sIdx, eIdx) - (exclusive ? 1 : 0);
            if (from <= to) {
              memberIds = promptIds.slice(from, to + 1).filter((id) => !assigned.has(id));
            }
          }
        }
        if (!memberIds.length) return;
        groups.push({
          id: gid,
          name: rawTitle || '未命名分组',
          hasCustomName: Boolean(rawTitle && !GENERIC_UNNAMED_GROUP_RE.test(rawTitle)),
          order: groups.length,
          collapsed: true,
          enabled: entry.enabled !== false,
          isNativeBaibai: false,
        });
        for (const pid of memberIds) {
          assigned.add(pid);
          prompts[pid] = { groupId: gid };
        }
      });

      if (groups.length > 0) {
        return { groups, prompts, fromCompat: true };
      }
    }
  }

  // 4) 兼容直接写在单条 prompt 上的 group / groupName / folder 字段
  const inlineGroupsByName = new Map();
  const inlineGroups = [];
  const inlinePrompts = {};
  for (const item of list) {
    const rawP = item?.raw;
    if (!rawP || typeof rawP !== 'object') continue;
    const rawInline =
      rawP.groupName ??
      rawP.group_name ??
      rawP.folder ??
      rawP.extensions?.groupName ??
      rawP.extensions?.baibaiGroup ??
      (typeof rawP.group === 'string' ? rawP.group : rawP.group?.name);
    const cleanInline = normalizeExplicitGroupName(rawInline);
    if (!cleanInline) continue;
    let grp = inlineGroupsByName.get(cleanInline);
    if (!grp) {
      grp = {
        id: `inline_grp_${inlineGroups.length}_${cleanInline}`,
        name: cleanInline,
        hasCustomName: !GENERIC_UNNAMED_GROUP_RE.test(cleanInline),
        order: inlineGroups.length,
        collapsed: true,
        enabled: true,
        isNativeBaibai: false,
      };
      inlineGroupsByName.set(cleanInline, grp);
      inlineGroups.push(grp);
    }
    inlinePrompts[item.identifier] = { groupId: grp.id };
  }
  if (inlineGroups.length > 0) {
    return { groups: inlineGroups, prompts: inlinePrompts, fromInline: true };
  }

  return null;
}

function inferFallbackTitleFromGroupItems(groupItems) {
  if (!Array.isArray(groupItems) || groupItems.length === 0) return '';
  const first = groupItems[0];
  if (!first) return '';
  if (isVisualOpenBracketTitle(first.name) || isZeroLengthVisualDividerItem(first)) {
    const cleaned = extractCleanVisualGroupTitle(first.name);
    if (cleaned && !GENERIC_UNNAMED_GROUP_RE.test(cleaned)) return cleaned;
  }
  return '';
}

function buildPresetGroupingModel(items, presetData) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) {
    return { hasGroups: false, hasExplicitGroup: false, groupCount: 0, entries: [] };
  }

  const bbt = extractExplicitPresetGroupingState(presetData, list);

  const bbtGroupById = new Map();
  if (Array.isArray(bbt?.groups)) {
    for (const g of bbt.groups) {
      if (g && g.id) {
        const cleanName = normalizeExplicitGroupName(g.name) || '未命名分组';
        bbtGroupById.set(String(g.id), {
          id: String(g.id),
          name: cleanName,
          hasCustomName:
            g.hasCustomName !== undefined
              ? Boolean(g.hasCustomName)
              : !GENERIC_UNNAMED_GROUP_RE.test(cleanName),
          enabled: g.enabled !== false,
          isNativeBaibai: Boolean(g.isNativeBaibai),
        });
      }
    }
  }
  const bbtPrompts =
    bbt?.prompts && typeof bbt.prompts === 'object' ? bbt.prompts : {};

  const assigned = new Array(list.length).fill(null);

  // 1) 优先映射 baibaiToolkit / luker.prompt_groups / entryGrouping / 行内显式分组
  list.forEach((item, idx) => {
    const rawMapVal = bbtPrompts?.[item.identifier];
    const mappedGid =
      typeof rawMapVal === 'string'
        ? rawMapVal.trim()
        : String(rawMapVal?.groupId || '').trim();
    if (mappedGid && bbtGroupById.has(mappedGid)) {
      const grp = bbtGroupById.get(mappedGid);
      assigned[idx] = {
        baseKey: `bbt:${grp.id}`,
        groupName: grp.name,
        hasCustomName: grp.hasCustomName,
        sourceGroupId: grp.id,
        groupEnabled: grp.enabled,
        isBaibaiGroup: true,
        isNativeBaibai: grp.isNativeBaibai,
      };
    }
  });

  // 2) 对未被显式分组的连续区段，智能识别 ┏…┓/┗…┛ 成对框线或零字数分隔标题
  let i = 0;
  while (!bbt?.authoritative && i < list.length) {
    if (assigned[i] || list[i].isPureMarker) {
      i += 1;
      continue;
    }
    const cur = list[i];
    if (isVisualOpenBracketTitle(cur.name)) {
      const coreTitle = extractCleanVisualGroupTitle(cur.name);
      let closeIdx = -1;
      for (let j = i + 1; j < Math.min(list.length, i + 120); j += 1) {
        if (assigned[j] || list[j].isPureMarker) break;
        if (isVisualCloseBracketTitle(list[j].name)) {
          closeIdx = j;
          break;
        }
      }
      if (closeIdx > i) {
        const gKey = `vis_pair:${i}:${coreTitle}`;
        for (let k = i; k <= closeIdx; k += 1) {
          assigned[k] = {
            baseKey: gKey,
            groupName: coreTitle,
            sourceGroupId: '',
            isBaibaiGroup: false,
          };
        }
        i = closeIdx + 1;
        continue;
      }
    }

    if (isZeroLengthVisualDividerItem(cur)) {
      const coreTitle = extractCleanVisualGroupTitle(cur.name);
      let endIdx = i;
      for (let j = i + 1; j < Math.min(list.length, i + 80); j += 1) {
        if (assigned[j] || list[j].isPureMarker || list[j].isBuiltin) break;
        if (
          isVisualOpenBracketTitle(list[j].name) ||
          isVisualCloseBracketTitle(list[j].name) ||
          isZeroLengthVisualDividerItem(list[j])
        ) {
          break;
        }
        endIdx = j;
      }
      if (endIdx > i) {
        const gKey = `vis_div:${i}:${coreTitle}`;
        for (let k = i; k <= endIdx; k += 1) {
          assigned[k] = {
            baseKey: gKey,
            groupName: coreTitle,
            sourceGroupId: '',
            isBaibaiGroup: false,
          };
        }
        i = endIdx + 1;
        continue;
      }
    }
    i += 1;
  }

  // 3) 按真实顺序聚合成连续折叠组（保持 prompt_order 顺序 100% 不变）
  const entries = [];
  const seenRunCounts = new Map();
  let groupCount = 0;

  let cursor = 0;
  while (cursor < list.length) {
    const meta = assigned[cursor];
    if (!meta) {
      entries.push({ kind: 'item', item: list[cursor] });
      cursor += 1;
      continue;
    }
    const groupItems = [list[cursor]];
    let next = cursor + 1;
    while (next < list.length && assigned[next]?.baseKey === meta.baseKey) {
      groupItems.push(list[next]);
      next += 1;
    }

    // 若自动推断的视觉分组不足 2 条，退化为普通单行避免多余嵌套
    if (!meta.isBaibaiGroup && groupItems.length < 2) {
      for (const it of groupItems) entries.push({ kind: 'item', item: it });
      cursor = next;
      continue;
    }

    const occ = (seenRunCounts.get(meta.baseKey) || 0) + 1;
    seenRunCounts.set(meta.baseKey, occ);
    const groupKey = occ === 1 ? meta.baseKey : `${meta.baseKey}#${occ}`;
    const resolvedGroupName =
      meta.isBaibaiGroup && meta.hasCustomName === false
        ? inferFallbackTitleFromGroupItems(groupItems) || meta.groupName
        : meta.groupName;
    entries.push({
      kind: 'group',
      groupKey,
      groupName: resolvedGroupName,
      sourceGroupId: meta.sourceGroupId,
      groupEnabled: meta.groupEnabled !== false,
      isBaibaiGroup: meta.isBaibaiGroup,
      isNativeBaibai: Boolean(meta.isNativeBaibai),
      items: groupItems,
    });
    groupCount += 1;
    cursor = next;
  }

  const hasExplicitGroup = entries.some((e) => e.kind === 'group' && e.isBaibaiGroup);
  return {
    hasGroups: hasExplicitGroup || groupCount >= 2 || (groupCount >= 1 && list.length >= 12),
    hasExplicitGroup,
    groupCount,
    entries,
  };
}

function resolvePromptGroupNameMapForPreset(presetData) {
  const map = new Map(); // promptIdentifier -> groupName
  const allItems = extractPresetInspectItems(presetData);
  const model = buildPresetGroupingModel(allItems, presetData);
  for (const entry of model.entries) {
    if (entry.kind === 'group' && entry.groupName) {
      for (const it of entry.items) {
        if (!it.isPureMarker) {
          map.set(it.identifier, entry.groupName);
        }
      }
    }
  }
  return map;
}

function getBaibaiGroupId(meta) {
  return (typeof meta === 'string' ? meta : String(meta?.groupId ?? meta?.group_id ?? meta?.id ?? '')).trim();
}

function planPresetGroupMove(order, movingIds, targetId, prompts) {
  const moving = order.filter((entry) => movingIds.has(String(entry?.identifier || '')));
  if (!moving.length) return order;
  const lookup = (entry) => getBaibaiGroupId(prompts[String(entry?.identifier || '')]);
  const rest = order.filter((entry) => !movingIds.has(String(entry?.identifier || '')));
  const firstMovedAt = order.findIndex((entry) => movingIds.has(String(entry?.identifier || '')));
  let insertion = firstMovedAt; // No earlier item was removed.
  if (targetId) {
    for (let idx = rest.length - 1; idx >= 0; idx--) {
      if (lookup(rest[idx]) === targetId) {
        insertion = idx + 1;
        break;
      }
    }
  }
  // Never insert between two remaining members of an unrelated group.
  const enclosing = insertion > 0 ? lookup(rest[insertion - 1]) : '';
  if (enclosing && enclosing !== targetId) {
    while (insertion < rest.length && lookup(rest[insertion]) === enclosing) insertion++;
  }
  rest.splice(insertion, 0, ...moving);
  return rest;
}

// A group drop is an order-only edit. Each order bucket keeps its own
// rows and enabled flags, rather than copying the global bucket's flags.
function movePresetGroupBlock(presetData, movingIds, anchorIds, side) {
  const movingSet = new Set(movingIds);
  const anchorSet = new Set(anchorIds);
  if (!movingSet.size || !anchorSet.size || [...anchorSet].some((id) => movingSet.has(id))) return false;
  const primary = getPrimaryOrderListFromPreset(presetData);
  const plans = [];
  for (const bucket of presetData?.prompt_order || []) {
    const order = bucket?.order;
    if (!Array.isArray(order)) continue;
    const moving = order.filter((row) => movingSet.has(String(row?.identifier || '')));
    if (!moving.length) continue;
    const rest = order.filter((row) => !movingSet.has(String(row?.identifier || '')));
    const boundary = side === 'after'
      ? rest.findLastIndex((row) => anchorSet.has(String(row?.identifier || '')))
      : rest.findIndex((row) => anchorSet.has(String(row?.identifier || '')));
    if (boundary < 0) continue;
    rest.splice(boundary + (side === 'after' ? 1 : 0), 0, ...moving);
    if (rest.some((row, i) => row !== order[i])) plans.push({ bucket, order, next: rest });
  }
  if (!plans.some((plan) => plan.order === primary)) return false;
  // Preserve inferred groups before moving their visual separators to new positions.
  const items = extractPresetInspectItems(presetData).filter((item) => item.inOrder);
  if (buildPresetGroupingModel(items, presetData).entries.some((entry) => entry.kind === 'group' && !entry.isBaibaiGroup)) {
    ensureWritableBaibaiGroupContainer(presetData);
  }
  for (const plan of plans) plan.bucket.order = plan.next;
  return true;
}

function attachPromptIdsToTargetBaibaiGroup(draftData, promptIds, groupName, groupId, keepOrder = false) {
  const cleanName = String(groupName || '').trim();
  if (!cleanName || !Array.isArray(promptIds) || !promptIds.length) return null;
  const ppg = ensureWritableBaibaiGroupContainer(draftData);
  let hitGroup = groupId
    ? ppg.groups.find((g) => String(g?.id ?? '') === groupId)
    : ppg.groups.find((g) => String(g?.name || '').trim().toLowerCase() === cleanName.toLowerCase());
  if (groupId && !hitGroup) return null;
  if (!hitGroup) {
    hitGroup = {
      id: `st_ps_grp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      order: ppg.groups.length,
      collapsed: true,
      enabled: true,
    };
    ppg.groups.push(hitGroup);
  }
  if (!keepOrder) {
    const ids = new Set(promptIds);
    for (const bucket of draftData.prompt_order || []) {
      if (Array.isArray(bucket?.order)) {
        bucket.order = planPresetGroupMove(bucket.order, ids, hitGroup.id, ppg.prompts);
      }
    }
  }
  for (const pid of promptIds) {
    const oldMeta = Object.hasOwn(ppg.prompts, pid) ? ppg.prompts[pid] : null;
    Object.defineProperty(ppg.prompts, pid, {
      value: { ...(oldMeta && typeof oldMeta === 'object' ? oldMeta : {}), groupId: hitGroup.id },
      enumerable: true, configurable: true, writable: true,
    });
  }
  return hitGroup;
}

function dropPresetItemsIntoGroup(presetData, movingIds, groupKey, position = null) {
  const ordered = extractPresetInspectItems(presetData).filter((item) => item.inOrder);
  const ids = new Set(movingIds);
  const selected = ordered.filter((item) => ids.has(item.identifier)).map((item) => item.identifier);
  const target = buildPresetGroupingModel(ordered, presetData).entries.find((entry) => entry.kind === 'group' && entry.groupKey === groupKey);
  if (!selected.length || !target?.items.some((item) => !ids.has(item.identifier))) return null;
  const grouping = getCanonicalPresetGrouping(presetData);
  const targetId = getBaibaiGroupId(grouping.prompts[target.items[0].identifier]);
  const group = grouping.groups.find((item) => item.id === targetId);
  if (!group) return null;
  if (position) {
    const { identifier, side } = position;
    if (ids.has(identifier) || !target.items.some((item) => item.identifier === identifier) ||
      (side !== 'before' && side !== 'after')) return null;
    movePresetGroupBlock(presetData, selected, [identifier], side);
  }
  // A no-op spatial move can still repair membership (the row was between
  // target rows already, but belonged to a different group).
  return attachPromptIdsToTargetBaibaiGroup(presetData, selected, group.name, targetId, Boolean(position));
}

function ensureTargetGroupsExpandedForIds(targetIds) {
  if (!state.presetDraft?.data) return;
  const idSet = new Set(
    (Array.isArray(targetIds) ? targetIds : [targetIds])
      .map((x) => String(x || '').trim())
      .filter(Boolean)
  );
  if (idSet.size === 0) return;
  const ordered = extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder);
  const model = buildPresetGroupingModel(ordered, state.presetDraft.data);
  for (const entry of model.entries) {
    if (entry.kind === 'group' && entry.items.some((it) => idSet.has(it.identifier))) {
      state.expandedPresetTargetGroupKeys.add(entry.groupKey);
    }
  }
}

function getCanonicalPresetGrouping(presetData) {
  const existing = presetData?.extensions?.baibaiToolkit?.presetPromptGroups;
  if (existing?.starportExplicitGroups === true && Array.isArray(existing.groups)) return existing;
  const all = extractPresetInspectItems(presetData);
  const explicit = extractExplicitPresetGroupingState(presetData, all);
  const groups = (explicit?.groups || []).map((group, idx) => ({
    ...group.rawGroup,
    id: group.id,
    name: group.name,
    order: idx,
    collapsed: group.collapsed !== false,
    enabled: group.enabled !== false,
  }));
  for (const group of Array.isArray(existing?.groups) ? existing.groups : []) {
    const id = String(group?.id ?? '').trim();
    if (id && !groups.some((current) => current.id === id)) groups.push({ ...group, id, order: groups.length });
  }
  const nativeMetadata = existing?.prompts || {};
  const prompts = Object.fromEntries(Object.entries(explicit?.prompts || {}).map(([id, meta]) => [
    id, { ...(nativeMetadata[id] && typeof nativeMetadata[id] === 'object' ? nativeMetadata[id] : {}), ...meta },
  ]));
  // Snapshot existing visual groups before the first write, so a later move cannot
  // make a nearby separator pull unrelated or explicitly detached entries back in.
  const ordered = all.filter((item) => item.inOrder);
  for (const entry of buildPresetGroupingModel(ordered, presetData).entries) {
    if (entry.kind !== 'group' || entry.isBaibaiGroup) continue;
    const anchor = entry.items[0]?.identifier;
    let id = `st_ps_vis_${anchor}`;
    while (groups.some((group) => group.id === id)) id += '_';
    groups.push({ id, name: entry.groupName, order: groups.length, collapsed: true, enabled: true });
    for (const item of entry.items) if (!Object.hasOwn(prompts, item.identifier)) {
      Object.defineProperty(prompts, item.identifier, { value: { groupId: id }, writable: true, configurable: true, enumerable: true });
    }
  }
  return { ...existing, version: existing?.version ?? 1, starportExplicitGroups: true, groups, prompts };
}

function ensureWritableBaibaiGroupContainer(draftData) {
  const canonical = getCanonicalPresetGrouping(draftData);
  if (!draftData.extensions || typeof draftData.extensions !== 'object') draftData.extensions = {};
  if (!draftData.extensions.baibaiToolkit || typeof draftData.extensions.baibaiToolkit !== 'object') {
    draftData.extensions.baibaiToolkit = {};
  }
  draftData.extensions.baibaiToolkit.presetPromptGroups = canonical;
  return canonical;
}

function detachPromptIdsFromTargetBaibaiGroup(draftData, promptIds) {
  const ppg = ensureWritableBaibaiGroupContainer(draftData);
  for (const pid of promptIds) {
    delete ppg.prompts[pid];
  }
}

function toggleBaibaiGroupEnabledOnDraft(draftData, groupId) {
  const ppg = ensureWritableBaibaiGroupContainer(draftData);
  const g = ppg.groups.find((x) => String(x?.id || '') === String(groupId));
  if (!g) return false;
  const next = g.enabled === false;
  g.enabled = next;
  const memberIds = new Set(
    Object.entries(ppg.prompts)
      .filter(([, meta]) => {
        const gid = typeof meta === 'string' ? meta : String(meta?.groupId || '');
        return gid === String(groupId);
      })
      .map(([pid]) => String(pid))
  );
  if (Array.isArray(draftData?.extensions?.luker?.prompt_groups)) {
    const lg = draftData.extensions.luker.prompt_groups.find(
      (x) => String(x?.id || '') === String(groupId)
    );
    if (lg) lg.enabled = next;
  }
  if (memberIds.size > 0) {
    const pureMarkerIds = new Set(
      (draftData.prompts || [])
        .filter((p) => p && isPureMarkerPrompt(p))
        .map((p) => String(p.identifier || ''))
    );
    for (const bucket of draftData.prompt_order || []) {
      if (!Array.isArray(bucket?.order)) continue;
      for (const entry of bucket.order) {
        const id = String(entry?.identifier || '');
        if (memberIds.has(id) && !pureMarkerIds.has(id)) {
          entry.enabled = next;
        }
      }
    }
  }
  return next;
}

function renameBaibaiGroupOnDraft(draftData, groupId, nextName) {
  const clean = String(nextName || '').trim();
  if (!clean) return false;
  const ppg = ensureWritableBaibaiGroupContainer(draftData);
  const g = ppg.groups.find((x) => String(x?.id || '') === String(groupId));
  let updated = false;
  if (g) {
    g.name = clean;
    updated = true;
  }
  if (Array.isArray(draftData?.extensions?.luker?.prompt_groups)) {
    const lg = draftData.extensions.luker.prompt_groups.find(
      (x) => String(x?.id || '') === String(groupId)
    );
    if (lg) {
      lg.name = clean;
      updated = true;
    }
  }
  return updated;
}

function dissolveBaibaiGroupOnDraft(draftData, groupId) {
  const ppg = ensureWritableBaibaiGroupContainer(draftData);
  const target = String(groupId || '');
  ppg.groups = ppg.groups.filter((x) => String(x?.id || '') !== target).map((g, idx) => ({ ...g, order: idx }));
  for (const [pid, meta] of Object.entries(ppg.prompts)) {
    const gid = typeof meta === 'string' ? meta : String(meta?.groupId || '');
    if (gid === target) delete ppg.prompts[pid];
  }
  if (Array.isArray(draftData?.extensions?.luker?.prompt_groups)) {
    draftData.extensions.luker.prompt_groups = draftData.extensions.luker.prompt_groups.filter(
      (x) => String(x?.id || '') !== target
    );
  }
}

function pruneOrphanBaibaiPromptGroups(presetData, removedIdsSet) {
  for (const group of getLukerPresetGroups(presetData)) {
    const key = getLukerPresetGroupMemberKey(group);
    if (key) group[key] = group[key].filter(id => !removedIdsSet.has(String(id || '').trim()));
  }

  const ppg = presetData?.extensions?.baibaiToolkit?.presetPromptGroups;
  if (!ppg || typeof ppg !== 'object') return;
  if (ppg.prompts && typeof ppg.prompts === 'object') {
    for (const rid of removedIdsSet) {
      delete ppg.prompts[rid];
    }
  }
  if (Array.isArray(ppg.groups) && ppg.prompts) {
    const referencedGroupIds = new Set(
      Object.values(ppg.prompts)
        .map((v) => String(v?.groupId || ''))
        .filter(Boolean)
    );
    ppg.groups = ppg.groups.filter(
      (g) =>
        !String(g?.id || '').startsWith('st_ps_grp_') ||
        referencedGroupIds.has(String(g.id))
    );
  }
}

function looksLikeRegexScriptObject(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  return (
    Object.hasOwn(item, 'findRegex') ||
    Object.hasOwn(item, 'scriptName') ||
    (Object.hasOwn(item, 'regex') && Object.hasOwn(item, 'replaceString'))
  );
}

function normalizeSinglePresetRegexScript(raw, fallbackIdx = 0, usedIdsSet = null) {
  // 下方返回新对象并重建可编辑数组，复用只读字符串，避免逐条复制大段美化代码。
  const r = raw && typeof raw === 'object' ? raw : {};
  let id = String(r.id || '').trim();
  if (!id || (usedIdsSet && usedIdsSet.has(id))) {
    id = `st_ps_rx_${Date.now().toString(36)}_${fallbackIdx}_${Math.random().toString(36).slice(2, 6)}`;
  }
  if (usedIdsSet) usedIdsSet.add(id);

  const scriptName = String(r.scriptName ?? r.name ?? `正则脚本_${fallbackIdx + 1}`).trim();
  const findRegex = String(r.findRegex ?? r.regex ?? '');
  const replaceString = String(r.replaceString ?? r.replace ?? '');
  const trimStrings = Array.isArray(r.trimStrings)
    ? r.trimStrings.map((s) => String(s ?? ''))
    : typeof r.trimStrings === 'string' && r.trimStrings.trim()
      ? r.trimStrings.split('\n')
      : [];
  const placement = Array.isArray(r.placement) && r.placement.length > 0
    ? r.placement.map((n) => Number(n)).filter(Number.isInteger)
    : [2];

  return {
    ...r,
    id,
    scriptName,
    findRegex,
    replaceString,
    trimStrings,
    placement,
    disabled: Boolean(r.disabled),
    markdownOnly: Boolean(r.markdownOnly),
    promptOnly: Boolean(r.promptOnly),
    runOnEdit: r.runOnEdit !== undefined ? Boolean(r.runOnEdit) : true,
    substituteRegex: Number.isFinite(Number(r.substituteRegex))
      ? Number(r.substituteRegex)
      : 0,
    minDepth:
      r.minDepth === null || r.minDepth === undefined || r.minDepth === ''
        ? null
        : Number(r.minDepth),
    maxDepth:
      r.maxDepth === null || r.maxDepth === undefined || r.maxDepth === ''
        ? null
        : Number(r.maxDepth),
  };
}

function describeRegexScopeBadge(rx) {
  const pl = Array.isArray(rx?.placement) ? rx.placement : [2];
  const parts = [];
  if (pl.includes(2)) parts.push('AI输出');
  if (pl.includes(1)) parts.push('用户输入');
  if (pl.includes(5)) parts.push('世界书');
  if (pl.includes(6)) parts.push('思维链');
  if (parts.length === 0) parts.push('AI输出');
  const stage = rx?.markdownOnly ? '仅显示' : rx?.promptOnly ? '仅提示词' : '';
  return stage ? `${parts[0]}·${stage}` : parts.join('/');
}

function extractPresetRegexInspectItems(presetData, { countsOnly = false } = {}) {
  if (!presetData || typeof presetData !== 'object') return [];
  const rawList = Array.isArray(presetData?.extensions?.regex_scripts)
    ? presetData.extensions.regex_scripts
    : Array.isArray(presetData?.regex_scripts)
      ? presetData.regex_scripts
      : [];
  const records = rawList.filter((r) => r && typeof r === 'object' && !Array.isArray(r));
  // A collapsed binding section only needs the enabled/total counts.
  if (countsOnly) return records.map((r) => ({ enabled: !r.disabled }));
  const usedIds = new Set();
  return records
    .map((r, idx) => {
      const norm = normalizeSinglePresetRegexScript(r, idx, usedIds);
      return {
        id: norm.id,
        scriptName: norm.scriptName,
        findRegex: norm.findRegex,
        replaceString: norm.replaceString,
        placement: norm.placement,
        enabled: !norm.disabled,
        markdownOnly: norm.markdownOnly,
        promptOnly: norm.promptOnly,
        scopeLabel: describeRegexScopeBadge(norm),
        raw: norm,
      };
    });
}

/**
 * 智能识别某条提示词在源预设 A 中是否有配套关联正则（按 XML 标签名与标题特征词双向匹配）
 */
function findMatchingRegexesForPromptItem(promptItem, regexItems) {
  if (!promptItem || promptItem.isPureMarker || !Array.isArray(regexItems) || regexItems.length === 0) {
    return [];
  }
  const content = String(promptItem.content || '');
  const title = stripProvenanceTitlePrefix(promptItem.name || '');

  // 1) 提取提示词正文中的自定义标签名（如 <thinking>, <details>, <summary>, <status>, <cot>, <scene>）
  const genericHtmlTags = new Set(['br', 'hr', 'div', 'span', 'b', 'i', 'u', 'p', 'a', 'ul', 'ol', 'li']);
  const tagSet = new Set();
  const tagMatches = content.matchAll(/<\/?([A-Za-z][A-Za-z0-9_-]{1,24})\b/g);
  for (const m of tagMatches) {
    const t = String(m[1] || '').toLowerCase();
    if (t && !genericHtmlTags.has(t)) tagSet.add(t);
  }

  // 2) 提取提示词标题中的 2 字以上中文核心词或 3 字母以上英文词
  const stopWords = new Set(['预设', '模块', '条目', '提示', '提示词', '指令', '规则', '通用', '全局', '轻量']);
  const titleTokens = (title.match(/[\u4e00-\u9fa5]{2,8}|[A-Za-z]{3,16}/g) || [])
    .map((t) => t.toLowerCase())
    .filter((t) => !stopWords.has(t));

  return regexItems.filter((rx) => {
    const findLower = String(rx.findRegex || '').toLowerCase();
    const rxNameLower = String(rx.scriptName || '').toLowerCase();

    for (const tag of tagSet) {
      if (findLower.includes(tag) || rxNameLower.includes(tag)) {
        return true;
      }
    }
    for (const tok of titleTokens) {
      if (tok.length >= 2 && (rxNameLower.includes(tok) || findLower.includes(tok))) {
        return true;
      }
    }
    return false;
  });
}

function extractPresetInspectItems(presetData) {
  if (!presetData || typeof presetData !== 'object') return [];
  const prompts = Array.isArray(presetData.prompts) ? presetData.prompts : [];
  const byId = new Map();
  for (const p of prompts) {
    const id = String(p?.identifier || '').trim();
    if (!id) continue;
    byId.set(id, p);
  }

  const orderArr = getPrimaryOrderListFromPreset(presetData) || [];
  const visited = new Set();
  const out = [];

  const buildItem = (p, enabledVal, inOrder) => {
    const id = String(p.identifier);
    const pureMarker = isPureMarkerPrompt(p);
    const builtin = isBuiltinSystemPrompt(p);
    const slotMeta = BUILTIN_PRESET_SLOTS[id];
    const content = String(p.content ?? '');
    const injPos = Number(p.injection_position ?? 0) === 1 ? 1 : 0;
    const injDepth = Number.isFinite(Number(p.injection_depth)) ? Number(p.injection_depth) : 4;
    const injOrder = Number.isFinite(Number(p.injection_order)) ? Number(p.injection_order) : 100;
    const role = ['system', 'user', 'assistant'].includes(String(p.role || '').toLowerCase())
      ? String(p.role).toLowerCase()
      : 'system';

    return {
      identifier: id,
      name: String(p.name || slotMeta?.label || id),
      slotLabel: slotMeta?.label || '',
      role,
      content,
      charCount: content.length,
      enabled: Boolean(enabledVal),
      inOrder,
      isPureMarker: pureMarker,
      isBuiltin: builtin,
      injectionPosition: injPos,
      injectionDepth: injDepth,
      injectionOrder: injOrder,
      forbidOverrides: Boolean(p.forbid_overrides),
      raw: p,
    };
  };

  for (const ord of orderArr) {
    const id = String(ord?.identifier || '').trim();
    if (!id || visited.has(id)) continue;
    const p = byId.get(id);
    if (!p) continue;
    visited.add(id);
    out.push(buildItem(p, ord?.enabled !== false, true));
  }

  for (const [id, p] of byId.entries()) {
    if (visited.has(id)) continue;
    visited.add(id);
    out.push(buildItem(p, p?.enabled === true, false));
  }

  return out;
}

function generateUniquePresetIdentifier(existingIdsSet, index = 0) {
  let candidate = '';
  let attempt = 0;
  do {
    const rand = Math.random().toString(36).slice(2, 7);
    candidate = `st_ps_${Date.now().toString(36)}_${index}_${rand}${attempt ? `_${attempt}` : ''}`;
    attempt += 1;
  } while (existingIdsSet.has(candidate));
  existingIdsSet.add(candidate);
  return candidate;
}

/**
 * 支持精确按目标预设任意条目 identifier 的「之前 (before) / 之后 (after)」插入，
 * 若某个角色独立顺序桶不含该自定义条目，按其在主顺序表中的最近邻居自动定位。
 */
function insertOrderEntriesRelativeToEntry(
  orderArray,
  newOrderItems,
  anchorTargetId,
  anchorPos,
  referencePrimaryOrder = []
) {
  const nextOrder = Array.isArray(orderArray) ? [...orderArray] : [];
  const existingSet = new Set(nextOrder.map((o) => String(o?.identifier || '')));
  const filtered = newOrderItems.filter((item) => !existingSet.has(item.identifier));
  if (filtered.length === 0) return nextOrder;

  if (anchorTargetId === '__TOP__') {
    nextOrder.unshift(...filtered);
    return nextOrder;
  }
  if (anchorTargetId === '__BOTTOM__' || !anchorTargetId) {
    nextOrder.push(...filtered);
    return nextOrder;
  }

  const directIdx = nextOrder.findIndex((o) => String(o?.identifier || '') === anchorTargetId);
  if (directIdx >= 0) {
    const spliceAt = anchorPos === 'after' ? directIdx + 1 : directIdx;
    nextOrder.splice(spliceAt, 0, ...filtered);
    return nextOrder;
  }

  // 在主参考桶中向后寻找第一个也存在于当前桶的邻居条目
  const refIdx = referencePrimaryOrder.findIndex(
    (o) => String(o?.identifier || '') === anchorTargetId
  );
  if (refIdx >= 0) {
    const startSearch = anchorPos === 'after' ? refIdx + 1 : refIdx;
    for (let i = startSearch; i < referencePrimaryOrder.length; i += 1) {
      const neighborId = String(referencePrimaryOrder[i]?.identifier || '');
      const hitIdx = nextOrder.findIndex((o) => String(o?.identifier || '') === neighborId);
      if (hitIdx >= 0) {
        nextOrder.splice(hitIdx, 0, ...filtered);
        return nextOrder;
      }
    }
  }

  const chatHistIdx = nextOrder.findIndex((o) => o?.identifier === 'chatHistory');
  if (chatHistIdx >= 0) {
    nextOrder.splice(chatHistIdx, 0, ...filtered);
    return nextOrder;
  }
  nextOrder.push(...filtered);
  return nextOrder;
}

/**
 * 当草稿含有尚未保存的暂存缝合项、但用户在酒馆面板中刚切换过开关或改过原条目时，
 * 将所有未在缝合台内手改过的开关、条目正文与变量无损对齐到最新宿主状态。
 */
function reconcilePresetDraftWithLiveHost() {
  const draft = state.presetDraft;
  const targetName = state.presetTargetName;
  if (!draft || !targetName || draft.baseName !== targetName) return;

  const latest = readHostOpenAiPreset(targetName);
  if (!latest) return;

  const snapPromptsMap = new Map(
    (draft.baseSnapshot?.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );
  const livePromptsMap = new Map(
    (latest.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );

  draft.data.prompts = (draft.data.prompts || []).map((dp) => {
    const id = String(dp?.identifier || '');
    if (draft.stagedMeta?.has(id)) return dp;
    const snapP = snapPromptsMap.get(id);
    const liveP = livePromptsMap.get(id);
    if (snapP && liveP && JSON.stringify(dp) === JSON.stringify(snapP)) {
      return deepClone(liveP);
    }
    return dp;
  });

  const snapPrimary = getPrimaryOrderListFromPreset(draft.baseSnapshot) || [];
  const draftPrimary = getPrimaryOrderListFromPreset(draft.data) || [];
  const livePrimary = getPrimaryOrderListFromPreset(latest) || [];
  const snapEnabledMap = new Map(
    snapPrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );
  const draftEnabledMap = new Map(
    draftPrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );
  const liveEnabledMap = new Map(
    livePrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );

  for (const bucket of draft.data.prompt_order || []) {
    if (!Array.isArray(bucket?.order)) continue;
    for (const item of bucket.order) {
      const id = String(item?.identifier || '');
      if (!id || draft.stagedMeta?.has(id)) continue;
      if (
        snapEnabledMap.has(id) &&
        draftEnabledMap.get(id) === snapEnabledMap.get(id) &&
        liveEnabledMap.has(id)
      ) {
        item.enabled = liveEnabledMap.get(id);
      }
    }
  }

  draft.baseSnapshot = deepClone(latest);
}

function resetPresetDraftFromHost(force = false) {
  const targetName = state.presetTargetName;
  if (!targetName) {
    state.presetDraft = null;
    return;
  }
  // 已有草稿时先短路，避免每次重绘都复制整份预设及内置正则。
  const reuseDraft = !force && state.presetDraft?.baseName === targetName;
  if (reuseDraft && state.presetDraft.hydrated) return;
  const hostData = readHostOpenAiPreset(targetName);
  if (reuseDraft && !hostData) return;
  if (!hostData) {
    state.presetDraft = null;
    return;
  }
  const prevBaseName = state.presetDraft?.baseName || '';
  if (prevBaseName && prevBaseName !== targetName) {
    state.managePresetSelected = null;
    state.presetTargetFind = '';
    state.presetTargetFindIdx = 0;
  }
  // readHostOpenAiPreset 已返回独立副本。
  const normalized = hostData;
  state.presetDraft = {
    targetRef: cardPresetTarget(targetName),
    baseName: targetName,
    baseSnapshot: deepClone(normalized),
    data: normalized,
    stagedMeta: new Map(),
    stagedRegexMeta: new Map(),
    stagedScriptMeta: new Map(),
    dirty: false,
    hydrated: true,
  };

  // 确保锚点条目存在于当前底板中，默认定位在 chatHistory 之前
  const orderedIds = extractPresetInspectItems(normalized)
    .filter((x) => x.inOrder)
    .map((x) => x.identifier);
  if (
    state.presetAnchorTargetId !== '__TOP__' &&
    state.presetAnchorTargetId !== '__BOTTOM__' &&
    !orderedIds.includes(state.presetAnchorTargetId)
  ) {
    if (orderedIds.includes('chatHistory')) {
      state.presetAnchorTargetId = 'chatHistory';
      state.presetAnchorPos = 'before';
    } else {
      state.presetAnchorTargetId = orderedIds[orderedIds.length - 1] || '__BOTTOM__';
      state.presetAnchorPos = 'after';
    }
  }
}

function insertModulesIntoPresetDraft(
  modulesToInsert,
  {
    sourceName = '外部素材',
    sourceKind = 'preset',
    groupNameMap = null,
    syncPromptGroups = false,
  } = {}
) {
  resetPresetDraftFromHost(false);
  if (!state.presetDraft || !Array.isArray(modulesToInsert) || modulesToInsert.length === 0) {
    return [];
  }

  const draftData = state.presetDraft.data;
  const referencePrimaryOrder = deepClone(getPrimaryOrderListFromPreset(draftData) || []);
  const existingIds = new Set(
    draftData.prompts.map((p) => String(p?.identifier || '')).filter(Boolean)
  );

  const createdIds = [];
  const orderEntries = [];
  const newIdsByGroupName = new Map();
  const cleanSource = String(sourceName || '外部素材').trim();

  modulesToInsert.forEach((mod, idx) => {
    const newId = generateUniquePresetIdentifier(existingIds, idx);
    const rawTitle = String(mod.name || mod.identifier || `模块_${idx + 1}`).trim();
    const prefix = state.presetAddSourcePrefix && cleanSource ? `[${cleanSource}] ` : '';
    const finalName = rawTitle.startsWith(`[${cleanSource}]`) ? rawTitle : `${prefix}${rawTitle}`;
    const role = ['system', 'user', 'assistant'].includes(String(mod.role || '').toLowerCase())
      ? String(mod.role).toLowerCase()
      : 'system';
    const injPos = Number(mod.injectionPosition ?? mod.injection_position ?? 0) === 1 ? 1 : 0;
    const injDepth = Number.isFinite(Number(mod.injectionDepth ?? mod.injection_depth))
      ? Number(mod.injectionDepth ?? mod.injection_depth)
      : 4;
    const injOrder = Number.isFinite(Number(mod.injectionOrder ?? mod.injection_order))
      ? Number(mod.injectionOrder ?? mod.injection_order)
      : 100;

    draftData.prompts.push({
      identifier: newId,
      name: finalName,
      system_prompt: false,
      marker: false,
      role,
      content: String(mod.content ?? ''),
      injection_position: injPos,
      injection_depth: injDepth,
      injection_order: injOrder,
      injection_trigger: Array.isArray(mod.raw?.injection_trigger)
        ? deepClone(mod.raw.injection_trigger)
        : [],
      forbid_overrides: Boolean(mod.forbidOverrides ?? mod.raw?.forbid_overrides ?? false),
    });

    const enabled = state.presetDefaultEnable ? true : Boolean(mod.enabled);
    orderEntries.push({ identifier: newId, enabled });
    createdIds.push(newId);
    state.presetDraft.stagedMeta.set(newId, {
      sourceName: cleanSource,
      sourceKind,
      sourceItemId: String(mod.identifier || ''),
      name: finalName,
    });

    if (syncPromptGroups && groupNameMap && typeof groupNameMap.get === 'function') {
      const origId = String(mod.identifier || '');
      const grpName = origId ? groupNameMap.get(origId) : '';
      if (grpName) {
        if (!newIdsByGroupName.has(grpName)) newIdsByGroupName.set(grpName, []);
        newIdsByGroupName.get(grpName).push(newId);
      }
    }
  });

  for (const [grpName, pids] of newIdsByGroupName.entries()) {
    attachPromptIdsToTargetBaibaiGroup(draftData, pids, grpName);
  }

  draftData.prompt_order = draftData.prompt_order.map((bucket) => ({
    ...bucket,
    order: insertOrderEntriesRelativeToEntry(
      bucket?.order || [],
      deepClone(orderEntries),
      state.presetAnchorTargetId,
      state.presetAnchorPos,
      referencePrimaryOrder
    ),
  }));

  // 连续点击缝入时，让蓝色插入线自动顺移到刚插入末尾项之后，保持正序追加
  if (createdIds.length > 0) {
    state.presetAnchorTargetId = createdIds[createdIds.length - 1];
    state.presetAnchorPos = 'after';
  }

  state.presetDraft.dirty = true;
  return createdIds;
}

function applyNewPrimaryOrderToAllPresetBuckets(draftData, nextPrimaryOrder) {
  const rankMap = new Map(
    nextPrimaryOrder.map((o, idx) => [String(o?.identifier || ''), idx])
  );
  const enabledMap = new Map(
    nextPrimaryOrder.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );
  for (const bucket of draftData.prompt_order || []) {
    if (!Array.isArray(bucket?.order)) continue;
    if (Number(bucket.character_id) === 100001) {
      bucket.order = deepClone(nextPrimaryOrder);
    } else {
      bucket.order = [...bucket.order]
        .map((item) => {
          const id = String(item?.identifier || '');
          return enabledMap.has(id)
            ? { ...item, enabled: enabledMap.get(id) }
            : item;
        })
        .sort((a, b) => {
          const ra = rankMap.get(String(a?.identifier || ''));
          const rb = rankMap.get(String(b?.identifier || ''));
          if (ra === undefined && rb === undefined) return 0;
          if (ra === undefined) return 1;
          if (rb === undefined) return -1;
          return ra - rb;
        });
    }
  }
}

function reorderPresetDraftItemsRelative(sourceIds, targetId, pos = 'before') {
  if (!state.presetDraft || !targetId) return [];
  const rawIds = Array.isArray(sourceIds) ? sourceIds : [sourceIds];
  const moveSet = new Set(rawIds.map((x) => String(x || '')).filter(Boolean));
  if (moveSet.size === 0) return [];
  if (moveSet.size === 1 && moveSet.has(String(targetId))) return [];

  const draftData = state.presetDraft.data;
  const primary = deepClone(getPrimaryOrderListFromPreset(draftData) || []);
  const moving = primary.filter((o) => moveSet.has(String(o?.identifier || '')));
  if (moving.length === 0) return [];
  const rest = primary.filter((o) => !moveSet.has(String(o?.identifier || '')));

  if (targetId === '__TOP__') {
    rest.unshift(...moving);
  } else if (targetId === '__BOTTOM__') {
    rest.push(...moving);
  } else {
    const tIdx = rest.findIndex((o) => String(o?.identifier || '') === String(targetId));
    if (tIdx >= 0) {
      rest.splice(pos === 'after' ? tIdx + 1 : tIdx, 0, ...moving);
    } else {
      rest.push(...moving);
    }
  }

  applyNewPrimaryOrderToAllPresetBuckets(draftData, rest);
  state.presetDraft.dirty = true;
  return moving.map((o) => String(o.identifier));
}

function movePresetDraftItemsToRow(sourceIds, targetOneBasedRow) {
  if (!state.presetDraft) return [];
  const rawIds = Array.isArray(sourceIds) ? sourceIds : [sourceIds];
  const moveSet = new Set(rawIds.map((x) => String(x || '')).filter(Boolean));
  if (moveSet.size === 0) return [];

  const draftData = state.presetDraft.data;
  const primary = deepClone(getPrimaryOrderListFromPreset(draftData) || []);
  const moving = primary.filter((o) => moveSet.has(String(o?.identifier || '')));
  if (moving.length === 0) return [];
  const rest = primary.filter((o) => !moveSet.has(String(o?.identifier || '')));

  const desiredRow = Math.max(1, Math.trunc(Number(targetOneBasedRow) || 1));
  const spliceIdx = Math.max(0, Math.min(rest.length, desiredRow - 1));
  rest.splice(spliceIdx, 0, ...moving);

  applyNewPrimaryOrderToAllPresetBuckets(draftData, rest);
  state.presetDraft.dirty = true;
  return moving.map((o) => String(o.identifier));
}

function batchSetPresetDraftEntriesEnabled(itemIds, enabledVal) {
  if (!state.presetDraft || !Array.isArray(itemIds) || itemIds.length === 0) return 0;
  const idSet = new Set(itemIds.map((x) => String(x || '')).filter(Boolean));
  let changed = 0;
  for (const bucket of state.presetDraft.data.prompt_order || []) {
    if (!Array.isArray(bucket?.order)) continue;
    for (const entry of bucket.order) {
      const id = String(entry?.identifier || '');
      if (idSet.has(id) && Boolean(entry.enabled) !== Boolean(enabledVal)) {
        entry.enabled = Boolean(enabledVal);
        changed += 1;
      }
    }
  }
  if (changed > 0) state.presetDraft.dirty = true;
  return idSet.size;
}

function reorderPresetDraftEntry(sourceId, targetId, pos = 'before') {
  reorderPresetDraftItemsRelative([sourceId], targetId, pos);
}

function stepPresetItemInGroupedOrder(presetData, itemId, direction) {
  if (direction !== 'up' && direction !== 'down') return false;
  const ordered = extractPresetInspectItems(presetData).filter((item) => item.inOrder);
  const index = ordered.findIndex((item) => item.identifier === itemId);
  const neighbor = ordered[index + (direction === 'up' ? -1 : 1)];
  if (index < 0 || !neighbor) return false;
  const groups = buildPresetGroupingModel(ordered, presetData).entries.filter((entry) => entry.kind === 'group');
  const source = groups.find((entry) => entry.items.some((item) => item.identifier === itemId));
  const target = groups.find((entry) => entry.items.some((item) => item.identifier === neighbor.identifier));
  const side = direction === 'up' ? 'before' : 'after';
  if (target && target.groupKey !== source?.groupKey) {
    return Boolean(dropPresetItemsIntoGroup(presetData, [itemId], target.groupKey, { identifier: neighbor.identifier, side }));
  }
  const moved = movePresetGroupBlock(presetData, [itemId], [neighbor.identifier], side);
  if (moved && source && !target) detachPromptIdsFromTargetBaibaiGroup(presetData, [itemId]);
  return moved;
}

function stepMovePresetDraftEntry(itemId, direction) {
  if (!state.presetDraft || !itemId) return;
  const draftData = state.presetDraft.data;
  if (state.workspaceView === 'manage' && state.presetTargetGroupMode !== 'flat' &&
      state.managePresetFilter === 'all_ordered' && !state.manageSearch.trim()) {
    if (stepPresetItemInGroupedOrder(draftData, itemId, direction)) {
      state.presetDraft.dirty = true;
      ensureTargetGroupsExpandedForIds([itemId]);
    }
    return;
  }
  for (const bucket of draftData.prompt_order) {
    if (!Array.isArray(bucket?.order)) continue;
    const idx = bucket.order.findIndex((o) => String(o?.identifier || '') === itemId);
    if (idx < 0) continue;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= bucket.order.length) continue;
    const tmp = bucket.order[idx];
    bucket.order[idx] = bucket.order[swapIdx];
    bucket.order[swapIdx] = tmp;
  }
  state.presetDraft.dirty = true;
  ensureTargetGroupsExpandedForIds([itemId]);
}

function togglePresetDraftEntryEnabled(itemId) {
  if (!state.presetDraft || !itemId) return;
  const primary = getPrimaryOrderListFromPreset(state.presetDraft.data) || [];
  const cur = primary.find((o) => String(o?.identifier || '') === itemId);
  const nextVal = cur ? !cur.enabled : true;

  for (const bucket of state.presetDraft.data.prompt_order) {
    if (!Array.isArray(bucket?.order)) continue;
    const entry = bucket.order.find((o) => String(o?.identifier || '') === itemId);
    if (entry) entry.enabled = nextVal;
    else bucket.order.push({ identifier: itemId, enabled: nextVal });
  }
  state.presetDraft.dirty = true;
}

function createPresetDraftPromptId(draftData) {
  const existingIds = new Set((draftData.prompts || []).map((p) => String(p?.identifier || '')));
  for (const bucket of draftData.prompt_order || []) {
    if (Array.isArray(bucket?.order)) {
      for (const row of bucket.order) existingIds.add(String(row?.identifier || ''));
    }
  }
  const grouping = draftData.extensions?.baibaiToolkit?.presetPromptGroups;
  for (const id of Object.keys(grouping?.prompts || {})) existingIds.add(id);
  const stem = `custom_prompt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  let id = stem;
  for (let suffix = 1; existingIds.has(id); suffix++) id = `${stem}_${suffix}`;
  return id;
}

function duplicatePresetDraftPrompt(draftData, sourceId) {
  const prompts = draftData?.prompts;
  if (!Array.isArray(prompts) || !sourceId) return null;
  const index = prompts.findIndex((prompt) => prompt?.identifier === sourceId);
  const source = prompts[index];
  if (!source || isBuiltinSystemPrompt(source)) return null;

  const id = createPresetDraftPromptId(draftData);
  const grouping = getCanonicalPresetGrouping(draftData);
  const metadata = Object.hasOwn(grouping.prompts || {}, sourceId) ? grouping.prompts[sourceId] : null;
  // Resolve membership before copying; this also preserves inferred separator groups.
  if (metadata) {
    const writable = ensureWritableBaibaiGroupContainer(draftData);
    writable.prompts[id] = deepClone(metadata);
  }
  for (const group of getLukerPresetGroups(draftData)) {
    const key = getLukerPresetGroupMemberKey(group);
    const members = key && group[key];
    const at = members ? members.findIndex(member => String(member || '').trim() === sourceId) : -1;
    if (at >= 0) members.splice(at + 1, 0, id);
  }
  prompts.splice(index + 1, 0, { ...deepClone(source), identifier: id });
  for (const bucket of draftData.prompt_order || []) {
    if (!Array.isArray(bucket?.order)) continue;
    const at = bucket.order.findIndex((row) => row?.identifier === sourceId);
    if (at >= 0) bucket.order.splice(at + 1, 0, { ...deepClone(bucket.order[at]), identifier: id });
  }
  return id;
}

function addNewPresetDraftEntry() {
  if (!state.presetDraft) resetPresetDraftFromHost(true);
  if (!state.presetDraft) return null;
  const draftData = state.presetDraft.data;
  if (!Array.isArray(draftData.prompts)) draftData.prompts = [];

  const newId = createPresetDraftPromptId(draftData);

  draftData.prompts.push({
    identifier: newId,
    name: '新建提示词条目',
    system_prompt: false,
    marker: false,
    role: 'system',
    content: '',
    injection_position: 0,
    injection_depth: 4,
    injection_order: 100,
    forbid_overrides: false,
  });

  for (const bucket of draftData.prompt_order || []) {
    if (Array.isArray(bucket?.order)) {
      bucket.order.unshift({ identifier: newId, enabled: true });
    }
  }

  state.presetDraft.dirty = true;
  state.expandedTargetPresetIds.add(newId);
  state.justInsertedPresetIds.clear();
  state.justInsertedPresetIds.add(newId);
  return newId;
}

function batchDeletePresetDraftEntries(itemIds) {
  if (!state.presetDraft || !Array.isArray(itemIds) || itemIds.length === 0) {
    return { deletedCount: 0, skippedCount: 0 };
  }
  const draftData = state.presetDraft.data;
  const promptById = new Map(
    (draftData.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );
  const deletableSet = new Set();
  let skippedCount = 0;

  for (const rawId of itemIds) {
    const id = String(rawId || '');
    if (!id) continue;
    const p = promptById.get(id);
    if (!p || isBuiltinSystemPrompt(p)) {
      skippedCount += 1;
      continue;
    }
    deletableSet.add(id);
  }

  if (deletableSet.size === 0) {
    return { deletedCount: 0, skippedCount };
  }

  draftData.prompts = (draftData.prompts || []).filter(
    (p) => !deletableSet.has(String(p?.identifier || ''))
  );
  for (const bucket of draftData.prompt_order || []) {
    if (Array.isArray(bucket?.order)) {
      bucket.order = bucket.order.filter(
        (o) => !deletableSet.has(String(o?.identifier || ''))
      );
    }
  }
  pruneOrphanBaibaiPromptGroups(draftData, deletableSet);

  for (const id of deletableSet) {
    state.presetDraft.stagedMeta.delete(id);
    state.expandedTargetPresetIds.delete(id);
    state.justInsertedPresetIds.delete(id);
    state.manageSelectedPresetIds.delete(id);
  }
  if (deletableSet.has(state.presetAnchorTargetId)) {
    state.presetAnchorTargetId = 'chatHistory';
    state.presetAnchorPos = 'before';
  }
  state.presetDraft.dirty = true;
  return { deletedCount: deletableSet.size, skippedCount };
}

function deletePresetDraftEntry(itemId) {
  if (!state.presetDraft || !itemId) return;
  const draftData = state.presetDraft.data;
  const target = draftData.prompts.find((p) => String(p?.identifier || '') === itemId);
  if (!target || isBuiltinSystemPrompt(target)) return;

  const primaryBefore = getPrimaryOrderListFromPreset(draftData) || [];
  const removedIdx = primaryBefore.findIndex((o) => String(o?.identifier || '') === itemId);
  const prevAnchorId = removedIdx > 0 ? String(primaryBefore[removedIdx - 1]?.identifier || '') : '';

  draftData.prompts = draftData.prompts.filter((p) => String(p?.identifier || '') !== itemId);
  for (const bucket of draftData.prompt_order) {
    if (Array.isArray(bucket?.order)) {
      bucket.order = bucket.order.filter((o) => String(o?.identifier || '') !== itemId);
    }
  }
  pruneOrphanBaibaiPromptGroups(draftData, new Set([String(itemId)]));
  state.presetDraft.stagedMeta.delete(itemId);
  state.expandedTargetPresetIds.delete(itemId);
  if (state.managePresetSelected?.type === 'entry' && state.managePresetSelected.id === itemId) {
    state.managePresetSelected = null;
  }
  if (state.presetAnchorTargetId === itemId) {
    if (prevAnchorId) {
      state.presetAnchorTargetId = prevAnchorId;
      state.presetAnchorPos = 'after';
    } else {
      state.presetAnchorTargetId = '__TOP__';
      state.presetAnchorPos = 'before';
    }
  }
  state.presetDraft.dirty = true;
}

function insertRegexScriptsIntoPresetDraft(
  regexItemsToInsert,
  { sourceName = '外部预设', sourceKind = 'preset_regex' } = {}
) {
  resetPresetDraftFromHost(false);
  if (!state.presetDraft || !Array.isArray(regexItemsToInsert) || regexItemsToInsert.length === 0) {
    return [];
  }

  const draft = state.presetDraft;
  if (!draft.data.extensions || typeof draft.data.extensions !== 'object') {
    draft.data.extensions = {};
  }
  if (!Array.isArray(draft.data.extensions.regex_scripts)) {
    draft.data.extensions.regex_scripts = [];
  }

  const list = draft.data.extensions.regex_scripts;
  const usedIds = new Set(list.map((r) => String(r?.id || '')).filter(Boolean));
  const cleanSource = String(sourceName || '外部预设').trim();
  const createdRegexIds = [];

  regexItemsToInsert.forEach((rxItem, idx) => {
    const rawRx = deepClone(rxItem.raw || rxItem);
    const baseName = String(rawRx.scriptName || rxItem.scriptName || `正则_${idx + 1}`).trim();
    const prefix = state.presetAddSourcePrefix && cleanSource ? `[${cleanSource}] ` : '';
    const finalScriptName = baseName.startsWith(`[${cleanSource}]`)
      ? baseName
      : `${prefix}${baseName}`;

    // 若目标预设 B 中已有同名且同表达式的正则，则原地更新避免重复堆叠
    const existingHit = list.find(
      (r) =>
        stripProvenanceTitlePrefix(r?.scriptName).toLowerCase() ===
          stripProvenanceTitlePrefix(baseName).toLowerCase() &&
        String(r?.findRegex || '') === String(rawRx.findRegex || '')
    );

    if (existingHit) {
      const keepId = String(existingHit.id);
      const updated = normalizeSinglePresetRegexScript(
        { ...rawRx, id: keepId, scriptName: finalScriptName },
        idx
      );
      Object.assign(existingHit, updated);
      createdRegexIds.push(keepId);
      draft.stagedRegexMeta.set(keepId, {
        sourceName: cleanSource,
        sourceKind,
        name: finalScriptName,
      });
      return;
    }

    const freshRx = normalizeSinglePresetRegexScript(
      { ...rawRx, id: '', scriptName: finalScriptName },
      list.length + idx,
      usedIds
    );
    list.push(freshRx);
    createdRegexIds.push(freshRx.id);
    draft.stagedRegexMeta.set(freshRx.id, {
      sourceName: cleanSource,
      sourceKind,
      name: finalScriptName,
    });
  });

  if (createdRegexIds.length > 0) {
    draft.dirty = true;
  }
  return createdRegexIds;
}

function stepMovePresetDraftRegex(regexId, direction) {
  if (!state.presetDraft || !regexId) return;
  const list = state.presetDraft.data?.extensions?.regex_scripts;
  if (!Array.isArray(list)) return;
  const idx = list.findIndex((r) => String(r?.id || '') === String(regexId));
  if (idx < 0) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= list.length) return;
  const tmp = list[idx];
  list[idx] = list[swapIdx];
  list[swapIdx] = tmp;
  state.presetDraft.dirty = true;
}

function togglePresetDraftRegexEnabled(regexId) {
  if (!state.presetDraft || !regexId) return;
  const list = state.presetDraft.data?.extensions?.regex_scripts;
  if (!Array.isArray(list)) return;
  const target = list.find((r) => String(r?.id || '') === String(regexId));
  if (!target) return;
  target.disabled = !target.disabled;
  state.presetDraft.dirty = true;
}

function deletePresetDraftRegex(regexId) {
  if (!state.presetDraft || !regexId) return;
  const idStr = String(regexId);
  const list = state.presetDraft.data?.extensions?.regex_scripts;
  if (Array.isArray(list)) {
    state.presetDraft.data.extensions.regex_scripts = list.filter(
      (r) => String(r?.id || '') !== idStr
    );
  }
  state.presetDraft.stagedRegexMeta?.delete(idStr);
  state.expandedTargetRegexIds.delete(idStr);
  state.justInsertedRegexIds.delete(idStr);
  state.presetDraft.dirty = true;
}

function collectAllHelperScriptTreeIds(scriptNodes) {
  const used = new Set();
  for (const node of scriptNodes || []) {
    if (!node || typeof node !== 'object') continue;
    if (node.id) used.add(String(node.id));
    const children = Array.isArray(node.scripts)
      ? node.scripts
      : Array.isArray(node.value)
        ? node.value
        : [];
    for (const ch of children) {
      if (ch?.id) used.add(String(ch.id));
    }
  }
  return used;
}

function insertHelperScriptsIntoPresetDraft(
  scriptItemsToInsert,
  {
    sourceName = '外部预设',
    sourceKind = 'preset_script',
    sourceVariables = null,
    syncVariables = false,
  } = {}
) {
  resetPresetDraftFromHost(false);
  if (
    !state.presetDraft ||
    !Array.isArray(scriptItemsToInsert) ||
    scriptItemsToInsert.length === 0
  ) {
    return [];
  }

  const draft = state.presetDraft;
  if (!draft.data.extensions || typeof draft.data.extensions !== 'object') {
    draft.data.extensions = {};
  }
  if (!draft.stagedScriptMeta) {
    draft.stagedScriptMeta = new Map();
  }

  const baseContainer = extractRawTavernHelperContainer(draft.data);
  const scriptsList = deepClone(baseContainer.scripts || []);
  const variablesObj = deepClone(baseContainer.variables || {});
  const usedIds = collectAllHelperScriptTreeIds(scriptsList);
  const cleanSource = String(sourceName || '外部预设').trim();
  const createdScriptIds = [];
  const addedVarKeys = [];

  if (syncVariables && sourceVariables && typeof sourceVariables === 'object') {
    for (const [vk, vv] of Object.entries(sourceVariables)) {
      if (!Object.hasOwn(variablesObj, vk)) {
        variablesObj[vk] = deepClone(vv);
        addedVarKeys.push(vk);
      }
    }
  }

  scriptItemsToInsert.forEach((scItem, idx) => {
    const rawSc = deepClone(scItem.raw || scItem);
    const baseName = String(rawSc.name || scItem.name || `助手脚本_${idx + 1}`).trim();
    const prefix = state.presetAddSourcePrefix && cleanSource ? `[${cleanSource}] ` : '';
    const finalName = baseName.startsWith(`[${cleanSource}]`)
      ? baseName
      : `${prefix}${baseName}`;

    // 若目标预设 B 已有同名且同类型的脚本节点，原地更新避免重复挂载两份相同悬浮窗/按钮
    const existingIdx = scriptsList.findIndex(
      (s) =>
        (s?.type || 'script') === (rawSc.type || 'script') &&
        stripProvenanceTitlePrefix(s?.name).toLowerCase() ===
          stripProvenanceTitlePrefix(baseName).toLowerCase()
    );

    if (existingIdx >= 0) {
      const keepId = String(scriptsList[existingIdx].id || '');
      usedIds.delete(keepId);
      const updated = normalizeSinglePresetHelperScriptNode(
        { ...rawSc, id: keepId, name: finalName },
        idx,
        usedIds
      );
      scriptsList[existingIdx] = updated;
      createdScriptIds.push(updated.id);
      draft.stagedScriptMeta.set(updated.id, {
        sourceName: cleanSource,
        sourceKind,
        name: finalName,
        addedVarKeys: idx === 0 ? addedVarKeys : [],
      });
      return;
    }

    // 分配全新不冲突的脚本及子脚本 ID
    const strippedIdsRaw = deepClone(rawSc);
    strippedIdsRaw.id = '';
    if (Array.isArray(strippedIdsRaw.scripts)) {
      strippedIdsRaw.scripts = strippedIdsRaw.scripts.map((c) => ({ ...c, id: '' }));
    }
    if (Array.isArray(strippedIdsRaw.value)) {
      strippedIdsRaw.value = strippedIdsRaw.value.map((c) => ({ ...c, id: '' }));
    }
    const freshNode = normalizeSinglePresetHelperScriptNode(
      { ...strippedIdsRaw, name: finalName },
      scriptsList.length + idx,
      usedIds
    );
    scriptsList.push(freshNode);
    createdScriptIds.push(freshNode.id);
    draft.stagedScriptMeta.set(freshNode.id, {
      sourceName: cleanSource,
      sourceKind,
      name: finalName,
      addedVarKeys: idx === 0 ? addedVarKeys : [],
    });
  });

  writeBackTavernHelperContainer(draft.data.extensions, {
    scripts: scriptsList,
    variables: variablesObj,
    baseContainer: { ...baseContainer, present: true },
  });

  if (createdScriptIds.length > 0) {
    draft.dirty = true;
  }
  return createdScriptIds;
}

function stepMovePresetDraftScript(scriptId, direction) {
  if (!state.presetDraft || !scriptId) return;
  const container = extractRawTavernHelperContainer(state.presetDraft.data);
  const list = container.scripts;
  if (!Array.isArray(list) || list.length < 2) return;
  const idx = list.findIndex((s) => String(s?.id || '') === String(scriptId));
  if (idx < 0) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= list.length) return;
  const tmp = list[idx];
  list[idx] = list[swapIdx];
  list[swapIdx] = tmp;
  writeBackTavernHelperContainer(state.presetDraft.data.extensions, {
    scripts: list,
    variables: container.variables,
    baseContainer: container,
  });
  state.presetDraft.dirty = true;
}

function togglePresetDraftScriptEnabled(scriptId) {
  if (!state.presetDraft || !scriptId) return;
  const container = extractRawTavernHelperContainer(state.presetDraft.data);
  const list = container.scripts;
  const target = list.find((s) => String(s?.id || '') === String(scriptId));
  if (!target) return;
  target.enabled = !(target.enabled !== false);
  writeBackTavernHelperContainer(state.presetDraft.data.extensions, {
    scripts: list,
    variables: container.variables,
    baseContainer: container,
  });
  state.presetDraft.dirty = true;
}

function updatePresetDraftScriptField(scriptId, field, value) {
  if (!state.presetDraft || !scriptId) return;
  const container = extractRawTavernHelperContainer(state.presetDraft.data);
  const list = container.scripts;
  const target = list.find((s) => String(s?.id || '') === String(scriptId));
  if (!target) return;
  if (field === 'name') {
    target.name = String(value ?? '');
  } else if (field === 'content' && target.type !== 'folder') {
    target.content = String(value ?? '');
  }
  writeBackTavernHelperContainer(state.presetDraft.data.extensions, {
    scripts: list,
    variables: container.variables,
    baseContainer: container,
  });
  state.presetDraft.dirty = true;
}

function deletePresetDraftScript(scriptId) {
  if (!state.presetDraft || !scriptId) return;
  const idStr = String(scriptId);
  const stagedInfo = state.presetDraft.stagedScriptMeta?.get(idStr);
  const container = extractRawTavernHelperContainer(state.presetDraft.data);
  const nextScripts = container.scripts.filter((s) => String(s?.id || '') !== idStr);
  const nextVars = deepClone(container.variables || {});
  if (Array.isArray(stagedInfo?.addedVarKeys)) {
    for (const vk of stagedInfo.addedVarKeys) {
      delete nextVars[vk];
    }
  }
  const hadTh = extractRawTavernHelperContainer(state.presetDraft.baseSnapshot).present;
  if (!hadTh && nextScripts.length === 0 && Object.keys(nextVars).length === 0) {
    delete state.presetDraft.data.extensions?.tavern_helper;
  } else {
    writeBackTavernHelperContainer(state.presetDraft.data.extensions, {
      scripts: nextScripts,
      variables: nextVars,
      baseContainer: container,
    });
  }
  state.presetDraft.stagedScriptMeta?.delete(idStr);
  state.expandedTargetScriptIds.delete(idStr);
  state.justInsertedScriptIds.delete(idStr);
  state.presetDraft.dirty = true;
}

function unstitchBatchFromPresetData(
  presetData,
  itemIdsToRemove,
  regexIdsToRemove = [],
  scriptIdsToRemove = [],
  varKeysToRemove = []
) {
  const removeSet = new Set((itemIdsToRemove || []).map((x) => String(x || '')).filter(Boolean));
  const removeRxSet = new Set((regexIdsToRemove || []).map((x) => String(x || '')).filter(Boolean));
  const removeScSet = new Set((scriptIdsToRemove || []).map((x) => String(x || '')).filter(Boolean));
  const nextPreset = ensureValidOpenAiPresetStructure(deepClone(presetData || {}));
  const beforePromptCount = nextPreset.prompts.length;
  const beforeRxCount = (nextPreset.extensions?.regex_scripts || []).length;
  const thBefore = extractRawTavernHelperContainer(nextPreset);
  const beforeScCount = thBefore.scripts.length;

  nextPreset.prompts = nextPreset.prompts.filter(
    (p) => !removeSet.has(String(p?.identifier || ''))
  );
  nextPreset.prompt_order = nextPreset.prompt_order.map((bucket) => ({
    ...bucket,
    order: Array.isArray(bucket?.order)
      ? bucket.order.filter((o) => !removeSet.has(String(o?.identifier || '')))
      : [],
  }));
  if (removeSet.size > 0) {
    pruneOrphanBaibaiPromptGroups(nextPreset, removeSet);
  }

  if (Array.isArray(nextPreset.extensions?.regex_scripts) && removeRxSet.size > 0) {
    nextPreset.extensions.regex_scripts = nextPreset.extensions.regex_scripts.filter(
      (r) => !removeRxSet.has(String(r?.id || ''))
    );
  }

  let removedScCount = 0;
  if (thBefore.present && (removeScSet.size > 0 || (varKeysToRemove && varKeysToRemove.length > 0))) {
    const nextScripts = thBefore.scripts.filter(
      (s) => !removeScSet.has(String(s?.id || ''))
    );
    removedScCount = beforeScCount - nextScripts.length;
    const nextVars = deepClone(thBefore.variables || {});
    for (const vk of varKeysToRemove || []) {
      delete nextVars[vk];
    }
    writeBackTavernHelperContainer(nextPreset.extensions, {
      scripts: nextScripts,
      variables: nextVars,
      baseContainer: thBefore,
    });
  }

  const removedPromptCount = beforePromptCount - nextPreset.prompts.length;
  const removedRxCount =
    beforeRxCount - (nextPreset.extensions?.regex_scripts || []).length;
  return {
    nextPreset,
    removedCount: removedPromptCount + removedRxCount + removedScCount,
    removedPromptCount,
    removedRxCount,
    removedScCount,
  };
}

/* ============================================================================
 * 世界书规范化、任意条目前后插入与草稿工作区引擎
 * ========================================================================== */

function normalizePositionNumberFromAny(rawPos, extPos) {
  if (typeof rawPos === 'number' && Number.isFinite(rawPos)) {
    return Math.max(0, Math.min(7, Math.trunc(rawPos)));
  }
  const str = String(rawPos ?? '').trim().toLowerCase();
  if (str !== '') {
    const asNum = Number(str);
    if (Number.isInteger(asNum) && asNum >= 0 && asNum <= 7) return asNum;
    if (str === 'before_char' || str === 'before') return 0;
    if (str === 'after_char' || str === 'after') return 1;
    if (str === 'an_top' || str === 'antop') return 2;
    if (str === 'an_bottom' || str === 'anbottom') return 3;
    if (str === 'at_depth' || str === 'atdepth') return 4;
  }
  if (
    extPos !== undefined &&
    extPos !== null &&
    String(extPos).trim() !== '' &&
    Number.isInteger(Number(extPos)) &&
    Number(extPos) >= 0 &&
    Number(extPos) <= 7
  ) {
    return Number(extPos);
  }
  return 0;
}

function normalizeStringArray(val) {
  if (Array.isArray(val)) {
    return val.map((k) => String(k ?? '').trim()).filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return splitWorldKeys(val);
  }
  return [];
}

function normalizeSingleWorldbookEntry(rawEntry, fallbackUid = 0) {
  const r = rawEntry && typeof rawEntry === 'object' ? rawEntry : {};
  const ext = r.extensions && typeof r.extensions === 'object' ? r.extensions : {};

  const key = normalizeStringArray(r.key !== undefined ? r.key : r.keys);
  const keysecondary = normalizeStringArray(
    r.keysecondary !== undefined ? r.keysecondary : r.secondary_keys
  );
  const comment = String(r.comment ?? r.name ?? '').trim();
  const content = String(r.content ?? '');
  const constant = Boolean(r.constant);
  const disable =
    r.disable !== undefined ? Boolean(r.disable) : r.enabled !== undefined ? !r.enabled : false;
  const order = Number.isFinite(Number(r.order ?? r.insertion_order))
    ? Number(r.order ?? r.insertion_order)
    : 100;
  const position = normalizePositionNumberFromAny(r.position, ext.position);
  const depth = Number.isFinite(Number(r.depth ?? ext.depth))
    ? Number(r.depth ?? ext.depth)
    : 4;
  const role = [0, 1, 2].includes(Number(r.role ?? ext.role))
    ? Number(r.role ?? ext.role)
    : 0;
  const uid =
    Number.isInteger(Number(r.uid ?? r.id)) && Number(r.uid ?? r.id) >= 0
      ? Number(r.uid ?? r.id)
      : fallbackUid;
  const displayIndex = Number.isFinite(Number(r.displayIndex ?? ext.display_index))
    ? Number(r.displayIndex ?? ext.display_index)
    : uid;
  const outletName = String(r.outletName ?? ext.outlet_name ?? '');
  const nextExt = deepClone(ext);
  nextExt.display_index = displayIndex;
  nextExt.position = position;
  nextExt.depth = depth;
  nextExt.role = role;
  if (outletName) {
    nextExt.outlet_name = outletName;
  }

  return {
    // Preserve native role/tag filters and host-specific fields outside the editor.
    ...deepClone(r),
    uid,
    displayIndex,
    key,
    keysecondary,
    comment,
    content,
    constant,
    vectorized: Boolean(r.vectorized),
    selective: r.selective !== undefined ? Boolean(r.selective) : true,
    selectiveLogic: Number.isFinite(Number(r.selectiveLogic ?? ext.selectiveLogic))
      ? Number(r.selectiveLogic ?? ext.selectiveLogic)
      : 0,
    addMemo: r.addMemo !== undefined ? Boolean(r.addMemo) : true,
    order,
    position,
    disable,
    ignoreBudget: Boolean(r.ignoreBudget),
    excludeRecursion: Boolean(r.excludeRecursion ?? ext.exclude_recursion),
    preventRecursion: Boolean(r.preventRecursion ?? ext.prevent_recursion),
    matchPersonaDescription: Boolean(r.matchPersonaDescription ?? ext.match_persona_description),
    matchCharacterDescription: Boolean(r.matchCharacterDescription ?? ext.match_character_description),
    matchCharacterPersonality: Boolean(r.matchCharacterPersonality ?? ext.match_character_personality),
    matchCharacterDepthPrompt: Boolean(r.matchCharacterDepthPrompt ?? ext.match_character_depth_prompt),
    matchScenario: Boolean(r.matchScenario ?? ext.match_scenario),
    matchCreatorNotes: Boolean(r.matchCreatorNotes ?? ext.match_creator_notes),
    delayUntilRecursion: Number.isFinite(Number(r.delayUntilRecursion ?? ext.delay_until_recursion))
      ? Number(r.delayUntilRecursion ?? ext.delay_until_recursion)
      : 0,
    probability: Number.isFinite(Number(r.probability ?? ext.probability))
      ? Number(r.probability ?? ext.probability)
      : 100,
    useProbability: r.useProbability !== undefined ? Boolean(r.useProbability) : true,
    depth,
    outletName,
    group: String(r.group ?? ext.group ?? ''),
    groupOverride: Boolean(r.groupOverride ?? ext.group_override),
    groupWeight: Number.isFinite(Number(r.groupWeight ?? ext.group_weight))
      ? Number(r.groupWeight ?? ext.group_weight)
      : 100,
    scanDepth: r.scanDepth ?? ext.scan_depth ?? null,
    caseSensitive: r.caseSensitive ?? r.case_sensitive ?? null,
    matchWholeWords: r.matchWholeWords ?? ext.match_whole_words ?? null,
    useGroupScoring: r.useGroupScoring ?? ext.use_group_scoring ?? null,
    automationId: String(r.automationId ?? ext.automation_id ?? ''),
    role,
    sticky: r.sticky ?? ext.sticky ?? null,
    cooldown: r.cooldown ?? ext.cooldown ?? null,
    delay: r.delay ?? ext.delay ?? null,
    triggers: Array.isArray(r.triggers) ? [...r.triggers] : [],
    extensions: nextExt,
  };
}

function looksLikeWorldbookEntryObject(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  return (
    Object.hasOwn(item, 'content') ||
    Object.hasOwn(item, 'key') ||
    Object.hasOwn(item, 'keys') ||
    Object.hasOwn(item, 'comment') ||
    Object.hasOwn(item, 'constant') ||
    Object.hasOwn(item, 'uid') ||
    Object.hasOwn(item, 'insertion_order')
  );
}

function extractRawWorldbookEntriesContainer(rawObj) {
  if (!rawObj || typeof rawObj !== 'object') return {};
  if (Array.isArray(rawObj)) return rawObj;

  const unwrapped =
    rawObj.value && typeof rawObj.value === 'object' ? rawObj.value : rawObj;

  const candidates = [
    unwrapped.entries,
    unwrapped.originalData?.entries,
    unwrapped.data?.character_book?.entries,
    unwrapped.character_book?.entries,
    unwrapped.data?.character_book,
    unwrapped.character_book,
    unwrapped.world_info?.entries,
    unwrapped.lorebook?.entries,
    unwrapped.book?.entries,
    unwrapped.data?.entries,
  ];

  for (const c of candidates) {
    if (Array.isArray(c) && c.some(looksLikeWorldbookEntryObject)) {
      return c;
    }
    if (c && typeof c === 'object' && !Array.isArray(c) && Object.keys(c).length > 0) {
      return c;
    }
  }

  for (const c of candidates) {
    if (Array.isArray(c) || (c && typeof c === 'object')) {
      return c;
    }
  }

  // 兼容顶层直接是 { "0": { key, content }, "1": { ... } } 的无 entries 包装世界书
  const values = Object.values(unwrapped);
  if (values.length > 0 && values.every((v) => v === null || looksLikeWorldbookEntryObject(v))) {
    return unwrapped;
  }

  return {};
}

function ensureValidWorldbookObject(rawObj) {
  const entriesOut = {};
  const rawEntries = extractRawWorldbookEntriesContainer(rawObj);

  const usedUids = new Set();
  const allocUid = (preferred) => {
    if (Number.isInteger(preferred) && preferred >= 0 && !usedUids.has(preferred)) {
      usedUids.add(preferred);
      return preferred;
    }
    let u = 0;
    while (usedUids.has(u)) u += 1;
    usedUids.add(u);
    return u;
  };

  if (Array.isArray(rawEntries)) {
    rawEntries.forEach((item, idx) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return;
      const norm = normalizeSingleWorldbookEntry(item, idx);
      const uid = allocUid(norm.uid);
      norm.uid = uid;
      entriesOut[String(uid)] = norm;
    });
  } else if (rawEntries && typeof rawEntries === 'object') {
    Object.entries(rawEntries).forEach(([k, item], idx) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return;
      const fallback = Number.isInteger(Number(k)) && Number(k) >= 0 ? Number(k) : idx;
      const norm = normalizeSingleWorldbookEntry(item, fallback);
      const uid = allocUid(norm.uid);
      norm.uid = uid;
      entriesOut[String(uid)] = norm;
    });
  }

  // Preserve book metadata only for actual world books, never copy an enclosing character card.
  const root = rawObj?.value?.entries ? rawObj.value : rawObj;
  if (root && !Array.isArray(root) && root.entries === rawEntries) {
    const { entries, ...metadata } = root;
    return { ...deepClone(metadata), entries: entriesOut };
  }
  return { entries: entriesOut };
}

function mapWorldEntryToInspectItem(entry) {
  const title = String(entry.comment || entry.key?.[0] || `条目 #${entry.uid}`);
  const comment = String(entry.comment || '');
  return {
    uid: entry.uid,
    displayIndex: Number(entry.displayIndex ?? entry.extensions?.display_index ?? entry.uid),
    title,
    comment,
    dynamicMemory: detectDynamicMemoryWorldEntry(comment || title),
    keys: Array.isArray(entry.key) ? entry.key : [],
    secondaryKeys: Array.isArray(entry.keysecondary) ? entry.keysecondary : [],
    content: String(entry.content || ''),
    charCount: String(entry.content || '').length,
    constant: Boolean(entry.constant),
    enabled: !entry.disable,
    position: Number(entry.position ?? 0),
    depth: Number(entry.depth ?? 4),
    order: Number(entry.order ?? 100),
    role: Number(entry.role ?? 0),
    outletName: String(entry.outletName || entry.extensions?.outlet_name || ''),
    raw: entry,
  };
}

const WB_ROLE_SHORT = { 0: '', 1: '·U', 2: '·A' };
const WB_SELECTIVE_LOGIC_OPTIONS = [
  { value: 0, label: '任一包含' },
  { value: 3, label: '全部包含' },
  { value: 2, label: '任一排除' },
  { value: 1, label: '全部排除' },
];

function extractWbAdvancedSnapshot(rawEntry) {
  const e = rawEntry || {};
  const ext = e.extensions && typeof e.extensions === 'object' ? e.extensions : {};
  const probRaw = e.probability ?? ext.probability;
  const prob = Number.isFinite(Number(probRaw)) ? Math.max(0, Math.min(100, Math.round(Number(probRaw)))) : 100;
  const stickyRaw = e.sticky ?? ext.sticky;
  const cooldownRaw = e.cooldown ?? ext.cooldown;
  const delayRaw = e.delay ?? ext.delay;
  return {
    keysecondary: Array.isArray(e.keysecondary) ? [...e.keysecondary] : normalizeStringArray(e.keysecondary),
    selective: e.selective !== undefined ? Boolean(e.selective) : true,
    selectiveLogic: Number.isFinite(Number(e.selectiveLogic ?? ext.selectiveLogic))
      ? Number(e.selectiveLogic ?? ext.selectiveLogic)
      : 0,
    probability: prob,
    useProbability: e.useProbability !== undefined ? Boolean(e.useProbability) : true,
    excludeRecursion: Boolean(e.excludeRecursion ?? ext.exclude_recursion),
    preventRecursion: Boolean(e.preventRecursion ?? ext.prevent_recursion),
    delayUntilRecursion: Number.isFinite(Number(e.delayUntilRecursion ?? ext.delay_until_recursion))
      ? Number(e.delayUntilRecursion ?? ext.delay_until_recursion)
      : 0,
    sticky: Number(stickyRaw) > 0 ? Math.round(Number(stickyRaw)) : null,
    cooldown: Number(cooldownRaw) > 0 ? Math.round(Number(cooldownRaw)) : null,
    delay: Number(delayRaw) > 0 ? Math.round(Number(delayRaw)) : null,
  };
}

function applyWbAdvancedSnapshotToEntry(entry, snap) {
  if (!entry || !snap) return;
  if (!entry.extensions || typeof entry.extensions !== 'object') entry.extensions = {};
  entry.keysecondary = Array.isArray(snap.keysecondary) ? [...snap.keysecondary] : [];
  entry.selective = snap.selective !== undefined ? Boolean(snap.selective) : true;
  entry.selectiveLogic = Number(snap.selectiveLogic) || 0;
  entry.extensions.selectiveLogic = entry.selectiveLogic;
  entry.probability = Math.max(0, Math.min(100, Math.round(Number(snap.probability ?? 100))));
  entry.useProbability = snap.useProbability !== undefined ? Boolean(snap.useProbability) : true;
  entry.extensions.probability = entry.probability;
  entry.excludeRecursion = Boolean(snap.excludeRecursion);
  entry.extensions.exclude_recursion = entry.excludeRecursion;
  entry.preventRecursion = Boolean(snap.preventRecursion);
  entry.extensions.prevent_recursion = entry.preventRecursion;
  entry.delayUntilRecursion = Number(snap.delayUntilRecursion) > 0 ? Math.round(Number(snap.delayUntilRecursion)) : 0;
  entry.extensions.delay_until_recursion = entry.delayUntilRecursion;
  entry.sticky = Number(snap.sticky) > 0 ? Math.round(Number(snap.sticky)) : null;
  entry.extensions.sticky = entry.sticky;
  entry.cooldown = Number(snap.cooldown) > 0 ? Math.round(Number(snap.cooldown)) : null;
  entry.extensions.cooldown = entry.cooldown;
  entry.delay = Number(snap.delay) > 0 ? Math.round(Number(snap.delay)) : null;
  entry.extensions.delay = entry.delay;
}

function buildWbAdvancedBadges(rawEntry) {
  const s = extractWbAdvancedSnapshot(rawEntry);
  const out = [];
  if (s.keysecondary.length > 0) out.push('次要词');
  if (s.useProbability && s.probability < 100) out.push(`概率 ${s.probability}%`);
  if (s.excludeRecursion) out.push('不可递归');
  if (s.preventRecursion) out.push('防递归');
  if (s.delayUntilRecursion > 0) out.push('仅递归');
  if (s.sticky) out.push(`黏性 ${s.sticky}`);
  if (s.cooldown) out.push(`冷却 ${s.cooldown}`);
  if (s.delay) out.push(`延迟 ${s.delay}`);
  return out;
}

function formatWbCollapsedAdvMini(rawEntry) {
  const badges = buildWbAdvancedBadges(rawEntry);
  if (!badges.length) return '';
  if (badges.length <= 2) return badges.join(' · ');
  return `${badges.slice(0, 2).join(' · ')} +${badges.length - 2}`;
}

function refreshWbAdvSummaryDom(scopeEl, rawEntry) {
  if (!scopeEl) return;
  const block = scopeEl.querySelector('.st-ps-wb-adv-block');
  const sumEl = scopeEl.querySelector('[data-wb-adv-summary]');
  if (!block || !sumEl) return;
  const badges = buildWbAdvancedBadges(rawEntry);
  const hasVal = badges.length > 0;
  block.classList.toggle('has-val', hasVal);
  sumEl.className = hasVal ? 'st-ps-wb-adv-summary is-active' : 'st-ps-wb-adv-summary is-muted';
  sumEl.textContent = hasVal ? badges.join(' · ') : '次要词 · 概率 · 递归 · 时效';
}

function openWbAdvancedHelpDialog() {
  const existing = document.getElementById('stm_ps_wb_adv_help_dialog');
  if (existing) existing.remove();
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'overlay');
  dialog.id = 'stm_ps_wb_adv_help_dialog';
  dialog.className = 'st-ps-async-dialog st-ps-wb-help-dialog';
  dialog.setAttribute('aria-labelledby', 'stm_ps_wb_adv_help_title');
  dialog.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-ps-dialog-card st-ps-wb-help-card">
      <header class="st-ps-wb-help-head">
        <strong id="stm_ps_wb_adv_help_title">世界书「高级触发」大白话说明</strong>
        <button type="button" data-stn-action="tool" class="st-ps-wb-help-close" data-wb-help-close aria-label="关闭说明">×</button>
      </header>
      <div class="st-ps-wb-help-body">
        <section class="st-ps-wb-help-sec">
          <h4>1. 次要关键词与匹配逻辑</h4>
          <p>先命中主关键词后，再看次要词做二次过滤（留空就不管它）：</p>
          <ul>
            <li><b>任一包含</b>：聊天里同时出现任意一个次要词才触发。</li>
            <li><b>全部包含</b>：所有次要词都出现才触发（最严格）。</li>
            <li><b>任一排除</b>：只要出现任意一个次要词，本条就不触发（避雷用）。</li>
            <li><b>全部排除</b>：次要词全部同时出现时，本条才不触发。</li>
          </ul>
        </section>
        <section class="st-ps-wb-help-sec">
          <h4>2. 触发概率（0%～100%）</h4>
          <p>命中关键词后，按百分比随机决定这轮发不发给 AI。默认 <b>100%</b> 表示必触发；设为 30% 可用来做偶发事件、随机吐槽。直接点右上角百分比数字即可手输精确数值。</p>
        </section>
        <section class="st-ps-wb-help-sec">
          <h4>3. 单条递归控制</h4>
          <p>需要先在「全局与书库 › 扫描与递归设置」里打开总递归开关才生效：</p>
          <ul>
            <li><b>不可被递归</b>：别的词条正文里提到本条关键词时，不触发本条（只看正常聊天记录）。</li>
            <li><b>防递归他人</b>：本条触发后，它正文里的词不会去引爆其他世界书词条（防雪崩爆 Token）。</li>
            <li><b>仅递归触发</b>：平时聊天直接提到也不触发，只有被别的词条连锁引出来时才生效。</li>
          </ul>
        </section>
        <section class="st-ps-wb-help-sec">
          <h4>4. 时效轮数（0 或留空为不限）</h4>
          <ul>
            <li><b>黏性</b>：触发后继续“黏”在上下文里生效 N 轮，哪怕后面几轮没再提关键词。</li>
            <li><b>冷却</b>：触发完一次后，接下来 N 轮内强制休息，不再重复触发。</li>
            <li><b>延迟</b>：新对话开局前 N 轮内先不触发，聊满 N 轮后才允许生效。</li>
          </ul>
        </section>
      </div>
      <footer class="st-ps-wb-help-foot">
        <button type="button" data-stn-action="primary" class="menu_button st-ps-btn-accent" data-wb-help-close>知道了</button>
      </footer>
    </div>
  `;
  const close = () => {
    if (dialog.open) dialog.close();
    dialog.remove();
  };
  dialog.querySelectorAll('[data-wb-help-close]').forEach((btn) => btn.addEventListener('click', close));
  dialog.addEventListener('click', (ev) => {
    if (ev.target === dialog) close();
  });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.appendChild(dialog);
  try { dialog.showModal(); } catch (_e) { dialog.setAttribute('open', 'open'); }
}

function renderWbAdvancedStripHtml(rawEntry, uid, isOpen, { forDialog = false } = {}) {
  const s = extractWbAdvancedSnapshot(rawEntry);
  const badges = buildWbAdvancedBadges(rawEntry);
  const hasVal = badges.length > 0;
  const summaryText = hasVal ? badges.join(' · ') : '次要词 · 概率 · 递归 · 时效';
  const uidAttr = `data-uid="${uid}"`;
  const toggleAttr = forDialog
    ? 'data-wb-dlg-action="toggle-adv"'
    : `data-action="toggle-wb-adv-panel" ${uidAttr}`;
  const helpAttr = forDialog
    ? 'data-wb-dlg-action="open-adv-help"'
    : 'data-action="open-wb-adv-help"';
  const logicAttr = (val) => (forDialog
    ? `data-wb-dlg-action="set-logic" data-logic="${val}"`
    : `data-action="set-draft-wb-logic" ${uidAttr} data-logic="${val}"`);
  const flagAttr = (flag) => (forDialog
    ? `data-wb-dlg-action="toggle-flag" data-flag="${flag}"`
    : `data-action="toggle-draft-wb-adv-flag" ${uidAttr} data-flag="${flag}"`);
  const inputAttr = (name) => (forDialog
    ? `data-wb-dlg-input="${name}"`
    : `data-input="edit-draft-wb-${name}" ${uidAttr}`);
  const chevSvg = `<svg class="st-ps-wb-adv-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
  const helpSvg = `<svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.1.9c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.2" r="0.7" fill="currentColor" stroke="none"/></svg>`;

  return `
    <div ${forDialog ? 'data-stn-frame="card"' : ''} class="st-ps-wb-adv-block ${isOpen ? 'is-open' : ''} ${hasVal ? 'has-val' : ''}" data-wb-adv-uid="${uid}">
      <div class="st-ps-wb-adv-head-row">
        <button type="button" data-stn-part="fold-trigger" class="st-ps-wb-adv-trigger" ${toggleAttr} aria-expanded="${isOpen}">
          <span class="st-ps-wb-adv-left">${chevSvg}<span>高级</span></span>
        </button>
        <button type="button" data-stn-action="tool" class="st-ps-wb-adv-help-btn" ${helpAttr} aria-label="高级触发说明" title="查看大白话说明">${helpSvg}</button>
        <button type="button" data-stn-part="fold-trigger" class="st-ps-wb-adv-summary-btn" ${toggleAttr} aria-expanded="${isOpen}">
          <span class="st-ps-wb-adv-summary ${hasVal ? 'is-active' : 'is-muted'}" data-wb-adv-summary>${escapeHtml(summaryText)}</span>
        </button>
      </div>
      ${isOpen ? `
        <div class="st-ps-wb-adv-panel">
          <div class="st-ps-wb-adv-sec">
            <div class="st-ps-wb-adv-sec-head"><span>次要关键词与匹配逻辑</span></div>
            <input type="text" class="text_pole st-ps-ed-title" placeholder="次要关键词（逗号分隔，留空不启用）" value="${escapeAttr(s.keysecondary.join(', '))}" ${inputAttr('keysecondary')} />
            <div data-stn-part="segments" class="st-ps-wb-logic-bar" role="group" aria-label="次要关键词逻辑">
              ${WB_SELECTIVE_LOGIC_OPTIONS.map((opt) => `
                <button type="button" aria-pressed="${s.selectiveLogic === opt.value}" class="st-ps-wb-logic-opt ${s.selectiveLogic === opt.value ? 'is-active' : ''}" ${logicAttr(opt.value)}>${opt.label}</button>
              `).join('')}
            </div>
          </div>

          <div class="st-ps-wb-adv-sec">
            <div class="st-ps-wb-adv-sec-head">
              <span>触发概率</span>
              <label data-stn-part="field" data-stn-unit="" class="st-ps-wb-prob-pill" title="点击直接输入 0～100 的精确概率">
                <input type="number" min="0" max="100" step="1" value="${s.probability}" ${inputAttr('probability-num')} aria-label="触发概率数字" />
                <span>%</span>
              </label>
            </div>
            <input data-stn-part="range" type="range" class="st-ps-wb-prob-range" min="0" max="100" step="1" value="${s.probability}" ${inputAttr('probability')} aria-label="触发概率百分比" />
          </div>

          <div class="st-ps-wb-adv-sec">
            <div class="st-ps-wb-adv-sec-head"><span>单条递归控制</span></div>
            <div class="st-ps-wb-rec-chips">
              <button type="button" data-stn-action="choice" class="st-ps-wb-rec-chip ${s.excludeRecursion ? 'is-on' : ''}" aria-pressed="${s.excludeRecursion}" ${flagAttr('excludeRecursion')}>不可被递归</button>
              <button type="button" data-stn-action="choice" class="st-ps-wb-rec-chip ${s.preventRecursion ? 'is-on' : ''}" aria-pressed="${s.preventRecursion}" ${flagAttr('preventRecursion')}>防递归他人</button>
              <button type="button" data-stn-action="choice" class="st-ps-wb-rec-chip ${s.delayUntilRecursion > 0 ? 'is-on' : ''}" aria-pressed="${s.delayUntilRecursion > 0}" ${flagAttr('delayUntilRecursion')}>仅递归触发</button>
            </div>
          </div>

          <div class="st-ps-wb-adv-sec">
            <div class="st-ps-wb-adv-sec-head"><span>时效轮数（0 或留空为不限）</span></div>
            <div class="st-ps-wb-num-grid-3">
              <label data-stn-frame="none" class="st-ps-wb-num-cell">
                <span>黏性</span>
                <input type="number" min="0" max="999" placeholder="0" value="${s.sticky ?? ''}" ${inputAttr('sticky')} />
              </label>
              <label data-stn-frame="none" class="st-ps-wb-num-cell">
                <span>冷却</span>
                <input type="number" min="0" max="999" placeholder="0" value="${s.cooldown ?? ''}" ${inputAttr('cooldown')} />
              </label>
              <label data-stn-frame="none" class="st-ps-wb-num-cell">
                <span>延迟</span>
                <input type="number" min="0" max="999" placeholder="0" value="${s.delay ?? ''}" ${inputAttr('delay')} />
              </label>
            </div>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function extractWorldbookInspectItems(worldData, customUidOrder = null, direction = 'asc') {
  return inspectNormalizedWorldbook(ensureValidWorldbookObject(worldData || {}), customUidOrder, direction);
}

// 草稿已在读入时规范化，搜索和渲染只读取，避免逐字复制整本书。
function inspectNormalizedWorldbook(norm, customUidOrder = null, direction = 'asc') {
  if (Array.isArray(customUidOrder) && customUidOrder.length > 0) {
    const out = [];
    const seen = new Set();
    for (const u of customUidOrder) {
      const e = norm.entries[String(u)];
      if (!e || seen.has(e.uid)) continue;
      seen.add(e.uid);
      out.push(mapWorldEntryToInspectItem(e));
    }
    for (const e of Object.values(norm.entries)) {
      if (!seen.has(e.uid)) out.push(mapWorldEntryToInspectItem(e));
    }
    return out;
  }

  return Object.values(norm.entries)
    .sort(
      (a, b) =>
        (direction === 'desc' ? -1 : 1) * (Number(a.order ?? 100) - Number(b.order ?? 100)) ||
        Number(a.displayIndex ?? a.uid) - Number(b.displayIndex ?? b.uid) ||
        a.uid - b.uid
    )
    .map(mapWorldEntryToInspectItem);
}

function stripProvenanceTitlePrefix(title) {
  return String(title || '')
    .replace(/^\[(?:来自:)?[^\]]+\]\s*/u, '')
    .trim();
}

function analyzeWorldbookCollisions(selectedSourceEntries, targetWorldData) {
  const targetItems = extractWorldbookInspectItems(targetWorldData);
  const targetTitleMap = new Map();
  const targetKeySet = new Set();

  for (const t of targetItems) {
    const cleanTitle = stripProvenanceTitlePrefix(t.comment).toLowerCase();
    if (cleanTitle) targetTitleMap.set(cleanTitle, t);
    for (const k of t.keys) {
      const ck = k.trim().toLowerCase();
      if (ck) targetKeySet.add(ck);
    }
  }

  const byUid = new Map();
  let sameTitleCount = 0;
  let overlappingKeyCount = 0;

  for (const src of selectedSourceEntries) {
    const cleanTitle = stripProvenanceTitlePrefix(src.comment).toLowerCase();
    const sameTitleTarget = cleanTitle ? targetTitleMap.get(cleanTitle) || null : null;
    const overlapKeys = (src.keys || []).filter((k) => targetKeySet.has(k.trim().toLowerCase()));

    if (sameTitleTarget) sameTitleCount += 1;
    if (overlapKeys.length > 0) overlappingKeyCount += 1;

    byUid.set(src.uid, {
      sameTitle: Boolean(sameTitleTarget),
      sameTitleUid: sameTitleTarget?.uid ?? null,
      overlapKeys,
    });
  }

  return { sameTitleCount, overlappingKeyCount, byUid };
}

// 同一 Order 内保持原有相对位置。只为预览生成副本，不把查看顺序写回草稿。
function sortedWbUids(draft, direction) {
  const entries = draft.data.entries;
  const sign = direction === 'desc' ? -1 : 1;
  return [...draft.uidOrder].sort((a, b) =>
    sign * (Number(entries[a]?.order ?? 100) - Number(entries[b]?.order ?? 100))
  );
}

function getWbViewUids(draft, view = state.workspaceView) {
  return view === 'stitch' && draft.previewOrderDir
    ? sortedWbUids(draft, draft.previewOrderDir)
    : draft.uidOrder;
}

// 只有明确插入、移位或重排时，才以眼前 B 的排列为起点。普通保存、导出仍使用原草稿。
function useWbViewForMove(visibleOrder) {
  const draft = state.wbDraft;
  if (!draft?.previewOrderDir || state.workspaceView !== 'stitch') return;
  draft.uidOrder = visibleOrder ?? getWbViewUids(draft);
  state.wbOrderSortDir = draft.previewOrderDir;
  draft.previewOrderDir = null;
}

function syncWbDraftDisplayIndexFromUidOrder() {
  if (!state.wbDraft) return;
  const entries = state.wbDraft.data.entries;
  state.wbDraft.uidOrder.forEach((uid, idx) => {
    const e = entries[String(uid)];
    if (e) {
      e.displayIndex = idx;
      if (!e.extensions || typeof e.extensions !== 'object') {
        e.extensions = {};
      }
      e.extensions.display_index = idx;
    }
  });
}

function renumberWbDraftOrdersFromUidOrder({
  start = 10,
  step = 10,
  direction = state.wbOrderSortDir || 'asc',
} = {}) {
  if (!state.wbDraft) return;
  const entries = state.wbDraft.data.entries;
  const total = state.wbDraft.uidOrder.length;
  const topDescStart = Math.max(start, total * step);
  state.wbDraft.uidOrder.forEach((uid, idx) => {
    const e = entries[String(uid)];
    if (!e) return;
    e.order =
      direction === 'desc'
        ? Math.max(0, topDescStart - idx * step)
        : start + idx * step;
  });
  syncWbDraftDisplayIndexFromUidOrder();
}

function syncWbDraftOrdersFromUidOrder() {
  if (!state.wbDraft) return;
  // 排序管理里也可能移动同一草稿，不能让旧的缝合预览遮住刚刚的变更。
  state.wbDraft.previewOrderDir = null;
  if (state.wbAutoSyncOrderOnMove && !inWbInjectionPreview()) {
    renumberWbDraftOrdersFromUidOrder({
      start: 10,
      step: 10,
      direction: state.wbOrderSortDir || 'asc',
    });
  } else {
    syncWbDraftDisplayIndexFromUidOrder();
  }
}

/**
 * 当草稿含有未保存改动、同时用户又在酒馆/TRT 原生世界书页面新增或修改了条目时，
 * 自动将外部新增条目、外部删除及外部未冲突改动三路同步进当前世界书草稿（遇暂存 UID 冲突自动重分配）。
 */
function reconcileWbDraftWithLiveHost() {
  const draft = state.wbDraft;
  const targetName = state.wbTargetName || '__NEW_BLANK__';
  if (!draft || targetName === '__NEW_BLANK__' || draft.baseName !== targetName) return;
  if (!state.loadedHostWorldbooks.has(targetName)) return;

  const latest = ensureValidWorldbookObject(
    deepClone(state.loadedHostWorldbooks.get(targetName) || { entries: {} })
  );
  const snapEntries = draft.baseSnapshot?.entries || {};
  const liveEntries = latest.entries || {};
  const draftEntries = draft.data?.entries || {};

  // 1) 若暂存的新插入项 UID 恰好与宿主新加条目的 UID 撞号，先把暂存项顺移到新空闲 UID
  const allUsedUids = new Set([
    ...Object.values(liveEntries).map((e) => Number(e.uid)).filter(Number.isInteger),
    ...Object.values(draftEntries).map((e) => Number(e.uid)).filter(Number.isInteger),
  ]);
  const allocFreeUid = () => {
    let u = 0;
    while (allUsedUids.has(u)) u += 1;
    allUsedUids.add(u);
    return u;
  };

  for (const [stagedUid, meta] of [...(draft.stagedMeta?.entries() || [])]) {
    if (Object.hasOwn(liveEntries, String(stagedUid)) && !Object.hasOwn(snapEntries, String(stagedUid))) {
      const stagedEntry = draftEntries[String(stagedUid)];
      if (!stagedEntry) continue;
      const freshUid = allocFreeUid();
      const movedEntry = deepClone(stagedEntry);
      movedEntry.uid = freshUid;
      delete draftEntries[String(stagedUid)];
      draftEntries[String(freshUid)] = movedEntry;
      draft.stagedMeta.delete(stagedUid);
      draft.stagedMeta.set(freshUid, meta);
      draft.uidOrder = draft.uidOrder.map((u) => (u === stagedUid ? freshUid : u));
    }
  }

  // 2) 移除宿主中已删除的原条目（排除暂存项）
  for (const k of Object.keys(snapEntries)) {
    const uidNum = Number(k);
    if (!Object.hasOwn(liveEntries, k) && !draft.stagedMeta?.has(uidNum)) {
      delete draftEntries[k];
      draft.uidOrder = draft.uidOrder.filter((u) => u !== uidNum);
    }
  }

  // 3) 同步宿主中未在缝合台改过的条目 + 并入宿主外部新增条目（例如从 8 条新增 5 条变为 13 条）
  const liveSortedItems = extractWorldbookInspectItems(latest);
  for (const item of liveSortedItems) {
    const k = String(item.uid);
    const liveE = liveEntries[k];
    if (!liveE) continue;
    if (!Object.hasOwn(snapEntries, k) && !Object.hasOwn(draftEntries, k)) {
      draftEntries[k] = deepClone(liveE);
      if (!draft.uidOrder.includes(item.uid)) {
        draft.uidOrder.push(item.uid);
      }
    } else if (
      Object.hasOwn(snapEntries, k) &&
      Object.hasOwn(draftEntries, k) &&
      !draft.stagedMeta?.has(item.uid) &&
      JSON.stringify(draftEntries[k]) === JSON.stringify(snapEntries[k])
    ) {
      draftEntries[k] = deepClone(liveE);
    }
  }

  // Uneditable fields may also have changed in the native drawer while this draft was open.
  for (const [key, entry] of Object.entries(draftEntries)) {
    const live = liveEntries[key];
    if (!live || !snapEntries[key] || draft.stagedMeta.has(entry.uid)) continue;
    if (Object.hasOwn(live, 'characterFilter')) entry.characterFilter = deepClone(live.characterFilter);
    else delete entry.characterFilter;
  }
  draft.data = { ...latest, entries: draftEntries };
  draft.baseSnapshot = deepClone(latest);
  draft.hydrated = true;
}

function resetWbDraftFromHost(force = false) {
  const targetName = state.wbTargetName || '__NEW_BLANK__';
  const isLoadedInHostMap =
    targetName === '__NEW_BLANK__' || state.loadedHostWorldbooks.has(targetName);
  if (
    !force &&
    state.wbDraft &&
    state.wbDraft.baseName === targetName &&
    (state.wbDraft.hydrated || !isLoadedInHostMap)
  ) {
    return;
  }
  const baseRaw =
    targetName === '__NEW_BLANK__'
      ? { entries: {} }
      : state.loadedHostWorldbooks.get(targetName) || { entries: {} };
  const prevBaseName = state.wbDraft?.baseName || '';
  if (prevBaseName && prevBaseName !== targetName) {
    state.manageWbSelectedUid = null;
    state.wbTargetFind = '';
    state.wbTargetFindIdx = 0;
  }
  const normalized = ensureValidWorldbookObject(deepClone(baseRaw));
  const sortedItems = inspectNormalizedWorldbook(normalized);
  const uidOrder = sortedItems.map((x) => x.uid);

  state.wbOrderSortDir = 'asc';
  state.wbDraft = {
    previewOrderDir: null,
    baseName: targetName,
    baseSnapshot: deepClone(normalized),
    data: normalized,
    uidOrder,
    stagedMeta: new Map(),
    dirty: false,
    hydrated: isLoadedInHostMap,
  };

  if (
    state.wbAnchorTargetUid !== '__TOP__' &&
    state.wbAnchorTargetUid !== '__BOTTOM__' &&
    !uidOrder.includes(Number(state.wbAnchorTargetUid))
  ) {
    state.wbAnchorTargetUid = uidOrder.length > 0 ? uidOrder[uidOrder.length - 1] : '__BOTTOM__';
    state.wbAnchorPos = 'after';
  }
}

function insertEntriesIntoWbDraft(
  entriesToInsert,
  { sourceName = '外部世界书', sourceKind = 'worldbook' } = {}
) {
  resetWbDraftFromHost(false);
  if (!state.wbDraft || !Array.isArray(entriesToInsert) || entriesToInsert.length === 0) {
    return { createdUids: [], skippedCount: 0, overwrittenCount: 0 };
  }

  const draft = state.wbDraft;
  const entriesObj = draft.data.entries;
  const usedUids = new Set(Object.values(entriesObj).map((e) => Number(e.uid)).filter(Number.isInteger));
  const allocNextUid = () => {
    let u = 0;
    while (usedUids.has(u) || Object.hasOwn(entriesObj, String(u))) u += 1;
    usedUids.add(u);
    return u;
  };

  const existingByTitle = new Map();
  for (const e of Object.values(entriesObj)) {
    const ct = stripProvenanceTitlePrefix(e.comment).toLowerCase();
    if (ct && !existingByTitle.has(ct)) existingByTitle.set(ct, e);
  }

  const createdUids = [];
  const newlyPlacedUids = [];
  let skippedCount = 0;
  let overwrittenCount = 0;
  const cleanSource = String(sourceName || '外部世界书').trim();

  for (const src of entriesToInsert) {
    const rawEntry = deepClone(src.raw || src);
    const baseTitle = String(rawEntry.comment || src.title || '').trim();
    const normTitle = stripProvenanceTitlePrefix(baseTitle).toLowerCase();
    const matchedTarget = normTitle ? existingByTitle.get(normTitle) : null;

    if (matchedTarget && state.wbConflictStrategy === 'skip_same_title') {
      skippedCount += 1;
      continue;
    }

    const prefix = state.wbAddSourcePrefix && cleanSource ? `[${cleanSource}] ` : '';
    const finalComment = baseTitle.startsWith(`[${cleanSource}]`)
      ? baseTitle
      : `${prefix}${baseTitle}`;

    if (matchedTarget && state.wbConflictStrategy === 'overwrite_same_title') {
      const keepUid = matchedTarget.uid;
      const updated = normalizeSingleWorldbookEntry(
        { ...rawEntry, uid: keepUid, comment: finalComment },
        keepUid
      );
      entriesObj[String(keepUid)] = updated;
      overwrittenCount += 1;
      createdUids.push(keepUid);
      draft.stagedMeta.set(keepUid, {
        sourceName: cleanSource,
        sourceKind,
        sourceUid: Number.isInteger(Number(src.uid)) ? Number(src.uid) : null,
        name: finalComment || `条目 #${keepUid}`,
      });
      continue;
    }

    const newUid = allocNextUid();
    const freshEntry = normalizeSingleWorldbookEntry(
      { ...rawEntry, uid: newUid, comment: finalComment },
      newUid
    );
    entriesObj[String(newUid)] = freshEntry;
    createdUids.push(newUid);
    newlyPlacedUids.push(newUid);
    draft.stagedMeta.set(newUid, {
      sourceName: cleanSource,
      sourceKind,
      sourceUid: Number.isInteger(Number(src.uid)) ? Number(src.uid) : null,
      name: finalComment || `条目 #${newUid}`,
    });
  }

  if (newlyPlacedUids.length > 0) {
    useWbViewForMove();
    if (state.wbAnchorTargetUid === '__TOP__') {
      draft.uidOrder.unshift(...newlyPlacedUids);
    } else if (state.wbAnchorTargetUid === '__BOTTOM__') {
      draft.uidOrder.push(...newlyPlacedUids);
    } else {
      const anchorUid = Number(state.wbAnchorTargetUid);
      const idx = draft.uidOrder.indexOf(anchorUid);
      if (idx >= 0) {
        const spliceAt = state.wbAnchorPos === 'after' ? idx + 1 : idx;
        draft.uidOrder.splice(spliceAt, 0, ...newlyPlacedUids);
      } else {
        draft.uidOrder.push(...newlyPlacedUids);
      }
    }
    syncWbDraftOrdersFromUidOrder();

    if (newlyPlacedUids.length > 0) {
      state.wbAnchorTargetUid = newlyPlacedUids[newlyPlacedUids.length - 1];
      state.wbAnchorPos = 'after';
    }
  }

  if (createdUids.length > 0) {
    draft.dirty = true;
  }
  return { createdUids, skippedCount, overwrittenCount };
}

function reorderWbDraftItemsRelative(sourceUids, targetUid, pos = 'before') {
  if (!state.wbDraft || targetUid === undefined || targetUid === null) return [];
  const rawList = Array.isArray(sourceUids) ? sourceUids : [sourceUids];
  const moveSet = new Set(
    rawList.map((u) => Number(u)).filter((n) => Number.isInteger(n))
  );
  if (moveSet.size === 0) return [];
  if (
    targetUid !== '__TOP__' &&
    targetUid !== '__BOTTOM__' &&
    moveSet.size === 1 &&
    moveSet.has(Number(targetUid))
  ) {
    return [];
  }

  const curOrder = extractWorldbookInspectItems(
    state.wbDraft.data,
    getWbViewUids(state.wbDraft)
  ).map((x) => x.uid);
  const moving = curOrder.filter((u) => moveSet.has(u));
  if (moving.length === 0) return [];
  const rest = curOrder.filter((u) => !moveSet.has(u));

  if (targetUid === '__TOP__') {
    rest.unshift(...moving);
  } else if (targetUid === '__BOTTOM__') {
    rest.push(...moving);
  } else {
    const tUid = Number(targetUid);
    const toIdx = rest.indexOf(tUid);
    if (toIdx >= 0) {
      rest.splice(pos === 'after' ? toIdx + 1 : toIdx, 0, ...moving);
    } else {
      rest.push(...moving);
    }
  }

  useWbViewForMove(curOrder);
  state.wbDraft.uidOrder = rest;
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
  return moving;
}

function moveWbDraftItemsToRow(sourceUids, targetOneBasedRow) {
  if (!state.wbDraft) return [];
  const rawList = Array.isArray(sourceUids) ? sourceUids : [sourceUids];
  const moveSet = new Set(
    rawList.map((u) => Number(u)).filter((n) => Number.isInteger(n))
  );
  if (moveSet.size === 0) return [];

  const curOrder = extractWorldbookInspectItems(
    state.wbDraft.data,
    getWbViewUids(state.wbDraft)
  ).map((x) => x.uid);
  const moving = curOrder.filter((u) => moveSet.has(u));
  if (moving.length === 0) return [];
  const rest = curOrder.filter((u) => !moveSet.has(u));

  const desiredRow = Math.max(1, Math.trunc(Number(targetOneBasedRow) || 1));
  const spliceIdx = Math.max(0, Math.min(rest.length, desiredRow - 1));
  rest.splice(spliceIdx, 0, ...moving);

  useWbViewForMove(curOrder);
  state.wbDraft.uidOrder = rest;
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
  return moving;
}

function sortWbDraftByOrderDirection(direction = 'asc') {
  if (!state.wbDraft) return;
  state.wbOrderSortDir = direction === 'desc' ? 'desc' : 'asc';
  state.wbDraft.previewOrderDir = null;
  state.wbDraft.uidOrder = sortedWbUids(state.wbDraft, state.wbOrderSortDir);
  syncWbDraftDisplayIndexFromUidOrder();
  state.wbDraft.dirty = true;
}

function updateSingleWbDraftEntryOrder(uid, newOrderValue, { resortList = true } = {}) {
  if (!state.wbDraft) return false;
  const u = Number(uid);
  const entry = state.wbDraft.data?.entries?.[String(u)];
  if (!entry) return false;
  const parsed = Number(newOrderValue);
  if (!Number.isFinite(parsed)) return false;
  if (inWbInjectionPreview()) {
    entry.order = Math.trunc(parsed);
    // 保持退出预览后的数字列表有序，不用预览顺序重排原书。
    state.wbDraft.uidOrder = sortedWbUids(state.wbDraft, state.wbOrderSortDir);
    state.wbDraft.dirty = true;
    return true;
  }
  if (resortList) useWbViewForMove();
  entry.order = Math.trunc(parsed);
  if (resortList) {
    sortWbDraftByOrderDirection(state.wbOrderSortDir || 'asc');
  } else {
    syncWbDraftDisplayIndexFromUidOrder();
  }
  state.wbDraft.dirty = true;
  return true;
}

function batchSetWbDraftEntriesEnabled(uids, enabledVal) {
  if (!state.wbDraft || !Array.isArray(uids) || uids.length === 0) return 0;
  let count = 0;
  for (const rawUid of uids) {
    const entry = state.wbDraft.data?.entries?.[String(Number(rawUid))];
    if (entry) {
      entry.disable = !enabledVal;
      count += 1;
    }
  }
  if (count > 0) state.wbDraft.dirty = true;
  return count;
}

function reorderWbDraftEntry(sourceUid, targetUid, pos = 'before') {
  reorderWbDraftItemsRelative([sourceUid], targetUid, pos);
}

function stepMoveWbDraftEntry(uid, direction) {
  if (!state.wbDraft) return;
  const order = getWbViewUids(state.wbDraft);
  const idx = order.indexOf(Number(uid));
  if (idx < 0) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= order.length) return;
  useWbViewForMove(order);
  const uids = state.wbDraft.uidOrder;
  [uids[idx], uids[swapIdx]] = [uids[swapIdx], uids[idx]];
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
}

function addNewWbDraftEntry() {
  if (!state.wbDraft) resetWbDraftFromHost(true);
  if (!state.wbDraft) return null;
  const entriesObj = state.wbDraft.data.entries || (state.wbDraft.data.entries = {});
  const maxUid = Object.keys(entriesObj).reduce((acc, k) => {
    const n = Number(k);
    const eu = Number(entriesObj[k]?.uid);
    return Math.max(acc, Number.isFinite(n) ? n : -1, Number.isFinite(eu) ? eu : -1);
  }, -1);
  const newUid = maxUid + 1;
  const fresh = normalizeSingleWorldbookEntry(
    {
      uid: newUid,
      comment: '新建设定条目',
      key: [],
      content: '',
      constant: false,
      disable: false,
      position: 0,
      depth: 4,
    },
    newUid,
  );
  entriesObj[String(newUid)] = fresh;
  state.wbDraft.uidOrder.unshift(newUid);
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
  state.expandedTargetWbUids.add(newUid);
  state.justInsertedWbUids.add(newUid);
  return newUid;
}

function batchDeleteWbDraftEntries(uids) {
  if (!state.wbDraft || !Array.isArray(uids) || uids.length === 0) return 0;
  const uidSet = new Set(
    uids
      .map((u) => Number(u))
      .filter((n) => Number.isInteger(n) && Object.hasOwn(state.wbDraft.data?.entries || {}, String(n)))
  );
  if (uidSet.size === 0) return 0;

  for (const u of uidSet) {
    delete state.wbDraft.data.entries[String(u)];
    state.wbDraft.stagedMeta.delete(u);
    state.expandedTargetWbUids.delete(u);
    state.justInsertedWbUids.delete(u);
    state.manageSelectedWbUids.delete(u);
  }
  state.wbDraft.uidOrder = state.wbDraft.uidOrder.filter((x) => !uidSet.has(x));
  if (uidSet.has(Number(state.wbAnchorTargetUid))) {
    state.wbAnchorTargetUid = state.wbDraft.uidOrder[0] ?? '__BOTTOM__';
  }
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
  return uidSet.size;
}

function deleteWbDraftEntry(uid) {
  if (!state.wbDraft) return;
  const u = Number(uid);
  const removedIdx = state.wbDraft.uidOrder.indexOf(u);
  const prevAnchorUid = removedIdx > 0 ? state.wbDraft.uidOrder[removedIdx - 1] : null;
  delete state.wbDraft.data.entries[String(u)];
  state.wbDraft.uidOrder = state.wbDraft.uidOrder.filter((x) => x !== u);
  state.wbDraft.stagedMeta.delete(u);
  state.expandedTargetWbUids.delete(u);
  if (state.manageWbSelectedUid === u) {
    state.manageWbSelectedUid = null;
  }
  if (Number(state.wbAnchorTargetUid) === u) {
    if (prevAnchorUid !== null && prevAnchorUid !== undefined) {
      state.wbAnchorTargetUid = prevAnchorUid;
      state.wbAnchorPos = 'after';
    } else {
      state.wbAnchorTargetUid = state.wbDraft.uidOrder.length > 0 ? '__TOP__' : '__BOTTOM__';
      state.wbAnchorPos = state.wbDraft.uidOrder.length > 0 ? 'before' : 'after';
    }
  }
  syncWbDraftOrdersFromUidOrder();
  state.wbDraft.dirty = true;
}

function unstitchBatchFromWorldbookData(worldData, uidsToRemove, batchId = '') {
  const uidSet = new Set(
    (uidsToRemove || []).map((u) => Number(u)).filter((n) => Number.isInteger(n))
  );
  const nextWorld = ensureValidWorldbookObject(deepClone(worldData || { entries: {} }));
  let removedCount = 0;

  for (const [k, entry] of Object.entries(nextWorld.entries)) {
    const matchUid = uidSet.has(Number(entry?.uid));
    const matchExtBatch =
      Boolean(batchId) && entry?.extensions?.st_prompt_stitcher?.batchId === batchId;
    if (matchUid || matchExtBatch) {
      delete nextWorld.entries[k];
      removedCount += 1;
    }
  }

  return { nextWorld, removedCount };
}

/* ============================================================================
 * 双向互转映射算法
 * ========================================================================== */

function convertPresetModulesToWorldbookEntries(
  presetModules,
  {
    triggerMode = 'constant',
    defaultKeyword = '',
    positionMode = 'auto',
    customDepth = 4,
  } = {}
) {
  return presetModules.map((mod, idx) => {
    const isConstant = triggerMode !== 'keyword';
    const rawTitle = String(mod.name || mod.identifier || `预设模块_${idx + 1}`).trim();
    const keys = isConstant ? [] : normalizeStringArray(defaultKeyword || rawTitle);

    let position = 1;
    let depth = Number.isFinite(Number(customDepth)) ? Number(customDepth) : 4;

    if (positionMode === 'auto') {
      if (Number(mod.injectionPosition) === 1) {
        position = 4;
        depth = Number.isFinite(Number(mod.injectionDepth)) ? Number(mod.injectionDepth) : depth;
      } else {
        position = 1;
      }
    } else {
      position = Number(positionMode);
    }

    const wbRole = PRESET_ROLE_TO_WB[String(mod.role || 'system').toLowerCase()] ?? 0;

    return {
      uid: idx,
      title: rawTitle,
      comment: rawTitle,
      keys,
      raw: normalizeSingleWorldbookEntry(
        {
          uid: idx,
          comment: rawTitle,
          key: keys,
          content: String(mod.content ?? ''),
          constant: isConstant,
          disable: false,
          position,
          depth,
          role: wbRole,
          order: 100 + idx,
        },
        idx
      ),
    };
  });
}

function convertWorldbookEntriesToPresetModules(
  wbEntries,
  { positionMode = 'auto', customDepth = 4 } = {}
) {
  return wbEntries.map((entry, idx) => {
    const role = WB_ROLE_TO_PRESET[Number(entry.role ?? 0)] || 'system';
    let injectionPosition = 0;
    let injectionDepth = Number.isFinite(Number(customDepth)) ? Number(customDepth) : 4;

    if (positionMode === 'auto') {
      if (Number(entry.position) === 4) {
        injectionPosition = 1;
        injectionDepth = Number.isFinite(Number(entry.depth))
          ? Number(entry.depth)
          : injectionDepth;
      } else {
        injectionPosition = 0;
      }
    } else if (positionMode === 'depth') {
      injectionPosition = 1;
    } else {
      injectionPosition = 0;
    }

    return {
      identifier: `conv_wb_${entry.uid}_${idx}`,
      name: String(entry.comment || entry.title || `世界书条目_${idx + 1}`).trim(),
      role,
      content: String(entry.content ?? ''),
      enabled: entry.enabled !== false,
      injectionPosition,
      injectionDepth,
      injectionOrder: Number.isFinite(Number(entry.order)) ? Number(entry.order) : 100,
      forbidOverrides: false,
      raw: {},
    };
  });
}

/* ============================================================================
 * 外部本地 JSON 免导入解析器
 * ========================================================================== */

function decodeBase64Utf8(b64) {
  const clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const binStr = atob(clean);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * 免导入直接从角色卡 PNG 二进制中提取 tEXt / iTXt 内嵌的 chara / ccv3 JSON 文本
 */
function extractJsonTextFromPngBuffer(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (
    bytes.length < 24 ||
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47
  ) {
    throw new Error('不是有效的 PNG 图像文件');
  }

  const view = new DataView(arrayBuffer);
  const asciiDecoder = new TextDecoder('latin1');
  let offset = 8;
  let charaPayload = '';
  let ccv3Payload = '';

  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = asciiDecoder.decode(bytes.subarray(offset + 4, offset + 8));
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) break;

    if (type === 'tEXt' || type === 'iTXt') {
      const chunkBytes = bytes.subarray(dataStart, dataEnd);
      const nullIdx = chunkBytes.indexOf(0);
      if (nullIdx > 0) {
        const keyword = asciiDecoder.decode(chunkBytes.subarray(0, nullIdx)).toLowerCase();
        if (keyword === 'chara' || keyword === 'ccv3') {
          let textStart = nullIdx + 1;
          if (type === 'iTXt') {
            // iTXt: compressionFlag(1), compressionMethod(1), languageTag\0, translatedKeyword\0
            let zeroes = 0;
            textStart = nullIdx + 3;
            while (textStart < chunkBytes.length && zeroes < 2) {
              if (chunkBytes[textStart] === 0) zeroes += 1;
              textStart += 1;
            }
          }
          const rawB64 = asciiDecoder.decode(chunkBytes.subarray(textStart)).trim();
          if (keyword === 'ccv3') ccv3Payload = rawB64;
          else if (!charaPayload) charaPayload = rawB64;
        }
      }
    }

    if (type === 'IEND') break;
    offset = dataEnd + 4;
  }

  const chosen = ccv3Payload || charaPayload;
  if (!chosen) {
    throw new Error('该 PNG 图片中未找到角色卡数据 (chara / ccv3)');
  }
  return chosen.startsWith('{') ? chosen : decodeBase64Utf8(chosen);
}

function parseExternalJsonPayload(fileName, rawText) {
  const cleanedText = String(rawText || '')
    .replace(/^\uFEFF/, '')
    .trim();
  if (!cleanedText) {
    throw new Error('文件内容为空');
  }

  let parsed = JSON.parse(cleanedText);
  if (typeof parsed?.json_data === 'string' && parsed.json_data.trim().startsWith('{')) {
    try {
      const inner = JSON.parse(parsed.json_data);
      if (inner && typeof inner === 'object') parsed = { ...parsed, ...inner };
    } catch (_e) {}
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('JSON 顶层不是有效对象');
  }

  const baseTitle =
    String(fileName || '外部文件.json')
      .replace(/\.(json|lorebook|settings|png)$/i, '')
      .trim() || '外部文件';

  // 1) Chat Completion 预设 JSON
  if (Array.isArray(parsed.prompts)) {
    const presetData = ensureValidOpenAiPresetStructure(parsed);
    return {
      kind: 'preset',
      subKind: 'openai_preset',
      sourceTitle: baseTitle,
      presetData,
    };
  }

  // 1.5) 独立导出的酒馆正则脚本 JSON（单条正则对象或正则数组，免手动进正则面板导入，直接作为源 A 缝入预设 B）
  if (
    looksLikeRegexScriptObject(parsed) ||
    (Array.isArray(parsed) && parsed.some(looksLikeRegexScriptObject)) ||
    (Array.isArray(parsed?.regex_scripts) && parsed.regex_scripts.some(looksLikeRegexScriptObject))
  ) {
    const rawList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.regex_scripts)
        ? parsed.regex_scripts
        : [parsed];
    const presetData = ensureValidOpenAiPresetStructure({
      prompts: [],
      extensions: {
        regex_scripts: rawList,
      },
    });
    return {
      kind: 'preset',
      subKind: 'regex_bundle',
      sourceTitle: `${baseTitle} (本地正则)`,
      presetData,
    };
  }

  // 1.6) 独立导出的酒馆助手脚本 / 脚本夹 JSON（单个脚本/脚本夹、脚本数组或 tavern_helper 导出包，免导入直接作为源 A 缝入预设 B）
  const rawThScriptsCandidate = looksLikeHelperScriptNode(parsed)
    ? [parsed]
    : Array.isArray(parsed) && parsed.some(looksLikeHelperScriptNode)
      ? parsed.filter(looksLikeHelperScriptNode)
      : Array.isArray(parsed?.scripts) && parsed.scripts.some(looksLikeHelperScriptNode)
        ? parsed.scripts.filter(looksLikeHelperScriptNode)
        : Array.isArray(parsed?.tavern_helper?.scripts) &&
            parsed.tavern_helper.scripts.some(looksLikeHelperScriptNode)
          ? parsed.tavern_helper.scripts.filter(looksLikeHelperScriptNode)
          : null;

  if (rawThScriptsCandidate && rawThScriptsCandidate.length > 0) {
    const rawVars =
      parsed?.tavern_helper?.variables && typeof parsed.tavern_helper.variables === 'object'
        ? parsed.tavern_helper.variables
        : parsed?.variables && typeof parsed.variables === 'object'
          ? parsed.variables
          : {};
    const presetData = ensureValidOpenAiPresetStructure({
      prompts: [],
      extensions: {
        tavern_helper: {
          scripts: rawThScriptsCandidate,
          variables: rawVars,
        },
      },
    });
    return {
      kind: 'preset',
      subKind: 'helper_script_bundle',
      sourceTitle: `${baseTitle} (本地脚本)`,
      presetData,
    };
  }

  // 2) 角色卡 V2 / V3 JSON（含内嵌 character_book）
  const charBook = parsed?.data?.character_book || parsed?.character_book;
  if (
    charBook &&
    (Array.isArray(charBook) ||
      Array.isArray(charBook.entries) ||
      (charBook.entries && typeof charBook.entries === 'object'))
  ) {
    const charName = String(parsed?.data?.name || parsed?.name || baseTitle).trim();
    const worldData = ensureValidWorldbookObject(
      Array.isArray(charBook) ? { entries: charBook } : { entries: charBook.entries }
    );
    return {
      kind: 'worldbook',
      subKind: 'character_book',
      sourceTitle: `${charName} (卡内世界书)`,
      worldData,
    };
  }

  // 3) 各类标准/变体世界书 JSON（entries / originalData.entries / world_info / lorebook / 顶层数组或 UID 字典）
  const extractedContainer = extractRawWorldbookEntriesContainer(parsed);
  const hasEntriesKey =
    Object.hasOwn(parsed, 'entries') ||
    Object.hasOwn(parsed, 'originalData') ||
    Object.hasOwn(parsed, 'world_info') ||
    Object.hasOwn(parsed, 'lorebook') ||
    Object.hasOwn(parsed, 'book');
  const containerCount = Array.isArray(extractedContainer)
    ? extractedContainer.length
    : Object.keys(extractedContainer || {}).length;

  if (hasEntriesKey || containerCount > 0) {
    const worldData = ensureValidWorldbookObject(parsed);
    return {
      kind: 'worldbook',
      subKind: 'worldbook',
      sourceTitle: String(parsed?.name || baseTitle).trim() || baseTitle,
      worldData,
    };
  }

  if (parsed?.data?.name || parsed?.spec === 'chara_card_v2' || parsed?.spec === 'chara_card_v3') {
    throw new Error('该角色卡未内嵌世界书 (character_book 为空)');
  }

  throw new Error('未识别的文件结构：仅支持 Chat Completion 预设、世界书或带世界书的角色卡 (.json / .png)');
}

/* ============================================================================
 * 来源批次台账（支持一次保存中按多个不同来源分组登记）
 * ========================================================================== */

function getPresetBatches(presetName) {
  if (!presetName) return [];
  const settings = getSettings();
  const list = settings.ledger.presets[presetName];
  return Array.isArray(list) ? list : [];
}

function commitStagedPresetLedgerBatches({
  basePresetName,
  savedPresetName,
  stagedMeta,
  stagedRegexMeta,
  stagedScriptMeta,
  finalPresetData,
}) {
  const settings = getSettings();
  const validIds = new Set(
    (finalPresetData?.prompts || []).map((p) => String(p?.identifier || ''))
  );
  const validRegexIds = new Set(
    (finalPresetData?.extensions?.regex_scripts || []).map((r) => String(r?.id || ''))
  );
  const finalThContainer = extractRawTavernHelperContainer(finalPresetData);
  const validScriptIds = new Set(
    (finalThContainer.scripts || []).map((s) => String(s?.id || '')).filter(Boolean)
  );

  const filterExistingList = (rawList) =>
    deepClone(rawList || [])
      .map((b) => ({
        ...b,
        itemIds: (b.itemIds || []).filter((id) => validIds.has(id)),
        regexIds: (b.regexIds || []).filter((id) => validRegexIds.has(id)),
        scriptIds: (b.scriptIds || []).filter((id) => validScriptIds.has(id)),
        addedVarKeys: Array.isArray(b.addedVarKeys) ? b.addedVarKeys : [],
      }))
      .filter(
        (b) =>
          b.itemIds.length > 0 ||
          (b.regexIds && b.regexIds.length > 0) ||
          (b.scriptIds && b.scriptIds.length > 0)
      );

  let list =
    basePresetName && basePresetName !== savedPresetName
      ? filterExistingList(settings.ledger.presets[basePresetName])
      : filterExistingList(settings.ledger.presets[savedPresetName]);

  const bySource = new Map();
  const ensureGroup = (sourceName, sourceKind) => {
    const cleanName = String(sourceName || '外部预设');
    if (!bySource.has(cleanName)) {
      bySource.set(cleanName, {
        sourceName: cleanName,
        sourceKind: sourceKind || 'preset',
        itemIds: [],
        regexIds: [],
        scriptIds: [],
        addedVarKeys: [],
        itemNames: [],
      });
    }
    return bySource.get(cleanName);
  };

  for (const [id, meta] of (stagedMeta || new Map()).entries()) {
    if (!validIds.has(id)) continue;
    const g = ensureGroup(meta.sourceName, meta.sourceKind);
    g.itemIds.push(id);
    const livePrompt = finalPresetData.prompts.find((p) => p.identifier === id);
    g.itemNames.push(String(livePrompt?.name || meta.name || id));
  }

  for (const [rxId, meta] of (stagedRegexMeta || new Map()).entries()) {
    if (!validRegexIds.has(rxId)) continue;
    const g = ensureGroup(meta.sourceName, meta.sourceKind);
    g.regexIds.push(rxId);
    const liveRx = (finalPresetData?.extensions?.regex_scripts || []).find(
      (r) => String(r?.id || '') === rxId
    );
    g.itemNames.push(`[正则] ${String(liveRx?.scriptName || meta.name || rxId)}`);
  }

  for (const [scId, meta] of (stagedScriptMeta || new Map()).entries()) {
    if (!validScriptIds.has(scId)) continue;
    const g = ensureGroup(meta.sourceName, meta.sourceKind);
    g.scriptIds.push(scId);
    for (const vk of meta?.addedVarKeys || []) {
      if (!g.addedVarKeys.includes(vk)) g.addedVarKeys.push(vk);
    }
    const liveSc = (finalThContainer.scripts || []).find(
      (s) => String(s?.id || '') === scId
    );
    g.itemNames.push(`[脚本] ${String(liveSc?.name || meta.name || scId)}`);
  }

  for (const g of bySource.values()) {
    list.unshift({
      batchId: `pbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      sourceName: g.sourceName,
      sourceKind: g.sourceKind,
      stitchedAt: new Date().toISOString(),
      itemIds: g.itemIds,
      regexIds: g.regexIds,
      scriptIds: g.scriptIds,
      addedVarKeys: g.addedVarKeys,
      itemNames: g.itemNames,
    });
  }

  settings.ledger.presets[savedPresetName] = list;
  saveSettings();
}

function removePresetBatchRecord(presetName, batchId) {
  const settings = getSettings();
  const cur = settings.ledger.presets[presetName];
  if (!Array.isArray(cur)) return;
  settings.ledger.presets[presetName] = cur.filter((b) => b.batchId !== batchId);
  saveSettings();
}

function getWorldbookBatches(bookName) {
  if (!bookName || bookName === '__NEW_BLANK__') return [];
  const settings = getSettings();
  const list = settings.ledger.worldbooks[bookName];
  return Array.isArray(list) ? list : [];
}

function commitStagedWbLedgerBatches({ baseBookName, savedBookName, stagedMeta, finalWorldData }) {
  const settings = getSettings();
  const validUids = new Set(
    Object.values(finalWorldData?.entries || {}).map((e) => Number(e.uid))
  );

  let list = [];
  if (baseBookName && baseBookName !== '__NEW_BLANK__' && baseBookName !== savedBookName) {
    list = deepClone(settings.ledger.worldbooks[baseBookName] || [])
      .map((b) => ({
        ...b,
        uids: (b.uids || []).filter((u) => validUids.has(Number(u))),
      }))
      .filter((b) => b.uids.length > 0);
  } else {
    list = (settings.ledger.worldbooks[savedBookName] || [])
      .map((b) => ({
        ...b,
        uids: (b.uids || []).filter((u) => validUids.has(Number(u))),
      }))
      .filter((b) => b.uids.length > 0);
  }

  const bySource = new Map();
  for (const [uid, meta] of (stagedMeta || new Map()).entries()) {
    if (!validUids.has(Number(uid))) continue;
    const key = `${meta.sourceKind}::${meta.sourceName}`;
    if (!bySource.has(key)) {
      bySource.set(key, {
        sourceName: meta.sourceName,
        sourceKind: meta.sourceKind,
        uids: [],
        itemNames: [],
      });
    }
    const g = bySource.get(key);
    g.uids.push(Number(uid));
    const liveEntry = finalWorldData.entries[String(uid)];
    g.itemNames.push(String(liveEntry?.comment || meta.name || `#${uid}`));
  }

  for (const g of bySource.values()) {
    const batchId = `wbatch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    for (const u of g.uids) {
      const e = finalWorldData.entries[String(u)];
      if (e) {
        e.extensions = {
          ...(e.extensions || {}),
          st_prompt_stitcher: { batchId, sourceName: g.sourceName },
        };
      }
    }
    list.unshift({
      batchId,
      sourceName: g.sourceName,
      sourceKind: g.sourceKind,
      stitchedAt: new Date().toISOString(),
      uids: g.uids,
      itemNames: g.itemNames,
    });
  }

  settings.ledger.worldbooks[savedBookName] = list;
  saveSettings();
}

function removeWorldbookBatchRecord(bookName, batchId) {
  const settings = getSettings();
  const cur = settings.ledger.worldbooks[bookName];
  if (!Array.isArray(cur)) return;
  settings.ledger.worldbooks[bookName] = cur.filter((b) => b.batchId !== batchId);
  saveSettings();
}

/* ============================================================================
 * 同源版本检查与一键更新器
 * ========================================================================== */

async function checkExtensionUpdateStatus({ manual = false } = {}) {
  if (state.isCheckingUpdate) return false;
  if (!manual) {
    try {
      const lastTs = Number(sessionStorage.getItem(SESSION_UPDATE_TS_KEY) || '0');
      if (Date.now() - lastTs < UPDATE_CHECK_COOLDOWN_MS) {
        if (sessionStorage.getItem(SESSION_HAS_UPDATE_KEY) === '1') {
          state.updateAvailable = true;
          renderSettingsUpdateBanner();
          if (state.modalOpen) renderWorkbenchModal();
        }
        return state.updateAvailable;
      }
    } catch (_e) {}
  }

  state.isCheckingUpdate = true;
  renderSettingsUpdateBanner();

  try {
    const headers = getRequestHeadersJson();
    let extType = 'local';
    try {
      const discResp = await fetch('/api/extensions/discover');
      if (discResp.ok) {
        const list = await discResp.json();
        if (Array.isArray(list)) {
          const found = list.find(
            (x) =>
              String(x?.name || '') === EXTENSION_FOLDER ||
              String(x?.name || '').endsWith(`/${MODULE_ID}`) ||
              String(x?.name || '') === MODULE_ID
          );
          if (found?.type) extType = found.type;
        }
      }
    } catch (_e) {}

    const isGlobal = extType === 'global';
    state.updateScopeGlobal = isGlobal;

    const verResp = await fetch('/api/extensions/version', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        extensionName: EXTENSION_FOLDER,
        global: isGlobal,
      }),
    });

    if (!verResp.ok) {
      if (manual) {
        notifyToast('info', '当前为本地目录安装（非 Git 克隆），无需在线检查更新。');
      }
      return false;
    }

    const verInfo = await verResp.json();
    try {
      sessionStorage.setItem(SESSION_UPDATE_TS_KEY, String(Date.now()));
    } catch (_e) {}

    const upToDate = verInfo?.isUpToDate !== false;
    state.updateAvailable = !upToDate;

    try {
      sessionStorage.setItem(SESSION_HAS_UPDATE_KEY, state.updateAvailable ? '1' : '0');
    } catch (_e) {}

    if (state.updateAvailable) {
      state.updateDismissedThisSession = false;
      if (manual || !state.hasShownAutoUpdateToast) {
        state.hasShownAutoUpdateToast = true;
        notifyToast('info', '《预设与世界书缝合管理》有新版本可用，可在工作台顶部直接更新。');
      }
    } else if (manual) {
      notifyToast('success', `当前已是最新版本 (v${CURRENT_EXT_VERSION})。`);
    }

    return state.updateAvailable;
  } catch (err) {
    if (manual) {
      notifyToast('warning', `检查更新未完成：${err?.message || err}`);
    }
    return false;
  } finally {
    state.isCheckingUpdate = false;
    renderSettingsUpdateBanner();
    if (state.modalOpen) renderWorkbenchModal();
  }
}

async function performExtensionSelfUpdate() {
  if (state.isUpdatingExtension) return;
  state.isUpdatingExtension = true;
  renderSettingsUpdateBanner();
  if (state.modalOpen) renderWorkbenchModal();

  try {
    const resp = await fetch('/api/extensions/update', {
      method: 'POST',
      headers: getRequestHeadersJson(),
      body: JSON.stringify({
        extensionName: EXTENSION_FOLDER,
        global: state.updateScopeGlobal,
      }),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    try {
      sessionStorage.removeItem(SESSION_HAS_UPDATE_KEY);
      sessionStorage.removeItem(SESSION_UPDATE_TS_KEY);
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (_e) {}

    notifyToast('success', '更新完成，正在刷新页面…');
    setTimeout(() => {
      window.location.reload();
    }, 800);
  } catch (err) {
    state.isUpdatingExtension = false;
    notifyToast('error', `自动更新失败：${err?.message || err}`);
    renderSettingsUpdateBanner();
    if (state.modalOpen) renderWorkbenchModal();
  }
}

/* ============================================================================
 * 状态同步与查询辅助
 * ========================================================================== */

function getExternalPresets() {
  return [...state.externalFiles.values()].filter((f) => f.kind === 'preset');
}

function getExternalWorldbooks() {
  return [...state.externalFiles.values()].filter((f) => f.kind === 'worldbook');
}

function isUsingPresetSource() {
  return (
    state.mode === 'preset' ||
    (state.mode === 'convert' && state.convertDir === 'preset_to_wb')
  );
}

function isUsingPresetTarget() {
  if (state.workspaceView === 'manage') {
    return state.manageDomain === 'preset';
  }
  return (
    state.mode === 'preset' ||
    (state.mode === 'convert' && state.convertDir === 'wb_to_preset')
  );
}

function syncDefaultSelections() {
  refreshHostPresetNames();
  refreshHostWorldbookNames();

  const activePreset = getActiveOpenAiPresetName();
  const extPresets = getExternalPresets();
  const extWbs = getExternalWorldbooks();

  // 1) 先确定右侧目标预设（默认当前激活预设）
  if (!state.presetTargetName || !state.hostPresetNames.includes(state.presetTargetName)) {
    state.presetTargetName = activePreset || state.hostPresetNames[0] || '';
    state.presetNewNameDirty = false;
  }
  if (!state.presetNewNameDirty) {
    state.presetNewName = `${state.presetTargetName || '默认预设'}_缝合`;
  }

  // 2) 左侧源预设：默认优先选酒馆内另一个不同的预设，直接支持「酒馆内俩预设互缝」
  if (state.presetSourceType === 'host') {
    if (!state.presetSourceKey || !state.hostPresetNames.includes(state.presetSourceKey)) {
      const anotherHostPreset = state.hostPresetNames.find((n) => n !== state.presetTargetName);
      state.presetSourceKey = anotherHostPreset || activePreset || state.hostPresetNames[0] || '';
    }
  } else if (!state.presetSourceKey || !state.externalFiles.has(state.presetSourceKey)) {
    if (extPresets.length > 0) {
      state.presetSourceKey = extPresets[0].id;
    } else {
      state.presetSourceType = 'host';
      const anotherHostPreset = state.hostPresetNames.find((n) => n !== state.presetTargetName);
      state.presetSourceKey = anotherHostPreset || activePreset || state.hostPresetNames[0] || '';
    }
  }

  // 3) 右侧目标世界书：优先自动选中当前角色卡/当前存档绑定的世界书，其次再回退第一本已安装世界书
  const preferredCardWb = getActiveCardPreferredWorldbookName();
  if (
    !state.wbTargetName ||
    (state.wbTargetName === '__NEW_BLANK__' &&
      !state.wbUserExplicitlyPickedBlank &&
      state.hostWorldbookNames.length > 0) ||
    (state.wbTargetName !== '__NEW_BLANK__' &&
      !state.hostWorldbookNames.includes(state.wbTargetName))
  ) {
    state.wbTargetName =
      preferredCardWb || state.hostWorldbookNames[0] || '__NEW_BLANK__';
    state.wbNewNameDirty = false;
  }
  if (state.wbTargetName === '__NEW_BLANK__' && state.wbSaveMode === 'overwrite') {
    state.wbSaveMode = 'save_as';
  }

  // 4) 左侧源世界书：若酒馆内有多本世界书，默认优先选与右侧不同的另一本世界书
  if (state.wbSourceType === 'host') {
    if (!state.wbSourceKey || !state.hostWorldbookNames.includes(state.wbSourceKey)) {
      const anotherHostWb = state.hostWorldbookNames.find((n) => n !== state.wbTargetName);
      state.wbSourceKey = anotherHostWb || state.hostWorldbookNames[0] || '';
    }
  } else if (!state.wbSourceKey || !state.externalFiles.has(state.wbSourceKey)) {
    if (extWbs.length > 0) {
      state.wbSourceKey = extWbs[0].id;
    } else {
      state.wbSourceType = 'host';
      const anotherHostWb = state.hostWorldbookNames.find((n) => n !== state.wbTargetName);
      state.wbSourceKey = anotherHostWb || state.hostWorldbookNames[0] || '';
    }
  }

  if (!state.wbNewNameDirty) {
    if (state.wbTargetName && state.wbTargetName !== '__NEW_BLANK__') {
      state.wbNewName = `${state.wbTargetName}_缝合`;
    } else {
      const stem = isUsingPresetSource()
        ? getActivePresetSourceTitle() || '预设提取'
        : getActiveWorldbookSourceTitle() || '新建世界书';
      state.wbNewName = `${stem}_世界书`;
    }
  }

  resetPresetDraftFromHost(false);
  resetWbDraftFromHost(false);
}

function getActiveCardPreferredWorldbookName() {
  const known = Array.isArray(state.hostWorldbookNames) ? state.hostWorldbookNames : [];
  const matchKnown = (candidate) => {
    const clean = String(candidate || '')
      .trim()
      .replace(/\.json$/i, '');
    if (!clean) return '';
    if (known.length === 0) return clean;
    const exact = known.find((n) => n === clean);
    if (exact) return exact;
    const ci = known.find((n) => n.toLowerCase() === clean.toLowerCase());
    return ci || '';
  };

  try {
    const ctx = getContext();
    if (ctx && !ctx.groupId && ctx.characterId !== undefined && ctx.characterId !== null && ctx.characterId !== '') {
      const ch = ctx.characters?.[Number(ctx.characterId)];
      const cardWorld = matchKnown(ch?.data?.extensions?.world);
      if (cardWorld) return cardWorld;

      const avatarStem = String(ch?.avatar || '').replace(/\.[^/.]+$/, '');
      const charLore = ctx.extensionSettings?.world_info?.charLore;
      if (avatarStem && Array.isArray(charLore)) {
        const rec = charLore.find((x) => String(x?.name || '') === avatarStem);
        if (Array.isArray(rec?.extraBooks)) {
          for (const eb of rec.extraBooks) {
            const hit = matchKnown(eb);
            if (hit) return hit;
          }
        }
      }
    }

    const chatWorld = matchKnown(ctx?.chatMetadata?.world_info);
    if (chatWorld) return chatWorld;

    const editorSelected = matchKnown(
      document.querySelector('#world_editor_select option:checked')?.textContent
    );
    if (editorSelected) return editorSelected;

    const activeGlobals = state.hostWorldInfoModule?.selected_world_info;
    if (Array.isArray(activeGlobals)) {
      for (const gw of activeGlobals) {
        const hit = matchKnown(gw);
        if (hit) return hit;
      }
    }
  } catch (_e) {}
  return '';
}

function getActivePresetSourceData() {
  if (state.presetSourceType === 'external') {
    return state.externalFiles.get(state.presetSourceKey)?.presetData || null;
  }
  if (!state.presetSourceKey) return null;
  return readHostOpenAiPreset(state.presetSourceKey);
}

function getActivePresetSourceTitle() {
  if (state.presetSourceType === 'external') {
    return state.externalFiles.get(state.presetSourceKey)?.sourceTitle || '';
  }
  return state.presetSourceKey || '';
}

function getActiveWorldbookSourceDataSync() {
  if (state.wbSourceType === 'external') {
    return state.externalFiles.get(state.wbSourceKey)?.worldData || null;
  }
  if (!state.wbSourceKey) return null;
  return state.loadedHostWorldbooks.get(state.wbSourceKey) || null;
}

function getActiveWorldbookSourceTitle() {
  if (state.wbSourceType === 'external') {
    return state.externalFiles.get(state.wbSourceKey)?.sourceTitle || '';
  }
  return state.wbSourceKey || '';
}

async function ensureActiveResourcesHydrated({ forceRefreshWorldbooks = false } = {}) {
  syncLiveActivePresetFromHostPanel();
  await fetchHostWorldbookListFromApi({ force: forceRefreshWorldbooks });
  syncDefaultSelections();

  const tasks = [];
  if (state.presetSourceType === 'host' && state.presetSourceKey) {
    tasks.push(hydrateHostOpenAiPresetIfNeeded(state.presetSourceKey));
  }
  if (state.presetTargetName) {
    tasks.push(hydrateHostOpenAiPresetIfNeeded(state.presetTargetName));
  }
  if (
    state.wbSourceType === 'host' &&
    state.wbSourceKey &&
    (forceRefreshWorldbooks || !state.loadedHostWorldbooks.has(state.wbSourceKey))
  ) {
    tasks.push(
      readHostWorldbook(state.wbSourceKey, { forceRefresh: forceRefreshWorldbooks }).catch((e) => {
        console.warn(`[${MODULE_ID}] 加载源世界书 "${state.wbSourceKey}" 失败:`, e);
      })
    );
  }
  if (
    state.wbTargetName &&
    state.wbTargetName !== '__NEW_BLANK__' &&
    (forceRefreshWorldbooks || !state.loadedHostWorldbooks.has(state.wbTargetName))
  ) {
    tasks.push(
      readHostWorldbook(state.wbTargetName, { forceRefresh: forceRefreshWorldbooks }).catch((e) => {
        console.warn(`[${MODULE_ID}] 加载目标世界书 "${state.wbTargetName}" 失败:`, e);
      })
    );
  }
  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
  resetPresetDraftFromHost(false);
  resetWbDraftFromHost(false);
}

function getFilteredPresetSourceItems() {
  if (
    state.presetSourceFilter === 'regex_only' ||
    state.presetSourceFilter === 'script_only'
  ) {
    return [];
  }
  const srcData = getActivePresetSourceData();
  const allItems = extractPresetInspectItems(srcData);
  const q = state.presetSourceSearch.trim().toLowerCase();

  return allItems.filter((item) => {
    if (
      state.presetSourceFilter === 'custom' ||
      state.presetSourceFilter === 'prompt_only'
    ) {
      if (item.isBuiltin) return false;
    } else if (state.presetSourceFilter === 'with_builtin') {
      if (item.isPureMarker) return false;
      if (item.isBuiltin && !item.content.trim()) return false;
    } else if (state.presetSourceFilter === 'enabled') {
      if (item.isPureMarker || !item.enabled) return false;
    }
    if (q) {
      const hay = `${item.name}\n${item.identifier}\n${item.content}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredPresetSourceRegexItems() {
  if (
    state.presetSourceFilter === 'prompt_only' ||
    state.presetSourceFilter === 'script_only'
  ) {
    return [];
  }
  const srcData = getActivePresetSourceData();
  const allRegexes = extractPresetRegexInspectItems(srcData);
  const q = state.presetSourceSearch.trim().toLowerCase();

  return allRegexes.filter((rx) => {
    if (state.presetSourceFilter === 'enabled' && !rx.enabled) return false;
    if (q) {
      const hay = `${rx.scriptName}\n${rx.findRegex}\n${rx.replaceString}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getFilteredPresetSourceScriptItems() {
  if (
    state.presetSourceFilter === 'prompt_only' ||
    state.presetSourceFilter === 'regex_only'
  ) {
    return [];
  }
  const srcData = getActivePresetSourceData();
  const allScripts = extractPresetHelperScriptInspectItems(srcData);
  const q = state.presetSourceSearch.trim().toLowerCase();

  return allScripts.filter((sc) => {
    if (state.presetSourceFilter === 'enabled' && !sc.enabled) return false;
    if (q) {
      const hay = `${sc.name}\n${sc.buttonNames.join(' ')}\n${sc.info}\n${sc.content}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getCheckedPresetModulesInOrder() {
  const srcData = getActivePresetSourceData();
  const allItems = extractPresetInspectItems(srcData);
  return allItems.filter(
    (item) => !item.isPureMarker && state.selectedPresetItemIds.has(item.identifier)
  );
}

function getCheckedPresetRegexesInOrder() {
  const srcData = getActivePresetSourceData();
  const allRegexes = extractPresetRegexInspectItems(srcData);
  return allRegexes.filter((rx) => state.selectedPresetRegexIds.has(rx.id));
}

function getCheckedPresetScriptsInOrder() {
  const srcData = getActivePresetSourceData();
  const allScripts = extractPresetHelperScriptInspectItems(srcData);
  return allScripts.filter((sc) => state.selectedPresetScriptIds.has(sc.id));
}

function getFilteredWorldbookSourceItems(allItems = extractWorldbookInspectItems(getActiveWorldbookSourceDataSync(), null, state.wbSourceOrderSortDir)) {
  const q = state.wbSourceSearch.trim().toLowerCase();

  return allItems.filter((item) => {
    if (state.wbSourceFilter === 'constant' && !item.constant) return false;
    if (state.wbSourceFilter === 'keyword' && item.constant) return false;
    if (state.wbSourceFilter === 'enabled' && !item.enabled) return false;
    if (q) {
      const hay = `${item.title}\n${item.keys.join(' ')}\n${item.content}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getCheckedWorldbookEntriesInOrder() {
  const srcData = getActiveWorldbookSourceDataSync();
  const allItems = extractWorldbookInspectItems(srcData, null, state.wbSourceOrderSortDir);
  return allItems.filter((item) => state.selectedWbItemUids.has(item.uid));
}

function formatShortTime(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (_e) {
    return '';
  }
}

/* ============================================================================
 * 干净原生酒馆风格 UI 渲染层（去 Emoji、全高左右条目对照、任意条目前后插入线）
 * ========================================================================== */

function applySourceTargetDomainPair(srcDomain, tgtDomain) {
  if (srcDomain === 'preset' && tgtDomain === 'preset') {
    state.mode = 'preset';
  } else if (srcDomain === 'worldbook' && tgtDomain === 'worldbook') {
    state.mode = 'worldbook';
  } else if (srcDomain === 'preset' && tgtDomain === 'worldbook') {
    state.mode = 'convert';
    state.convertDir = 'preset_to_wb';
  } else {
    state.mode = 'convert';
    state.convertDir = 'wb_to_preset';
  }
}

function buildUnifiedAnySourceOptionsHtml() {
  const usingPresetSrc = isUsingPresetSource();
  const extPresets = getExternalPresets();
  const extWbs = getExternalWorldbooks();
  const activePreset = getActiveOpenAiPresetName();

  const hostPresetOpts = state.hostPresetNames
    .map((n) => {
      const isSel =
        usingPresetSrc && state.presetSourceType === 'host' && n === state.presetSourceKey;
      return `<option value="preset_host::${escapeAttr(n)}" ${isSel ? 'selected' : ''}>[预设] ${escapeHtml(n)}${n === activePreset ? ' · 当前' : ''}</option>`;
    })
    .join('');

  const hostWbOpts = state.hostWorldbookNames
    .map((n) => {
      const isSel = !usingPresetSrc && state.wbSourceType === 'host' && n === state.wbSourceKey;
      return `<option value="wb_host::${escapeAttr(n)}" ${isSel ? 'selected' : ''}>[世界书] ${escapeHtml(n)}</option>`;
    })
    .join('');

  const extOpts = [
    ...extPresets.map((f) => {
      const isSel =
        usingPresetSrc && state.presetSourceType === 'external' && f.id === state.presetSourceKey;
      return `<option value="preset_ext::${escapeAttr(f.id)}" ${isSel ? 'selected' : ''}>[本地预设] ${escapeHtml(f.sourceTitle)}</option>`;
    }),
    ...extWbs.map((f) => {
      const isSel =
        !usingPresetSrc && state.wbSourceType === 'external' && f.id === state.wbSourceKey;
      return `<option value="wb_ext::${escapeAttr(f.id)}" ${isSel ? 'selected' : ''}>[本地世界书] ${escapeHtml(f.sourceTitle)}</option>`;
    }),
  ].join('');

  return (
    (extOpts ? `<optgroup label="本地打开的文件（免导入）">${extOpts}</optgroup>` : '') +
    (hostPresetOpts
      ? `<optgroup label="酒馆内已安装预设">${hostPresetOpts}</optgroup>`
      : '') +
    (hostWbOpts
      ? `<optgroup label="酒馆内已安装世界书">${hostWbOpts}</optgroup>`
      : '') +
    (!hostPresetOpts && !hostWbOpts && !extOpts
      ? '<option value="">暂无可用预设或世界书</option>'
      : '')
  );
}

function buildUnifiedAnyTargetOptionsHtml() {
  const usingPresetTgt = isUsingPresetTarget();
  const activePreset = getActiveOpenAiPresetName();
  const isBlankWb = !usingPresetTgt && state.wbTargetName === '__NEW_BLANK__';

  const hostPresetOpts = state.hostPresetNames
    .map((n) => {
      const isSel = usingPresetTgt && n === state.presetTargetName;
      return `<option value="preset_target::${escapeAttr(n)}" ${isSel ? 'selected' : ''}>[预设] ${escapeHtml(n)}${n === activePreset ? ' [当前]' : ''}</option>`;
    })
    .join('');

  const hostWbOpts = [
    ...state.hostWorldbookNames.map((n) => {
      const isSel = !usingPresetTgt && n === state.wbTargetName;
      return `<option value="wb_target::${escapeAttr(n)}" ${isSel ? 'selected' : ''}>[世界书] ${escapeHtml(n)}</option>`;
    }),
    `<option value="wb_target::__NEW_BLANK__" ${isBlankWb ? 'selected' : ''}>[世界书] + 新建空白世界书</option>`,
  ].join('');

  return (
    (hostPresetOpts ? `<optgroup label="缝入酒馆内预设">${hostPresetOpts}</optgroup>` : '') +
    `<optgroup label="缝入酒馆内世界书">${hostWbOpts}</optgroup>`
  );
}

function getCurrentSourceSummary() {
  if (isUsingPresetSource()) {
    if (state.presetSourceType === 'external') {
      const f = state.externalFiles.get(state.presetSourceKey);
      return {
        kindBadge: '本地预设',
        name: f?.sourceTitle || '未选本地预设',
        selectedVal: `preset_ext::${state.presetSourceKey}`,
        defaultTab: 'external',
      };
    }
    return {
      kindBadge: '预设',
      name: state.presetSourceKey || '未选预设',
      selectedVal: `preset_host::${state.presetSourceKey}`,
      defaultTab: 'preset',
    };
  }

  if (state.wbSourceType === 'external') {
    const f = state.externalFiles.get(state.wbSourceKey);
    return {
      kindBadge: '本地世界书',
      name: f?.sourceTitle || '未选本地世界书',
      selectedVal: `wb_ext::${state.wbSourceKey}`,
      defaultTab: 'external',
    };
  }
  return {
    kindBadge: '世界书',
    name: state.wbSourceKey || '未选世界书',
    selectedVal: `wb_host::${state.wbSourceKey}`,
    defaultTab: 'worldbook',
  };
}

function getCurrentTargetSummary() {
  if (isUsingPresetTarget()) {
    return {
      kindBadge: '预设',
      name: state.presetTargetName || '未选预设',
      selectedVal: `preset_target::${state.presetTargetName}`,
      defaultTab: 'preset',
    };
  }
  const isBlank = state.wbTargetName === '__NEW_BLANK__';
  return {
    kindBadge: '世界书',
    name: isBlank ? '+ 新建空白世界书' : state.wbTargetName || '未选世界书',
    selectedVal: `wb_target::${state.wbTargetName || '__NEW_BLANK__'}`,
    defaultTab: 'worldbook',
  };
}

function renderPickerTriggerHtml(side, { compactMobile = false } = {}) {
  const isSource = side === 'source';
  const info = isSource ? getCurrentSourceSummary() : getCurrentTargetSummary();
  const isOpen = state.pickerOpenFor === side;
  const tagText = compactMobile
    ? isSource
      ? '源 A'
      : '进 B'
    : info.kindBadge;
  return `
    <button type="button"
            data-stn-part="field" aria-expanded="${isOpen}" class="st-ps-picker-trigger ${isOpen ? 'is-open' : ''}"
            data-action="toggle-resource-picker"
            data-side="${side}"
            title="${escapeAttr(`[${info.kindBadge}] ${info.name}（点击搜索或切换）`)}">
      <span data-stn-part="badge" class="st-ps-trig-kind ${isSource ? '' : 'is-target'}">${escapeHtml(tagText)}</span>
      <span class="st-ps-trig-name">${escapeHtml(info.name)}</span>
      <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}"></i>
    </button>
  `;
}

// Match against the entire library, but only create the next page of buttons.
function getResourcePickerPage(start = 0) {
  const side = state.pickerOpenFor;
  const isSource = side === 'source';
  const currentInfo = isSource ? getCurrentSourceSummary() : getCurrentTargetSummary();
  const activePreset = getActiveOpenAiPresetName();
  const extPresets = getExternalPresets();
  const extWbs = getExternalWorldbooks();
  const q = state.pickerSearch.trim().toLowerCase();

  const presetItems = state.hostPresetNames.map((n) => ({
    tab: 'preset',
    kindLabel: '预设',
    title: n,
    badge: n === activePreset ? '当前使用' : '',
    val: isSource ? `preset_host::${n}` : `preset_target::${n}`,
  }));

  const wbItems = [
    ...(!isSource
      ? [
          {
            tab: 'worldbook',
            kindLabel: '新建',
            title: '+ 新建空白世界书',
            badge: '空白底板',
            val: 'wb_target::__NEW_BLANK__',
          },
        ]
      : []),
    ...state.hostWorldbookNames.map((n) => ({
      tab: 'worldbook',
      kindLabel: '世界书',
      title: n,
      badge: '',
      val: isSource ? `wb_host::${n}` : `wb_target::${n}`,
    })),
  ];

  const extItems = isSource
    ? [
        ...extPresets.map((f) => ({
          tab: 'external',
          kindLabel: '本地预设',
          title: f.sourceTitle,
          badge: f.fileName || '',
          val: `preset_ext::${f.id}`,
        })),
        ...extWbs.map((f) => ({
          tab: 'external',
          kindLabel: '本地世界书',
          title: f.sourceTitle,
          badge: f.fileName || '',
          val: `wb_ext::${f.id}`,
        })),
      ]
    : [];

  const matchQuery = (item) => !q || item.title.toLowerCase().includes(q);
  const filteredPresets = presetItems.filter(matchQuery);
  const filteredWbs = wbItems.filter(matchQuery);
  const filteredExts = extItems.filter(matchQuery);

  let activeTab = state.pickerTab;
  if (!isSource && activeTab === 'external') activeTab = 'preset';

  let listToShow = [];
  if (activeTab === 'preset') listToShow = filteredPresets;
  else if (activeTab === 'worldbook') listToShow = filteredWbs;
  else if (activeTab === 'external') listToShow = filteredExts;
  else listToShow = [...filteredPresets, ...filteredWbs, ...filteredExts];

  // Keep a distant selection visible without duplicating it in a later page.
  const selectedIndex = listToShow.findIndex((item) => item.val === currentInfo.selectedVal);
  if (selectedIndex >= SEARCH_BATCH) {
    listToShow.unshift(...listToShow.splice(selectedIndex, 1));
  }
  const page = listToShow.slice(start, start + SEARCH_BATCH);
  const end = start + page.length;
  const rowsHtml =
    listToShow.length === 0
      ? `<div class="st-ps-picker-empty">
          ${
            activeTab === 'external' && extItems.length === 0
              ? '尚未打开本地文件，可点击下方按钮免导入打开本地预设 / 世界书 JSON 或角色卡 PNG'
              : q
                ? `当前分类下未找到包含「${escapeHtml(state.pickerSearch)}」的项（可切上方「全部」查看）`
                : '当前分类暂无条目'
          }
        </div>`
      : page
          .map((item) => {
            const isSelected = item.val === currentInfo.selectedVal;
            return `
              <button type="button"
                      data-stn-part="option" aria-pressed="${isSelected}" class="st-ps-picker-item ${isSelected ? 'is-selected' : ''}"
                      data-action="pick-resource-item"
                      data-side="${side}"
                      data-val="${escapeAttr(item.val)}">
                <span data-stn-part="badge" class="st-ps-picker-item-kind ${item.tab === 'worldbook' ? 'is-wb' : item.tab === 'external' ? 'is-ext' : ''}">${escapeHtml(item.kindLabel)}</span>
                <span class="st-ps-picker-item-title">${escapeHtml(item.title)}</span>
                ${item.badge ? `<span data-stn-part="badge" class="st-ps-meta-tag">${escapeHtml(item.badge)}</span>` : ''}
                ${isSelected ? '<span class="st-ps-picker-check">✓</span>' : ''}
              </button>
            `;
          })
          .join('') +
        (end < listToShow.length
          ? `<button type="button" class="menu_button interactable st-ps-compact-btn" style="width:100%;margin-top:6px;justify-content:center;" data-action="more-picker-items" data-next="${end}">加载更多（${end} / ${listToShow.length}）</button>`
          : '');

  const counts = { preset: filteredPresets.length, worldbook: filteredWbs.length, external: filteredExts.length };
  counts.all = counts.preset + counts.worldbook + counts.external;
  return { rowsHtml, activeTab, counts };
}

function updateResourcePickerList(modal, moreButton = null) {
  const popover = modal.querySelector('[data-action="close-resource-picker"].st-ps-picker-backdrop');
  if (!popover) return;
  const { rowsHtml, activeTab, counts } = getResourcePickerPage(Number(moreButton?.dataset.next) || 0);
  if (moreButton) {
    moreButton.outerHTML = rowsHtml;
    return;
  }
  const list = popover.querySelector('[data-scroll-id="resource-picker-list"]');
  list.scrollTop = 0;
  list.innerHTML = rowsHtml;
  for (const button of popover.querySelectorAll('[data-action="set-picker-tab"]')) {
    button.classList.toggle('is-active', button.dataset.tab === activeTab);
    const count = button.querySelector('span');
    const value = String(counts[button.dataset.tab]);
    if (count.textContent !== value) count.textContent = value;
  }
  popover.querySelector('[data-expect]').dataset.expect = activeTab === 'worldbook' ? 'worldbook' : 'preset';
}

// The picker is a sibling overlay. Never tear down the editor behind it.
function syncResourcePickerOverlay(modal) {
  closeManagePopover(modal);
  modal.querySelector('[data-action="close-resource-picker"].st-ps-picker-backdrop')?.remove();
  for (const trigger of modal.querySelectorAll('[data-action="toggle-resource-picker"]')) {
    const open = trigger.dataset.side === state.pickerOpenFor;
    trigger.classList.toggle('is-open', open);
    const chevron = trigger.querySelector('i');
    if (chevron) chevron.className = open ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
  }
  if (state.pickerOpenFor) {
    modal.querySelector('.st-ps-window').insertAdjacentHTML('beforeend', renderResourcePickerPopoverHtml());
  }
}

function renderResourcePickerPopoverHtml() {
  const side = state.pickerOpenFor;
  if (side !== 'source' && side !== 'target') return '';
  const isSource = side === 'source';
  const { rowsHtml, activeTab, counts } = getResourcePickerPage();

  return `
    <div data-stn-part="overlay" class="st-ps-picker-backdrop" data-action="close-resource-picker">
      <div data-stn-part="dialog" data-stn-dialog="picker" role="dialog" aria-labelledby="st-ps-picker-heading" class="st-ps-picker-popover" data-stop-picker-close="1">
        <div data-stn-part="titlebar" class="st-ps-picker-head">
          <span id="st-ps-picker-heading" class="st-ps-picker-title">
            ${isSource ? '选择来源 A' : '选择目标 B'}
          </span>
          <div style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
            <button data-stn-intent="refresh" type="button" class="menu_button interactable st-ps-compact-btn" data-action="refresh-host-lists" aria-label="刷新" title="重新从酒馆同步最新预设与世界书条目">
              <i class="fa-solid fa-rotate"></i>
              <span>刷新</span>
            </button>
            <button type="button" class="st-ps-icon-act" data-action="close-resource-picker" title="关闭">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        <div class="st-ps-picker-toolbar">
          <div data-stn-part="segments" class="st-ps-picker-tabs">
            <button type="button" class="st-ps-picker-tab ${activeTab === 'preset' ? 'is-active' : ''}" data-action="set-picker-tab" data-tab="preset">
              只看预设 (<span>${counts.preset}</span>)
            </button>
            <button type="button" class="st-ps-picker-tab ${activeTab === 'worldbook' ? 'is-active' : ''}" data-action="set-picker-tab" data-tab="worldbook">
              只看世界书 (<span>${counts.worldbook}</span>)
            </button>
            ${
              isSource
                ? `<button type="button" class="st-ps-picker-tab ${activeTab === 'external' ? 'is-active' : ''}" data-action="set-picker-tab" data-tab="external">
                    本地文件 (<span>${counts.external}</span>)
                  </button>`
                : ''
            }
            <button type="button" class="st-ps-picker-tab ${activeTab === 'all' ? 'is-active' : ''}" data-action="set-picker-tab" data-tab="all">
              全部 (<span>${counts.all}</span>)
            </button>
          </div>

          <input data-stn-part="search" type="search" autocomplete="off"
                 class="text_pole st-ps-picker-search"
                 placeholder="输入名称搜索哪个预设、哪个世界书…"
                 value="${escapeAttr(state.pickerSearch)}"
                 data-input="resource-picker-search" />
        </div>

        <div class="st-ps-picker-list" data-scroll-id="resource-picker-list">
          ${rowsHtml}
        </div>

        <div data-stn-part="tools" class="st-ps-picker-foot">
          ${
            isSource
              ? `<button type="button" data-stn-intent="import" class="menu_button interactable st-ps-compact-btn" data-action="open-external-json" data-expect="${activeTab === 'worldbook' ? 'worldbook' : 'preset'}">
                  <i class="fa-solid fa-folder-open"></i>
                  <span>+ 免导入打开本地 JSON / 角色卡 PNG</span>
                </button>`
              : `<button data-stn-intent="import" type="button" class="menu_button interactable st-ps-compact-btn" data-action="import-host-resource" data-expect="${activeTab === 'worldbook' ? 'worldbook' : 'preset'}">
                  <i class="fa-solid fa-file-import"></i>
                  <span>+ 导入本地预设 / 世界书到酒馆</span>
                </button>`
          }
        </div>
      </div>
    </div>
  `;
}

// 先让浏览器画出已关闭的选择框，再触发酒馆的同步监听器和脚本加载。
function paintBeforePresetWork() {
  return new Promise(resolve => {
    const fallback = setTimeout(resolve, 100);
    requestAnimationFrame(() => setTimeout(() => {
      clearTimeout(fallback);
      resolve();
    }, 0));
  });
}

let switchingManagedPreset = false;
let worldbookPickTicket = 0;

async function switchManagedPreset(name) {
  if (switchingManagedPreset || state.isSavingPreset || state.isSavingWb) {
    notifyToast('info', '正在处理上一项操作，请稍候。');
    return false;
  }
  switchingManagedPreset = true;
  const modal = document.getElementById('stm_ps_workbench_modal');
  let label, previousLabel, timeout;
  const domain = state.manageDomain;
  try {
    const draft = state.presetDraft;
    const current = getActiveOpenAiPresetName();
    if (name === current && name === state.presetTargetName) {
      state.pickerOpenFor = '';
      renderWorkbenchModal();
      return false;
    }
    if (draft?.dirty && !await confirmUserAction('切换预设？', '切换会放弃当前未保存的编辑。', { okText: '放弃并切换', danger: true })) return false;
    if (!modal?.isConnected || state.presetDraft !== draft) return false;
    state.pickerOpenFor = '';
    syncResourcePickerOverlay(modal);
    if (name !== current) {
      label = modal.querySelector('.st-ps-manage-picker-slot .st-ps-trig-name');
      previousLabel = label?.textContent;
      if (label) label.textContent = '切换中…';
      if (domain === 'preset') cancelTokenCount(modal);
      const revision = draft?.dirty ? JSON.stringify(draft.data) : null;
      await paintBeforePresetWork();
      const host = await import(/* @vite-ignore */ '/scripts/openai.js').catch(() => null);
      if (!modal.isConnected || state.presetDraft !== draft || state.workspaceView !== 'manage') return false;
      // 仅限制面板等待时间，不重复触发切换，也不把超时当作已应用。
      await Promise.race([
        activateChatPreset(getContext(), name, host?.getPresetApplicationPromise),
        new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('酒馆还没确认切换。已保留原编辑内容，请在原生面板核对当前预设。')), 15000);
        }),
      ]);
      notifyHostResourcesMutated();
      if (draft?.dirty && JSON.stringify(draft.data) !== revision) {
        notifyToast('warning', '切换期间有新修改，已保留原预设草稿。');
        return false;
      }
    }
    return modal.isConnected && state.presetDraft === draft && state.workspaceView === 'manage'
      && state.manageDomain === domain;
  } catch (err) {
    notifyToast('warning', err?.message || '预设切换失败');
    return false;
  } finally {
    clearTimeout(timeout);
    if (label?.isConnected && label.textContent === '切换中…') label.textContent = previousLabel;
    switchingManagedPreset = false;
  }
}

async function applyPickedResourceValue(side, val) {
  const raw = String(val || '');
  if (!raw) return;

  if (side === 'source') {
    const curTgtDomain = isUsingPresetTarget() ? 'preset' : 'worldbook';
    if (raw.startsWith('preset_ext::')) {
      state.presetSourceType = 'external';
      state.presetSourceKey = raw.slice('preset_ext::'.length);
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      applySourceTargetDomainPair('preset', curTgtDomain);
    } else if (raw.startsWith('preset_host::')) {
      state.presetSourceType = 'host';
      state.presetSourceKey = raw.slice('preset_host::'.length);
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      applySourceTargetDomainPair('preset', curTgtDomain);
    } else if (raw.startsWith('wb_ext::')) {
      state.wbSourceType = 'external';
      state.wbSourceKey = raw.slice('wb_ext::'.length);
      state.selectedWbItemUids.clear();
      applySourceTargetDomainPair('worldbook', curTgtDomain);
    } else if (raw.startsWith('wb_host::')) {
      state.wbSourceType = 'host';
      state.wbSourceKey = raw.slice('wb_host::'.length);
      state.selectedWbItemUids.clear();
      applySourceTargetDomainPair('worldbook', curTgtDomain);
    }
    state.pickerOpenFor = '';
    await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
    renderWorkbenchModal();
    return;
  }

  if (side === 'target') {
    const curSrcDomain = isUsingPresetSource() ? 'preset' : 'worldbook';
    if (raw.startsWith('preset_target::')) {
      worldbookPickTicket++;
      const name = raw.slice('preset_target::'.length);
      if (state.workspaceView === 'manage' && !await switchManagedPreset(name)) return;
      state.presetTargetName = name;
      state.presetNewNameDirty = false;
      state.manageDomain = 'preset';
      state.manageSelectedPresetIds.clear();
      state.manageLastClickedPresetId = '';
      state.manageOrganize.preset = false;
      state.manageRegexOrganize = false;
      applySourceTargetDomainPair(curSrcDomain, 'preset');
      state.pickerOpenFor = '';
      if (state.workspaceView === 'manage') {
        // 原生切换已完成。直接读取当前面板，缺少数据时才按需加载该预设。
        resetPresetDraftFromHost(true);
        if (!state.presetDraft) {
          await hydrateHostOpenAiPresetIfNeeded(name);
          if (state.presetTargetName !== name || state.workspaceView !== 'manage') return;
          resetPresetDraftFromHost(false);
        }
      } else {
        await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
        resetPresetDraftFromHost(true);
      }
    } else if (raw.startsWith('wb_target::')) {
      const book = raw.slice('wb_target::'.length);
      if (state.workspaceView === 'manage') {
        if (state.isSavingWb || state.isSavingPreset || switchingManagedPreset) {
          notifyToast('info', '正在处理上一项操作，请稍候。');
          return;
        }
        const draft = state.wbDraft;
        const same = state.wbTargetName === book && draft?.baseName === book;
        const ticket = ++worldbookPickTicket;
        if (same && draft.hydrated && state.manageDomain === 'worldbook') {
          state.pickerOpenFor = '';
          syncResourcePickerOverlay(document.getElementById('stm_ps_workbench_modal'));
          return;
        }
        const picker = document.querySelector('#stm_ps_workbench_modal [data-scroll-id="resource-picker-list"]');
        const stale = () => ticket !== worldbookPickTicket || state.workspaceView !== 'manage' ||
          state.wbDraft !== draft || state.isSavingWb || state.isSavingPreset ||
          (picker && (!picker.isConnected || state.pickerOpenFor !== 'target'));
        // 只加载所选书，成功前不改变当前目标或丢弃编辑。
        if (book !== '__NEW_BLANK__' && !state.loadedHostWorldbooks.has(book)) {
          try {
            await readHostWorldbook(book);
          } catch (err) {
            if (!stale()) notifyToast('error', err?.message || '读取世界书失败');
            return;
          }
        }
        if (stale()) return;
        if (draft?.dirty && !same && !await confirmUserAction('切换世界书？', '切换会放弃当前世界书未保存的编辑。', { okText: '放弃并切换', danger: true })) return;
        if (stale()) return;
      }
      state.manageWbSearchLimit = SEARCH_BATCH;
      state.wbTargetName = book;
      state.wbUserExplicitlyPickedBlank = state.wbTargetName === '__NEW_BLANK__';
      state.wbNewNameDirty = false;
      state.manageDomain = 'worldbook';
      state.manageSelectedWbUids.clear();
      state.manageLastClickedWbUid = null;
      state.manageOrganize.worldbook = false;
      state.wbShowAllManageRows = false;
      if (state.wbTargetName === '__NEW_BLANK__') state.wbSaveMode = 'save_as';
      applySourceTargetDomainPair(curSrcDomain, 'worldbook');
      state.pickerOpenFor = '';
      if (state.workspaceView !== 'manage') await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
      resetWbDraftFromHost(state.workspaceView !== 'manage');
    }
    renderWorkbenchModal();
  }
}

function getStagedPresetSourceGroups() {
  const draft = state.presetDraft;
  if (!draft) return [];
  const hasPrompts = draft.stagedMeta && draft.stagedMeta.size > 0;
  const hasRegexes = draft.stagedRegexMeta && draft.stagedRegexMeta.size > 0;
  const hasScripts = draft.stagedScriptMeta && draft.stagedScriptMeta.size > 0;
  if (!hasPrompts && !hasRegexes && !hasScripts) return [];

  const promptMap = new Map(
    (draft.data?.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );
  const regexMap = new Map(
    (draft.data?.extensions?.regex_scripts || []).map((r) => [String(r?.id || ''), r])
  );
  const thContainer = extractRawTavernHelperContainer(draft.data);
  const scriptMap = new Map(
    (thContainer.scripts || []).map((s) => [String(s?.id || ''), s])
  );
  const groups = new Map();
  const ensureGroup = (srcName, srcKind) => {
    const clean = String(srcName || '外部预设');
    if (!groups.has(clean)) {
      groups.set(clean, {
        sourceName: clean,
        sourceKind: srcKind || 'preset',
        itemIds: [],
        regexIds: [],
        scriptIds: [],
        items: [],
      });
    }
    return groups.get(clean);
  };

  for (const [id, meta] of (draft.stagedMeta || new Map()).entries()) {
    if (!promptMap.has(id)) continue;
    const p = promptMap.get(id);
    const g = ensureGroup(meta?.sourceName, meta?.sourceKind);
    g.itemIds.push(id);
    g.items.push({
      id,
      kind: 'prompt',
      name: String(p?.name || meta?.name || id),
    });
  }

  for (const [rxId, meta] of (draft.stagedRegexMeta || new Map()).entries()) {
    if (!regexMap.has(rxId)) continue;
    const rx = regexMap.get(rxId);
    const g = ensureGroup(meta?.sourceName, meta?.sourceKind);
    g.regexIds.push(rxId);
    g.items.push({
      id: rxId,
      kind: 'regex',
      name: `[正则] ${String(rx?.scriptName || meta?.name || rxId)}`,
    });
  }

  for (const [scId, meta] of (draft.stagedScriptMeta || new Map()).entries()) {
    if (!scriptMap.has(scId)) continue;
    const sc = scriptMap.get(scId);
    const g = ensureGroup(meta?.sourceName, meta?.sourceKind);
    g.scriptIds.push(scId);
    g.items.push({
      id: scId,
      kind: 'script',
      name: `[脚本] ${String(sc?.name || meta?.name || scId)}`,
    });
  }

  return [...groups.values()];
}

function getStagedWbSourceGroups() {
  const draft = state.wbDraft;
  if (!draft || !draft.stagedMeta || draft.stagedMeta.size === 0) return [];
  const entriesObj = draft.data?.entries || {};
  const groups = new Map();
  for (const [uid, meta] of draft.stagedMeta.entries()) {
    const e = entriesObj[String(uid)];
    if (!e) continue;
    const srcName = String(meta?.sourceName || '外部世界书');
    if (!groups.has(srcName)) {
      groups.set(srcName, {
        sourceName: srcName,
        sourceKind: meta?.sourceKind || 'worldbook',
        uids: [],
        items: [],
      });
    }
    const g = groups.get(srcName);
    g.uids.push(Number(uid));
    g.items.push({
      uid: Number(uid),
      name: String(e?.comment || meta?.name || `#${uid}`),
    });
  }
  return [...groups.values()];
}

function getPendingItemsForInsertPicker() {
  const pending = state.insertPickerPending;
  const usingPresetSrc = isUsingPresetSource();
  if (usingPresetSrc) {
    const all = extractPresetInspectItems(getActivePresetSourceData()).filter(
      (x) => !x.isPureMarker
    );
    if (pending?.mode === 'single' && pending.itemId) {
      const hit = all.find((x) => x.identifier === pending.itemId);
      return hit ? [hit] : [];
    }
    if (pending?.mode === 'group' && Array.isArray(pending.itemIds)) {
      const idSet = new Set(pending.itemIds);
      return all.filter((x) => idSet.has(x.identifier));
    }
    return getCheckedPresetModulesInOrder();
  }
  const allWb = extractWorldbookInspectItems(getActiveWorldbookSourceDataSync());
  if (pending?.mode === 'single' && Number.isInteger(pending.uid)) {
    const hit = allWb.find((x) => x.uid === pending.uid);
    return hit ? [hit] : [];
  }
  return getCheckedWorldbookEntriesInOrder();
}

function describeCurrentTargetAnchorLabel() {
  if (isUsingPresetTarget()) {
    resetPresetDraftFromHost(false);
    const ordered = state.presetDraft
      ? extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder)
      : [];
    if (state.presetAnchorTargetId === '__TOP__') return '列表最顶部';
    if (state.presetAnchorTargetId === '__BOTTOM__') return '列表最末尾';
    const hit = ordered.find((x) => x.identifier === state.presetAnchorTargetId);
    const title = hit ? hit.slotLabel || hit.name : state.presetAnchorTargetId;
    return `在「${title}」${state.presetAnchorPos === 'before' ? '之前' : '之后'}`;
  }
  resetWbDraftFromHost(false);
  const ordered = state.wbDraft
    ? extractWorldbookInspectItems(state.wbDraft.data, getWbViewUids(state.wbDraft))
    : [];
  if (state.wbAnchorTargetUid === '__TOP__') return '列表最顶部';
  if (state.wbAnchorTargetUid === '__BOTTOM__') return '列表最末尾';
  const hit = ordered.find((x) => x.uid === Number(state.wbAnchorTargetUid));
  const title = hit ? hit.title : `#${state.wbAnchorTargetUid}`;
  return `在「${title}」${state.wbAnchorPos === 'before' ? '之前' : '之后'}`;
}

function getPendingCompanionRegexesForInsertPicker(pendingPromptItems) {
  if (!isUsingPresetSource() || !isUsingPresetTarget()) return [];
  const allRegexes = extractPresetRegexInspectItems(getActivePresetSourceData());
  if (allRegexes.length === 0) return [];

  const byId = new Map();
  for (const rx of getCheckedPresetRegexesInOrder()) {
    byId.set(rx.id, rx);
  }
  for (const item of pendingPromptItems || []) {
    for (const matched of findMatchingRegexesForPromptItem(item, allRegexes)) {
      if (!byId.has(matched.id)) {
        byId.set(matched.id, matched);
      }
    }
  }
  return [...byId.values()];
}

function renderInsertPositionPickerPopoverHtml(rowsOnly = false) {
  if (!state.insertPickerOpen) return '';
  const pendingItems = getPendingItemsForInsertPicker();
  if (pendingItems.length === 0) return '';

  const toPreset = isUsingPresetTarget();
  const usingPresetSrc = isUsingPresetSource();
  const srcData = usingPresetSrc ? getActivePresetSourceData() : null;
  const allSourcePromptItems = usingPresetSrc ? extractPresetInspectItems(srcData) : [];
  const allSourceRegexes =
    toPreset && usingPresetSrc ? extractPresetRegexInspectItems(srcData) : [];
  const allSourceScripts =
    toPreset && usingPresetSrc ? extractPresetHelperScriptInspectItems(srcData) : [];
  const sourceHelperVars =
    toPreset && usingPresetSrc ? extractPresetHelperVariablesObject(srcData) : {};
  const sourceHelperVarCount = Object.keys(sourceHelperVars || {}).length;

  const autoMatchedRegexes = getPendingCompanionRegexesForInsertPicker(pendingItems);
  const autoMatchedIdSet = new Set(autoMatchedRegexes.map((r) => r.id));
  const selectedRxCount = allSourceRegexes.filter((r) =>
    state.insertPickerSelectedRegexIds.has(r.id)
  ).length;
  const selectedScCount = allSourceScripts.filter((s) =>
    state.insertPickerSelectedScriptIds.has(s.id)
  ).length;

  if (toPreset) resetPresetDraftFromHost(false);
  const macroDiag =
    toPreset && usingPresetSrc
      ? findMacroChainDiagnosisForInsert(
          pendingItems,
          allSourcePromptItems,
          state.presetDraft?.data
        )
      : {
          isolatedWrapperItems: [],
          companionChainItems: [],
          unfedGateItems: [],
          suggestedEnabledWriterItems: [],
        };

  const srcGroupMap =
    toPreset && usingPresetSrc ? resolvePromptGroupNameMapForPreset(srcData) : new Map();
  const pendingGroupedCount = pendingItems.filter((it) =>
    srcGroupMap.has(it.identifier)
  ).length;

  const tgtSummary = getCurrentTargetSummary();
  const q = state.insertPickerSearch.trim().toLowerCase();
  const firstTitle = String(
    pendingItems[0]?.name || pendingItems[0]?.title || '已选条目'
  ).trim();
  const groupHint = state.insertPickerPending?.groupLabel
    ? `（分组：${state.insertPickerPending.groupLabel}）`
    : '';
  const summaryLabel =
    pendingItems.length === 1
      ? `即将放入 1 项：「${firstTitle}」${groupHint}`
      : `即将放入 ${pendingItems.length} 项：「${firstTitle}」等${groupHint}`;

  let targetRows = [];
  let hasChatHistory = false;
  let curAnchorTarget = '__BOTTOM__';
  let curAnchorPos = 'after';

  if (toPreset) {
    const draft = state.presetDraft;
    const ordered = draft
      ? extractPresetInspectItems(draft.data).filter((x) => x.inOrder)
      : [];
    hasChatHistory = ordered.some((x) => x.identifier === 'chatHistory');
    curAnchorTarget = state.presetAnchorTargetId || 'chatHistory';
    curAnchorPos = state.presetAnchorPos || 'before';
    targetRows = ordered.map((item, idx) => ({
      idx: idx + 1,
      id: item.identifier,
      title: item.slotLabel || item.name,
      badge: item.isPureMarker ? '系统槽' : item.isBuiltin ? '内置' : item.role,
      isStaged: Boolean(draft?.stagedMeta?.has(item.identifier)),
    }));
  } else {
    resetWbDraftFromHost(false);
    const draft = state.wbDraft;
    const ordered = draft
      ? extractWorldbookInspectItems(draft.data, getWbViewUids(draft))
      : [];
    curAnchorTarget = String(state.wbAnchorTargetUid ?? '__BOTTOM__');
    curAnchorPos = state.wbAnchorPos || 'after';
    targetRows = ordered.map((item, idx) => ({
      idx: idx + 1,
      id: String(item.uid),
      title: item.title,
      badge:
        item.position === 4
          ? `@D${item.depth}`
          : WB_POSITION_LABELS[item.position] || '角色前',
      isStaged: Boolean(draft?.stagedMeta?.has(item.uid)),
    }));
  }

  const filteredRows = targetRows.filter(
    (r) => !q || r.title.toLowerCase().includes(q) || String(r.idx) === q
  );
  const currentAnchorDesc = describeCurrentTargetAnchorLabel();

  const macroGuardHtml =
    macroDiag.isolatedWrapperItems.length > 0
      ? `<div class="st-ps-macro-guard-box">
          <div class="st-ps-macro-guard-title">
            <span class="st-ps-macro-tag">变量壳检测</span>
            <span>所选条目中有 ${macroDiag.isolatedWrapperItems.length} 条内容包裹在 <code>{{setvar}}</code> 变量壳内（B 中无对应输出口，直接原样放入不会发给 AI）：</span>
          </div>
          <div class="st-ps-macro-guard-opts">
            <button type="button"
                    data-stn-action="choice" aria-pressed="${state.insertPickerMacroMode === 'unwrap'}" class="st-ps-regex-chip ${state.insertPickerMacroMode === 'unwrap' ? 'is-selected' : ''}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="unwrap">
              <span data-stn-part="check-indicator" class="st-ps-regex-chip-box">${state.insertPickerMacroMode === 'unwrap' ? '✓' : ''}</span>
              <span>自动剥去 setvar 外壳转为直出提示词（推荐）</span>
            </button>
            ${
              macroDiag.companionChainItems.length > 0
                ? `<button type="button"
                          data-stn-action="choice" aria-pressed="${state.insertPickerMacroMode === 'bundle_chain'}" class="st-ps-regex-chip ${state.insertPickerMacroMode === 'bundle_chain' ? 'is-selected' : ''}"
                          data-action="set-insert-macro-mode"
                          data-macro-mode="bundle_chain"
                          title="${escapeAttr(`连带缝入：${macroDiag.companionChainItems.map((x) => x.name).join('、')}`)}">
                    <span data-stn-part="check-indicator" class="st-ps-regex-chip-box">${state.insertPickerMacroMode === 'bundle_chain' ? '✓' : ''}</span>
                    <span>保留变量壳，连带缝入总闸门与清零头 (+${macroDiag.companionChainItems.length}条)</span>
                  </button>`
                : ''
            }
            <button type="button"
                    data-stn-action="choice" aria-pressed="${state.insertPickerMacroMode === 'keep_raw'}" class="st-ps-regex-chip ${state.insertPickerMacroMode === 'keep_raw' ? 'is-selected' : ''}"
                    data-action="set-insert-macro-mode"
                    data-macro-mode="keep_raw">
              <span data-stn-part="check-indicator" class="st-ps-regex-chip-box">${state.insertPickerMacroMode === 'keep_raw' ? '✓' : ''}</span>
              <span>保持原样不处理</span>
            </button>
          </div>
        </div>`
      : macroDiag.unfedGateItems.length > 0 &&
          macroDiag.suggestedEnabledWriterItems.length > 0
        ? `<div class="st-ps-macro-guard-box">
            <div class="st-ps-macro-guard-title">
              <span class="st-ps-macro-tag">总闸门检测</span>
              <span>所选条目读取了 ${macroDiag.unfedGateItems[0].missingReadVars.length} 个宏变量，尚未包含对应的 <code>{{setvar}}</code> 子条目：</span>
            </div>
            <div class="st-ps-macro-guard-opts">
              <button type="button"
                      class="st-ps-beam-btn is-primary"
                      data-action="picker-include-gate-writers"
                      title="${escapeAttr(macroDiag.suggestedEnabledWriterItems.map((x) => x.name).join('、'))}">
                + 一键并入源预设已启用的关联变量条目与清零头 (+${macroDiag.suggestedEnabledWriterItems.length}条)
              </button>
            </div>
          </div>`
        : '';

  const rowsHtml =
    filteredRows.length === 0
      ? `<div class="st-ps-picker-empty">未在 B 中找到包含「${escapeHtml(state.insertPickerSearch)}」的条目</div>`
      : filteredRows
          .map(
            (r) => `
          <div data-stn-part="list-row" class="st-ps-pos-pick-row ${r.isStaged ? 'is-staged' : ''}">
            <span class="st-ps-idx">${r.idx}</span>
            <span class="st-ps-picker-item-title" title="${escapeAttr(r.title)}">${escapeHtml(r.title)}</span>
            <span data-stn-part="badge" class="st-ps-meta-tag">${escapeHtml(r.badge)}</span>
            ${r.isStaged ? '<span class="st-ps-staged-tag">新插入</span>' : ''}
            <div class="st-ps-pos-pick-acts">
              <button type="button"
                      data-stn-action="tool" class="st-ps-pos-chip"
                      data-action="confirm-insert-pos"
                      data-target="${escapeAttr(r.id)}"
                      data-pos="before">
                插在它前面
              </button>
              <button type="button"
                      data-stn-action="tool" class="st-ps-pos-chip is-active"
                      data-action="confirm-insert-pos"
                      data-target="${escapeAttr(r.id)}"
                      data-pos="after">
                插在它后面
              </button>
            </div>
          </div>`
          )
          .join('');

  if (rowsOnly) return rowsHtml;
  return `
    <div data-stn-part="overlay" class="st-ps-picker-backdrop" data-action="close-insert-pos-picker">
      <div data-stn-part="dialog" data-stn-dialog="picker" role="dialog" aria-labelledby="st-ps-picker-heading" class="st-ps-picker-popover st-ps-pos-picker-popover" data-stop-picker-close="1">
        <div data-stn-part="titlebar" class="st-ps-picker-head">
          <div style="min-width:0;flex:1;">
            <div id="st-ps-picker-heading" class="st-ps-picker-title">选择放进 B（${escapeHtml(tgtSummary.name)}）的哪个位置</div>
            <div class="st-ps-muted st-ps-ellipsis" style="font-size:11.5px;margin-top:2px;">${escapeHtml(summaryLabel)}</div>
          </div>
          <button type="button" class="st-ps-icon-act" data-action="close-insert-pos-picker" title="关闭">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div class="st-ps-picker-toolbar">
          <div class="st-ps-pos-quick-bar">
            <button type="button"
                    class="st-ps-picker-tab is-active"
                    data-action="confirm-insert-pos"
                    data-target="${escapeAttr(curAnchorTarget)}"
                    data-pos="${escapeAttr(curAnchorPos)}">
              当前插槽：${escapeHtml(currentAnchorDesc)}
            </button>
            ${
              toPreset && hasChatHistory && !(curAnchorTarget === 'chatHistory' && curAnchorPos === 'before')
                ? `<button type="button"
                          class="st-ps-picker-tab"
                          data-action="confirm-insert-pos"
                          data-target="chatHistory"
                          data-pos="before">
                    聊天记录之前（常用）
                  </button>`
                : ''
            }
            <button type="button"
                    class="st-ps-picker-tab"
                    data-action="confirm-insert-pos"
                    data-target="__TOP__"
                    data-pos="before">
              放到 B 最顶部
            </button>
            <button type="button"
                    class="st-ps-picker-tab"
                    data-action="confirm-insert-pos"
                    data-target="__BOTTOM__"
                    data-pos="after">
              放到 B 最末尾
            </button>
            ${
              toPreset && pendingGroupedCount > 0
                ? `<label class="st-ps-inline-opt-label" title="将源预设的分组文件夹名称同步写入目标预设 B，方便折叠管理">
                    <input data-stn-part="check" type="checkbox" class="st-ps-cb" ${state.insertPickerSyncPromptGroups ? 'checked' : ''} data-change="toggle-insert-picker-sync-groups" />
                    <span>同步分组文件夹 (${pendingGroupedCount})</span>
                  </label>`
                : ''
            }
          </div>

          ${macroGuardHtml}

          <input data-stn-part="search" type="search" autocomplete="off"
                 class="text_pole st-ps-picker-search"
                 placeholder="搜索 B 里的条目名称，点右侧「插在它前面 / 后面」…"
                 value="${escapeAttr(state.insertPickerSearch)}"
                 data-input="insert-pos-picker-search" />

          ${
            toPreset && allSourceRegexes.length > 0
              ? `<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设正则（已选 ${selectedRxCount}/${allSourceRegexes.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-regexes">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-regexes">不带正则</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${allSourceRegexes
                      .map((rx) => {
                        const isSel = state.insertPickerSelectedRegexIds.has(rx.id);
                        const isAuto = autoMatchedIdSet.has(rx.id);
                        return `
                          <button type="button"
                                  data-stn-action="choice" aria-pressed="${isSel}" class="st-ps-regex-chip ${isSel ? 'is-selected' : ''}"
                                  data-action="toggle-picker-regex-chip"
                                  data-regex-id="${escapeAttr(rx.id)}"
                                  title="${escapeAttr(`查找：${rx.findRegex}`)}">
                            <span data-stn-part="check-indicator" class="st-ps-regex-chip-box">${isSel ? '✓' : ''}</span>
                            <span class="st-ps-ellipsis">${escapeHtml(rx.scriptName)}</span>
                            ${isAuto ? '<span class="st-ps-rx-tag is-link">关联</span>' : ''}
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          ${
            toPreset && allSourceScripts.length > 0
              ? `<div class="st-ps-regex-picker-box">
                  <div class="st-ps-regex-picker-head">
                    <span>可勾选要一起缝过来的预设绑定脚本（已选 ${selectedScCount}/${allSourceScripts.length}）</span>
                    <div style="display:inline-flex;align-items:center;gap:8px;">
                      ${
                        selectedScCount > 0 && sourceHelperVarCount > 0
                          ? `<label class="st-ps-inline-opt-label" title="将源预设 tavern_helper.variables 中缺失的变量键合并到 B（不覆盖 B 已有同名变量）">
                              <input data-stn-part="check" type="checkbox" class="st-ps-cb" ${state.insertPickerSyncScriptVars ? 'checked' : ''} data-change="toggle-insert-picker-sync-script-vars" />
                              <span>同步初始变量(${sourceHelperVarCount})</span>
                            </label>`
                          : ''
                      }
                      <button type="button" class="st-ps-text-act" data-action="picker-select-all-scripts">全选</button>
                      <button type="button" class="st-ps-text-act" data-action="picker-clear-all-scripts">不带脚本</button>
                    </div>
                  </div>
                  <div class="st-ps-regex-chip-list">
                    ${allSourceScripts
                      .map((sc) => {
                        const isSel = state.insertPickerSelectedScriptIds.has(sc.id);
                        return `
                          <button type="button"
                                  data-stn-action="choice" aria-pressed="${isSel}" class="st-ps-regex-chip ${isSel ? 'is-selected' : ''}"
                                  data-action="toggle-picker-script-chip"
                                  data-script-id="${escapeAttr(sc.id)}"
                                  title="${escapeAttr(`${sc.name} · ${sc.scopeLabel} · ${sc.lineCount}行`)}">
                            <span data-stn-part="check-indicator" class="st-ps-regex-chip-box">${isSel ? '✓' : ''}</span>
                            <span class="st-ps-ellipsis">${escapeHtml(sc.name)}</span>
                            <span class="st-ps-script-tag">脚本</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>

        <div class="st-ps-picker-list" data-scroll-id="insert-pos-picker-list">
          ${rowsHtml}
        </div>
      </div>
    </div>
  `;
}

function isDesktopSplitView(modalEl = null) {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < 900) return false;
  const modal = modalEl || document.getElementById('stm_ps_workbench_modal');
  if (modal?.classList.contains('stm-embedded-stitcher')) {
    if (modal.closest('.stn-dock')) return false;
    const w = modal.getBoundingClientRect?.().width || 0;
    if (w > 0 && w <= 600) return false;
  }
  return true;
}

function estimatePromptTokens(text) {
  const len = String(text || '').length;
  if (!len) return 0;
  return Math.max(1, Math.round(len * 0.65));
}

function getPresetTargetFindHits(orderedItems) {
  const qRaw = String(state.presetTargetFind || '').trim();
  if (!qRaw) return [];
  const numMatch = qRaw.match(/^#?(\d+)$/);
  const exactRowIdx = numMatch ? Number(numMatch[1]) - 1 : -1;
  const hits = [];
  orderedItems.forEach((item, idx) => {
    if (exactRowIdx >= 0 && idx === exactRowIdx) {
      hits.push(item.identifier);
      return;
    }
    if (matchHybridQuery(qRaw, item.slotLabel || '', item.name, item.identifier, item.content)) {
      hits.push(item.identifier);
    }
  });
  return hits;
}

function getWbTargetFindHits(orderedItems) {
  const qRaw = String(state.wbTargetFind || '').trim();
  if (!qRaw) return [];
  const numMatch = qRaw.match(/^#?(\d+)$/);
  const exactRowIdx = numMatch ? Number(numMatch[1]) - 1 : -1;
  const hits = [];
  orderedItems.forEach((item, idx) => {
    if (exactRowIdx >= 0 && idx === exactRowIdx) {
      hits.push(item.uid);
      return;
    }
    if (matchHybridQuery(qRaw, item.title, item.keys.join(' '), item.content, `order:${item.order}`)) {
      hits.push(item.uid);
    }
  });
  return hits;
}

function getStagedSourcePresetItemIdSet() {
  const set = new Set();
  if (isUsingPresetTarget()) {
    for (const meta of state.presetDraft?.stagedMeta?.values() || []) {
      if (meta?.sourceItemId) set.add(String(meta.sourceItemId));
    }
  }
  return set;
}

function getStagedSourceWbUidSet() {
  const set = new Set();
  if (!isUsingPresetTarget()) {
    for (const meta of state.wbDraft?.stagedMeta?.values() || []) {
      if (Number.isInteger(meta?.sourceUid)) set.add(meta.sourceUid);
    }
  }
  return set;
}

function scrollRowIntoContainerCenter(listEl, rowEl) {
  if (!listEl || !rowEl || !rowEl.isConnected) return;
  const scrollBox = resolveEffectiveScrollContainer(listEl);
  if (!scrollBox) return;
  const boxRect = scrollBox.getBoundingClientRect();
  const rowRect = rowEl.getBoundingClientRect();
  // On mobile (<900px), keep the matched row in the upper-middle visible band
  // below the sticky find bar and above the soft keyboard without scrolling window/visualViewport.
  const isMobileFullScroll = scrollBox !== listEl && typeof window !== 'undefined' && window.innerWidth < 900;
  const stickyFindHeight = isMobileFullScroll ? 52 : 0;
  const desiredOffsetInBox = isMobileFullScroll
    ? stickyFindHeight + Math.min(Math.max(24, (boxRect.height - stickyFindHeight) * 0.22), 140)
    : Math.max(24, (boxRect.height - rowRect.height) / 2);
  const deltaTop = rowRect.top - boxRect.top - desiredOffsetInBox;
  const targetTop = Math.max(0, scrollBox.scrollTop + deltaTop);
  if (typeof scrollBox.scrollTo === 'function') {
    scrollBox.scrollTo({ top: targetTop, behavior: 'smooth' });
  } else {
    scrollBox.scrollTop = targetTop;
  }
}

function renderTargetFindBarHtml({ kind, inputKey, query, hits, currentIdx, prevAction, nextAction, clearAction }) {
  const hasQuery = Boolean(String(query || '').trim());
  const total = hits.length;
  const safeIdx = total > 0 ? ((currentIdx % total) + total) % total : 0;
  const clearSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  const upSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
  const downSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  return `
    <div class="st-ps-find-zone" data-find-zone="${escapeAttr(kind)}">
      <div class="st-ps-find-bar">
        <div data-stn-part="search-box" class="st-ps-find-input-wrap">
          <input data-stn-part="search" type="text" class="st-ps-find-in" placeholder="定位 B 条目（保留上下文不误插）…" value="${escapeAttr(query)}" data-input="${escapeAttr(inputKey)}" autocomplete="off" />
          <span class="st-ps-find-counter" data-find-counter="${escapeAttr(kind)}" aria-live="polite" ${hasQuery ? '' : 'hidden'}>${total ? `${safeIdx + 1}/${total}` : '0/0'}</span>
          <button data-stn-part="icon" type="button" class="st-ps-find-clear-btn" data-action="${escapeAttr(clearAction)}" data-find-clear="${escapeAttr(kind)}" title="清空定位搜索" aria-label="清空定位搜索" ${hasQuery ? '' : 'hidden'}>${clearSvg}</button>
        </div>
        <button data-stn-part="icon" type="button" class="st-ps-find-nav-btn" data-action="${escapeAttr(prevAction)}" data-find-nav="${escapeAttr(kind)}" ${!total ? 'disabled' : ''} ${hasQuery ? '' : 'hidden'} title="上一个命中 (Shift+Enter)" aria-label="上一个命中">${upSvg}</button>
        <button data-stn-part="icon" type="button" class="st-ps-find-nav-btn" data-action="${escapeAttr(nextAction)}" data-find-nav="${escapeAttr(kind)}" ${!total ? 'disabled' : ''} ${hasQuery ? '' : 'hidden'} title="下一个命中 (Enter)" aria-label="下一个命中">${downSvg}</button>
      </div>
    </div>
  `;
}

function syncTargetFindInDom(modal, kind, { scrollToCurrent = true } = {}) {
  if (!modal) return;
  const isPreset = kind === 'preset';
  const query = String(isPreset ? state.presetTargetFind : state.wbTargetFind || '').trim();
  const hasQuery = query.length > 0;
  let hits = [];
  let safeIdx = 0;

  if (isPreset) {
    const draft = state.presetDraft;
    const orderedItems = draft
      ? extractPresetInspectItems(draft.data).filter((x) => x.inOrder)
      : [];
    hits = getPresetTargetFindHits(orderedItems);
    safeIdx = hits.length > 0 ? ((state.presetTargetFindIdx % hits.length) + hits.length) % hits.length : 0;
    state.presetTargetFindIdx = safeIdx;

    // Only trigger a full re-render if a matching row is hidden inside a collapsed target group
    if (hits.length > 0 && draft) {
      const tgtGroupModel = buildPresetGroupingModel(orderedItems, draft.data);
      const useTargetGroupedView =
        tgtGroupModel.hasGroups &&
        (state.presetTargetGroupMode === 'grouped' ||
          (state.presetTargetGroupMode === 'auto' &&
            (tgtGroupModel.hasExplicitGroup || orderedItems.length >= 16)));
      if (useTargetGroupedView) {
        const hitSet = new Set(hits);
        let expandedAny = false;
        for (const entry of tgtGroupModel.entries) {
          if (
            entry.kind === 'group' &&
            !state.expandedPresetTargetGroupKeys.has(entry.groupKey) &&
            entry.items.some((x) => hitSet.has(x.identifier))
          ) {
            state.expandedPresetTargetGroupKeys.add(entry.groupKey);
            expandedAny = true;
          }
        }
        if (expandedAny) {
          const activeEl = document.activeElement;
          const isTargetInput = activeEl?.getAttribute?.('data-input') === 'preset-target-find';
          const cursor = isTargetInput ? activeEl.selectionStart : null;
          state.pendingScrollToFindKind = scrollToCurrent ? 'preset' : '';
          renderWorkbenchModal();
          if (isTargetInput) {
            const nextInput = modal.querySelector('[data-input="preset-target-find"]');
            if (nextInput) {
              nextInput.focus({ preventScroll: true });
              if (cursor !== null) {
                try { nextInput.setSelectionRange(cursor, cursor); } catch (_e) {}
              }
            }
          }
          return;
        }
      }
    }
  } else {
    const draft = state.wbDraft;
    const orderedItems = draft
      ? extractWorldbookInspectItems(draft.data, getWbViewUids(draft))
      : [];
    hits = getWbTargetFindHits(orderedItems);
    safeIdx = hits.length > 0 ? ((state.wbTargetFindIdx % hits.length) + hits.length) % hits.length : 0;
    state.wbTargetFindIdx = safeIdx;
  }

  const counterEl = modal.querySelector(`[data-find-counter="${kind}"]`);
  if (counterEl) {
    counterEl.hidden = !hasQuery;
    counterEl.textContent = hits.length ? `${safeIdx + 1}/${hits.length}` : '0/0';
  }
  const clearEl = modal.querySelector(`[data-find-clear="${kind}"]`);
  if (clearEl) clearEl.hidden = !hasQuery;
  modal.querySelectorAll(`[data-find-nav="${kind}"]`).forEach((btn) => {
    btn.hidden = !hasQuery;
    btn.disabled = hits.length === 0;
  });

  const listSel = isPreset ? '[data-scroll-id="right-preset"]' : '[data-scroll-id="right-wb"]';
  const listEl = modal.querySelector(listSel);
  if (!listEl) return;

  const hitSet = new Set(hits.map((x) => String(x)));
  const curId = hits.length > 0 ? String(hits[safeIdx]) : null;
  let currentRowEl = null;
  const attrName = isPreset ? 'data-target-preset-id' : 'data-target-wb-uid';

  listEl.querySelectorAll(`[${attrName}]`).forEach((row) => {
    const id = String(row.getAttribute(attrName) || '');
    const isHit = hasQuery && hitSet.has(id);
    const isCur = hasQuery && curId !== null && id === curId;
    row.classList.toggle('st-ps-find-hit', isHit && !isCur);
    row.classList.toggle('st-ps-find-current', isCur);
    if (isCur) currentRowEl = row;
  });

  if (scrollToCurrent && currentRowEl) {
    requestAnimationFrame(() => {
      scrollRowIntoContainerCenter(listEl, currentRowEl);
    });
  }
}

function renderPresetSourcePaneHtml() {
  const desktopSplit = isDesktopSplitView();
  const stagedSrcIds = desktopSplit ? getStagedSourcePresetItemIdSet() : new Set();
  const extPresets = getExternalPresets();
  const srcData = getActivePresetSourceData();
  const allSourcePrompts = extractPresetInspectItems(srcData);
  const srcMacroGraph = analyzePresetMacroVariableGraph(allSourcePrompts);
  const allSourceRegexes = extractPresetRegexInspectItems(srcData);
  const allSourceScripts = extractPresetHelperScriptInspectItems(srcData);
  const visibleItems = getFilteredPresetSourceItems();
  const visibleRegexItems = getFilteredPresetSourceRegexItems();
  const visibleScriptItems = getFilteredPresetSourceScriptItems();
  const checkedItems = getCheckedPresetModulesInOrder();
  const checkedRegexes = getCheckedPresetRegexesInOrder();
  const checkedScripts = getCheckedPresetScriptsInOrder();
  const toPresetTarget = isUsingPresetTarget();
  const totalCheckedCount =
    checkedItems.length +
    (toPresetTarget ? checkedRegexes.length + checkedScripts.length : 0);

  const srcGroupModel = buildPresetGroupingModel(visibleItems, srcData);
  const srcIdentityKey = `${state.presetSourceType}::${state.presetSourceKey}::${state.presetSourceFilter}`;
  if (state.sourceGroupsInitializedFor !== srcIdentityKey) {
    state.sourceGroupsInitializedFor = srcIdentityKey;
    state.expandedPresetSourceGroupKeys.clear();
    if (srcGroupModel.groupCount > 0 && srcGroupModel.groupCount <= 3) {
      for (const e of srcGroupModel.entries) {
        if (e.kind === 'group') state.expandedPresetSourceGroupKeys.add(e.groupKey);
      }
    }
  }

  const isSearchingSource = state.presetSourceSearch.trim().length > 0;
  const useSourceGroupedView =
    srcGroupModel.hasGroups &&
    (state.presetSourceGroupMode === 'grouped' ||
      (state.presetSourceGroupMode === 'auto' &&
        (srcGroupModel.hasExplicitGroup || visibleItems.length >= 10)));

  const visibleIdxMap = new Map(visibleItems.map((it, idx) => [it.identifier, idx + 1]));
  const folderSvg = `<svg class="st-ps-folder-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`;

  const renderSingleSourcePromptRow = (item) => {
    const rowNum = visibleIdxMap.get(item.identifier) || '';
    const isStagedDirect = desktopSplit && stagedSrcIds.has(item.identifier);
    const isChecked = desktopSplit ? isStagedDirect : state.selectedPresetItemIds.has(item.identifier);
    const isExpanded = state.expandedPresetPreviewIds.has(item.identifier);
    const posMeta = item.injectionPosition === 1 ? `@D${item.injectionDepth}` : '相对';
    const matchedRx =
      toPresetTarget && !item.isPureMarker
        ? findMatchingRegexesForPromptItem(item, allSourceRegexes)
        : [];
    const macroInfo = !item.isPureMarker
      ? srcMacroGraph.byItemId.get(item.identifier)
      : null;

    const subParts = [item.role || 'system'];
    subParts.push(item.isPureMarker ? '系统槽' : posMeta);
    if (!item.isPureMarker) subParts.push(`${item.charCount} 字`);
    if (!item.isPureMarker && !item.enabled) subParts.push('未启用');

    let extraTagHtml = '';
    if (macroInfo?.isPureSetvarWrapper) {
      extraTagHtml += '<span data-stn-part="badge" class="st-ps-flat-tag">变量壳</span>';
    } else if (macroInfo?.isPureResetHeader) {
      extraTagHtml += `<span data-stn-part="badge" class="st-ps-flat-tag">变量清零(${macroInfo.resetVars.length})</span>`;
    } else if (macroInfo && macroInfo.getVars.length > 0) {
      extraTagHtml += `<span data-stn-part="badge" class="st-ps-flat-tag">变量出口(${macroInfo.getVars.length})</span>`;
    }
    if (matchedRx.length > 0) {
      extraTagHtml += `<span data-stn-part="badge" class="st-ps-flat-tag">关联正则(${matchedRx.length})</span>`;
    }

    const sourceGripSvg = desktopSplit && !item.isPureMarker
      ? '<span class="st-ps-source-drag-handle" title="按住拖到右侧 B 栏缝入" aria-hidden="true"><svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="3" cy="3" r="1.15"/><circle cx="7" cy="3" r="1.15"/><circle cx="3" cy="7" r="1.15"/><circle cx="7" cy="7" r="1.15"/><circle cx="3" cy="11" r="1.15"/><circle cx="7" cy="11" r="1.15"/></svg></span>'
      : '';

    return `
      <div class="st-ps-flat-item ${isChecked ? 'is-checked is-selected' : ''} ${isExpanded ? 'is-expanded' : ''} ${item.isPureMarker ? 'is-marker' : ''}" data-preset-item-id="${escapeAttr(item.identifier)}" ${!item.isPureMarker ? `data-source-drag-kind="preset" data-source-preset-id="${escapeAttr(item.identifier)}"` : ''}>
        <div class="st-ps-flat-row" ${item.isPureMarker ? '' : `data-action="toggle-preset-preview"`} data-item-id="${escapeAttr(item.identifier)}">
          <div class="st-ps-flat-left">
            ${sourceGripSvg}
            <span class="st-ps-flat-idx">${rowNum}</span>
            <div class="st-ps-flat-texts">
              <div class="st-ps-flat-title-line">
                <span class="st-ps-flat-title" title="${escapeAttr(item.name)}">${escapeHtml(item.name)}</span>
                ${extraTagHtml}
              </div>
              <div class="st-ps-flat-sub">${escapeHtml(subParts.join(' · '))}</div>
            </div>
          </div>
          ${
            item.isPureMarker
              ? ''
              : `<div class="st-ps-flat-right">
                  <button type="button" data-stn-action="choice" aria-pressed="${isChecked}" class="st-ps-pick-btn ${isChecked ? 'is-picked' : ''}" data-action="toggle-preset-item" data-item-id="${escapeAttr(item.identifier)}">${isChecked ? (desktopSplit || window.innerWidth < 900 ? '✓ 已缝入' : '✓ 已挑') : '+ 缝入'}</button>
                </div>`
          }
        </div>
        ${
          isExpanded
            ? `<div class="st-ps-flat-editor"><textarea class="st-ps-ed-mono" rows="4" readonly>${escapeHtml(item.content || '（空）')}</textarea></div>`
            : ''
        }
      </div>
    `;
  };

  const promptRowsHtml = useSourceGroupedView
    ? srcGroupModel.entries
        .map((entry) => {
          if (entry.kind === 'item') {
            return renderSingleSourcePromptRow(entry.item);
          }
          const selectableItems = entry.items.filter((x) => !x.isPureMarker);
          const checkedInGroup = selectableItems.filter((x) =>
            desktopSplit ? stagedSrcIds.has(x.identifier) : state.selectedPresetItemIds.has(x.identifier)
          ).length;
          const enabledInGroup = selectableItems.filter((x) => x.enabled).length;
          const allChecked =
            selectableItems.length > 0 && checkedInGroup === selectableItems.length;
          const isOpen =
            isSearchingSource || state.expandedPresetSourceGroupKeys.has(entry.groupKey);

          const sourceGroupGripSvg = desktopSplit && selectableItems.length > 0
            ? '<span class="st-ps-source-drag-handle" title="按住整组拖到右侧 B 栏缝入" aria-hidden="true"><svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="3" cy="3" r="1.15"/><circle cx="7" cy="3" r="1.15"/><circle cx="3" cy="7" r="1.15"/><circle cx="7" cy="7" r="1.15"/><circle cx="3" cy="11" r="1.15"/><circle cx="7" cy="11" r="1.15"/></svg></span>'
            : '';

          return `
            <div class="st-ps-flat-group ${isOpen ? 'is-open' : ''} ${checkedInGroup > 0 ? 'has-checked' : ''}" data-source-group-key="${escapeAttr(entry.groupKey)}" ${selectableItems.length > 0 ? 'data-source-drag-kind="preset-group"' : ''}>
              <div class="st-ps-flat-group-row" data-action="toggle-source-preset-group" data-group-key="${escapeAttr(entry.groupKey)}">
                <div class="st-ps-flat-group-left">
                  ${sourceGroupGripSvg}
                  <svg class="st-ps-group-chev ${isOpen ? 'is-open' : ''}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
                  ${folderSvg}
                  <div class="st-ps-flat-texts">
                    <div class="st-ps-flat-title-line">
                      <span class="st-ps-flat-group-title" title="${escapeAttr(entry.groupName)}">${escapeHtml(entry.groupName)}</span>
                      <span class="st-ps-group-ratio">${enabledInGroup}/${selectableItems.length}</span>
                      ${checkedInGroup > 0 ? `<span data-stn-part="badge" class="st-ps-flat-tag">已挑 ${checkedInGroup}</span>` : ''}
                    </div>
                    <div class="st-ps-flat-sub">${selectableItems.length} 条</div>
                  </div>
                </div>
                ${
                  selectableItems.length > 0
                    ? `<div class="st-ps-flat-right st-ps-group-acts">
                        <button type="button" data-stn-action="choice" aria-pressed="${allChecked}" class="st-ps-pick-btn ${allChecked ? 'is-picked' : ''}" data-action="toggle-check-source-group" data-group-key="${escapeAttr(entry.groupKey)}">${allChecked ? (desktopSplit || window.innerWidth < 900 ? '✓ 整组已缝' : '✓ 整组已挑') : '+ 整组'}</button>
                      </div>`
                    : ''
                }
              </div>
              ${
                isOpen
                  ? `<div class="st-ps-flat-group-body">
                      ${entry.items.map(renderSingleSourcePromptRow).join('')}
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('')
    : visibleItems.map(renderSingleSourcePromptRow).join('');

  const regexSectionHtml =
    toPresetTarget && visibleRegexItems.length > 0
      ? `
        <div class="st-ps-section-bar is-bound-regex-bar">
          <span class="st-ps-section-title"><span class="st-ps-bound-pill is-regex">正则</span> 预设绑定正则 <span class="st-ps-bound-count is-regex">${visibleRegexItems.length}</span></span>
          <button type="button" class="st-ps-meta-link" data-action="select-all-visible-preset-regex">全选正则</button>
        </div>
        ${visibleRegexItems
          .map((rx, rIdx) => {
            const isRxChecked = state.selectedPresetRegexIds.has(rx.id);
            const isRxExpanded = state.expandedPresetRegexPreviewIds.has(rx.id);
            return `
              <div class="st-ps-flat-item is-bound-regex ${isRxChecked ? 'is-checked is-selected' : ''} ${isRxExpanded ? 'is-expanded' : ''}" data-preset-regex-id="${escapeAttr(rx.id)}">
                <div class="st-ps-flat-row" data-action="toggle-preset-regex-preview" data-regex-id="${escapeAttr(rx.id)}">
                  <div class="st-ps-flat-left">
                    <span class="st-ps-flat-idx">R${rIdx + 1}</span>
                    <div class="st-ps-flat-texts">
                      <div class="st-ps-flat-title-line">
                        <span class="st-ps-flat-title" title="${escapeAttr(rx.scriptName)}">${escapeHtml(rx.scriptName)}</span>
                      </div>
                      <div class="st-ps-flat-sub">${escapeHtml(rx.scopeLabel)}${!rx.enabled ? ' · 未启用' : ''}</div>
                    </div>
                  </div>
                  <div class="st-ps-flat-right">
                    <button type="button" data-stn-action="choice" aria-pressed="${isRxChecked}" class="st-ps-pick-btn ${isRxChecked ? 'is-picked' : ''}" data-action="toggle-preset-regex" data-regex-id="${escapeAttr(rx.id)}">${isRxChecked ? '✓ 已挑' : '+ 缝入'}</button>
                  </div>
                </div>
                ${
                  isRxExpanded
                    ? `<div class="st-ps-flat-editor">
                        <div class="st-ps-detail-keys">查找正则：<code>${escapeHtml(rx.findRegex || '（空）')}</code></div>
                        <textarea class="st-ps-ed-mono" rows="2" readonly>${escapeHtml(rx.replaceString || '（空 / 隐藏匹配内容）')}</textarea>
                      </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      `
      : '';

  const scriptSectionHtml =
    toPresetTarget && visibleScriptItems.length > 0
      ? `
        <div class="st-ps-section-bar">
          <span class="st-ps-section-title">预设绑定脚本 (${visibleScriptItems.length})</span>
          <button type="button" class="st-ps-meta-link" data-action="select-all-visible-preset-script">全选脚本</button>
        </div>
        ${visibleScriptItems
          .map((sc, sIdx) => {
            const isScChecked = state.selectedPresetScriptIds.has(sc.id);
            const isScExpanded = state.expandedPresetScriptPreviewIds.has(sc.id);
            return `
              <div class="st-ps-flat-item ${isScChecked ? 'is-checked is-selected' : ''} ${isScExpanded ? 'is-expanded' : ''}" data-preset-script-id="${escapeAttr(sc.id)}">
                <div class="st-ps-flat-row" data-action="toggle-preset-script-preview" data-script-id="${escapeAttr(sc.id)}">
                  <div class="st-ps-flat-left">
                    <span class="st-ps-flat-idx">S${sIdx + 1}</span>
                    <div class="st-ps-flat-texts">
                      <div class="st-ps-flat-title-line">
                        <span class="st-ps-flat-title" title="${escapeAttr(sc.name)}">${escapeHtml(sc.name)}</span>
                      </div>
                      <div class="st-ps-flat-sub">${sc.isFolder ? '脚本夹' : '脚本'} · ${escapeHtml(sc.scopeLabel)} · ${sc.lineCount} 行${!sc.enabled ? ' · 未启用' : ''}</div>
                    </div>
                  </div>
                  <div class="st-ps-flat-right">
                    <button type="button" data-stn-action="choice" aria-pressed="${isScChecked}" class="st-ps-pick-btn ${isScChecked ? 'is-picked' : ''}" data-action="toggle-preset-script" data-script-id="${escapeAttr(sc.id)}">${isScChecked ? '✓ 已挑' : '+ 缝入'}</button>
                  </div>
                </div>
                ${
                  isScExpanded
                    ? `<div class="st-ps-flat-editor">
                        ${sc.buttonNames.length ? `<div class="st-ps-detail-keys">快捷按钮：<code>${escapeHtml(sc.buttonNames.join(' · '))}</code></div>` : ''}
                        <textarea class="st-ps-ed-mono" rows="4" readonly>${escapeHtml(sc.content || '（空脚本）')}</textarea>
                      </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      `
      : '';

  const hasAnyVisible =
    visibleItems.length > 0 ||
    (toPresetTarget && (visibleRegexItems.length > 0 || visibleScriptItems.length > 0));

  const listHtml = !hasAnyVisible
    ? `<div class="st-ps-empty">
        ${
          state.presetSourceType === 'external' && extPresets.length === 0
            ? '点击上方「源 A」或「+ 本地 JSON」可免导入打开预设 JSON、独立正则 JSON 或脚本 JSON'
            : state.presetSourceFilter === 'regex_only'
              ? '当前源预设未内嵌预设正则（可点「+ 本地 JSON」打开独立正则 JSON 直接缝入）'
              : state.presetSourceFilter === 'script_only'
                ? '当前源预设未内嵌酒馆助手脚本（可点「+ 本地 JSON」打开独立脚本 JSON 直接缝入）'
                : '没有匹配的条目（若写在内置槽，可将筛选切到「含内置非空」）'
        }
      </div>`
    : `${promptRowsHtml}${regexSectionHtml}${scriptSectionHtml}`;

  const allSourceGroupsExpanded =
    useSourceGroupedView &&
    srcGroupModel.entries
      .filter((e) => e.kind === 'group')
      .every((e) => state.expandedPresetSourceGroupKeys.has(e.groupKey));

  return `
    <div class="st-ps-pane is-flat-surface">
      <div class="st-ps-flat-controls">
        <div class="st-ps-search-zone">
          <div data-stn-part="search-row" class="st-ps-search-row">
            <input data-stn-part="search" type="search" autocomplete="off" class="st-ps-search-in" placeholder="搜索 A 的提示词或正则…" value="${escapeAttr(state.presetSourceSearch)}" data-input="preset-source-search" />
            <select data-stn-part="filter" class="st-ps-filter-sel" data-change="preset-filter-select" title="筛选提示词、正则与脚本">
              <option value="custom" ${state.presetSourceFilter === 'custom' ? 'selected' : ''}>全部组件</option>
              ${
                toPresetTarget
                  ? `<option value="prompt_only" ${state.presetSourceFilter === 'prompt_only' ? 'selected' : ''}>仅提示词</option>
                     <option value="regex_only" ${state.presetSourceFilter === 'regex_only' ? 'selected' : ''}>仅正则 (${allSourceRegexes.length})</option>
                     ${allSourceScripts.length > 0 ? `<option value="script_only" ${state.presetSourceFilter === 'script_only' ? 'selected' : ''}>仅脚本 (${allSourceScripts.length})</option>` : ''}`
                  : ''
              }
              <option value="with_builtin" ${state.presetSourceFilter === 'with_builtin' ? 'selected' : ''}>含内置非空</option>
              <option value="enabled" ${state.presetSourceFilter === 'enabled' ? 'selected' : ''}>仅已启用</option>
              <option value="all" ${state.presetSourceFilter === 'all' ? 'selected' : ''}>全部条目</option>
            </select>
          </div>
          <div class="st-ps-list-meta">
            <div class="st-ps-list-meta-left">
              ${
                srcGroupModel.hasGroups && visibleItems.length > 0
                  ? `<button type="button" class="st-ps-meta-strong" data-action="toggle-source-group-mode" title="切换分组与平铺">
                      <span>${useSourceGroupedView ? `分组 (${srcGroupModel.groupCount})` : '平铺'}</span>
                    </button>
                    ${
                      useSourceGroupedView
                        ? `<button type="button" class="st-ps-meta-link" data-action="${allSourceGroupsExpanded ? 'collapse-all-source-groups' : 'expand-all-source-groups'}">${allSourceGroupsExpanded ? '收起全部' : '展开全部'}</button>`
                        : ''
                    }`
                  : `<span class="st-ps-meta-strong">共 ${visibleItems.length} 条</span>`
              }
            </div>
            <div class="st-ps-list-meta-right">
              <button type="button" class="st-ps-meta-link" data-action="open-external-json" data-expect="preset">+ 本地 JSON</button>
              <button type="button" class="st-ps-meta-link" data-action="select-all-visible-preset">全选</button>
            </div>
          </div>
        </div>
      </div>

      <div class="st-ps-list is-flat" data-scroll-id="left-preset">
        ${listHtml}
      </div>

      <div data-stn-part="action-dock" class="st-ps-footer is-flat st-ps-pick-footer ${totalCheckedCount > 0 ? 'has-selection' : 'is-empty'}">
        <div class="st-ps-bottom-stat">
          已挑 <strong>${totalCheckedCount}</strong> 条准备缝入 B
          ${totalCheckedCount > 0 ? `<button type="button" class="st-ps-meta-link" style="margin-left:8px;" data-action="clear-selected-preset">清空</button>` : ''}
        </div>
        <div class="st-ps-bottom-acts">
          <button type="button" class="st-ps-btn-pri" data-action="${totalCheckedCount > 0 ? 'open-insert-pos-picker' : 'set-mobile-pane'}" data-pane="right">去排 B 位置 →</button>
        </div>
      </div>
    </div>
  `;
}

function renderWbOrderToggle(side, direction) {
  const desc = direction === 'desc';
  const title = (side === 'source' ? 'A' : 'B') + ' 切换为' + (desc ? '升序' : '降序') + '，只改变显示顺序';
  return `<button type="button" data-stn-action="tool" class="st-ps-wb-order-toggle" data-action="preview-wb-order"
      data-side="${side}" data-dir="${desc ? 'asc' : 'desc'}" title="${title}">
    Order ${desc ? '降序' : '升序'}
    <svg aria-hidden="true" viewBox="0 0 16 16"><path d="${desc ? 'M8 2v12m-5-5 5 5 5-5' : 'M8 14V2M3 7l5-5 5 5'}"/></svg>
  </button>`;
}

function renderWorldbookSourcePaneHtml() {
  const desktopSplit = isDesktopSplitView();
  const stagedSrcUids = desktopSplit ? getStagedSourceWbUidSet() : new Set();
  const extWbs = getExternalWorldbooks();
  const allItems = extractWorldbookInspectItems(getActiveWorldbookSourceDataSync(), null, state.wbSourceOrderSortDir);
  const visibleItems = getFilteredWorldbookSourceItems(allItems);
  const checkedItems = allItems.filter((item) => state.selectedWbItemUids.has(item.uid));
  const toPresetTarget = isUsingPresetTarget();

  const targetData =
    !toPresetTarget && state.wbDraft
      ? state.wbDraft.data
      : { entries: {} };
  const collisionInfo = !toPresetTarget
    ? analyzeWorldbookCollisions(visibleItems, targetData)
    : { byUid: new Map() };

  const WB_MANAGE_CAP = state.wbSourceSearch.trim() ? SEARCH_BATCH : 120;
  const shouldCapWbRows =
    !state.wbShowAllManageRows &&
    visibleItems.length > WB_MANAGE_CAP &&
    checkedItems.length === 0;
  const renderedWbItems = shouldCapWbRows ? visibleItems.slice(0, WB_MANAGE_CAP) : visibleItems;

  const listHtml =
    visibleItems.length === 0
      ? `<div class="st-ps-empty">
          ${
            state.wbSourceType === 'external' && extWbs.length === 0
              ? '点击上方「源 A」或「+ 本地 JSON」选择世界书或角色卡 JSON'
              : '没有匹配的世界书条目'
          }
        </div>`
      : renderedWbItems
          .map((item, idx) => {
            const isChecked = desktopSplit
              ? stagedSrcUids.has(item.uid)
              : state.selectedWbItemUids.has(item.uid);
            const isExpanded = state.expandedWbPreviewUids.has(item.uid);
            const col = collisionInfo.byUid.get(item.uid);
            const lampTone = item.constant ? 'is-blue' : 'is-green';
            const posText =
              item.position === 4
                ? `@D${item.depth}`
                : WB_POSITION_LABELS[item.position] || '角色前';

            const wbSourceGripSvg = desktopSplit
              ? '<span class="st-ps-source-drag-handle" title="按住拖到右侧 B 栏缝入" aria-hidden="true"><svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor"><circle cx="3" cy="3" r="1.15"/><circle cx="7" cy="3" r="1.15"/><circle cx="3" cy="7" r="1.15"/><circle cx="7" cy="7" r="1.15"/><circle cx="3" cy="11" r="1.15"/><circle cx="7" cy="11" r="1.15"/></svg></span>'
              : '';

            return `
              <div class="st-ps-flat-item ${isChecked ? 'is-checked is-selected' : ''} ${isExpanded ? 'is-expanded' : ''}" data-wb-uid="${item.uid}" data-source-drag-kind="wb" data-source-wb-uid="${item.uid}">
                <div class="st-ps-flat-row" data-action="toggle-wb-preview" data-uid="${item.uid}">
                  <div class="st-ps-flat-left">
                    ${wbSourceGripSvg}
                    <span class="st-ps-flat-idx">${idx + 1}</span>
                    <div class="st-ps-flat-texts">
                      <div class="st-ps-flat-title-line">
                        <span class="st-ps-lamp-dot ${lampTone}" title="${item.constant ? '常驻蓝灯' : '关键词绿灯'}"></span>
                        <span class="st-ps-flat-title" title="${escapeAttr(item.title)}">${escapeHtml(item.title)}</span>
                        ${col?.sameTitle ? '<span data-stn-part="badge" class="st-ps-flat-tag is-warn">同名</span>' : ''}
                        ${col?.overlapKeys?.length ? `<span data-stn-part="badge" class="st-ps-flat-tag is-warn" title="重合词: ${escapeAttr(col.overlapKeys.join(', '))}">词重合</span>` : ''}
                      </div>
                      <div class="st-ps-flat-sub">
                        <span>${escapeHtml(posText)}</span>
                        <span>·</span>
                        <span data-stn-part="badge" class="st-ps-order-pill ${lampTone}">Order ${item.order}</span>
                      </div>
                    </div>
                  </div>
                  <div class="st-ps-flat-right">
                    <button type="button" data-stn-action="choice" aria-pressed="${isChecked}" class="st-ps-pick-btn ${isChecked ? 'is-picked' : ''}" data-action="toggle-wb-item" data-uid="${item.uid}">${isChecked ? (desktopSplit || window.innerWidth < 900 ? '✓ 已缝入' : '✓ 已挑') : '+ 缝入'}</button>
                  </div>
                </div>
                ${
                  isExpanded
                    ? `<div class="st-ps-flat-editor">
                        ${item.keys.length ? `<div class="st-ps-detail-keys">触发词：${escapeHtml(item.keys.join(', '))}</div>` : ''}
                        <textarea class="st-ps-ed-mono" rows="4" readonly>${escapeHtml(item.content || '（空）')}</textarea>
                      </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('') +
        (shouldCapWbRows
          ? `<div style="padding:10px 16px;display:flex;justify-content:center;">
              <button type="button" class="st-ps-btn-sec" data-action="expand-all-manage-wb-rows">
                展开全部 ${visibleItems.length} 条目（当前显示前 ${WB_MANAGE_CAP} 条）
              </button>
            </div>`
          : '');

  return `
    <div class="st-ps-pane is-flat-surface">
      <div class="st-ps-flat-controls">
        <div class="st-ps-search-zone">
          <div data-stn-part="search-row" class="st-ps-search-row">
            <input data-stn-part="search" type="search" autocomplete="off" class="st-ps-search-in" placeholder="搜索 A 的标题、触发词或内容…" value="${escapeAttr(state.wbSourceSearch)}" data-input="wb-source-search" />
            <select data-stn-part="filter" class="st-ps-filter-sel" data-change="wb-filter-select" title="筛选条目">
              <option value="all" ${state.wbSourceFilter === 'all' ? 'selected' : ''}>全部条目</option>
              <option value="constant" ${state.wbSourceFilter === 'constant' ? 'selected' : ''}>常驻蓝灯</option>
              <option value="keyword" ${state.wbSourceFilter === 'keyword' ? 'selected' : ''}>关键词绿灯</option>
              <option value="enabled" ${state.wbSourceFilter === 'enabled' ? 'selected' : ''}>仅已启用</option>
            </select>
          </div>
          <div class="st-ps-list-meta">
            <div class="st-ps-list-meta-left">
              ${renderWbOrderToggle('source', state.wbSourceOrderSortDir)}
            </div>
            <div class="st-ps-list-meta-right">
              <button type="button" class="st-ps-meta-link" data-action="open-external-json" data-expect="worldbook">+ 本地 JSON</button>
              <button type="button" class="st-ps-meta-link" data-action="select-all-visible-wb">全选</button>
            </div>
          </div>
        </div>
      </div>

      <div class="st-ps-list is-flat" data-scroll-id="left-wb">
        ${listHtml}
      </div>

      <div data-stn-part="action-dock" class="st-ps-footer is-flat st-ps-pick-footer ${checkedItems.length > 0 ? 'has-selection' : 'is-empty'}">
        <div class="st-ps-bottom-stat">
          已挑 <strong>${checkedItems.length}</strong> 条准备缝入 B
          ${checkedItems.length > 0 ? `<button type="button" class="st-ps-meta-link" style="margin-left:8px;" data-action="clear-selected-wb">清空</button>` : ''}
        </div>
        <div class="st-ps-bottom-acts">
          <button type="button" class="st-ps-btn-pri" data-action="${checkedItems.length > 0 ? 'open-insert-pos-picker' : 'set-mobile-pane'}" data-pane="right">去排 B 位置 →</button>
        </div>
      </div>
    </div>
  `;
}

function renderStitchInsertionStrip({ position, edgeLabel, positionAction, insertAction, count }) {
  const before = position === 'before';
  const label = edgeLabel
    ? `✂ 插入点：新缝入将落在此处（${edgeLabel}）`
    : before
      ? '✂ 插入点：新缝入将落在此条之前'
      : '✂ 插入点：新缝入将落在此条之后';
  return `
    <div class="st-ps-insert-strip st-ps-anchor-line">
      <span class="st-ps-insert-label">${label}</span>
      <div class="st-ps-insert-actions">
        ${edgeLabel ? '' : `<button type="button" class="st-ps-btn-sec" data-action="${positionAction}" data-pos="${before ? 'after' : 'before'}">改插${before ? '后' : '前'}</button>`}
        ${count > 0 ? `<button data-stn-intent="add" type="button" class="st-ps-btn-pri" data-action="${insertAction}">+ 插入已选 (${count})</button>` : ''}
      </div>
    </div>
  `;
}

// B 的预览工具与保存操作分开；不重复显示上方已有的操作说明。
function renderTargetTools({ preset, showHistory, count, dirty, canBackup, viewActions = '' }) {
  const kind = preset ? 'preset' : 'wb';
  return `<div class="st-ps-target-tools" role="group" aria-label="${preset ? '目标 B' : '目标书 B'} 排序预览">
    <div class="st-ps-target-view">
      ${viewActions || `<strong><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 5h9M3 10h7M3 15h5M15 4v12m-3-3 3 3 3-3"/></svg>排序预览</strong>`}
    </div>
    <div class="st-ps-target-acts">
      <button type="button" class="st-ps-meta-link" data-action="toggle-${kind}-history-drawer" aria-expanded="${showHistory}">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7 4 3 8l4 4M3 8h9a5 5 0 0 1 0 10h-2"/></svg>拆回${count ? `<small>${count}</small>` : ''}
      </button>
      ${dirty ? `<button data-stn-intent="reset" type="button" class="st-ps-meta-link" data-action="reset-${kind}-draft" title="放弃未保存的修改">重置</button>` : ''}
      ${canBackup ? `<button data-stn-intent="backup" type="button" class="st-ps-meta-link" data-action="backup-base-${kind}">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2v10m-4-4 4 4 4-4M3 12v4h14v-4"/></svg>备份
      </button>` : ''}
    </div>
  </div>`;
}

function renderPresetTargetPaneHtml({ fromWorldbookConvert = false } = {}) {
  resetPresetDraftFromHost(false);
  const draft = state.presetDraft;
  const pendingLeftPromptCount = fromWorldbookConvert
    ? getCheckedWorldbookEntriesInOrder().length
    : getCheckedPresetModulesInOrder().length;
  const pendingLeftRegexCount = fromWorldbookConvert
    ? 0
    : getCheckedPresetRegexesInOrder().length;
  const pendingLeftScriptCount = fromWorldbookConvert
    ? 0
    : getCheckedPresetScriptsInOrder().length;
  const pendingLeftCount =
    pendingLeftPromptCount + pendingLeftRegexCount + pendingLeftScriptCount;

  const orderedItems = draft
    ? extractPresetInspectItems(draft.data).filter((x) => x.inOrder)
    : [];
  const targetRegexes = draft ? extractPresetRegexInspectItems(draft.data) : [];
  const targetScripts = draft ? extractPresetHelperScriptInspectItems(draft.data) : [];

  const tgtGroupModel = draft
    ? buildPresetGroupingModel(orderedItems, draft.data)
    : { hasGroups: false, groupCount: 0, entries: [] };
  const tgtIdentityKey = `${state.presetTargetName || ''}`;
  if (state.targetGroupsInitializedFor !== tgtIdentityKey) {
    state.targetGroupsInitializedFor = tgtIdentityKey;
    state.expandedPresetTargetGroupKeys.clear();
    if (tgtGroupModel.groupCount > 0 && tgtGroupModel.groupCount <= 3) {
      for (const e of tgtGroupModel.entries) {
        if (e.kind === 'group') state.expandedPresetTargetGroupKeys.add(e.groupKey);
      }
    }
  }
  const useTargetGroupedView =
    tgtGroupModel.hasGroups &&
    (state.presetTargetGroupMode === 'grouped' ||
      (state.presetTargetGroupMode === 'auto' &&
        (tgtGroupModel.hasExplicitGroup || orderedItems.length >= 16)));

  const presetFindHits = getPresetTargetFindHits(orderedItems);
  const presetFindHitSet = new Set(presetFindHits);
  const safePresetFindIdx =
    presetFindHits.length > 0
      ? ((state.presetTargetFindIdx % presetFindHits.length) + presetFindHits.length) %
        presetFindHits.length
      : 0;
  const currentPresetFindId =
    presetFindHits.length > 0 ? presetFindHits[safePresetFindIdx] : null;
  const targetGroupEntries = tgtGroupModel.entries.filter((e) => e.kind === 'group');
  const anyTargetGroupExpanded =
    targetGroupEntries.length > 0 &&
    targetGroupEntries.some((e) => state.expandedPresetTargetGroupKeys.has(e.groupKey));

  const batches = getPresetBatches(state.presetTargetName);
  const stagedGroups = getStagedPresetSourceGroups();
  const stagedCount = draft
    ? draft.stagedMeta.size +
      (draft.stagedRegexMeta?.size || 0) +
      (draft.stagedScriptMeta?.size || 0)
    : 0;
  const totalUnsewBadgeCount =
    stagedCount +
    batches.reduce(
      (acc, b) =>
        acc +
        (b.itemIds?.length || 0) +
        (b.regexIds?.length || 0) +
        (b.scriptIds?.length || 0),
      0
    );

  const savedBatchByItemId = new Map();
  const savedBatchByRegexId = new Map();
  const savedBatchByScriptId = new Map();
  for (const b of batches) {
    for (const id of b.itemIds || []) {
      if (!savedBatchByItemId.has(id)) {
        savedBatchByItemId.set(id, b);
      }
    }
    for (const rxId of b.regexIds || []) {
      if (!savedBatchByRegexId.has(rxId)) {
        savedBatchByRegexId.set(rxId, b);
      }
    }
    for (const scId of b.scriptIds || []) {
      if (!savedBatchByScriptId.has(scId)) {
        savedBatchByScriptId.set(scId, b);
      }
    }
  }

  const historyDrawerHtml = state.presetShowHistoryDrawer
    ? `<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目/正则/脚本与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${
              stagedCount > 0
                ? `<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-preset">全部拆回新插入 (${stagedCount})</button>`
                : ''
            }
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${
          stagedGroups.length === 0 && batches.length === 0
            ? '<div class="st-ps-muted">当前预设暂无新放入条目或历史缝合批次（从 A 放入条目、正则或脚本后可在此一键拆回）</div>'
            : [
                ...stagedGroups.map(
                  (g) => `
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${escapeHtml(g.sourceName)}</b>
                  <span data-stn-part="badge" class="st-ps-meta-tag">${g.items.length}项</span>
                  <div class="st-ps-muted st-ps-ellipsis">${escapeHtml(g.items.map((x) => x.name).join(' / '))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${escapeAttr(g.sourceName)}">拆回</button>
              </div>`
                ),
                ...batches.map(
                  (b) => `
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span data-stn-part="badge" class="st-ps-meta-tag">已保存批次</span>
                  <b>${escapeHtml(b.sourceName)}</b>
                  <span data-stn-part="badge" class="st-ps-meta-tag">${(b.itemIds?.length || 0) + (b.regexIds?.length || 0) + (b.scriptIds?.length || 0)}项</span>
                  <span class="st-ps-muted">${escapeHtml(formatShortTime(b.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${escapeHtml((b.itemNames || []).join(' / '))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(b.batchId)}">拆回</button>
              </div>`
                ),
              ].join('')
        }
      </div>`
    : '';

  const renderAnchorLine = (edgeLabel) => renderStitchInsertionStrip({
    position: state.presetAnchorPos,
    edgeLabel,
    positionAction: 'set-preset-anchor-pos',
    insertAction: fromWorldbookConvert ? 'stage-wb-into-preset' : 'stage-preset-into-preset',
    count: pendingLeftCount,
  });

  let listRowsHtml = '';
  if (!draft) {
    listRowsHtml = '<div class="st-ps-empty">未找到目标预设</div>';
  } else {
    if (state.presetAnchorTargetId === '__TOP__') {
      listRowsHtml += renderAnchorLine('列表最顶部');
    }

    const itemOrderIndexMap = new Map(
      orderedItems.map((it, idx) => [it.identifier, idx])
    );

    const renderSingleTargetPromptRow = (item) => {
      const idx = itemOrderIndexMap.get(item.identifier) ?? 0;
      const isAnchor = state.presetAnchorTargetId === item.identifier;
      const isStaged = draft.stagedMeta.has(item.identifier);
      const isJustInserted = state.justInsertedPresetIds.has(item.identifier);
      const stagedInfo = draft.stagedMeta.get(item.identifier);
      const savedBatch = !isStaged ? savedBatchByItemId.get(item.identifier) : null;
      const isExpanded = state.expandedTargetPresetIds.has(item.identifier);
      const itemMacroInfo = !item.isPureMarker
        ? analyzeSinglePromptMacroUsage(item.content)
        : null;

      let chunk = '';
      if (isAnchor && state.presetAnchorPos === 'before') {
        chunk += renderAnchorLine();
      }

      const isWiSlot =
        item.identifier === 'worldInfoBefore' || item.identifier === 'worldInfoAfter';
      const posLabel = item.injectionPosition === 1 ? `@D${item.injectionDepth}` : '相对';
      const subParts = [];
      if (isWiSlot) subParts.push('世界书槽');
      else if (item.isPureMarker) subParts.push('系统槽');
      else if (item.isBuiltin) subParts.push('内置');
      else subParts.push(item.role || 'system');
      if (!item.isPureMarker) subParts.push(posLabel);
      if (isStaged && stagedInfo?.sourceName) subParts.push(`来自 ${stagedInfo.sourceName}`);
      if (itemMacroInfo?.isPureSetvarWrapper) subParts.push('变量壳');

      const isFindHit = presetFindHitSet.has(item.identifier);
      const isFindCurrent = currentPresetFindId === item.identifier;
      const isAnchorAfter = isAnchor && state.presetAnchorPos === 'after';

      chunk += `
        <div class="st-ps-flat-item st-ps-target-row ${isAnchor ? 'is-anchor-target' : ''} ${isExpanded ? 'is-expanded' : ''} ${isStaged ? 'is-staged' : ''} ${isJustInserted ? 'is-just-inserted' : ''} ${isFindCurrent ? 'st-ps-find-current' : isFindHit ? 'st-ps-find-hit' : ''} ${item.isPureMarker ? 'is-marker' : ''}"
             data-drag-kind="preset"
             data-target-preset-id="${escapeAttr(item.identifier)}">
          <div class="st-ps-flat-row" data-action="select-preset-anchor-row" data-item-id="${escapeAttr(item.identifier)}">
            <div class="st-ps-flat-left">
              <span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
              <span class="st-ps-flat-idx" title="第 ${idx + 1} 行">${idx + 1}</span>
              <div class="st-ps-flat-texts">
                <div class="st-ps-flat-title-line">
                  <span class="st-ps-flat-title" title="${escapeAttr(item.slotLabel || item.name)}">${escapeHtml(item.slotLabel || item.name)}</span>
                  ${isStaged ? '<span data-stn-part="badge" class="st-ps-flat-tag">新缝入</span>' : ''}
                </div>
                <div class="st-ps-flat-sub">${escapeHtml(subParts.join(' · '))}</div>
              </div>
            </div>
            <div class="st-ps-flat-right">
              ${
                isStaged
                  ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="delete-draft-preset-item" data-item-id="${escapeAttr(item.identifier)}" title="从 B 中拆回此条">拆回</button>`
                  : savedBatch
                    ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}" title="来自「${escapeAttr(savedBatch.sourceName)}」，点击整批拆回">拆回</button>`
                    : ''
              }
              <button type="button" class="st-ps-anchor-btn ${isAnchor ? 'is-anchor' : ''}" data-action="select-preset-anchor-row" data-anchor-pos="after" data-item-id="${escapeAttr(item.identifier)}" title="将插入线落在此条之后">${isAnchorAfter ? '✂ 插入点' : '插在此后'}</button>
              <div class="st-ps-move-btn-group">
                <button data-stn-intent="move" data-stn-part="icon" type="button" class="st-ps-row-move-btn" data-action="move-draft-preset-item" data-dir="up" data-item-id="${escapeAttr(item.identifier)}" ${idx === 0 ? 'disabled' : ''} title="上移">↑</button>
                <button data-stn-intent="move" data-stn-part="icon" type="button" class="st-ps-row-move-btn" data-action="move-draft-preset-item" data-dir="down" data-item-id="${escapeAttr(item.identifier)}" ${idx >= orderedItems.length - 1 ? 'disabled' : ''} title="下移">↓</button>
              </div>
              ${
                item.isPureMarker
                  ? ''
                  : `<button type="button" class="st-ps-more-btn" data-action="toggle-target-preset-expand" data-item-id="${escapeAttr(item.identifier)}" title="${isExpanded ? '收起编辑' : '展开编辑'}"><i class="fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-chevron-right'}"></i></button>`
              }
            </div>
          </div>
          ${
            isExpanded && !item.isPureMarker
              ? `<div class="st-ps-flat-editor">
                  <div class="st-ps-ed-meta-grid ${item.injectionPosition === 1 ? 'has-depth' : ''}">
                    <input type="text" class="st-ps-ed-in" value="${escapeAttr(item.name)}" data-input="edit-draft-preset-name" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''} />
                    <select data-stn-part="field" class="st-ps-ed-sel" data-change="edit-draft-preset-role" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''}>
                      <option value="system" ${item.role === 'system' ? 'selected' : ''}>system</option>
                      <option value="user" ${item.role === 'user' ? 'selected' : ''}>user</option>
                      <option value="assistant" ${item.role === 'assistant' ? 'selected' : ''}>assistant</option>
                    </select>
                    <select data-stn-part="field" class="st-ps-ed-sel" data-change="edit-draft-preset-injpos" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''}>
                      <option value="0" ${item.injectionPosition === 0 ? 'selected' : ''}>相对顺序</option>
                      <option value="1" ${item.injectionPosition === 1 ? 'selected' : ''}>@D 深度</option>
                    </select>
                    ${
                      item.injectionPosition === 1
                        ? `<input type="number" min="0" max="99" class="st-ps-ed-in st-ps-ed-depth-in" value="${item.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${escapeAttr(item.identifier)}" />`
                        : ''
                    }
                  </div>
                  ${
                    itemMacroInfo?.isPureSetvarWrapper
                      ? `<div class="st-ps-ed-banner">
                          <span>内容包裹在 setvar 变量壳中</span>
                          <button type="button" class="st-ps-meta-link is-active" data-action="unwrap-draft-preset-setvar" data-item-id="${escapeAttr(item.identifier)}">剥去变量壳</button>
                        </div>`
                      : ''
                  }
                  <textarea class="st-ps-ed-area" rows="4" data-input="edit-draft-preset-content" data-item-id="${escapeAttr(item.identifier)}">${escapeHtml(item.content)}</textarea>
                  <div class="st-ps-ed-foot">
                    <div class="st-ps-ed-foot-group">
                      <button type="button" class="st-ps-ed-link" data-action="expand-draft-preset-content" data-item-id="${escapeAttr(item.identifier)}">⛶ 扩大</button>
                      <button type="button" class="st-ps-ed-link" data-action="toggle-target-preset-enable" data-item-id="${escapeAttr(item.identifier)}">${item.enabled ? '停用此条' : '启用此条'}</button>
                    </div>
                    <div class="st-ps-ed-foot-group">
                      ${item.isBuiltin ? '' : `<button data-stn-intent="copy" type="button" class="st-ps-ed-link" data-action="duplicate-draft-preset-item" data-item-id="${escapeAttr(item.identifier)}">复制</button>`}
                      ${
                        item.isBuiltin || isStaged || savedBatch
                          ? ''
                          : `<button data-stn-intent="delete" type="button" class="st-ps-ed-link is-danger" data-action="delete-draft-preset-item" data-item-id="${escapeAttr(item.identifier)}">删除</button>`
                      }
                      <button type="button" class="st-ps-ed-link" data-action="toggle-target-preset-expand" data-item-id="${escapeAttr(item.identifier)}">收起</button>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;

      if (isAnchor && state.presetAnchorPos === 'after') {
        chunk += renderAnchorLine();
      }
      return chunk;
    };

    if (useTargetGroupedView) {
      listRowsHtml += tgtGroupModel.entries
        .map((entry) => {
          if (entry.kind === 'item') {
            return renderSingleTargetPromptRow(entry.item);
          }
          const stagedInGroup = entry.items.filter((x) =>
            draft.stagedMeta.has(x.identifier)
          ).length;
          const enabledInGroup = entry.items.filter(
            (x) => !x.isPureMarker && x.enabled
          ).length;
          const isOpen = state.expandedPresetTargetGroupKeys.has(entry.groupKey);

          return `
            <div class="st-ps-flat-group ${isOpen ? 'is-open' : ''} ${stagedInGroup > 0 ? 'has-checked' : ''}" data-target-group-key="${escapeAttr(entry.groupKey)}">
              <div class="st-ps-flat-group-row" data-action="toggle-target-preset-group" data-group-key="${escapeAttr(entry.groupKey)}">
                <div class="st-ps-flat-group-left">
                  <svg class="st-ps-group-chev ${isOpen ? 'is-open' : ''}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
                  <svg class="st-ps-folder-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
                  <div class="st-ps-flat-texts">
                    <div class="st-ps-flat-title-line">
                      <span class="st-ps-flat-group-title" title="${escapeAttr(entry.groupName)}">${escapeHtml(entry.groupName)}</span>
                      <span class="st-ps-group-ratio">${enabledInGroup}/${entry.items.length}</span>
                      ${stagedInGroup > 0 ? `<span data-stn-part="badge" class="st-ps-flat-tag">新缝入 ${stagedInGroup}</span>` : ''}
                    </div>
                    <div class="st-ps-flat-sub">${entry.items.length} 条</div>
                  </div>
                </div>
                ${
                  entry.isBaibaiGroup && entry.sourceGroupId
                    ? `<div class="st-ps-flat-right st-ps-group-acts">
                        <button data-stn-part="switch-track" type="button" class="st-ps-switch ${entry.groupEnabled !== false ? 'is-on' : ''}" data-action="toggle-baibai-group-enable" data-group-id="${escapeAttr(entry.sourceGroupId)}" role="switch" aria-checked="${entry.groupEnabled !== false ? 'true' : 'false'}" title="整组启用 / 停用"></button>
                      </div>`
                    : ''
                }
              </div>
              ${
                isOpen
                  ? `<div class="st-ps-flat-group-body">
                      ${entry.items.map(renderSingleTargetPromptRow).join('')}
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');
    } else {
      listRowsHtml += orderedItems.map(renderSingleTargetPromptRow).join('');
    }

    if (state.presetAnchorTargetId === '__BOTTOM__') {
      listRowsHtml += renderAnchorLine('列表最末尾');
    }

    if (targetRegexes.length > 0) {
      listRowsHtml += `
        <div class="st-ps-section-bar is-bound-regex-bar">
          <span class="st-ps-section-title"><span class="st-ps-bound-pill is-regex">正则</span> 预设绑定正则 <span class="st-ps-bound-count is-regex">${targetRegexes.length}</span></span>
        </div>
      `;
      targetRegexes.forEach((rx, rIdx) => {
        const isRxStaged = Boolean(draft.stagedRegexMeta?.has(rx.id));
        const isRxJustInserted = state.justInsertedRegexIds.has(rx.id);
        const rxStagedInfo = draft.stagedRegexMeta?.get(rx.id);
        const savedRxBatch = !isRxStaged ? savedBatchByRegexId.get(rx.id) : null;
        const isRxExpanded = state.expandedTargetRegexIds.has(rx.id);

        listRowsHtml += `
          <div class="st-ps-flat-item st-ps-target-row is-bound-regex ${isRxExpanded ? 'is-expanded' : ''} ${isRxStaged ? 'is-staged' : ''} ${isRxJustInserted ? 'is-just-inserted' : ''}"
               data-target-regex-id="${escapeAttr(rx.id)}">
            <div class="st-ps-flat-row" data-action="toggle-target-regex-expand" data-regex-id="${escapeAttr(rx.id)}">
              <div class="st-ps-flat-left">
                <span class="st-ps-flat-idx">R${rIdx + 1}</span>
                <div class="st-ps-flat-texts">
                  <div class="st-ps-flat-title-line">
                    <span class="st-ps-flat-title" title="${escapeAttr(rx.scriptName)}">${escapeHtml(rx.scriptName)}</span>
                    ${isRxStaged ? `<span data-stn-part="badge" class="st-ps-flat-tag" title="来自：${escapeAttr(rxStagedInfo?.sourceName || '')}">新缝入</span>` : ''}
                  </div>
                  <div class="st-ps-flat-sub">${escapeHtml(rx.scopeLabel)}</div>
                </div>
              </div>
              <div class="st-ps-flat-right">
                ${
                  isRxStaged
                    ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="delete-draft-preset-regex" data-regex-id="${escapeAttr(rx.id)}">拆回</button>`
                    : savedRxBatch
                      ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedRxBatch.batchId)}">拆回</button>`
                      : ''
                }
                <button data-stn-part="switch-track" type="button" class="st-ps-switch ${rx.enabled ? 'is-on' : ''}" data-action="toggle-target-regex-enable" data-regex-id="${escapeAttr(rx.id)}" role="switch" aria-checked="${rx.enabled ? 'true' : 'false'}" title="切换正则开关"></button>
                <svg class="st-ps-flat-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
              </div>
            </div>
            ${
              isRxExpanded
                ? `<div class="st-ps-flat-editor">
                    <div class="st-ps-ed-meta-grid is-two">
                      <input type="text" class="st-ps-ed-in" placeholder="正则名称" value="${escapeAttr(rx.scriptName)}" data-input="edit-draft-regex-name" data-regex-id="${escapeAttr(rx.id)}" />
                      <span class="st-ps-ed-scope-chip">${escapeHtml(rx.scopeLabel)}</span>
                    </div>
                    <textarea class="st-ps-ed-mono" rows="2" placeholder="查找正则" data-input="edit-draft-regex-find" data-regex-id="${escapeAttr(rx.id)}">${escapeHtml(rx.findRegex)}</textarea>
                    <textarea class="st-ps-ed-mono" rows="2" placeholder="替换为" data-input="edit-draft-regex-replace" data-regex-id="${escapeAttr(rx.id)}">${escapeHtml(rx.replaceString)}</textarea>
                    <div class="st-ps-ed-foot">
                      <div class="st-ps-ed-foot-group">
                        <button data-stn-intent="move" type="button" class="st-ps-ed-link" data-action="move-draft-preset-regex" data-dir="up" data-regex-id="${escapeAttr(rx.id)}">↑ 上移</button>
                        <button data-stn-intent="move" type="button" class="st-ps-ed-link" data-action="move-draft-preset-regex" data-dir="down" data-regex-id="${escapeAttr(rx.id)}">↓ 下移</button>
                      </div>
                      <div class="st-ps-ed-foot-group">
                        ${isRxStaged || savedRxBatch ? '' : `<button data-stn-intent="delete" type="button" class="st-ps-ed-link is-danger" data-action="delete-draft-preset-regex" data-regex-id="${escapeAttr(rx.id)}">删除</button>`}
                        <button type="button" class="st-ps-ed-link" data-action="toggle-target-regex-expand" data-regex-id="${escapeAttr(rx.id)}">收起</button>
                      </div>
                    </div>
                  </div>`
                : ''
            }
          </div>
        `;
      });
    }

    if (targetScripts.length > 0) {
      listRowsHtml += `
        <div class="st-ps-section-bar">
          <span class="st-ps-section-title">预设绑定脚本 (${targetScripts.length})</span>
        </div>
      `;
      targetScripts.forEach((sc, sIdx) => {
        const isScStaged = Boolean(draft.stagedScriptMeta?.has(sc.id));
        const isScJustInserted = state.justInsertedScriptIds.has(sc.id);
        const scStagedInfo = draft.stagedScriptMeta?.get(sc.id);
        const savedScBatch = !isScStaged ? savedBatchByScriptId.get(sc.id) : null;
        const isScExpanded = state.expandedTargetScriptIds.has(sc.id);

        listRowsHtml += `
          <div class="st-ps-flat-item st-ps-target-row ${isScExpanded ? 'is-expanded' : ''} ${isScStaged ? 'is-staged' : ''} ${isScJustInserted ? 'is-just-inserted' : ''}"
               data-target-script-id="${escapeAttr(sc.id)}">
            <div class="st-ps-flat-row" data-action="toggle-target-script-expand" data-script-id="${escapeAttr(sc.id)}">
              <div class="st-ps-flat-left">
                <span class="st-ps-flat-idx">S${sIdx + 1}</span>
                <div class="st-ps-flat-texts">
                  <div class="st-ps-flat-title-line">
                    <span class="st-ps-flat-title" title="${escapeAttr(sc.name)}">${escapeHtml(sc.name)}</span>
                    ${isScStaged ? `<span data-stn-part="badge" class="st-ps-flat-tag" title="来自：${escapeAttr(scStagedInfo?.sourceName || '')}">新缝入</span>` : ''}
                  </div>
                  <div class="st-ps-flat-sub">${sc.isFolder ? '脚本夹' : '脚本'} · ${escapeHtml(sc.scopeLabel)} · ${sc.lineCount} 行</div>
                </div>
              </div>
              <div class="st-ps-flat-right">
                ${
                  isScStaged
                    ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="delete-draft-preset-script" data-script-id="${escapeAttr(sc.id)}">拆回</button>`
                    : savedScBatch
                      ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedScBatch.batchId)}">拆回</button>`
                      : ''
                }
                <button data-stn-part="switch-track" type="button" class="st-ps-switch ${sc.enabled ? 'is-on' : ''}" data-action="toggle-target-script-enable" data-script-id="${escapeAttr(sc.id)}" role="switch" aria-checked="${sc.enabled ? 'true' : 'false'}" title="切换脚本开关"></button>
                <svg class="st-ps-flat-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
              </div>
            </div>
            ${
              isScExpanded
                ? `<div class="st-ps-flat-editor">
                    <div class="st-ps-ed-meta-grid is-one">
                      <input type="text" class="st-ps-ed-in" placeholder="脚本名称" value="${escapeAttr(sc.name)}" data-input="edit-draft-script-name" data-script-id="${escapeAttr(sc.id)}" />
                    </div>
                    ${sc.buttonNames.length ? `<div class="st-ps-detail-keys">快捷按钮：<code>${escapeHtml(sc.buttonNames.join(' · '))}</code></div>` : ''}
                    ${sc.isFolder ? `<div class="st-ps-detail-keys">脚本文件夹（共 ${sc.childCount} 项）</div>` : `<textarea class="st-ps-ed-mono" rows="5" placeholder="酒馆助手脚本源码" data-input="edit-draft-script-content" data-script-id="${escapeAttr(sc.id)}">${escapeHtml(sc.content)}</textarea>`}
                    <div class="st-ps-ed-foot">
                      <div class="st-ps-ed-foot-group">
                        <button data-stn-intent="move" type="button" class="st-ps-ed-link" data-action="move-draft-preset-script" data-dir="up" data-script-id="${escapeAttr(sc.id)}">↑ 上移</button>
                        <button data-stn-intent="move" type="button" class="st-ps-ed-link" data-action="move-draft-preset-script" data-dir="down" data-script-id="${escapeAttr(sc.id)}">↓ 下移</button>
                      </div>
                      <div class="st-ps-ed-foot-group">
                        ${isScStaged || savedScBatch ? '' : `<button data-stn-intent="delete" type="button" class="st-ps-ed-link is-danger" data-action="delete-draft-preset-script" data-script-id="${escapeAttr(sc.id)}">删除</button>`}
                        <button type="button" class="st-ps-ed-link" data-action="toggle-target-script-expand" data-script-id="${escapeAttr(sc.id)}">收起</button>
                      </div>
                    </div>
                  </div>`
                : ''
            }
          </div>
        `;
      });
    }
  }

  const canSave = Boolean(draft && (draft.dirty || pendingLeftCount > 0));

  return `
    <div class="st-ps-pane is-flat-surface">
      <div class="st-ps-flat-controls">
        ${renderTargetTools({
          preset: true, showHistory: state.presetShowHistoryDrawer,
          count: totalUnsewBadgeCount, dirty: draft?.dirty, canBackup: true,
          viewActions: tgtGroupModel.hasGroups ? `
            <button type="button" class="st-ps-meta-link" aria-pressed="${useTargetGroupedView}" data-action="toggle-target-group-mode" title="切换分组和平铺">
              <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 5a1 1 0 0 1 1-1h5l2 2h7a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z"/></svg>${useTargetGroupedView ? `分组(${tgtGroupModel.groupCount})` : '平铺'}
            </button>
            ${useTargetGroupedView && targetGroupEntries.length > 0
              ? `<button type="button" class="st-ps-meta-link" data-action="${anyTargetGroupExpanded ? 'collapse-all-target-groups' : 'expand-all-target-groups'}">${anyTargetGroupExpanded ? '分组收起' : '分组展开'}</button>`
              : ''}
          ` : '',
        })}

        ${historyDrawerHtml}

        ${
          fromWorldbookConvert
            ? `<div class="st-ps-search-zone" style="padding-bottom:8px;">
                <div data-stn-part="search-row" class="st-ps-search-row" style="margin-bottom:0;">
                  <select data-stn-part="field" class="st-ps-filter-sel" style="flex:1;" data-change="conv-to-preset-pos-mode">
                    <option value="auto" ${state.convToPresetPositionMode === 'auto' ? 'selected' : ''}>保持原世界书 @D 深度，其余相对顺序</option>
                    <option value="relative" ${state.convToPresetPositionMode === 'relative' ? 'selected' : ''}>全部转为相对顺序</option>
                    <option value="depth" ${state.convToPresetPositionMode === 'depth' ? 'selected' : ''}>全部转为 @D 深度</option>
                  </select>
                  ${
                    state.convToPresetPositionMode === 'depth'
                      ? `<input type="number" min="0" max="99" class="st-ps-ed-in st-ps-ed-depth-in" value="${state.convToPresetDepth}" data-input="conv-to-preset-depth" title="@D 深度" />`
                      : ''
                  }
                </div>
              </div>`
            : ''
        }
      </div>

      ${renderTargetFindBarHtml({
        kind: 'preset',
        inputKey: 'preset-target-find',
        query: state.presetTargetFind,
        hits: presetFindHits,
        currentIdx: safePresetFindIdx,
        prevAction: 'preset-target-find-prev',
        nextAction: 'preset-target-find-next',
        clearAction: 'preset-target-find-clear',
      })}

      <div class="st-ps-list is-flat" data-scroll-id="right-preset">
        ${listRowsHtml}
      </div>

      <div data-stn-part="action-dock" class="st-ps-footer is-flat">
        <div class="st-ps-bottom-stat">B 共 <strong>${orderedItems.length}</strong> 条</div>
        <div class="st-ps-bottom-acts">
          <button data-stn-intent="export" type="button" class="st-ps-btn-sec" data-action="${fromWorldbookConvert ? 'download-wb-to-preset' : 'download-stitched-preset'}" ${!draft ? 'disabled' : ''}>导出</button>
          <button data-stn-intent="save" type="button" class="st-ps-btn-sec" data-action="${fromWorldbookConvert ? 'execute-wb-to-preset' : 'execute-preset-stitch'}" data-save-mode="save_as" ${!canSave ? 'disabled' : ''}>另存</button>
          <button data-stn-intent="save" type="button" class="st-ps-btn-pri" data-action="${fromWorldbookConvert ? 'execute-wb-to-preset' : 'execute-preset-stitch'}" data-save-mode="overwrite" ${!canSave ? 'disabled' : ''}>保存预设</button>
        </div>
      </div>
    </div>
  `;
}

function renderWorldbookHistoryDrawer(batches, stagedGroups, stagedCount, isBlankBase) {
  return state.wbShowHistoryDrawer
    ? `<div class="st-ps-drawer-box">
        <div class="st-ps-drawer-head">
          <span>拆回管理（支持拆回本次新放入条目与历史缝合批次）</span>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            ${
              stagedCount > 0
                ? `<button type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-all-staged-wb">全部拆回新插入 (${stagedCount})</button>`
                : ''
            }
            <button type="button" class="st-ps-icon-act" data-action="toggle-wb-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        ${
          stagedGroups.length === 0 && (isBlankBase || batches.length === 0)
            ? '<div class="st-ps-muted">当前世界书暂无新放入条目或历史缝合批次（从 A 放入条目后可在此一键拆回）</div>'
            : [
                ...stagedGroups.map(
                  (g) => `
              <div class="st-ps-history-item is-staged-batch">
                <div class="st-ps-history-meta">
                  <span class="st-ps-staged-tag">本次新放入</span>
                  <b>${escapeHtml(g.sourceName)}</b>
                  <span data-stn-part="badge" class="st-ps-meta-tag">${g.uids.length}条</span>
                  <div class="st-ps-muted st-ps-ellipsis">${escapeHtml(g.items.map((x) => x.name).join(' / '))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-wb-source" data-source-name="${escapeAttr(g.sourceName)}">拆回</button>
              </div>`
                ),
                ...batches.map(
                  (b) => `
              <div class="st-ps-history-item">
                <div class="st-ps-history-meta">
                  <span data-stn-part="badge" class="st-ps-meta-tag">已保存批次</span>
                  <b>${escapeHtml(b.sourceName)}</b>
                  <span data-stn-part="badge" class="st-ps-meta-tag">${(b.uids || []).length}条</span>
                  <span class="st-ps-muted">${escapeHtml(formatShortTime(b.stitchedAt))}</span>
                  <div class="st-ps-muted st-ps-ellipsis">${escapeHtml((b.itemNames || []).join(' / '))}</div>
                </div>
                <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-wb-batch" data-batch-id="${escapeAttr(b.batchId)}">拆回</button>
              </div>`
                ),
              ].join('')
        }
      </div>`
    : '';
}

function renderWorldbookTargetPaneHtml({ fromPresetConvert = false } = {}) {
  resetWbDraftFromHost(false);
  const draft = state.wbDraft;
  const isBlankBase = state.wbTargetName === '__NEW_BLANK__';
  const pendingLeftItems = fromPresetConvert
    ? convertPresetModulesToWorldbookEntries(getCheckedPresetModulesInOrder(), {
        triggerMode: state.convToWbTriggerMode,
        defaultKeyword: state.convToWbDefaultKey,
        positionMode: state.convToWbPositionMode,
        customDepth: state.convToWbDepth,
      })
    : getCheckedWorldbookEntriesInOrder();
  const pendingLeftCount = pendingLeftItems.length;

  const orderedItems = draft
    ? extractWorldbookInspectItems(draft.data, getWbViewUids(draft))
    : [];

  const wbFindHits = getWbTargetFindHits(orderedItems);
  const wbFindHitSet = new Set(wbFindHits);
  const safeWbFindIdx =
    wbFindHits.length > 0
      ? ((state.wbTargetFindIdx % wbFindHits.length) + wbFindHits.length) % wbFindHits.length
      : 0;
  const currentWbFindUid = wbFindHits.length > 0 ? wbFindHits[safeWbFindIdx] : null;

  const anchorOptions = [
    `<option value="__TOP__" ${state.wbAnchorTargetUid === '__TOP__' ? 'selected' : ''}>[列表最顶部]</option>`,
    ...orderedItems.map(
      (item, idx) =>
        `<option value="${item.uid}" ${Number(state.wbAnchorTargetUid) === item.uid ? 'selected' : ''}>${idx + 1}. ${escapeHtml(item.title)}</option>`
    ),
    `<option value="__BOTTOM__" ${state.wbAnchorTargetUid === '__BOTTOM__' ? 'selected' : ''}>[列表最末尾]</option>`,
  ].join('');

  const collisions = draft
    ? analyzeWorldbookCollisions(pendingLeftItems, draft.data)
    : { sameTitleCount: 0, overlappingKeyCount: 0 };

  const batches = getWorldbookBatches(state.wbTargetName);
  const stagedGroups = getStagedWbSourceGroups();
  const stagedCount = draft ? draft.stagedMeta.size : 0;
  const totalUnsewBadgeCount = stagedCount + batches.reduce((acc, b) => acc + (b.uids?.length || 0), 0);

  const savedBatchByUid = new Map();
  for (const b of batches) {
    for (const u of b.uids || []) {
      const nu = Number(u);
      if (Number.isInteger(nu) && !savedBatchByUid.has(nu)) {
        savedBatchByUid.set(nu, b);
      }
    }
  }

  const historyDrawerHtml = renderWorldbookHistoryDrawer(batches, stagedGroups, stagedCount, isBlankBase);

  const renderAnchorLine = (edgeLabel) => renderStitchInsertionStrip({
    position: state.wbAnchorPos,
    edgeLabel,
    positionAction: 'set-wb-anchor-pos',
    insertAction: fromPresetConvert ? 'stage-preset-into-wb' : 'stage-wb-into-wb',
    count: pendingLeftCount,
  });

  let listRowsHtml = '';
  if (!draft) {
    listRowsHtml = '<div class="st-ps-empty">未初始化目标世界书</div>';
  } else if (orderedItems.length === 0) {
    listRowsHtml = `
      ${renderAnchorLine('空白世界书起始处')}
      <div class="st-ps-empty">当前底板为空，勾选 A 的条目后点击「插入已选」或直接点击底部「另存世界书」</div>
    `;
  } else {
    if (state.wbAnchorTargetUid === '__TOP__') {
      listRowsHtml += renderAnchorLine('列表最顶部');
    }
    orderedItems.forEach((item, idx) => {
      const isAnchor =
        state.wbAnchorTargetUid !== '__TOP__' &&
        state.wbAnchorTargetUid !== '__BOTTOM__' &&
        Number(state.wbAnchorTargetUid) === item.uid;
      const isStaged = draft.stagedMeta.has(item.uid);
      const isJustInserted = state.justInsertedWbUids.has(item.uid);
      const stagedInfo = draft.stagedMeta.get(item.uid);
      const savedBatch = !isStaged ? savedBatchByUid.get(item.uid) : null;
      const isExpanded = state.expandedTargetWbUids.has(item.uid);
      const posText =
        item.position === 4
          ? `@D${item.depth}`
          : item.position === 7 && item.outletName
            ? `➡️ ${item.outletName}`
            : WB_POSITION_LABELS[item.position] || '角色前';

      if (isAnchor && state.wbAnchorPos === 'before') {
        listRowsHtml += renderAnchorLine();
      }

      const lampTone = item.constant ? 'is-blue' : 'is-green';
      const isFindHit = wbFindHitSet.has(item.uid);
      const isFindCurrent = currentWbFindUid === item.uid;
      const isAnchorAfter = isAnchor && state.wbAnchorPos === 'after';
      listRowsHtml += `
        <div class="st-ps-flat-item st-ps-target-row ${isAnchor ? 'is-anchor-target' : ''} ${isExpanded ? 'is-expanded' : ''} ${isStaged ? 'is-staged' : ''} ${isJustInserted ? 'is-just-inserted' : ''} ${isFindCurrent ? 'st-ps-find-current' : isFindHit ? 'st-ps-find-hit' : ''}"
             data-drag-kind="wb"
             data-target-wb-uid="${item.uid}">
          <div class="st-ps-flat-row" data-action="select-wb-anchor-row" data-uid="${item.uid}">
            <div class="st-ps-flat-left">
              <span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
              <span class="st-ps-flat-idx" title="第 ${idx + 1} 行">${idx + 1}</span>
              <div class="st-ps-flat-texts">
                <div class="st-ps-flat-title-line">
                  <span class="st-ps-lamp-dot ${lampTone}" data-action="toggle-target-wb-lamp" data-uid="${item.uid}" title="点击切换常驻蓝灯 / 关键词绿灯"></span>
                  <span class="st-ps-flat-title" title="${escapeAttr(item.title)}">${escapeHtml(item.title)}</span>
                  ${isStaged ? `<span data-stn-part="badge" class="st-ps-flat-tag" title="来自：${escapeAttr(stagedInfo?.sourceName || '')}">新缝入</span>` : ''}
                </div>
                <div class="st-ps-flat-sub">
                  <span>${escapeHtml(posText)}</span>
                  <span>·</span>
                  <label data-stn-part="field" data-stn-unit="" class="st-ps-order-pill ${lampTone}" title="Order 顺序权重（直接输入回车生效）">
                    <span>Order</span>
                    <input type="number" class="st-ps-order-pill-in" value="${item.order}" data-order-uid="${item.uid}" />
                  </label>
                  ${item.dynamicMemory ? `<span data-stn-part="badge" class="st-ps-flat-tag">${escapeHtml(item.dynamicMemory.badge)}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="st-ps-flat-right">
              ${
                isStaged
                  ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="delete-draft-wb-item" data-uid="${item.uid}" title="从 B 中拆回此条">拆回</button>`
                  : savedBatch
                    ? `<button data-stn-intent="undo" type="button" class="st-ps-unsew-pill" data-action="unstitch-wb-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}" title="来自「${escapeAttr(savedBatch.sourceName)}」，点击整批拆回">拆回</button>`
                    : ''
              }
              <button type="button" class="st-ps-anchor-btn ${isAnchor ? 'is-anchor' : ''}" data-action="select-wb-anchor-row" data-anchor-pos="after" data-uid="${item.uid}" title="将插入线落在此条之后">${isAnchorAfter ? '✂ 插入点' : '插在此后'}</button>
              <div class="st-ps-move-btn-group">
                <button data-stn-intent="move" data-stn-part="icon" type="button" class="st-ps-row-move-btn" data-action="move-draft-wb-item" data-dir="up" data-uid="${item.uid}" ${idx === 0 ? 'disabled' : ''} title="上移">↑</button>
                <button data-stn-intent="move" data-stn-part="icon" type="button" class="st-ps-row-move-btn" data-action="move-draft-wb-item" data-dir="down" data-uid="${item.uid}" ${idx >= orderedItems.length - 1 ? 'disabled' : ''} title="下移">↓</button>
              </div>
              <button type="button" class="st-ps-more-btn" data-action="toggle-target-wb-expand" data-uid="${item.uid}" title="${isExpanded ? '收起编辑' : '展开编辑'}"><i class="fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-chevron-right'}"></i></button>
            </div>
          </div>
          ${
            isExpanded
              ? `<div class="st-ps-flat-editor">
                  <div class="st-ps-ed-meta-grid is-wb ${item.position === 4 || item.position === 7 ? 'has-depth' : ''}">
                    <input type="text" class="st-ps-ed-in" placeholder="条目标题" value="${escapeAttr(item.comment)}" data-input="edit-draft-wb-comment" data-uid="${item.uid}" />
                    <select data-stn-part="field" class="st-ps-ed-sel" data-change="edit-draft-wb-pos" data-uid="${item.uid}">
                      <option value="0" ${item.position === 0 ? 'selected' : ''}>角色前</option>
                      <option value="1" ${item.position === 1 ? 'selected' : ''}>角色后</option>
                      <option value="2" ${item.position === 2 ? 'selected' : ''}>注释前</option>
                      <option value="3" ${item.position === 3 ? 'selected' : ''}>注释后</option>
                      <option value="4" ${item.position === 4 ? 'selected' : ''}>@D 深度</option>
                      <option value="5" ${item.position === 5 ? 'selected' : ''}>示例前</option>
                      <option value="6" ${item.position === 6 ? 'selected' : ''}>示例后</option>
                      <option value="7" ${item.position === 7 ? 'selected' : ''}>➡️ 锚点</option>
                    </select>
                    ${
                      item.position === 4
                        ? `<input type="number" min="0" max="99" class="st-ps-ed-in st-ps-ed-depth-in" value="${item.depth}" data-input="edit-draft-wb-depth" data-uid="${item.uid}" />`
                        : item.position === 7
                          ? `<input type="text" class="st-ps-ed-in" placeholder="锚点名" value="${escapeAttr(item.outletName || '')}" data-input="edit-draft-wb-outlet" data-uid="${item.uid}" />`
                          : ''
                    }
                  </div>
                  <div class="st-ps-ed-meta-grid is-one">
                    <input type="text" class="st-ps-ed-in" placeholder="触发关键词（逗号分隔）" value="${escapeAttr(item.keys.join(', '))}" data-input="edit-draft-wb-keys" data-uid="${item.uid}" />
                  </div>
                  <textarea class="st-ps-ed-area" rows="4" data-input="edit-draft-wb-content" data-uid="${item.uid}">${escapeHtml(item.content)}</textarea>
                  <div class="st-ps-ed-foot">
                    <div class="st-ps-ed-foot-group">
                      <button type="button" class="st-ps-ed-link" data-action="toggle-target-wb-enable" data-uid="${item.uid}">${item.enabled ? '停用此条' : '启用此条'}</button>
                      <button type="button" class="st-ps-ed-link" data-action="toggle-target-wb-lamp" data-uid="${item.uid}">${item.constant ? '切关键词绿灯' : '切常驻蓝灯'}</button>
                    </div>
                    <div class="st-ps-ed-foot-group">
                      ${isStaged || savedBatch ? '' : `<button data-stn-intent="delete" type="button" class="st-ps-ed-link is-danger" data-action="delete-draft-wb-item" data-uid="${item.uid}">删除</button>`}
                      <button type="button" class="st-ps-ed-link" data-action="toggle-target-wb-expand" data-uid="${item.uid}">收起</button>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;

      if (isAnchor && state.wbAnchorPos === 'after') {
        listRowsHtml += renderAnchorLine();
      }
    });

    if (state.wbAnchorTargetUid === '__BOTTOM__') {
      listRowsHtml += renderAnchorLine('列表最末尾');
    }
  }

  const canSave = Boolean(draft && (draft.dirty || pendingLeftCount > 0));

  return `
    <div class="st-ps-pane is-flat-surface">
      <div class="st-ps-flat-controls">
        ${renderTargetTools({
          preset: false, showHistory: state.wbShowHistoryDrawer,
          count: totalUnsewBadgeCount, dirty: draft?.dirty, canBackup: !isBlankBase,
        })}

        ${historyDrawerHtml}

        ${
          fromPresetConvert
            ? `<div class="st-ps-search-zone" style="padding-bottom:8px;">
                <div data-stn-part="search-row" class="st-ps-search-row" style="margin-bottom:0;">
                  <select data-stn-part="field" class="st-ps-filter-sel" data-change="conv-to-wb-trigger">
                    <option value="constant" ${state.convToWbTriggerMode === 'constant' ? 'selected' : ''}>转为常驻</option>
                    <option value="keyword" ${state.convToWbTriggerMode === 'keyword' ? 'selected' : ''}>转为关键词</option>
                  </select>
                  ${
                    state.convToWbTriggerMode === 'keyword'
                      ? `<input data-stn-part="field" type="text" class="st-ps-search-in" placeholder="触发词（留空用标题）" value="${escapeAttr(state.convToWbDefaultKey)}" data-input="conv-to-wb-key" />`
                      : ''
                  }
                  <select data-stn-part="field" class="st-ps-filter-sel" style="flex:1;" data-change="conv-to-wb-pos">
                    <option value="auto" ${state.convToWbPositionMode === 'auto' ? 'selected' : ''}>保留 @D，其余角色后</option>
                    <option value="0" ${state.convToWbPositionMode === '0' ? 'selected' : ''}>角色前</option>
                    <option value="1" ${state.convToWbPositionMode === '1' ? 'selected' : ''}>角色后</option>
                    <option value="4" ${state.convToWbPositionMode === '4' ? 'selected' : ''}>@D 深度</option>
                  </select>
                  ${
                    state.convToWbPositionMode === '4'
                      ? `<input type="number" min="0" max="99" class="st-ps-ed-in st-ps-ed-depth-in" value="${state.convToWbDepth}" data-input="conv-to-wb-depth" />`
                      : ''
                  }
                </div>
              </div>`
            : collisions.sameTitleCount || collisions.overlappingKeyCount
              ? `<div class="st-ps-search-zone" style="padding-bottom:8px;">
                  <div data-stn-part="search-row" class="st-ps-search-row" style="margin-bottom:0;">
                    <span class="st-ps-collision-inline">撞车：${collisions.sameTitleCount} 同名 / ${collisions.overlappingKeyCount} 词重合</span>
                    <select data-stn-part="field" class="st-ps-filter-sel" style="flex:1;" data-change="wb-conflict-strategy">
                      <option value="coexist" ${state.wbConflictStrategy === 'coexist' ? 'selected' : ''}>同名共存（自动新 UID）</option>
                      <option value="skip_same_title" ${state.wbConflictStrategy === 'skip_same_title' ? 'selected' : ''}>跳过同名条目</option>
                      <option value="overwrite_same_title" ${state.wbConflictStrategy === 'overwrite_same_title' ? 'selected' : ''}>覆盖同名条目</option>
                    </select>
                  </div>
                </div>`
              : ''
        }
        ${
          orderedItems.length > 0
            ? `<div class="st-ps-search-zone st-ps-target-order">
                <div class="st-ps-list-meta">
                  <div class="st-ps-list-meta-left">
                    ${renderWbOrderToggle('target', draft.previewOrderDir || state.wbOrderSortDir)}
                    <label class="st-ps-meta-check" title="移动条目时自动调整 Order">
                      <input data-stn-part="check" type="checkbox" class="st-ps-cb" ${state.wbAutoSyncOrderOnMove ? 'checked' : ''} data-change="toggle-wb-auto-sync-order" />
                      <span>同步 Order</span>
                    </label>
                  </div>
                  <div class="st-ps-list-meta-right">
                    <button type="button" class="st-ps-meta-link" data-action="renumber-wb-orders" title="按当前顺序重新编号">顺排 Order</button>
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>

      ${renderTargetFindBarHtml({
        kind: 'wb',
        inputKey: 'wb-target-find',
        query: state.wbTargetFind,
        hits: wbFindHits,
        currentIdx: safeWbFindIdx,
        prevAction: 'wb-target-find-prev',
        nextAction: 'wb-target-find-next',
        clearAction: 'wb-target-find-clear',
      })}

      <div class="st-ps-list is-flat" data-scroll-id="right-wb">
        ${listRowsHtml}
      </div>

      <div data-stn-part="action-dock" class="st-ps-footer is-flat">
        <div class="st-ps-bottom-stat">B 共 <strong>${orderedItems.length}</strong> 条设定</div>
        <div class="st-ps-bottom-acts">
          <button data-stn-intent="export" type="button" class="st-ps-btn-sec" data-action="${fromPresetConvert ? 'download-preset-to-wb' : 'download-stitched-wb'}" ${!draft ? 'disabled' : ''}>导出</button>
          ${isBlankBase ? '' : `<button data-stn-intent="save" type="button" class="st-ps-btn-sec" data-action="${fromPresetConvert ? 'execute-preset-to-wb' : 'execute-wb-stitch'}" data-save-mode="save_as" ${!canSave ? 'disabled' : ''}>另存</button>`}
          <button data-stn-intent="save" type="button" class="st-ps-btn-pri" data-action="${fromPresetConvert ? 'execute-preset-to-wb' : 'execute-wb-stitch'}" data-save-mode="${isBlankBase ? 'save_as' : 'overwrite'}" ${!canSave ? 'disabled' : ''}>${isBlankBase ? '保存新世界书' : '保存世界书'}</button>
        </div>
      </div>
    </div>
  `;
}

function getFilteredManagePresetItems(orderedItems) {
  const qRaw = state.manageSearch.trim();
  const numMatch = qRaw.match(/^#?(\d+)$/);
  const exactRowIdx = numMatch ? Number(numMatch[1]) - 1 : -1;

  return orderedItems.filter((item, idx) => {
    if (state.managePresetFilter === 'custom_only' && item.isBuiltin) return false;
    if (state.managePresetFilter === 'enabled_only' && !item.enabled) return false;
    if (state.managePresetFilter === 'disabled_only' && item.enabled) return false;
    if (qRaw) {
      if (exactRowIdx >= 0 && idx === exactRowIdx) return true;
      if (!matchHybridQuery(qRaw, item.slotLabel || '', item.name, item.identifier, item.content)) return false;
    }
    return true;
  });
}

function getFilteredManageWbItems(orderedItems) {
  const qRaw = state.manageSearch.trim();
  const numMatch = qRaw.match(/^#?(\d+)$/);
  const exactRowIdx = numMatch ? Number(numMatch[1]) - 1 : -1;

  return orderedItems.filter((item, idx) => {
    if (state.manageWbFilter === 'constant' && !item.constant) return false;
    if (state.manageWbFilter === 'keyword' && item.constant) return false;
    if (state.manageWbFilter === 'enabled' && !item.enabled) return false;
    if (qRaw) {
      if (exactRowIdx >= 0 && idx === exactRowIdx) return true;
      if (!matchHybridQuery(qRaw, item.title, item.keys.join(' '), item.content, `order:${item.order}`)) return false;
    }
    return true;
  });
}

const manageDockIconPaths = {
  move: '<path d="m7 15 5 5 5-5m-10-6 5-5 5 5"/>',
  group: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  enable: '<path d="M12 2v10m6.4-5.4a9 9 0 1 1-12.77.04"/>',
  delete: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
};

function renderManageDockLabel(icon, label) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${manageDockIconPaths[icon]}</svg><span>${label}</span>`;
}

function renderManagePopover(id, label, icon, contents, { align = 'right', upward = false, wide = false, disabled = false, iconOnly = false, dock = false } = {}) {
  const popoverId = `st-ps-manage-popover-${id}`;
  return `<span class="st-ps-manage-popover-anchor">
    <button type="button" class="st-ps-flat-btn ${iconOnly ? 'is-icon' : ''}"
            data-action="toggle-manage-popover" aria-controls="${popoverId}" aria-expanded="false"
            ${iconOnly ? `aria-label="${label}" title="${label}"` : ''} ${disabled ? 'disabled' : ''}>
      ${iconOnly ? '<span class="st-ps-flat-ellipsis" aria-hidden="true">⋯</span>'
        : dock ? renderManageDockLabel(icon, label)
        : `${label} <i class="fa-solid fa-${icon}" aria-hidden="true"></i>`}
    </button>
    <template id="${popoverId}-template" data-align="${align}" ${wide ? 'data-wide' : ''} ${upward ? 'data-upward' : ''}>${contents}</template>
  </span>`;
}

function renderManageAction(action, icon, label, attrs = '', variant = '') {
  if (action === 'move-draft-wb-item' && inWbInjectionPreview()) return '';
  const iconTag = ['download', 'copy', 'floppy-disk', 'rotate-left', 'list-ol', 'check', 'ban', 'folder-plus', 'expand'].includes(icon)
    ? 'span' : 'i';
  // Stable command IDs, independent of translated labels and toolbar placement.
  const intent = action.startsWith('add-draft-') ? 'create'
    : action.startsWith('execute-') && action.endsWith('-stitch') ? 'save'
    : action.startsWith('move-') || action === 'execute-manage-batch-edge' ? 'move'
    : action.startsWith('download-') ? 'export'
    : action.startsWith('duplicate-') ? 'copy'
    : action.startsWith('rename-') ? 'rename'
    : action.startsWith('reset-') ? 'reset'
    : action.startsWith('backup-') ? 'backup'
    : action.startsWith('delete-') ? 'delete'
    : action === 'import-host-resource' ? 'import'
    : action === 'refresh-host-lists' ? 'refresh' : '';
  const level = variant.includes('danger') ? 'danger' : intent === 'create' ? 'primary' : 'tool';
  return `<button type="button" class="st-ps-flat-btn ${variant}" data-stn-action="${level}"${intent ? ` data-stn-intent="${intent}"` : ''} data-action="${action}" ${attrs}>
    <${iconTag} class="fa-solid fa-${icon}" aria-hidden="true"></${iconTag}><span>${label}</span>
  </button>`;
}

function getPresetSwitchProfiles(key) {
  const profiles = getSettings().presetSwitchProfiles?.[key];
  return Array.isArray(profiles) ? profiles : [];
}

function writePresetSwitchProfiles(key, profiles) {
  const settings = getSettings();
  if (!settings.presetSwitchProfiles || typeof settings.presetSwitchProfiles !== 'object'
    || Array.isArray(settings.presetSwitchProfiles)) settings.presetSwitchProfiles = {};
  if (profiles.length) settings.presetSwitchProfiles[key] = profiles;
  else delete settings.presetSwitchProfiles[key];
  saveSettings();
}

function clearPresetSwitchProfiles(key) {
  if (getPresetSwitchProfiles(key).length) writePresetSwitchProfiles(key, []);
}

function choosePresetSwitchProfile(presetName, profiles) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('data-stn-part', 'overlay');
    dialog.className = 'st-ps-async-dialog';
    dialog.setAttribute('aria-label', '条目开关方案');
    const hasProfiles = profiles.length > 0;
    dialog.classList.add('stn-scope', 'st-ps-switch-profiles');
    dialog.innerHTML = `
      <form method="dialog" class="st-ps-dialog-card" data-stn-part="dialog" data-stn-dialog="picker">
        <div class="st-ps-switch-heading">
          <div class="st-ps-dialog-title">条目开关方案</div>
          <button class="stm-text-btn" data-stn-action="text" value="cancel">关闭</button>
        </div>
        <div class="st-ps-dialog-body">${escapeHtml(presetName)} · ${hasProfiles
          ? '应用后立即保存条目开关，其他草稿保持不变。'
          : '还没有方案。新建可记住当前条目开关，包括草稿中的更改。'}</div>
        ${hasProfiles ? `
          <select class="text_pole st-ps-dialog-input" data-stn-part="field" aria-label="选择方案">
            ${profiles.map(p => `<option value="${escapeAttr(p.id)}">${escapeHtml(p.name)}</option>`).join('')}
          </select>
          <details>
            <summary>管理所选方案</summary>
            <div class="st-ps-switch-management">
              <button data-stn-intent="rename" class="stm-text-btn" data-stn-action="text" value="rename">重命名</button>
              <button data-stn-intent="save" class="stm-text-btn" data-stn-action="text" value="overwrite">覆盖更新</button>
              <button data-stn-intent="delete" class="stm-text-btn stn-danger" data-stn-action="danger" value="delete">删除</button>
            </div>
          </details>` : ''}
        <div class="st-ps-dialog-actions" data-stn-part="tools">
          <button data-stn-intent="create" class="stn-btn stn-btn-small ${hasProfiles ? '' : 'stn-btn-primary'}" data-stn-action="${hasProfiles ? 'secondary' : 'primary'}" value="new">新建方案</button>
          ${hasProfiles ? '<button class="stn-btn stn-btn-small stn-btn-primary" data-stn-action="primary" value="apply">应用</button>' : ''}
        </div>
      </form>`;
    dialog.addEventListener('close', () => {
      const id = dialog.querySelector('select')?.value;
      dialog.remove();
      resolve({ action: dialog.returnValue, id });
    }, { once: true });
    dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    try {
      dialog.showModal();
    } catch {
      dialog.remove();
      resolve({ action: 'cancel' });
    }
  });
}

async function handlePresetSwitchProfiles() {
  if (state.isSavingPreset || switchingManagedPreset) return;
  const name = state.presetTargetName;
  // Capture exactly what is on screen. Opening or cancelling must not mutate a draft.
  const draft = state.presetDraft;
  if (!name || !draft || draft.baseName !== name) return;
  const sameTarget = () => state.presetTargetName === name && state.presetDraft === draft;
  try {
    const targetRef = assertPresetTarget(name, draft.targetRef);
    if (targetRef && !targetRef.origin?.avatar) throw new Error('无法确认卡内预设的所属角色。');
    const key = presetSwitchProfileKey(name, targetRef?.origin?.avatar);
    const { action, id } = await choosePresetSwitchProfile(name, getPresetSwitchProfiles(key));
    if (!sameTarget() || !action || action === 'cancel') return;
    assertPresetTarget(name, targetRef);
    const profiles = getPresetSwitchProfiles(key);
    const profile = profiles.find(p => p.id === id);
    if (action !== 'new' && !profile) return;

    if (action === 'apply') {
      if (state.isSavingPreset || switchingManagedPreset) return;
      state.isSavingPreset = true;
      try {
        const ctx = getContext();
        const active = !targetRef && getActiveOpenAiPresetName() === name;
        // Keep saved and unsaved native settings separate. Reapplying a full active
        // preset would overwrite unsaved sampler/connection/content edits in the host.
        const payload = await readPresetForSwitchProfile(name, targetRef);
        if (!sameTarget()) return;
        assertPresetTarget(name, targetRef);
        if (!targetRef && active !== (getActiveOpenAiPresetName() === name)) {
          throw new Error('当前预设已切换，请重新选择方案。');
        }
        if (!Array.isArray(payload?.prompt_order) || !Array.isArray(payload.prompts)) {
          throw new Error('未能读取完整预设，已取消应用。');
        }
        const liveSettings = ctx.chatCompletionSettings;
        const updateLive = active && Array.isArray(liveSettings?.prompt_order);
        const changes = applyPresetSwitches(payload, profile.switches);
        const livePreview = updateLive ? applyPresetSwitches({ prompt_order: deepClone(liveSettings.prompt_order) }, profile.switches) : 0;
        const draftChanges = draft.dirty
          ? applyPresetSwitches({ prompt_order: deepClone(draft.data.prompt_order) }, profile.switches) : 0;
        if (!changes && !livePreview && !draftChanges) {
          notifyToast('info', '匹配的条目开关已经一致，未修改预设。');
          return;
        }
        if (changes) {
          await saveHostOpenAiPreset(name, payload, {
            switchActive: false, expectedTarget: targetRef, normalize: false,
            silentDiskAndMemoryOnly: !targetRef,
          });
        }
        if (updateLive && getActiveOpenAiPresetName() === name && !cardPresetTarget(name)) {
          const current = ctx.chatCompletionSettings;
          const pmSettings = ctx.promptManager?.serviceSettings;
          applyPresetSwitches(current, profile.switches);
          if (pmSettings && pmSettings !== current) applyPresetSwitches(pmSettings, profile.switches);
          await ctx.promptManager?.render?.(false);
          ctx.saveSettingsDebounced?.();
        }
        if (sameTarget()) {
          assertPresetTarget(name, targetRef);
          if (draft.dirty) {
            // Preserve other unsaved draft fields. Only synchronize the switches
            // that really exist in the saved/live preset, not draft-only slots.
            const persisted = targetRef ? payload : readHostOpenAiPreset(name);
            const applied = capturePresetSwitches(persisted || payload);
            for (const [bucket, switches] of Object.entries(applied)) {
              for (const id of Object.keys(switches)) {
                if (typeof profile.switches[bucket]?.[id] !== 'boolean') delete switches[id];
              }
            }
            applyPresetSwitches(draft.data, applied);
            applyPresetSwitches(draft.baseSnapshot, applied);
          } else resetPresetDraftFromHost(true);
        }
        notifyToast('success', `已应用「${escapeHtml(profile.name)}」。`);
      } finally {
        state.isSavingPreset = false;
        if (state.modalOpen) renderWorkbenchModal();
      }
      return;
    }

    if (action === 'new' || action === 'rename') {
      const nextName = await promptUserInput(
        action === 'new' ? '新建开关方案' : '重命名开关方案',
        action === 'new' ? '记录当前预设中显示的开关状态，包括草稿里的开关。' : '',
        action === 'rename' ? profile.name : '',
        { placeholder: '例如：通用剧情、BG 言情、GL 剧情' }
      );
      if (!sameTarget() || nextName === null) return;
      assertPresetTarget(name, targetRef);
      const label = nextName.trim();
      if (!label) {
        notifyToast('warning', '请输入方案名称。');
        return;
      }
      if (profiles.some(p => (action === 'new' || p.id !== id) && p.name.toLowerCase() === label.toLowerCase())) {
        notifyToast('warning', '已有同名方案。要替换记录，请使用「覆盖更新」。');
        return;
      }
      const next = action === 'new'
        ? [...profiles, { id: generateUniquePresetIdentifier(new Set(profiles.map(p => p.id))), name: label, switches: capturePresetSwitches(draft.data) }]
        : profiles.map(p => p.id === id ? { ...p, name: label } : p);
      writePresetSwitchProfiles(key, next);
      notifyToast('success', `已保存方案「${escapeHtml(label)}」。`);
      return;
    }

    if (action === 'overwrite' || action === 'delete') {
      const deleting = action === 'delete';
      const ok = await confirmUserAction(
        deleting ? '删除开关方案？' : '覆盖开关方案？',
        deleting ? `只删除「${escapeHtml(profile.name)}」这套方案，不改当前开关。`
          : `用当前显示的开关覆盖「${escapeHtml(profile.name)}」，包括草稿里的开关。`,
        { intent: deleting ? 'delete' : 'save', okText: deleting ? '删除' : '覆盖更新', danger: deleting }
      );
      if (!ok || !sameTarget()) return;
      assertPresetTarget(name, targetRef);
      const next = deleting ? profiles.filter(p => p.id !== id)
        : profiles.map(p => p.id === id ? { ...p, switches: capturePresetSwitches(draft.data) } : p);
      writePresetSwitchProfiles(key, next);
      notifyToast('success', `已${deleting ? '删除' : '更新'}方案「${escapeHtml(profile.name)}」。`);
    }
  } catch (err) {
    notifyToast('error', `开关方案操作失败：${err?.message || err}`);
  }
}

function renderManageResourceActions(domain, { isHost, dirty, historyCount, hasDraft = true, blank = false }) {
  const preset = domain === 'preset';
  const showProfiles = preset && isHost && hasDraft;
  const kind = preset ? 'preset' : 'wb';
  const noun = preset ? '预设' : '世界书';
  return `<div class="st-ps-flat-resource">
    <div class="st-ps-manage-picker-slot">${renderPickerTriggerHtml('target')}</div>
    <div data-stn-part="tools" class="st-ps-flat-actions">
      ${renderManageAction(`add-draft-${kind}-item`, 'plus', '新条目', '', 'is-accent')}
      ${renderManageAction('import-host-resource', 'file-import', '导入', `data-expect="${domain}"`)}
      ${renderManageAction(`download-stitched-${kind}`, 'download', '导出', hasDraft ? '' : 'disabled')}
      ${showProfiles
        ? renderManageAction('preset-switch-profiles', 'sliders', '开关方案', state.isSavingPreset ? 'disabled' : '')
        : renderManageAction('refresh-host-lists', 'rotate', '刷新')}
      <span class="st-ps-subbar-spacer"></span>
      <button data-stn-intent="save" type="button" class="st-ps-flat-btn st-ps-mobile-save-btn" data-action="execute-${kind}-stitch"
        data-stn-action="primary" data-manage-save data-save-mode="${blank ? 'save_as' : 'overwrite'}" ${dirty && !(preset ? state.isSavingPreset : state.isSavingWb) ? '' : 'disabled'}>
        <svg class="st-ps-save-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>
          <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/>
          <path d="M7 3v4a1 1 0 0 0 1 1h7"/>
        </svg>
        <span>${(preset ? state.isSavingPreset : state.isSavingWb) ? '保存中…' : '保存'}</span>
      </button>
      ${renderManagePopover('resource', `${noun}操作`, 'ellipsis', [
        showProfiles ? renderManageAction('refresh-host-lists', 'rotate', '刷新') : '',
        blank ? '' : renderManageAction(`execute-${kind}-stitch`, 'copy', `另存${noun}`, `data-save-mode="save_as" data-manage-save ${dirty ? '' : 'disabled'}`, 'st-ps-mobile-only-menu-item'),
        '<hr class="st-ps-mobile-only-menu-item">',
        renderManageAction(`rename-host-${kind}`, 'pen', `重命名${noun}`, isHost ? '' : 'disabled'),
        renderManageAction(`backup-base-${kind}`, 'floppy-disk', '备份原件', isHost ? '' : 'disabled'),
        renderManageAction(`toggle-${kind}-history-drawer`, 'clock-rotate-left', `历史撤回${historyCount ? ` (${historyCount})` : ''}`),
        renderManageAction(`reset-${kind}-draft`, 'rotate-left', '重置草稿', dirty ? '' : 'disabled'),
        '<hr>',
        renderManageAction('open-native-drawer', 'arrow-up-right-from-square', `酒馆原生${noun}面板`, `data-drawer="${preset ? 'preset' : 'worldinfo'}"`),
        '<hr>',
        renderManageAction(`delete-host-${kind}`, 'trash-can', `删除${noun}`, isHost ? '' : 'disabled', 'is-danger'),
      ].join(''), { iconOnly: true })}
    </div>
  </div>`;
}

function renderManageSwitch(action, enabled, attrs, label = '启用条目') {
  return `<button data-stn-part="switch-track" type="button" class="st-ps-enable-pill st-ps-flat-switch ${enabled ? 'is-on' : 'is-off'}"
            data-action="${action}" ${attrs} role="switch" aria-checked="${enabled}" aria-label="${label}" title="${label}"></button>`;
}

function renderManageFooter({ preset = false, draft, count, blank = false, organize = false, selected = 0 }) {
  const kind = preset ? 'preset' : 'wb';
  const noun = preset ? '预设' : '世界书';
  const disabled = selected ? '' : 'disabled';
  return `<div data-stn-part="${organize ? 'action-dock' : 'tools'}" class="st-ps-footer st-ps-flat-footer${organize ? ' st-ps-flat-dock' : ''}">
    ${organize ? `
      ${renderManagePopover('batch-move', '移位', 'move', `
        <div class="st-ps-flat-batch-target">
          <label>移到第 <input type="number" min="1" max="${count}" class="st-ps-idx-input is-batch"
            value="${escapeAttr(state.manageBatchTargetRow)}" data-input="manage-batch-target-row" /> 行</label>
          <button data-stn-intent="move" type="button" class="st-ps-flat-btn is-accent" data-action="execute-manage-batch-move">跳</button>
        </div>
        ${renderManageAction('execute-manage-batch-edge', 'angles-up', '置顶已选', 'data-edge="top"')}
        ${renderManageAction('execute-manage-batch-edge', 'angles-down', '置底已选', 'data-edge="bottom"')}
      `, { align: 'left', upward: true, wide: true, disabled: !selected, dock: true })}
      ${preset ? renderManagePopover('batch-group', '分组', 'group', `
        ${renderManageAction('assign-manage-baibai-group', 'folder-plus', '建组 / 归组')}
        ${renderManageAction('detach-manage-baibai-group', 'folder-open', '移出分组')}
      `, { upward: true, disabled: !selected, dock: true }) : ''}
      ${renderManagePopover('batch-enable', '启停', 'enable', `
        ${renderManageAction('execute-manage-batch-enable', 'check', '全部启用', 'data-enable="1"')}
        ${renderManageAction('execute-manage-batch-enable', 'ban', '全部停用', 'data-enable="0"')}
      `, { upward: true, disabled: !selected, dock: true })}
      <button data-stn-intent="delete" type="button" class="st-ps-flat-btn is-danger" data-action="execute-manage-batch-delete" ${disabled}>
        ${renderManageDockLabel('delete', '删除')}
      </button>
    ` : `
      <span class="st-ps-flat-count"><b>${count}</b> ${preset ? '个顺序槽' : '条设定'}</span>
      ${renderManageAction(`download-stitched-${kind}`, 'download', '导出', draft ? '' : 'disabled')}
      ${blank ? '' : renderManageAction(`execute-${kind}-stitch`, 'copy', '另存', `data-save-mode="save_as" data-manage-save ${draft?.dirty ? '' : 'disabled'}`)}
      <button data-stn-intent="save" type="button" class="st-ps-flat-btn is-primary" data-action="execute-${kind}-stitch"
        data-stn-action="primary" data-manage-save data-save-mode="${blank ? 'save_as' : 'overwrite'}" ${draft?.dirty ? '' : 'disabled'}>保存${blank ? '新' : ''}${noun}</button>
    `}
  </div>`;
}

const openManagePopovers = new WeakMap();
const workbenchPopoverEvents = new WeakMap();

const groupMenuSelector = '[data-action="toggle-manage-popover"][aria-controls^="st-ps-manage-popover-group-"]';

function closeManagePopover(modal) {
  const current = openManagePopovers.get(modal);
  if (!current) return;
  openManagePopovers.delete(modal);
  current.listeners.abort();
  current.trigger.setAttribute('aria-expanded', 'false');
  current.popover.remove();
}

function positionManagePopoverFallback(popover, rect) {
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const left = viewport?.offsetLeft ?? 0;
  const height = viewport?.height ?? window.innerHeight;
  const width = viewport?.width ?? window.innerWidth;
  const edge = 8;
  const menuWidth = Math.min(popover.hasAttribute('data-wide') ? 214 : 170, width - edge * 2);
  const below = top + height - rect.bottom - edge * 2;
  const above = rect.top - top - edge * 2;
  const template = document.getElementById(`${popover.id}-template`);
  const idealHeight = template.content.childElementCount * 36 + 14;
  const upward = popover.hasAttribute('data-prefer-upward')
    ? above >= idealHeight || above > below
    : below < idealHeight && above > below;
  const preferredLeft = popover.dataset.align === 'left' ? rect.left : rect.right - menuWidth;
  Object.assign(popover.style, {
    width: `${Math.max(0, menuWidth)}px`,
    maxHeight: `${Math.max(0, upward ? above : below)}px`,
    top: `${upward ? rect.top - edge : rect.bottom + edge}px`,
    left: `${Math.max(left + edge, Math.min(preferredLeft, left + width - menuWidth - edge))}px`,
    transform: upward ? 'translateY(-100%)' : 'none',
  });
}

function toggleManagePopover(modal, trigger, focusMenu) {
  if (openManagePopovers.get(modal)?.trigger === trigger) {
    closeManagePopover(modal);
    return;
  }
  const id = trigger.getAttribute('aria-controls');
  const template = document.getElementById(`${id}-template`);
  if (!template) return;

  const groupMenu = trigger.matches(groupMenuSelector);
  // Position group menus from one trigger read before any menu DOM changes.
  // Anchoring then querying trigger/menu boxes in rAF can force layout before paint.
  const groupRect = groupMenu ? trigger.getBoundingClientRect() : null;
  const anchored = !groupMenu && CSS.supports('position-anchor: --st-ps-menu-anchor') &&
    CSS.supports('position-try-fallbacks: --st-ps-menu-above') &&
    (window.visualViewport?.scale ?? 1) === 1;
  closeManagePopover(modal);
  const popover = document.createElement('div');
  popover.id = id;
  popover.dataset.stnPart = 'menu';
  popover.className = 'st-ps-flat-manage st-ps-flat-popover';
  popover.toggleAttribute('data-anchored', anchored);
  popover.toggleAttribute('data-wide', template.hasAttribute('data-wide'));
  popover.toggleAttribute('data-prefer-upward', template.hasAttribute('data-upward'));
  popover.dataset.align = template.dataset.align;
  popover.setAttribute('role', 'group');
  popover.setAttribute('aria-label', trigger.getAttribute('aria-label') || trigger.textContent.trim());
  if (!anchored) positionManagePopoverFallback(popover, groupRect ?? trigger.getBoundingClientRect());
  popover.append(template.content.cloneNode(true));
  for (const command of popover.querySelectorAll('button.st-ps-flat-btn')) command.dataset.stnPart = 'menu-item';

  const listeners = new AbortController();
  const { signal } = listeners;
  for (const [event, handler] of workbenchPopoverEvents.get(modal) || []) {
    popover.addEventListener(event, handler, { signal });
  }
  openManagePopovers.set(modal, { trigger, popover, listeners });
  document.body.appendChild(popover);
  trigger.setAttribute('aria-expanded', 'true');
  const focusFirst = () => {
    if (focusMenu) popover.querySelector('button:enabled, input:enabled')?.focus({ preventScroll: true });
  };
  if (anchored) {
    requestAnimationFrame(() => {
      if (signal.aborted) return;
      // Some scroll containers cannot supply an anchor to a fixed element outside
      // their containing block. Verify placement in the paint frame, off the click path.
      const triggerRect = trigger.getBoundingClientRect();
      const menuRect = popover.getBoundingClientRect();
      const nearTrigger = Math.abs(menuRect.top - triggerRect.bottom - 8) <= 1 ||
        Math.abs(triggerRect.top - menuRect.bottom - 8) <= 1;
      const onScreen = menuRect.left >= 0 && menuRect.top >= 0 &&
        menuRect.right <= window.innerWidth && menuRect.bottom <= window.innerHeight;
      if (!nearTrigger || !onScreen) {
        popover.removeAttribute('data-anchored');
        positionManagePopoverFallback(popover, triggerRect);
      }
      focusFirst();
    });
  } else {
    focusFirst();
  }

  // The trigger itself owns toggling. Native light dismissal can close before click,
  // which makes a second press open it again in some mobile browsers.
  document.addEventListener('click', (event) => {
    if (!trigger.contains(event.target) && !popover.contains(event.target)) closeManagePopover(modal);
  }, { capture: true, signal });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    closeManagePopover(modal);
    trigger.focus({ preventScroll: true });
  }, { capture: true, signal });
  const dismiss = () => closeManagePopover(modal);
  document.addEventListener('scroll', (event) => {
    if (!popover.contains(event.target) && !popover.contains(document.activeElement)) dismiss();
  }, { capture: true, passive: true, signal });
  window.addEventListener('resize', () => { if (!popover.contains(document.activeElement)) dismiss(); }, { signal });
}

const manageEditorHeights = new WeakMap();
const manageEditorResizeCleanups = new WeakMap();
const managePresetMacroFlags = new WeakMap();
const MIN_MANAGE_EDITOR_HEIGHT = 124;

function hasManagePresetWrapper(draft, item) {
  if (item.isPureMarker) return false;
  let entries = managePresetMacroFlags.get(draft);
  if (!entries) managePresetMacroFlags.set(draft, entries = new Map());
  const previous = entries.get(item.identifier);
  if (previous?.content === item.content) return previous.wrapped;
  const wrapped = analyzeSinglePromptMacroUsage(item.content).isPureSetvarWrapper;
  entries.set(item.identifier, { content: item.content, wrapped });
  return wrapped;
}

function renderManageEditorText(draft, id, { name, attrs, content, placeholder }) {
  const height = manageEditorHeights.get(draft)?.get(String(id));
  return `<div data-stn-part="writing" class="st-ps-resizable-editor">
    <textarea data-stn-part="field" class="text_pole st-ps-ed-textarea" rows="5" ${height ? `style="height:${height}px"` : ''}
      placeholder="${placeholder}" data-input="${name}" ${attrs}>${escapeHtml(content)}</textarea>
    <button type="button" class="st-ps-editor-resize" aria-label="调整正文高度"
      title="上下拖动调整正文高度，也可用方向键调整"
      data-manage-editor-resize></button>
  </div>`;
}

function bindManageEditorResize(modal) {
  const resizeField = (handle, field, draft, height) => {
    field.style.height = `${height}px`;
    let sizes = manageEditorHeights.get(draft);
    if (!sizes) manageEditorHeights.set(draft, sizes = new Map());
    sizes.set(field.dataset.itemId ?? field.dataset.uid, height);
    handle.setAttribute('aria-label', `调整正文高度，当前 ${height} 像素`);
  };

  const maxHeight = () => Math.max(380, Math.min(900, window.innerHeight - 96));
  const clampHeight = (height) => Math.round(Math.min(maxHeight(), Math.max(MIN_MANAGE_EDITOR_HEIGHT, height)));
  const getDraft = (field) => field.hasAttribute('data-item-id') ? state.presetDraft : state.wbDraft;

  modal.addEventListener('keydown', (event) => {
    const handle = event.target.closest('[data-manage-editor-resize]');
    if (!handle || !['ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const field = handle.previousElementSibling;
    const draft = getDraft(field);
    if (!draft) return;
    const height = event.key === 'Home' ? MIN_MANAGE_EDITOR_HEIGHT :
      clampHeight(field.getBoundingClientRect().height + (event.key === 'ArrowDown' ? 28 : -28));
    resizeField(handle, field, draft, height);
  });

  modal.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('[data-manage-editor-resize]');
    if (!handle || !event.isPrimary || event.button !== 0) return;
    const field = handle.previousElementSibling;
    const draft = getDraft(field);
    if (!draft) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const { height, bottom, left, width } = field.getBoundingClientRect();
    const startY = event.clientY;
    const pointerId = event.pointerId;
    let nextHeight = height;
    let frame = 0;
    const guide = document.createElement('div');
    guide.className = 'st-ps-editor-resize-guide';
    Object.assign(guide.style, { top: `${bottom}px`, left: `${left}px`, width: `${width}px` });
    guide.setAttribute('aria-hidden', 'true');
    document.body.appendChild(guide);
    handle.classList.add('is-resizing');
    handle.setPointerCapture(pointerId);

    const listeners = new AbortController();
    const { signal } = listeners;
    handle.addEventListener('pointermove', (move) => {
      if (move.pointerId !== pointerId) return;
      nextHeight = clampHeight(height + move.clientY - startY);
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        guide.style.transform = `translateY(${nextHeight - height}px)`;
      });
    }, { signal });
    const cleanup = () => {
      manageEditorResizeCleanups.delete(modal);
      listeners.abort();
      if (frame) cancelAnimationFrame(frame);
      guide.remove();
      handle.classList.remove('is-resizing');
    };
    manageEditorResizeCleanups.set(modal, cleanup);
    const finish = (end) => {
      if (end.pointerId !== pointerId) return;
      cleanup();
      if (end.type === 'pointerup' && field.isConnected && draft === getDraft(field) && end.clientY !== startY) {
        resizeField(handle, field, draft, clampHeight(height + end.clientY - startY));
      }
    };
    handle.addEventListener('pointerup', finish, { signal });
    handle.addEventListener('pointercancel', finish, { signal });
    handle.addEventListener('lostpointercapture', finish, { signal });
  });
}

function getManagePresetGroupEntries(data) {
  return buildPresetGroupingModel(extractPresetInspectItems(data).filter((item) => item.inOrder), data).entries;
}

function resolveManagePresetGroupId(data, actionEl) {
  const existingId = actionEl.getAttribute('data-group-id');
  if (existingId) return existingId;
  const anchor = actionEl.dataset.groupAnchor;
  if (!anchor) return '';
  const entry = getManagePresetGroupEntries(data).find((group) =>
    group.kind === 'group' && group.items.some((item) => item.identifier === anchor));
  if (!entry || entry.sourceGroupId) return entry?.sourceGroupId || '';
  const canonical = ensureWritableBaibaiGroupContainer(data);
  const id = canonical.prompts[anchor]?.groupId;
  if (id && state.expandedPresetTargetGroupKeys.delete(entry.groupKey)) {
    state.expandedPresetTargetGroupKeys.add(`bbt:${id}`);
  }
  return id || '';
}

function renderDesktopManagePresetRightPane({
  draft,
  orderedItems,
  tgtGroupModel,
  itemOrderIndexMap,
  targetRegexes,
  targetScripts,
  savedBatchByItemId,
  savedBatchByRegexId,
  savedBatchByScriptId,
}) {
  if (!draft) {
    return '<div class="st-ps-desktop-empty">未找到当前预设，可在左侧切换预设</div>';
  }
  const sel = state.managePresetSelected;
  let active = sel;
  const findItem = (id) => orderedItems.find((x) => x.identifier === id && !x.isPureMarker);
  const findGroup = (gKey) => tgtGroupModel.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
  const findRegex = (id) => targetRegexes.find((x) => x.id === id);
  const findScript = (id) => targetScripts.find((x) => x.id === id);

  if (active?.type === 'entry' && !findItem(active.id)) active = null;
  else if (active?.type === 'group' && !findGroup(active.id)) active = null;
  else if (active?.type === 'regex' && !findRegex(active.id)) active = null;
  else if (active?.type === 'script' && !findScript(active.id)) active = null;

  if (!active) {
    const firstEditable = orderedItems.find((x) => !x.isPureMarker);
    if (firstEditable) {
      active = { type: 'entry', id: firstEditable.identifier };
      state.managePresetSelected = active;
    }
  }

  if (!active) {
    return '<div class="st-ps-desktop-empty">在左侧点击任意条目或分组即可在此实时编辑</div>';
  }

  if (active.type === 'group') {
    const grp = findGroup(active.id);
    if (!grp) return '<div class="st-ps-desktop-empty">在左侧点击任意条目或分组即可在此实时编辑</div>';
    const editableItems = grp.items.filter((x) => !x.isPureMarker);
    const onCnt = editableItems.filter((x) => x.enabled).length;
    const firstRowNum = (itemOrderIndexMap.get(grp.items[0]?.identifier) ?? 0) + 1;
    const lastRowNum = (itemOrderIndexMap.get(grp.items[grp.items.length - 1]?.identifier) ?? 0) + 1;
    return `
      <div class="st-ps-desktop-editor-wrap">
        <div data-stn-frame="card" class="st-ps-ed-card">
          <div class="st-ps-ed-card-head">
            <div class="st-ps-ed-card-head-main">
              <div class="st-ps-ed-group-title">${escapeHtml(grp.groupName)}</div>
              <div class="st-ps-ed-card-sub">#${firstRowNum}${firstRowNum === lastRowNum ? '' : `~${lastRowNum}`} · 已启用 ${onCnt} / ${editableItems.length} 条</div>
            </div>
            <div class="st-ps-ed-card-acts">
              <button type="button" class="st-ps-flat-btn" data-action="manage-group-batch-enable" data-group-key="${escapeAttr(grp.groupKey)}" data-enable="1">全开本组</button>
              <button type="button" class="st-ps-flat-btn" data-action="manage-group-batch-enable" data-group-key="${escapeAttr(grp.groupKey)}" data-enable="0">全关本组</button>
              <button data-stn-intent="create" type="button" class="st-ps-flat-btn is-primary" data-action="add-draft-preset-in-group" data-group-key="${escapeAttr(grp.groupKey)}">+ 新建条目</button>
            </div>
          </div>
        </div>
        <div data-stn-frame="card" class="st-ps-ed-card is-grow">
          <div class="st-ps-ed-card-head">
            <span class="st-ps-ed-section-label">组内条目速览 (${grp.items.length})</span>
            <span class="st-ps-ed-stats">点击任意条目立即编辑</span>
          </div>
          <div class="st-ps-ed-group-overview-list">
            ${grp.items.map((item) => {
              const rowIdx = (itemOrderIndexMap.get(item.identifier) ?? 0) + 1;
              const snippet = String(item.content || '').replace(/\s+/g, ' ').trim().slice(0, 72);
              return `
                <div data-stn-frame="none" class="st-ps-ed-overview-item ${item.isPureMarker ? 'is-marker' : ''}" ${item.isPureMarker ? '' : `data-action="toggle-target-preset-expand" data-item-id="${escapeAttr(item.identifier)}"`}>
                  <div class="st-ps-ed-overview-main">
                    <div class="st-ps-ed-overview-title">#${rowIdx} ${escapeHtml(item.slotLabel || item.name)}</div>
                    <div class="st-ps-ed-overview-sub">${escapeHtml(snippet || (item.isPureMarker ? '系统占位槽' : '（暂无正文）'))}</div>
                  </div>
                  <span class="st-ps-group-ratio">${item.isPureMarker ? '系统槽' : item.enabled ? '已启用' : '已停用'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (active.type === 'regex') {
    const rx = findRegex(active.id);
    if (!rx) return '<div class="st-ps-desktop-empty">在左侧点击任意条目或分组即可在此实时编辑</div>';
    const attrs = `data-regex-id="${escapeAttr(rx.id)}"`;
    const savedBatch = savedBatchByRegexId.get(rx.id);
    const rxIdx = targetRegexes.findIndex((x) => x.id === rx.id);
    return `
      <div class="st-ps-desktop-editor-wrap">
        <div data-stn-frame="card" class="st-ps-ed-card">
          <div class="st-ps-ed-card-head">
            <input type="text" class="text_pole st-ps-desktop-title-in" aria-label="正则名称" value="${escapeAttr(rx.scriptName)}" data-input="edit-draft-regex-name" ${attrs} />
            <span class="st-ps-group-ratio">R${rxIdx + 1} · ${escapeHtml(rx.scopeLabel)}</span>
            ${renderManageSwitch('toggle-target-regex-enable', rx.enabled, attrs, '启用正则')}
          </div>
        </div>
        <div data-stn-frame="card" class="st-ps-ed-card is-grow">
          <div class="st-ps-ed-field">
            <label>查找正则</label>
            <textarea class="text_pole st-ps-desktop-ed-textarea is-compact" rows="3" placeholder="查找正则" data-input="edit-draft-regex-find" ${attrs}>${escapeHtml(rx.findRegex)}</textarea>
          </div>
          <div class="st-ps-ed-field is-grow">
            <label>替换为</label>
            <textarea class="text_pole st-ps-desktop-ed-textarea" rows="6" placeholder="替换内容" data-input="edit-draft-regex-replace" ${attrs}>${escapeHtml(rx.replaceString)}</textarea>
          </div>
          <div class="st-ps-flat-editor-actions">
            ${renderManageAction('move-draft-preset-regex', 'arrow-up', '上移', `data-dir="up" ${attrs} ${rxIdx === 0 ? 'disabled' : ''}`)}
            ${renderManageAction('move-draft-preset-regex', 'arrow-down', '下移', `data-dir="down" ${attrs} ${rxIdx >= targetRegexes.length - 1 ? 'disabled' : ''}`)}
            <span class="st-ps-subbar-spacer"></span>
            ${savedBatch ? '' : renderManageAction('delete-draft-preset-regex', 'trash-can', '删除', attrs, 'is-danger')}
          </div>
        </div>
      </div>
    `;
  }

  if (active.type === 'script') {
    const sc = findScript(active.id);
    if (!sc) return '<div class="st-ps-desktop-empty">在左侧点击任意条目或分组即可在此实时编辑</div>';
    const attrs = `data-script-id="${escapeAttr(sc.id)}"`;
    const savedScBatch = savedBatchByScriptId.get(sc.id);
    const sIdx = targetScripts.findIndex((x) => x.id === sc.id);
    return `
      <div class="st-ps-desktop-editor-wrap">
        <div data-stn-frame="card" class="st-ps-ed-card">
          <div class="st-ps-ed-card-head">
            <input type="text" class="text_pole st-ps-desktop-title-in" aria-label="脚本名称" value="${escapeAttr(sc.name)}" data-input="edit-draft-script-name" ${attrs} />
            <span class="st-ps-group-ratio">S${sIdx + 1} · ${escapeHtml(sc.scopeLabel)}</span>
            ${renderManageSwitch('toggle-target-script-enable', sc.enabled, attrs, '启用脚本')}
          </div>
        </div>
        <div data-stn-frame="card" class="st-ps-ed-card is-grow">
          <div class="st-ps-ed-card-head">
            <span class="st-ps-ed-section-label">${sc.isFolder ? `脚本文件夹（共 ${sc.childCount} 项）` : '脚本源码'}</span>
            <span class="st-ps-ed-stats">${sc.lineCount} 行</span>
          </div>
          ${sc.isFolder ? '' : `<textarea class="text_pole st-ps-desktop-ed-textarea" rows="10" data-input="edit-draft-script-content" ${attrs}>${escapeHtml(sc.content)}</textarea>`}
          <div class="st-ps-flat-editor-actions">
            ${renderManageAction('move-draft-preset-script', 'arrow-up', '上移', `data-dir="up" ${attrs} ${sIdx === 0 ? 'disabled' : ''}`)}
            ${renderManageAction('move-draft-preset-script', 'arrow-down', '下移', `data-dir="down" ${attrs} ${sIdx >= targetScripts.length - 1 ? 'disabled' : ''}`)}
            <span class="st-ps-subbar-spacer"></span>
            ${savedScBatch ? '' : renderManageAction('delete-draft-preset-script', 'trash-can', '删除', attrs, 'is-danger')}
          </div>
        </div>
      </div>
    `;
  }

  const item = findItem(active.id);
  if (!item) return '<div class="st-ps-desktop-empty">在左侧点击任意条目或分组即可在此实时编辑</div>';
  const idx = itemOrderIndexMap.get(item.identifier) ?? 0;
  const isStaged = draft.stagedMeta.has(item.identifier);
  const savedBatch = !isStaged ? savedBatchByItemId.get(item.identifier) : null;
  const wrapped = hasManagePresetWrapper(draft, item);
  const parentGroup = tgtGroupModel.entries.find(
    (e) => e.kind === 'group' && e.items.some((x) => x.identifier === item.identifier)
  );
  const charCount = String(item.content || '').length;
  const estTokens = estimatePromptTokens(item.content);
  const idAttr = escapeAttr(item.identifier);

  return `
    <div class="st-ps-desktop-editor-wrap">
      <div data-stn-frame="card" class="st-ps-ed-card">
        <div class="st-ps-ed-card-head">
          <input type="text" class="text_pole st-ps-desktop-title-in" value="${escapeAttr(item.name)}" data-input="edit-draft-preset-name" data-item-id="${idAttr}" ${item.isBuiltin ? 'disabled' : ''} aria-label="条目标题" />
          <span class="st-ps-group-ratio">${parentGroup ? `${escapeHtml(parentGroup.groupName)} · ` : ''}#${idx + 1}</span>
          ${renderManageSwitch('toggle-target-preset-enable', item.enabled, `data-item-id="${idAttr}"`)}
        </div>
        <div class="st-ps-ed-props-grid">
          <div class="st-ps-ed-field">
            <label>消息角色 (Role)</label>
            <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${idAttr}" ${item.isBuiltin ? 'disabled' : ''}>
              <option value="system" ${item.role === 'system' ? 'selected' : ''}>system</option>
              <option value="user" ${item.role === 'user' ? 'selected' : ''}>user</option>
              <option value="assistant" ${item.role === 'assistant' ? 'selected' : ''}>assistant</option>
            </select>
          </div>
          <div class="st-ps-ed-field">
            <label>注入方式</label>
            <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${idAttr}" ${item.isBuiltin ? 'disabled' : ''}>
              <option value="0" ${item.injectionPosition === 0 ? 'selected' : ''}>相对顺序</option>
              <option value="1" ${item.injectionPosition === 1 ? 'selected' : ''}>@D 深度注入</option>
            </select>
          </div>
          ${
            item.injectionPosition === 1
              ? `<div class="st-ps-ed-field">
                  <label>深度 (Depth)</label>
                  <input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${item.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${idAttr}" />
                </div>`
              : ''
          }
        </div>
        ${
          wrapped
            ? `<div class="st-ps-ed-banner">
                <span>内容包裹在 setvar 变量壳中</span>
                <button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${idAttr}">剥去 setvar 变量壳</button>
              </div>`
            : ''
        }
      </div>

      <div data-stn-frame="card" class="st-ps-ed-card is-grow">
        <div class="st-ps-ed-card-head">
          <span class="st-ps-ed-section-label">正文内容</span>
          <div class="st-ps-ed-card-acts">
            <span class="st-ps-ed-stats" data-ed-stats="preset:${idAttr}">${charCount} 字 · 约 ${estTokens} tokens</span>
            ${renderPresetContentExpandButton(item.identifier, '全屏扩大')}
          </div>
        </div>
        <textarea class="text_pole st-ps-desktop-ed-textarea" placeholder="输入提示词内容…" data-input="edit-draft-preset-content" data-item-id="${idAttr}">${escapeHtml(item.content)}</textarea>
        <div class="st-ps-flat-editor-actions">
          ${renderManageAction('move-draft-preset-item', 'arrow-up', '上移', `data-dir="up" data-item-id="${idAttr}" ${idx === 0 ? 'disabled' : ''}`)}
          ${renderManageAction('move-draft-preset-item', 'arrow-down', '下移', `data-dir="down" data-item-id="${idAttr}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`)}
          <span class="st-ps-subbar-spacer"></span>
          ${item.isBuiltin ? '' : renderManageAction('duplicate-draft-preset-item', 'copy', '复制', `data-item-id="${idAttr}"`)}
          ${item.isBuiltin || isStaged || savedBatch ? '' : renderManageAction('delete-draft-preset-item', 'trash-can', '删除', `data-item-id="${idAttr}"`, 'is-danger')}
        </div>
      </div>
    </div>
  `;
}

function renderDesktopManageWbRightPane({ draft, orderedItems, uidIndexMap, savedBatchByUid }) {
  if (!draft || orderedItems.length === 0) {
    return '<div class="st-ps-desktop-empty">当前世界书暂无条目，点击左侧「+ 新条目」创建</div>';
  }
  let item = orderedItems.find((x) => x.uid === state.manageWbSelectedUid);
  if (!item) {
    item = orderedItems[0];
    state.manageWbSelectedUid = item.uid;
  }
  const idx = uidIndexMap.get(item.uid) ?? 0;
  const charCount = String(item.content || '').length;
  const estTokens = estimatePromptTokens(item.content);
  const isStaged = draft.stagedMeta.has(item.uid);
  const savedBatch = !isStaged ? savedBatchByUid.get(item.uid) : null;

  return `
    <div class="st-ps-desktop-editor-wrap">
      <div data-stn-frame="card" class="st-ps-ed-card">
        <div class="st-ps-ed-card-head">
          <input type="text" class="text_pole st-ps-desktop-title-in" placeholder="条目标题" value="${escapeAttr(item.comment)}" data-input="edit-draft-wb-comment" data-uid="${item.uid}" aria-label="条目标题" />
          <span class="st-ps-group-ratio">#${idx + 1}</span>
          ${renderManageSwitch('toggle-target-wb-enable', item.enabled, `data-uid="${item.uid}"`)}
        </div>
        <div class="st-ps-ed-props-grid">
          <div class="st-ps-ed-field">
            <label>触发策略</label>
            <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-wb-constant" data-uid="${item.uid}">
              <option value="1" ${item.constant ? 'selected' : ''}>🔵 常驻蓝灯</option>
              <option value="0" ${!item.constant ? 'selected' : ''}>🟢 关键词绿灯</option>
            </select>
          </div>
          <div class="st-ps-ed-field">
            <label>插入位置</label>
            <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${item.uid}">
              <option value="0" ${item.position === 0 ? 'selected' : ''}>角色前</option>
              <option value="1" ${item.position === 1 ? 'selected' : ''}>角色后</option>
              <option value="2" ${item.position === 2 ? 'selected' : ''}>注释前</option>
              <option value="3" ${item.position === 3 ? 'selected' : ''}>注释后</option>
              <option value="4" ${item.position === 4 ? 'selected' : ''}>@D 深度</option>
              <option value="5" ${item.position === 5 ? 'selected' : ''}>示例前</option>
              <option value="6" ${item.position === 6 ? 'selected' : ''}>示例后</option>
              <option value="7" ${item.position === 7 ? 'selected' : ''}>➡️ 锚点 (Outlet)</option>
            </select>
          </div>
          <div class="st-ps-ed-field">
            <label>Order 顺序权重</label>
            <input type="number" class="text_pole st-ps-order-input" value="${item.order}" data-order-uid="${item.uid}" aria-label="Order" />
          </div>
          ${
            item.position === 4
              ? `<div class="st-ps-ed-field">
                  <label>深度 (Depth)</label>
                  <input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${item.depth}" data-input="edit-draft-wb-depth" data-uid="${item.uid}" />
                </div>
                <div class="st-ps-ed-field">
                  <label>身份 (Role)</label>
                  <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-wb-role" data-uid="${item.uid}">
                    <option value="0" ${item.role === 0 ? 'selected' : ''}>System</option>
                    <option value="1" ${item.role === 1 ? 'selected' : ''}>User</option>
                    <option value="2" ${item.role === 2 ? 'selected' : ''}>Assistant</option>
                  </select>
                </div>`
              : item.position === 7
                ? `<div class="st-ps-ed-field">
                    <label>锚点名 (Outlet)</label>
                    <input type="text" class="text_pole" placeholder="对应 {{outlet::名}}" value="${escapeAttr(item.outletName || '')}" data-input="edit-draft-wb-outlet" data-uid="${item.uid}" />
                  </div>`
                : ''
          }
        </div>
        <div class="st-ps-ed-field">
          <label>触发关键词（逗号分隔）</label>
          <input type="text" class="text_pole" placeholder="触发关键词（逗号分隔）" value="${escapeAttr(item.keys.join(', '))}" data-input="edit-draft-wb-keys" data-uid="${item.uid}" />
        </div>
      </div>

      <div data-stn-frame="card" class="st-ps-ed-card is-grow">
        <div class="st-ps-ed-card-head">
          <span class="st-ps-ed-section-label">正文内容</span>
          <div class="st-ps-ed-card-acts">
            <span class="st-ps-ed-stats" data-ed-stats="wb:${item.uid}">${charCount} 字 · 约 ${estTokens} tokens</span>
            ${renderManageAction('expand-draft-wb-content', 'expand', '全屏扩大', `data-uid="${item.uid}"`)}
          </div>
        </div>
        <textarea class="text_pole st-ps-desktop-ed-textarea" placeholder="输入条目内容…" data-input="edit-draft-wb-content" data-uid="${item.uid}">${escapeHtml(item.content)}</textarea>
        ${renderWbAdvancedStripHtml(item.raw, item.uid, state.expandedWbAdvancedUids.has(item.uid))}
        <div class="st-ps-flat-editor-actions">
          ${renderManageAction('move-draft-wb-item', 'arrow-up', '上移', `data-dir="up" data-uid="${item.uid}" ${idx === 0 ? 'disabled' : ''}`)}
          ${renderManageAction('move-draft-wb-item', 'arrow-down', '下移', `data-dir="down" data-uid="${item.uid}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`)}
          <span class="st-ps-subbar-spacer"></span>
          ${savedBatch ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}">拆回批次</button>` : ''}
          ${renderManageAction('delete-draft-wb-item', 'trash-can', '删除', `data-uid="${item.uid}"`, 'is-danger')}
        </div>
      </div>
    </div>
  `;
}

function inWbInjectionPreview() {
  return state.wbInjectionPreview && state.workspaceView === 'manage'
    && state.manageDomain === 'worldbook' && !state.manageOrganize.worldbook;
}

function inspectManagedWorldbook(draft) {
  const rows = inspectNormalizedWorldbook(draft.data, draft.uidOrder);
  if (!inWbInjectionPreview()) return rows;
  const ctx = getContext();
  const order = ctx.mainApi === 'openai' && getPrimaryOrderListFromPreset(ctx.chatCompletionSettings);
  const note = ctx.extensionPrompts?.['2_floating_prompt'];
  const meta = ctx.chatMetadata;
  return previewWorldbookOrder(rows, order || DEFAULT_ORDER_IDENTIFIERS_100001.map(identifier => ({ identifier })), {
    position: Number(meta?.note_position ?? note?.position),
    depth: Number(meta?.note_depth ?? note?.depth ?? 4),
    role: Number(meta?.note_role ?? note?.role ?? 0),
  });
}

function connectTokenPanel(modal) {
  if (!modal.querySelector('.st-ps-tokens')) return;
  const world = state.manageDomain === 'worldbook';
  const draft = world ? state.wbDraft : state.presetDraft;
  if (!draft) return;
  const rows = world ? inspectManagedWorldbook(draft)
    : extractPresetInspectItems(draft.data).filter(x => x.inOrder);
  mountTokenPanel(modal, draft, rows, world);
}

function tokenRow(item) {
  if (item.isPureMarker) return '';
  return `<span class="st-ps-tk-row${item.enabled ? '' : ' is-off'}${item.constant === false ? ' is-key' : ''}" data-tk-id="${escapeAttr(String(item.identifier ?? item.uid))}"></span>`;
}

function renderStandaloneManagePaneHtml({ searchOnly = false, appendFrom = 0 } = {}) {
  const desktopSplit = isDesktopSplitView();
  const isPreset = state.manageDomain === 'preset';
  const organize = state.manageOrganize[state.manageDomain];
  const organizeButton = `<button data-stn-intent="organize" type="button" class="st-ps-flat-btn ${organize ? 'is-accent' : ''}" data-action="toggle-manage-organize">${organize ? '完成' : '整理'}</button>`;
  const selectAllButton = (allSelected) => `<button type="button" class="st-ps-flat-btn"
    data-action="manage-select-all-visible">${allSelected ? '取消全选' : '全选'}</button>`;

  if (isPreset) {
    resetPresetDraftFromHost(false);
    const draft = state.presetDraft;
    const orderedItems = draft
      ? extractPresetInspectItems(draft.data).filter((x) => x.inOrder)
      : [];
    const visibleItems = getFilteredManagePresetItems(orderedItems);
    const isSearching = state.manageSearch.trim().length > 0;
    // Search results omit bindings and groups. Only a full desktop render
    // might still need them for the independent editor on the right.
    const needDetails = !isSearching || (desktopSplit && !searchOnly);
    const targetRegexes = draft && needDetails ? extractPresetRegexInspectItems(draft.data, {
      countsOnly: state.manageRegexCollapsed && !state.manageRegexOrganize && (!desktopSplit || searchOnly),
    }) : [];
    const targetScripts = draft && needDetails ? extractPresetHelperScriptInspectItems(draft.data) : [];

    const itemOrderIndexMap = new Map(
      orderedItems.map((it, idx) => [it.identifier, idx])
    );

    const tgtGroupModel = draft && needDetails
      ? buildPresetGroupingModel(visibleItems, draft.data)
      : { hasGroups: false, groupCount: 0, entries: [] };
    const tgtIdentityKey = `${state.presetTargetName || ''}`;
    if (needDetails && state.targetGroupsInitializedFor !== tgtIdentityKey) {
      state.targetGroupsInitializedFor = tgtIdentityKey;
      state.expandedPresetTargetGroupKeys.clear();
      if (tgtGroupModel.groupCount > 0 && tgtGroupModel.groupCount <= 4) {
        for (const e of tgtGroupModel.entries) {
          if (e.kind === 'group') state.expandedPresetTargetGroupKeys.add(e.groupKey);
        }
      }
    }
    const useGrouped =
      !isSearching &&
      tgtGroupModel.hasGroups &&
      (state.presetTargetGroupMode === 'grouped' ||
        (state.presetTargetGroupMode === 'auto' &&
          (tgtGroupModel.hasExplicitGroup || visibleItems.length >= 16)));
    const allGroupsExpanded =
      useGrouped &&
      tgtGroupModel.entries
        .filter((e) => e.kind === 'group')
        .every((e) => state.expandedPresetTargetGroupKeys.has(e.groupKey));

    const validOrderIdSet = new Set(orderedItems.map((x) => x.identifier));
    for (const sid of [...state.manageSelectedPresetIds]) {
      if (!validOrderIdSet.has(sid)) state.manageSelectedPresetIds.delete(sid);
    }
    const selectedCount = state.manageSelectedPresetIds.size;

    const batches = getPresetBatches(state.presetTargetName);
    const stagedGroups = !searchOnly && state.presetShowHistoryDrawer ? getStagedPresetSourceGroups() : [];
    const stagedCount = draft
      ? draft.stagedMeta.size +
        (draft.stagedRegexMeta?.size || 0) +
        (draft.stagedScriptMeta?.size || 0)
      : 0;
    const totalUnsewBadgeCount =
      stagedCount +
      batches.reduce(
        (acc, b) =>
          acc +
          (b.itemIds?.length || 0) +
          (b.regexIds?.length || 0) +
          (b.scriptIds?.length || 0),
        0
      );

    const savedBatchByItemId = new Map();
    const savedBatchByRegexId = new Map();
    const savedBatchByScriptId = new Map();
    for (const b of batches) {
      for (const id of b.itemIds || []) {
        if (!savedBatchByItemId.has(id)) savedBatchByItemId.set(id, b);
      }
      for (const rxId of b.regexIds || []) {
        if (!savedBatchByRegexId.has(rxId)) savedBatchByRegexId.set(rxId, b);
      }
      for (const scId of b.scriptIds || []) {
        if (!savedBatchByScriptId.has(scId)) savedBatchByScriptId.set(scId, b);
      }
    }

    const historyDrawerHtml = !searchOnly && state.presetShowHistoryDrawer
      ? `<div class="st-ps-drawer-box">
          <div class="st-ps-drawer-head">
            <span>拆回管理（支持拆回历史缝合批次）</span>
            <button type="button" class="st-ps-icon-act" data-action="toggle-preset-history-drawer" title="收起">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          ${
            stagedGroups.length === 0 && batches.length === 0
              ? '<div class="st-ps-muted">当前预设暂无缝合拆回批次</div>'
              : [
                  ...stagedGroups.map(
                    (g) => `
                <div class="st-ps-history-item is-staged-batch">
                  <div class="st-ps-history-meta">
                    <span class="st-ps-staged-tag">未保存新放入</span>
                    <b>${escapeHtml(g.sourceName)}</b>
                    <span data-stn-part="badge" class="st-ps-meta-tag">${g.items.length}项</span>
                    <div class="st-ps-muted st-ps-ellipsis">${escapeHtml(g.items.map((x) => x.name).join(' / '))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-staged-preset-source" data-source-name="${escapeAttr(g.sourceName)}">拆回</button>
                </div>`
                  ),
                  ...batches.map(
                    (b) => `
                <div class="st-ps-history-item">
                  <div class="st-ps-history-meta">
                    <span data-stn-part="badge" class="st-ps-meta-tag">已保存批次</span>
                    <b>${escapeHtml(b.sourceName)}</b>
                    <span data-stn-part="badge" class="st-ps-meta-tag">${(b.itemIds?.length || 0) + (b.regexIds?.length || 0) + (b.scriptIds?.length || 0)}项</span>
                    <span class="st-ps-muted">${escapeHtml(formatShortTime(b.stitchedAt))}</span>
                    <div class="st-ps-muted st-ps-ellipsis">${escapeHtml((b.itemNames || []).join(' / '))}</div>
                  </div>
                  <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-danger" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(b.batchId)}">拆回</button>
                </div>`
                  ),
                ].join('')
          }
        </div>`
      : '';


    const renderManagePresetRow = (item) => {
      const idx = itemOrderIndexMap.get(item.identifier) ?? 0;
      const isSelected = state.manageSelectedPresetIds.has(item.identifier);
      const isStaged = draft.stagedMeta.has(item.identifier);
      const isJustInserted = state.justInsertedPresetIds.has(item.identifier);
      const savedBatch = !isStaged ? savedBatchByItemId.get(item.identifier) : null;
      const isExpanded = !desktopSplit && state.expandedTargetPresetIds.has(item.identifier);
      const isDesktopSelected =
        desktopSplit &&
        state.managePresetSelected?.type === 'entry' &&
        state.managePresetSelected.id === item.identifier;
      const isWiSlot =
        item.identifier === 'worldInfoBefore' || item.identifier === 'worldInfoAfter';
      const wrapped = hasManagePresetWrapper(draft, item);

      return `
        <div class="st-ps-row st-ps-manage-row ${isExpanded ? 'is-expanded' : 'is-collapsed'} ${isDesktopSelected ? 'is-desktop-selected' : ''} ${isSelected ? 'is-checked' : ''} ${isStaged ? 'is-staged' : ''} ${isJustInserted ? 'is-just-inserted' : ''} ${item.isPureMarker ? 'is-marker' : ''}"
             data-drag-kind="preset"
             data-target-preset-id="${escapeAttr(item.identifier)}">
          <div class="st-ps-row-head" data-action="${organize ? 'toggle-manage-preset-select' : item.isPureMarker ? '' : 'toggle-target-preset-expand'}" data-item-id="${escapeAttr(item.identifier)}">
            ${organize ? `<input data-stn-part="check" type="checkbox" class="st-ps-cb st-ps-manage-cb" ${isSelected ? 'checked' : ''} aria-label="选择条目" />
              <span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
              <input type="number" min="1" max="${orderedItems.length}" class="st-ps-idx-input" value="${idx + 1}" data-row-jump-kind="preset" data-item-id="${escapeAttr(item.identifier)}" aria-label="当前第 ${idx + 1} 行，输入目标行号并回车" />`
              : `<span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
                <span class="st-ps-flat-index">${idx + 1}</span>`}
            <div class="st-ps-row-main">
              <div class="st-ps-row-title-line">
                <span class="st-ps-row-title" title="${escapeAttr(item.slotLabel || item.name)}">${escapeHtml(item.slotLabel || item.name)}</span>
              </div>
              <div class="st-ps-row-meta-line">
                ${isWiSlot ? '<span data-stn-part="badge" class="st-ps-wi-slot-tag">世界书槽</span>' : item.isPureMarker ? '<span data-stn-part="badge" class="st-ps-meta-tag">系统槽</span>' : item.isBuiltin ? '<span data-stn-part="badge" class="st-ps-meta-tag">内置</span>' : `<span data-stn-part="badge" class="st-ps-meta-tag">${escapeHtml(item.role)}</span>`}
                ${!item.isPureMarker && item.injectionPosition === 1 ? `<span data-stn-part="badge" class="st-ps-meta-tag">@D${item.injectionDepth}</span>` : ''}
                ${wrapped ? '<span class="st-ps-macro-tag">变量壳</span>' : ''}
                ${!item.isPureMarker ? `<span class="st-ps-char-count">${item.charCount}字</span>` : ''}
              </div>
            </div>
            ${
              isStaged
                ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="delete-draft-preset-item" data-item-id="${escapeAttr(item.identifier)}">拆回</button>`
                : savedBatch
                  ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}">拆回</button>`
                  : ''
            }
            ${!organize ? tokenRow(item) : ''}
            ${renderManageSwitch('toggle-target-preset-enable', item.enabled, `data-item-id="${escapeAttr(item.identifier)}"`)}
            ${organize ? `<div class="st-ps-flat-step">
              ${renderManageAction('move-draft-preset-item', 'chevron-up', '上移', `data-dir="up" data-item-id="${escapeAttr(item.identifier)}" ${idx === 0 ? 'disabled' : ''}`, 'is-step')}
              ${renderManageAction('move-draft-preset-item', 'chevron-down', '下移', `data-dir="down" data-item-id="${escapeAttr(item.identifier)}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`, 'is-step')}
            </div>` : item.isPureMarker ? '' : `<button type="button" class="st-ps-flat-btn is-icon" data-action="toggle-target-preset-expand"
              data-item-id="${escapeAttr(item.identifier)}" aria-expanded="${isExpanded}" aria-label="${isExpanded ? '收起' : '展开编辑'}"><i class="fa-solid fa-chevron-${isExpanded ? 'up' : 'right'}" aria-hidden="true"></i></button>`}
          </div>
          ${
            isExpanded && !item.isPureMarker
              ? `<div class="st-ps-inline-editor">
                  <div class="st-ps-editor-row">
                    <input type="text" class="text_pole st-ps-ed-title" value="${escapeAttr(item.name)}" data-input="edit-draft-preset-name" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''} />
                    <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-preset-role" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''}>
                      <option value="system" ${item.role === 'system' ? 'selected' : ''}>system</option>
                      <option value="user" ${item.role === 'user' ? 'selected' : ''}>user</option>
                      <option value="assistant" ${item.role === 'assistant' ? 'selected' : ''}>assistant</option>
                    </select>
                    <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-preset-injpos" data-item-id="${escapeAttr(item.identifier)}" ${item.isBuiltin ? 'disabled' : ''}>
                      <option value="0" ${item.injectionPosition === 0 ? 'selected' : ''}>相对顺序</option>
                      <option value="1" ${item.injectionPosition === 1 ? 'selected' : ''}>@D 深度</option>
                    </select>
                    ${
                      item.injectionPosition === 1
                        ? `<input type="number" min="0" max="99" class="text_pole st-ps-ed-depth" value="${item.injectionDepth}" data-input="edit-draft-preset-depth" data-item-id="${escapeAttr(item.identifier)}" />`
                        : ''
                    }
                    ${
                      wrapped
                        ? `<button type="button" class="st-ps-beam-btn is-primary" data-action="unwrap-draft-preset-setvar" data-item-id="${escapeAttr(item.identifier)}">剥去 setvar 变量壳</button>`
                        : ''
                    }
                  </div>
                  ${renderManageEditorText(draft, item.identifier, { name: 'edit-draft-preset-content',
                    attrs: `data-item-id="${escapeAttr(item.identifier)}"`, content: item.content, placeholder: '输入提示词内容…' })}
                  <div class="st-ps-flat-editor-actions">
                    ${renderManageAction('move-draft-preset-item', 'arrow-up', '上移', `data-dir="up" data-item-id="${escapeAttr(item.identifier)}" ${idx === 0 ? 'disabled' : ''}`)}
                    ${renderManageAction('move-draft-preset-item', 'arrow-down', '下移', `data-dir="down" data-item-id="${escapeAttr(item.identifier)}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`)}
                    ${renderPresetContentExpandButton(item.identifier, '扩大')}
                    <span class="st-ps-subbar-spacer"></span>
                    ${item.isBuiltin ? '' : renderManageAction('duplicate-draft-preset-item', 'copy', '复制', `data-item-id="${escapeAttr(item.identifier)}"`)}
                    ${item.isBuiltin || isStaged || savedBatch ? '' : renderManageAction('delete-draft-preset-item', 'trash-can', '删除', `data-item-id="${escapeAttr(item.identifier)}"`, 'is-danger')}
                    <button type="button" class="st-ps-flat-btn" data-action="toggle-target-preset-expand" data-item-id="${escapeAttr(item.identifier)}">收起</button>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;
    };

    let listHtml = '';
    if (!draft) {
      listHtml = '<div class="st-ps-empty">未找到当前预设</div>';
    } else if (visibleItems.length === 0) {
      listHtml = '<div class="st-ps-empty">没有匹配的预设条目</div>';
    } else if (useGrouped) {
      listHtml = tgtGroupModel.entries
        .map((entry, groupIndex, entries) => {
          if (entry.kind === 'item') return renderManagePresetRow(entry.item);
          const selInGrp = entry.items.filter((x) =>
            state.manageSelectedPresetIds.has(x.identifier)
          ).length;
          const allGrpSel =
            entry.items.length > 0 && selInGrp === entry.items.length;
          const enabledInGrp = entry.items.filter(
            (x) => !x.isPureMarker && x.enabled
          ).length;
          const groupAttrs = `data-group-anchor="${escapeAttr(entry.items[0].identifier)}" ${entry.sourceGroupId ? `data-group-id="${escapeAttr(entry.sourceGroupId)}"` : ''}`;
          const isOpen = state.expandedPresetTargetGroupKeys.has(entry.groupKey);
          const firstRowNum =
            (itemOrderIndexMap.get(entry.items[0]?.identifier) ?? 0) + 1;
          const lastRowNum =
            (itemOrderIndexMap.get(
              entry.items[entry.items.length - 1]?.identifier
            ) ?? 0) + 1;

          const isDesktopGrpSelected =
            desktopSplit &&
            state.managePresetSelected?.type === 'group' &&
            state.managePresetSelected.id === entry.groupKey;
          const canDragGroup = state.managePresetFilter === 'all_ordered' && !isSearching;

          return `
            <div data-stn-frame="none" class="st-ps-group-card ${isOpen ? 'is-open' : ''} ${isDesktopGrpSelected ? 'is-desktop-selected' : ''} ${selInGrp > 0 ? 'has-checked' : ''}" ${canDragGroup ? `data-preset-group-block="${escapeAttr(entry.groupKey)}"` : ''}>
              <div class="st-ps-group-head" data-action="toggle-target-preset-group" data-group-key="${escapeAttr(entry.groupKey)}">
                ${organize ? `<input data-stn-part="check" type="checkbox"
                       class="st-ps-cb st-ps-manage-cb"
                       ${allGrpSel ? 'checked' : ''}
                       data-action="toggle-manage-check-preset-group"
                       data-group-key="${escapeAttr(entry.groupKey)}"
                       aria-label="整组全选" />` : ''}
                ${canDragGroup ? `<span class="st-ps-group-drag-grip" title="按住（手机长按）拖动整组排序" aria-hidden="true"><i class="fa-solid fa-grip-vertical"></i></span>` : ''}
                <i class="fa-solid ${isOpen ? 'fa-chevron-down' : 'fa-chevron-right'} st-ps-group-caret"></i>
                <i class="fa-regular fa-folder" aria-hidden="true"></i>
                <div class="st-ps-group-main">
                  <div class="st-ps-group-title-row">
                    <span class="st-ps-group-title" title="${escapeAttr(entry.groupName)}">${escapeHtml(entry.groupName)}</span>
                    <span class="st-ps-group-ratio">${enabledInGrp}/${entry.items.length}</span>
                  </div>
                  <div class="st-ps-group-meta-row">
                    <span data-stn-part="badge" class="st-ps-meta-tag">#${firstRowNum}${firstRowNum === lastRowNum ? '' : `~${lastRowNum}`} · ${entry.items.length} 条</span>
                    ${!organize ? `<span class="st-ps-tk-group" data-tk-group="${escapeAttr(JSON.stringify(entry.items.map(x => x.identifier)))}"></span>` : ''}
                    ${selInGrp > 0 ? `<span class="st-ps-staged-tag">已选${selInGrp}</span>` : ''}
                  </div>
                </div>
                <div class="st-ps-group-acts">
                  ${renderManageSwitch('toggle-baibai-group-enable', entry.groupEnabled !== false, `${groupAttrs}`, '启用分组')}
                  ${renderManagePopover(`group-${groupIndex}`, '分组操作', 'ellipsis', [
                    renderManageAction('rename-baibai-group', 'pen', '重命名分组', `${groupAttrs} data-group-name="${escapeAttr(entry.groupName)}"`),
                    renderManageAction('move-manage-preset-group', 'chevron-up', '上移分组', `${groupAttrs} data-dir="up" ${groupIndex === 0 || state.managePresetFilter !== 'all_ordered' ? 'disabled' : ''}`),
                    renderManageAction('move-manage-preset-group', 'chevron-down', '下移分组', `${groupAttrs} data-dir="down" ${groupIndex === entries.length - 1 || state.managePresetFilter !== 'all_ordered' ? 'disabled' : ''}`),
                    '<hr>',
                    renderManageAction('ungroup-baibai-group', 'link-slash', '解散分组', `${groupAttrs} data-group-name="${escapeAttr(entry.groupName)}"`, 'is-danger'),
                  ].join(''), { iconOnly: true })}
                </div>
              </div>
              ${
                isOpen
                  ? `<div class="st-ps-group-body">${entry.items.map(renderManagePresetRow).join('')}</div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');
    } else if (isSearching && !organize) {
      // Keep all matches available in organize mode for drag and select-all.
      const end = state.managePresetSearchLimit;
      listHtml = visibleItems.slice(appendFrom, end).map(renderManagePresetRow).join('');
      if (visibleItems.length > end) {
        listHtml += `<button type="button" class="st-ps-flat-btn" data-action="more-preset-matches">加载更多（${end} / ${visibleItems.length}）</button>`;
      }
      if (appendFrom) return { listHtml };
    } else {
      listHtml = visibleItems.map(renderManagePresetRow).join('');
    }

    listHtml = `<div class="st-ps-mobile-list-card" data-stn-frame="${desktopSplit ? 'none' : 'body'}">${listHtml}</div>`;

    if (draft && targetRegexes.length > 0 && !isSearching) {
      const regexOrganize = state.manageRegexOrganize;
      const regexCollapsed = !regexOrganize && state.manageRegexCollapsed;
      const enabledRegexCount = targetRegexes.filter((rx) => rx.enabled).length;
      listHtml += `
        <div data-stn-part="card" class="st-ps-mobile-bound-card is-bound-regex-card">
        <div class="st-ps-section-divider st-ps-manage-bound-heading is-bound-regex-heading ${regexCollapsed ? 'is-collapsed' : ''}">
          <button type="button" class="st-ps-bound-heading-toggle" data-action="toggle-manage-regex-collapse" aria-expanded="${!regexCollapsed}">
            <i class="fa-solid fa-chevron-${regexCollapsed ? 'right' : 'down'} st-ps-bound-chev" aria-hidden="true"></i>
            <span class="st-ps-bound-title">预设绑定正则</span>
            <span class="st-ps-bound-count is-regex">${enabledRegexCount}/${targetRegexes.length} 条</span>
          </button>
          <button data-stn-intent="organize" type="button" class="st-ps-flat-btn" data-action="toggle-manage-regex-organize" aria-pressed="${regexOrganize}">${regexOrganize ? '完成' : '整理'}</button>
        </div>
        ${regexCollapsed ? '' : targetRegexes.map((rx, index) => {
          const attrs = `data-regex-id="${escapeAttr(rx.id)}"`;
          const expanded = !desktopSplit && !regexOrganize && state.expandedTargetRegexIds.has(rx.id);
          const isDesktopRxSelected =
            desktopSplit &&
            state.managePresetSelected?.type === 'regex' &&
            state.managePresetSelected.id === rx.id;
          const savedBatch = savedBatchByRegexId.get(rx.id);
          return `
            <div class="st-ps-row st-ps-manage-row is-bound-regex ${expanded ? 'is-expanded' : 'is-collapsed'} ${isDesktopRxSelected ? 'is-desktop-selected' : ''}" data-target-regex-id="${escapeAttr(rx.id)}">
              <div class="st-ps-row-head" ${regexOrganize ? '' : 'data-action="toggle-target-regex-expand"'} ${attrs}>
                <span class="st-ps-flat-index is-regex-idx">R${index + 1}</span>
                <div class="st-ps-row-main">
                  <div class="st-ps-row-title-line"><span class="st-ps-row-title" title="${escapeAttr(rx.scriptName)}">${escapeHtml(rx.scriptName)}</span></div>
                  <div class="st-ps-row-meta-line"><span data-stn-part="badge" class="st-ps-meta-tag is-regex-scope">${escapeHtml(rx.scopeLabel)}</span></div>
                </div>
                ${regexOrganize ? `<div class="st-ps-flat-step">
                  ${renderManageAction('move-draft-preset-regex', 'chevron-up', '上移', `data-dir="up" ${attrs} ${index === 0 ? 'disabled' : ''}`, 'is-step')}
                  ${renderManageAction('move-draft-preset-regex', 'chevron-down', '下移', `data-dir="down" ${attrs} ${index === targetRegexes.length - 1 ? 'disabled' : ''}`, 'is-step')}
                </div>` : `
                  ${savedBatch ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}">拆回</button>` : ''}
                  ${renderManageSwitch('toggle-target-regex-enable', rx.enabled, attrs, '启用正则')}
                  <button type="button" class="st-ps-flat-btn is-icon" data-action="toggle-target-regex-expand" ${attrs} aria-expanded="${expanded}" aria-label="${expanded ? '收起' : '展开编辑'}"><i class="fa-solid fa-chevron-${expanded ? 'up' : 'right'}" aria-hidden="true"></i></button>`}
              </div>
              ${expanded ? `<div class="st-ps-inline-editor">
                <div class="st-ps-editor-row">
                  <input type="text" class="text_pole st-ps-ed-title" aria-label="正则名称" value="${escapeAttr(rx.scriptName)}" data-input="edit-draft-regex-name" ${attrs} />
                </div>
                <textarea data-stn-part="field" class="text_pole st-ps-ed-textarea" rows="2" aria-label="查找正则" placeholder="查找正则" data-input="edit-draft-regex-find" ${attrs}>${escapeHtml(rx.findRegex)}</textarea>
                <textarea data-stn-part="field" class="text_pole st-ps-ed-textarea" rows="2" aria-label="替换内容" placeholder="替换内容" data-input="edit-draft-regex-replace" ${attrs}>${escapeHtml(rx.replaceString)}</textarea>
                <div class="st-ps-flat-editor-actions">
                  <span class="st-ps-subbar-spacer"></span>
                  ${savedBatch ? '' : renderManageAction('delete-draft-preset-regex', 'trash-can', '删除', attrs, 'is-danger')}
                  <button type="button" class="st-ps-flat-btn" data-action="toggle-target-regex-expand" ${attrs}>收起</button>
                </div>
              </div>` : ''}
            </div>`;
        }).join('')}
        </div>
      `;
    }

    if (draft && targetScripts.length > 0 && !isSearching) {
      const scriptCollapsed = state.manageScriptCollapsed;
      const enabledScriptCount = targetScripts.filter((sc) => sc.enabled).length;
      listHtml += `
        <div data-stn-part="card" class="st-ps-mobile-bound-card is-bound-script-card">
        <div class="st-ps-section-divider st-ps-manage-bound-heading is-bound-script-heading ${scriptCollapsed ? 'is-collapsed' : ''}">
          <button type="button" class="st-ps-bound-heading-toggle" data-action="toggle-manage-script-collapse" aria-expanded="${!scriptCollapsed}">
            <i class="fa-solid fa-chevron-${scriptCollapsed ? 'right' : 'down'} st-ps-bound-chev" aria-hidden="true"></i>
            <span class="st-ps-bound-title">预设绑定脚本</span>
            <span class="st-ps-bound-count is-script">${enabledScriptCount}/${targetScripts.length} 条</span>
          </button>
        </div>
        ${scriptCollapsed ? '' : targetScripts
          .map((sc, sIdx) => {
            const isScExpanded = !desktopSplit && state.expandedTargetScriptIds.has(sc.id);
            const isDesktopScSelected =
              desktopSplit &&
              state.managePresetSelected?.type === 'script' &&
              state.managePresetSelected.id === sc.id;
            const savedScBatch = savedBatchByScriptId.get(sc.id);
            const attrs = `data-script-id="${escapeAttr(sc.id)}"`;
            return `
              <div class="st-ps-row st-ps-manage-row is-bound-script ${isScExpanded ? 'is-expanded' : 'is-collapsed'} ${isDesktopScSelected ? 'is-desktop-selected' : ''}" data-target-script-id="${escapeAttr(sc.id)}">
                <div class="st-ps-row-head" data-action="toggle-target-script-expand" data-script-id="${escapeAttr(sc.id)}">
                  <span class="st-ps-flat-index is-script-idx">S${sIdx + 1}</span>
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line"><span class="st-ps-row-title">${escapeHtml(sc.name)}</span></div>
                    <div class="st-ps-row-meta-line"><span data-stn-part="badge" class="st-ps-meta-tag is-script-scope">${sc.isFolder ? '脚本夹' : '脚本'} · ${escapeHtml(sc.scopeLabel)} · ${sc.lineCount} 行</span></div>
                  </div>
                  ${savedScBatch ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-preset-batch" data-batch-id="${escapeAttr(savedScBatch.batchId)}">拆回</button>` : ''}
                  ${renderManageSwitch('toggle-target-script-enable', sc.enabled, attrs, '启用脚本')}
                  <button type="button" class="st-ps-flat-btn is-icon" data-action="toggle-target-script-expand" ${attrs} aria-expanded="${isScExpanded}" aria-label="${isScExpanded ? '收起' : '展开编辑'}"><i class="fa-solid fa-chevron-${isScExpanded ? 'up' : 'right'}" aria-hidden="true"></i></button>
                </div>
                ${
                  isScExpanded
                    ? `<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row">
                          <input type="text" class="text_pole st-ps-ed-title" value="${escapeAttr(sc.name)}" data-input="edit-draft-script-name" data-script-id="${escapeAttr(sc.id)}" />
                        </div>
                        ${sc.isFolder ? `<div class="st-ps-detail-keys">脚本文件夹（共 ${sc.childCount} 项）</div>` : `<textarea data-stn-part="field" class="text_pole st-ps-ed-textarea" rows="5" data-input="edit-draft-script-content" data-script-id="${escapeAttr(sc.id)}">${escapeHtml(sc.content)}</textarea>`}
                        <div class="st-ps-flat-editor-actions">
                          ${renderManageAction('move-draft-preset-script', 'chevron-up', '上移', `data-dir="up" ${attrs} ${sIdx === 0 ? 'disabled' : ''}`)}
                          ${renderManageAction('move-draft-preset-script', 'chevron-down', '下移', `data-dir="down" ${attrs} ${sIdx === targetScripts.length - 1 ? 'disabled' : ''}`)}
                          <span class="st-ps-subbar-spacer"></span>
                          ${savedScBatch ? '' : renderManageAction('delete-draft-preset-script', 'trash-can', '删除', attrs, 'is-danger')}
                          <button type="button" class="st-ps-flat-btn" data-action="toggle-target-script-expand" ${attrs}>收起</button>
                        </div>
                      </div>`
                    : ''
                }
              </div>`;
          })
          .join('')}
        </div>
      `;
    }

    const toolbarHtml = `
          ${
            tgtGroupModel.hasGroups && !isSearching && !organize
              ? `<button type="button" class="st-ps-flat-btn is-mode" data-action="toggle-target-group-mode">
                  <i class="fa-solid fa-folder"></i>
                  <span>${useGrouped ? `分组 (${tgtGroupModel.groupCount})` : '平铺'}</span>
                </button>
                ${
                  useGrouped
                    ? `<button type="button" class="st-ps-flat-btn" data-action="${allGroupsExpanded ? 'collapse-all-target-groups' : 'expand-all-target-groups'}">${allGroupsExpanded ? '收起全部' : '展开全部'}</button>`
                    : ''
                }`
              : ''
          }
          ${organize ? `<span class="st-ps-flat-count" aria-live="polite">已选 ${selectedCount} 项</span>` : '<span class="st-ps-subbar-spacer"></span>'}
          ${organize ? selectAllButton(visibleItems.length > 0 && visibleItems.every((item) => state.manageSelectedPresetIds.has(item.identifier))) : ''}
          ${organizeButton}
    `;
    if (searchOnly) return { listHtml, toolbarHtml };

    const presetLeftColumnHtml = `
      <div class="st-ps-pane-top">
        <div class="st-ps-flat-domain-row">
          <div data-stn-part="segments" class="st-ps-domain-seg">
            <button type="button" aria-pressed="true" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="preset">管理预设</button>
            <button type="button" aria-pressed="false" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
          </div>
        </div>

        <div data-stn-frame="none" class="st-ps-top-card">
          ${renderManageResourceActions('preset', { isHost: Boolean(state.presetTargetName), dirty: draft?.dirty, historyCount: totalUnsewBadgeCount, hasDraft: Boolean(draft), blank: false })}
          ${historyDrawerHtml}

          <div data-stn-part="search-row" class="st-ps-flat-search">
            <input type="search" autocomplete="off" data-stn-part="search" class="text_pole st-ps-search" placeholder="搜索条目、内容或 #行号" value="${escapeAttr(state.manageSearch)}" data-input="manage-search" />
            <select data-stn-part="filter" class="text_pole st-ps-ed-select" data-change="manage-preset-filter" aria-label="筛选预设条目">
              <option value="all_ordered" ${state.managePresetFilter === 'all_ordered' ? 'selected' : ''}>全部条目</option>
              <option value="custom_only" ${state.managePresetFilter === 'custom_only' ? 'selected' : ''}>只看自定义条目</option>
              <option value="enabled_only" ${state.managePresetFilter === 'enabled_only' ? 'selected' : ''}>仅看已启用</option>
              <option value="disabled_only" ${state.managePresetFilter === 'disabled_only' ? 'selected' : ''}>仅看未启用</option>
            </select>
          </div>
        </div>

        ${draft && !organize ? tokenPanel : ''}
        <div data-stn-part="tools" data-stn-frame="head" class="st-ps-flat-toolbar">
          ${toolbarHtml}
        </div>

      </div>

      <div class="st-ps-list" data-scroll-id="manage-list" ${desktopSplit ? 'data-stn-frame="body"' : ''}>
        ${listHtml}
      </div>
    `;

    return `
      <div class="st-ps-pane st-ps-manage-pane st-ps-flat-manage ${desktopSplit ? 'is-desktop-split' : ''}">
        ${
          desktopSplit
            ? `<div class="st-ps-manage-split">
                <div class="st-ps-manage-left">${presetLeftColumnHtml}</div>
                <div class="st-ps-manage-right" data-scroll-id="manage-right">
                  ${renderDesktopManagePresetRightPane({
                    draft,
                    orderedItems,
                    tgtGroupModel,
                    itemOrderIndexMap,
                    targetRegexes,
                    targetScripts,
                    savedBatchByItemId,
                    savedBatchByRegexId,
                    savedBatchByScriptId,
                  })}
                </div>
              </div>`
            : presetLeftColumnHtml
        }

        ${renderManageFooter({ preset: true, draft, count: orderedItems.length, organize, selected: selectedCount })}
      </div>
    `;
  }

  // 世界书单独排序管理
  const preview = inWbInjectionPreview();
  resetWbDraftFromHost(false);
  const draft = state.wbDraft;
  const isBlankBase = state.wbTargetName === '__NEW_BLANK__';
  const orderedItems = draft
    ? inspectManagedWorldbook(draft)
    : [];
  const visibleItems = getFilteredManageWbItems(orderedItems);
  const uidIndexMap = new Map(orderedItems.map((it, idx) => [it.uid, idx]));

  const validUidSet = new Set(orderedItems.map((x) => x.uid));
  for (const su of [...state.manageSelectedWbUids]) {
    if (!validUidSet.has(su)) state.manageSelectedWbUids.delete(su);
  }
  const selectedCount = state.manageSelectedWbUids.size;

  const batches = getWorldbookBatches(state.wbTargetName);
  const stagedGroups = !searchOnly && state.wbShowHistoryDrawer ? getStagedWbSourceGroups() : [];
  const stagedCount = draft ? draft.stagedMeta.size : 0;
  const totalUnsewBadgeCount =
    stagedCount + batches.reduce((acc, b) => acc + (b.uids?.length || 0), 0);
  const savedBatchByUid = new Map();
  for (const b of batches) {
    for (const u of b.uids || []) {
      const nu = Number(u);
      if (Number.isInteger(nu) && !savedBatchByUid.has(nu)) savedBatchByUid.set(nu, b);
    }
  }

  const searching = !!state.manageSearch.trim();
  const end = searching ? state.manageWbSearchLimit : 120;
  const shouldCapWbRows = !organize && (searching || !state.wbShowAllManageRows) && visibleItems.length > end;
  const renderedWbItems = visibleItems.slice(appendFrom, shouldCapWbRows ? end : undefined);

  const listHtml = !draft || orderedItems.length === 0
    ? '<div class="st-ps-empty">当前世界书暂无条目，可在上方切换其它世界书</div>'
    : visibleItems.length === 0
      ? '<div class="st-ps-empty">没有匹配的世界书条目</div>'
      : renderedWbItems
          .map((item) => {
            const idx = uidIndexMap.get(item.uid) ?? 0;
            const isSelected = state.manageSelectedWbUids.has(item.uid);
            const isStaged = draft.stagedMeta.has(item.uid);
            const isJustInserted = state.justInsertedWbUids.has(item.uid);
            const savedBatch = !isStaged ? savedBatchByUid.get(item.uid) : null;
            const isExpanded = !desktopSplit && state.expandedTargetWbUids.has(item.uid);
            const isDesktopSelected =
              desktopSplit &&
              (state.manageWbSelectedUid === item.uid ||
                (state.manageWbSelectedUid === null && idx === 0));
            const posText =
              item.position === 4
                ? `@D${item.depth}${WB_ROLE_SHORT[item.role] || ''}`
                : item.position === 7 && item.outletName
                  ? `➡️ ${item.outletName}`
                  : WB_POSITION_LABELS[item.position] || '角色前';
            const advMini = formatWbCollapsedAdvMini(item.raw);

            return `
              <div class="st-ps-row st-ps-manage-row ${isExpanded ? 'is-expanded' : 'is-collapsed'} ${isDesktopSelected ? 'is-desktop-selected' : ''} ${isSelected ? 'is-checked' : ''} ${isStaged ? 'is-staged' : ''} ${isJustInserted ? 'is-just-inserted' : ''}"
                   ${preview ? '' : 'data-drag-kind="wb"'}
                   data-target-wb-uid="${item.uid}">
                <div class="st-ps-row-head" data-action="${organize ? 'toggle-manage-wb-select' : 'toggle-target-wb-expand'}" data-uid="${item.uid}">
                  ${organize ? `<input data-stn-part="check" type="checkbox" class="st-ps-cb st-ps-manage-cb" ${isSelected ? 'checked' : ''} aria-label="选择条目" />
                    <span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>
                    <input type="number" min="1" max="${orderedItems.length}" class="st-ps-idx-input" value="${idx + 1}" data-row-jump-kind="wb" data-uid="${item.uid}" aria-label="当前第 ${idx + 1} 行，输入目标行号并回车" />`
                    : `${preview ? '' : '<span class="st-ps-drag-handle" title="按住拖动排序" aria-label="拖动排序"><i class="fa-solid fa-grip-vertical" aria-hidden="true"></i></span>'}
                      <span class="st-ps-flat-index">${idx + 1}</span>`}
                  <div class="st-ps-row-main">
                    <div class="st-ps-row-title-line">
                      <button type="button" class="st-ps-lamp ${item.constant ? 'is-const' : 'is-key'}" data-action="toggle-target-wb-lamp"
                        data-uid="${item.uid}" aria-pressed="${item.constant}" aria-label="常驻蓝灯" title="切换常驻蓝灯 / 关键词绿灯"></button>
                      <span class="st-ps-row-title" title="${escapeAttr(item.title)}">${escapeHtml(item.title)}</span>
                    </div>
                    <div class="st-ps-row-meta-line">
                      <span data-stn-part="badge" class="st-ps-meta-tag">${escapeHtml(posText)}${item.placementHint ? ' · ' + item.placementHint : ''}</span>
                      <label data-stn-part="field" data-stn-unit="" class="st-ps-order-chip ${item.constant ? 'is-const' : 'is-key'}" title="输入 Order 后回车归位">
                        <span>Order</span>
                        <input type="number" class="st-ps-order-input" value="${item.order}" data-order-uid="${item.uid}" aria-label="Order" />
                      </label>
                      ${advMini ? `<span data-stn-part="badge" class="st-ps-wb-adv-mini">${escapeHtml(advMini)}</span>` : ''}
                      ${item.dynamicMemory ? `<span data-stn-part="badge" class="st-ps-flat-memory" title="${escapeAttr(item.dynamicMemory.tip)}">${escapeHtml(item.dynamicMemory.badge)}</span>` : ''}
                    </div>
                  </div>
                  ${
                    savedBatch
                      ? `<button data-stn-intent="undo" type="button" class="st-ps-inline-unsew-btn" data-action="unstitch-wb-batch" data-batch-id="${escapeAttr(savedBatch.batchId)}">拆回</button>`
                      : ''
                  }
                  ${organize ? `<div class="st-ps-flat-step">
                    ${renderManageAction('move-draft-wb-item', 'chevron-up', '上移', `data-dir="up" data-uid="${item.uid}" ${idx === 0 ? 'disabled' : ''}`, 'is-step')}
                    ${renderManageAction('move-draft-wb-item', 'chevron-down', '下移', `data-dir="down" data-uid="${item.uid}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`, 'is-step')}
                  </div>` : `${tokenRow(item)}${renderManageSwitch('toggle-target-wb-enable', item.enabled, `data-uid="${item.uid}"`)}
                    <button type="button" class="st-ps-flat-btn is-icon" data-action="toggle-target-wb-expand" data-uid="${item.uid}"
                      aria-expanded="${isExpanded}" aria-label="${isExpanded ? '收起' : '展开编辑'}"><i class="fa-solid fa-chevron-${isExpanded ? 'up' : 'right'}" aria-hidden="true"></i></button>`}
                </div>
                ${
                  isExpanded && !organize
                    ? `<div class="st-ps-inline-editor">
                        <div class="st-ps-editor-row is-wb-3col">
                          <input type="text" class="text_pole st-ps-ed-title" placeholder="条目标题" value="${escapeAttr(item.comment)}" data-input="edit-draft-wb-comment" data-uid="${item.uid}" />
                          <select data-stn-part="field" class="text_pole st-ps-ed-select" data-change="edit-draft-wb-pos" data-uid="${item.uid}">
                            <option value="0" ${item.position === 0 ? 'selected' : ''}>角色前</option>
                            <option value="1" ${item.position === 1 ? 'selected' : ''}>角色后</option>
                            <option value="2" ${item.position === 2 ? 'selected' : ''}>注释前</option>
                            <option value="3" ${item.position === 3 ? 'selected' : ''}>注释后</option>
                            <option value="4" ${item.position === 4 ? 'selected' : ''}>@D 深度</option>
                            <option value="5" ${item.position === 5 ? 'selected' : ''}>示例前</option>
                            <option value="6" ${item.position === 6 ? 'selected' : ''}>示例后</option>
                            <option value="7" ${item.position === 7 ? 'selected' : ''}>➡️ 锚点</option>
                          </select>
                          <input type="number" class="text_pole st-ps-ed-depth st-ps-order-input" value="${item.order}" data-order-uid="${item.uid}" aria-label="Order" />
                        </div>
                        ${
                          item.position === 4
                            ? `<div class="st-ps-wb-atd-row">
                                <label class="st-ps-wb-inline-field">
                                  <span>深度</span>
                                  <input type="number" min="0" max="99" value="${item.depth}" data-input="edit-draft-wb-depth" data-uid="${item.uid}" aria-label="插入深度" />
                                </label>
                                <label class="st-ps-wb-inline-field">
                                  <span>身份</span>
                                  <select data-stn-part="field" data-change="edit-draft-wb-role" data-uid="${item.uid}" aria-label="插入身份">
                                    <option value="0" ${item.role === 0 ? 'selected' : ''}>System</option>
                                    <option value="1" ${item.role === 1 ? 'selected' : ''}>User</option>
                                    <option value="2" ${item.role === 2 ? 'selected' : ''}>Assistant</option>
                                  </select>
                                </label>
                              </div>`
                            : item.position === 7
                              ? `<input type="text" class="text_pole st-ps-ed-title" placeholder="锚点名 (对应 {{outlet::名}})" value="${escapeAttr(item.outletName || '')}" data-input="edit-draft-wb-outlet" data-uid="${item.uid}" />`
                              : ''
                        }
                        <input type="text" class="text_pole st-ps-ed-title" placeholder="触发关键词（逗号分隔）" value="${escapeAttr(item.keys.join(', '))}" data-input="edit-draft-wb-keys" data-uid="${item.uid}" />
                        ${renderManageEditorText(draft, item.uid, { name: 'edit-draft-wb-content',
                          attrs: `data-uid="${item.uid}"`, content: item.content, placeholder: '输入条目内容…' })}
                        ${renderWbAdvancedStripHtml(item.raw, item.uid, state.expandedWbAdvancedUids.has(item.uid))}
                        <div class="st-ps-flat-editor-actions">
                          ${renderManageAction('move-draft-wb-item', 'arrow-up', '上移', `data-dir="up" data-uid="${item.uid}" ${idx === 0 ? 'disabled' : ''}`)}
                          ${renderManageAction('move-draft-wb-item', 'arrow-down', '下移', `data-dir="down" data-uid="${item.uid}" ${idx === orderedItems.length - 1 ? 'disabled' : ''}`)}
                          ${renderManageAction('expand-draft-wb-content', 'expand', '扩大', `data-uid="${item.uid}"`)}
                          <span class="st-ps-subbar-spacer"></span>
                          ${renderManageAction('delete-draft-wb-item', 'trash-can', '删除', `data-uid="${item.uid}"`, 'is-danger')}
                          <button type="button" class="st-ps-flat-btn" data-action="toggle-target-wb-expand" data-uid="${item.uid}">收起</button>
                        </div>
                      </div>`
                    : ''
                }
              </div>
            `;
          })
          .join('') +
        (shouldCapWbRows
          ? searching
            ? `<button type="button" class="st-ps-flat-btn" data-action="more-wb-matches">加载更多（${end} / ${visibleItems.length}）</button>`
            : `<button type="button" class="st-ps-flat-btn" data-action="expand-all-manage-wb-rows">展开全部（${end} / ${visibleItems.length}）</button>`
          : '');

  if (appendFrom) return { listHtml };
  const historyDrawerHtml = searchOnly ? '' : renderWorldbookHistoryDrawer(batches, stagedGroups, stagedCount, isBlankBase);

  const toolbarHtml = `        ${organize ? '' : renderManagePopover('order',
          preview ? '<b>注入顺序</b><span class="st-ps-flat-sync">预览</span>' : `<b>Order ${state.wbOrderSortDir === 'desc' ? '降序 ↓' : '升序 ↑'}</b>${state.wbAutoSyncOrderOnMove ? '<span class="st-ps-flat-sync">同步</span>' : ''}`,
          'chevron-down', `
            ${renderManageAction('toggle-wb-injection-preview', preview ? 'rotate-left' : 'list-ol', preview ? '退出注入预览' : '预览注入顺序')}
            ${renderManageAction('sort-wb-by-order', 'arrow-up', 'Order 升序', 'data-dir="asc"')}
            ${renderManageAction('sort-wb-by-order', 'arrow-down', 'Order 降序', 'data-dir="desc"')}
            ${preview ? '' : `<hr>
            <label class="st-ps-flat-sync-option"><input data-stn-part="check" type="checkbox" class="st-ps-cb"
              ${state.wbAutoSyncOrderOnMove ? 'checked' : ''} data-change="toggle-wb-auto-sync-order" /> 移位同步 Order</label>
            ${renderManageAction('renumber-wb-orders', 'list-ol', '一键顺排（10、20…）', draft ? '' : 'disabled')}`}
          `, { align: 'left', wide: true })}
        ${organize ? `<span class="st-ps-flat-count" aria-live="polite">已选 ${selectedCount} 项</span>` : '<span class="st-ps-subbar-spacer"></span>'}
        ${organize ? selectAllButton(visibleItems.length > 0 && visibleItems.every((item) => state.manageSelectedWbUids.has(item.uid))) : ''}
        ${organizeButton}`;
  if (searchOnly) return { listHtml: `<div class="st-ps-mobile-list-card" data-stn-frame="${desktopSplit ? 'none' : 'body'}">${listHtml}</div>`, toolbarHtml };
  const wbLeftColumnHtml = `
    <div class="st-ps-pane-top">
      <div class="st-ps-flat-domain-row">
        <div data-stn-part="segments" class="st-ps-domain-seg">
          <button type="button" aria-pressed="false" class="st-ps-domain-btn" data-action="set-manage-domain" data-domain="preset">管理预设</button>
          <button type="button" aria-pressed="true" class="st-ps-domain-btn is-active" data-action="set-manage-domain" data-domain="worldbook">管理世界书</button>
        </div>
      </div>

      <div data-stn-frame="none" class="st-ps-top-card">
        ${renderManageResourceActions('worldbook', { isHost: Boolean(state.wbTargetName) && !isBlankBase, dirty: draft?.dirty, historyCount: totalUnsewBadgeCount, hasDraft: Boolean(draft), blank: isBlankBase })}
        ${historyDrawerHtml}

        <div data-stn-part="search-row" class="st-ps-flat-search">
          <input type="search" autocomplete="off" data-stn-part="search" class="text_pole st-ps-search" placeholder="搜索标题、触发词、内容或 #行号" value="${escapeAttr(state.manageSearch)}" data-input="manage-search" />
          <select data-stn-part="filter" class="text_pole st-ps-ed-select" data-change="manage-wb-filter" aria-label="筛选世界书条目">
            <option value="all" ${state.manageWbFilter === 'all' ? 'selected' : ''}>全部条目 (${orderedItems.length})</option>
            <option value="constant" ${state.manageWbFilter === 'constant' ? 'selected' : ''}>常驻蓝灯</option>
            <option value="keyword" ${state.manageWbFilter === 'keyword' ? 'selected' : ''}>关键词绿灯</option>
            <option value="enabled" ${state.manageWbFilter === 'enabled' ? 'selected' : ''}>仅已启用</option>
          </select>
        </div>
      </div>

      ${draft && !organize ? tokenPanel : ''}
      <div data-stn-part="tools" data-stn-frame="head" class="st-ps-flat-toolbar">${toolbarHtml}
      </div>

    </div>

    <div class="st-ps-list" data-scroll-id="manage-list" ${desktopSplit ? 'data-stn-frame="body"' : ''}>
      <div class="st-ps-mobile-list-card" data-stn-frame="${desktopSplit ? 'none' : 'body'}">${listHtml}</div>
    </div>
  `;

  return `
    <div class="st-ps-pane st-ps-manage-pane st-ps-flat-manage ${desktopSplit ? 'is-desktop-split' : ''}">
      ${
        desktopSplit
          ? `<div class="st-ps-manage-split">
              <div class="st-ps-manage-left">${wbLeftColumnHtml}</div>
              <div class="st-ps-manage-right" data-scroll-id="manage-right">
                ${renderDesktopManageWbRightPane({ draft, orderedItems, uidIndexMap, savedBatchByUid })}
              </div>
            </div>`
          : wbLeftColumnHtml
      }

      ${renderManageFooter({ draft, count: orderedItems.length, blank: isBlankBase, organize, selected: selectedCount })}
    </div>
  `;
}

function resolveEffectiveScrollContainer(el) {
  let cur = el;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const st = window.getComputedStyle(cur);
    if (/(auto|scroll)/.test(st.overflowY) && cur.scrollHeight > cur.clientHeight + 2) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return el?.closest?.('.st-ps-list') || el;
}

function renderWorkbenchModal() {
  const modal = document.getElementById('stm_ps_workbench_modal');
  if (!modal) return;

  const outerScrollHost = modal.classList.contains('stm-embedded-stitcher')
    ? resolveEffectiveScrollContainer(modal.parentElement)
    : null;
  const savedOuterScrollTop =
    outerScrollHost && outerScrollHost !== modal ? outerScrollHost.scrollTop : null;

  const savedScrolls = new Map();
  modal.querySelectorAll('[data-scroll-id]').forEach((el) => {
    savedScrolls.set(el.getAttribute('data-scroll-id'), el.scrollTop);
  });

  syncDefaultSelections();

  const isManageView = state.workspaceView === 'manage';

  const activeSelectedCount = isManageView ? 0 : isUsingPresetSource()
    ? getCheckedPresetModulesInOrder().length +
      (isUsingPresetTarget()
        ? getCheckedPresetRegexesInOrder().length +
          getCheckedPresetScriptsInOrder().length
        : 0)
    : getCheckedWorldbookEntriesInOrder().length;

  let leftHtml = '';
  let rightHtml = '';
  let manageHtml = '';

  if (isManageView) {
    manageHtml = renderStandaloneManagePaneHtml();
  } else if (state.mode === 'preset') {
    leftHtml = renderPresetSourcePaneHtml();
    rightHtml = renderPresetTargetPaneHtml({ fromWorldbookConvert: false });
  } else if (state.mode === 'worldbook') {
    leftHtml = renderWorldbookSourcePaneHtml();
    rightHtml = renderWorldbookTargetPaneHtml({ fromPresetConvert: false });
  } else if (state.convertDir === 'preset_to_wb') {
    leftHtml = renderPresetSourcePaneHtml();
    rightHtml = renderWorldbookTargetPaneHtml({ fromPresetConvert: true });
  } else {
    leftHtml = renderWorldbookSourcePaneHtml();
    rightHtml = renderPresetTargetPaneHtml({ fromWorldbookConvert: true });
  }

  const updateBannerHtml =
    state.updateAvailable && !state.updateDismissedThisSession
      ? `
      <div class="st-ps-update-bar">
        <span>检测到新版本可用，支持一键更新并刷新缓存</span>
        <div class="st-ps-update-acts">
          <button type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-accent" data-action="perform-self-update" ${state.isUpdatingExtension ? 'disabled' : ''}>
            ${state.isUpdatingExtension ? '正在更新…' : '立即更新'}
          </button>
          <button type="button" class="st-ps-link-btn" data-action="dismiss-update-banner">忽略</button>
        </div>
      </div>`
      : '';

  const draftDirtyCount = isUsingPresetTarget()
    ? (state.presetDraft?.stagedMeta?.size || 0) +
      (state.presetDraft?.stagedRegexMeta?.size || 0) +
      (state.presetDraft?.stagedScriptMeta?.size || 0)
    : state.wbDraft?.stagedMeta?.size || 0;

  const usingPresetSrc = isUsingPresetSource();
  const usingPresetTgt = isUsingPresetTarget();
  const saveLabel = usingPresetTgt ? '保存预设'
    : state.wbTargetName === '__NEW_BLANK__' ? '保存新世界书' : '保存世界书';
  let stitchHint = `在 A 点「+ 缝入」，在 B 排好后点「${saveLabel}」。`;
  if (activeSelectedCount && !isDesktopSplitView(modal)) {
    stitchHint = state.mobilePane === 'left'
      ? `点「去排 B 位置」，选好后点「${saveLabel}」。`
      : `点「插入已选」，确认位置后点「${saveLabel}」。`;
  } else if (draftDirtyCount && state.mobilePane === 'right') {
    stitchHint = `在 B 确认条目顺序，再点「${saveLabel}」。`;
  }
  const autoFlowLabel = isManageView
    ? state.manageDomain === 'preset'
      ? '单独管理预设'
      : '单独管理世界书'
    : `${usingPresetSrc ? '预设' : '世界书'} → ${usingPresetTgt ? '预设' : '世界书'}`;

  closeManagePopover(modal);
  manageEditorResizeCleanups.get(modal)?.();
  modal.innerHTML = `
    <div data-stn-part="overlay" class="st-ps-backdrop" data-action="backdrop-close">
      <div data-stn-part="dialog" data-stn-frame="viewport" class="st-ps-window ${isManageView ? '' : 'st-ps-flat-stitch-window'}" role="dialog" aria-modal="true" aria-label="预设与世界书缝合管理">
        <div class="st-ps-header">
          <div class="st-ps-title">
            <i class="fa-solid fa-scissors"></i>
            <span>预设与世界书缝合管理</span>
            <span class="st-ps-ver">v${CURRENT_EXT_VERSION}</span>
            <span class="st-ps-auto-mode-badge">${escapeHtml(autoFlowLabel)}</span>
          </div>

          <div class="st-ps-header-center">
            <div class="st-ps-nav">
              <button type="button" class="st-ps-nav-btn ${!isManageView ? 'is-active' : ''}" data-action="set-workspace-view" data-view="stitch">双栏缝合</button>
              <button type="button" class="st-ps-nav-btn ${isManageView ? 'is-active' : ''}" data-action="set-workspace-view" data-view="manage">单独排序管理</button>
            </div>
          </div>

          <div class="st-ps-header-right">
            <button data-stn-intent="refresh" type="button" class="menu_button interactable st-ps-head-refresh-btn" data-action="refresh-host-lists" title="从酒馆重新同步最新预设与世界书条目">
              <i class="fa-solid fa-rotate"></i>
              <span>刷新</span>
            </button>
            <button type="button" class="menu_button interactable st-ps-head-icon" data-action="close-workbench" title="关闭">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        ${updateBannerHtml}

        ${
          isManageView
            ? `<div class="st-ps-manage-wrap">${manageHtml}</div>`
            : `
              <div data-stn-frame="none" class="st-ps-stitch-flow-zone">
                <div class="st-ps-ab-row">
                  ${renderPickerTriggerHtml('source', { compactMobile: true })}
                  <span class="st-ps-ab-arrow">→</span>
                  ${renderPickerTriggerHtml('target', { compactMobile: true })}
                  ${modal.classList.contains('stm-embedded-stitcher') ? `<button data-stn-intent="refresh" data-stn-part="icon" type="button" class="st-ps-ab-refresh st-ps-desktop-ab-refresh" data-action="refresh-host-lists" aria-label="刷新" title="刷新"><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>` : ''}
                </div>
                <div data-stn-part="segments" class="st-ps-step-seg" role="tablist">
                  <button type="button" class="st-ps-step-btn ${state.mobilePane === 'left' ? 'is-active' : ''}" data-action="set-mobile-pane" data-pane="left">
                    ① 挑 A 条目
                  </button>
                  <button type="button" class="st-ps-step-btn ${state.mobilePane === 'right' ? 'is-active' : ''}" data-action="set-mobile-pane" data-pane="right">
                    ② 排 B 与保存 ${(activeSelectedCount + draftDirtyCount) > 0 ? `<span class="st-ps-step-badge">${activeSelectedCount + draftDirtyCount}</span>` : ''}
                  </button>
                  ${modal.classList.contains('stm-embedded-stitcher') ? `<button data-stn-intent="refresh" data-stn-part="icon" type="button" class="st-ps-ab-refresh" data-action="refresh-host-lists" aria-label="刷新" title="刷新"><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>` : ''}
                </div>
                <div class="st-ps-stitch-mobile-tip">${stitchHint}</div>
              </div>
              <div data-stn-frame="none" class="st-ps-body is-flat-stitch" data-mobile-pane="${escapeAttr(state.mobilePane)}">
                <div class="st-ps-col st-ps-col-left">${leftHtml}</div>
                <div class="st-ps-col st-ps-col-right">${rightHtml}</div>
              </div>
            `
        }

        ${renderResourcePickerPopoverHtml()}
        ${renderInsertPositionPickerPopoverHtml()}

        <input id="stm_ps_hidden_file_input" type="file" accept=".json,.lorebook,.settings,.png,application/json,image/png" multiple hidden />
        <input id="stm_ps_host_import_input" type="file" accept=".json,.lorebook,.settings,.png,application/json,image/png" multiple hidden />
      </div>
    </div>
  `;

  if (isManageView) connectTokenPanel(modal);
  modal.querySelectorAll('[data-scroll-id]').forEach((el) => {
    const key = el.getAttribute('data-scroll-id');
    if (savedScrolls.has(key)) {
      el.scrollTop = savedScrolls.get(key);
    }
  });
  if (outerScrollHost && savedOuterScrollTop !== null) {
    outerScrollHost.scrollTop = savedOuterScrollTop;
  }

  if (state.pendingScrollToInserted) {
    state.pendingScrollToInserted = false;
    const listSelector = isManageView
      ? '[data-scroll-id="manage-list"]'
      : isUsingPresetTarget()
        ? '[data-scroll-id="right-preset"]'
        : '[data-scroll-id="right-wb"]';
    const rightList = modal.querySelector(listSelector);
    const firstInsertedRow = rightList?.querySelector('.is-just-inserted');
    const scrollBox = rightList ? resolveEffectiveScrollContainer(rightList) : null;
    if (scrollBox && firstInsertedRow) {
      const boxRect = scrollBox.getBoundingClientRect();
      const rowRect = firstInsertedRow.getBoundingClientRect();
      const deltaTop =
        rowRect.top -
        boxRect.top -
        Math.max(24, (boxRect.height - rowRect.height) / 2);
      scrollBox.scrollTop = Math.max(0, scrollBox.scrollTop + deltaTop);
    }
  }

  if (state.pendingScrollToFindKind) {
    const findKind = state.pendingScrollToFindKind;
    state.pendingScrollToFindKind = '';
    const listSelector =
      findKind === 'preset' ? '[data-scroll-id="right-preset"]' : '[data-scroll-id="right-wb"]';
    const listEl = modal.querySelector(listSelector);
    const curRow = listEl?.querySelector('.st-ps-find-current');
    if (listEl && curRow) {
      requestAnimationFrame(() => {
        scrollRowIntoContainerCenter(listEl, curRow);
      });
    }
  }
}

/* ============================================================================
 * 业务动作执行：分步插入草稿、一次性保存、一键按来源拆回
 * ========================================================================== */

async function openWorkbenchModal(initialMode = null, refresh = true) {
  if (initialMode === 'manage' || initialMode === 'manage_preset') {
    state.workspaceView = 'manage';
    state.manageDomain = 'preset';
  } else if (initialMode === 'manage_wb') {
    state.workspaceView = 'manage';
    state.manageDomain = 'worldbook';
  } else if (initialMode && ['preset', 'worldbook', 'convert'].includes(initialMode)) {
    const prevMode = state.mode;
    const prevView = state.workspaceView;
    state.workspaceView = 'stitch';
    state.mode = initialMode;
    const hasPendingPresetWork =
      state.selectedPresetItemIds.size > 0 ||
      state.selectedPresetRegexIds.size > 0 ||
      state.selectedPresetScriptIds.size > 0 ||
      (state.presetDraft?.stagedMeta?.size || 0) > 0 ||
      (state.presetDraft?.stagedRegexMeta?.size || 0) > 0 ||
      (state.presetDraft?.stagedScriptMeta?.size || 0) > 0;
    const hasPendingWbWork =
      state.selectedWbItemUids.size > 0 ||
      (state.wbDraft?.stagedMeta?.size || 0) > 0;
    const hasWork = initialMode === 'worldbook' ? hasPendingWbWork : hasPendingPresetWork;
    if (prevMode !== initialMode || (prevView !== 'stitch' && !hasWork)) {
      state.mobilePane = 'left';
    }
  } else if (!state.modalOpen) {
    const savedView = getSettings().lastWorkspaceView;
    if (savedView === 'manage' || savedView === 'stitch') {
      state.workspaceView = savedView;
    }
  }
  state.modalOpen = true;

  let modal = document.getElementById('stm_ps_workbench_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stm_ps_workbench_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-ps-modal-root';
    bindModalDelegatedEvents(modal);
    document.body.appendChild(modal);
  }
  modal.hidden = false;
  if (!refresh) {
    renderWorkbenchModal();
    return;
  }

  // 打开工作台时：若有真实 PresetManager，清空旧会话预设缓存并优先同步酒馆当前实时状态，确保绝不读回刚导入时的旧配置
  if (getOpenAiPresetManager()) {
    state.loadedHostPresets.clear();
  }
  // 单栏管理只需要目标预设。避免初始化另一套素材和世界书后再次覆盖、重绘当前草稿。
  if (state.workspaceView === 'manage' && state.manageDomain === 'preset') {
    const previous = state.presetDraft;
    syncDefaultSelections();
    if (state.presetDraft && state.presetDraft === previous) {
      if (previous.dirty) reconcilePresetDraftWithLiveHost();
      else resetPresetDraftFromHost(true);
    }
    const target = state.presetTargetName;
    if (target && !state.presetDraft) {
      await hydrateHostOpenAiPresetIfNeeded(target);
      if (!modal.isConnected || !state.modalOpen || state.presetTargetName !== target
        || state.workspaceView !== 'manage' || state.manageDomain !== 'preset') return;
    }
    renderWorkbenchModal();
    return;
  }
  syncLiveActivePresetFromHostPanel();
  syncDefaultSelections();
  if (!state.presetDraft?.dirty) {
    resetPresetDraftFromHost(true);
  } else {
    reconcilePresetDraftWithLiveHost();
  }
  renderWorkbenchModal();

  await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
  if (!state.presetDraft?.dirty) {
    resetPresetDraftFromHost(true);
  } else {
    reconcilePresetDraftWithLiveHost();
  }
  if (!state.wbDraft?.dirty) {
    resetWbDraftFromHost(true);
  } else {
    reconcileWbDraftWithLiveHost();
  }
  renderWorkbenchModal();
}

function cleanupPointerDragState() {
  if (!state.pointerDrag) return;
  if (state.pointerDrag.rafId) {
    cancelAnimationFrame(state.pointerDrag.rafId);
  }
  state.pointerDrag.ghostEl?.remove?.();
  state.pointerDrag = null;
}

function closeWorkbenchModal() {
  dismissBaibaiGroupPicker();
  document.getElementById(PRESET_CONTENT_EDITOR_ID)?.remove();
  cleanupPointerDragState();
  state.pickerOpenFor = '';
  state.insertPickerOpen = false;
  state.insertPickerPending = null;
  state.modalOpen = false;
  const modal = document.getElementById('stm_ps_workbench_modal');
  if (modal) {
    closeManagePopover(modal);
    manageEditorResizeCleanups.get(modal)?.();
    modal.hidden = true;
    modal.innerHTML = '';
  }
}

async function handleExternalJsonFilesSelected(fileList, expectedKind) {
  if (!fileList || fileList.length === 0) return;
  let loadedPresetId = '';
  let loadedWbId = '';
  let okCount = 0;

  for (const file of Array.from(fileList)) {
    try {
      const isPng =
        String(file.name || '').toLowerCase().endsWith('.png') ||
        String(file.type || '').toLowerCase() === 'image/png';
      const text = isPng
        ? extractJsonTextFromPngBuffer(await file.arrayBuffer())
        : await file.text();
      const info = parseExternalJsonPayload(file.name, text);
      const extId = `ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      state.externalFiles.set(extId, {
        id: extId,
        fileName: file.name,
        ...info,
      });
      okCount += 1;
      if (info.kind === 'preset') loadedPresetId = extId;
      if (info.kind === 'worldbook') loadedWbId = extId;
    } catch (err) {
      notifyToast('error', `解析「${file.name}」失败：${err?.message || err}`);
    }
  }

  if (okCount === 0) return;

  const curTgtDomain = isUsingPresetTarget() ? 'preset' : 'worldbook';
  if (loadedPresetId && (expectedKind === 'preset' || !loadedWbId)) {
    state.presetSourceType = 'external';
    state.presetSourceKey = loadedPresetId;
    state.presetSourceFilter = 'custom';
    state.selectedPresetItemIds.clear();
    state.selectedPresetRegexIds.clear();
    state.selectedPresetScriptIds.clear();
    applySourceTargetDomainPair('preset', curTgtDomain);
  } else if (loadedWbId) {
    state.wbSourceType = 'external';
    state.wbSourceKey = loadedWbId;
    state.selectedWbItemUids.clear();
    applySourceTargetDomainPair('worldbook', curTgtDomain);
  }

  await ensureActiveResourcesHydrated();
  renderWorkbenchModal();
}

async function handleDirectHostImportFilesSelected(fileList, expectedDomain = 'preset') {
  if (!fileList || fileList.length === 0) return;
  const files = Array.from(fileList);
  const modal = document.getElementById('stm_ps_workbench_modal');
  if (modal && state.pickerOpenFor) {
    state.pickerOpenFor = '';
    syncResourcePickerOverlay(modal);
    await paintBeforePresetWork();
  }
  refreshHostPresetNames();
  let checkedWorldbooks = false;

  let lastImportedPreset = '';
  let lastImportedWb = '';
  let importedPresetCount = 0;
  let importedWbCount = 0;

  for (const file of files) {
    try {
      const isPng =
        String(file.name || '').toLowerCase().endsWith('.png') ||
        String(file.type || '').toLowerCase() === 'image/png';
      const text = isPng
        ? extractJsonTextFromPngBuffer(await file.arrayBuffer())
        : await file.text();
      const info = parseExternalJsonPayload(file.name, text);

      if (info.kind === 'worldbook') {
        if (!checkedWorldbooks) {
          await fetchHostWorldbookListFromApi({ force: false });
          checkedWorldbooks = true;
        }
        const cleanName = sanitizeFileStem(
          info.subKind === 'character_book'
            ? info.sourceTitle.replace(/\s*\(卡内世界书\)\s*$/, '')
            : info.sourceTitle || file.name,
          '导入世界书'
        );
        const existingHit = state.hostWorldbookNames.find(
          (n) => n.toLowerCase() === cleanName.toLowerCase()
        );
        if (existingHit) {
          const ok = await confirmUserAction(
            '覆盖同名世界书？',
            `酒馆里已存在同名世界书「<b>${escapeHtml(existingHit)}</b>」。<br>确认将继续覆盖导入；点取消则跳过此文件。`,
            { intent: 'import', okText: '覆盖导入', danger: true }
          );
          if (!ok) continue;
        }
        const savedName = await saveHostWorldbook(existingHit || cleanName, info.worldData);
        lastImportedWb = savedName;
        importedWbCount += 1;
      } else if (info.kind === 'preset') {
        if (info.subKind !== 'openai_preset') {
          const extId = `ext_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          state.externalFiles.set(extId, { id: extId, fileName: file.name, ...info });
          state.workspaceView = 'stitch';
          state.presetSourceType = 'external';
          state.presetSourceKey = extId;
          applySourceTargetDomainPair('preset', 'preset');
          notifyToast(
            'info',
            `「${file.name}」是独立正则/脚本包，已为您打开双栏缝合，可直接勾选缝入目标预设`
          );
          continue;
        }

        const cleanName = sanitizeFileStem(info.sourceTitle || file.name, '导入预设');
        const existingHit = state.hostPresetNames.find(
          (n) => n.toLowerCase() === cleanName.toLowerCase()
        );
        if (existingHit) {
          const ok = await confirmUserAction(
            '覆盖同名预设？',
            `酒馆里已存在同名预设「<b>${escapeHtml(existingHit)}</b>」。<br>确认将继续覆盖导入；点取消则跳过此文件。`,
            { intent: 'import', okText: '覆盖导入', danger: true }
          );
          if (!ok) continue;
        }
        const savedName = await saveHostOpenAiPreset(
          existingHit || cleanName,
          info.presetData,
          { switchActive: false }
        );
        lastImportedPreset = savedName;
        importedPresetCount += 1;
      }
    } catch (err) {
      notifyToast('error', `导入「${file.name}」失败：${err?.message || err}`);
    }
  }

  state.pickerOpenFor = '';

  if (lastImportedPreset && (expectedDomain === 'preset' || !lastImportedWb)) {
    state.presetTargetName = lastImportedPreset;
    state.presetNewNameDirty = false;
    state.manageDomain = 'preset';
    state.manageSelectedPresetIds.clear();
    applySourceTargetDomainPair(isUsingPresetSource() ? 'preset' : 'worldbook', 'preset');
    if (state.workspaceView !== 'manage') await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
    resetPresetDraftFromHost(true);
    const entryCount = (state.presetDraft?.data?.prompts || []).length;
    notifyToast(
      'success',
      importedPresetCount > 1
        ? `已导入 ${importedPresetCount} 套预设，当前打开「${lastImportedPreset}」`
        : `已导入预设「${lastImportedPreset}」（共 ${entryCount} 项）`
    );
  } else if (lastImportedWb) {
    state.wbTargetName = lastImportedWb;
    state.wbUserExplicitlyPickedBlank = false;
    state.wbNewNameDirty = false;
    state.manageDomain = 'worldbook';
    state.manageSelectedWbUids.clear();
    state.wbShowAllManageRows = false;
    applySourceTargetDomainPair(isUsingPresetSource() ? 'preset' : 'worldbook', 'worldbook');
    await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: true });
    resetWbDraftFromHost(true);
    const entryCount = Object.keys(state.wbDraft?.data?.entries || {}).length;
    notifyToast(
      'success',
      importedWbCount > 1
        ? `已导入 ${importedWbCount} 本世界书，当前打开「${lastImportedWb}」`
        : `已导入世界书「${lastImportedWb}」（共 ${entryCount} 条）`
    );
  }

  renderWorkbenchModal();
}

async function handleRenameCurrentHostPreset() {
  const oldName = String(state.presetTargetName || '').trim();
  if (!oldName) return;
  const rawInput = await promptUserInput(
    '重命名预设',
    `为预设「<b>${escapeHtml(oldName)}</b>」输入新名称：`,
    oldName,
    { okText: '确认改名', placeholder: '输入新预设名称…' }
  );
  if (rawInput === null) return;
  const newName = sanitizeFileStem(rawInput, '');
  if (!newName || newName === oldName) return;

  refreshHostPresetNames();
  if (
    newName.toLowerCase() !== oldName.toLowerCase() &&
    state.hostPresetNames.some((n) => n.toLowerCase() === newName.toLowerCase())
  ) {
    notifyToast('warning', `酒馆里已有同名预设「${newName}」，请换一个名称`);
    return;
  }

  try {
    resetPresetDraftFromHost(false);
    const liveBase =
      (await resolveFreshBasePresetBeforeSave(oldName, state.presetDraft)) ||
      readHostOpenAiPreset(oldName) ||
      state.presetDraft?.data;
    if (!liveBase) throw new Error('未能读取原预设数据');
    const payload = state.presetDraft?.dirty
      ? mergeStitchedDraftOntoLatestBase(liveBase, state.presetDraft)
      : ensureValidOpenAiPresetStructure(deepClone(liveBase));

    const wasActive = getActiveOpenAiPresetName().toLowerCase() === oldName.toLowerCase();
    const profileKey = cardPresetTarget(oldName) ? '' : presetSwitchProfileKey(oldName);
    const savedName = await saveHostOpenAiPreset(newName, payload, { switchActive: wasActive });
    if (savedName !== oldName) {
      const profiles = profileKey ? getPresetSwitchProfiles(profileKey) : [];
      const moved = savedName.toLowerCase() !== oldName.toLowerCase()
        ? await deleteHostOpenAiPreset(oldName, { fallbackPreset: wasActive ? savedName : '' })
        : true;
      if (moved && profiles.length) {
        clearPresetSwitchProfiles(profileKey);
        writePresetSwitchProfiles(presetSwitchProfileKey(savedName), profiles);
      }
    }
    if (state.presetSourceType === 'host' && state.presetSourceKey === oldName) {
      state.presetSourceKey = savedName;
    }
    state.presetTargetName = savedName;
    state.presetNewNameDirty = false;
    resetPresetDraftFromHost(true);
    notifyToast('success', `已将预设重命名为「${savedName}」`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `重命名预设失败：${err?.message || err}`);
  }
}

async function handleRenameCurrentHostWb() {
  const oldName = String(state.wbTargetName || '').trim();
  if (!oldName || oldName === '__NEW_BLANK__') return;
  const rawInput = await promptUserInput(
    '重命名世界书',
    `为世界书「<b>${escapeHtml(oldName)}</b>」输入新名称（全局启用与当前存档绑定将自动同步）：`,
    oldName,
    { okText: '确认改名', placeholder: '输入新世界书名称…' }
  );
  if (rawInput === null) return;
  const newName = sanitizeFileStem(rawInput, '');
  if (!newName || newName === oldName) return;

  await fetchHostWorldbookListFromApi({ force: false });
  if (
    newName.toLowerCase() !== oldName.toLowerCase() &&
    state.hostWorldbookNames.some((n) => n.toLowerCase() === newName.toLowerCase())
  ) {
    notifyToast('warning', `酒馆里已有同名世界书「${newName}」，请换一个名称`);
    return;
  }

  try {
    resetWbDraftFromHost(false);
    let payload;
    if (state.wbDraft?.dirty) {
      syncWbDraftDisplayIndexFromUidOrder();
      payload = ensureValidWorldbookObject(deepClone(state.wbDraft.data));
    } else {
      payload = await readHostWorldbook(oldName, { forceRefresh: true });
    }
    const savedName = await saveHostWorldbook(newName, payload);
    retargetWorldbookReferencesAfterRename(oldName, savedName);
    if (savedName.toLowerCase() !== oldName.toLowerCase()) {
      await deleteHostWorldbook(oldName);
    }
    if (state.wbSourceType === 'host' && state.wbSourceKey === oldName) {
      state.wbSourceKey = savedName;
    }
    state.wbTargetName = savedName;
    state.wbNewNameDirty = false;
    resetWbDraftFromHost(true);
    notifyToast('success', `已将世界书重命名为「${savedName}」`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `重命名世界书失败：${err?.message || err}`);
  }
}

async function handleDeleteCurrentHostPreset() {
  const target = String(state.presetTargetName || '').trim();
  if (!target) return;
  refreshHostPresetNames();
  if (state.hostPresetNames.length <= 1) {
    notifyToast('warning', '这是酒馆中唯一剩下的预设，无法删除');
    return;
  }

  const activeName = getActiveOpenAiPresetName();
  const isAct = Boolean(activeName && activeName.toLowerCase() === target.toLowerCase());
  const fallback = state.hostPresetNames.find((n) => n.toLowerCase() !== target.toLowerCase()) || '';

  const ok = await confirmUserAction(
    `删除预设「${target}」？`,
    isAct
      ? `「<b>${escapeHtml(target)}</b>」是当前正在使用的预设。<br>确认删除将自动备份该预设、切到「<b>${escapeHtml(fallback)}</b>」并从酒馆移除它。`
      : `将自动备份「<b>${escapeHtml(target)}</b>」并从酒馆预设列表中删除。确定继续吗？`,
    { intent: 'delete', okText: '确认删除', danger: true }
  );
  if (!ok) return;

  try {
    const rawData =
      (await hydrateHostOpenAiPresetIfNeeded(target)) ||
      readHostOpenAiPreset(target) ||
      state.presetDraft?.data;
    if (rawData) {
      await uploadAutoBackupBeforeDelete('preset', target, rawData);
    }
    const deleted = await deleteHostOpenAiPreset(target, {
      fallbackPreset: isAct ? fallback : '',
    });
    if (!deleted) {
      notifyToast('error', `没能删除预设「${target}」，请刷新后重试`);
      return;
    }

    const nextTarget =
      getActiveOpenAiPresetName() ||
      state.hostPresetNames[0] ||
      fallback ||
      '';
    if (state.presetSourceType === 'host' && state.presetSourceKey === target) {
      state.presetSourceKey = nextTarget;
    }
    state.presetTargetName = nextTarget;
    state.presetNewNameDirty = false;
    state.manageSelectedPresetIds.clear();
    await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
    resetPresetDraftFromHost(true);
    notifyToast('success', `已删除预设「${target}」（已自动保存备份）`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `删除预设失败：${err?.message || err}`);
  }
}

async function handleDeleteCurrentHostWb() {
  const target = String(state.wbTargetName || '').trim();
  if (!target || target === '__NEW_BLANK__') return;

  const ok = await confirmUserAction(
    `删除世界书「${target}」？`,
    `将自动备份「<b>${escapeHtml(target)}</b>」并从酒馆世界书库中删除。确定继续吗？`,
    { intent: 'delete', okText: '确认删除', danger: true }
  );
  if (!ok) return;

  try {
    const rawData =
      (await readHostWorldbook(target).catch(() => null)) ||
      state.wbDraft?.data;
    if (rawData) {
      await uploadAutoBackupBeforeDelete('world', target, rawData);
    }
    const deleted = await deleteHostWorldbook(target);
    if (!deleted) {
      notifyToast('error', `没能删除世界书「${target}」，请刷新后重试`);
      return;
    }

    const nextTarget = state.hostWorldbookNames[0] || '__NEW_BLANK__';
    if (state.wbSourceType === 'host' && state.wbSourceKey === target) {
      state.wbSourceKey = state.hostWorldbookNames[0] || '';
    }
    state.wbTargetName = nextTarget;
    state.wbUserExplicitlyPickedBlank = nextTarget === '__NEW_BLANK__';
    state.wbNewNameDirty = false;
    state.manageSelectedWbUids.clear();
    await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
    resetWbDraftFromHost(true);
    notifyToast('success', `已删除世界书「${target}」（已自动保存备份）`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `删除世界书失败：${err?.message || err}`);
  }
}

function preparePresetModulesWithMacroMode(rawModules, srcData, targetData, macroMode = 'unwrap') {
  if (!Array.isArray(rawModules) || rawModules.length === 0 || !srcData) {
    return { finalModules: rawModules || [], unwrappedCount: 0, bundledChainCount: 0 };
  }
  const allSourcePromptItems = extractPresetInspectItems(srcData);
  const macroDiag = findMacroChainDiagnosisForInsert(
    rawModules,
    allSourcePromptItems,
    targetData
  );
  if (macroDiag.isolatedWrapperItems.length === 0) {
    return { finalModules: rawModules, unwrappedCount: 0, bundledChainCount: 0 };
  }

  if (macroMode === 'unwrap') {
    const isolatedIds = new Set(
      macroDiag.isolatedWrapperItems.map((x) => x.item?.identifier || x.identifier)
    );
    let unwrappedCount = 0;
    const finalModules = rawModules.map((m) => {
      if (!isolatedIds.has(m.identifier)) return m;
      unwrappedCount += 1;
      return {
        ...m,
        content: unwrapSetvarContent(m.content),
      };
    });
    return { finalModules, unwrappedCount, bundledChainCount: 0 };
  }

  if (macroMode === 'bundle_chain' && macroDiag.companionChainItems.length > 0) {
    const wantedIds = new Set(rawModules.map((m) => m.identifier));
    for (const c of macroDiag.companionChainItems) {
      wantedIds.add(c.identifier);
    }
    const orderedCombined = allSourcePromptItems.filter(
      (it) => !it.isPureMarker && wantedIds.has(it.identifier)
    );
    return {
      finalModules: orderedCombined.length > 0 ? orderedCombined : rawModules,
      unwrappedCount: 0,
      bundledChainCount: macroDiag.companionChainItems.length,
    };
  }

  return { finalModules: rawModules, unwrappedCount: 0, bundledChainCount: 0 };
}

function stageCheckedItemsIntoTargetPreset({ fromWorldbook = false } = {}) {
  resetPresetDraftFromHost(false);
  const srcData = !fromWorldbook ? getActivePresetSourceData() : null;
  const rawModules = fromWorldbook
    ? convertWorldbookEntriesToPresetModules(getCheckedWorldbookEntriesInOrder(), {
        positionMode: state.convToPresetPositionMode,
        customDepth: state.convToPresetDepth,
      })
    : getCheckedPresetModulesInOrder();

  const { finalModules: modules } = !fromWorldbook
    ? preparePresetModulesWithMacroMode(
        rawModules,
        srcData,
        state.presetDraft?.data,
        state.insertPickerMacroMode || 'unwrap'
      )
    : { finalModules: rawModules };

  const checkedRegexes = fromWorldbook ? [] : getCheckedPresetRegexesInOrder();
  const checkedScripts = fromWorldbook ? [] : getCheckedPresetScriptsInOrder();
  if (
    modules.length === 0 &&
    checkedRegexes.length === 0 &&
    checkedScripts.length === 0
  ) {
    return 0;
  }

  const sourceTitle = fromWorldbook
    ? getActiveWorldbookSourceTitle() || '世界书互转'
    : getActivePresetSourceTitle() || '外部预设';

  const created =
    modules.length > 0
      ? insertModulesIntoPresetDraft(modules, {
          sourceName: sourceTitle,
          sourceKind: fromWorldbook ? 'worldbook_convert' : 'preset',
          groupNameMap: !fromWorldbook
            ? resolvePromptGroupNameMapForPreset(srcData)
            : null,
          syncPromptGroups: Boolean(
            !fromWorldbook && state.insertPickerSyncPromptGroups
          ),
        })
      : [];

  const createdRx =
    checkedRegexes.length > 0
      ? insertRegexScriptsIntoPresetDraft(checkedRegexes, {
          sourceName: sourceTitle,
          sourceKind: 'preset_regex',
        })
      : [];

  const createdSc =
    checkedScripts.length > 0
      ? insertHelperScriptsIntoPresetDraft(checkedScripts, {
          sourceName: sourceTitle,
          sourceKind: 'preset_script',
          sourceVariables: extractPresetHelperVariablesObject(srcData),
          syncVariables: state.insertPickerSyncScriptVars,
        })
      : [];

  state.justInsertedPresetIds = new Set(created);
  ensureTargetGroupsExpandedForIds(created);
  state.justInsertedRegexIds = new Set(createdRx);
  state.justInsertedScriptIds = new Set(createdSc);
  state.pendingScrollToInserted =
    created.length + createdRx.length + createdSc.length > 0;
  state.mobilePane = 'right';

  if (fromWorldbook) state.selectedWbItemUids.clear();
  else {
    state.selectedPresetItemIds.clear();
    state.selectedPresetRegexIds.clear();
    state.selectedPresetScriptIds.clear();
  }

  return created.length + createdRx.length + createdSc.length;
}

function stageCheckedItemsIntoTargetWb({ fromPreset = false } = {}) {
  const entries = fromPreset
    ? convertPresetModulesToWorldbookEntries(getCheckedPresetModulesInOrder(), {
        triggerMode: state.convToWbTriggerMode,
        defaultKeyword: state.convToWbDefaultKey,
        positionMode: state.convToWbPositionMode,
        customDepth: state.convToWbDepth,
      })
    : getCheckedWorldbookEntriesInOrder();

  if (entries.length === 0) return { count: 0, skippedCount: 0, overwrittenCount: 0 };

  const sourceTitle = fromPreset
    ? `${getActivePresetSourceTitle() || '预设'} (预设转入)`
    : getActiveWorldbookSourceTitle() || '外部世界书';

  const res = insertEntriesIntoWbDraft(entries, {
    sourceName: sourceTitle,
    sourceKind: fromPreset ? 'preset_convert' : 'worldbook',
  });

  state.justInsertedWbUids = new Set(res.createdUids);
  state.pendingScrollToInserted = res.createdUids.length > 0;
  state.mobilePane = 'right';

  if (fromPreset) state.selectedPresetItemIds.clear();
  else state.selectedWbItemUids.clear();

  return {
    count: res.createdUids.length,
    skippedCount: res.skippedCount,
    overwrittenCount: res.overwrittenCount,
  };
}

function openOrExecuteInsertPositionPicker(pendingSpec) {
  state.insertPickerPending = pendingSpec;
  const pendingItems = getPendingItemsForInsertPicker();
  const isCheckedPresetFlow =
    isUsingPresetSource() && isUsingPresetTarget() && pendingSpec?.mode === 'checked';
  const checkedRegexes = isCheckedPresetFlow
    ? getCheckedPresetRegexesInOrder()
    : [];
  const checkedScripts = isCheckedPresetFlow
    ? getCheckedPresetScriptsInOrder()
    : [];

  // 若用户仅勾选了预设正则或预设脚本（未勾选提示词条目），无需询问提示词插入顺序，直接缝入 B 对应分区并自动定位
  if (
    pendingItems.length === 0 &&
    (checkedRegexes.length > 0 || checkedScripts.length > 0)
  ) {
    state.insertPickerPending = null;
    const srcData = getActivePresetSourceData();
    const sourceTitle = getActivePresetSourceTitle() || '外部预设';
    const createdRx =
      checkedRegexes.length > 0
        ? insertRegexScriptsIntoPresetDraft(checkedRegexes, {
            sourceName: sourceTitle,
            sourceKind: 'preset_regex',
          })
        : [];
    const createdSc =
      checkedScripts.length > 0
        ? insertHelperScriptsIntoPresetDraft(checkedScripts, {
            sourceName: sourceTitle,
            sourceKind: 'preset_script',
            sourceVariables: extractPresetHelperVariablesObject(srcData),
            syncVariables: state.insertPickerSyncScriptVars,
          })
        : [];
    state.selectedPresetRegexIds.clear();
    state.selectedPresetScriptIds.clear();
    state.justInsertedPresetIds.clear();
    state.justInsertedRegexIds = new Set(createdRx);
    state.justInsertedScriptIds = new Set(createdSc);
    state.mobilePane = 'right';
    state.pendingScrollToInserted = createdRx.length + createdSc.length > 0;
    renderWorkbenchModal();
    const parts = [];
    if (createdRx.length > 0) parts.push(`${createdRx.length} 条预设正则`);
    if (createdSc.length > 0) parts.push(`${createdSc.length} 条预设脚本`);
    if (parts.length > 0) {
      notifyToast('success', `已将 ${parts.join('、')} 放进 B`);
    }
    return;
  }

  if (pendingItems.length === 0) {
    state.insertPickerPending = null;
    notifyToast('warning', '请先勾选要放进 B 的条目、预设正则或预设脚本');
    return;
  }

  // 若目标 B 是空白世界书（当前没有任何条目可选前后），直接放进去并跳到 B
  if (!isUsingPresetTarget()) {
    resetWbDraftFromHost(false);
    const ordered = state.wbDraft
      ? extractWorldbookInspectItems(state.wbDraft.data, getWbViewUids(state.wbDraft))
      : [];
    if (ordered.length === 0) {
      executeInsertAtPickedPosition('__BOTTOM__', 'after');
      return;
    }
  }

  state.insertPickerOpen = true;
  state.insertPickerSearch = '';
  state.insertPickerMacroMode = 'unwrap';
  const initialCompanions = getPendingCompanionRegexesForInsertPicker(pendingItems);
  state.insertPickerSelectedRegexIds = new Set(initialCompanions.map((r) => r.id));
  state.insertPickerSelectedScriptIds = new Set(
    isUsingPresetSource() && isUsingPresetTarget()
      ? getCheckedPresetScriptsInOrder().map((s) => s.id)
      : []
  );
  renderWorkbenchModal();
}

function executeInsertAtPickedPosition(targetVal, posVal) {
  const pendingItems = getPendingItemsForInsertPicker();
  if (pendingItems.length === 0) {
    state.insertPickerOpen = false;
    state.insertPickerPending = null;
    renderWorkbenchModal();
    return;
  }

  const usingPresetSrc = isUsingPresetSource();
  const usingPresetTgt = isUsingPresetTarget();
  const pendingMode = state.insertPickerPending?.mode || 'checked';
  let posDesc = '';
  let insertedCount = 0;
  let insertedRegexCount = 0;
  let insertedScriptCount = 0;
  let unwrappedMacroCount = 0;

  if (usingPresetTgt) {
    resetPresetDraftFromHost(false);
    const srcData = usingPresetSrc ? getActivePresetSourceData() : null;
    const orderedBefore = state.presetDraft
      ? extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder)
      : [];
    const anchorItem = orderedBefore.find((x) => x.identifier === targetVal);
    if (targetVal === '__TOP__') posDesc = '列表最顶部';
    else if (targetVal === '__BOTTOM__') posDesc = '列表最末尾';
    else {
      const title = anchorItem ? anchorItem.slotLabel || anchorItem.name : targetVal;
      posDesc = `在「${title}」${posVal === 'before' ? '之前' : '之后'}`;
    }

    state.presetAnchorTargetId = targetVal || 'chatHistory';
    state.presetAnchorPos = posVal === 'after' ? 'after' : 'before';

    let modules = [];
    if (usingPresetSrc) {
      const prep = preparePresetModulesWithMacroMode(
        pendingItems,
        srcData,
        state.presetDraft?.data,
        state.insertPickerMacroMode || 'unwrap'
      );
      modules = prep.finalModules;
      unwrappedMacroCount = prep.unwrappedCount;
    } else {
      modules = convertWorldbookEntriesToPresetModules(pendingItems, {
        positionMode: state.convToPresetPositionMode,
        customDepth: state.convToPresetDepth,
      });
    }

    const sourceTitle = usingPresetSrc
      ? getActivePresetSourceTitle() || '外部预设'
      : getActiveWorldbookSourceTitle() || '世界书互转';

    const createdIds = insertModulesIntoPresetDraft(modules, {
      sourceName: sourceTitle,
      sourceKind: usingPresetSrc ? 'preset' : 'worldbook_convert',
      groupNameMap: usingPresetSrc ? resolvePromptGroupNameMapForPreset(srcData) : null,
      syncPromptGroups: Boolean(usingPresetSrc && state.insertPickerSyncPromptGroups),
    });
    insertedCount = createdIds.length;
    state.justInsertedPresetIds = new Set(createdIds);
    ensureTargetGroupsExpandedForIds(createdIds);

    // 按用户在弹窗中具体勾选的预设正则列表逐条缝入目标预设 B
    const allSourceRegexes = usingPresetSrc
      ? extractPresetRegexInspectItems(srcData)
      : [];
    const chosenRegexes = allSourceRegexes.filter((r) =>
      state.insertPickerSelectedRegexIds.has(r.id)
    );
    if (chosenRegexes.length > 0) {
      const createdRxIds = insertRegexScriptsIntoPresetDraft(chosenRegexes, {
        sourceName: sourceTitle,
        sourceKind: 'preset_regex',
      });
      insertedRegexCount = createdRxIds.length;
      state.justInsertedRegexIds = new Set(createdRxIds);
    } else {
      state.justInsertedRegexIds.clear();
    }

    // 按用户在弹窗中勾选的预设绑定脚本缝入目标预设 B
    const allSourceScripts = usingPresetSrc
      ? extractPresetHelperScriptInspectItems(srcData)
      : [];
    const chosenScripts = allSourceScripts.filter((s) =>
      state.insertPickerSelectedScriptIds.has(s.id)
    );
    if (chosenScripts.length > 0) {
      const createdScIds = insertHelperScriptsIntoPresetDraft(chosenScripts, {
        sourceName: sourceTitle,
        sourceKind: 'preset_script',
        sourceVariables: extractPresetHelperVariablesObject(srcData),
        syncVariables: state.insertPickerSyncScriptVars,
      });
      insertedScriptCount = createdScIds.length;
      state.justInsertedScriptIds = new Set(createdScIds);
    } else {
      state.justInsertedScriptIds.clear();
    }
  } else {
    resetWbDraftFromHost(false);
    const orderedBefore = state.wbDraft
      ? extractWorldbookInspectItems(state.wbDraft.data, getWbViewUids(state.wbDraft))
      : [];
    if (orderedBefore.length === 0) {
      posDesc = '空白世界书起始处';
      state.wbAnchorTargetUid = '__BOTTOM__';
      state.wbAnchorPos = 'after';
    } else if (targetVal === '__TOP__') {
      posDesc = '列表最顶部';
      state.wbAnchorTargetUid = '__TOP__';
      state.wbAnchorPos = 'before';
    } else if (targetVal === '__BOTTOM__') {
      posDesc = '列表最末尾';
      state.wbAnchorTargetUid = '__BOTTOM__';
      state.wbAnchorPos = 'after';
    } else {
      const numUid = Number(targetVal);
      const anchorItem = orderedBefore.find((x) => x.uid === numUid);
      const title = anchorItem ? anchorItem.title : `#${targetVal}`;
      posDesc = `在「${title}」${posVal === 'before' ? '之前' : '之后'}`;
      state.wbAnchorTargetUid = Number.isInteger(numUid) ? numUid : '__BOTTOM__';
      state.wbAnchorPos = posVal === 'before' ? 'before' : 'after';
    }

    const srcData = usingPresetSrc ? getActivePresetSourceData() : null;
    const preparedItems = usingPresetSrc
      ? preparePresetModulesWithMacroMode(pendingItems, srcData, null, 'unwrap')
          .finalModules
      : pendingItems;

    const entries = !usingPresetSrc
      ? preparedItems
      : convertPresetModulesToWorldbookEntries(preparedItems, {
          triggerMode: state.convToWbTriggerMode,
          defaultKeyword: state.convToWbDefaultKey,
          positionMode: state.convToWbPositionMode,
          customDepth: state.convToWbDepth,
        });
    const sourceTitle = !usingPresetSrc
      ? getActiveWorldbookSourceTitle() || '外部世界书'
      : `${getActivePresetSourceTitle() || '预设'} (预设转入)`;

    const res = insertEntriesIntoWbDraft(entries, {
      sourceName: sourceTitle,
      sourceKind: !usingPresetSrc ? 'worldbook' : 'preset_convert',
    });
    insertedCount = res.createdUids.length;
    state.justInsertedWbUids = new Set(res.createdUids);
  }

  if (pendingMode === 'checked') {
    if (usingPresetSrc) {
      state.selectedPresetItemIds.clear();
      for (const rxId of state.insertPickerSelectedRegexIds) {
        state.selectedPresetRegexIds.delete(rxId);
      }
      for (const scId of state.insertPickerSelectedScriptIds) {
        state.selectedPresetScriptIds.delete(scId);
      }
    } else {
      state.selectedWbItemUids.clear();
    }
  } else if (pendingMode === 'single') {
    if (usingPresetSrc && state.insertPickerPending?.itemId) {
      state.selectedPresetItemIds.delete(state.insertPickerPending.itemId);
    } else if (!usingPresetSrc && Number.isInteger(state.insertPickerPending?.uid)) {
      state.selectedWbItemUids.delete(state.insertPickerPending.uid);
    }
  } else if (pendingMode === 'group' && Array.isArray(state.insertPickerPending?.itemIds)) {
    for (const gid of state.insertPickerPending.itemIds) {
      state.selectedPresetItemIds.delete(gid);
    }
  }

  state.insertPickerOpen = false;
  state.insertPickerPending = null;
  state.mobilePane = 'right';
  state.pendingScrollToInserted =
    insertedCount + insertedRegexCount + insertedScriptCount > 0;
  renderWorkbenchModal();

  if (insertedCount > 0 || insertedRegexCount > 0 || insertedScriptCount > 0) {
    const extraParts = [];
    if (unwrappedMacroCount > 0) extraParts.push(`已自动剥壳 ${unwrappedMacroCount} 条`);
    if (insertedRegexCount > 0) extraParts.push(`含 ${insertedRegexCount} 条预设正则`);
    if (insertedScriptCount > 0) extraParts.push(`含 ${insertedScriptCount} 条预设脚本`);
    const extraSuffix = extraParts.length > 0 ? `，${extraParts.join('、')}` : '';
    notifyToast('success', `已放进 B：${posDesc}（共 ${insertedCount} 项${extraSuffix}）`);
  }
}

function mergeStitchedDraftOntoLatestBase(latestBase, draft) {
  if (!latestBase) {
    return ensureValidOpenAiPresetStructure(deepClone(draft.data));
  }
  // merged 已深拷贝，来自这份副本的条目可直接复用。
  const merged = ensureValidOpenAiPresetStructure(deepClone(latestBase));

  // 1) 三路合并 prompts：未在缝合台中修改过的原条目一律保留宿主最新正文（含用户在酒馆面板刚改过并保存的人称/文风正文）
  const snapPromptsMap = new Map(
    (draft.baseSnapshot?.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );
  const livePromptsMap = new Map(
    (merged.prompts || []).map((p) => [String(p?.identifier || ''), p])
  );
  const draftPromptIds = new Set();

  const finalPrompts = (draft.data?.prompts || []).map((dp) => {
    const id = String(dp?.identifier || '');
    if (id) draftPromptIds.add(id);
    if (draft.stagedMeta?.has(id)) return deepClone(dp);
    const snapP = snapPromptsMap.get(id);
    const liveP = livePromptsMap.get(id);
    if (snapP && liveP && JSON.stringify(dp) === JSON.stringify(snapP)) {
      return liveP;
    }
    return deepClone(dp);
  });
  for (const [id, liveP] of livePromptsMap.entries()) {
    if (id && !draftPromptIds.has(id) && !snapPromptsMap.has(id)) {
      finalPrompts.push(liveP);
    }
  }
  merged.prompts = finalPrompts;

  // 2) 三路合并 prompt_order（核心：保护用户在酒馆里已打开/关闭的所有条目开关，如第二人称→第三人称切换！）
  const snapPrimary = getPrimaryOrderListFromPreset(draft.baseSnapshot) || [];
  const draftPrimary = getPrimaryOrderListFromPreset(draft.data) || [];
  const livePrimary = getPrimaryOrderListFromPreset(merged) || [];

  const snapEnabledMap = new Map(
    snapPrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );
  const draftEnabledMap = new Map(
    draftPrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );
  const liveEnabledMap = new Map(
    livePrimary.map((o) => [String(o?.identifier || ''), Boolean(o?.enabled)])
  );

  const resolveItemEnabled = (id, fallbackEnabled) => {
    if (!id) return Boolean(fallbackEnabled);
    if (draft.stagedMeta?.has(id)) {
      return draftEnabledMap.has(id) ? draftEnabledMap.get(id) : Boolean(fallbackEnabled);
    }
    const hasSnap = snapEnabledMap.has(id);
    const hasDraft = draftEnabledMap.has(id);
    // 只有当用户在缝合台内主动拨动过该条目开关（draft !== snap）时才采用 draft 值；否则一律保留宿主最新 live 开关！
    if (hasSnap && hasDraft && draftEnabledMap.get(id) !== snapEnabledMap.get(id)) {
      return draftEnabledMap.get(id);
    }
    if (liveEnabledMap.has(id)) {
      return liveEnabledMap.get(id);
    }
    return hasDraft ? draftEnabledMap.get(id) : Boolean(fallbackEnabled);
  };

  const baseOrderBuckets = deepClone(draft.data?.prompt_order || merged.prompt_order || []);
  for (const bucket of baseOrderBuckets) {
    if (!Array.isArray(bucket?.order)) continue;
    bucket.order = bucket.order.map((item) => {
      const id = String(item?.identifier || '');
      return {
        ...item,
        enabled: resolveItemEnabled(id, item?.enabled),
      };
    });
  }
  merged.prompt_order = baseOrderBuckets;

  // 3) 三路合并 extensions.regex_scripts（保留用户在酒馆正则面板开关过的预设绑定正则状态）
  const snapRxMap = new Map(
    (draft.baseSnapshot?.extensions?.regex_scripts || []).map((r) => [String(r?.id || ''), r])
  );
  const liveRxMap = new Map(
    (merged.extensions?.regex_scripts || []).map((r) => [String(r?.id || ''), r])
  );
  const draftRxList = draft.data?.extensions?.regex_scripts;
  let finalRxList = [];
  if (Array.isArray(draftRxList)) {
    const seenRxIds = new Set();
    finalRxList = draftRxList.map((dr) => {
      const rxId = String(dr?.id || '');
      if (rxId) seenRxIds.add(rxId);
      if (draft.stagedRegexMeta?.has(rxId)) return deepClone(dr);
      const snapR = snapRxMap.get(rxId);
      const liveR = liveRxMap.get(rxId);
      if (snapR && liveR && JSON.stringify(dr) === JSON.stringify(snapR)) {
        return liveR;
      }
      return deepClone(dr);
    });
    for (const [rxId, liveR] of liveRxMap.entries()) {
      if (rxId && !seenRxIds.has(rxId) && !snapRxMap.has(rxId)) {
        finalRxList.push(liveR);
      }
    }
  } else {
    finalRxList = merged.extensions?.regex_scripts || [];
  }

  const nextExtensions = {
    ...(merged.extensions || {}),
    ...(draft.data?.extensions || {}),
    regex_scripts: finalRxList,
  };

  // 4) 三路合并 extensions.tavern_helper（保留预设切换器脚本写入的最新 preset variables 与脚本开关）
  if (draft.data?.extensions && !Object.hasOwn(draft.data.extensions, 'tavern_helper')) {
    if (draft.baseSnapshot?.extensions && Object.hasOwn(draft.baseSnapshot.extensions, 'tavern_helper')) {
      delete nextExtensions.tavern_helper;
    } else if (merged.extensions?.tavern_helper !== undefined) {
      nextExtensions.tavern_helper = merged.extensions.tavern_helper;
    } else {
      delete nextExtensions.tavern_helper;
    }
  } else if (draft.data?.extensions?.tavern_helper !== undefined) {
    const snapTh = extractRawTavernHelperContainer(draft.baseSnapshot);
    const draftTh = extractRawTavernHelperContainer(draft.data);
    const liveTh = extractRawTavernHelperContainer(merged);

    const snapScMap = new Map((snapTh.scripts || []).map((s) => [String(s?.id || ''), s]));
    const liveScMap = new Map((liveTh.scripts || []).map((s) => [String(s?.id || ''), s]));
    const seenScIds = new Set();
    const mergedScripts = (draftTh.scripts || []).map((ds) => {
      const scId = String(ds?.id || '');
      if (scId) seenScIds.add(scId);
      if (draft.stagedScriptMeta?.has(scId)) return deepClone(ds);
      const snapS = snapScMap.get(scId);
      const liveS = liveScMap.get(scId);
      if (snapS && liveS && JSON.stringify(ds) === JSON.stringify(snapS)) {
        return deepClone(liveS);
      }
      return deepClone(ds);
    });
    for (const [scId, liveS] of liveScMap.entries()) {
      if (scId && !seenScIds.has(scId) && !snapScMap.has(scId)) {
        mergedScripts.push(deepClone(liveS));
      }
    }

    const mergedVars = {
      ...deepClone(draftTh.variables || {}),
      ...deepClone(liveTh.variables || {}),
    };
    for (const [vk, dv] of Object.entries(draftTh.variables || {})) {
      const sv = snapTh.variables?.[vk];
      if (sv === undefined || JSON.stringify(dv) !== JSON.stringify(sv)) {
        mergedVars[vk] = deepClone(dv);
      }
    }

    writeBackTavernHelperContainer(nextExtensions, {
      scripts: mergedScripts,
      variables: mergedVars,
      baseContainer: liveTh.present ? liveTh : draftTh,
    });
  }

  if (draft.data?.extensions && !Object.hasOwn(draft.data.extensions, 'baibaiToolkit')) {
    if (draft.baseSnapshot?.extensions && Object.hasOwn(draft.baseSnapshot.extensions, 'baibaiToolkit')) {
      delete nextExtensions.baibaiToolkit;
    }
  } else if (draft.data?.extensions?.baibaiToolkit !== undefined) {
    nextExtensions.baibaiToolkit = deepClone(draft.data.extensions.baibaiToolkit);
  }
  if (draft.data?.extensions?.luker !== undefined) {
    nextExtensions.luker = deepClone(draft.data.extensions.luker);
  }

  merged.extensions = nextExtensions;
  return ensureValidOpenAiPresetStructure(merged);
}

async function resolveFreshBasePresetBeforeSave(basePresetName, draft) {
  const cleanTarget = String(basePresetName || '').trim();
  if (!cleanTarget) return null;

  const livePanelPreset = readLivePanelOpenAiPresetIfActive(cleanTarget);
  if (livePanelPreset) return livePanelPreset;

  const hydratedFresh = await hydrateHostOpenAiPresetIfNeeded(cleanTarget, {
    forceBackendRefresh: true,
  });
  if (hydratedFresh) {
    return deepClone(hydratedFresh);
  }

  return (
    readHostOpenAiPreset(cleanTarget) ||
    (draft?.baseSnapshot ? deepClone(draft.baseSnapshot) : null)
  );
}

async function commitPresetDraftSave({
  fromWorldbook = false,
  downloadOnly = false,
  explicitSaveMode = '',
} = {}) {
  resetPresetDraftFromHost(false);
  if (!state.presetDraft) {
    notifyToast('error', '未找到可用的目标预设底板');
    return;
  }

  // 双栏缝合模式下：若用户左侧勾了条目但没先点「插入此处」，直接按当前锚点自动插入再保存；单独管理模式下仅保存当前管理改动
  const autoInserted =
    state.workspaceView === 'manage'
      ? 0
      : stageCheckedItemsIntoTargetPreset({ fromWorldbook });
  if (!downloadOnly && !state.presetDraft.dirty && autoInserted === 0) {
    notifyToast(
      'warning',
      state.workspaceView === 'manage'
        ? '当前预设暂无改动，请先调整顺序、开关或内容后再保存'
        : '请先从左侧勾选或插入条目，或在右侧调整顺序后再保存'
    );
    return;
  }

  const saveMode = explicitSaveMode || state.presetSaveMode || 'overwrite';
  const prevBaseName = state.presetTargetName;
  const desiredName =
    saveMode === 'save_as'
      ? sanitizeFileStem(state.presetNewName, `${prevBaseName}_缝合`)
      : prevBaseName;

  if (downloadOnly) {
    const draft = state.presetDraft;
    const liveBase = (await resolveFreshBasePresetBeforeSave(prevBaseName, draft)) || draft.baseSnapshot;
    if (state.presetDraft !== draft || state.presetTargetName !== prevBaseName) return;
    const { proxy_password, custom_include_headers, ...exportPayload } = mergeStitchedDraftOntoLatestBase(liveBase, draft);
    await exportDraftJson(desiredName, exportPayload);
    renderWorkbenchModal();
    return;
  }

  if (!downloadOnly && (state.isSavingPreset || switchingManagedPreset)) return;
  if (!downloadOnly) {
    state.isSavingPreset = true;
    const modal = document.getElementById('stm_ps_workbench_modal');
    modal?.querySelectorAll('[data-manage-save]').forEach((btn) => {
      btn.disabled = true;
      const span = btn.querySelector('span');
      if (span && span.textContent === '保存') span.textContent = '保存中…';
    });
  }

  const submitted = state.presetDraft;
  const sameDraft = () => state.presetDraft === submitted && state.presetTargetName === prevBaseName;
  try {
    assertPresetTarget(prevBaseName, submitted.targetRef);
    // 1) 获取目标原预设 B 的最新实时状态（包含已开/已关的人称与文风条目开关、已改动的提示词与采样滑块）
    const latestBase = await resolveFreshBasePresetBeforeSave(
      prevBaseName,
      state.presetDraft
    );

    if (!sameDraft()) return;
    // 若选择「另存为新预设」，先静默把原预设 B 的实时面板改动落盘（不触发多余 UI change 竞态）
    if (
      saveMode === 'save_as' &&
      latestBase &&
      prevBaseName &&
      prevBaseName.toLowerCase() !== desiredName.toLowerCase()
    ) {
      await saveHostOpenAiPreset(prevBaseName, latestBase, {
        switchActive: false,
        silentDiskAndMemoryOnly: true, expectedTarget: submitted.targetRef,
      });
    }

    if (!sameDraft()) return;
    const revision = JSON.stringify(submitted.data);
    // 2) 三路合并缝合项与原预设最新开关/正文/变量后，执行单次干净保存
    const finalPayload = mergeStitchedDraftOntoLatestBase(
      latestBase,
      state.presetDraft
    );

    const savedName = await saveHostOpenAiPreset(desiredName, finalPayload, {
      switchActive: state.presetSwitchActiveAfterSave,
      activeEditBase: saveMode === 'overwrite' && state.workspaceView === 'manage' && !submitted.targetRef
        ? latestBase : null,
      expectedTarget: desiredName === prevBaseName ? submitted.targetRef : null,
    });
    if (!sameDraft()) return;
    if (JSON.stringify(submitted.data) !== revision) {
      submitted.dirty = true;
      notifyToast('info', '上一版已保存，后续编辑仍在草稿中，请再次保存。');
      return;
    }

    if (
      state.presetDraft.stagedMeta.size > 0 ||
      (state.presetDraft.stagedRegexMeta && state.presetDraft.stagedRegexMeta.size > 0) ||
      (state.presetDraft.stagedScriptMeta && state.presetDraft.stagedScriptMeta.size > 0)
    ) {
      commitStagedPresetLedgerBatches({
        basePresetName: prevBaseName,
        savedPresetName: savedName,
        stagedMeta: state.presetDraft.stagedMeta,
        stagedRegexMeta: state.presetDraft.stagedRegexMeta,
        stagedScriptMeta: state.presetDraft.stagedScriptMeta,
        finalPresetData: finalPayload,
      });
    }

    state.presetTargetName = savedName;
    state.presetNewNameDirty = false;
    state.justInsertedPresetIds.clear();
    state.justInsertedRegexIds.clear();
    state.justInsertedScriptIds.clear();
    resetPresetDraftFromHost(true);
    notifyToast(
      'success',
      saveMode === 'save_as'
        ? `已另存为「${savedName}」`
        : `已保存「${savedName}」`
    );
    requestAnimationFrame(() => {
      renderWorkbenchModal();
    });
  } catch (err) {
    notifyToast('error', `保存预设失败：${err?.message || err}`);
  } finally {
    state.isSavingPreset = false;
    if (state.presetDraft?.dirty && state.modalOpen) renderWorkbenchModal();
  }
}

async function commitWbDraftSave(options) {
  if (state.isSavingWb) return;
  state.isSavingWb = true;
  try {
    await performWbDraftSave(options);
  } finally {
    state.isSavingWb = false;
    if (state.modalOpen) renderWorkbenchModal();
  }
}

async function performWbDraftSave({
  fromPreset = false,
  downloadOnly = false,
  explicitSaveMode = '',
} = {}) {
  resetWbDraftFromHost(false);
  if (!state.wbDraft) return;

  const autoRes =
    state.workspaceView === 'manage'
      ? { count: 0 }
      : stageCheckedItemsIntoTargetWb({ fromPreset });
  if (!downloadOnly && !state.wbDraft.dirty && autoRes.count === 0) {
    notifyToast(
      'warning',
      state.workspaceView === 'manage'
        ? '当前世界书暂无改动，请先调整顺序、Order 权重或内容后再保存'
        : '请先从左侧勾选或插入条目，或在右侧调整后再保存'
    );
    return;
  }

  const isBlankBase = state.wbTargetName === '__NEW_BLANK__';
  const saveMode = explicitSaveMode || state.wbSaveMode || 'overwrite';
  const saveAs = isBlankBase || saveMode === 'save_as';
  const desiredName = saveAs
    ? sanitizeFileStem(state.wbNewName, '缝合世界书')
    : state.wbTargetName;

  const submitted = state.wbDraft;
  // 保存前先拉取宿主该世界书的最新条目并与当前草稿三路对齐，防止把用户在酒馆/TRT 原生世界书页面刚加的新条目覆盖丢失
  if (!isBlankBase && state.wbTargetName) {
    try {
      await readHostWorldbook(state.wbTargetName, { forceRefresh: true });
      if (state.wbDraft !== submitted) return;
      reconcileWbDraftWithLiveHost();
    } catch (_e) {}
  }
  if (state.wbDraft !== submitted) return;

  syncWbDraftDisplayIndexFromUidOrder();
  const finalWorld = ensureValidWorldbookObject(deepClone(state.wbDraft.data));

  if (downloadOnly) {
    await exportDraftJson(desiredName, finalWorld);
    return;
  }

  try {
    const prevBase = state.wbTargetName;
    const revision = JSON.stringify([submitted.data, submitted.uidOrder]);
    const savedBookName = await saveHostWorldbook(desiredName, finalWorld, { prepared: true });
    if (state.wbDraft !== submitted || state.wbTargetName !== prevBase) return;
    if (revision !== JSON.stringify([submitted.data, submitted.uidOrder])) {
      submitted.dirty = true;
      notifyToast('info', '上一版世界书已保存，后续编辑仍在草稿中。');
      return;
    }
    if (state.wbDraft.stagedMeta.size > 0) {
      commitStagedWbLedgerBatches({
        baseBookName: prevBase,
        savedBookName: desiredName,
        stagedMeta: state.wbDraft.stagedMeta,
        finalWorldData: finalWorld,
      });
    }

    state.wbTargetName = savedBookName;
    state.wbNewNameDirty = false;
    state.justInsertedWbUids.clear();
    resetWbDraftFromHost(true);
    notifyToast(
      'success',
      saveAs
        ? `已另存为新世界书「${savedBookName}」`
        : `已保存到世界书「${savedBookName}」（可随时在上方点「拆回」撤回）`
    );
  } catch (err) {
    notifyToast('error', `保存世界书失败：${err?.message || err}`);
  }
}

async function handleUnstitchPresetBatch(batchId) {
  const targetName = state.presetTargetName;
  const batches = getPresetBatches(targetName);
  const batch = batches.find((b) => b.batchId === batchId);
  if (!batch) return;

  const curPreset = readHostOpenAiPreset(targetName) || state.presetDraft?.data;
  if (!curPreset) return;

  const { nextPreset, removedCount } = unstitchBatchFromPresetData(
    curPreset,
    batch.itemIds,
    batch.regexIds || [],
    batch.scriptIds || [],
    batch.addedVarKeys || []
  );
  try {
    const isActive = getActiveOpenAiPresetName() === targetName;
    await saveHostOpenAiPreset(targetName, nextPreset, { switchActive: isActive });
    state.loadedHostPresets.set(targetName, deepClone(nextPreset));
    removePresetBatchRecord(targetName, batchId);

    // 同步从当前草稿移除该批次条目、预设正则与预设脚本，同时保留当前未保存的其它新插入条目
    if (state.presetDraft && state.presetDraft.baseName === targetName) {
      for (const id of batch.itemIds || []) {
        deletePresetDraftEntry(id);
        state.justInsertedPresetIds.delete(id);
      }
      for (const rxId of batch.regexIds || []) {
        deletePresetDraftRegex(rxId);
        state.justInsertedRegexIds.delete(rxId);
      }
      for (const scId of batch.scriptIds || []) {
        deletePresetDraftScript(scId);
        state.justInsertedScriptIds.delete(scId);
      }
      state.presetDraft.dirty =
        state.presetDraft.stagedMeta.size > 0 ||
        (state.presetDraft.stagedRegexMeta?.size || 0) > 0 ||
        (state.presetDraft.stagedScriptMeta?.size || 0) > 0;
    } else {
      resetPresetDraftFromHost(true);
    }

    const totalBatchItems =
      (batch.itemIds?.length || 0) +
      (batch.regexIds?.length || 0) +
      (batch.scriptIds?.length || 0);
    notifyToast('success', `已从「${targetName}」拆回 ${removedCount || totalBatchItems} 项`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `拆回失败：${err?.message || err}`);
  }
}

async function handleUnstitchWorldbookBatch(batchId) {
  const bookName = state.wbTargetName;
  if (!bookName || bookName === '__NEW_BLANK__') return;
  const batches = getWorldbookBatches(bookName);
  const batch = batches.find((b) => b.batchId === batchId);
  if (!batch) return;

  try {
    const curWorld =
      (await readHostWorldbook(bookName, { forceRefresh: false })) || state.wbDraft?.data;
    const { nextWorld, removedCount } = unstitchBatchFromWorldbookData(
      curWorld,
      batch.uids,
      batchId
    );
    await saveHostWorldbook(bookName, nextWorld);
    state.loadedHostWorldbooks.set(bookName, deepClone(nextWorld));
    removeWorldbookBatchRecord(bookName, batchId);

    if (state.wbDraft && state.wbDraft.baseName === bookName) {
      for (const u of batch.uids || []) {
        deleteWbDraftEntry(u);
        state.justInsertedWbUids.delete(Number(u));
      }
      state.wbDraft.dirty = state.wbDraft.stagedMeta.size > 0;
    } else {
      resetWbDraftFromHost(true);
    }

    notifyToast('success', `已从「${bookName}」拆回 ${removedCount || batch.uids.length} 条设定`);
    renderWorkbenchModal();
  } catch (err) {
    notifyToast('error', `拆回失败：${err?.message || err}`);
  }
}

/* ============================================================================
 * 事件委托绑定（含点击行选锚点、单条秒插、HTML5 拖拽排序、行内微调）
 * ========================================================================== */

function commitRowJumpFromInput(inputEl) {
  if (!inputEl) return;
  const kind = inputEl.getAttribute('data-row-jump-kind');
  const rawVal = String(inputEl.value ?? '').trim();
  const parsed = Number(rawVal);
  if (!rawVal || !Number.isFinite(parsed)) {
    renderWorkbenchModal();
    return;
  }
  const desiredRow = Math.max(1, Math.trunc(parsed));

  if (kind === 'preset') {
    const id = inputEl.getAttribute('data-item-id');
    if (!id || !state.presetDraft) return;
    const beforeList = extractPresetInspectItems(state.presetDraft.data).filter(
      (x) => x.inOrder
    );
    const curIdx = beforeList.findIndex((x) => x.identifier === id);
    const clampedTarget = Math.min(Math.max(1, beforeList.length), desiredRow);
    if (curIdx < 0 || curIdx + 1 === clampedTarget) {
      inputEl.value = String(curIdx >= 0 ? curIdx + 1 : 1);
      return;
    }
    movePresetDraftItemsToRow([id], clampedTarget);
    state.justInsertedPresetIds = new Set([id]);
    ensureTargetGroupsExpandedForIds([id]);
    state.pendingScrollToInserted = true;
    renderWorkbenchModal();
    notifyToast('success', `已移至第 ${clampedTarget} 行`);
    return;
  }

  if (kind === 'wb') {
    const uid = Number(inputEl.getAttribute('data-uid'));
    if (!Number.isInteger(uid) || !state.wbDraft) return;
    const total = state.wbDraft.uidOrder.length;
    const curIdx = getWbViewUids(state.wbDraft).indexOf(uid);
    const clampedTarget = Math.min(Math.max(1, total), desiredRow);
    if (curIdx < 0 || curIdx + 1 === clampedTarget) {
      inputEl.value = String(curIdx >= 0 ? curIdx + 1 : 1);
      return;
    }
    moveWbDraftItemsToRow([uid], clampedTarget);
    state.justInsertedWbUids = new Set([uid]);
    state.pendingScrollToInserted = true;
    renderWorkbenchModal();
    notifyToast('success', `已移至第 ${clampedTarget} 行`);
  }
}

function commitWbOrderFromInput(inputEl) {
  if (!inputEl || !state.wbDraft) return;
  const uid = Number(inputEl.getAttribute('data-order-uid'));
  if (!Number.isInteger(uid)) return;
  const entry = state.wbDraft.data?.entries?.[String(uid)];
  if (!entry) return;
  const rawVal = String(inputEl.value ?? '').trim();
  const parsed = Number(rawVal);
  if (!rawVal || !Number.isFinite(parsed)) {
    inputEl.value = String(entry.order ?? 100);
    return;
  }
  const nextOrder = Math.trunc(parsed);
  if (Number(entry.order) === nextOrder) {
    inputEl.value = String(nextOrder);
    return;
  }
  updateSingleWbDraftEntryOrder(uid, nextOrder, { resortList: true });
  state.justInsertedWbUids = new Set([uid]);
  state.pendingScrollToInserted = true;
  renderWorkbenchModal();
  notifyToast('info', `已将 Order 设为 ${nextOrder} 并自动按顺序归位`);
}

function executeManageBatchMoveToRow(targetRowNum) {
  if (state.manageDomain === 'preset') {
    resetPresetDraftFromHost(false);
    if (!state.presetDraft || state.manageSelectedPresetIds.size === 0) return;
    const ordered = extractPresetInspectItems(state.presetDraft.data).filter(
      (x) => x.inOrder
    );
    const selectedInOrder = ordered
      .filter((x) => state.manageSelectedPresetIds.has(x.identifier))
      .map((x) => x.identifier);
    if (selectedInOrder.length === 0) return;
    const moved = movePresetDraftItemsToRow(selectedInOrder, targetRowNum);
    state.justInsertedPresetIds = new Set(moved);
    ensureTargetGroupsExpandedForIds(moved);
    state.pendingScrollToInserted = moved.length > 0;
    renderWorkbenchModal();
    const afterList = extractPresetInspectItems(state.presetDraft.data).filter(
      (x) => x.inOrder
    );
    const landRow = afterList.findIndex((x) => x.identifier === moved[0]) + 1;
    notifyToast('success', `已将 ${moved.length} 项批量移至第 ${landRow} 行起`);
    return;
  }

  resetWbDraftFromHost(false);
  if (!state.wbDraft || state.manageSelectedWbUids.size === 0) return;
  const selectedUids = state.wbDraft.uidOrder.filter((u) =>
    state.manageSelectedWbUids.has(u)
  );
  if (selectedUids.length === 0) return;
  const moved = moveWbDraftItemsToRow(selectedUids, targetRowNum);
  state.justInsertedWbUids = new Set(moved);
  state.pendingScrollToInserted = moved.length > 0;
  renderWorkbenchModal();
  const landRow = state.wbDraft.uidOrder.indexOf(moved[0]) + 1;
  notifyToast('success', `已将 ${moved.length} 条世界书批量移至第 ${landRow} 行起`);
}

function bindUniversalPointerDragEvents(modal) {
  const clearVisualDropClasses = () => {
    modal
      .querySelectorAll('.is-drop-before, .is-drop-after, .is-drop-into, .is-dragging, .is-drop-zone-active, .is-drop-over')
      .forEach((el) =>
        el.classList.remove('is-drop-before', 'is-drop-after', 'is-drop-into', 'is-dragging', 'is-drop-zone-active', 'is-drop-over')
      );
  };

  const positionGhostAt = (ghostEl, clientX, clientY) => {
    if (!ghostEl) return;
    const mRect = modal.getBoundingClientRect();
    const gx = Math.round(clientX - mRect.left + 14);
    const gy = Math.round(clientY - mRect.top - 14);
    ghostEl.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
  };

  const updateDropTargetAtPoint = (clientX, clientY) => {
    const pd = state.pointerDrag;
    if (!pd) return;
    positionGhostAt(pd.ghostEl, clientX, clientY);

    modal
      .querySelectorAll('.is-drop-before, .is-drop-after, .is-drop-into, .is-drop-over')
      .forEach((el) => el.classList.remove('is-drop-before', 'is-drop-after', 'is-drop-into', 'is-drop-over'));
    pd.dropTargetId = null;
    pd.dropGroupKey = null;
    pd.dropGroupPosition = null;
    if (pd.isSourceStitch) {
      pd.dropInTarget = false;
    }

    const hitEl = document.elementFromPoint(clientX, clientY);
    if (!hitEl) return;

    if (pd.isSourceStitch) {
      const rightCol = modal.querySelector('.st-ps-col-right');
      const targetList = pd.listEl;
      if (!rightCol || !targetList) return;
      const rRect = rightCol.getBoundingClientRect();
      const inRightCol =
        rightCol.contains(hitEl) ||
        (clientX >= rRect.left && clientX <= rRect.right && clientY >= rRect.top && clientY <= rRect.bottom);
      if (!inRightCol) return;

      pd.dropInTarget = true;
      targetList.classList.add('is-drop-over');

      const candRow = hitEl.closest(`[data-drag-kind="${pd.targetKind}"]`);
      if (candRow && targetList.contains(candRow)) {
        const candId =
          pd.targetKind === 'preset'
            ? candRow.getAttribute('data-target-preset-id')
            : Number(candRow.getAttribute('data-target-wb-uid'));
        if (candId !== null && candId !== '' && !Number.isNaN(candId)) {
          const rect = candRow.getBoundingClientRect();
          const isAfter = clientY > rect.top + rect.height / 2;
          candRow.classList.toggle('is-drop-before', !isAfter);
          candRow.classList.toggle('is-drop-after', isAfter);
          pd.dropTargetId = candId;
          pd.dropPos = isAfter ? 'after' : 'before';
          return;
        }
      }

      if (pd.targetKind === 'preset' && pd.targetGroupMap) {
        const grpEl = hitEl.closest('.st-ps-flat-group[data-target-group-key]');
        if (grpEl && targetList.contains(grpEl)) {
          const grpKey = grpEl.getAttribute('data-target-group-key');
          const grp = grpKey ? pd.targetGroupMap.get(grpKey) : null;
          if (grp?.items?.length) {
            const rect = grpEl.getBoundingClientRect();
            const isAfter = clientY > rect.top + rect.height / 2;
            grpEl.classList.toggle('is-drop-before', !isAfter);
            grpEl.classList.toggle('is-drop-after', isAfter);
            pd.dropTargetId = isAfter
              ? grp.items[grp.items.length - 1].identifier
              : grp.items[0].identifier;
            pd.dropPos = isAfter ? 'after' : 'before';
            return;
          }
        }
      }

      const firstRow = targetList.querySelector(`[data-drag-kind="${pd.targetKind}"]`);
      if (firstRow) {
        const firstRect = firstRow.getBoundingClientRect();
        if (clientY < firstRect.top) {
          pd.dropTargetId = '__TOP__';
          pd.dropPos = 'before';
          return;
        }
      }
      pd.dropTargetId = '__BOTTOM__';
      pd.dropPos = 'after';
      return;
    }
    if (pd.presetGroupDrag) {
      let block = hitEl.closest('[data-preset-group-block]');
      let row = block || hitEl.closest('[data-drag-kind="preset"]');
      // A narrow gap between collapsed cards is also a valid drop position.
      if (!row && pd.listEl?.contains(hitEl)) {
        let nearest = 13;
        for (const child of pd.listEl.children) {
          if (!child.matches('[data-preset-group-block], [data-drag-kind="preset"]')) continue;
          const rect = child.getBoundingClientRect();
          const distance = Math.min(Math.abs(clientY - rect.top), Math.abs(clientY - rect.bottom));
          if (clientX >= rect.left && clientX <= rect.right && distance < nearest) {
            nearest = distance;
            row = child;
          }
        }
        if (row?.hasAttribute('data-preset-group-block')) block = row;
      }
      if (!row || row.closest('.st-ps-list') !== pd.listEl) return;
      // Reject rows inside a group card that is not a drop block.
      if (!block && row.closest('.st-ps-group-card, .st-ps-flat-group')) return;
      const target = block ? pd.presetGroupDrag.blocks.get(block.dataset.presetGroupBlock) : null;
      const ids = block ? target?.items.map((item) => item.identifier) : [row.dataset.targetPresetId];
      if (!ids?.length || ids.some((id) => !id || pd.movingSet.has(id))) return;
      const rect = row.getBoundingClientRect();
      const isAfter = clientY > rect.top + rect.height / 2;
      row.classList.add(isAfter ? 'is-drop-after' : 'is-drop-before');
      pd.dropTargetId = ids;
      pd.dropPos = isAfter ? 'after' : 'before';
      return;
    }
    if (pd.itemGroupTargets) {
      const block = hitEl.closest('[data-preset-group-block]');
      const header = hitEl.closest('.st-ps-group-head, .st-ps-flat-group-row');
      const key = block?.dataset.presetGroupBlock;
      const target = key && pd.itemGroupTargets.get(key);
      if (target && block.closest('.st-ps-list') === pd.listEl &&
          target.items.some((item) => !pd.movingSet.has(item.identifier))) {
        if (!header) {
          let row = hitEl.closest('[data-drag-kind="preset"]');
          // Between rows, use the nearest edge inside this same group.
          if (!row) {
            let nearest = Infinity;
            for (const candidate of block.querySelectorAll('[data-drag-kind="preset"]')) {
              const rect = candidate.getBoundingClientRect();
              const distance = Math.min(Math.abs(clientY - rect.top), Math.abs(clientY - rect.bottom));
              if (distance < nearest) {
                nearest = distance;
                row = candidate;
              }
            }
          }
          const identifier = row?.dataset.targetPresetId;
          if (!identifier || pd.movingSet.has(identifier) || !target.items.some((item) => item.identifier === identifier)) return;
          const rect = row.getBoundingClientRect();
          const side = clientY > rect.top + rect.height / 2 ? 'after' : 'before';
          row.classList.add(side === 'after' ? 'is-drop-after' : 'is-drop-before');
          pd.dropGroupPosition = { identifier, side };
        } else {
          block.classList.add('is-drop-into');
        }
        pd.dropGroupKey = key;
        const label = `归入：${target.groupName.slice(0, 26)}`;
        if (pd.ghostEl.textContent !== label) pd.ghostEl.textContent = label;
        return;
      }
      if (pd.ghostEl.textContent !== pd.originalGhostLabel) pd.ghostEl.textContent = pd.originalGhostLabel;
    }
    const candRow = hitEl.closest(`[data-drag-kind="${pd.kind}"]`);
    if (candRow && (!pd.listEl || pd.listEl.contains(candRow))) {
      const candId =
        pd.kind === 'preset'
          ? candRow.getAttribute('data-target-preset-id')
          : Number(candRow.getAttribute('data-target-wb-uid'));
      if (pd.movingSet.has(candId)) return;

      const rect = candRow.getBoundingClientRect();
      const isAfter = clientY > rect.top + rect.height / 2;
      candRow.classList.toggle('is-drop-before', !isAfter);
      candRow.classList.toggle('is-drop-after', isAfter);
      pd.dropTargetId = candId;
      pd.dropPos = isAfter ? 'after' : 'before';
      return;
    }

    // 落在列表顶部/底部空白处时自动吸附到首行前或末行后，避免短列表拖放扑空
    if (pd.listEl && pd.listEl.contains(hitEl)) {
      const allRows = Array.from(pd.listEl.querySelectorAll(`[data-drag-kind="${pd.kind}"]`));
      const eligible = allRows.filter((rEl) => {
        const rid =
          pd.kind === 'preset'
            ? rEl.getAttribute('data-target-preset-id')
            : Number(rEl.getAttribute('data-target-wb-uid'));
        return rid !== null && rid !== '' && !Number.isNaN(rid) && !pd.movingSet.has(rid);
      });
      if (eligible.length > 0) {
        const firstEl = eligible[0];
        const lastEl = eligible[eligible.length - 1];
        const firstRect = firstEl.getBoundingClientRect();
        const lastRect = lastEl.getBoundingClientRect();
        if (clientY <= firstRect.top) {
          const rid =
            pd.kind === 'preset'
              ? firstEl.getAttribute('data-target-preset-id')
              : Number(firstEl.getAttribute('data-target-wb-uid'));
          firstEl.classList.add('is-drop-before');
          pd.dropTargetId = rid;
          pd.dropPos = 'before';
        } else if (clientY >= lastRect.bottom) {
          const rid =
            pd.kind === 'preset'
              ? lastEl.getAttribute('data-target-preset-id')
              : Number(lastEl.getAttribute('data-target-wb-uid'));
          lastEl.classList.add('is-drop-after');
          pd.dropTargetId = rid;
          pd.dropPos = 'after';
        }
      }
    }
  };

  let pendingMouseDrag = null;
  let pendingGroupDrag = null;
  let suppressClickUntil = 0;

  const clearPendingGroupDrag = () => {
    if (pendingGroupDrag?.timer) clearTimeout(pendingGroupDrag.timer);
    pendingGroupDrag = null;
  };
  const startGroupDrag = (hint, ev) => {
    if (!hint?.block.isConnected || state.pointerDrag || state.presetDraft !== hint.draft) return false;
    const ordered = extractPresetInspectItems(hint.draft.data).filter((item) => item.inOrder);
    const model = buildPresetGroupingModel(ordered, hint.draft.data);
    const blocks = new Map(model.entries.filter((e) => e.kind === 'group').map((entry) => [entry.groupKey, entry]));
    const source = blocks.get(hint.block.dataset.presetGroupBlock);
    if (!source) return false;
    const entries = source.sourceGroupId
      ? [...blocks.values()].filter((entry) => entry.sourceGroupId === source.sourceGroupId)
      : [source];
    const movingIds = [...new Set(entries.flatMap((entry) => entry.items.map((item) => item.identifier)))];
    if (!movingIds.length) return false;
    const presetGroupDrag = { draft: hint.draft, blocks, entries, title: source.groupName };
    if (!startPointerDragForRow(hint.block, hint.handle, ev, presetGroupDrag, movingIds)) return false;
    suppressClickUntil = Date.now() + 320;
    try { window.getSelection?.()?.removeAllRanges?.(); } catch (_e) {}
    return true;
  };

  const startPointerDragForRow = (row, captureEl, ev, presetGroupDrag = null, groupMovingIds = []) => {
    const kind = presetGroupDrag ? 'preset' : row.getAttribute('data-drag-kind');
    const primaryId =
      presetGroupDrag ? groupMovingIds[0] : kind === 'preset'
        ? row.getAttribute('data-target-preset-id')
        : Number(row.getAttribute('data-target-wb-uid'));
    if (primaryId === null || primaryId === '' || Number.isNaN(primaryId)) return false;

    cleanupPointerDragState();

    let movingIds = presetGroupDrag ? groupMovingIds : [primaryId];
    if (!presetGroupDrag && state.workspaceView === 'manage') {
      if (
        kind === 'preset' &&
        state.manageSelectedPresetIds.has(primaryId) &&
        state.manageSelectedPresetIds.size > 1
      ) {
        const ordered = extractPresetInspectItems(state.presetDraft?.data).filter(
          (x) => x.inOrder
        );
        movingIds = ordered
          .filter((x) => state.manageSelectedPresetIds.has(x.identifier))
          .map((x) => x.identifier);
      } else if (
        kind === 'wb' &&
        state.manageSelectedWbUids.has(primaryId) &&
        state.manageSelectedWbUids.size > 1
      ) {
        movingIds = (state.wbDraft?.uidOrder || []).filter((u) =>
          state.manageSelectedWbUids.has(u)
        );
      }
    }

    const movingSet = new Set(movingIds);
    const listEl = row.closest('.st-ps-list');
    const scrollEl = resolveEffectiveScrollContainer(listEl || row);
    const titleText =
      row.querySelector('.st-ps-flat-title, .st-ps-row-title')?.textContent?.trim() || String(primaryId);

    const ghostEl = document.createElement('div');
    ghostEl.className = 'st-ps-drag-ghost';
    ghostEl.textContent = presetGroupDrag ? `整组：${presetGroupDrag.title.slice(0, 26)}` :
      movingIds.length > 1
        ? `拖动已选 ${movingIds.length} 项`
        : `拖动：${titleText.slice(0, 26)}`;
    positionGhostAt(ghostEl, ev.clientX, ev.clientY);
    modal.appendChild(ghostEl);

    modal.querySelectorAll(`[data-drag-kind="${kind}"]`).forEach((rEl) => {
      const rid =
        kind === 'preset'
          ? rEl.getAttribute('data-target-preset-id')
          : Number(rEl.getAttribute('data-target-wb-uid'));
      if (movingSet.has(rid)) rEl.classList.add('is-dragging');
    });

    if (presetGroupDrag) {
      const sourceKeys = new Set(presetGroupDrag.entries.map((entry) => entry.groupKey));
      listEl?.querySelectorAll('[data-preset-group-block]').forEach((block) => {
        if (sourceKeys.has(block.dataset.presetGroupBlock)) block.classList.add('is-dragging');
      });
    }
    try {
      captureEl?.setPointerCapture?.(ev.pointerId);
    } catch (_e) {}

    const groupDraft = !presetGroupDrag && kind === 'preset' && state.workspaceView === 'manage' &&
      listEl?.querySelector('[data-preset-group-block]') ? state.presetDraft : null;
    const itemGroupTargets = groupDraft ? new Map(buildPresetGroupingModel(
      extractPresetInspectItems(groupDraft.data).filter((item) => item.inOrder), groupDraft.data,
    ).entries.filter((entry) => entry.kind === 'group').map((entry) => [entry.groupKey, entry])) : null;
    const pd = {
      kind,
      presetGroupDrag,
      groupDraft,
      itemGroupTargets,
      originalGhostLabel: ghostEl.textContent,
      dropGroupKey: null,
      movingIds,
      movingSet,
      listEl,
      scrollEl,
      ghostEl,
      pointerId: ev.pointerId,
      clientX: ev.clientX,
      clientY: ev.clientY,
      dropTargetId: null,
      dropPos: 'before',
      rafId: 0,
    };
    state.pointerDrag = pd;

    const autoScrollStep = () => {
      if (state.pointerDrag !== pd) return;
      if (pd.scrollEl) {
        const sRect = pd.scrollEl.getBoundingClientRect();
        const edgeZone = 48;
        if (pd.clientY < sRect.top + edgeZone) {
          const ratio = Math.min(1, (sRect.top + edgeZone - pd.clientY) / edgeZone);
          pd.scrollEl.scrollTop -= Math.ceil(3 + ratio * 11);
          updateDropTargetAtPoint(pd.clientX, pd.clientY);
        } else if (pd.clientY > sRect.bottom - edgeZone) {
          const ratio = Math.min(1, (pd.clientY - (sRect.bottom - edgeZone)) / edgeZone);
          pd.scrollEl.scrollTop += Math.ceil(3 + ratio * 11);
          updateDropTargetAtPoint(pd.clientX, pd.clientY);
        }
      }
      pd.rafId = requestAnimationFrame(autoScrollStep);
    };
    pd.rafId = requestAnimationFrame(autoScrollStep);
    return true;
  };

  const startSourceStitchDrag = (sourceEl, captureEl, ev) => {
    if (!isDesktopSplitView(modal)) return false;
    const sourceDragKind = sourceEl.getAttribute('data-source-drag-kind');
    if (!sourceDragKind) return false;
    const sourceId =
      sourceDragKind === 'preset'
        ? sourceEl.getAttribute('data-source-preset-id')
        : sourceDragKind === 'wb'
          ? Number(sourceEl.getAttribute('data-source-wb-uid'))
          : null;
    const sourceGroupKey =
      sourceDragKind === 'preset-group' ? sourceEl.getAttribute('data-source-group-key') : null;
    if (sourceDragKind === 'preset' && !sourceId) return false;
    if (sourceDragKind === 'wb' && !Number.isInteger(sourceId)) return false;
    if (sourceDragKind === 'preset-group' && !sourceGroupKey) return false;

    const targetListEl = modal.querySelector('.st-ps-col-right .st-ps-list');
    if (!targetListEl) return false;

    cleanupPointerDragState();
    clearVisualDropClasses();

    const targetKind = isUsingPresetTarget() ? 'preset' : 'wb';
    const titleText =
      sourceEl.querySelector('.st-ps-flat-group-title, .st-ps-flat-title')?.textContent?.trim() ||
      String(sourceId ?? sourceGroupKey ?? '');
    const ghostEl = document.createElement('div');
    ghostEl.className = 'st-ps-drag-ghost';
    ghostEl.textContent =
      sourceDragKind === 'preset-group'
        ? `整组缝入：${titleText.slice(0, 24)}`
        : `缝入：${titleText.slice(0, 26)}`;
    positionGhostAt(ghostEl, ev.clientX, ev.clientY);
    modal.appendChild(ghostEl);

    sourceEl.classList.add('is-dragging');
    targetListEl.classList.add('is-drop-zone-active');

    try {
      captureEl?.setPointerCapture?.(ev.pointerId);
    } catch (_e) {}

    let targetGroupMap = null;
    if (targetKind === 'preset' && state.presetDraft?.data) {
      const ordered = extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder);
      const model = buildPresetGroupingModel(ordered, state.presetDraft.data);
      targetGroupMap = new Map(
        model.entries.filter((e) => e.kind === 'group').map((e) => [e.groupKey, e])
      );
    }

    const scrollEl = resolveEffectiveScrollContainer(targetListEl);
    const pd = {
      isSourceStitch: true,
      sourceDragKind,
      sourceId,
      sourceGroupKey,
      targetKind,
      targetGroupMap,
      listEl: targetListEl,
      scrollEl,
      ghostEl,
      pointerId: ev.pointerId,
      clientX: ev.clientX,
      clientY: ev.clientY,
      dropInTarget: false,
      dropTargetId: null,
      dropPos: 'after',
      rafId: 0,
    };
    state.pointerDrag = pd;

    const autoScrollStep = () => {
      if (state.pointerDrag !== pd) return;
      if (pd.scrollEl) {
        const sRect = pd.scrollEl.getBoundingClientRect();
        if (pd.clientX >= sRect.left && pd.clientX <= sRect.right) {
          const edgeZone = 48;
          if (pd.clientY < sRect.top + edgeZone) {
            const ratio = Math.min(1, (sRect.top + edgeZone - pd.clientY) / edgeZone);
            pd.scrollEl.scrollTop -= Math.ceil(3 + ratio * 11);
            updateDropTargetAtPoint(pd.clientX, pd.clientY);
          } else if (pd.clientY > sRect.bottom - edgeZone) {
            const ratio = Math.min(1, (pd.clientY - (sRect.bottom - edgeZone)) / edgeZone);
            pd.scrollEl.scrollTop += Math.ceil(3 + ratio * 11);
            updateDropTargetAtPoint(pd.clientX, pd.clientY);
          }
        }
      }
      pd.rafId = requestAnimationFrame(autoScrollStep);
    };
    pd.rafId = requestAnimationFrame(autoScrollStep);
    return true;
  };

  modal.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (!ev.isPrimary || state.pointerDrag) return;
    clearPendingGroupDrag();
    const groupTitle = ev.target.closest('.st-ps-group-main, .st-ps-flat-group-left, .st-ps-group-drag-grip');
    const block = groupTitle?.closest('[data-preset-group-block]');
    if (block && state.presetDraft && !ev.target.closest('button, input, select, textarea, label, a')) {
      const hint = {
        block, handle: groupTitle, draft: state.presetDraft, pointerId: ev.pointerId,
        pointerType: ev.pointerType, startX: ev.clientX, startY: ev.clientY, timer: 0,
      };
      pendingGroupDrag = hint;
      if (ev.pointerType !== 'mouse') {
        hint.timer = setTimeout(() => {
          if (pendingGroupDrag !== hint) return;
          clearPendingGroupDrag();
          startGroupDrag(hint, ev);
        }, 360);
      }
      return;
    }
    const handle = ev.target.closest('.st-ps-drag-handle');
    if (handle) {
      const row = handle.closest('[data-drag-kind]');
      if (!row) return;
      ev.preventDefault();
      ev.stopPropagation();
      pendingMouseDrag = null;
      startPointerDragForRow(row, handle, ev);
      return;
    }

    // PC 双栏缝合：点击左侧源 A 拖动手柄立即启动跨栏拖入 B
    if (ev.pointerType === 'mouse' && isDesktopSplitView(modal)) {
      const srcHandle = ev.target.closest('.st-ps-source-drag-handle');
      if (srcHandle) {
        const srcEl = srcHandle.closest('[data-source-drag-kind]');
        if (srcEl) {
          ev.preventDefault();
          ev.stopPropagation();
          pendingMouseDrag = null;
          if (startSourceStitchDrag(srcEl, srcHandle, ev)) {
            suppressClickUntil = Date.now() + 320;
            try {
              window.getSelection?.()?.removeAllRanges?.();
            } catch (_e) {}
          }
          return;
        }
      }
    }

    // 鼠标操作下允许直接按住整条卡片空白/标题处拖动排序或跨栏缝入（移动满 6px 启动拖拽，轻点仍正常选中）
    if (ev.pointerType === 'mouse') {
      const rowHead = ev.target.closest('.st-ps-row-head, .st-ps-flat-row, .st-ps-flat-group-row');
      if (
        rowHead &&
        !ev.target.closest('button, input, select, textarea, label, a, .st-ps-lamp, .st-ps-lamp-dot, .st-ps-order-pill, .st-ps-anchor-btn')
      ) {
        const row = rowHead.closest('[data-drag-kind]');
        if (row) {
          pendingMouseDrag = {
            row,
            rowHead,
            isSourceStitch: false,
            pointerId: ev.pointerId,
            startX: ev.clientX,
            startY: ev.clientY,
          };
          return;
        }
        if (isDesktopSplitView(modal)) {
          const srcEl = rowHead.closest('[data-source-drag-kind]');
          if (srcEl) {
            pendingMouseDrag = {
              row: srcEl,
              rowHead,
              isSourceStitch: true,
              pointerId: ev.pointerId,
              startX: ev.clientX,
              startY: ev.clientY,
            };
          }
        }
      }
    }
  });

  // 阻止浏览器原生拖拽接管，避免桌面端拖动条目文字时触发 pointercancel 打断排序/缝入
  modal.addEventListener('dragstart', (ev) => {
    if (state.pointerDrag || pendingMouseDrag || pendingGroupDrag) {
      ev.preventDefault();
    }
  });

  // Cancel a pending hold when the finger starts scrolling. Only interrupt
  // native touch scrolling once a drag is actually active.
  modal.addEventListener('touchmove', (ev) => {
    if (state.pointerDrag && ev.cancelable) ev.preventDefault();
  }, { passive: false });
  modal.addEventListener('contextmenu', (ev) => {
    if ((pendingGroupDrag || state.pointerDrag?.presetGroupDrag) && ev.target.closest('.st-ps-group-main, .st-ps-flat-group-left, .st-ps-group-drag-grip')) ev.preventDefault();
  });
  modal.addEventListener('pointermove', (ev) => {
    const groupHint = pendingGroupDrag;
    if (groupHint && groupHint.pointerId === ev.pointerId &&
        Math.hypot(ev.clientX - groupHint.startX, ev.clientY - groupHint.startY) >= 6) {
      clearPendingGroupDrag();
      if (groupHint.pointerType === 'mouse') startGroupDrag(groupHint, ev);
    }
    if (pendingMouseDrag && ev.pointerId === pendingMouseDrag.pointerId && !state.pointerDrag) {
      if (
        Math.hypot(
          ev.clientX - pendingMouseDrag.startX,
          ev.clientY - pendingMouseDrag.startY
        ) >= 6
      ) {
        const { row, rowHead, isSourceStitch } = pendingMouseDrag;
        pendingMouseDrag = null;
        const started = isSourceStitch
          ? startSourceStitchDrag(row, rowHead, ev)
          : startPointerDragForRow(row, rowHead, ev);
        if (started) {
          suppressClickUntil = Date.now() + 320;
          try {
            window.getSelection?.()?.removeAllRanges?.();
          } catch (_e) {}
        }
      }
    }
    const pd = state.pointerDrag;
    if (!pd || ev.pointerId !== pd.pointerId) return;
    ev.preventDefault();
    pd.clientX = ev.clientX;
    pd.clientY = ev.clientY;
    updateDropTargetAtPoint(ev.clientX, ev.clientY);
  });

  const commitSourceStitchDrop = (pd) => {
    const { sourceDragKind, sourceId, sourceGroupKey, targetKind, dropTargetId, dropPos } = pd;
    if (targetKind === 'preset') {
      state.presetAnchorTargetId = dropTargetId ?? '__BOTTOM__';
      state.presetAnchorPos = dropPos || 'after';
    } else {
      state.wbAnchorTargetUid = dropTargetId ?? '__BOTTOM__';
      state.wbAnchorPos = dropPos || 'after';
    }

    if (sourceDragKind === 'preset') {
      const srcData = getActivePresetSourceData();
      const item = extractPresetInspectItems(srcData).find(
        (x) => !x.isPureMarker && x.identifier === sourceId
      );
      if (!item) return;
      const sourceTitle = getActivePresetSourceTitle() || '外部预设';
      if (targetKind === 'preset') {
        resetPresetDraftFromHost(false);
        let existingDraftId = null;
        for (const [draftId, meta] of state.presetDraft?.stagedMeta?.entries() || []) {
          if (meta?.sourceItemId && String(meta.sourceItemId) === String(sourceId)) {
            existingDraftId = draftId;
            break;
          }
        }
        if (existingDraftId) {
          const moved = reorderPresetDraftItemsRelative(
            [existingDraftId],
            dropTargetId ?? '__BOTTOM__',
            dropPos || 'after'
          );
          if (moved.length > 0) {
            state.presetAnchorTargetId = existingDraftId;
            state.presetAnchorPos = 'after';
            state.justInsertedPresetIds = new Set(moved);
            ensureTargetGroupsExpandedForIds(moved);
            renderWorkbenchModal();
            notifyToast('success', `已将「${item.name}」移至指定位置`);
          }
          return;
        }
        const prep = preparePresetModulesWithMacroMode(
          [item],
          srcData,
          state.presetDraft?.data,
          state.insertPickerMacroMode || 'unwrap'
        );
        const created = insertModulesIntoPresetDraft(prep.finalModules, {
          sourceName: sourceTitle,
          sourceKind: 'preset',
          groupNameMap: resolvePromptGroupNameMapForPreset(srcData),
          syncPromptGroups: Boolean(state.insertPickerSyncPromptGroups),
        });
        if (created.length > 0) {
          state.justInsertedPresetIds = new Set(created);
          ensureTargetGroupsExpandedForIds(created);
          renderWorkbenchModal();
          notifyToast('success', `已拖入「${item.name}」`);
        }
      } else {
        const converted = convertPresetModulesToWorldbookEntries([item], {
          triggerMode: state.convToWbTriggerMode,
          defaultKeyword: state.convToWbDefaultKey,
          positionMode: state.convToWbPositionMode,
          customDepth: state.convToWbDepth,
        });
        const res = insertEntriesIntoWbDraft(converted, {
          sourceName: sourceTitle,
          sourceKind: 'preset_convert',
        });
        if (res.createdUids.length > 0) {
          state.justInsertedWbUids = new Set(res.createdUids);
          renderWorkbenchModal();
          notifyToast('success', `已将「${item.name}」转入目标世界书`);
        }
      }
      return;
    }

    if (sourceDragKind === 'preset-group') {
      const srcData = getActivePresetSourceData();
      const model = buildPresetGroupingModel(getFilteredPresetSourceItems(), srcData);
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === sourceGroupKey);
      if (!grp) return;
      const selectable = grp.items.filter((x) => !x.isPureMarker);
      if (selectable.length === 0) return;
      const sourceTitle = getActivePresetSourceTitle() || '外部预设';
      if (targetKind === 'preset') {
        resetPresetDraftFromHost(false);
        const stagedBySrc = new Map();
        for (const [draftId, meta] of state.presetDraft?.stagedMeta?.entries() || []) {
          if (meta?.sourceItemId) stagedBySrc.set(String(meta.sourceItemId), draftId);
        }
        const toInsert = selectable.filter((x) => !stagedBySrc.has(x.identifier));
        if (toInsert.length === 0) {
          const existingIds = selectable
            .map((x) => stagedBySrc.get(x.identifier))
            .filter(Boolean);
          const moved = reorderPresetDraftItemsRelative(
            existingIds,
            dropTargetId ?? '__BOTTOM__',
            dropPos || 'after'
          );
          if (moved.length > 0) {
            state.justInsertedPresetIds = new Set(moved);
            ensureTargetGroupsExpandedForIds(moved);
            renderWorkbenchModal();
            notifyToast('success', `已将整组「${grp.groupName}」移至指定位置`);
          }
          return;
        }
        const prep = preparePresetModulesWithMacroMode(
          toInsert,
          srcData,
          state.presetDraft?.data,
          state.insertPickerMacroMode || 'unwrap'
        );
        const created = insertModulesIntoPresetDraft(prep.finalModules, {
          sourceName: sourceTitle,
          sourceKind: 'preset',
          groupNameMap: resolvePromptGroupNameMapForPreset(srcData),
          syncPromptGroups: Boolean(state.insertPickerSyncPromptGroups),
        });
        if (created.length > 0) {
          state.justInsertedPresetIds = new Set(created);
          ensureTargetGroupsExpandedForIds(created);
          renderWorkbenchModal();
          notifyToast('success', `已整组拖入「${grp.groupName}」(${created.length} 项)`);
        }
      } else {
        const converted = convertPresetModulesToWorldbookEntries(selectable, {
          triggerMode: state.convToWbTriggerMode,
          defaultKeyword: state.convToWbDefaultKey,
          positionMode: state.convToWbPositionMode,
          customDepth: state.convToWbDepth,
        });
        const res = insertEntriesIntoWbDraft(converted, {
          sourceName: sourceTitle,
          sourceKind: 'preset_convert',
        });
        if (res.createdUids.length > 0) {
          state.justInsertedWbUids = new Set(res.createdUids);
          renderWorkbenchModal();
          notifyToast('success', `已将整组「${grp.groupName}」转入目标世界书 (${res.createdUids.length} 条)`);
        }
      }
      return;
    }

    if (sourceDragKind === 'wb') {
      const uid = Number(sourceId);
      const item =
        getFilteredWorldbookSourceItems().find((x) => x.uid === uid) ||
        extractWorldbookInspectItems(getActiveWorldbookSourceDataSync()).find((x) => x.uid === uid);
      if (!item) return;
      const sourceTitle = getActiveWorldbookSourceTitle() || '外部世界书';
      if (targetKind === 'wb') {
        resetWbDraftFromHost(false);
        let existingDraftUid = null;
        for (const [draftUid, meta] of state.wbDraft?.stagedMeta?.entries() || []) {
          if (Number.isInteger(meta?.sourceUid) && meta.sourceUid === uid) {
            existingDraftUid = Number(draftUid);
            break;
          }
        }
        if (existingDraftUid !== null) {
          const moved = reorderWbDraftItemsRelative(
            [existingDraftUid],
            dropTargetId ?? '__BOTTOM__',
            dropPos || 'after'
          );
          if (moved.length > 0) {
            state.wbAnchorTargetUid = existingDraftUid;
            state.wbAnchorPos = 'after';
            state.justInsertedWbUids = new Set(moved);
            renderWorkbenchModal();
            notifyToast('success', `已将「${item.title}」移至指定位置`);
          }
          return;
        }
        const res = insertEntriesIntoWbDraft([item], {
          sourceName: sourceTitle,
          sourceKind: 'worldbook',
        });
        if (res.createdUids.length > 0) {
          state.justInsertedWbUids = new Set(res.createdUids);
          renderWorkbenchModal();
          notifyToast('success', `已拖入「${item.title}」`);
        } else if (res.skippedCount > 0) {
          notifyToast('info', `目标 B 已存在同名条目「${item.title}」，已跳过`);
        }
      } else {
        const modules = convertWorldbookEntriesToPresetModules([item], {
          positionMode: state.convToPresetPositionMode,
          customDepth: state.convToPresetDepth,
        });
        const created = insertModulesIntoPresetDraft(modules, {
          sourceName: sourceTitle,
          sourceKind: 'worldbook_convert',
        });
        if (created.length > 0) {
          state.justInsertedPresetIds = new Set(created);
          ensureTargetGroupsExpandedForIds(created);
          renderWorkbenchModal();
          notifyToast('success', `已将「${item.title}」转入目标预设`);
        }
      }
    }
  };

  const finishPointerDrag = (ev, commitDrop) => {
    if (pendingGroupDrag?.pointerId === ev.pointerId) clearPendingGroupDrag();
    if (pendingMouseDrag && ev.pointerId === pendingMouseDrag.pointerId) {
      pendingMouseDrag = null;
    }
    const pd = state.pointerDrag;
    if (!pd || ev.pointerId !== pd.pointerId) return;
    suppressClickUntil = Date.now() + 260;
    cleanupPointerDragState();
    clearVisualDropClasses();

    if (pd.isSourceStitch) {
      if (commitDrop && pd.dropInTarget) {
        commitSourceStitchDrop(pd);
      }
      return;
    }

    const { kind, movingIds, dropTargetId, dropPos, presetGroupDrag, dropGroupKey, dropGroupPosition, groupDraft } = pd;

    if (commitDrop && dropGroupKey && state.presetDraft === groupDraft) {
      const group = dropPresetItemsIntoGroup(groupDraft.data, movingIds, dropGroupKey, dropGroupPosition);
      if (group) {
        groupDraft.dirty = true;
        state.manageSelectedPresetIds.clear();
        state.manageLastClickedPresetId = '';
        state.justInsertedPresetIds = new Set(movingIds);
        ensureTargetGroupsExpandedForIds(movingIds);
        renderWorkbenchModal();
      }
      return;
    }
    if (commitDrop && dropTargetId !== null && dropTargetId !== undefined) {
      if (presetGroupDrag) {
        const draft = presetGroupDrag.draft;
        if (state.presetDraft === draft && movePresetGroupBlock(draft.data, movingIds, dropTargetId, dropPos)) {
          draft.dirty = true;
          renderWorkbenchModal();
        }
      } else if (kind === 'preset') {
        const moved = reorderPresetDraftItemsRelative(movingIds, dropTargetId, dropPos);
        if (moved.length > 0) {
          state.justInsertedPresetIds = new Set(moved);
          ensureTargetGroupsExpandedForIds(moved);
          renderWorkbenchModal();
        }
      } else {
        const moved = reorderWbDraftItemsRelative(movingIds, dropTargetId, dropPos);
        if (moved.length > 0) {
          state.justInsertedWbUids = new Set(moved);
          renderWorkbenchModal();
        }
      }
    }
  };

  modal.addEventListener('pointerup', (ev) => finishPointerDrag(ev, true));
  modal.addEventListener('pointercancel', (ev) => finishPointerDrag(ev, false));
  modal.addEventListener(
    'click',
    (ev) => {
      if (Date.now() < suppressClickUntil) {
        suppressClickUntil = 0;
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    true
  );
}

function updateManageSaveButtons(modal) {
  if (state.workspaceView !== 'manage') return;
  const preset = state.manageDomain === 'preset';
  const draft = preset ? state.presetDraft : state.wbDraft;
  if (!draft?.dirty || (preset ? state.isSavingPreset : state.isSavingWb)) return;
  const kind = preset ? 'preset' : 'wb';
  modal.querySelectorAll('[data-manage-save]:disabled')
    .forEach((button) => { button.disabled = false; });
  const resourcePopoverTpl = modal.querySelector('#st-ps-manage-popover-resource-template');
  resourcePopoverTpl?.content?.querySelectorAll('[data-manage-save]:disabled')
    .forEach((button) => { button.disabled = false; });
  const resetButton = resourcePopoverTpl
    ?.content.querySelector(`[data-action="reset-${kind}-draft"]`);
  if (resetButton?.disabled) resetButton.disabled = false;
}

let desktopSplitMqCleanup = null;

function cssAttrEscape(val) {
  const s = String(val ?? '');
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(s);
  return s.replace(/["\\]/g, '\\$&');
}

function bindModalDelegatedEvents(modal) {
  bindManageEditorResize(modal);
  bindUniversalPointerDragEvents(modal);

  // Width-only breakpoint listener: re-renders ONLY when crossing 900px width,
  // never on mobile soft-keyboard height changes. Replaces any prior listener to prevent leaks.
  desktopSplitMqCleanup?.();
  desktopSplitMqCleanup = null;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(min-width: 900px)');
    const onMqChange = () => {
      if (state.modalOpen && modal.isConnected && !modal.hidden) {
        renderWorkbenchModal();
      }
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onMqChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onMqChange);
    desktopSplitMqCleanup = () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onMqChange);
      else if (typeof mq.removeListener === 'function') mq.removeListener(onMqChange);
    };
  }

  const composingInputs = new WeakSet();
  modal.addEventListener('compositionstart', (ev) => {
    if (ev.target) composingInputs.add(ev.target);
  });

  const popoverHandlers = new Map();
  workbenchPopoverEvents.set(modal, popoverHandlers);
  const onWorkbench = (name, handler) => {
    modal.addEventListener(name, handler);
    popoverHandlers.set(name, handler);
  };

  onWorkbench('keydown', (ev) => {
    if (ev.isComposing || ev.keyCode === 229 || composingInputs.has(ev.target)) return;
    if (ev.key !== 'Enter') return;
    const target = ev.target;
    const inputKey = target.getAttribute?.('data-input');
    if (inputKey === 'preset-target-find' || inputKey === 'wb-target-find') {
      ev.preventDefault();
      ev.stopPropagation();
      const kind = inputKey === 'preset-target-find' ? 'preset' : 'wb';
      const delta = ev.shiftKey ? -1 : 1;
      if (kind === 'preset') state.presetTargetFindIdx += delta;
      else state.wbTargetFindIdx += delta;
      syncTargetFindInDom(modal, kind, { scrollToCurrent: true });
      return;
    }
    if (target.hasAttribute?.('data-row-jump-kind')) {
      ev.preventDefault();
      ev.stopPropagation();
      commitRowJumpFromInput(target);
      if (target.isConnected) target.blur();
      return;
    }
    if (target.hasAttribute?.('data-order-uid')) {
      ev.preventDefault();
      ev.stopPropagation();
      commitWbOrderFromInput(target);
      if (target.isConnected) target.blur();
      return;
    }
    if (target.getAttribute?.('data-input') === 'manage-batch-target-row') {
      ev.preventDefault();
      ev.stopPropagation();
      executeManageBatchMoveToRow(Number(target.value) || 1);
    }
  });

  onWorkbench('focusin', (ev) => {
    const target = ev.target;
    if (
      target.classList?.contains('st-ps-idx-input') ||
      target.classList?.contains('st-ps-order-input')
    ) {
      try {
        target.select();
      } catch (_e) {}
    }
  });

  onWorkbench('click', async (ev) => {
    if (
      ev.target.closest(
        '.st-ps-idx-input, .st-ps-order-input, .st-ps-order-chip, .st-ps-drag-handle'
      )
    ) {
      ev.stopPropagation();
      return;
    }
    const actionEl = ev.target.closest('[data-action]');
    const clickedPopover = ev.target.closest('.st-ps-flat-popover');
    if (!actionEl || (clickedPopover && !clickedPopover.contains(actionEl))) return;
    const action = actionEl.getAttribute('data-action');
    if (!action) return;

    if (action === 'toggle-manage-popover') {
      // This toggle belongs to StarPort. Unrelated document-level click handlers
      // inspect host panels and can synchronously recalculate page-wide styles.
      // Capture listeners have already run; leave other controls and actions alone.
      if (actionEl.matches(groupMenuSelector)) ev.stopPropagation();
      toggleManagePopover(modal, actionEl, ev.isTrusted && ev.detail === 0);
      return;
    }
    if (clickedPopover) closeManagePopover(modal);
    if (action === 'preset-switch-profiles') {
      await handlePresetSwitchProfiles();
      return;
    }
    if (action === 'toggle-manage-organize') {
      const domain = state.manageDomain;
      state.manageOrganize[domain] = !state.manageOrganize[domain];
      if (!state.manageOrganize[domain]) {
        if (domain === 'preset') {
          state.manageSelectedPresetIds.clear();
          state.manageLastClickedPresetId = '';
        } else {
          state.manageSelectedWbUids.clear();
          state.manageLastClickedWbUid = null;
        }
        state.manageBatchTargetRow = '';
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'move-manage-preset-group') {
      const draft = state.presetDraft;
      if (!draft || state.managePresetFilter !== 'all_ordered') return;
      const entries = getManagePresetGroupEntries(draft.data);
      const anchor = actionEl.dataset.groupAnchor;
      const index = entries.findIndex((entry) => entry.kind === 'group' &&
        entry.items.some((item) => item.identifier === anchor));
      const up = actionEl.dataset.dir === 'up';
      const neighbor = entries[index + (up ? -1 : 1)];
      if (index < 0 || !neighbor) return;
      const group = entries[index];
      const movingIds = group.items.map((item) => item.identifier);
      const anchorIds = neighbor.kind === 'group'
        ? neighbor.items.map((item) => item.identifier) : [neighbor.item.identifier];
      if (movePresetGroupBlock(draft.data, movingIds, anchorIds, up ? 'before' : 'after')) {
        if (state.expandedPresetTargetGroupKeys.delete(group.groupKey)) {
          const moved = getManagePresetGroupEntries(draft.data).find((entry) =>
            entry.kind === 'group' && entry.items.some((item) => item.identifier === anchor));
          if (moved) state.expandedPresetTargetGroupKeys.add(moved.groupKey);
        }
        draft.dirty = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'expand-draft-wb-content') {
      const draft = state.wbDraft;
      const uid = actionEl.dataset.uid;
      const item = draft?.data?.entries?.[uid];
      if (item) openDraftContentEditor(item, item.comment, draft, () =>
        state.wbDraft === draft && draft.data.entries[uid] === item, { isWorldbook: true });
      return;
    }

    if (action === 'set-workspace-view') {
      const nextView =
        actionEl.getAttribute('data-view') === 'manage' ? 'manage' : 'stitch';
      if (state.workspaceView !== nextView) {
        if (nextView === 'manage') {
          state.manageDomain =
            state.mode === 'worldbook' ||
            (state.mode === 'convert' && state.convertDir === 'preset_to_wb')
              ? 'worldbook'
              : 'preset';
        }
        state.workspaceView = nextView;
        const settings = getSettings();
        settings.lastWorkspaceView = nextView;
        saveSettings();
        await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: false });
        if (!state.presetDraft?.dirty) resetPresetDraftFromHost(true);
        else reconcilePresetDraftWithLiveHost();
        if (!state.wbDraft?.dirty) resetWbDraftFromHost(true);
        else reconcileWbDraftWithLiveHost();
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-manage-domain') {
      const dom =
        actionEl.getAttribute('data-domain') === 'worldbook' ? 'worldbook' : 'preset';
      if (state.manageDomain !== dom) {
        const ticket = ++worldbookPickTicket;
        const target = dom === 'preset' ? state.presetTargetName : state.wbTargetName;
        try {
          if (dom === 'preset' && target) await hydrateHostOpenAiPresetIfNeeded(target);
          if (dom === 'worldbook' && target && target !== '__NEW_BLANK__' && !state.loadedHostWorldbooks.has(target)) {
            await readHostWorldbook(target);
          }
        } catch (err) {
          if (ticket === worldbookPickTicket) notifyToast('error', err?.message || '读取失败');
          return;
        }
        if (ticket !== worldbookPickTicket || state.workspaceView !== 'manage' || !modal.isConnected) return;
        state.manageDomain = dom;
        if (dom === 'preset') {
          if (!state.presetDraft?.dirty) resetPresetDraftFromHost(true);
          else reconcilePresetDraftWithLiveHost();
        } else {
          if (!state.wbDraft?.dirty) resetWbDraftFromHost(true);
          else reconcileWbDraftWithLiveHost();
        }
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'expand-all-target-groups') {
      resetPresetDraftFromHost(false);
      const ordered = state.presetDraft
        ? extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder)
        : [];
      const model = buildPresetGroupingModel(ordered, state.presetDraft?.data);
      for (const e of model.entries) {
        if (e.kind === 'group') state.expandedPresetTargetGroupKeys.add(e.groupKey);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'collapse-all-target-groups') {
      state.expandedPresetTargetGroupKeys.clear();
      state.justInsertedPresetIds.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-preset-select') {
      if (
        ev.target.closest(
          '.st-ps-row-btns, .st-ps-enable-pill, .st-ps-inline-unsew-btn'
        )
      ) {
        return;
      }
      const id = actionEl.getAttribute('data-item-id');
      if (!id || !state.presetDraft) return;
      const ordered = extractPresetInspectItems(state.presetDraft.data).filter(
        (x) => x.inOrder
      );
      const visible = getFilteredManagePresetItems(ordered);
      const willSel = !state.manageSelectedPresetIds.has(id);

      if (ev.shiftKey && state.manageLastClickedPresetId) {
        const idxA = visible.findIndex(
          (x) => x.identifier === state.manageLastClickedPresetId
        );
        const idxB = visible.findIndex((x) => x.identifier === id);
        if (idxA >= 0 && idxB >= 0) {
          const [s, e] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
          for (let i = s; i <= e; i += 1) {
            if (willSel) state.manageSelectedPresetIds.add(visible[i].identifier);
            else state.manageSelectedPresetIds.delete(visible[i].identifier);
          }
        }
      } else if (willSel) {
        state.manageSelectedPresetIds.add(id);
      } else {
        state.manageSelectedPresetIds.delete(id);
      }
      state.manageLastClickedPresetId = id;
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-check-preset-group') {
      ev.stopPropagation();
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey || !state.presetDraft) return;
      const ordered = extractPresetInspectItems(state.presetDraft.data).filter(
        (x) => x.inOrder
      );
      const visible = getFilteredManagePresetItems(ordered);
      const model = buildPresetGroupingModel(visible, state.presetDraft.data);
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
      if (!grp) return;
      const allSel =
        grp.items.length > 0 &&
        grp.items.every((x) => state.manageSelectedPresetIds.has(x.identifier));
      for (const it of grp.items) {
        if (allSel) state.manageSelectedPresetIds.delete(it.identifier);
        else state.manageSelectedPresetIds.add(it.identifier);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-wb-select') {
      if (
        ev.target.closest(
          '.st-ps-row-btns, .st-ps-enable-pill, .st-ps-lamp, .st-ps-inline-unsew-btn'
        )
      ) {
        return;
      }
      const uid = Number(actionEl.getAttribute('data-uid'));
      if (!Number.isInteger(uid) || !state.wbDraft) return;
      const ordered = extractWorldbookInspectItems(
        state.wbDraft.data,
        state.wbDraft.uidOrder
      );
      const visible = getFilteredManageWbItems(ordered);
      const willSel = !state.manageSelectedWbUids.has(uid);

      if (ev.shiftKey && state.manageLastClickedWbUid !== null) {
        const idxA = visible.findIndex((x) => x.uid === state.manageLastClickedWbUid);
        const idxB = visible.findIndex((x) => x.uid === uid);
        if (idxA >= 0 && idxB >= 0) {
          const [s, e] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
          for (let i = s; i <= e; i += 1) {
            if (willSel) state.manageSelectedWbUids.add(visible[i].uid);
            else state.manageSelectedWbUids.delete(visible[i].uid);
          }
        }
      } else if (willSel) {
        state.manageSelectedWbUids.add(uid);
      } else {
        state.manageSelectedWbUids.delete(uid);
      }
      state.manageLastClickedWbUid = uid;
      renderWorkbenchModal();
      return;
    }
    if (action === 'manage-select-all-visible') {
      const preset = state.manageDomain === 'preset';
      const draft = preset ? state.presetDraft : state.wbDraft;
      if (!draft) return;
      const ids = preset
        ? getFilteredManagePresetItems(extractPresetInspectItems(draft.data).filter((item) => item.inOrder)).map((item) => item.identifier)
        : getFilteredManageWbItems(extractWorldbookInspectItems(draft.data, draft.uidOrder)).map((item) => item.uid);
      const selected = preset ? state.manageSelectedPresetIds : state.manageSelectedWbUids;
      const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
      state.manageOrganize[state.manageDomain] = true;
      for (const id of ids) {
        if (allSelected) selected.delete(id);
        else selected.add(id);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'clear-manage-selection') {
      state.manageSelectedPresetIds.clear();
      state.manageSelectedWbUids.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'execute-manage-batch-move') {
      executeManageBatchMoveToRow(Number(state.manageBatchTargetRow) || 1);
      return;
    }
    if (action === 'execute-manage-batch-edge') {
      const edge = actionEl.getAttribute('data-edge');
      executeManageBatchMoveToRow(edge === 'top' ? 1 : 999999);
      return;
    }
    if (action === 'execute-manage-batch-enable') {
      const enable = actionEl.getAttribute('data-enable') === '1';
      if (state.manageDomain === 'preset') {
        const n = batchSetPresetDraftEntriesEnabled(
          [...state.manageSelectedPresetIds],
          enable
        );
        if (n > 0) {
          notifyToast('success', `已批量${enable ? '启用' : '停用'} ${n} 项预设条目`);
          renderWorkbenchModal();
        }
      } else {
        const n = batchSetWbDraftEntriesEnabled(
          [...state.manageSelectedWbUids],
          enable
        );
        if (n > 0) {
          notifyToast('success', `已批量${enable ? '启用' : '停用'} ${n} 条世界书`);
          renderWorkbenchModal();
        }
      }
      return;
    }
    if (action === 'execute-manage-batch-delete') {
      ev.stopPropagation();
      if (state.manageDomain === 'preset') {
        resetPresetDraftFromHost(false);
        const ids = [...state.manageSelectedPresetIds];
        if (!state.presetDraft || ids.length === 0) return;
        const promptById = new Map(
          (state.presetDraft.data?.prompts || []).map((p) => [String(p?.identifier || ''), p])
        );
        const deletableIds = ids.filter((id) => {
          const p = promptById.get(String(id || ''));
          return Boolean(p && !isBuiltinSystemPrompt(p));
        });
        const skippedCount = ids.length - deletableIds.length;
        if (deletableIds.length === 0) {
          notifyToast('warning', '所选条目均为酒馆内置系统槽位，无法删除（可点击「全停用」关闭）');
          return;
        }
        const ok = await confirmUserAction(
          '批量删除预设条目？',
          `将从当前预设草稿中移除已选的 <b>${deletableIds.length}</b> 条自定义条目${skippedCount > 0 ? `（自动保留 ${skippedCount} 个系统内置槽）` : ''}。<br><span style="opacity:.78;font-size:12px;">误删可点顶部「重置」恢复；点底部「保存预设」后正式写入酒馆。</span>`,
          { intent: 'delete', okText: `移除 ${deletableIds.length} 条`, danger: true }
        );
        if (!ok) return;
        const res = batchDeletePresetDraftEntries(ids);
        state.manageSelectedPresetIds.clear();
        notifyToast(
          'success',
          `已从草稿移除 ${res.deletedCount} 条预设条目（记得点底部「保存预设」落盘）`
        );
        renderWorkbenchModal();
      } else {
        resetWbDraftFromHost(false);
        const uids = [...state.manageSelectedWbUids];
        if (!state.wbDraft || uids.length === 0) return;
        const ok = await confirmUserAction(
          '批量删除世界书条目？',
          `将从当前世界书草稿中移除已选的 <b>${uids.length}</b> 条设定。<br><span style="opacity:.78;font-size:12px;">误删可点顶部「重置」恢复；点底部「保存世界书」后正式写入酒馆。</span>`,
          { intent: 'delete', okText: `移除 ${uids.length} 条`, danger: true }
        );
        if (!ok) return;
        const removed = batchDeleteWbDraftEntries(uids);
        state.manageSelectedWbUids.clear();
        notifyToast(
          'success',
          `已从草稿移除 ${removed} 条世界书设定（记得点底部「保存世界书」落盘）`
        );
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'move-preset-item-edge') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      const edge = actionEl.getAttribute('data-edge');
      if (id) {
        movePresetDraftItemsToRow([id], edge === 'top' ? 1 : 999999);
        state.justInsertedPresetIds = new Set([id]);
        ensureTargetGroupsExpandedForIds([id]);
        state.pendingScrollToInserted = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'move-wb-item-edge') {
      ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      const edge = actionEl.getAttribute('data-edge');
      if (Number.isInteger(uid)) {
        moveWbDraftItemsToRow([uid], edge === 'top' ? 1 : 999999);
        state.justInsertedWbUids = new Set([uid]);
        state.pendingScrollToInserted = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'preview-wb-order') {
      ev.stopPropagation();
      const dir = actionEl.dataset.dir === 'desc' ? 'desc' : 'asc';
      if (actionEl.dataset.side === 'source') state.wbSourceOrderSortDir = dir;
      else if (state.wbDraft) {
        state.wbDraft.previewOrderDir = dir;
        state.wbTargetFindIdx = 0;
      }
      renderWorkbenchModal();
      if (ev.detail === 0) {
        modal.querySelector(`[data-action="preview-wb-order"][data-side="${actionEl.dataset.side}"]`)?.focus({ preventScroll: true });
      }
      return;
    }
    if (action === 'toggle-wb-injection-preview') {
      state.wbInjectionPreview = !state.wbInjectionPreview;
      renderWorkbenchModal();
      if (state.wbInjectionPreview) {
        const ctx = getContext();
        const current = ctx.mainApi === 'openai' && getPrimaryOrderListFromPreset(ctx.chatCompletionSettings);
        notifyToast('info', current ? '按当前预设预览所有条目，实际发送时还要看是否触发、上下文是否放得下。'
          : '按默认位置预览，实际顺序可能不同。');
      }
      return;
    }
    if (action === 'sort-wb-by-order') {
      state.wbInjectionPreview = false;
      const dir = actionEl.getAttribute('data-dir') === 'desc' ? 'desc' : 'asc';
      sortWbDraftByOrderDirection(dir);
      renderWorkbenchModal();
      notifyToast(
        'info',
        dir === 'asc'
          ? '已按 Order 从小到大排列'
          : '已按 Order 从大到小排列'
      );
      return;
    }
    if (action === 'renumber-wb-orders') {
      useWbViewForMove();
      renumberWbDraftOrdersFromUidOrder({
        start: 10,
        step: 10,
        direction: state.wbOrderSortDir || 'asc',
      });
      if (state.wbDraft) state.wbDraft.dirty = true;
      renderWorkbenchModal();
      notifyToast('success', '已按当前排列顺序重新编号 Order (步长 10)');
      return;
    }

    if (action === 'toggle-resource-picker') {
      ev.stopPropagation();
      const side = actionEl.getAttribute('data-side') || 'source';
      if (state.pickerOpenFor === side) {
        state.pickerOpenFor = '';
        syncResourcePickerOverlay(modal);
        return;
      }
      state.pickerOpenFor = side;
      state.pickerSearch = '';
      const info = side === 'source' ? getCurrentSourceSummary() : getCurrentTargetSummary();
      state.pickerTab = info.defaultTab || 'preset';
      syncResourcePickerOverlay(modal);
      return;
    }
    if (action === 'more-wb-matches') {
      const appendFrom = state.manageWbSearchLimit;
      state.manageWbSearchLimit += SEARCH_BATCH;
      const { listHtml } = renderStandaloneManagePaneHtml({ searchOnly: true, appendFrom });
      actionEl.outerHTML = listHtml;
      refreshTokenRows(modal);
      return;
    }
    if (action === 'more-preset-matches') {
      const appendFrom = state.managePresetSearchLimit;
      state.managePresetSearchLimit += SEARCH_BATCH;
      const { listHtml } = renderStandaloneManagePaneHtml({ searchOnly: true, appendFrom });
      actionEl.outerHTML = listHtml;
      refreshTokenRows(modal);
      return;
    }
    if (action === 'more-picker-items') {
      updateResourcePickerList(modal, actionEl);
      return;
    }
    if (action === 'expand-all-manage-wb-rows') {
      state.wbShowAllManageRows = true;
      renderWorkbenchModal();
      return;
    }
    if (action === 'close-resource-picker') {
      if (actionEl.classList.contains('st-ps-picker-backdrop') && ev.target !== actionEl) {
        return;
      }
      state.pickerOpenFor = '';
      syncResourcePickerOverlay(modal);
      return;
    }
    if (action === 'set-picker-tab') {
      state.pickerTab = actionEl.getAttribute('data-tab') || 'preset';
      updateResourcePickerList(modal);
      return;
    }
    if (action === 'pick-resource-item') {
      const side = actionEl.getAttribute('data-side') || 'source';
      const val = actionEl.getAttribute('data-val') || '';
      await applyPickedResourceValue(side, val);
      return;
    }
    if (action === 'open-insert-pos-picker') {
      ev.stopPropagation();
      openOrExecuteInsertPositionPicker({ mode: 'checked' });
      return;
    }
    if (action === 'close-insert-pos-picker') {
      if (actionEl.classList.contains('st-ps-picker-backdrop') && ev.target !== actionEl) {
        return;
      }
      state.insertPickerOpen = false;
      state.insertPickerPending = null;
      renderWorkbenchModal();
      return;
    }
    if (action === 'confirm-insert-pos') {
      ev.stopPropagation();
      const targetVal = actionEl.getAttribute('data-target') || '__BOTTOM__';
      const posVal = actionEl.getAttribute('data-pos') || 'after';
      executeInsertAtPickedPosition(targetVal, posVal);
      return;
    }
    if (action === 'toggle-picker-regex-chip') {
      ev.stopPropagation();
      const rxId = actionEl.getAttribute('data-regex-id');
      if (!rxId) return;
      if (state.insertPickerSelectedRegexIds.has(rxId)) {
        state.insertPickerSelectedRegexIds.delete(rxId);
      } else {
        state.insertPickerSelectedRegexIds.add(rxId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'picker-select-all-regexes') {
      ev.stopPropagation();
      for (const rx of extractPresetRegexInspectItems(getActivePresetSourceData())) {
        state.insertPickerSelectedRegexIds.add(rx.id);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'picker-clear-all-regexes') {
      ev.stopPropagation();
      state.insertPickerSelectedRegexIds.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-insert-macro-mode') {
      ev.stopPropagation();
      const mode = actionEl.getAttribute('data-macro-mode') || 'unwrap';
      if (['unwrap', 'bundle_chain', 'keep_raw'].includes(mode)) {
        state.insertPickerMacroMode = mode;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'picker-include-gate-writers') {
      ev.stopPropagation();
      const srcData = getActivePresetSourceData();
      const allSourcePrompts = extractPresetInspectItems(srcData);
      const pendingItems = getPendingItemsForInsertPicker();
      const macroDiag = findMacroChainDiagnosisForInsert(
        pendingItems,
        allSourcePrompts,
        state.presetDraft?.data
      );
      if (macroDiag.suggestedEnabledWriterItems.length > 0) {
        const wanted = new Set(pendingItems.map((x) => x.identifier));
        for (const w of macroDiag.suggestedEnabledWriterItems) {
          wanted.add(w.identifier);
        }
        const mergedIds = allSourcePrompts
          .filter((x) => !x.isPureMarker && wanted.has(x.identifier))
          .map((x) => x.identifier);
        state.insertPickerPending = {
          mode: 'group',
          itemIds: mergedIds,
          groupLabel: state.insertPickerPending?.groupLabel || '',
        };
        notifyToast(
          'info',
          `已并入 ${macroDiag.suggestedEnabledWriterItems.length} 条关联宏变量条目`
        );
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'toggle-picker-script-chip') {
      ev.stopPropagation();
      const scId = actionEl.getAttribute('data-script-id');
      if (!scId) return;
      if (state.insertPickerSelectedScriptIds.has(scId)) {
        state.insertPickerSelectedScriptIds.delete(scId);
      } else {
        state.insertPickerSelectedScriptIds.add(scId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'picker-select-all-scripts') {
      ev.stopPropagation();
      for (const sc of extractPresetHelperScriptInspectItems(getActivePresetSourceData())) {
        state.insertPickerSelectedScriptIds.add(sc.id);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'picker-clear-all-scripts') {
      ev.stopPropagation();
      state.insertPickerSelectedScriptIds.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'backdrop-close') {
      if (ev.target === actionEl && !modal.classList.contains('stm-embedded-stitcher')) closeWorkbenchModal();
      return;
    }
    if (action === 'close-workbench') {
      closeWorkbenchModal();
      return;
    }
    if (action === 'switch-mode') {
      const nextMode = actionEl.getAttribute('data-mode');
      const nextDir = actionEl.getAttribute('data-dir');
      const changed =
        (nextMode && state.mode !== nextMode) ||
        (nextDir && state.convertDir !== nextDir);
      if (changed) {
        if (nextMode) state.mode = nextMode;
        if (nextDir) state.convertDir = nextDir;
        state.mobilePane = 'left';
        await ensureActiveResourcesHydrated();
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-convert-dir') {
      const dir = actionEl.getAttribute('data-dir');
      if (dir && state.convertDir !== dir) {
        state.convertDir = dir;
        state.mobilePane = 'left';
        await ensureActiveResourcesHydrated();
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-mobile-pane') {
      state.mobilePane = actionEl.getAttribute('data-pane') || 'left';
      renderWorkbenchModal();
      return;
    }
    if (action === 'refresh-host-lists') {
      if (getOpenAiPresetManager()) {
        state.loadedHostPresets.clear();
      }
      state.loadedHostWorldbooks.clear();
      state.hasFetchedWorldbookListFromApi = false;
      if (state.wbSourceType === 'host' && state.wbSourceKey) {
        state.hostWorldInfoModule?.worldInfoCache?.delete?.(state.wbSourceKey);
      }
      if (state.wbTargetName && state.wbTargetName !== '__NEW_BLANK__') {
        state.hostWorldInfoModule?.worldInfoCache?.delete?.(state.wbTargetName);
      }
      refreshHostPresetNames();
      await ensureActiveResourcesHydrated({ forceRefreshWorldbooks: true });
      if (!state.presetDraft?.dirty) {
        resetPresetDraftFromHost(true);
      } else {
        reconcilePresetDraftWithLiveHost();
      }
      if (!state.wbDraft?.dirty) {
        resetWbDraftFromHost(true);
      } else {
        reconcileWbDraftWithLiveHost();
      }
      renderWorkbenchModal();

      if (!isUsingPresetTarget() && state.wbDraft && state.wbTargetName !== '__NEW_BLANK__') {
        const wbCount = Object.keys(state.wbDraft.data?.entries || {}).length;
        notifyToast('success', `已同步最新数据（当前世界书「${state.wbTargetName}」共 ${wbCount} 条）`);
      } else {
        notifyToast('success', '已重新同步最新预设与世界书条目');
      }
      return;
    }
    if (action === 'open-external-json') {
      const expect = actionEl.getAttribute('data-expect') || 'preset';
      const fileInput = modal.querySelector('#stm_ps_hidden_file_input');
      if (fileInput) {
        fileInput.setAttribute('data-expect', expect);
        fileInput.value = '';
        fileInput.click();
      }
      return;
    }
    if (action === 'set-preset-source-type') {
      state.presetSourceType = actionEl.getAttribute('data-src-type') || 'host';
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-wb-source-type') {
      state.wbSourceType = actionEl.getAttribute('data-src-type') || 'host';
      state.selectedWbItemUids.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-preset-filter') {
      state.presetSourceFilter = actionEl.getAttribute('data-filter') || 'custom';
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-wb-filter') {
      state.wbSourceFilter = actionEl.getAttribute('data-filter') || 'all';
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-source-group-mode') {
      const visibleItems = getFilteredPresetSourceItems();
      const srcModel = buildPresetGroupingModel(visibleItems, getActivePresetSourceData());
      const currentlyGrouped =
        state.presetSourceGroupMode === 'grouped' ||
        (state.presetSourceGroupMode === 'auto' &&
          (srcModel.hasExplicitGroup || visibleItems.length >= 10));
      state.presetSourceGroupMode = currentlyGrouped ? 'flat' : 'grouped';
      renderWorkbenchModal();
      return;
    }
    if (action === 'expand-all-source-groups') {
      const model = buildPresetGroupingModel(
        getFilteredPresetSourceItems(),
        getActivePresetSourceData()
      );
      for (const e of model.entries) {
        if (e.kind === 'group') state.expandedPresetSourceGroupKeys.add(e.groupKey);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'collapse-all-source-groups') {
      state.expandedPresetSourceGroupKeys.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-source-preset-group') {
      if (ev.target.closest('.st-ps-cb') || ev.target.closest('.st-ps-icon-act')) {
        return;
      }
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey) return;
      if (state.expandedPresetSourceGroupKeys.has(gKey)) {
        state.expandedPresetSourceGroupKeys.delete(gKey);
      } else {
        state.expandedPresetSourceGroupKeys.add(gKey);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-check-source-group') {
      ev.stopPropagation();
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey) return;
      const srcData = getActivePresetSourceData();
      const model = buildPresetGroupingModel(
        getFilteredPresetSourceItems(),
        srcData
      );
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
      if (!grp) return;
      const selectable = grp.items.filter((x) => !x.isPureMarker);
      if (isDesktopSplitView(modal)) {
        if (selectable.length === 0) return;
        const sourceTitle = getActivePresetSourceTitle() || '外部预设';
        if (isUsingPresetTarget()) {
          resetPresetDraftFromHost(false);
          const stagedBySrc = new Map();
          for (const [draftId, meta] of state.presetDraft?.stagedMeta?.entries() || []) {
            if (meta?.sourceItemId) stagedBySrc.set(String(meta.sourceItemId), draftId);
          }
          const allStaged = selectable.every((x) => stagedBySrc.has(x.identifier));
          if (allStaged) {
            for (const x of selectable) {
              const draftId = stagedBySrc.get(x.identifier);
              if (draftId) {
                deletePresetDraftEntry(draftId);
                state.justInsertedPresetIds.delete(draftId);
              }
            }
            notifyToast('info', `已从目标 B 拆回整组「${grp.groupName}」`);
          } else {
            const toInsert = selectable.filter((x) => !stagedBySrc.has(x.identifier));
            const prep = preparePresetModulesWithMacroMode(
              toInsert,
              srcData,
              state.presetDraft?.data,
              state.insertPickerMacroMode || 'unwrap'
            );
            const created = insertModulesIntoPresetDraft(prep.finalModules, {
              sourceName: sourceTitle,
              sourceKind: 'preset',
              groupNameMap: resolvePromptGroupNameMapForPreset(srcData),
              syncPromptGroups: Boolean(state.insertPickerSyncPromptGroups),
            });
            state.justInsertedPresetIds = new Set(created);
            ensureTargetGroupsExpandedForIds(created);
            state.pendingScrollToInserted = created.length > 0;
            if (created.length > 0) {
              notifyToast('success', `已将整组「${grp.groupName}」(${created.length} 条) 缝入插入点`);
            }
          }
        } else {
          const entries = convertPresetModulesToWorldbookEntries(selectable, {
            triggerMode: state.convToWbTriggerMode,
            defaultKeyword: state.convToWbDefaultKey,
            positionMode: state.convToWbPositionMode,
            customDepth: state.convToWbDepth,
          });
          const res = insertEntriesIntoWbDraft(entries, {
            sourceName: `${sourceTitle} (预设转入)`,
            sourceKind: 'preset_convert',
          });
          state.justInsertedWbUids = new Set(res.createdUids);
          state.pendingScrollToInserted = res.createdUids.length > 0;
          if (res.createdUids.length > 0) {
            notifyToast('success', `已将整组「${grp.groupName}」(${res.createdUids.length} 条) 缝入目标世界书`);
          }
        }
        renderWorkbenchModal();
        return;
      }
      const allChecked =
        selectable.length > 0 &&
        selectable.every((x) => state.selectedPresetItemIds.has(x.identifier));
      for (const item of selectable) {
        if (allChecked) state.selectedPresetItemIds.delete(item.identifier);
        else state.selectedPresetItemIds.add(item.identifier);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'quick-insert-source-group') {
      ev.stopPropagation();
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey) return;
      const model = buildPresetGroupingModel(
        getFilteredPresetSourceItems(),
        getActivePresetSourceData()
      );
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
      if (!grp) return;
      const itemIds = grp.items
        .filter((x) => !x.isPureMarker)
        .map((x) => x.identifier);
      if (itemIds.length === 0) return;
      openOrExecuteInsertPositionPicker({
        mode: 'group',
        itemIds,
        groupLabel: grp.groupName,
      });
      return;
    }
    if (action === 'toggle-target-group-mode') {
      resetPresetDraftFromHost(false);
      const orderedItems = state.presetDraft
        ? extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder)
        : [];
      const tgtModel = state.presetDraft
        ? buildPresetGroupingModel(orderedItems, state.presetDraft.data)
        : { hasExplicitGroup: false };
      const currentlyGrouped =
        state.presetTargetGroupMode === 'grouped' ||
        (state.presetTargetGroupMode === 'auto' &&
          (tgtModel.hasExplicitGroup || orderedItems.length >= 16));
      state.presetTargetGroupMode = currentlyGrouped ? 'flat' : 'grouped';
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-preset-group') {
      if (
        ev.target.closest(
          '.st-ps-cb, .st-ps-icon-act, .st-ps-enable-pill, .st-ps-group-btn, .st-ps-group-acts'
        )
      ) {
        return;
      }
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey) return;
      if (state.expandedPresetTargetGroupKeys.has(gKey)) {
        state.expandedPresetTargetGroupKeys.delete(gKey);
        if (state.presetDraft?.data && state.justInsertedPresetIds.size > 0) {
          const ordered = extractPresetInspectItems(state.presetDraft.data).filter(
            (x) => x.inOrder
          );
          const model = buildPresetGroupingModel(ordered, state.presetDraft.data);
          const hitGroup = model.entries.find(
            (e) => e.kind === 'group' && e.groupKey === gKey
          );
          if (hitGroup) {
            for (const it of hitGroup.items) {
              state.justInsertedPresetIds.delete(it.identifier);
            }
          }
        }
      } else {
        state.expandedPresetTargetGroupKeys.add(gKey);
      }
      if (state.workspaceView === 'manage' && isDesktopSplitView(modal)) {
        state.managePresetSelected = { type: 'group', id: gKey };
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'manage-group-batch-enable') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      const gKey = actionEl.getAttribute('data-group-key');
      const enable = actionEl.getAttribute('data-enable') === '1';
      if (!gKey || !state.presetDraft) return;
      const ordered = extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder);
      const model = buildPresetGroupingModel(ordered, state.presetDraft.data);
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
      if (!grp) return;
      const ids = grp.items.filter((x) => !x.isPureMarker).map((x) => x.identifier);
      const n = batchSetPresetDraftEntriesEnabled(ids, enable);
      if (n > 0) {
        notifyToast('success', `已${enable ? '全开' : '全关'}「${grp.groupName}」(${n} 条)`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'add-draft-preset-in-group') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      const gKey = actionEl.getAttribute('data-group-key');
      if (!gKey || !state.presetDraft) return;
      const ordered = extractPresetInspectItems(state.presetDraft.data).filter((x) => x.inOrder);
      const model = buildPresetGroupingModel(ordered, state.presetDraft.data);
      const grp = model.entries.find((e) => e.kind === 'group' && e.groupKey === gKey);
      if (!grp) return;
      const createdId = addNewPresetDraftEntry();
      if (createdId) {
        attachPromptIdsToTargetBaibaiGroup(
          state.presetDraft.data,
          [createdId],
          grp.groupName,
          grp.sourceGroupId || '',
          false
        );
        ensureTargetGroupsExpandedForIds([createdId]);
        state.managePresetSelected = { type: 'entry', id: createdId };
        state.pendingScrollToInserted = true;
        notifyToast('success', `已在「${grp.groupName}」新建条目，可在右侧直接编辑`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'assign-manage-baibai-group') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      const draft = state.presetDraft;
      if (!draft || state.manageSelectedPresetIds.size === 0) return;
      const ppg = getCanonicalPresetGrouping(draft.data);
      const rawGroups = Array.isArray(ppg?.groups) ? ppg.groups : [];
      const rawPrompts = ppg?.prompts && typeof ppg.prompts === 'object' ? ppg.prompts : {};
      const countByGid = new Map();
      for (const meta of Object.values(rawPrompts)) {
        const gid = typeof meta === 'string' ? meta : String(meta?.groupId ?? '');
        if (!gid) continue;
        countByGid.set(gid, (countByGid.get(gid) || 0) + 1);
      }
      const existingGroups = rawGroups
        .map((g) => ({
          id: String(g?.id ?? ''),
          name: String(g?.name ?? '').trim(),
          count: countByGid.get(String(g?.id ?? '')) || 0,
          enabled: g?.enabled !== false && g?.disabled !== true,
        }))
        .filter((g) => g.id && g.name);

      const selectedItems = extractPresetInspectItems(draft.data)
        .filter((item) => item.inOrder && state.manageSelectedPresetIds.has(item.identifier));
      if (!selectedItems.length) return;
      const ids = selectedItems.map((item) => item.identifier);
      const picked = await promptBaibaiGroupPicker({ selectedItems, groups: existingGroups });
      if (!picked || state.presetDraft !== draft || !modal.isConnected || modal.hidden) return;
      if (!attachPromptIdsToTargetBaibaiGroup(draft.data, ids, picked.name, picked.id, picked.keepOrder)) return;
      state.manageSelectedPresetIds.clear();
      state.manageLastClickedPresetId = '';
      draft.dirty = true;
      state.presetTargetGroupMode = 'grouped';
      ensureTargetGroupsExpandedForIds(ids);
      notifyToast(
        'success',
        picked.id
          ? `已将 ${ids.length} 条预设条目归入柏宝箱分组「${escapeHtml(picked.name)}」`
          : `已新建柏宝箱分组「${escapeHtml(picked.name)}」并归入 ${ids.length} 条预设条目`
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'detach-manage-baibai-group') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      if (!state.presetDraft || state.manageSelectedPresetIds.size === 0) return;
      const ids = [...state.manageSelectedPresetIds];
      detachPromptIdsFromTargetBaibaiGroup(state.presetDraft.data, ids);
      state.manageSelectedPresetIds.clear();
      state.manageLastClickedPresetId = '';
      state.presetDraft.dirty = true;
      notifyToast('info', `已将 ${ids.length} 条预设条目移出所属分组`);
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-baibai-group-enable') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      if (!state.presetDraft) return;
      const gid = resolveManagePresetGroupId(state.presetDraft.data, actionEl);
      if (!gid) return;
      const next = toggleBaibaiGroupEnabledOnDraft(state.presetDraft.data, gid);
      state.presetDraft.dirty = true;
      notifyToast('info', next ? '已整组启用该柏宝箱分组' : '已整组停用该柏宝箱分组');
      renderWorkbenchModal();
      return;
    }
    if (action === 'rename-baibai-group') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      const prevName = actionEl.getAttribute('data-group-name') || '';
      const draft = state.presetDraft;
      if (!draft) return;
      const rawNext = await promptUserInput('重命名预设分组', '', prevName, {
        okText: '确认重命名',
        cancelText: '取消',
        placeholder: '输入新的分组名称',
      });
      const cleanNext = String(rawNext || '').trim();
      if (!cleanNext || cleanNext === prevName || state.presetDraft !== draft || !modal.isConnected || modal.hidden) return;
      const gid = resolveManagePresetGroupId(draft.data, actionEl);
      if (gid && renameBaibaiGroupOnDraft(draft.data, gid, cleanNext)) {
        draft.dirty = true;
        notifyToast('success', `已将分组重命名为「${escapeHtml(cleanNext)}」`);
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'ungroup-baibai-group') {
      ev.stopPropagation();
      resetPresetDraftFromHost(false);
      const gName = actionEl.getAttribute('data-group-name') || '该分组';
      if (!state.presetDraft) return;
      const gid = resolveManagePresetGroupId(state.presetDraft.data, actionEl);
      if (!gid) return;
      dissolveBaibaiGroupOnDraft(state.presetDraft.data, gid);
      state.presetDraft.dirty = true;
      notifyToast('info', `已解散分组「${gName}」（组内条目均完整保留）`);
      renderWorkbenchModal();
      return;
    }

    // 左侧预览与单条秒插
    if (action === 'toggle-preset-preview') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      if (!id) return;
      if (state.expandedPresetPreviewIds.has(id)) state.expandedPresetPreviewIds.delete(id);
      else state.expandedPresetPreviewIds.add(id);
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-preset-regex-preview') {
      ev.stopPropagation();
      const rxId = actionEl.getAttribute('data-regex-id');
      if (!rxId) return;
      if (state.expandedPresetRegexPreviewIds.has(rxId)) {
        state.expandedPresetRegexPreviewIds.delete(rxId);
      } else {
        state.expandedPresetRegexPreviewIds.add(rxId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-preset-script-preview') {
      ev.stopPropagation();
      const scId = actionEl.getAttribute('data-script-id');
      if (!scId) return;
      if (state.expandedPresetScriptPreviewIds.has(scId)) {
        state.expandedPresetScriptPreviewIds.delete(scId);
      } else {
        state.expandedPresetScriptPreviewIds.add(scId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-wb-preview') {
      ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      if (!Number.isInteger(uid)) return;
      if (state.expandedWbPreviewUids.has(uid)) state.expandedWbPreviewUids.delete(uid);
      else state.expandedWbPreviewUids.add(uid);
      renderWorkbenchModal();
      return;
    }
    if (action === 'quick-insert-preset-item') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      if (!id) return;
      openOrExecuteInsertPositionPicker({ mode: 'single', itemId: id });
      return;
    }
    if (action === 'quick-insert-preset-regex') {
      ev.stopPropagation();
      const rxId = actionEl.getAttribute('data-regex-id');
      if (!rxId) return;
      const allRx = extractPresetRegexInspectItems(getActivePresetSourceData());
      const found = allRx.find((r) => r.id === rxId);
      if (!found) return;
      const sourceTitle = getActivePresetSourceTitle() || '外部预设';
      const createdRx = insertRegexScriptsIntoPresetDraft([found], {
        sourceName: sourceTitle,
        sourceKind: 'preset_regex',
      });
      state.selectedPresetRegexIds.delete(rxId);
      state.justInsertedPresetIds.clear();
      state.justInsertedScriptIds.clear();
      state.justInsertedRegexIds = new Set(createdRx);
      state.mobilePane = 'right';
      state.pendingScrollToInserted = createdRx.length > 0;
      renderWorkbenchModal();
      notifyToast('success', `已将预设正则「${found.scriptName}」放进 B`);
      return;
    }
    if (action === 'quick-insert-preset-script') {
      ev.stopPropagation();
      const scId = actionEl.getAttribute('data-script-id');
      if (!scId) return;
      const srcData = getActivePresetSourceData();
      const allSc = extractPresetHelperScriptInspectItems(srcData);
      const found = allSc.find((s) => s.id === scId);
      if (!found) return;
      const sourceTitle = getActivePresetSourceTitle() || '外部预设';
      const createdSc = insertHelperScriptsIntoPresetDraft([found], {
        sourceName: sourceTitle,
        sourceKind: 'preset_script',
        sourceVariables: extractPresetHelperVariablesObject(srcData),
        syncVariables: state.insertPickerSyncScriptVars,
      });
      state.selectedPresetScriptIds.delete(scId);
      state.justInsertedPresetIds.clear();
      state.justInsertedRegexIds.clear();
      state.justInsertedScriptIds = new Set(createdSc);
      state.mobilePane = 'right';
      state.pendingScrollToInserted = createdSc.length > 0;
      renderWorkbenchModal();
      notifyToast('success', `已将预设脚本「${found.name}」放进 B`);
      return;
    }
    if (action === 'quick-insert-wb-item') {
      ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      if (!Number.isInteger(uid)) return;
      openOrExecuteInsertPositionPicker({ mode: 'single', uid });
      return;
    }

    // 左侧多选勾选（含 Shift 连选）；桌面双栏下直接缝入 B
    if (action === 'toggle-preset-regex') {
      if (ev.target.closest('.st-ps-row-btns')) return;
      const rxId = actionEl.getAttribute('data-regex-id');
      if (!rxId) return;
      if (isDesktopSplitView(modal) && isUsingPresetTarget()) {
        ev.stopPropagation();
        const allRx = extractPresetRegexInspectItems(getActivePresetSourceData());
        const found = allRx.find((r) => r.id === rxId);
        if (!found) return;
        const sourceTitle = getActivePresetSourceTitle() || '外部预设';
        const createdRx = insertRegexScriptsIntoPresetDraft([found], {
          sourceName: sourceTitle,
          sourceKind: 'preset_regex',
        });
        state.justInsertedPresetIds.clear();
        state.justInsertedScriptIds.clear();
        state.justInsertedRegexIds = new Set(createdRx);
        state.pendingScrollToInserted = createdRx.length > 0;
        renderWorkbenchModal();
        notifyToast('success', `已将预设正则「${found.scriptName}」缝入 B`);
        return;
      }
      if (state.selectedPresetRegexIds.has(rxId)) {
        state.selectedPresetRegexIds.delete(rxId);
      } else {
        state.selectedPresetRegexIds.add(rxId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'select-all-visible-preset-regex') {
      for (const rx of getFilteredPresetSourceRegexItems()) {
        state.selectedPresetRegexIds.add(rx.id);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-preset-script') {
      if (ev.target.closest('.st-ps-row-btns')) return;
      const scId = actionEl.getAttribute('data-script-id');
      if (!scId) return;
      if (isDesktopSplitView(modal) && isUsingPresetTarget()) {
        ev.stopPropagation();
        const srcData = getActivePresetSourceData();
        const allSc = extractPresetHelperScriptInspectItems(srcData);
        const found = allSc.find((s) => s.id === scId);
        if (!found) return;
        const sourceTitle = getActivePresetSourceTitle() || '外部预设';
        const createdSc = insertHelperScriptsIntoPresetDraft([found], {
          sourceName: sourceTitle,
          sourceKind: 'preset_script',
          sourceVariables: extractPresetHelperVariablesObject(srcData),
          syncVariables: state.insertPickerSyncScriptVars,
        });
        state.justInsertedPresetIds.clear();
        state.justInsertedRegexIds.clear();
        state.justInsertedScriptIds = new Set(createdSc);
        state.pendingScrollToInserted = createdSc.length > 0;
        renderWorkbenchModal();
        notifyToast('success', `已将预设脚本「${found.name}」缝入 B`);
        return;
      }
      if (state.selectedPresetScriptIds.has(scId)) {
        state.selectedPresetScriptIds.delete(scId);
      } else {
        state.selectedPresetScriptIds.add(scId);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'select-all-visible-preset-script') {
      for (const sc of getFilteredPresetSourceScriptItems()) {
        state.selectedPresetScriptIds.add(sc.id);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-preset-item') {
      if (ev.target.closest('.st-ps-row-btns')) return;
      const id = actionEl.getAttribute('data-item-id');
      if (!id) return;
      if (isDesktopSplitView(modal)) {
        ev.stopPropagation();
        const srcData = getActivePresetSourceData();
        const item = extractPresetInspectItems(srcData).find(
          (x) => !x.isPureMarker && x.identifier === id
        );
        if (!item) return;
        const sourceTitle = getActivePresetSourceTitle() || '外部预设';
        if (isUsingPresetTarget()) {
          resetPresetDraftFromHost(false);
          let existingDraftId = '';
          for (const [draftId, meta] of state.presetDraft?.stagedMeta?.entries() || []) {
            if (String(meta?.sourceItemId || '') === id) {
              existingDraftId = draftId;
              break;
            }
          }
          if (existingDraftId) {
            deletePresetDraftEntry(existingDraftId);
            state.justInsertedPresetIds.delete(existingDraftId);
            notifyToast('info', `已从目标 B 拆回「${item.name}」`);
          } else {
            const prep = preparePresetModulesWithMacroMode(
              [item],
              srcData,
              state.presetDraft?.data,
              state.insertPickerMacroMode || 'unwrap'
            );
            const created = insertModulesIntoPresetDraft(prep.finalModules, {
              sourceName: sourceTitle,
              sourceKind: 'preset',
              groupNameMap: resolvePromptGroupNameMapForPreset(srcData),
              syncPromptGroups: Boolean(state.insertPickerSyncPromptGroups),
            });
            state.justInsertedPresetIds = new Set(created);
            ensureTargetGroupsExpandedForIds(created);
            state.pendingScrollToInserted = created.length > 0;
            if (created.length > 0) {
              notifyToast('success', `已将「${item.name}」缝入插入点`);
            }
          }
        } else {
          const entries = convertPresetModulesToWorldbookEntries([item], {
            triggerMode: state.convToWbTriggerMode,
            defaultKeyword: state.convToWbDefaultKey,
            positionMode: state.convToWbPositionMode,
            customDepth: state.convToWbDepth,
          });
          const res = insertEntriesIntoWbDraft(entries, {
            sourceName: `${sourceTitle} (预设转入)`,
            sourceKind: 'preset_convert',
          });
          state.justInsertedWbUids = new Set(res.createdUids);
          state.pendingScrollToInserted = res.createdUids.length > 0;
          if (res.createdUids.length > 0) {
            notifyToast('success', `已将「${item.name}」缝入目标世界书`);
          }
        }
        renderWorkbenchModal();
        return;
      }
      const visible = getFilteredPresetSourceItems().filter((x) => !x.isPureMarker);
      const willSelect = !state.selectedPresetItemIds.has(id);

      if (ev.shiftKey && state.lastClickedPresetItemId) {
        const idxA = visible.findIndex((x) => x.identifier === state.lastClickedPresetItemId);
        const idxB = visible.findIndex((x) => x.identifier === id);
        if (idxA >= 0 && idxB >= 0) {
          const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
          for (let i = start; i <= end; i += 1) {
            if (willSelect) state.selectedPresetItemIds.add(visible[i].identifier);
            else state.selectedPresetItemIds.delete(visible[i].identifier);
          }
        }
      } else if (willSelect) {
        state.selectedPresetItemIds.add(id);
      } else {
        state.selectedPresetItemIds.delete(id);
      }
      state.lastClickedPresetItemId = id;
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-wb-item') {
      if (ev.target.closest('.st-ps-row-btns')) return;
      const uid = Number(actionEl.getAttribute('data-uid'));
      if (!Number.isInteger(uid)) return;
      if (isDesktopSplitView(modal)) {
        ev.stopPropagation();
        const item = getFilteredWorldbookSourceItems().find((x) => x.uid === uid);
        if (!item) return;
        const sourceTitle = getActiveWorldbookSourceTitle() || '外部世界书';
        if (isUsingPresetTarget()) {
          const modules = convertWorldbookEntriesToPresetModules([item], {
            positionMode: state.convToPresetPositionMode,
            customDepth: state.convToPresetDepth,
          });
          const created = insertModulesIntoPresetDraft(modules, {
            sourceName: sourceTitle,
            sourceKind: 'worldbook_convert',
          });
          state.justInsertedPresetIds = new Set(created);
          ensureTargetGroupsExpandedForIds(created);
          state.pendingScrollToInserted = created.length > 0;
          if (created.length > 0) {
            notifyToast('success', `已将「${item.title}」缝入目标预设`);
          }
        } else {
          resetWbDraftFromHost(false);
          let existingDraftUid = null;
          for (const [draftUid, meta] of state.wbDraft?.stagedMeta?.entries() || []) {
            if (Number.isInteger(meta?.sourceUid) && meta.sourceUid === uid) {
              existingDraftUid = Number(draftUid);
              break;
            }
          }
          if (existingDraftUid !== null) {
            deleteWbDraftEntry(existingDraftUid);
            state.justInsertedWbUids.delete(existingDraftUid);
            notifyToast('info', `已从目标 B 拆回「${item.title}」`);
          } else {
            const res = insertEntriesIntoWbDraft([item], {
              sourceName: sourceTitle,
              sourceKind: 'worldbook',
            });
            state.justInsertedWbUids = new Set(res.createdUids);
            state.pendingScrollToInserted = res.createdUids.length > 0;
            if (res.createdUids.length > 0) {
              notifyToast('success', `已将「${item.title}」缝入插入点`);
            }
          }
        }
        renderWorkbenchModal();
        return;
      }
      const visible = getFilteredWorldbookSourceItems();
      const willSelect = !state.selectedWbItemUids.has(uid);

      if (ev.shiftKey && state.lastClickedWbUid !== null) {
        const idxA = visible.findIndex((x) => x.uid === state.lastClickedWbUid);
        const idxB = visible.findIndex((x) => x.uid === uid);
        if (idxA >= 0 && idxB >= 0) {
          const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
          for (let i = start; i <= end; i += 1) {
            if (willSelect) state.selectedWbItemUids.add(visible[i].uid);
            else state.selectedWbItemUids.delete(visible[i].uid);
          }
        }
      } else if (willSelect) {
        state.selectedWbItemUids.add(uid);
      } else {
        state.selectedWbItemUids.delete(uid);
      }
      state.lastClickedWbUid = uid;
      renderWorkbenchModal();
      return;
    }
    if (action === 'select-all-visible-preset') {
      for (const item of getFilteredPresetSourceItems()) {
        if (!item.isPureMarker) state.selectedPresetItemIds.add(item.identifier);
      }
      if (isUsingPresetTarget()) {
        for (const rx of getFilteredPresetSourceRegexItems()) {
          state.selectedPresetRegexIds.add(rx.id);
        }
        if (state.presetSourceFilter === 'script_only') {
          for (const sc of getFilteredPresetSourceScriptItems()) {
            state.selectedPresetScriptIds.add(sc.id);
          }
        }
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'clear-selected-preset') {
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      renderWorkbenchModal();
      return;
    }
    if (action === 'select-all-visible-wb') {
      for (const item of getFilteredWorldbookSourceItems()) {
        state.selectedWbItemUids.add(item.uid);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'clear-selected-wb') {
      state.selectedWbItemUids.clear();
      renderWorkbenchModal();
      return;
    }

    // B 栏定位搜索导航（不触发插入，不重建 DOM 防键盘弹跳）
    if (action === 'preset-target-find-prev' || action === 'preset-target-find-next') {
      ev.stopPropagation();
      state.presetTargetFindIdx += action === 'preset-target-find-prev' ? -1 : 1;
      syncTargetFindInDom(modal, 'preset', { scrollToCurrent: true });
      return;
    }
    if (action === 'preset-target-find-clear') {
      ev.stopPropagation();
      state.presetTargetFind = '';
      state.presetTargetFindIdx = 0;
      const inp = modal.querySelector('[data-input="preset-target-find"]');
      if (inp) inp.value = '';
      syncTargetFindInDom(modal, 'preset', { scrollToCurrent: false });
      return;
    }
    if (action === 'wb-target-find-prev' || action === 'wb-target-find-next') {
      ev.stopPropagation();
      state.wbTargetFindIdx += action === 'wb-target-find-prev' ? -1 : 1;
      syncTargetFindInDom(modal, 'wb', { scrollToCurrent: true });
      return;
    }
    if (action === 'wb-target-find-clear') {
      ev.stopPropagation();
      state.wbTargetFind = '';
      state.wbTargetFindIdx = 0;
      const inp = modal.querySelector('[data-input="wb-target-find"]');
      if (inp) inp.value = '';
      syncTargetFindInDom(modal, 'wb', { scrollToCurrent: false });
      return;
    }

    // 右侧锚点选择（点击任意目标行 / 插在此后 / 插前 / 插后）
    if (action === 'select-preset-anchor-row') {
      const explicitPos = actionEl.getAttribute('data-anchor-pos');
      if (
        !explicitPos &&
        (ev.target.closest('.st-ps-row-btns') ||
          ev.target.closest('.st-ps-move-btn-group') ||
          ev.target.closest('.st-ps-unsew-pill') ||
          ev.target.closest('.st-ps-more-btn') ||
          ev.target.closest('.st-ps-switch') ||
          ev.target.closest('.st-ps-cb') ||
          ev.target.closest('.st-ps-inline-unsew-btn'))
      ) {
        return;
      }
      if (explicitPos) ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      if (id) {
        if (explicitPos) {
          state.presetAnchorTargetId = id;
          state.presetAnchorPos = explicitPos === 'before' ? 'before' : 'after';
        } else if (state.presetAnchorTargetId === id) {
          state.presetAnchorPos = state.presetAnchorPos === 'before' ? 'after' : 'before';
        } else {
          state.presetAnchorTargetId = id;
        }
        ensureTargetGroupsExpandedForIds([id]);
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-preset-anchor-exact') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      const pos = actionEl.getAttribute('data-pos') || 'before';
      if (id) {
        state.presetAnchorTargetId = id;
        state.presetAnchorPos = pos;
        ensureTargetGroupsExpandedForIds([id]);
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-preset-anchor-pos') {
      state.presetAnchorPos = actionEl.getAttribute('data-pos') || 'before';
      renderWorkbenchModal();
      return;
    }
    if (action === 'select-wb-anchor-row') {
      const explicitPos = actionEl.getAttribute('data-anchor-pos');
      if (
        !explicitPos &&
        (ev.target.closest('.st-ps-row-btns') ||
          ev.target.closest('.st-ps-move-btn-group') ||
          ev.target.closest('.st-ps-unsew-pill') ||
          ev.target.closest('.st-ps-more-btn') ||
          ev.target.closest('.st-ps-switch') ||
          ev.target.closest('.st-ps-cb') ||
          ev.target.closest('.st-ps-lamp') ||
          ev.target.closest('.st-ps-lamp-dot') ||
          ev.target.closest('.st-ps-order-pill') ||
          ev.target.closest('.st-ps-inline-unsew-btn'))
      ) {
        return;
      }
      if (explicitPos) ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      if (Number.isInteger(uid)) {
        if (explicitPos) {
          state.wbAnchorTargetUid = uid;
          state.wbAnchorPos = explicitPos === 'before' ? 'before' : 'after';
        } else if (Number(state.wbAnchorTargetUid) === uid) {
          state.wbAnchorPos = state.wbAnchorPos === 'before' ? 'after' : 'before';
        } else {
          state.wbAnchorTargetUid = uid;
        }
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-wb-anchor-exact') {
      ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      const pos = actionEl.getAttribute('data-pos') || 'after';
      if (Number.isInteger(uid)) {
        state.wbAnchorTargetUid = uid;
        state.wbAnchorPos = pos;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'set-wb-anchor-pos') {
      state.wbAnchorPos = actionEl.getAttribute('data-pos') || 'after';
      renderWorkbenchModal();
      return;
    }

    // 分步插入到右侧草稿
    if (action === 'stage-preset-into-preset') {
      const n = stageCheckedItemsIntoTargetPreset({ fromWorldbook: false });
      if (n > 0) renderWorkbenchModal();
      return;
    }
    if (action === 'stage-wb-into-preset') {
      const n = stageCheckedItemsIntoTargetPreset({ fromWorldbook: true });
      if (n > 0) renderWorkbenchModal();
      return;
    }
    if (action === 'stage-wb-into-wb') {
      stageCheckedItemsIntoTargetWb({ fromPreset: false });
      renderWorkbenchModal();
      return;
    }
    if (action === 'stage-preset-into-wb') {
      stageCheckedItemsIntoTargetWb({ fromPreset: true });
      renderWorkbenchModal();
      return;
    }

    // 右侧草稿行操作（上下移动、启用、展开编辑、一键剥壳、删除、重置）
    if (action === 'unwrap-draft-preset-setvar') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        const nextContent = unwrapSetvarContent(p.content);
        if (nextContent !== p.content) {
          p.content = nextContent;
          state.presetDraft.dirty = true;
          notifyToast('success', `已剥去「${p.name || id}」的 setvar 变量壳，转为直出提示词`);
          renderWorkbenchModal();
        }
      }
      return;
    }
    if (action === 'expand-draft-preset-content') {
      ev.stopPropagation();
      openPresetContentEditor(actionEl.getAttribute('data-item-id'));
      return;
    }
    if (action === 'move-draft-preset-item') {
      ev.stopPropagation();
      stepMovePresetDraftEntry(
        actionEl.getAttribute('data-item-id'),
        actionEl.getAttribute('data-dir')
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-preset-enable') {
      ev.stopPropagation();
      togglePresetDraftEntryEnabled(actionEl.getAttribute('data-item-id'));
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-preset-expand') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      if (!id) return;
      if (state.workspaceView === 'manage' && isDesktopSplitView(modal)) {
        state.managePresetSelected = { type: 'entry', id };
        ensureTargetGroupsExpandedForIds([id]);
        renderWorkbenchModal();
        return;
      }
      if (state.expandedTargetPresetIds.has(id)) state.expandedTargetPresetIds.delete(id);
      else state.expandedTargetPresetIds.add(id);
      renderWorkbenchModal();
      return;
    }
    if (action === 'duplicate-draft-preset-item') {
      ev.stopPropagation();
      const draft = state.presetDraft;
      const id = duplicatePresetDraftPrompt(draft?.data, actionEl.getAttribute('data-item-id'));
      if (!id) return;
      draft.dirty = true;
      state.expandedTargetPresetIds.add(id);
      state.justInsertedPresetIds = new Set([id]);
      ensureTargetGroupsExpandedForIds([id]);
      if (state.workspaceView === 'manage') state.managePresetSelected = { type: 'entry', id };
      state.pendingScrollToInserted = true;
      renderWorkbenchModal();
      return;
    }
    if (action === 'delete-draft-preset-item') {
      ev.stopPropagation();
      const id = actionEl.getAttribute('data-item-id');
      const wasStaged = state.presetDraft?.stagedMeta?.get(id);
      deletePresetDraftEntry(id);
      state.justInsertedPresetIds.delete(id);
      if (state.presetDraft) {
        state.presetDraft.dirty =
          state.presetDraft.stagedMeta.size > 0 ||
          (state.presetDraft.stagedRegexMeta?.size || 0) > 0 ||
          (state.presetDraft.stagedScriptMeta?.size || 0) > 0 ||
          state.presetDraft.dirty;
      }
      if (wasStaged) {
        notifyToast('info', `已从 B 拆回「${wasStaged.name || id}」`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-regex-organize') {
      ev.stopPropagation();
      state.manageRegexOrganize = !state.manageRegexOrganize;
      if (state.manageRegexOrganize) state.manageRegexCollapsed = false;
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-regex-collapse') {
      ev.stopPropagation();
      state.manageRegexCollapsed = !state.manageRegexCollapsed;
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-manage-script-collapse') {
      ev.stopPropagation();
      state.manageScriptCollapsed = !state.manageScriptCollapsed;
      renderWorkbenchModal();
      return;
    }
    if (action === 'move-draft-preset-regex') {
      ev.stopPropagation();
      stepMovePresetDraftRegex(
        actionEl.getAttribute('data-regex-id'),
        actionEl.getAttribute('data-dir')
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-regex-enable') {
      ev.stopPropagation();
      togglePresetDraftRegexEnabled(actionEl.getAttribute('data-regex-id'));
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-regex-expand') {
      if (
        ev.target.closest('.st-ps-cb') ||
        ev.target.closest('.st-ps-inline-unsew-btn') ||
        (ev.target.closest('.st-ps-row-btns') && !actionEl.classList.contains('st-ps-icon-act'))
      ) {
        return;
      }
      ev.stopPropagation();
      const rxId = actionEl.getAttribute('data-regex-id');
      if (!rxId) return;
      if (state.workspaceView === 'manage' && isDesktopSplitView(modal)) {
        state.managePresetSelected = { type: 'regex', id: rxId };
        renderWorkbenchModal();
        return;
      }
      if (state.expandedTargetRegexIds.has(rxId)) state.expandedTargetRegexIds.delete(rxId);
      else state.expandedTargetRegexIds.add(rxId);
      renderWorkbenchModal();
      return;
    }
    if (action === 'delete-draft-preset-regex') {
      ev.stopPropagation();
      const rxId = actionEl.getAttribute('data-regex-id');
      const wasStaged = state.presetDraft?.stagedRegexMeta?.get(rxId);
      deletePresetDraftRegex(rxId);
      if (wasStaged) {
        notifyToast('info', `已从 B 拆回预设正则「${wasStaged.name || rxId}」`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'move-draft-preset-script') {
      ev.stopPropagation();
      stepMovePresetDraftScript(
        actionEl.getAttribute('data-script-id'),
        actionEl.getAttribute('data-dir')
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-script-enable') {
      ev.stopPropagation();
      togglePresetDraftScriptEnabled(actionEl.getAttribute('data-script-id'));
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-script-expand') {
      if (
        ev.target.closest('.st-ps-cb') ||
        ev.target.closest('.st-ps-inline-unsew-btn') ||
        (ev.target.closest('.st-ps-row-btns') && !actionEl.classList.contains('st-ps-icon-act'))
      ) {
        return;
      }
      ev.stopPropagation();
      const scId = actionEl.getAttribute('data-script-id');
      if (!scId) return;
      if (state.workspaceView === 'manage' && isDesktopSplitView(modal)) {
        state.managePresetSelected = { type: 'script', id: scId };
        renderWorkbenchModal();
        return;
      }
      if (state.expandedTargetScriptIds.has(scId)) state.expandedTargetScriptIds.delete(scId);
      else state.expandedTargetScriptIds.add(scId);
      renderWorkbenchModal();
      return;
    }
    if (action === 'delete-draft-preset-script') {
      ev.stopPropagation();
      const scId = actionEl.getAttribute('data-script-id');
      const wasStaged = state.presetDraft?.stagedScriptMeta?.get(scId);
      deletePresetDraftScript(scId);
      if (wasStaged) {
        notifyToast('info', `已从 B 拆回预设脚本「${wasStaged.name || scId}」`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'unstitch-all-staged-preset') {
      ev.stopPropagation();
      const ids = [...(state.presetDraft?.stagedMeta?.keys() || [])];
      const rxIds = [...(state.presetDraft?.stagedRegexMeta?.keys() || [])];
      const scIds = [...(state.presetDraft?.stagedScriptMeta?.keys() || [])];
      for (const id of ids) {
        deletePresetDraftEntry(id);
        state.justInsertedPresetIds.delete(id);
      }
      for (const rxId of rxIds) {
        deletePresetDraftRegex(rxId);
        state.justInsertedRegexIds.delete(rxId);
      }
      for (const scId of scIds) {
        deletePresetDraftScript(scId);
        state.justInsertedScriptIds.delete(scId);
      }
      if (state.presetDraft) state.presetDraft.dirty = false;
      notifyToast(
        'success',
        `已全部拆回本次新放入的 ${ids.length + rxIds.length + scIds.length} 项`
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'unstitch-staged-preset-source') {
      ev.stopPropagation();
      const srcName = actionEl.getAttribute('data-source-name') || '';
      const ids = [];
      const rxIds = [];
      const scIds = [];
      for (const [id, meta] of state.presetDraft?.stagedMeta?.entries() || []) {
        if (String(meta?.sourceName || '') === srcName) ids.push(id);
      }
      for (const [rxId, meta] of state.presetDraft?.stagedRegexMeta?.entries() || []) {
        if (String(meta?.sourceName || '') === srcName) rxIds.push(rxId);
      }
      for (const [scId, meta] of state.presetDraft?.stagedScriptMeta?.entries() || []) {
        if (String(meta?.sourceName || '') === srcName) scIds.push(scId);
      }
      for (const id of ids) {
        deletePresetDraftEntry(id);
        state.justInsertedPresetIds.delete(id);
      }
      for (const rxId of rxIds) {
        deletePresetDraftRegex(rxId);
        state.justInsertedRegexIds.delete(rxId);
      }
      for (const scId of scIds) {
        deletePresetDraftScript(scId);
        state.justInsertedScriptIds.delete(scId);
      }
      if (state.presetDraft) {
        state.presetDraft.dirty =
          state.presetDraft.stagedMeta.size > 0 ||
          (state.presetDraft.stagedRegexMeta?.size || 0) > 0 ||
          (state.presetDraft.stagedScriptMeta?.size || 0) > 0;
      }
      notifyToast(
        'success',
        `已从 B 拆回来自「${srcName}」的 ${ids.length + rxIds.length + scIds.length} 项`
      );
      renderWorkbenchModal();
      return;
    }
    if (action === 'reset-preset-draft') {
      state.justInsertedPresetIds.clear();
      state.justInsertedRegexIds.clear();
      state.justInsertedScriptIds.clear();
      resetPresetDraftFromHost(true);
      renderWorkbenchModal();
      return;
    }

    if (action === 'move-draft-wb-item') {
      ev.stopPropagation();
      stepMoveWbDraftEntry(actionEl.getAttribute('data-uid'), actionEl.getAttribute('data-dir'));
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-target-wb-enable') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      const entry = state.wbDraft?.data?.entries?.[String(u)];
      if (entry) {
        entry.disable = !entry.disable;
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'toggle-target-wb-lamp') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      const entry = state.wbDraft?.data?.entries?.[String(u)];
      if (entry) {
        entry.constant = !entry.constant;
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'toggle-target-wb-expand') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      if (state.workspaceView === 'manage' && isDesktopSplitView(modal)) {
        state.manageWbSelectedUid = u;
        renderWorkbenchModal();
        return;
      }
      if (state.expandedTargetWbUids.has(u)) state.expandedTargetWbUids.delete(u);
      else state.expandedTargetWbUids.add(u);
      renderWorkbenchModal();
      return;
    }
    if (action === 'open-wb-adv-help') {
      ev.stopPropagation();
      openWbAdvancedHelpDialog();
      return;
    }
    if (action === 'toggle-wb-adv-panel') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      if (state.expandedWbAdvancedUids.has(u)) state.expandedWbAdvancedUids.delete(u);
      else state.expandedWbAdvancedUids.add(u);
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-draft-wb-logic') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      const logic = Number(actionEl.getAttribute('data-logic')) || 0;
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.selective = true;
        e.selectiveLogic = logic;
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        e.extensions.selectiveLogic = logic;
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'toggle-draft-wb-adv-flag') {
      ev.stopPropagation();
      const u = Number(actionEl.getAttribute('data-uid'));
      const flag = actionEl.getAttribute('data-flag');
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e && flag) {
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        if (flag === 'excludeRecursion') {
          e.excludeRecursion = !e.excludeRecursion;
          e.extensions.exclude_recursion = e.excludeRecursion;
        } else if (flag === 'preventRecursion') {
          e.preventRecursion = !e.preventRecursion;
          e.extensions.prevent_recursion = e.preventRecursion;
        } else if (flag === 'delayUntilRecursion') {
          e.delayUntilRecursion = Number(e.delayUntilRecursion) > 0 ? 0 : 1;
          e.extensions.delay_until_recursion = e.delayUntilRecursion;
        }
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
      return;
    }
    if (action === 'add-draft-preset-item') {
      ev.stopPropagation();
      if (state.managePresetFilter === 'enabled_only') {
        state.managePresetFilter = 'all_ordered';
      }
      if (state.workspaceView === 'manage') {
        state.manageOrganize.preset = false;
        state.manageSelectedPresetIds.clear();
        state.manageLastClickedPresetId = '';
        state.manageSearch = '';
      }
      const createdId = addNewPresetDraftEntry();
      if (createdId) state.managePresetSelected = { type: 'entry', id: createdId };
      state.pendingScrollToInserted = Boolean(createdId);
      renderWorkbenchModal();
      return;
    }
    if (action === 'import-host-resource') {
      ev.stopPropagation();
      const expect =
        actionEl.getAttribute('data-expect') ||
        (state.manageDomain === 'worldbook' ? 'worldbook' : 'preset');
      const fileInput = modal.querySelector('#stm_ps_host_import_input');
      if (fileInput) {
        fileInput.setAttribute('data-expect', expect);
        fileInput.value = '';
        fileInput.click();
      }
      return;
    }
    if (action === 'open-native-drawer') {
      ev.stopPropagation();
      const drawerKey = actionEl.getAttribute('data-drawer') || 'preset';
      if (typeof window.__starportOpenNativeDrawer === 'function') {
        window.__starportOpenNativeDrawer(drawerKey);
      } else {
        const holder = drawerKey === 'worldinfo' ? 'WI-SP-button' : 'ai-config-button';
        const toggle = document.querySelector(`#${holder} > .drawer-toggle`);
        if (toggle) {
          if (window.jQuery) window.jQuery(toggle).trigger('click');
          else toggle.click();
        }
      }
      return;
    }
    if (action === 'rename-host-preset') {
      ev.stopPropagation();
      await handleRenameCurrentHostPreset();
      return;
    }
    if (action === 'rename-host-wb') {
      ev.stopPropagation();
      await handleRenameCurrentHostWb();
      return;
    }
    if (action === 'delete-host-preset') {
      ev.stopPropagation();
      await handleDeleteCurrentHostPreset();
      return;
    }
    if (action === 'delete-host-wb') {
      ev.stopPropagation();
      await handleDeleteCurrentHostWb();
      return;
    }
    if (action === 'add-draft-wb-item') {
      ev.stopPropagation();
      if (state.workspaceView === 'manage') {
        state.manageOrganize.worldbook = false;
        state.manageSelectedWbUids.clear();
        state.manageLastClickedWbUid = null;
        state.manageSearch = '';
        state.manageWbFilter = 'all';
      }
      const createdUid = addNewWbDraftEntry();
      if (createdUid !== null) state.manageWbSelectedUid = createdUid;
      renderWorkbenchModal();
      if (createdUid !== null) {
        const listEl = document.querySelector('#stm_ps_workbench_modal [data-scroll-id="manage-list"]');
        if (listEl) listEl.scrollTop = 0;
      }
      return;
    }
    if (action === 'delete-draft-wb-item') {
      ev.stopPropagation();
      const uid = Number(actionEl.getAttribute('data-uid'));
      const wasStaged = state.wbDraft?.stagedMeta?.get(uid);
      const rawEntry = state.wbDraft?.data?.entries?.[String(uid)];
      const dynInfo = !wasStaged && rawEntry ? detectDynamicMemoryWorldEntry(rawEntry.comment || rawEntry.key?.[0] || '') : null;
      if (dynInfo) {
        const draft = state.wbDraft;
        const original = JSON.stringify(rawEntry);
        if (!await confirmText('手动移除记忆快照？',
          `条目「${rawEntry.comment || `#${uid}`}」是 ${dynInfo.badge} 自动维护的实时记忆快照。`, '移除')) return;
        if (!state.modalOpen || state.wbDraft !== draft || draft.data.entries[String(uid)] !== rawEntry ||
            draft.stagedMeta?.has(uid) || JSON.stringify(rawEntry) !== original) return;
      }
      deleteWbDraftEntry(uid);
      state.justInsertedWbUids.delete(uid);
      if (wasStaged) {
        notifyToast('info', `已从 B 拆回「${wasStaged.name || `#${uid}`}」`);
      }
      renderWorkbenchModal();
      return;
    }
    if (action === 'unstitch-all-staged-wb') {
      ev.stopPropagation();
      const uids = [...(state.wbDraft?.stagedMeta?.keys() || [])];
      for (const u of uids) {
        deleteWbDraftEntry(u);
        state.justInsertedWbUids.delete(Number(u));
      }
      if (state.wbDraft) state.wbDraft.dirty = false;
      notifyToast('success', `已全部拆回本次新放入的 ${uids.length} 条设定`);
      renderWorkbenchModal();
      return;
    }
    if (action === 'unstitch-staged-wb-source') {
      ev.stopPropagation();
      const srcName = actionEl.getAttribute('data-source-name') || '';
      const uids = [];
      for (const [u, meta] of state.wbDraft?.stagedMeta?.entries() || []) {
        if (String(meta?.sourceName || '') === srcName) uids.push(Number(u));
      }
      for (const u of uids) {
        deleteWbDraftEntry(u);
        state.justInsertedWbUids.delete(Number(u));
      }
      if (state.wbDraft) {
        state.wbDraft.dirty = state.wbDraft.stagedMeta.size > 0;
      }
      notifyToast('success', `已从 B 拆回来自「${srcName}」的 ${uids.length} 条设定`);
      renderWorkbenchModal();
      return;
    }
    if (action === 'reset-wb-draft') {
      state.justInsertedWbUids.clear();
      resetWbDraftFromHost(true);
      renderWorkbenchModal();
      return;
    }

    // 历史批次抽屉与保存动作
    if (action === 'toggle-preset-history-drawer') {
      state.presetShowHistoryDrawer = !state.presetShowHistoryDrawer;
      renderWorkbenchModal();
      return;
    }
    if (action === 'toggle-wb-history-drawer') {
      state.wbShowHistoryDrawer = !state.wbShowHistoryDrawer;
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-preset-save-mode') {
      state.presetSaveMode = actionEl.getAttribute('data-save-mode') || 'save_as';
      renderWorkbenchModal();
      return;
    }
    if (action === 'set-wb-save-mode') {
      state.wbSaveMode = actionEl.getAttribute('data-save-mode') || 'save_as';
      renderWorkbenchModal();
      return;
    }
    if (action === 'backup-base-preset') {
      const data = readHostOpenAiPreset(state.presetTargetName);
      if (data) downloadJsonFile(`${state.presetTargetName}_备份.json`, data);
      return;
    }
    if (action === 'backup-base-wb') {
      if (state.wbTargetName && state.wbTargetName !== '__NEW_BLANK__') {
        const data = await readHostWorldbook(state.wbTargetName);
        downloadJsonFile(`${state.wbTargetName}_备份.json`, data);
      }
      return;
    }
    if (action === 'execute-preset-stitch') {
      const explicitSaveMode = actionEl.getAttribute('data-save-mode') || '';
      if (explicitSaveMode === 'save_as' && (state.workspaceView === 'stitch' || actionEl.hasAttribute('data-manage-save'))) {
        const draft = state.presetDraft;
        const name = await promptUserInput('另存预设', '', state.presetNewName || `${state.presetTargetName}_缝合`, {
          placeholder: '输入新预设名称…',
        });
        if (name === null || state.presetDraft !== draft || !modal.isConnected || modal.hidden) return;
        const cleanName = sanitizeFileStem(name, '');
        if (!cleanName) {
          notifyToast('warning', '请输入有效的预设名称');
          return;
        }
        state.presetNewName = cleanName;
        state.presetNewNameDirty = true;
      }
      await commitPresetDraftSave({ fromWorldbook: false, downloadOnly: false, explicitSaveMode });
      return;
    }
    if (action === 'download-stitched-preset') {
      await commitPresetDraftSave({ fromWorldbook: false, downloadOnly: true });
      return;
    }
    if (action === 'execute-wb-to-preset') {
      const explicitSaveMode = actionEl.getAttribute('data-save-mode') || '';
      if (explicitSaveMode === 'save_as' && !modal.querySelector('.st-ps-save-input')) {
        const defaultName = state.presetNewName || `${state.presetTargetName || '预设'}_缝合`;
        const nextName = await promptUserInput('另存为新预设', '输入新预设名称：', defaultName, {
          okText: '另存预设',
          cancelText: '取消',
          placeholder: '输入新预设名称…',
        });
        if (!nextName || !String(nextName).trim()) return;
        state.presetNewName = String(nextName).trim();
        state.presetNewNameDirty = true;
      }
      await commitPresetDraftSave({ fromWorldbook: true, downloadOnly: false, explicitSaveMode });
      return;
    }
    if (action === 'download-wb-to-preset') {
      await commitPresetDraftSave({ fromWorldbook: true, downloadOnly: true });
      return;
    }
    if (action === 'execute-wb-stitch') {
      const explicitSaveMode = actionEl.getAttribute('data-save-mode') || '';
      if (explicitSaveMode === 'save_as' && (state.workspaceView === 'stitch' || actionEl.hasAttribute('data-manage-save'))) {
        const draft = state.wbDraft;
        const name = await promptUserInput(state.wbTargetName === '__NEW_BLANK__' ? '保存新世界书' : '另存世界书', '', state.wbNewName || (state.wbTargetName === '__NEW_BLANK__' ? '' : `${state.wbTargetName}_缝合`), {
          placeholder: '输入新世界书名称…',
        });
        if (name === null || state.wbDraft !== draft || !modal.isConnected || modal.hidden) return;
        const cleanName = sanitizeFileStem(name, '');
        if (!cleanName) {
          notifyToast('warning', '请输入有效的世界书名称');
          return;
        }
        state.wbNewName = cleanName;
        state.wbNewNameDirty = true;
      }
      await commitWbDraftSave({ fromPreset: false, downloadOnly: false, explicitSaveMode });
      return;
    }
    if (action === 'download-stitched-wb') {
      await commitWbDraftSave({ fromPreset: false, downloadOnly: true });
      return;
    }
    if (action === 'execute-preset-to-wb') {
      const explicitSaveMode = actionEl.getAttribute('data-save-mode') || '';
      const isBlank = state.wbTargetName === '__NEW_BLANK__';
      if ((explicitSaveMode === 'save_as' || isBlank) && !modal.querySelector('.st-ps-save-input')) {
        const defaultName = state.wbNewName || (isBlank ? '新建世界书' : `${state.wbTargetName || '世界书'}_缝合`);
        const nextName = await promptUserInput('另存为新世界书', '输入世界书名称：', defaultName, {
          okText: '保存世界书',
          cancelText: '取消',
          placeholder: '输入世界书名称…',
        });
        if (!nextName || !String(nextName).trim()) return;
        state.wbNewName = String(nextName).trim();
        state.wbNewNameDirty = true;
      }
      await commitWbDraftSave({ fromPreset: true, downloadOnly: false, explicitSaveMode });
      return;
    }
    if (action === 'download-preset-to-wb') {
      await commitWbDraftSave({ fromPreset: true, downloadOnly: true });
      return;
    }
    if (action === 'unstitch-preset-batch') {
      const batchId = actionEl.getAttribute('data-batch-id');
      if (batchId) await handleUnstitchPresetBatch(batchId);
      return;
    }
    if (action === 'unstitch-wb-batch') {
      const batchId = actionEl.getAttribute('data-batch-id');
      if (batchId) await handleUnstitchWorldbookBatch(batchId);
      return;
    }
    if (action === 'perform-self-update') {
      await performExtensionSelfUpdate();
      return;
    }
    if (action === 'dismiss-update-banner') {
      state.updateDismissedThisSession = true;
      renderWorkbenchModal();
    }
  });

  onWorkbench('change', async (ev) => {
    const target = ev.target;
    if (target.id === 'stm_ps_hidden_file_input') {
      const expect = target.getAttribute('data-expect') || 'preset';
      await handleExternalJsonFilesSelected(target.files, expect);
      return;
    }
    if (target.id === 'stm_ps_host_import_input') {
      const expect = target.getAttribute('data-expect') || 'preset';
      await handleDirectHostImportFilesSelected(target.files, expect);
      return;
    }
    if (target.hasAttribute?.('data-row-jump-kind')) {
      commitRowJumpFromInput(target);
      return;
    }
    if (target.hasAttribute?.('data-order-uid')) {
      commitWbOrderFromInput(target);
      return;
    }

    if (inWbInjectionPreview() && target.dataset.input === 'edit-draft-wb-depth') {
      renderWorkbenchModal();
      return;
    }
    const changeKey = target.getAttribute('data-change');
    if (!changeKey) return;

    if (changeKey === 'manage-preset-filter') {
      state.managePresetFilter = target.value || 'all_ordered';
      renderWorkbenchModal();
      return;
    }
    if (changeKey === 'manage-wb-filter') {
      state.manageWbFilter = target.value || 'all';
      renderWorkbenchModal();
      return;
    }
    if (changeKey === 'toggle-wb-auto-sync-order') {
      state.wbAutoSyncOrderOnMove = Boolean(target.checked);
      renderWorkbenchModal();
      return;
    }

    if (changeKey === 'unified-any-source-select') {
      const val = String(target.value || '');
      const curTgtDomain = isUsingPresetTarget() ? 'preset' : 'worldbook';
      if (val.startsWith('preset_ext::')) {
        state.presetSourceType = 'external';
        state.presetSourceKey = val.slice('preset_ext::'.length);
        state.selectedPresetItemIds.clear();
        state.selectedPresetRegexIds.clear();
        state.selectedPresetScriptIds.clear();
        applySourceTargetDomainPair('preset', curTgtDomain);
      } else if (val.startsWith('preset_host::')) {
        state.presetSourceType = 'host';
        state.presetSourceKey = val.slice('preset_host::'.length);
        state.selectedPresetItemIds.clear();
        state.selectedPresetRegexIds.clear();
        state.selectedPresetScriptIds.clear();
        applySourceTargetDomainPair('preset', curTgtDomain);
      } else if (val.startsWith('wb_ext::')) {
        state.wbSourceType = 'external';
        state.wbSourceKey = val.slice('wb_ext::'.length);
        state.selectedWbItemUids.clear();
        applySourceTargetDomainPair('worldbook', curTgtDomain);
      } else if (val.startsWith('wb_host::')) {
        state.wbSourceType = 'host';
        state.wbSourceKey = val.slice('wb_host::'.length);
        state.selectedWbItemUids.clear();
        applySourceTargetDomainPair('worldbook', curTgtDomain);
      }
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
    } else if (changeKey === 'unified-any-target-select') {
      const val = String(target.value || '');
      const curSrcDomain = isUsingPresetSource() ? 'preset' : 'worldbook';
      if (val.startsWith('preset_target::')) {
        if (state.workspaceView === 'manage') return applyPickedResourceValue('target', val);
        state.presetTargetName = val.slice('preset_target::'.length);
        state.presetNewNameDirty = false;
        applySourceTargetDomainPair(curSrcDomain, 'preset');
        await ensureActiveResourcesHydrated();
        resetPresetDraftFromHost(true);
      } else if (val.startsWith('wb_target::')) {
        if (state.workspaceView === 'manage') return applyPickedResourceValue('target', val);
        state.wbTargetName = val.slice('wb_target::'.length);
        state.wbNewNameDirty = false;
        if (state.wbTargetName === '__NEW_BLANK__') state.wbSaveMode = 'save_as';
        applySourceTargetDomainPair(curSrcDomain, 'worldbook');
        await ensureActiveResourcesHydrated();
        resetWbDraftFromHost(true);
      }
      renderWorkbenchModal();
    } else if (changeKey === 'unified-preset-source-select') {
      const val = String(target.value || '');
      if (val.startsWith('ext::')) {
        state.presetSourceType = 'external';
        state.presetSourceKey = val.slice(5);
      } else if (val.startsWith('host::')) {
        state.presetSourceType = 'host';
        state.presetSourceKey = val.slice(6);
      } else {
        state.presetSourceKey = val;
      }
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
    } else if (changeKey === 'unified-wb-source-select') {
      const val = String(target.value || '');
      if (val.startsWith('ext::')) {
        state.wbSourceType = 'external';
        state.wbSourceKey = val.slice(5);
      } else if (val.startsWith('host::')) {
        state.wbSourceType = 'host';
        state.wbSourceKey = val.slice(6);
      } else {
        state.wbSourceKey = val;
      }
      state.selectedWbItemUids.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
    } else if (changeKey === 'preset-filter-select') {
      state.presetSourceFilter = target.value || 'custom';
      renderWorkbenchModal();
    } else if (changeKey === 'wb-filter-select') {
      state.wbSourceFilter = target.value || 'all';
      renderWorkbenchModal();
    } else if (changeKey === 'preset-save-mode-select') {
      state.presetSaveMode = target.value || 'save_as';
      renderWorkbenchModal();
    } else if (changeKey === 'wb-save-mode-select') {
      state.wbSaveMode = target.value || 'save_as';
      renderWorkbenchModal();
    } else if (changeKey === 'preset-source-select') {
      state.presetSourceKey = target.value;
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
    } else if (changeKey === 'wb-source-select') {
      state.wbSourceKey = target.value;
      state.selectedWbItemUids.clear();
      await ensureActiveResourcesHydrated();
      renderWorkbenchModal();
    } else if (changeKey === 'preset-target-select') {
      if (state.workspaceView === 'manage') return applyPickedResourceValue('target', 'preset_target::' + target.value);
      state.presetTargetName = target.value;
      state.presetNewNameDirty = false;
      await ensureActiveResourcesHydrated();
      resetPresetDraftFromHost(true);
      renderWorkbenchModal();
    } else if (changeKey === 'preset-anchor-target-select') {
      state.presetAnchorTargetId = target.value;
      renderWorkbenchModal();
    } else if (changeKey === 'preset-switch-active') {
      state.presetSwitchActiveAfterSave = Boolean(target.checked);
    } else if (changeKey === 'preset-add-prefix') {
      state.presetAddSourcePrefix = Boolean(target.checked);
    } else if (changeKey === 'wb-target-select') {
      if (state.workspaceView === 'manage') return applyPickedResourceValue('target', 'wb_target::' + target.value);
      state.wbTargetName = target.value;
      state.wbNewNameDirty = false;
      if (state.wbTargetName === '__NEW_BLANK__') state.wbSaveMode = 'save_as';
      await ensureActiveResourcesHydrated();
      resetWbDraftFromHost(true);
      renderWorkbenchModal();
    } else if (changeKey === 'wb-anchor-target-select') {
      const v = target.value;
      state.wbAnchorTargetUid = v === '__TOP__' || v === '__BOTTOM__' ? v : Number(v);
      renderWorkbenchModal();
    } else if (changeKey === 'wb-conflict-strategy') {
      state.wbConflictStrategy = target.value;
    } else if (changeKey === 'wb-add-prefix') {
      state.wbAddSourcePrefix = Boolean(target.checked);
    } else if (changeKey === 'conv-to-wb-trigger') {
      state.convToWbTriggerMode = target.value;
      renderWorkbenchModal();
    } else if (changeKey === 'conv-to-wb-pos') {
      state.convToWbPositionMode = target.value;
      renderWorkbenchModal();
    } else if (changeKey === 'conv-to-preset-pos-mode') {
      state.convToPresetPositionMode = target.value;
      renderWorkbenchModal();
    } else if (changeKey === 'edit-draft-preset-role') {
      const id = target.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        p.role = target.value;
        state.presetDraft.dirty = true;
        renderWorkbenchModal();
      }
    } else if (changeKey === 'edit-draft-preset-injpos') {
      const id = target.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        p.injection_position = Number(target.value);
        state.presetDraft.dirty = true;
        renderWorkbenchModal();
      }
    } else if (changeKey === 'toggle-insert-picker-include-regexes') {
      state.insertPickerIncludeMatchedRegexes = Boolean(target.checked);
    } else if (changeKey === 'toggle-insert-picker-sync-groups') {
      state.insertPickerSyncPromptGroups = Boolean(target.checked);
    } else if (changeKey === 'toggle-insert-picker-sync-script-vars') {
      state.insertPickerSyncScriptVars = Boolean(target.checked);
    } else if (changeKey === 'edit-draft-wb-constant') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.constant = target.value === '1';
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
    } else if (changeKey === 'edit-draft-wb-pos') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        const nextPos = Number(target.value);
        e.position = nextPos;
        if (e.extensions && typeof e.extensions === 'object') {
          e.extensions.position = nextPos;
        }
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
    } else if (changeKey === 'edit-draft-wb-role') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        const nextRole = [0, 1, 2].includes(Number(target.value)) ? Number(target.value) : 0;
        e.role = nextRole;
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        e.extensions.role = nextRole;
        state.wbDraft.dirty = true;
        renderWorkbenchModal();
      }
    }
  });

  // Browsers can emit both compositionend and a final input for one IME
  // commit. Keep the original input, its caret and the desktop editor alive.
  const lastSearchValue = new WeakMap();
  const applySearchInputRender = (target, inputKey) => {
    if (lastSearchValue.get(target) === target.value) return;
    lastSearchValue.set(target, target.value);
    if (inputKey === 'resource-picker-search') {
      updateResourcePickerList(modal);
      return;
    }
    if (inputKey === 'manage-search') {
      if (state.manageDomain === 'preset') state.managePresetSearchLimit = SEARCH_BATCH;
      else state.manageWbSearchLimit = SEARCH_BATCH;
      const pane = target.closest('.st-ps-manage-pane');
      const list = pane.querySelector('[data-scroll-id="manage-list"]');
      const { listHtml, toolbarHtml } = renderStandaloneManagePaneHtml({ searchOnly: true });
      closeManagePopover(modal);
      list.scrollTop = 0;
      pane.querySelector('.st-ps-flat-toolbar').innerHTML = toolbarHtml;
      list.innerHTML = listHtml;
      refreshTokenRows(modal);
      return;
    }
    if (inputKey === 'insert-pos-picker-search') {
      const list = modal.querySelector('[data-scroll-id="insert-pos-picker-list"]');
      list.scrollTop = 0;
      list.innerHTML = renderInsertPositionPickerPopoverHtml(true);
      return;
    }
    if (inputKey === 'preset-source-search' || inputKey === 'wb-source-search') {
      const pane = target.closest('.st-ps-pane');
      const next = document.createElement('template');
      next.innerHTML = inputKey === 'preset-source-search' ? renderPresetSourcePaneHtml() : renderWorldbookSourcePaneHtml();
      for (const selector of ['.st-ps-list-meta', '.st-ps-list']) {
        pane.querySelector(selector).replaceWith(next.content.querySelector(selector));
      }
    }
  };

  modal.addEventListener('compositionend', (ev) => {
    const target = ev.target;
    if (target) composingInputs.delete(target);
    const inputKey = target?.getAttribute?.('data-input');
    if (!inputKey) return;
    if (inputKey === 'preset-target-find') {
      state.presetTargetFind = target.value;
      state.presetTargetFindIdx = 0;
      syncTargetFindInDom(modal, 'preset', { scrollToCurrent: true });
      return;
    }
    if (inputKey === 'wb-target-find') {
      state.wbTargetFind = target.value;
      state.wbTargetFindIdx = 0;
      syncTargetFindInDom(modal, 'wb', { scrollToCurrent: true });
      return;
    }
    if (inputKey === 'manage-search') {
      state.manageSearch = target.value;
      applySearchInputRender(target, inputKey);
    } else if (inputKey === 'resource-picker-search') {
      state.pickerSearch = target.value;
      applySearchInputRender(target, inputKey);
    } else if (inputKey === 'insert-pos-picker-search') {
      state.insertPickerSearch = target.value;
      applySearchInputRender(target, inputKey);
    } else if (inputKey === 'preset-source-search') {
      state.presetSourceSearch = target.value;
      applySearchInputRender(target, inputKey);
    } else if (inputKey === 'wb-source-search') {
      state.wbSourceSearch = target.value;
      applySearchInputRender(target, inputKey);
    }
  });

  onWorkbench('input', (ev) => {
    const target = ev.target;
    const inputKey = target.getAttribute('data-input');
    if (!inputKey) return;
    const isComposingNow = Boolean(ev.isComposing || composingInputs.has(target));

    if (inputKey === 'preset-target-find') {
      state.presetTargetFind = target.value;
      if (!isComposingNow) {
        state.presetTargetFindIdx = 0;
        syncTargetFindInDom(modal, 'preset', { scrollToCurrent: true });
      }
      return;
    }
    if (inputKey === 'wb-target-find') {
      state.wbTargetFind = target.value;
      if (!isComposingNow) {
        state.wbTargetFindIdx = 0;
        syncTargetFindInDom(modal, 'wb', { scrollToCurrent: true });
      }
      return;
    }
    if (inputKey === 'manage-search') {
      state.manageSearch = target.value;
      if (!isComposingNow) applySearchInputRender(target, inputKey);
      return;
    }
    if (inputKey === 'manage-batch-target-row') {
      state.manageBatchTargetRow = target.value;
      return;
    }
    if (inputKey === 'edit-draft-wb-outlet') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.outletName = target.value;
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        e.extensions.outlet_name = target.value;
        state.wbDraft.dirty = true;
        updateManageSaveButtons(modal);
      }
      return;
    }
    if (inputKey === 'resource-picker-search') {
      state.pickerSearch = target.value;
      if (!isComposingNow) applySearchInputRender(target, inputKey);
      return;
    }
    if (inputKey === 'insert-pos-picker-search') {
      state.insertPickerSearch = target.value;
      if (!isComposingNow) applySearchInputRender(target, inputKey);
      return;
    }
    if (inputKey === 'preset-source-search') {
      state.presetSourceSearch = target.value;
      if (!isComposingNow) applySearchInputRender(target, inputKey);
    } else if (inputKey === 'wb-source-search') {
      state.wbSourceSearch = target.value;
      if (!isComposingNow) applySearchInputRender(target, inputKey);
    } else if (inputKey === 'preset-new-name') {
      state.presetNewName = target.value;
      state.presetNewNameDirty = true;
    } else if (inputKey === 'wb-new-name') {
      state.wbNewName = target.value;
      state.wbNewNameDirty = true;
    } else if (inputKey === 'conv-to-wb-key') {
      state.convToWbDefaultKey = target.value;
    } else if (inputKey === 'conv-to-wb-depth') {
      state.convToWbDepth = Math.max(0, Number(target.value) || 0);
    } else if (inputKey === 'conv-to-preset-depth') {
      state.convToPresetDepth = Math.max(0, Number(target.value) || 0);
    } else if (inputKey === 'edit-draft-preset-name') {
      const id = target.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        p.name = target.value;
        state.presetDraft.dirty = true;
        const leftRow = modal.querySelector(`.st-ps-manage-left [data-target-preset-id="${cssAttrEscape(id)}"] .st-ps-row-title`);
        if (leftRow) leftRow.textContent = target.value || id;
      }
    } else if (inputKey === 'edit-draft-preset-depth') {
      const id = target.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        p.injection_depth = Math.max(0, Number(target.value) || 0);
        state.presetDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-preset-content') {
      const id = target.getAttribute('data-item-id');
      const p = state.presetDraft?.data?.prompts?.find((x) => x.identifier === id);
      if (p) {
        p.content = target.value;
        state.presetDraft.dirty = true;
        const len = target.value.length;
        const statsEl = modal.querySelector(`[data-ed-stats="preset:${cssAttrEscape(id)}"]`);
        if (statsEl) statsEl.textContent = `${len} 字 · 约 ${estimatePromptTokens(target.value)} tokens`;
        const leftCnt = modal.querySelector(`.st-ps-manage-left [data-target-preset-id="${cssAttrEscape(id)}"] .st-ps-char-count`);
        if (leftCnt) leftCnt.textContent = `${len}字`;
      }
    } else if (inputKey === 'edit-draft-regex-name') {
      const rxId = target.getAttribute('data-regex-id');
      const rx = state.presetDraft?.data?.extensions?.regex_scripts?.find(
        (x) => String(x?.id || '') === rxId
      );
      if (rx) {
        rx.scriptName = target.value;
        state.presetDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-regex-find') {
      const rxId = target.getAttribute('data-regex-id');
      const rx = state.presetDraft?.data?.extensions?.regex_scripts?.find(
        (x) => String(x?.id || '') === rxId
      );
      if (rx) {
        rx.findRegex = target.value;
        state.presetDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-regex-replace') {
      const rxId = target.getAttribute('data-regex-id');
      const rx = state.presetDraft?.data?.extensions?.regex_scripts?.find(
        (x) => String(x?.id || '') === rxId
      );
      if (rx) {
        rx.replaceString = target.value;
        state.presetDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-script-name') {
      const scId = target.getAttribute('data-script-id');
      if (scId) {
        updatePresetDraftScriptField(scId, 'name', target.value);
      }
    } else if (inputKey === 'edit-draft-script-content') {
      const scId = target.getAttribute('data-script-id');
      if (scId) {
        updatePresetDraftScriptField(scId, 'content', target.value);
      }
    } else if (inputKey === 'edit-draft-wb-comment') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.comment = target.value;
        state.wbDraft.dirty = true;
        const leftRow = modal.querySelector(`.st-ps-manage-left [data-target-wb-uid="${u}"] .st-ps-row-title`);
        if (leftRow) leftRow.textContent = target.value || e.key?.[0] || `条目 #${u}`;
      }
    } else if (inputKey === 'edit-draft-wb-keys') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.key = normalizeStringArray(target.value);
        state.wbDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-wb-keysecondary') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.keysecondary = normalizeStringArray(target.value);
        e.selective = true;
        state.wbDraft.dirty = true;
        refreshWbAdvSummaryDom(target.closest('.st-ps-wb-adv-block')?.parentElement, e);
      }
    } else if (inputKey === 'edit-draft-wb-probability' || inputKey === 'edit-draft-wb-probability-num') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        const rawStr = String(target.value ?? '').trim();
        const prob = rawStr === '' ? 0 : Math.max(0, Math.min(100, Math.round(Number(rawStr) || 0)));
        e.probability = prob;
        e.useProbability = true;
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        e.extensions.probability = prob;
        state.wbDraft.dirty = true;
        const advBlock = target.closest('.st-ps-wb-adv-block');
        if (inputKey === 'edit-draft-wb-probability') {
          const numEl = advBlock?.querySelector('[data-input="edit-draft-wb-probability-num"]');
          if (numEl) numEl.value = String(prob);
        } else {
          const rangeEl = advBlock?.querySelector('[data-input="edit-draft-wb-probability"]');
          if (rangeEl) rangeEl.value = String(prob);
        }
        refreshWbAdvSummaryDom(advBlock?.parentElement, e);
      }
    } else if (inputKey === 'edit-draft-wb-sticky' || inputKey === 'edit-draft-wb-cooldown' || inputKey === 'edit-draft-wb-delay') {
      const u = Number(target.getAttribute('data-uid'));
      const fieldName = inputKey.slice('edit-draft-wb-'.length);
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        const raw = String(target.value ?? '').trim();
        const val = raw === '' ? null : Math.max(0, Math.round(Number(raw) || 0));
        const cleanVal = val && val > 0 ? val : null;
        e[fieldName] = cleanVal;
        if (!e.extensions || typeof e.extensions !== 'object') e.extensions = {};
        e.extensions[fieldName] = cleanVal;
        state.wbDraft.dirty = true;
        refreshWbAdvSummaryDom(target.closest('.st-ps-wb-adv-block')?.parentElement, e);
      }
    } else if (inputKey === 'edit-draft-wb-depth') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        const nextDepth = Math.max(0, Number(target.value) || 0);
        e.depth = nextDepth;
        if (e.extensions && typeof e.extensions === 'object') {
          e.extensions.depth = nextDepth;
        }
        state.wbDraft.dirty = true;
      }
    } else if (inputKey === 'edit-draft-wb-content') {
      const u = Number(target.getAttribute('data-uid'));
      const e = state.wbDraft?.data?.entries?.[String(u)];
      if (e) {
        e.content = target.value;
        state.wbDraft.dirty = true;
        const len = target.value.length;
        const statsEl = modal.querySelector(`[data-ed-stats="wb:${u}"]`);
        if (statsEl) statsEl.textContent = `${len} 字 · 约 ${estimatePromptTokens(target.value)} tokens`;
      }
    }
    if (inputKey.startsWith('edit-draft-')) {
      updateManageSaveButtons(modal);
      if (inputKey.endsWith('-content') || !modal.querySelector('[data-tk-next]:disabled')) connectTokenPanel(modal);
    }
  });
}

/* ============================================================================
 * 入口挂载与清理钩子
 * ========================================================================== */

function syncHostEntryButtons() {
  return; // bundled inside StarNav
  const settings = getSettings();

  let topBtn = document.getElementById('st_ps_topbar_holder');
  if (settings.showTopbarButton) {
    if (!topBtn) {
      const topBar =
        document.getElementById('top-settings-holder') || document.getElementById('top-bar');
      if (topBar) {
        topBtn = document.createElement('div');
        topBtn.id = 'st_ps_topbar_holder';
        topBtn.className = 'drawer st-ps-topbar-drawer';
        topBtn.innerHTML = `
          <div class="drawer-toggle">
            <div id="st_ps_topbar_icon" class="drawer-icon fa-solid fa-scissors fa-fw closedIcon interactable" tabindex="0" role="button" title="预设与世界书缝合管理"></div>
          </div>
        `;
        topBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          openWorkbenchModal();
        });
        topBar.appendChild(topBtn);
      }
    }
  } else if (topBtn) {
    topBtn.remove();
  }

  let wandItem = document.getElementById('st_ps_wand_menu_item');
  if (settings.showWandButton) {
    if (!wandItem) {
      const extMenu = document.getElementById('extensionsMenu');
      if (extMenu) {
        wandItem = document.createElement('div');
        wandItem.id = 'st_ps_wand_menu_item';
        wandItem.className = 'list-group-item flex-container flexGap5 interactable';
        wandItem.tabIndex = 0;
        wandItem.innerHTML = `
          <div class="fa-solid fa-scissors extensionsMenuExtensionButton"></div>
          <span>预设与世界书缝合管理</span>
        `;
        wandItem.addEventListener('click', () => {
          openWorkbenchModal();
        });
        extMenu.appendChild(wandItem);
      }
    }
  } else if (wandItem) {
    wandItem.remove();
  }
}

function renderSettingsUpdateBanner() {
  const banner = document.getElementById('st_ps_settings_update_banner');
  if (!banner) return;
  if (!state.updateAvailable) {
    banner.hidden = true;
    banner.innerHTML = '';
    return;
  }
  banner.hidden = false;
  banner.innerHTML = `
    <span>检测到新版本可用</span>
    <button id="st_ps_settings_do_update_btn" type="button" class="menu_button interactable st-ps-compact-btn st-ps-btn-accent" ${state.isUpdatingExtension ? 'disabled' : ''}>
      ${state.isUpdatingExtension ? '更新中…' : '立即更新'}
    </button>
  `;
  banner.querySelector('#st_ps_settings_do_update_btn')?.addEventListener('click', () => {
    performExtensionSelfUpdate();
  });
}

async function mountSettingsPanel() {
  return; // bundled inside StarNav
}

function registerSlashCommand() {
  try {
    const ctx = getContext();
    const parser = ctx.SlashCommandParser;
    const cmdClass = ctx.SlashCommand;
    if (!parser?.addCommandObject || !cmdClass?.fromProps) return;
    if (parser.commands?.stitcher) return;

    parser.addCommandObject(
      cmdClass.fromProps({
        name: 'stitcher',
        callback: async (_args, unnamed) => {
          const m = String(unnamed || '').trim().toLowerCase();
          const options = { asSheet: true };
          if (m === 'manage' || m === 'sort' || m === 'order') {
            openStarPortPreset(undefined, options);
          } else if (m === 'manage_wb') {
            openStarPortWorldbook(undefined, options);
          } else if (m === 'wb' || m === 'worldbook') {
            openStarPortWorldbook(undefined, { ...options, tab: 'stitch' });
          } else if (m === 'convert') {
            openStarPortPreset(undefined, { ...options, tab: 'convert' });
          } else {
            openStarPortPreset(undefined, { ...options, tab: 'stitch' });
          }
          return '';
        },
        helpString:
          '打开预设与世界书缝合/排序管理（参数：manage / preset / worldbook / convert）',
      })
    );
  } catch (_e) {}
}

function registerBackGestureAndEsc() {
  const onKeyDown = (ev) => {
    if (ev.key === 'Escape' && !ev.defaultPrevented && state.modalOpen && !document.querySelector('dialog.popup[open]') &&
      !document.getElementById('stm_ps_confirm_dialog') && !document.getElementById(GROUP_PICKER_DIALOG_ID) &&
      !document.getElementById(PRESET_CONTENT_EDITOR_ID)) {
      ev.stopPropagation();
      closeWorkbenchModal();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  state.disposers.push(() => document.removeEventListener('keydown', onKeyDown));

  const prevBack = globalThis.__TAURITAVERN_HANDLE_BACK__;
  state.prevBackHandler = typeof prevBack === 'function' ? prevBack : null;

  const ourBackHandler = () => {
    if (document.querySelector('dialog.popup[open]')) return state.prevBackHandler?.() ?? false;
    if (dismissBaibaiGroupPicker()) return true;
    const confirmDlg = document.getElementById('stm_ps_confirm_dialog');
    if (confirmDlg) {
      confirmDlg.querySelector('[data-dialog-action="cancel"]')?.click();
      return true;
    }
    const contentEditor = document.getElementById(PRESET_CONTENT_EDITOR_ID);
    if (contentEditor) {
      contentEditor.querySelector('[data-preset-content-close]')?.click();
      return true;
    }
    if (state.modalOpen) {
      closeWorkbenchModal();
      return true;
    }
    if (typeof state.prevBackHandler === 'function') {
      return state.prevBackHandler();
    }
    return false;
  };

  globalThis.__TAURITAVERN_HANDLE_BACK__ = ourBackHandler;
  state.disposers.push(() => {
    if (globalThis.__TAURITAVERN_HANDLE_BACK__ === ourBackHandler) {
      globalThis.__TAURITAVERN_HANDLE_BACK__ = state.prevBackHandler || undefined;
    }
  });
}

function registerPickerEscape() {
  const onKeyDown = (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !state.modalOpen) return;
    if (document.querySelector('dialog[open]')) return;
    const modal = document.getElementById('stm_ps_workbench_modal');
    const picker = modal?.querySelector('.st-ps-picker-backdrop:last-of-type');
    if (!picker) return;
    event.preventDefault();
    event.stopPropagation();
    picker.click();
  };
  document.addEventListener('keydown', onKeyDown, true);
  state.disposers.push(() => document.removeEventListener('keydown', onKeyDown, true));
}

async function initExtensionRuntime() {
  if (state.initialized) return;
  state.initialized = true;

  if (isTauriTavernHost()) {
    await waitForTauriTavernReady();
  }

  getSettings();
  await probeHostModules();
  registerSlashCommand();
  registerPickerEscape();

  const ctx = getContext();
  const evSource = ctx.eventSource;
  const evTypes = ctx.event_types || {};
  if (evSource?.on && evTypes.APP_READY) {
    const onReady = () => {
      mountSettingsPanel();
      syncHostEntryButtons();
    };
    evSource.on(evTypes.APP_READY, onReady);
    state.disposers.push(() => evSource.removeListener?.(evTypes.APP_READY, onReady));
  }
  const presetChangedEvt = evTypes.OAI_PRESET_CHANGED_AFTER || 'oai_preset_changed_after';
  if (evSource?.on && presetChangedEvt) {
    const onHostPresetChanged = () => {
      if (state.modalOpen) return;
      state.loadedHostPresets.clear();
      if (!state.presetDraft?.dirty) {
        const curActive = getActiveOpenAiPresetName();
        if (curActive) {
          state.presetTargetName = curActive;
          state.presetNewNameDirty = false;
        }
        state.presetDraft = null;
      }
    };
    evSource.on(presetChangedEvt, onHostPresetChanged);
    state.disposers.push(() => evSource.removeListener?.(presetChangedEvt, onHostPresetChanged));
  }

  const chatChangedEvt = evTypes.CHAT_CHANGED || 'chat_id_changed';
  if (evSource?.on && chatChangedEvt) {
    const onHostChatChanged = () => {
      if (state.modalOpen) return;
      if (!state.wbDraft?.dirty) {
        const preferredWb = getActiveCardPreferredWorldbookName();
        state.wbTargetName = preferredWb || '';
        state.wbNewNameDirty = false;
        state.wbDraft = null;
      }
    };
    evSource.on(chatChangedEvt, onHostChatChanged);
    state.disposers.push(() => evSource.removeListener?.(chatChangedEvt, onHostChatChanged));
  }

  const worldUpdatedEvt = evTypes.WORLDINFO_UPDATED || 'worldinfo_updated';
  if (evSource?.on && worldUpdatedEvt) {
    const onHostWorldInfoUpdated = (updatedName, updatedData) => {
      const clean = String(updatedName || '')
        .trim()
        .replace(/\.json$/i, '');
      if (!clean) return;
      // Invalidate unused books without cloning every edit from the native editor.
      if (!state.modalOpen && state.wbDraft?.baseName !== clean) {
        state.loadedHostWorldbooks.delete(clean);
        return;
      }
      if (updatedData && typeof updatedData === 'object') {
        state.loadedHostWorldbooks.set(clean, ensureValidWorldbookObject(deepClone(updatedData)));
      } else {
        state.loadedHostWorldbooks.delete(clean);
      }
      if (state.isSavingWb && state.wbDraft?.baseName === clean) return;
      if (state.wbDraft && state.wbDraft.baseName === clean) {
        if (!state.wbDraft.dirty) {
          resetWbDraftFromHost(true);
        } else {
          reconcileWbDraftWithLiveHost();
        }
      }
      if (state.modalOpen) {
        renderWorkbenchModal();
      }
    };
    evSource.on(worldUpdatedEvt, onHostWorldInfoUpdated);
    state.disposers.push(() => evSource.removeListener?.(worldUpdatedEvt, onHostWorldInfoUpdated));
  }

  /* bundled inside StarNav: skip standalone update check */
}

export function onActivate() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initExtensionRuntime(), { once: true });
  } else {
    setTimeout(() => initExtensionRuntime(), 0);
  }
}

export function onDisable() {
  state.initialized = false;
  desktopSplitMqCleanup?.();
  desktopSplitMqCleanup = null;
  if (state.updateCheckTimerId) {
    clearTimeout(state.updateCheckTimerId);
    state.updateCheckTimerId = null;
  }
  for (const dispose of state.disposers.splice(0)) {
    try {
      dispose();
    } catch (_e) {}
  }
  closeWorkbenchModal();
  document.getElementById('stm_ps_confirm_dialog')?.remove();
  document.getElementById('stm_ps_workbench_modal')?.remove();
  document.getElementById('st_ps_topbar_holder')?.remove();
  document.getElementById('st_ps_wand_menu_item')?.remove();
  document.getElementById('st_ps_settings_panel')?.remove();
}

export function onClean() {
  onDisable();
}


export async function ensureBundledStitcherInitialized() {
  if (!state.initialized) {
    await initExtensionRuntime();
  }
}

// 只记录已经处理的绑定书；有草稿时先不消费新的默认值。
let lastInlinePreferredWorldbook;

export async function mountInlineStitcher(hostEl, initialMode = 'manage_preset', targetName = '', defaultTargetName = '') {
  await ensureBundledStitcherInitialized();
  if (!hostEl.isConnected) return;
  let modal = document.getElementById('stm_ps_workbench_modal');
  const alreadyMountedHere = Boolean(modal && modal.parentElement === hostEl && state.modalOpen);
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stm_ps_workbench_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-ps-modal-root stm-embedded-stitcher';
    bindModalDelegatedEvents(modal);
  } else {
    modal.classList.add('stm-embedded-stitcher');
  }
  if (modal.parentElement !== hostEl) {
    hostEl.innerHTML = '';
    hostEl.appendChild(modal);
  }
  const cleanTarget = String(targetName || '').trim();
  const cleanDefault = String(defaultTargetName || '').trim();
  const worldbookMode = initialMode === 'manage_wb' || initialMode === 'worldbook';
  if (worldbookMode) {
    const preferredWb = cleanDefault || getActiveCardPreferredWorldbookName();
    // 同一卡重进或切页签时保留手选目标。换卡时，只有没有未保存草稿才跟随新卡。
    const usePreferred = !alreadyMountedHere && !state.wbDraft?.dirty
      && (!state.wbTargetName || preferredWb !== lastInlinePreferredWorldbook);
    const nextWorldbook = cleanTarget || (usePreferred ? preferredWb : '');
    if (cleanTarget || usePreferred) lastInlinePreferredWorldbook = preferredWb;
    if (nextWorldbook && state.wbTargetName !== nextWorldbook) {
      state.wbTargetName = nextWorldbook;
      state.wbUserExplicitlyPickedBlank = false;
      state.wbNewNameDirty = false;
      state.wbDraft = null;
    }
  } else if (initialMode === 'convert') {
    if (cleanTarget || state.convertDir !== 'preset_to_wb') state.mobilePane = 'left';
    state.convertDir = 'preset_to_wb';
    if (cleanTarget && (state.presetSourceType !== 'host' || state.presetSourceKey !== cleanTarget)) {
      state.presetSourceType = 'host';
      state.presetSourceKey = cleanTarget;
      state.selectedPresetItemIds.clear();
      state.selectedPresetRegexIds.clear();
      state.selectedPresetScriptIds.clear();
    }
  } else if (cleanTarget && (initialMode === 'manage_preset' || initialMode === 'preset')
    && state.presetTargetName !== cleanTarget) {
    state.presetTargetName = cleanTarget;
    state.presetNewNameDirty = false;
    state.presetDraft = null;
  }
  await openWorkbenchModal(initialMode, !alreadyMountedHere || Boolean(cleanTarget));
}

// 显式指定另一个目标会清空草稿。右栏在跳转前先检查，不能偷偷覆盖工作区的编辑。
export function pendingInlineStitcherTarget(domain) {
  if (domain === 'worldbook') {
    return state.wbDraft?.dirty || state.selectedWbItemUids.size || state.wbDraft?.stagedMeta?.size
      ? (state.wbDraft?.baseName ?? state.wbTargetName ?? '') : null;
  }
  const draft = state.presetDraft;
  return draft?.dirty || draft?.stagedMeta?.size || draft?.stagedRegexMeta?.size || draft?.stagedScriptMeta?.size ||
    state.selectedPresetItemIds.size || state.selectedPresetRegexIds.size || state.selectedPresetScriptIds.size
    ? (draft?.baseName ?? state.presetTargetName ?? '') : null;
}

// Search has already switched the preset (never the worldbook). Use the exact
// draft identity: a late mount must not open a different book's matching UID.
export function editInlineSearchEntry(domain, owner, id) {
  const world = domain === 'worldbook';
  const draft = world ? state.wbDraft : state.presetDraft;
  if (!state.modalOpen || state.workspaceView !== 'manage' || state.manageDomain !== domain ||
      !draft || draft.baseName !== owner) return;
  if (world) {
    const item = draft.data.entries?.[id];
    if (item && typeof item === 'object') {
      openDraftContentEditor(item, item.comment, draft, () =>
        state.wbDraft === draft && draft.data.entries[id] === item, { isWorldbook: true });
      return;
    }
  } else if (draft.data.prompts?.some(item => item?.identifier === id && !isPureMarkerPrompt(item))) {
    openPresetContentEditor(id);
    return;
  }
  notifyToast('warning', '该条目无法编辑或已发生变化，请重新搜索。');
}

export function unmountInlineStitcher() {
  desktopSplitMqCleanup?.();
  desktopSplitMqCleanup = null;
  dismissBaibaiGroupPicker();
  document.getElementById(PRESET_CONTENT_EDITOR_ID)?.remove();
  cleanupPointerDragState();
  state.pickerOpenFor = '';
  state.insertPickerOpen = false;
  state.insertPickerPending = null;
  state.modalOpen = false;
  const modal = document.getElementById('stm_ps_workbench_modal');
  if (modal && modal.classList.contains('stm-embedded-stitcher')) {
    closeManagePopover(modal);
    manageEditorResizeCleanups.get(modal)?.();
    modal.hidden = true;
    modal.innerHTML = '';
    modal.remove();
  }
}

export async function openStandaloneStitcherModal(initialMode = 'preset', targetName = '') {
  await ensureBundledStitcherInitialized();
  const modal = document.getElementById('stm_ps_workbench_modal');
  if (modal && modal.classList.contains('stm-embedded-stitcher')) {
    modal.classList.remove('stm-embedded-stitcher');
    document.body.appendChild(modal);
  }
  const cleanTarget = String(targetName || '').trim();
  if (cleanTarget) {
    if (initialMode === 'manage_wb' || initialMode === 'worldbook') {
      state.wbTargetName = cleanTarget;
      state.wbNewNameDirty = false;
      state.wbDraft = null;
    } else if (initialMode === 'manage' || initialMode === 'manage_preset' || initialMode === 'preset') {
      state.presetTargetName = cleanTarget;
      state.presetNewNameDirty = false;
      state.presetDraft = null;
    }
  } else if ((initialMode === 'manage_wb' || initialMode === 'worldbook') && !state.wbDraft?.dirty) {
    const preferredWb = getActiveCardPreferredWorldbookName();
    if (preferredWb && state.wbTargetName !== preferredWb) {
      state.wbTargetName = preferredWb;
      state.wbNewNameDirty = false;
      state.wbDraft = null;
    }
  }
  await openWorkbenchModal(initialMode);
}

export { duplicatePresetDraftPrompt, ensureValidWorldbookObject, attachPromptIdsToTargetBaibaiGroup, buildPresetGroupingModel, detachPromptIdsFromTargetBaibaiGroup, dropPresetItemsIntoGroup, extractPresetInspectItems, extractWorldbookInspectItems, getWbViewUids, movePresetGroupBlock, stepPresetItemInGroupedOrder };
