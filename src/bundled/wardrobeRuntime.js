import { shellActive } from '../ui/views';
import { bindSearchInput } from '../core/searchInput';
import { rankWardrobeGroups } from '../core/wardrobeGroupOrder';
/**
 * st-persona-wardrobe — User 人设与世界书管理
 * Copyright (C) 2026 Wellilam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
const MODULE_ID = 'st-persona-wardrobe';

const LEGACY_PRESET_GROUPS = new Set([
  '现代都市',
  '西幻奇幻',
  '赛博科幻',
  '古风仙侠',
  '无限流/规则',
  '古风',
  '现代',
  '西幻',
  '科幻',
  '无限流',
]);

const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  takeoverChatPersonaSelector: true,
  showTopbarButton: false,
  showWandButton: true,
  autoSwitchOnCharacterChat: false,
  autoGroupSameName: false,
  excludedAutoSameNames: [],
  autoCheckUpdate: true,
  scanDepth: 5,
  sortBy: 'default', // 'default' | 'recent' | 'duration' | 'chats' | 'fav' | 'name'
  viewMode: 'standard', // 'standard' | 'compact' | 'grid'
  collapsedSections: [],
  collapsedRightBlocks: [],
  groups: [],
  profiles: {},
  avatarUrlCache: {},
});

const state = {
  initialized: false,
  renderWorkbench: null,
  disposers: [],
  activeFilter: 'all', // 'all' | 'global' | 'dedicated' | 'chatted' | 'fav' | 'char:<charKey>' | 'group:<groupName>' | 'ungrouped'
  collapsedSections: new Set(),
  hydratedCollapsedFromSettings: false,
  expandedBoundCharsForAvatar: new Set(),
  popupObserver: null,
  pendingNewChatPersonaChoice: null,
  lastLukerPromptedChatKey: '',
  chatRevision: 0,
  batchAssignTarget: null, // null | { type: 'character', key: string, name: string } | { type: 'group', name: string }
  searchQuery: '',
  selectedAvatarId: null,
  multiSelectMode: false,
  multiSelectedIds: new Set(),
  lastMultiClickedAvatarId: '',
  expandedTraitIdx: null,
  showStatsDetail: false,
  isScanningHistory: false,
  scanProgressText: '',
  wardrobeScanProgress: null,
  cachedHostCharacters: [],
  lastUserInteractionAt: Date.now(),
  diskAvatarSet: null,
  diskAvatarFetched: false,
  personaThumbnailUnsupported: false,
  avatarCacheBust: new Map(),
  resolvedExternalAvatars: new Map(),
  whitePlaceholderIds: new Set(),
  isHarvestingAvatars: false,
  hasScannedAvatarsThisSession: false,
  harvestTimerId: null,
  avatarCacheSaveTimer: null,
  _probeCanvas: null,
  lastModalRenderedHtml: '',
  inlineOptions: null,
  wardrobeDrafts: new Map(), // 当前衣柜会话内按头像保存，切到另一位不会顶掉未保存的文字。
  savedInlineListScrollTop: 0,
  desktopSidebarWidth: 0,
  editorResizeObserver: null,
  savedModalListScrollTop: 0,
  savedModalDetailScrollTop: 0,
  lastUsageDirty: false,
  lastExcludedOrphanCount: 0,
  lastMergedDuplicateCount: 0,
  worldbookCache: new Map(),
  lastPromptInjectedSummary: [],
  minimizedReturnPill: null,
  updateAvailable: false,
  updateDismissedThisSession: false,
  updateScopeGlobal: false,
  isCheckingUpdate: false,
  isUpdatingExtension: false,
  updateCheckTimerId: null,
  hasShownAutoUpdateToast: false,
  hostPersonasModule: null,
  hostWorldInfoModule: null,
  hostPopupModule: null,
};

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
      console.warn(`[${MODULE_ID}] 等待 TauriTavern 就绪返回告警:`, err);
    }
  }
}

function invalidateRenderedHtmlCache() {
  state.lastModalRenderedHtml = '';
}

async function refreshDiskAvatarSet() {
  try {
    const context = getContext();
    const rawHeaders =
      typeof context.getRequestHeaders === 'function'
        ? { ...context.getRequestHeaders({ omitContentType: true }) }
        : {};
    delete rawHeaders['Content-Type'];
    delete rawHeaders['content-type'];

    const response = await fetch('/api/avatars/get', {
      method: 'POST',
      headers: rawHeaders,
    });
    if (response.ok) {
      const list = await response.json();
      if (Array.isArray(list)) {
        state.diskAvatarSet = new Set(
          list.map((x) => String(x || '').trim()).filter(Boolean)
        );
        state.diskAvatarFetched = true;
        return state.diskAvatarSet;
      }
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 读取 /api/avatars/get 跳过:`, err);
  }
  return state.diskAvatarSet;
}

function getContext() {
  const context = globalThis.SillyTavern?.getContext?.();
  if (!context) {
    throw new Error(`[${MODULE_ID}] SillyTavern.getContext() 不可用`);
  }
  return context;
}

async function probeHostModules() {
  if (!state.hostPersonasModule) {
    try {
      state.hostPersonasModule = await import(/* @vite-ignore */ '/scripts/personas.js');
    } catch (_e) {
      try {
        state.hostPersonasModule = await import(/* @vite-ignore */ '/scripts/personas.js');
      } catch (_e2) {}
    }
  }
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

function sanitizeHtml(raw) {
  const purify = globalThis.SillyTavern?.libs?.DOMPurify;
  if (purify?.sanitize) {
    return purify.sanitize(String(raw ?? ''));
  }
  return String(raw ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function hasOpenHostPopupDialog() {
  if (document.querySelector('dialog[open]:not([closing])')) {
    return true;
  }
  const legacyPopup = document.querySelector('#dialogue_popup');
  if (legacyPopup && isElementVisible(legacyPopup)) {
    return true;
  }
  return false;
}

const cleanedAvatarCaches = new WeakSet();
function getSettings() {
  const context = getContext();
  if (!context.extensionSettings[MODULE_ID]) {
    context.extensionSettings[MODULE_ID] = structuredClone(DEFAULT_SETTINGS);
  }
  const store = context.extensionSettings[MODULE_ID];
  for (const [key, defaultValue] of Object.entries(DEFAULT_SETTINGS)) {
    if (!Object.hasOwn(store, key) || store[key] === undefined) {
      store[key] = structuredClone(defaultValue);
    }
  }
  if (!Array.isArray(store.groups)) {
    store.groups = [];
  }
  if (!Array.isArray(store.excludedAutoSameNames)) {
    store.excludedAutoSameNames = [];
  }
  store.autoGroupSameName = Boolean(store.autoGroupSameName);
  if (!Array.isArray(store.collapsedSections)) {
    store.collapsedSections = [];
  }
  if (!Array.isArray(store.collapsedRightBlocks)) {
    store.collapsedRightBlocks = [];
  }
  if (!['default', 'recent', 'duration', 'chats', 'fav', 'name'].includes(store.sortBy)) {
    store.sortBy = 'default';
  }
  if (!['standard', 'compact', 'grid'].includes(store.viewMode)) {
    store.viewMode = 'standard';
  }
  if (!state.hydratedCollapsedFromSettings) {
    state.collapsedSections = new Set(
      store.collapsedSections.map((s) => String(s || '').trim()).filter(Boolean)
    );
    state.hydratedCollapsedFromSettings = true;
  }
  if (!store.profiles || typeof store.profiles !== 'object') {
    store.profiles = {};
  }
  if (!store.avatarUrlCache || typeof store.avatarUrlCache !== 'object') {
    store.avatarUrlCache = {};
  }
  if (!cleanedAvatarCaches.has(store.avatarUrlCache)) {
    cleanedAvatarCaches.add(store.avatarUrlCache);
    for (const [k, v] of Object.entries(store.avatarUrlCache)) {
      if (isTinyPlaceholderDataUri(v)) {
        delete store.avatarUrlCache[k];
      }
    }
  }

  // 自动清理早期版本遗留且没有任何人设使用的空预设分组
  if (!store._cleanedLegacyPresetGroups) {
    const usedGroups = new Set(
      Object.values(store.profiles)
        .flatMap((p) => (Array.isArray(p?.groups) ? p.groups : [p?.group]))
        .map((g) => String(g || '').trim())
        .filter(Boolean)
    );
    store.groups = store.groups.filter(
      (g) => !LEGACY_PRESET_GROUPS.has(g) || usedGroups.has(g)
    );
    store._cleanedLegacyPresetGroups = true;
  }

  // 衣柜入口由星港提供，旧版独立图标保持关闭。
  if (!store._migratedHideRedundantTopbar) {
    store.showTopbarButton = false;
    store._migratedHideRedundantTopbar = true;
  }

  // 默认将「其他角色绑定」总文件夹收起，避免多个历史角色绑定组在列表顶部刷屏
  if (!store._defaultCollapsedOtherCharsArchive) {
    if (!store.collapsedSections.includes('other_chars_archive')) {
      store.collapsedSections.push('other_chars_archive');
    }
    state.collapsedSections.add('other_chars_archive');
    store._defaultCollapsedOtherCharsArchive = true;
  }

  return store;
}

function saveSettings() {
  try {
    const context = getContext();
    context.saveSettingsDebounced?.();
  } catch (err) {
    console.warn(`[${MODULE_ID}] saveSettingsDebounced 失败:`, err);
  }
}

/**
 * ==================== 随酒馆主题动态自适应配色系统 ====================
 * 实时读取酒馆 SmartTheme 变量及当前抽屉 (#PersonaManagement / .drawer-content / select.text_pole) 的真实计算样式，
 * 自动判断浅色/奶油色/莫兰迪色/暗色主题并生成匹配的卡片、文件夹标题、筛选胶囊与输入框底色，彻底告别固定黑灰遮罩导致的「灰扑扑」感。
 */
const ST_PW_THEME_VARS = [
  '--st-pw-base-tint',
  '--st-pw-chat-tint',
  '--st-pw-text',
  '--st-pw-em',
  '--st-pw-accent',
  '--st-pw-dialog-bg',
  '--st-pw-card-bg',
  '--st-pw-card-inner-bg',
  '--st-pw-header-bg',
  '--st-pw-parent-header-bg',
  '--st-pw-subfolder-bg',
  '--st-pw-input-bg',
  '--st-pw-pill-bg',
  '--st-pw-pill-active-bg',
  '--st-pw-btn-bg',
  '--st-pw-hover-bg',
  '--st-pw-selected-bg',
  '--st-pw-badge-bg',
  '--st-pw-border',
  '--st-pw-border-subtle',
  '--st-pw-border-strong',
  '--st-pw-shadow',
];

function parseCssColorToRgba(raw) {
  const str = String(raw || '').trim();
  if (!str || str === 'transparent' || str === 'none') return null;

  const rgbaMatch = str.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbaMatch) {
    const r = Math.max(0, Math.min(255, Math.round(Number(rgbaMatch[1]) || 0)));
    const g = Math.max(0, Math.min(255, Math.round(Number(rgbaMatch[2]) || 0)));
    const b = Math.max(0, Math.min(255, Math.round(Number(rgbaMatch[3]) || 0)));
    let a = 1;
    if (rgbaMatch[4] !== undefined) {
      const aRaw = String(rgbaMatch[4]).trim();
      a = aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw);
      if (Number.isNaN(a)) a = 1;
    }
    return { r, g, b, a: Math.max(0, Math.min(1, a)) };
  }

  const hexMatch = str.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      const r = parseInt(h[0] + h[0], 16);
      const g = parseInt(h[1] + h[1], 16);
      const b = parseInt(h[2] + h[2], 16);
      const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    if (h.length === 6 || h.length === 8) {
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
  }
  return null;
}

function getRelativeLuminance(rgb) {
  if (!rgb) return 0.15;
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

function mixRgbColors(c1, c2, weight1 = 0.5, alpha = 1) {
  const w1 = Math.max(0, Math.min(1, weight1));
  const w2 = 1 - w1;
  const r = Math.round(c1.r * w1 + c2.r * w2);
  const g = Math.round(c1.g * w1 + c2.g * w2);
  const b = Math.round(c1.b * w1 + c2.b * w2);
  if (alpha >= 0.999) {
    return `rgb(${r}, ${g}, ${b})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(3))})`;
}

let lastAppliedPaletteSig = '';

function applyThemeVarMapIfChanged(rootEl, themeMode, vars) {
  const sig = `${themeMode}|${Object.values(vars).join('|')}`;
  if (sig === lastAppliedPaletteSig && rootEl.getAttribute('data-st-pw-theme') === themeMode) return;
  lastAppliedPaletteSig = sig;
  if (rootEl.getAttribute('data-st-pw-theme') !== themeMode) {
    rootEl.setAttribute('data-st-pw-theme', themeMode);
  }
  for (const [k, v] of Object.entries(vars)) {
    if (rootEl.style.getPropertyValue(k) !== v) {
      rootEl.style.setProperty(k, v);
    }
  }
}

function syncHostThemePalette() {
  try {
    const rootEl = document.documentElement;
    if (!rootEl) return;
    const rootStyle = getComputedStyle(rootEl);
    const bodyStyle = document.body ? getComputedStyle(document.body) : rootStyle;
    const drawerEl =
      document.querySelector('#PersonaManagement') ||
      document.querySelector('.drawer-content') ||
      document.body;
    const drawerStyle = drawerEl ? getComputedStyle(drawerEl) : bodyStyle;

    let pu = null;
    try {
      pu = getContext()?.powerUserSettings || globalThis.power_user || null;
    } catch (_e) {
      pu = globalThis.power_user || null;
    }

    const pickFirstColor = (...candidates) => {
      for (const cand of candidates) {
        const parsed = parseCssColorToRgba(cand);
        if (parsed && parsed.a > 0.04) return parsed;
      }
      return null;
    };

    const panelRgb =
      pickFirstColor(
        rootStyle.getPropertyValue('--SmartThemeBlurTintColor'),
        pu?.blur_tint_color,
        drawerStyle?.backgroundColor,
        rootStyle.getPropertyValue('--SmartThemeChatTintColor'),
        pu?.chat_tint_color,
        bodyStyle?.backgroundColor
      ) || { r: 28, g: 30, b: 38, a: 0.95 };

    const chatRgb =
      pickFirstColor(
        rootStyle.getPropertyValue('--SmartThemeChatTintColor'),
        pu?.chat_tint_color,
        panelRgb
      ) || panelRgb;

    const textRgb =
      pickFirstColor(
        rootStyle.getPropertyValue('--SmartThemeBodyColor'),
        pu?.main_text_color,
        drawerStyle?.color,
        bodyStyle?.color
      ) || { r: 230, g: 233, b: 240, a: 1 };

    const emRgb =
      pickFirstColor(
        rootStyle.getPropertyValue('--SmartThemeEmColor'),
        pu?.italics_text_color,
        textRgb
      ) || textRgb;

    // 优先取酒馆主题的高亮色（Quote / Underlined / Em）；若主题将其设成了纯白/纯灰，则结合面板色温提炼柔和主题强调色
    const rawAccent =
      pickFirstColor(
        rootStyle.getPropertyValue('--SmartThemeQuoteColor'),
        pu?.quote_text_color,
        rootStyle.getPropertyValue('--SmartThemeUnderlinedColor'),
        pu?.underlined_text_color,
        rootStyle.getPropertyValue('--SmartThemeEmColor'),
        pu?.italics_text_color
      ) || { r: 96, g: 165, b: 250, a: 1 };

    const panelLum = getRelativeLuminance(panelRgb);
    const chatLum = getRelativeLuminance(chatRgb);
    const textLum = getRelativeLuminance(textRgb);
    const isLight = panelLum > 0.48 || chatLum > 0.52 || textLum < 0.36;

    // 采样宿主原生下拉框/输入框（如用户截图中白色的「排序：默认」和「更多...」）真实背景色
    const sampleNativePole =
      document.querySelector('#PersonaManagement select.text_pole:not(.st-pw-sort-select)') ||
      document.querySelector('#persona_connections_filter') ||
      document.querySelector('select.text_pole');
    const poleBgRgb = sampleNativePole
      ? parseCssColorToRgba(getComputedStyle(sampleNativePole).backgroundColor)
      : null;

    const white = { r: 255, g: 255, b: 255 };
    const slateDark = { r: 30, g: 41, b: 59 };
    const accentRgb = rawAccent;

    if (isLight) {
      // 浅色 / 奶油色 / 莫兰迪亮色主题：使用通透亮白与主题色柔和混色，彻底消除黑灰蒙层
      const lightBase = panelLum > 0.42 ? panelRgb : { r: 236, g: 240, b: 246 };
      const lightChat = chatLum > 0.45 ? chatRgb : lightBase;
      const effectiveAccent =
        getRelativeLuminance(accentRgb) > 0.85
          ? {
              r: Math.max(55, Math.min(165, lightBase.r - 75)),
              g: Math.max(70, Math.min(175, lightBase.g - 65)),
              b: Math.max(95, Math.min(195, lightBase.b - 45)),
            }
          : accentRgb;

      const inputSurface =
        poleBgRgb && poleBgRgb.a > 0.15 && getRelativeLuminance(poleBgRgb) > 0.55
          ? mixRgbColors(poleBgRgb, white, 0.7, 0.94)
          : mixRgbColors(white, lightChat, 0.88, 0.94);

      applyThemeVarMapIfChanged(rootEl, 'light', {
        '--st-pw-base-tint': mixRgbColors(lightBase, white, 0.78, 0.96),
        '--st-pw-chat-tint': mixRgbColors(lightChat, white, 0.82, 0.95),
        '--st-pw-text': mixRgbColors(textRgb, slateDark, 0.85, 1),
        '--st-pw-em': mixRgbColors(emRgb, effectiveAccent, 0.7, 1),
        '--st-pw-accent': mixRgbColors(effectiveAccent, slateDark, 0.88, 1),
        '--st-pw-dialog-bg': mixRgbColors(lightBase, white, 0.65, 0.97),
        '--st-pw-card-bg': mixRgbColors(white, lightBase, 0.72, 0.86),
        '--st-pw-card-inner-bg': mixRgbColors(white, lightChat, 0.82, 0.88),
        '--st-pw-header-bg': mixRgbColors(white, effectiveAccent, 0.84, 0.88),
        '--st-pw-parent-header-bg': mixRgbColors(white, effectiveAccent, 0.77, 0.92),
        '--st-pw-subfolder-bg': mixRgbColors(white, lightBase, 0.8, 0.88),
        '--st-pw-input-bg': inputSurface,
        '--st-pw-pill-bg': mixRgbColors(white, effectiveAccent, 0.89, 0.88),
        '--st-pw-pill-active-bg': mixRgbColors(white, effectiveAccent, 0.73, 0.96),
        '--st-pw-btn-bg': mixRgbColors(white, lightBase, 0.78, 0.9),
        '--st-pw-hover-bg': mixRgbColors(white, effectiveAccent, 0.82, 0.92),
        '--st-pw-selected-bg': mixRgbColors(white, effectiveAccent, 0.76, 0.95),
        '--st-pw-badge-bg': mixRgbColors(white, effectiveAccent, 0.83, 0.85),
        '--st-pw-border': mixRgbColors(effectiveAccent, textRgb, 0.62, 0.25),
        '--st-pw-border-subtle': mixRgbColors(effectiveAccent, textRgb, 0.55, 0.16),
        '--st-pw-border-strong': mixRgbColors(effectiveAccent, textRgb, 0.75, 0.52),
        '--st-pw-shadow': '0 10px 30px rgba(15, 23, 42, 0.14)',
      });
    } else {
      // 深色 / 彩色暗调主题：卡片与折叠夹跟随酒馆当前主题底色与强调色
      applyThemeVarMapIfChanged(rootEl, 'dark', {
        '--st-pw-base-tint': mixRgbColors(panelRgb, accentRgb, 0.92, 0.96),
        '--st-pw-chat-tint': mixRgbColors(chatRgb, accentRgb, 0.92, 0.94),
        '--st-pw-text': mixRgbColors(textRgb, white, 0.92, 1),
        '--st-pw-em': mixRgbColors(emRgb, accentRgb, 0.78, 1),
        '--st-pw-accent': mixRgbColors(accentRgb, white, 0.9, 1),
        '--st-pw-dialog-bg': mixRgbColors(panelRgb, accentRgb, 0.91, 0.97),
        '--st-pw-card-bg': mixRgbColors(chatRgb, accentRgb, 0.88, 0.72),
        '--st-pw-card-inner-bg': mixRgbColors(panelRgb, accentRgb, 0.92, 0.58),
        '--st-pw-header-bg': mixRgbColors(panelRgb, accentRgb, 0.82, 0.82),
        '--st-pw-parent-header-bg': mixRgbColors(panelRgb, accentRgb, 0.75, 0.88),
        '--st-pw-subfolder-bg': mixRgbColors(chatRgb, accentRgb, 0.9, 0.68),
        '--st-pw-input-bg': mixRgbColors(panelRgb, accentRgb, 0.92, 0.78),
        '--st-pw-pill-bg': mixRgbColors(chatRgb, accentRgb, 0.86, 0.76),
        '--st-pw-pill-active-bg': mixRgbColors(panelRgb, accentRgb, 0.68, 0.9),
        '--st-pw-btn-bg': mixRgbColors(chatRgb, accentRgb, 0.86, 0.78),
        '--st-pw-hover-bg': mixRgbColors(panelRgb, accentRgb, 0.76, 0.84),
        '--st-pw-selected-bg': mixRgbColors(panelRgb, accentRgb, 0.72, 0.88),
        '--st-pw-badge-bg': mixRgbColors(panelRgb, accentRgb, 0.74, 0.65),
        '--st-pw-border': mixRgbColors(accentRgb, white, 0.65, 0.24),
        '--st-pw-border-subtle': mixRgbColors(accentRgb, white, 0.55, 0.15),
        '--st-pw-border-strong': mixRgbColors(accentRgb, white, 0.8, 0.56),
        '--st-pw-shadow': '0 12px 38px rgba(0, 0, 0, 0.58)',
      });
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 同步宿主主题配色跳过:`, err);
  }
}

function cleanupHostThemePalette() {
  try {
    lastAppliedPaletteSig = '';
    const rootEl = document.documentElement;
    if (!rootEl) return;
    rootEl.removeAttribute('data-st-pw-theme');
    for (const prop of ST_PW_THEME_VARS) {
      rootEl.style.removeProperty(prop);
    }
  } catch (_e) {}
}

let observingPalette = false;
function installHostThemeObserver() {
  syncHostThemePalette();
  if (observingPalette) return;
  observingPalette = true;
  let timerId = 0;
  const scheduleThemeSync = () => {
    if (timerId || !document.querySelector('#stm_pw_wardrobe_modal, .st-pw-modal-backdrop, .st-pw-chat-picker-dialog')) return;
    timerId = window.setTimeout(() => {
      timerId = 0;
      syncHostThemePalette();
    }, 180);
  };

  // 不监听 style 属性，彻底杜绝向 rootEl.style 写变量时自触发或与旧插件相互触发每帧重算死循环
  const obs = new MutationObserver(scheduleThemeSync);
  if (document.documentElement) {
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
  }
  if (document.body) {
    obs.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }
  state.disposers.push(() => {
    observingPalette = false;
    if (timerId) clearTimeout(timerId);
    obs.disconnect();
  });
}

/**
 * 规范化自定义分组路径（支持两级「大类/子组」，自动清理首尾多余斜杠与空格，超过两级自动合并子名防止过深缩进）
 */
function normalizeSingleGroupPath(raw) {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  const parts = str
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts[0]}/${parts.slice(1).join('·')}`;
}

function splitGroupPath(groupName) {
  const norm = normalizeSingleGroupPath(groupName);
  const slashIdx = norm.indexOf('/');
  if (slashIdx > 0 && slashIdx < norm.length - 1) {
    return {
      fullName: norm,
      parent: norm.slice(0, slashIdx),
      child: norm.slice(slashIdx + 1),
      isSubgroup: true,
    };
  }
  return {
    fullName: norm,
    parent: norm,
    child: '',
    isSubgroup: false,
  };
}

/**
 * 将平铺的 customGroups 构建为最多两级（一级大类/独立组 -> 二级子分组）的展示树
 */
function buildCustomGroupHierarchy(customGroups) {
  const parentSubCount = new Map();
  for (const grp of customGroups) {
    const sp = splitGroupPath(grp.name);
    if (sp.isSubgroup) {
      parentSubCount.set(sp.parent, (parentSubCount.get(sp.parent) || 0) + 1);
    }
  }

  const nodes = [];
  const parentNodeMap = new Map();

  for (const grp of customGroups) {
    const sp = splitGroupPath(grp.name);
    const hasSubgroups = (parentSubCount.get(sp.parent) || 0) > 0;

    if (!sp.isSubgroup && !hasSubgroups) {
      nodes.push({
        kind: 'leaf',
        key: grp.name,
        sectionId: grp.id,
        group: grp,
        uniqueCount: grp.members.length,
      });
      continue;
    }

    let pNode = parentNodeMap.get(sp.parent);
    if (!pNode) {
      pNode = {
        kind: 'parent',
        key: sp.parent,
        parentName: sp.parent,
        sectionId: `gparent:${sp.parent}`,
        directGroup: null,
        children: [],
        uniqueMemberIds: new Set(),
        uniqueCount: 0,
      };
      parentNodeMap.set(sp.parent, pNode);
      nodes.push(pNode);
    }

    for (const m of grp.members) {
      pNode.uniqueMemberIds.add(m.avatarId);
    }
    pNode.uniqueCount = pNode.uniqueMemberIds.size;

    if (!sp.isSubgroup) {
      pNode.directGroup = grp;
    } else {
      pNode.children.push({
        childName: sp.child,
        group: grp,
      });
    }
  }

  return nodes;
}

function normalizeGroupList(rawGroups, legacyGroup = '') {
  const out = [];
  const seen = new Set();
  const pushOne = (val) => {
    const clean = normalizeSingleGroupPath(val);
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push(clean);
  };
  if (Array.isArray(rawGroups)) {
    for (const item of rawGroups) pushOne(item);
  } else if (typeof legacyGroup === 'string' && legacyGroup.trim()) {
    pushOne(legacyGroup);
  }
  return out;
}

function getProfileGroups(profileOrMeta) {
  if (!profileOrMeta || typeof profileOrMeta !== 'object') return [];
  return normalizeGroupList(profileOrMeta.groups, profileOrMeta.group);
}

function setProfileGroups(profileOrMeta, nextGroups) {
  if (!profileOrMeta || typeof profileOrMeta !== 'object') return [];
  const normalized = normalizeGroupList(Array.isArray(nextGroups) ? nextGroups : [nextGroups]);
  profileOrMeta.groups = normalized;
  profileOrMeta.group = normalized[0] || '';
  return normalized;
}

function hasProfileGroup(profileOrMeta, groupName) {
  const target = String(groupName ?? '').trim();
  if (!target) return false;
  return getProfileGroups(profileOrMeta).includes(target);
}

function renderPersonaGroupTagsHtml(profileOrMeta, { excludeGroup = '', maxVisible = 1 } = {}) {
  const allGroups = getProfileGroups(profileOrMeta);
  const filtered = excludeGroup ? allGroups.filter((g) => g !== excludeGroup) : allGroups;
  if (filtered.length === 0) return '';
  const shown = filtered.slice(0, maxVisible);
  const rest = filtered.length - shown.length;
  const prefix = excludeGroup ? '也在:' : '';
  return (
    shown
      .map(
        (g) =>
          `<span data-stn-part="badge" class="st-pw-tiny-tag" title="所属分组：${escapeAttr(allGroups.join(' / '))}">${prefix}${sanitizeHtml(g)}</span>`
      )
      .join('') +
    (rest > 0
      ? `<span data-stn-part="badge" class="st-pw-tiny-tag" title="所属分组：${escapeAttr(allGroups.join(' / '))}">+${rest}组</span>`
      : '')
  );
}

function ensureProfileMeta(avatarId) {
  const settings = getSettings();
  if (!settings.profiles[avatarId]) {
    settings.profiles[avatarId] = {
      favorite: false,
      group: '',
      groups: [],
      tags: [],
      boundCharacters: [],
      note: '',
      extraWorldbooks: [],
      traits: [],
      presets: [],
      activePresetId: '',
      lastUsedAt: 0,
      usageStats: {
        chats: {},
        extraLiveMs: 0,
      },
    };
  }
  const profile = settings.profiles[avatarId];
  if (typeof profile.favorite !== 'boolean') profile.favorite = false;
  if (typeof profile.group !== 'string') profile.group = '';
  setProfileGroups(
    profile,
    Array.isArray(profile.groups) ? profile.groups : profile.group ? [profile.group] : []
  );
  if (!Array.isArray(profile.tags)) profile.tags = [];
  if (!Array.isArray(profile.boundCharacters)) profile.boundCharacters = [];
  if (typeof profile.note !== 'string') profile.note = '';
  if (!Array.isArray(profile.extraWorldbooks)) profile.extraWorldbooks = [];
  if (!Array.isArray(profile.traits)) profile.traits = [];
  if (!Array.isArray(profile.presets)) profile.presets = [];
  if (typeof profile.activePresetId !== 'string') profile.activePresetId = '';
  if (typeof profile.lastUsedAt !== 'number') profile.lastUsedAt = 0;
  if (!profile.usageStats || typeof profile.usageStats !== 'object') {
    profile.usageStats = { chats: {}, extraLiveMs: 0 };
  }
  if (!profile.usageStats.chats || typeof profile.usageStats.chats !== 'object') {
    profile.usageStats.chats = {};
  }
  if (typeof profile.usageStats.extraLiveMs !== 'number') {
    profile.usageStats.extraLiveMs = 0;
  }
  return profile;
}

function formatDurationShort(ms) {
  const val = Math.max(0, Number(ms) || 0);
  if (val <= 0) return '0分';
  if (val < 60_000) return '<1分';
  if (val < 3600_000) return `${Math.round(val / 60_000)}分`;
  const hours = (val / 3600_000).toFixed(1).replace(/\.0$/, '');
  return `${hours}h`;
}

function getPersonaUsageSummary(avatarId) {
  const meta = ensureProfileMeta(avatarId);
  const chatRecords = Object.values(meta.usageStats?.chats || {}).filter(
    (c) => c && typeof c === 'object' && c.charName
  );
  const charMap = new Map();
  let totalChatCount = 0;
  let totalUserMsgs = 0;
  let totalAiMsgs = 0;
  let totalDurationMs = Math.max(0, Number(meta.usageStats?.extraLiveMs) || 0);
  let lastChatAt = 0;

  for (const rec of chatRecords) {
    totalChatCount++;
    const uMsgs = Math.max(0, Number(rec.userMsgs) || 0);
    const aMsgs = Math.max(0, Number(rec.aiMsgs) || 0);
    const dur = Math.max(0, Number(rec.durationMs) || 0);
    const ts = Math.max(0, Number(rec.lastChatAt) || 0);
    totalUserMsgs += uMsgs;
    totalAiMsgs += aMsgs;
    totalDurationMs += dur;
    if (ts > lastChatAt) lastChatAt = ts;

    const cKey = String(rec.charName).trim().toLowerCase();
    if (!charMap.has(cKey)) {
      charMap.set(cKey, {
        charName: rec.charName,
        charAvatar: rec.charAvatar || '',
        chatCount: 0,
        userMsgs: 0,
        aiMsgs: 0,
        durationMs: 0,
        lastChatAt: 0,
      });
    }
    const bucket = charMap.get(cKey);
    bucket.chatCount++;
    bucket.userMsgs += uMsgs;
    bucket.aiMsgs += aMsgs;
    bucket.durationMs += dur;
    if (ts > bucket.lastChatAt) bucket.lastChatAt = ts;
  }

  const byCharacter = [...charMap.values()].sort(
    (a, b) => b.durationMs - a.durationMs || b.chatCount - a.chatCount
  );

  return {
    charCount: byCharacter.length,
    chatCount: totalChatCount,
    userMsgs: totalUserMsgs,
    aiMsgs: totalAiMsgs,
    totalMsgs: totalUserMsgs + totalAiMsgs,
    durationMs: totalDurationMs,
    lastChatAt,
    byCharacter,
  };
}

function sortPersonasList(list, sortBy = 'default') {
  if (!Array.isArray(list) || list.length <= 1 || !sortBy || sortBy === 'default') {
    return list;
  }
  const usageCache = new Map();
  const getUsage = (p) => {
    if (!usageCache.has(p.avatarId)) {
      usageCache.set(p.avatarId, getPersonaUsageSummary(p.avatarId));
    }
    return usageCache.get(p.avatarId);
  };

  return [...list].sort((a, b) => {
    if (sortBy === 'fav') {
      const af = Boolean(a.meta?.favorite);
      const bf = Boolean(b.meta?.favorite);
      if (af !== bf) return af ? -1 : 1;
    } else if (sortBy === 'recent') {
      const au = getUsage(a);
      const bu = getUsage(b);
      const at = Math.max(Number(a.meta?.lastUsedAt) || 0, au.lastChatAt || 0, a.isActive ? 1 : 0);
      const bt = Math.max(Number(b.meta?.lastUsedAt) || 0, bu.lastChatAt || 0, b.isActive ? 1 : 0);
      if (bt !== at) return bt - at;
    } else if (sortBy === 'duration') {
      const au = getUsage(a);
      const bu = getUsage(b);
      if (bu.durationMs !== au.durationMs) return bu.durationMs - au.durationMs;
      if (bu.chatCount !== au.chatCount) return bu.chatCount - au.chatCount;
    } else if (sortBy === 'chats') {
      const au = getUsage(a);
      const bu = getUsage(b);
      if (bu.chatCount !== au.chatCount) return bu.chatCount - au.chatCount;
      if (bu.charCount !== au.charCount) return bu.charCount - au.charCount;
      if (bu.durationMs !== au.durationMs) return bu.durationMs - au.durationMs;
    } else if (sortBy === 'name') {
      return String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN', {
        numeric: true,
        sensitivity: 'base',
      });
    }
    return 0;
  });
}

const IGNORED_HEADER_USER_NAMES = new Set([
  '',
  'unused',
  'system',
  'assistant',
  '{{user}}',
  '<user>',
]);

function parseStTimestamp(raw) {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw < 1e11 ? Math.round(raw * 1000) : raw;
  }
  const str = String(raw).trim();
  if (!str) return 0;

  if (/^\d{10,13}$/.test(str)) {
    const num = Number(str);
    if (Number.isFinite(num) && num > 0) {
      return num < 1e11 ? num * 1000 : num;
    }
  }

  const direct = Date.parse(str);
  if (Number.isFinite(direct) && direct > 0) return direct;

  // 兼容经典酒馆无空格 am/pm 格式，如 "November 26, 2026 1:45pm"
  const normalizedAmPm = str.replace(/(\d)(am|pm)\b/i, '$1 $2');
  if (normalizedAmPm !== str) {
    const parsedAmPm = Date.parse(normalizedAmPm);
    if (Number.isFinite(parsedAmPm) && parsedAmPm > 0) return parsedAmPm;
  }

  // 兼容酒馆与 TauriTavern humanizedDateTime 格式 "2026-11-25 @15h 30m 12s 123ms" / "2026-11-25@15h30m12s123ms"
  const m = str.match(
    /(\d{4})[-/](\d{1,2})[-/](\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m(?:\s*(\d{1,2})s)?/i
  );
  if (m) {
    const dt = new Date(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      Number(m[6] || 0)
    );
    return dt.getTime();
  }

  // 兼容中文日期格式 "2026年11月26日 13:45(:12)"
  const zh = str.match(
    /(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/
  );
  if (zh) {
    const dt = new Date(
      Number(zh[1]),
      Number(zh[2]) - 1,
      Number(zh[3]),
      Number(zh[4]),
      Number(zh[5]),
      Number(zh[6] || 0)
    );
    return dt.getTime();
  }

  return 0;
}

function normalizeAvatarStem(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';
  s = s.replace(/\\/g, '/');
  const slashIdx = s.lastIndexOf('/');
  if (slashIdx !== -1) s = s.slice(slashIdx + 1);
  const qIdx = s.indexOf('?');
  if (qIdx !== -1) s = s.slice(0, qIdx);
  const hIdx = s.indexOf('#');
  if (hIdx !== -1) s = s.slice(0, hIdx);
  return s.trim();
}

/**
 * 从消息的 force_avatar 提取真实的 User 头像文件名：
 * 兼容：
 * 1) TauriTavern / 新版 ST: "/thumbnail?type=persona&file=xxx.png"（含 URLSearchParams 的 + 空格编码）
 * 2) 标准 ST / Luker: "User Avatars/xxx.png" 或 "/User%20Avatars/xxx.png?t=..."
 * 3) 直接文件名: "xxx.png"
 */
function extractAvatarIdFromForceAvatar(forceAvatarRaw) {
  if (!forceAvatarRaw || typeof forceAvatarRaw === 'boolean') return '';
  const rawStr = String(forceAvatarRaw).trim();
  if (!rawStr) return '';
  const lowerRaw = rawStr.toLowerCase();
  if (
    lowerRaw === 'false' ||
    lowerRaw === 'true' ||
    lowerRaw === 'null' ||
    lowerRaw === 'undefined' ||
    lowerRaw === 'unused'
  ) {
    return '';
  }

  // 1) 优先解析带查询参数的缩略图地址（如 /thumbnail?type=persona&file=My+Persona.png）
  if (rawStr.includes('?')) {
    try {
      const parsed = new URL(
        rawStr,
        globalThis.location?.origin && globalThis.location.origin !== 'null'
          ? globalThis.location.origin
          : 'http://127.0.0.1/'
      );
      const fileParam =
        parsed.searchParams.get('file') ||
        parsed.searchParams.get('avatar') ||
        '';
      if (fileParam.trim()) {
        return normalizeAvatarStem(fileParam);
      }
    } catch (_e) {}
  }

  // 2) 常规路径提取（如 User Avatars/xxx.png）
  let decoded = rawStr;
  try {
    decoded = decodeURIComponent(rawStr);
  } catch (_e) {}
  const candidate = normalizeAvatarStem(decoded);
  if (!candidate || candidate.toLowerCase() === 'thumbnail') {
    return '';
  }
  return candidate;
}

function matchPersonaAvatarId(candidateRaw, personaByAvatar, personaByLowerId, personaByStemLower) {
  const extracted =
    extractAvatarIdFromForceAvatar(candidateRaw) || normalizeAvatarStem(candidateRaw);
  if (!extracted) return '';
  if (personaByAvatar.has(extracted)) return extracted;
  const lower = extracted.toLowerCase();
  if (personaByLowerId.has(lower)) return personaByLowerId.get(lower);
  const stem = lower.replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i, '');
  if (stem && personaByStemLower.has(stem)) return personaByStemLower.get(stem);
  return '';
}

/**
 * 分析单个聊天档的消息数组，计算该聊天档关联到了哪些 User 以及各自的互动时长、消息数
 */
function attributeChatMessagesToPersonas({
  charName,
  charAvatar,
  chatId,
  headerObj,
  messages,
  allPersonas,
  fallbackAvatarId = '',
  unattributedUserFallbackId = '',
}) {
  if (!charName || !chatId || !Array.isArray(messages) || messages.length === 0) {
    return false;
  }

  const personaByAvatar = new Map(allPersonas.map((p) => [p.avatarId, p]));
  const personaByLowerId = new Map(
    allPersonas.map((p) => [p.avatarId.toLowerCase(), p.avatarId])
  );
  const personaByStemLower = new Map();
  for (const p of allPersonas) {
    const stem = p.avatarId.toLowerCase().replace(/\.(png|webp|jpg|jpeg|gif|avif)$/i, '');
    if (stem && !personaByStemLower.has(stem)) {
      personaByStemLower.set(stem, p.avatarId);
    }
  }

  const resolveAvatarRef = (ref) =>
    matchPersonaAvatarId(ref, personaByAvatar, personaByLowerId, personaByStemLower);

  const resolveByNameAndChar = (uName) => {
    const clean = String(uName || '').trim().toLowerCase();
    if (!clean || IGNORED_HEADER_USER_NAMES.has(clean)) return null;
    let candidates = allPersonas.filter((p) => p.name.trim().toLowerCase() === clean);
    if (candidates.length === 0) {
      candidates = allPersonas.filter(
        (p) => p.title && p.title.trim().toLowerCase() === clean
      );
    }
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0].avatarId;
    // 如果同名有多个 User，优先归属给绑定了该角色卡的那个 User
    const boundHit = candidates.find((p) =>
      p.meta.boundCharacters.some((c) => c.toLowerCase() === charName.toLowerCase())
    );
    return (boundHit || candidates[0]).avatarId;
  };

  const validFallbackId = resolveAvatarRef(fallbackAvatarId);
  const validUnattributedUserFallbackId = resolveAvatarRef(unattributedUserFallbackId);

  // 先看 chat_metadata 或 header 里的显式绑定（过滤 TauriTavern 固定写入的 user_name: "unused"）
  const chatMeta = headerObj?.chat_metadata || {};
  let chatLevelAvatarId = '';
  const trackedLukerAvatar = resolveAvatarRef(chatMeta?.luker_last_user_persona?.avatar);
  const lockedChatAvatar = resolveAvatarRef(
    chatMeta?.persona || chatMeta?.user_avatar || chatMeta?.tainted_persona
  );
  if (trackedLukerAvatar) {
    chatLevelAvatarId = trackedLukerAvatar;
  } else if (lockedChatAvatar) {
    chatLevelAvatarId = lockedChatAvatar;
  } else if (chatMeta?.luker_last_user_persona?.name) {
    chatLevelAvatarId = resolveByNameAndChar(chatMeta.luker_last_user_persona.name) || '';
  } else if (
    headerObj?.user_name &&
    !IGNORED_HEADER_USER_NAMES.has(String(headerObj.user_name).trim().toLowerCase())
  ) {
    chatLevelAvatarId = resolveByNameAndChar(headerObj.user_name) || '';
  }

  // 统计消息时间戳与生成耗时，并按消息识别参与的 User
  const timestamps = [];
  let totalGenMs = 0;
  let totalUserMsgs = 0;
  let totalAiMsgs = 0;
  let lastChatAt = 0;
  const userHitsCount = new Map(); // avatarId -> userMsgCount

  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') continue;
    if (msg.is_system) continue;

    const ts = parseStTimestamp(msg.send_date ?? msg.timestamp ?? msg.date);
    if (ts > 0) {
      timestamps.push(ts);
      if (ts > lastChatAt) lastChatAt = ts;
    }

    const genStart = parseStTimestamp(msg.gen_started ?? msg.extra?.gen_started);
    const genEnd = parseStTimestamp(msg.gen_finished ?? msg.extra?.gen_finished);
    if (genStart > 0 && genEnd > genStart && genEnd - genStart < 600_000) {
      totalGenMs += genEnd - genStart;
    }

    if (msg.is_user) {
      totalUserMsgs++;
      let msgAvatarId =
        resolveAvatarRef(msg.force_avatar) ||
        resolveAvatarRef(msg.extra?.persona || msg.persona);
      if (!msgAvatarId && msg.name) {
        msgAvatarId = resolveByNameAndChar(msg.name) || '';
      }
      if (!msgAvatarId) {
        msgAvatarId = chatLevelAvatarId || validFallbackId;
      }
      // 对于真实发生过用户发言的聊天，若该消息为默认 User（如未注册进 power_user.personas 时的 user-default.png）或历史改名消息，兜底归属给默认/当前人设
      if (!msgAvatarId) {
        if (
          String(msg.name || '').trim().toLowerCase() === 'user' &&
          personaByAvatar.has('user-default.png')
        ) {
          msgAvatarId = 'user-default.png';
        } else if (validUnattributedUserFallbackId) {
          msgAvatarId = validUnattributedUserFallbackId;
        }
      }
      if (msgAvatarId && personaByAvatar.has(msgAvatarId)) {
        userHitsCount.set(msgAvatarId, (userHitsCount.get(msgAvatarId) || 0) + 1);
      }
    } else {
      totalAiMsgs++;
    }
  }

  // 如果该档还没有用户发言（例如只有开场白），仅在显式锁卡/绑卡时归属，不把未聊过的新卡开场白误算进默认人设
  if (userHitsCount.size === 0) {
    const targetId = chatLevelAvatarId || validFallbackId;
    if (targetId && personaByAvatar.has(targetId) && (totalUserMsgs > 0 || totalAiMsgs > 0)) {
      userHitsCount.set(targetId, totalUserMsgs);
    }
  }

  if (userHitsCount.size === 0) return false;

  // 计算该聊天档的活跃互动时长（相邻消息间隔 <= 10分钟全额计入，> 10分钟按单轮 90秒封顶，避免挂机虚高）
  timestamps.sort((a, b) => a - b);
  let intervalDurationMs = 0;
  if (timestamps.length >= 2) {
    for (let i = 1; i < timestamps.length; i++) {
      const gap = timestamps[i] - timestamps[i - 1];
      if (gap > 0) {
        intervalDurationMs += gap <= 10 * 60_000 ? gap : 90_000;
      }
    }
    intervalDurationMs += 45_000;
  } else if (totalUserMsgs > 0 || totalAiMsgs > 0) {
    intervalDurationMs = totalUserMsgs * 60_000 + totalAiMsgs * 20_000;
  }

  const estimatedTotalMs = Math.max(intervalDurationMs, totalGenMs);
  const totalAttributedUserMsgs = Math.max(
    1,
    [...userHitsCount.values()].reduce((acc, v) => acc + v, 0)
  );
  const chatRecordKey = `${charAvatar || charName}::${chatId}`;

  let anyChanged = false;
  for (const [avatarId, uCount] of userHitsCount.entries()) {
    const share = userHitsCount.size === 1 ? 1 : Math.max(0.1, uCount / totalAttributedUserMsgs);
    const meta = ensureProfileMeta(avatarId);
    const prev = meta.usageStats.chats[chatRecordKey];
    const computedDur = Math.round(estimatedTotalMs * share);
    const nextAiMsgs = Math.round(totalAiMsgs * share);
    const nextDur = Math.max(prev?.durationMs || 0, computedDur);
    const nextLastChatAt = lastChatAt || prev?.lastChatAt || Date.now();

    if (
      !prev ||
      prev.userMsgs !== uCount ||
      prev.aiMsgs !== nextAiMsgs ||
      nextDur - (prev.durationMs || 0) >= 30_000 ||
      prev.charName !== charName
    ) {
      anyChanged = true;
    }

    meta.usageStats.chats[chatRecordKey] = {
      charName,
      charAvatar: charAvatar || '',
      chatId,
      userMsgs: uCount,
      aiMsgs: nextAiMsgs,
      durationMs: nextDur,
      lastChatAt: nextLastChatAt,
    };
  }

  return anyChanged;
}

// 同一次进卡会连续触发换卡、开场白和聊天加载完成，宿主可能在事件间等待其他插件。
// 只在这段时间复用统计和人设选择的名单，衣柜界面始终实时读取。
// Only the current character holds Luker bindings. Standard connections and
// older wardrobe links live on the persona side, so match those by avatar / name.
// Do not copy inferred links into saved profiles when reading a chat.
function currentChatPersonas(extraIds = [], includeHistory = false) {
  const c = getContext();
  const pu = c.powerUserSettings || globalThis.power_user || {};
  const raw = c.groupId || c.characterId == null ? null : c.characters?.[c.characterId];
  const group = c.groupId && c.groups?.find(g => String(g.id) === String(c.groupId));
  const name = String(raw?.name || group?.name || '').trim();
  const lower = name.toLowerCase();
  const active = getActiveAvatarId();
  const metadata = c.chatMetadata || globalThis.chat_metadata || {};
  const globals = pu.personas || {};
  const descriptions = pu.persona_descriptions || {};
  const profiles = getSettings().profiles;
  const dedicated = new Map();
  for (const entry of extractLukerDedicatedPersonas(raw)) {
    const item = typeof entry === 'string' ? { avatar: entry } : entry;
    const id = String(item?.avatar || '').trim();
    if (id) dedicated.set(id, item);
    else if (item?.name) {
      const globalId = Object.keys(globals).find(k => globals[k] === item.name &&
        (!item.description || !descriptions[k]?.description || descriptions[k].description === item.description));
      dedicated.set(globalId || `luker_dedicated__${name}__${item.name}.png`, item);
    }
  }

  // Include users actually mentioned by this save, even after a binding changed.
  const ids = new Set([...extraIds, active, pu.default_persona, metadata.persona,
    metadata.user_avatar, metadata.tainted_persona, metadata.luker_last_user_persona?.avatar].filter(Boolean));
  const names = new Set();
  const addName = value => {
    const key = String(value || '').trim().toLowerCase();
    if (key && !IGNORED_HEADER_USER_NAMES.has(key)) names.add(key);
  };
  addName(c.name1);
  addName(metadata.luker_last_user_persona?.name);
  for (const m of includeHistory ? c.chat || [] : []) {
    if (!m?.is_user || m.is_system) continue;
    addName(m.name);
    for (const ref of [m.force_avatar, m.extra?.persona || m.persona]) {
      if (ref) ids.add(extractAvatarIdFromForceAvatar(ref));
    }
  }
  const result = [];
  const candidates = new Set([...Object.keys(globals), ...Object.keys(descriptions), ...dedicated.keys(), ...ids]);
  for (const id of candidates) {
    if (!id || typeof id !== 'string') continue;
    const entry = dedicated.get(id);
    const desc = descriptions[id] || {};
    const links = profiles[id]?.boundCharacters;
    const native = Array.isArray(desc.connections) && desc.connections.some(conn => c.groupId
      ? conn?.type === 'group' && String(conn.id) === String(c.groupId)
      : raw?.avatar && conn?.type === 'character' && conn.id === raw.avatar);
    const soft = lower && Array.isArray(links) && links.some(n => String(n).trim().toLowerCase() === lower);
    const bound = Boolean(entry || native || soft);
    const display = String(globals[id] || entry?.name || (id === active && c.name1) || id);
    if (!bound && !ids.has(id) && !names.has(display.trim().toLowerCase()) &&
        !names.has(String(desc.title || '').trim().toLowerCase())) continue;
    if (!entry && !Object.hasOwn(globals, id) && !native && !extraIds.includes(id) &&
        id !== active && id !== metadata.persona && !profiles[id] && !state.diskAvatarSet?.has(id)) continue;
    const isActive = id === active;
    const meta = ensureProfileMeta(id);
    result.push({
      avatarId: id, name: display, isActive,
      title: String(desc.title || entry?.title || ''),
      description: String(desc.description || entry?.description || (isActive && pu.persona_description) || ''),
      lorebook: String(desc.lorebook || entry?.lorebook || (isActive && pu.persona_description_lorebook) || ''),
      get avatarUrl() { return resolvePersonaAvatarUrl(id); },
      meta: { ...meta, boundCharacters: bound && name ? [name] : [] },
    });
  }
  return result;
}

let chatRoster = null;
function chatPersonas() {
  const load = chatRoster;
  if (!load) return currentChatPersonas([], true);
  const c = getContext();
  const active = getActiveAvatarId();
  if (load.personas && load.active === active && load.characters === c.characters &&
      load.characterId === c.characterId && load.groupId === c.groupId &&
      load.chatId === c.chatId) return load.personas;
  Object.assign(load, {
    active, characters: c.characters, characterId: c.characterId, groupId: c.groupId,
    chatId: c.chatId, personas: currentChatPersonas([], true),
  });
  return load.personas;
}

/**
 * 实时记录当前打开聊天窗口（单人角色卡 & 群聊）的使用统计
 */
function recordCurrentOpenChatStats() {
  try {
    const context = getContext();
    const chatMessages = Array.isArray(context.chat) ? context.chat : [];
    if (chatMessages.length === 0) return;

    let targetName = '';
    let targetAvatar = '';
    let chatId = '';

    if (context.groupId) {
      const hostGroups = Array.isArray(context.groups) ? context.groups : [];
      const activeGroup = hostGroups.find((g) => String(g?.id) === String(context.groupId));
      if (!activeGroup) return;
      const gName = String(activeGroup.name || activeGroup.id || '').trim();
      if (!gName) return;
      targetName = `${gName} (群聊)`;
      targetAvatar = String(activeGroup.avatar_url || `group:${activeGroup.id}`).trim();
      chatId = String(
        activeGroup.chat_id ||
          context.chatId ||
          (typeof context.getCurrentChatId === 'function' ? context.getCurrentChatId() : '') ||
          ''
      )
        .replace(/\.jsonl$/i, '')
        .trim();
    } else {
      const currentChar = getCurrentCharacter();
      if (!currentChar?.name) return;
      const rawChars = Array.isArray(context.characters) ? context.characters : [];
      const rawChar = rawChars[currentChar.index];
      targetName = currentChar.name;
      targetAvatar = currentChar.avatar;
      chatId = String(
        context.chatId ||
          rawChar?.chat ||
          (typeof context.getCurrentChatId === 'function' ? context.getCurrentChatId() : '') ||
          ''
      )
        .replace(/\.jsonl$/i, '')
        .trim();
    }

    if (!chatId) return;

    const allPersonas = chatPersonas();
    if (allPersonas.length === 0) return;
    const activeId = getActiveAvatarId();
    const pu = context.powerUserSettings || globalThis.power_user || {};
    const defaultFallback = activeId || pu.default_persona || allPersonas[0]?.avatarId || '';

    const updated = attributeChatMessagesToPersonas({
      charName: targetName,
      charAvatar: targetAvatar,
      chatId,
      headerObj: {
        user_name: context.name1,
        chat_metadata: context.chatMetadata || globalThis.chat_metadata || {},
      },
      messages: chatMessages,
      allPersonas,
      fallbackAvatarId: activeId,
      unattributedUserFallbackId: defaultFallback,
    });

    if (updated) {
      invalidateRenderedHtmlCache();
      saveSettings();
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 记录当前聊天统计跳过:`, err);
  }
}

// Resolve only the thumbnails actually displayed by the wardrobe. A request
// for the current speaker must never build a list of every character.
function hostCharacter(context, c, index, current) {
  const name = String(c?.name || '').trim();
  if (!name) return null;
  const avatar = String(c.avatar || '').trim();
  let url;
  return {
    name, index, avatar, isCurrent: current,
    get avatarUrl() {
      if (!avatar) return '';
      return url ??= typeof context.getThumbnailUrl === 'function'
        ? context.getThumbnailUrl('avatar', avatar) : `/characters/${encodeURIComponent(avatar)}`;
    },
  };
}

function getHostCharacters() {
  try {
    const context = getContext();
    const live = Array.isArray(context.characters) && context.characters.length > 0;
    const chars = live ? context.characters : state.cachedHostCharacters;
    const current = live ? Number(context.characterId ?? -1) : -1;
    return chars.map((c, idx) => hostCharacter(context, c, idx, idx === current)).filter(Boolean);
  } catch { return []; }
}

function getCurrentCharacter() {
  try {
    const context = getContext();
    const index = Number(context.characterId ?? -1);
    return hostCharacter(context, context.characters?.[index], index, true);
  } catch { return null; }
}

function getActiveAvatarId() {
  if (
    typeof state.hostPersonasModule?.user_avatar === 'string' &&
    state.hostPersonasModule.user_avatar.trim()
  ) {
    return state.hostPersonasModule.user_avatar.trim();
  }
  if (typeof globalThis.user_avatar === 'string' && globalThis.user_avatar.trim()) {
    return globalThis.user_avatar.trim();
  }
  const selectedDom = document.querySelector(
    '#user_avatar_block .avatar-container.selected[data-avatar-id]'
  );
  if (selectedDom) {
    return selectedDom.getAttribute('data-avatar-id') || '';
  }
  try {
    const context = getContext();
    const pu = context.powerUserSettings || globalThis.power_user;
    if (pu?.chat_metadata?.persona) return pu.chat_metadata.persona;
    if (context.chatMetadata?.persona) return context.chatMetadata.persona;
    if (pu?.personas && typeof pu.personas === 'object') {
      const entries = Object.entries(pu.personas);
      const byNameAndDesc = entries.find(([id, name]) => {
        const desc = pu.persona_descriptions?.[id]?.description ?? '';
        return name === context.name1 && desc === (pu.persona_description ?? '');
      });
      if (byNameAndDesc) return byNameAndDesc[0];
      const byName = entries.find(([_id, name]) => name === context.name1);
      if (byName) return byName[0];
    }
    if (pu?.default_persona) return pu.default_persona;
  } catch (_e) {}
  return '';
}

function detectHostPersonaAvatarMode() {
  if (state.personaThumbnailUnsupported) return;
  try {
    const sampleImg = document.querySelector(
      '#user_avatar_block .avatar-container[data-avatar-id] img[src]'
    );
    const src = sampleImg?.getAttribute('src') || '';
    if (src && src.includes('User Avatars/') && !src.includes('thumbnail')) {
      state.personaThumbnailUnsupported = true;
    }
  } catch (_e) {}
}

function resolvePersonaDirectAvatarUrl(avatarId) {
  const clean = String(avatarId || '').trim();
  if (!clean) return 'img/ai4.png';
  const bust = state.avatarCacheBust.get(clean);
  return `User Avatars/${encodeURIComponent(clean)}${bust ? `?t=${bust}` : ''}`;
}

function extractUrlFromCssBg(bgValue) {
  const raw = String(bgValue || '').trim();
  if (!raw || raw === 'none') return '';
  const m = raw.match(/url\((['"]?)(.*?)\1\)/i);
  const extracted = m?.[2]?.trim() || '';
  return isTinyPlaceholderDataUri(extracted) ? '' : extracted;
}

/**
 * 识别并拉黑所有 1x1 懒加载占位 Base64 图（如 bLazy / 懒加载脚本经典的 data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==）
 */
function isTinyPlaceholderDataUri(url) {
  const s = String(url || '').trim();
  if (!s) return true;
  if (
    s.includes('R0lGODlhAQAB') ||
    s.includes('R0lGODdhAQAB') ||
    s.includes('iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB')
  ) {
    return true;
  }
  if (s.startsWith('data:image/') && s.length < 240) {
    return true;
  }
  if (s === 'about:blank') {
    return true;
  }
  return false;
}

function getRealSrcFromLazyImg(img) {
  if (!img || typeof img.getAttribute !== 'function') return '';
  for (const attr of [
    'data-src',
    'data-lazy-src',
    'data-original',
    'data-url',
    'data-echo',
    'data- lazy',
  ]) {
    const val = String(img.getAttribute(attr) || '').trim();
    if (val && !isTinyPlaceholderDataUri(val)) {
      return val;
    }
  }
  return '';
}

function isLikelyImageUrl(val) {
  if (typeof val !== 'string') return false;
  const s = val.trim();
  if (!s || s.length > 2_000_000 || isTinyPlaceholderDataUri(s)) return false;
  if (
    s.startsWith('https://') ||
    s.startsWith('http://') ||
    s.startsWith('data:image/') ||
    s.startsWith('blob:') ||
    s.startsWith('/user/images/') ||
    s.startsWith('user/images/') ||
    s.startsWith('/assets/') ||
    s.startsWith('assets/')
  ) {
    return true;
  }
  return /\.(png|webp|jpg|jpeg|gif|avif|svg)(\?.*)?$/i.test(s);
}

/**
 * 判断某个 URL 是否属于云头像/图床/IndexedDB Blob/美化脚本改写后的自定义头像地址（而非酒馆默认的本地缩略图、直链或 1x1 懒加载占位符）
 */
function isExternalOrCustomAvatarUrl(url, avatarId) {
  const s = String(url || '').trim();
  if (!s || isTinyPlaceholderDataUri(s) || s.endsWith('img/ai4.png') || s === 'img/ai4.png') {
    return false;
  }
  if (s.startsWith('blob:') || s.startsWith('data:image/')) return true;

  const cleanId = String(avatarId || '').trim();
  const encId = encodeURIComponent(cleanId);

  try {
    const parsed = new URL(s, globalThis.location?.href || 'http://127.0.0.1/');
    const sameOrigin =
      !globalThis.location?.origin ||
      globalThis.location.origin === 'null' ||
      parsed.origin === globalThis.location.origin;

    if (!sameOrigin) {
      return true;
    }

    const p = parsed.pathname || '';
    if (p.endsWith('/thumbnail') && parsed.searchParams.get('type') === 'persona') {
      const f = parsed.searchParams.get('file') || '';
      return Boolean(cleanId && f && f !== cleanId);
    }
    if (p.includes('/User%20Avatars/') || p.includes('/User Avatars/')) {
      return Boolean(cleanId && !p.endsWith(`/${encId}`) && !p.endsWith(`/${cleanId}`));
    }
    return true;
  } catch (_e) {
    return (
      !s.includes('thumbnail?type=persona') &&
      !s.includes(`User Avatars/${encId}`) &&
      !s.includes(`User Avatars/${cleanId}`)
    );
  }
}

function isPersistableExternalUrl(url) {
  const s = String(url || '').trim();
  if (!s || s.startsWith('blob:') || isTinyPlaceholderDataUri(s)) return false;
  if (s.startsWith('data:image/')) {
    return s.length <= 48_000;
  }
  return true;
}

function saveAvatarCacheDebounced() {
  if (state.avatarCacheSaveTimer) clearTimeout(state.avatarCacheSaveTimer);
  state.avatarCacheSaveTimer = setTimeout(() => {
    state.avatarCacheSaveTimer = null;
    saveSettings();
  }, 1500);
}

/**
 * 记录并原位热替换已捕获的云头像/美化头像地址（不重写列表 innerHTML，绝不产生任何滚动跳动）
 */
function recordResolvedExternalAvatar(avatarId, url) {
  const cleanId = String(avatarId || '').trim();
  const cleanUrl = String(url || '').trim();
  if (!cleanId || !cleanUrl || isTinyPlaceholderDataUri(cleanUrl)) return false;

  const prevMem = state.resolvedExternalAvatars.get(cleanId);
  state.resolvedExternalAvatars.set(cleanId, cleanUrl);
  state.whitePlaceholderIds.delete(cleanId);

  try {
    const settings = getSettings();
    if (isPersistableExternalUrl(cleanUrl)) {
      if (settings.avatarUrlCache[cleanId] !== cleanUrl) {
        settings.avatarUrlCache[cleanId] = cleanUrl;
        saveAvatarCacheDebounced();
      }
    }
  } catch (_e) {}

  if (prevMem !== cleanUrl) {
    try {
      const esc = globalThis.CSS?.escape
        ? globalThis.CSS.escape(cleanId)
        : cleanId.replaceAll('"', '\\"');
      document
        .querySelectorAll(
          `#stm_pw_wardrobe_modal img[data-avatar-id="${esc}"]`
        )
        .forEach((img) => {
          if (img.getAttribute('src') !== cleanUrl) {
            img.dataset.triedExt = '1';
            img.classList.remove('st-pw-placeholder-pending');
            img.setAttribute('src', cleanUrl);
          }
        });
    } catch (_e) {}
    return true;
  }
  return false;
}

/**
 * 扫描宿主 extension_settings、persona_descriptions 与 localStorage 中可能由第三方图床/云头像/美化脚本保存的头像映射
 */
function scanExternalAvatarMappings() {
  let foundCount = 0;
  try {
    const context = getContext();
    const pu = context.powerUserSettings || globalThis.power_user || {};
    const personasMap = pu.personas && typeof pu.personas === 'object' ? pu.personas : {};
    const descMap =
      pu.persona_descriptions && typeof pu.persona_descriptions === 'object'
        ? pu.persona_descriptions
        : {};
    const knownIds = new Set([
      ...Object.keys(personasMap),
      ...Object.keys(descMap),
      ...(state.diskAvatarSet instanceof Set ? [...state.diskAvatarSet] : []),
    ]);
    if (knownIds.size === 0) return 0;

    const extractUrlFromCandidateValue = (val) => {
      if (isLikelyImageUrl(val)) return val.trim();
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        for (const k of [
          'avatarUrl',
          'avatar_url',
          'cloudAvatar',
          'cloud_avatar',
          'customAvatar',
          'custom_avatar',
          'url',
          'src',
          'image',
          'img',
          'icon',
        ]) {
          if (isLikelyImageUrl(val[k])) return val[k].trim();
        }
      }
      return '';
    };

    // 1) 检查 persona_descriptions[avatarId] 上的自定义扩展字段
    for (const id of knownIds) {
      const d = descMap[id];
      if (!d || typeof d !== 'object') continue;
      const hit = extractUrlFromCandidateValue(d);
      if (hit && isExternalOrCustomAvatarUrl(hit, id)) {
        if (recordResolvedExternalAvatar(id, hit)) foundCount++;
      }
    }

    // 2) 扫描其他扩展的 extension_settings 命名空间（最多向下 3 层查找精确匹配的 avatarId 键）
    const inspectDict = (obj, depth = 0) => {
      if (!obj || typeof obj !== 'object' || depth > 3) return;
      if (Array.isArray(obj)) {
        if (obj.length > 2000) return;
        for (const item of obj) {
          if (!item || typeof item !== 'object') continue;
          const itemKey = String(
            item.avatarId || item.avatar || item.id || item.key || item.file || ''
          ).trim();
          if (itemKey && knownIds.has(itemKey)) {
            const u = extractUrlFromCandidateValue(item);
            if (u && isExternalOrCustomAvatarUrl(u, itemKey)) {
              if (recordResolvedExternalAvatar(itemKey, u)) foundCount++;
            }
          }
        }
        return;
      }
      const entries = Object.entries(obj);
      if (entries.length > 3000) return;
      for (const [k, v] of entries) {
        if (knownIds.has(k)) {
          const u = extractUrlFromCandidateValue(v);
          if (u && isExternalOrCustomAvatarUrl(u, k)) {
            if (recordResolvedExternalAvatar(k, u)) foundCount++;
            continue;
          }
        }
        if (v && typeof v === 'object') {
          inspectDict(v, depth + 1);
        }
      }
    };

    const allExtSettings = context.extensionSettings || {};
    for (const [extName, extData] of Object.entries(allExtSettings)) {
      if (extName === MODULE_ID || !extData || typeof extData !== 'object') continue;
      inspectDict(extData, 0);
    }

    // 3) 扫描 localStorage 中与 avatar / persona / 图床 相关的轻量 JSON 表
    if (typeof globalThis.localStorage !== 'undefined') {
      for (let i = 0; i < globalThis.localStorage.length; i++) {
        const lsKey = globalThis.localStorage.key(i) || '';
        if (!/avatar|persona|tuchuang|cloud|img|pic|图床|头像|人设/i.test(lsKey)) continue;
        if (lsKey.includes(MODULE_ID)) continue;
        const raw = globalThis.localStorage.getItem(lsKey) || '';
        if (!raw || raw.length > 2_000_000 || (raw[0] !== '{' && raw[0] !== '[')) continue;
        try {
          inspectDict(JSON.parse(raw), 0);
        } catch (_e) {}
      }
    }
  } catch (_e) {}
  return foundCount;
}

/**
 * 检测已加载的 <img> 是否为 1x1 或全画幅零对比度的纯白/纯色占位图（第三方图床插件常在本地存 1x1 纯白 PNG 作为占位）
 */
function checkIsUniformBlankPlaceholder(img) {
  try {
    if (!(img instanceof HTMLImageElement) || !img.complete) return false;
    const nw = img.naturalWidth || 0;
    const nh = img.naturalHeight || 0;
    if (nw === 0 || nh === 0) return false;
    if (nw <= 4 && nh <= 4) return true;

    if (!state._probeCanvas && typeof document.createElement === 'function') {
      const c = document.createElement('canvas');
      if (typeof c.getContext === 'function') {
        c.width = 6;
        c.height = 6;
        state._probeCanvas = c;
      }
    }
    const ctx = state._probeCanvas?.getContext?.('2d', { willReadFrequently: true });
    if (!ctx) return false;

    ctx.clearRect(0, 0, 6, 6);
    ctx.drawImage(img, 0, 0, 6, 6);
    const data = ctx.getImageData(0, 0, 6, 6).data;
    let minR = 255;
    let maxR = 0;
    let minG = 255;
    let maxG = 0;
    let minB = 255;
    let maxB = 0;
    let minA = 255;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (g < minG) minG = g;
      if (g > maxG) maxG = g;
      if (b < minB) minB = b;
      if (b > maxB) maxB = b;
      if (a < minA) minA = a;
    }

    // 全透明占位图
    if (minA === 0 && maxR === 0 && maxG === 0 && maxB === 0) return true;
    // 全图 36 个采样区块几乎完全同色且偏亮白/浅灰（如 #FFFFFF 纯白占位图经 Jimp 缩放后的 JPEG）
    if (
      minA >= 240 &&
      minR >= 235 &&
      minG >= 235 &&
      minB >= 235 &&
      maxR - minR <= 6 &&
      maxG - minG <= 6 &&
      maxB - minB <= 6
    ) {
      return true;
    }
    return false;
  } catch (_e) {
    // 跨域图床图片读取像素会抛 SecurityError，说明已经是外部真实头像
    return false;
  }
}

/**
 * 从原生 #user_avatar_block 当前挂载的节点中提取所有已被美化/云头像脚本改写或加载完成的真实头像地址
 */
function harvestCurrentNativeDomAvatars() {
  let harvested = 0;
  try {
    const block = document.querySelector('#user_avatar_block');
    if (!block) return 0;

    const containers = block.querySelectorAll('.avatar-container[data-avatar-id]');
    containers.forEach((node) => {
      const avatarId = node.getAttribute('data-avatar-id')?.trim();
      if (!avatarId) return;

      const avatarBox = node.querySelector('.avatar');
      const imgs = node.querySelectorAll('img');
      for (const img of imgs) {
        const lazyAttrUrl = getRealSrcFromLazyImg(img);
        const candidates = [
          lazyAttrUrl,
          img.getAttribute('src'),
          img.currentSrc,
        ];
        for (const raw of candidates) {
          const u = String(raw || '').trim();
          if (!u || isTinyPlaceholderDataUri(u)) continue;
          if (isExternalOrCustomAvatarUrl(u, avatarId)) {
            if (recordResolvedExternalAvatar(avatarId, u)) harvested++;
            return;
          }
        }
        // 若原生节点里的同源地址已重新生成为非纯白真实图像（或从 data-src 拿到了真实同源地址）
        const liveSrc = String(
          lazyAttrUrl || img.currentSrc || img.getAttribute('src') || ''
        ).trim();
        if (
          liveSrc &&
          !isTinyPlaceholderDataUri(liveSrc) &&
          state.whitePlaceholderIds.has(avatarId) &&
          (Boolean(lazyAttrUrl) ||
            (img.complete && img.naturalWidth > 4 && !checkIsUniformBlankPlaceholder(img)))
        ) {
          state.whitePlaceholderIds.delete(avatarId);
          state.avatarCacheBust.set(avatarId, Date.now());
          recordResolvedExternalAvatar(
            avatarId,
            `${liveSrc}${liveSrc.includes('?') ? '&' : '?'}t=${Date.now()}`
          );
          harvested++;
          return;
        }
      }

      // 兼容通过 inline style background-image 注入头像的美化脚本
      for (const el of [avatarBox, node]) {
        if (!el) continue;
        const bgUrl = extractUrlFromCssBg(el.style?.backgroundImage);
        if (bgUrl && isExternalOrCustomAvatarUrl(bgUrl, avatarId)) {
          if (recordResolvedExternalAvatar(avatarId, bgUrl)) harvested++;
          return;
        }
      }
    });
  } catch (_e) {}
  return harvested;
}

// 只读取已挂载的头像和外部映射，分页和抽屉显隐交给宿主。
async function runUniversalNativeAvatarHarvest({ manual = false } = {}) {
  scanExternalAvatarMappings();
  harvestCurrentNativeDomAvatars();

  if (state.isHarvestingAvatars) return;
  if (
    !manual &&
    state.hasScannedAvatarsThisSession &&
    state.whitePlaceholderIds.size === 0
  ) {
    return;
  }

  state.isHarvestingAvatars = true;
  state.hasScannedAvatarsThisSession = true;
  const beforeCount = state.resolvedExternalAvatars.size;

  try {
    for (const waitMs of [120, 450, 1100, 2400]) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      if (!manual && !wardrobeVisible()) return;
      scanExternalAvatarMappings();
      harvestCurrentNativeDomAvatars();
    }
  } finally {
    state.isHarvestingAvatars = false;
  }

  if (manual) {
    const gained = Math.max(0, state.resolvedExternalAvatars.size - beforeCount);
    invalidateRenderedHtmlCache();
    refreshAllViews();
    globalThis.toastr?.success?.(
      gained > 0
        ? `已同步捕获 ${gained} 个云端/美化头像（共缓存 ${state.resolvedExternalAvatars.size} 个）`
        : '已同步刷新人设与头像列表'
    );
  }
}

function wardrobeVisible() {
  return Boolean(document.querySelector('#stm_pw_wardrobe_modal:not(.st-pw-hidden)'));
}

function scheduleUniversalAvatarHarvest(delayMs = 220) {
  if (!wardrobeVisible()) return;
  if (state.isHarvestingAvatars || state.hasScannedAvatarsThisSession) return;
  if (state.harvestTimerId) return;
  state.harvestTimerId = setTimeout(() => {
    state.harvestTimerId = null;
    if (wardrobeVisible()) void runUniversalNativeAvatarHarvest({ manual: false });
  }, delayMs);
}

function resolvePersonaAvatarUrl(avatarId) {
  const clean = String(avatarId || '').trim();
  if (!clean) return 'img/ai4.png';

  detectHostPersonaAvatarMode();
  const bust = state.avatarCacheBust.get(clean);

  // 1) 优先使用已捕获的云头像/图床/IndexedDB Blob/美化脚本真实头像（绝不采信 R0lGODlhAQAB 等 1x1 懒加载空白占位符！）
  if (!bust) {
    const memExt = state.resolvedExternalAvatars.get(clean);
    if (memExt && !isTinyPlaceholderDataUri(memExt)) return memExt;

    try {
      const escaped = globalThis.CSS?.escape
        ? globalThis.CSS.escape(clean)
        : clean.replaceAll('"', '\\"');
      const domNode = document.querySelector(
        `#user_avatar_block .avatar-container[data-avatar-id="${escaped}"]`
      );
      if (domNode) {
        const domImg = domNode.querySelector('img');
        // 优先提取懒加载脚本暂存在 data-src / data-original / data-lazy-src 上的真实头像地址
        const lazyRealSrc = getRealSrcFromLazyImg(domImg);
        if (lazyRealSrc) {
          if (isExternalOrCustomAvatarUrl(lazyRealSrc, clean)) {
            state.resolvedExternalAvatars.set(clean, lazyRealSrc);
          }
          return lazyRealSrc;
        }

        const domSrc = domImg?.getAttribute('src')?.trim() || '';
        // 关键修复：若原生 #user_avatar_block 里的 img.src 是 1x1 懒加载占位 GIF (R0lGODlhAQAB...)，直接忽略它，继续向下走真实缩略图/原图地址！
        if (domSrc && !isTinyPlaceholderDataUri(domSrc)) {
          if (isExternalOrCustomAvatarUrl(domSrc, clean)) {
            state.resolvedExternalAvatars.set(clean, domSrc);
          }
          return domSrc;
        }

        const bgUrl = extractUrlFromCssBg(
          domNode.querySelector('.avatar')?.style?.backgroundImage ||
            domNode.style?.backgroundImage
        );
        if (bgUrl && isExternalOrCustomAvatarUrl(bgUrl, clean)) {
          state.resolvedExternalAvatars.set(clean, bgUrl);
          return bgUrl;
        }
      }
    } catch (_e) {}

    try {
      const persistedExt = getSettings().avatarUrlCache?.[clean];
      if (persistedExt && !isTinyPlaceholderDataUri(persistedExt)) return persistedExt;
    } catch (_e) {}
  }

  if (!state.personaThumbnailUnsupported) {
    try {
      const context = getContext();
      if (typeof context.getThumbnailUrl === 'function') {
        const thumbUrl = context.getThumbnailUrl('persona', clean);
        return bust
          ? `${thumbUrl}${thumbUrl.includes('?') ? '&' : '?'}t=${bust}`
          : thumbUrl;
      }
    } catch (_e) {}
  }

  return resolvePersonaDirectAvatarUrl(clean);
}

/**
 * 为面板容器绑定捕获阶段的头像 load + error 自愈链：
 * 1) load 阶段自动识别 1x1 / 纯白占位图：若检测到图床插件的纯白占位图，立即柔和暗化防刺眼，并从已加载的头像中同步真实地址
 * 2) error 阶段自动降级：失效缓存外链 -> /thumbnail?type=persona -> User Avatars/<file> 原图直链 -> img/ai4.png
 */
function bindAvatarErrorFallback(container) {
  if (!container || container.dataset.avatarErrBound === '1') return;
  container.dataset.avatarErrBound = '1';

  container.addEventListener(
    'load',
    (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement)) return;
      const avatarId = img.getAttribute('data-avatar-id');
      if (!avatarId) return;

      const currentSrc = img.getAttribute('src') || '';
      if (currentSrc.endsWith('img/ai4.png')) {
        img.classList.remove('st-pw-placeholder-pending');
        return;
      }

      // 若全局懒加载插件强行把本插件自己的 <img> src 也改写成了 1x1 占位 GIF (R0lGODlhAQAB...)，立即从 data-src 或 data-real-src 夺回真实地址！
      if (isTinyPlaceholderDataUri(currentSrc)) {
        const stolenReal =
          getRealSrcFromLazyImg(img) ||
          img.getAttribute('data-real-src') ||
          '';
        if (
          stolenReal &&
          !isTinyPlaceholderDataUri(stolenReal) &&
          !img.dataset.restoredRealSrc
        ) {
          img.dataset.restoredRealSrc = '1';
          img.classList.remove('b-lazy', 'lazyload');
          img.classList.add('b-loaded', 'loaded');
          img.setAttribute('data-loaded', 'true');
          img.setAttribute('src', stolenReal);
          return;
        }
      }

      if (checkIsUniformBlankPlaceholder(img)) {
        // 先看是否已采集到该人设的云端/美化真实头像
        const extUrl =
          state.resolvedExternalAvatars.get(avatarId) ||
          getSettings().avatarUrlCache?.[avatarId] ||
          '';
        if (extUrl && extUrl !== currentSrc && !img.dataset.triedExt) {
          img.dataset.triedExt = '1';
          img.setAttribute('src', extUrl);
          return;
        }

        // 若当前是缩略图返回纯白，尝试一次原图直链（排除 Jimp 缩略图损坏的可能）
        const directSrc =
          img.getAttribute('data-fallback-src') || resolvePersonaDirectAvatarUrl(avatarId);
        if (!img.dataset.triedDirect && currentSrc !== directSrc && currentSrc.includes('thumbnail')) {
          img.dataset.triedDirect = '1';
          img.setAttribute('src', directSrc);
          return;
        }

        // 确认本地文件本身即为纯白占位图：柔和暗化并重查已加载的云头像
        img.classList.add('st-pw-placeholder-pending');
        state.whitePlaceholderIds.add(avatarId);
        scheduleUniversalAvatarHarvest(150);
      } else {
        img.classList.remove('st-pw-placeholder-pending');
        state.whitePlaceholderIds.delete(avatarId);
      }
    },
    true
  );

  container.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement)) return;
      const avatarId = img.getAttribute('data-avatar-id');
      if (!avatarId) return;

      const currentSrc = img.getAttribute('src') || '';
      const directSrc = img.getAttribute('data-fallback-src') || resolvePersonaDirectAvatarUrl(avatarId);

      // 若持久化的外链图床地址已失效，清除该条外链缓存并重新触发采集或回退本地
      try {
        const settings = getSettings();
        if (settings.avatarUrlCache?.[avatarId] === currentSrc) {
          delete settings.avatarUrlCache[avatarId];
          state.resolvedExternalAvatars.delete(avatarId);
          state.hasScannedAvatarsThisSession = false;
          scheduleUniversalAvatarHarvest(250);
        }
      } catch (_e) {}

      if (!img.dataset.triedDirect && currentSrc !== directSrc) {
        img.dataset.triedDirect = '1';
        if (currentSrc.includes('thumbnail') && currentSrc.includes('persona')) {
          state.personaThumbnailUnsupported = true;
          document
            .querySelectorAll('img[data-avatar-id][data-fallback-src]')
            .forEach((otherImg) => {
              const otherSrc = otherImg.getAttribute('src') || '';
              const otherDirect = otherImg.getAttribute('data-fallback-src') || '';
              if (
                otherImg !== img &&
                !otherImg.dataset.triedDirect &&
                otherDirect &&
                otherSrc.includes('thumbnail') &&
                otherSrc.includes('persona')
              ) {
                otherImg.dataset.triedDirect = '1';
                otherImg.setAttribute('src', otherDirect);
              }
            });
        }
        img.setAttribute('src', directSrc);
        return;
      }

      if (!img.dataset.triedDefault) {
        img.dataset.triedDefault = '1';
        img.classList.remove('st-pw-placeholder-pending');
        img.setAttribute('src', 'img/ai4.png');
      }
    },
    true
  );
}

/**
 * 从角色对象读取 Luker 专属的 character.data.extensions.luker.dedicated_personas
 */
function extractLukerDedicatedPersonas(rawChar) {
  if (!rawChar || typeof rawChar !== 'object') return [];
  if (typeof state.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter === 'function') {
    try {
      const list = state.hostPersonasModule.getDedicatedPersonaEntriesFromCharacter(rawChar);
      if (Array.isArray(list)) return list;
    } catch (_e) {}
  }
  const direct = rawChar?.data?.extensions?.luker?.dedicated_personas;
  if (Array.isArray(direct)) return direct;
  const json = rawChar.json_data;
  // 普通角色卡常带很大的原始 JSON。没有专属人设字段时无需解析，
  // 保留转义键名的兼容路径。
  if (typeof json === 'string' && (json.includes('dedicated_personas') || json.includes('\\u'))) {
    try {
      const parsed = JSON.parse(json);
      const fromJson = parsed?.data?.extensions?.luker?.dedicated_personas;
      if (Array.isArray(fromJson)) return fromJson;
    } catch (_e) {}
  }
  return [];
}

/**
 * 读取所有 User Personas，同时兼容：
 * 1. 标准 SillyTavern 的 power_user.personas / persona_descriptions.connections
 * 2. Luker (funnycups/Luker) 的 character.data.extensions.luker.dedicated_personas（含 Character-Only 专属人设）
 */
const rosterCharacters = new WeakMap();
const displayedRosters = new WeakMap();
function getHostPersonas({ picker = false } = {}) {
  let context = null;
  try {
    context = getContext();
  } catch (_e) {}

  const pu = context?.powerUserSettings || globalThis.power_user || {};
  const personasMap = pu.personas && typeof pu.personas === 'object' ? pu.personas : {};
  const descMap =
    pu.persona_descriptions && typeof pu.persona_descriptions === 'object'
      ? pu.persona_descriptions
      : {};

  const rawChars =
    Array.isArray(context?.characters) && context.characters.length > 0
      ? context.characters
      : state.cachedHostCharacters;
  const hostChars = getHostCharacters();
  const charByAvatar = new Map(hostChars.map((c) => [c.avatar, c]));
  const charByNameLower = new Map(hostChars.map((c) => [c.name.toLowerCase(), c]));
  const hostGroups = Array.isArray(context?.groups) ? context.groups : [];
  const groupById = new Map(hostGroups.map((g) => [String(g.id), String(g.name || g.id)]));

  const activeAvatarId = getActiveAvatarId();
  const resultMap = new Map();
  const hasDiskFilter =
    state.diskAvatarFetched &&
    state.diskAvatarSet instanceof Set &&
    state.diskAvatarSet.size > 0;

  let excludedOrphanCount = 0;
  let mergedDuplicateCount = 0;

  // 1. 读取全局 power_user.personas（与酒馆原生 getUserAvatars 一致：必须校核 /api/avatars/get 磁盘文件是否存在，过滤已删头像的历史残留键）
  for (const [avatarId, displayName] of Object.entries(personasMap)) {
    const cleanId = String(avatarId || '').trim();
    if (!cleanId) continue;
    const isCurrent = cleanId === activeAvatarId;
    if (hasDiskFilter && !state.diskAvatarSet.has(cleanId) && !isCurrent) {
      excludedOrphanCount++;
      continue;
    }

    const descObj = descMap[cleanId] || {};
    const effectiveLorebook = String(
      descObj.lorebook || (isCurrent ? pu.persona_description_lorebook || '' : '')
    );
    const connections = Array.isArray(descObj.connections) ? descObj.connections : [];

    resultMap.set(cleanId, {
      avatarId: cleanId,
      name: String(displayName || cleanId),
      description: String(descObj.description ?? (isCurrent ? pu.persona_description ?? '' : '')),
      lorebook: effectiveLorebook,
      position: descObj.position,
      depth: descObj.depth,
      role: descObj.role,
      title: String(descObj.title ?? ''),
      connections,
      lukerDedicatedChars: [],
      isLukerCharacterOnly: false,
      avatarUrl: resolvePersonaAvatarUrl(cleanId),
      isActive: isCurrent,
    });
  }

  // 辅助：查找是否已有同一个人设（兼容 Luker 为不同角色卡生成 Char__Persona.png 或 _1.png 等不同 avatarId 的情况）
  const findExistingPersonaForDedicated = (avatarId, entryName, entryDesc) => {
    if (resultMap.has(avatarId)) {
      return resultMap.get(avatarId);
    }
    const normName = String(entryName || '').trim().toLowerCase();
    const normDesc = String(entryDesc || '').trim();
    if (!normName) return null;

    // 优先匹配：同名且同描述（跨卡绑定同一个人设或同时存在于全局与角色卡）
    for (const item of resultMap.values()) {
      if (
        item.name.trim().toLowerCase() === normName &&
        item.description.trim() === normDesc
      ) {
        return item;
      }
    }
    // 次级匹配：如果两边有一边描述为空且名字完全一致
    for (const item of resultMap.values()) {
      if (
        item.name.trim().toLowerCase() === normName &&
        (!normDesc || !item.description.trim())
      ) {
        return item;
      }
    }
    return null;
  };

  // 2. 扫描 Luker 的 character.data.extensions.luker.dedicated_personas（自动去重合并同人设跨多张角色卡的绑定）
  for (const rawChar of rawChars) {
    const charName = String(rawChar?.name || '').trim();
    const charAvatar = String(rawChar?.avatar || '').trim();
    if (!charName) continue;
    const dedicatedList = extractLukerDedicatedPersonas(rawChar);
    for (const entry of dedicatedList) {
      const avatarId = String(entry?.avatar || '').trim();
      const entryName = String(entry?.name || avatarId).trim();
      if (!avatarId && !entryName) continue;
      const entryDesc = String(entry?.description ?? '');
      const isCurrent = Boolean(avatarId && avatarId === activeAvatarId);

      const existing = findExistingPersonaForDedicated(avatarId, entryName, entryDesc);
      if (existing) {
        if (existing.avatarId !== avatarId) {
          mergedDuplicateCount++;
        }
        if (!existing.lukerDedicatedChars.includes(charName)) {
          existing.lukerDedicatedChars.push(charName);
        }
        if (!existing.description && entryDesc) {
          existing.description = entryDesc;
        }
        if (!existing.lorebook && entry.lorebook) {
          existing.lorebook = String(entry.lorebook);
        }
        if (isCurrent) {
          existing.isActive = true;
        }
      } else {
        const finalId = avatarId || `luker_dedicated__${charName}__${entryName}.png`;
        if (hasDiskFilter && avatarId && !state.diskAvatarSet.has(avatarId) && !entryDesc.trim() && !isCurrent) {
          excludedOrphanCount++;
          continue;
        }
        resultMap.set(finalId, {
          avatarId: finalId,
          name: entryName || finalId,
          description: String(entryDesc || (isCurrent ? pu.persona_description ?? '' : '')),
          lorebook: String(entry.lorebook || (isCurrent ? pu.persona_description_lorebook || '' : '')),
          position: entry.position,
          depth: entry.depth,
          role: entry.role,
          title: String(entry.title ?? ''),
          connections: [],
          lukerDedicatedChars: [charName],
          lukerCharacterAvatars: charAvatar ? [charAvatar] : [],
          isLukerCharacterOnly: true,
          avatarUrl: resolvePersonaAvatarUrl(finalId),
          isActive: isCurrent,
        });
      }
    }
  }

  state.lastExcludedOrphanCount = excludedOrphanCount;
  state.lastMergedDuplicateCount = mergedDuplicateCount;

  const avatarNodes = document.querySelectorAll(
    '#user_avatar_block .avatar-container[data-avatar-id]'
  );
  avatarNodes.forEach((node) => {
    const avatarId = node.getAttribute('data-avatar-id');
    if (!avatarId) return;
    const domName =
      node.querySelector('.ch_name')?.textContent?.trim() ||
      node.getAttribute('title') ||
      avatarId;
    const domDesc = node.querySelector('.ch_description')?.textContent?.trim() || '';
    const resolvedSrc = resolvePersonaAvatarUrl(avatarId);
    const isSelected = node.classList.contains('selected') || avatarId === activeAvatarId;
    const descObj = descMap[avatarId] || {};

    if (!resultMap.has(avatarId)) {
      resultMap.set(avatarId, {
        avatarId,
        name: domName,
        description: String(descObj.description ?? domDesc),
        lorebook: String(descObj.lorebook ?? ''),
        title: String(descObj.title ?? ''),
        connections: Array.isArray(descObj.connections) ? descObj.connections : [],
        lukerDedicatedChars: [],
        isLukerCharacterOnly: false,
        avatarUrl: resolvedSrc,
        isActive: isSelected,
      });
    } else {
      const existing = resultMap.get(avatarId);
      if (isSelected) existing.isActive = true;
      if (resolvedSrc) existing.avatarUrl = resolvedSrc;
    }
  });

  // 标准 SillyTavern 兼容：若磁盘 User Avatars/ 下有尚未经原生人设面板首次打开注册的新头像文件，直接补齐显示（Luker 因存在卡内专属文件不自动升为全局）
  const isLukerHost =
    typeof state.hostPersonasModule?.getDedicatedPersonaEntriesFromCharacter === 'function' ||
    typeof state.hostPersonasModule?.setCharacterDedicatedPersonaEntries === 'function';
  if (!isLukerHost && hasDiskFilter) {
    for (const diskFile of state.diskAvatarSet) {
      if (!resultMap.has(diskFile)) {
        const descObj = descMap[diskFile] || {};
        const isDefaultAvatar =
          diskFile === 'user-default.png' ||
          (diskFile === activeAvatarId && context?.name1);
        const fallbackDisplayName = isDefaultAvatar
          ? String(context?.name1 || 'User')
          : diskFile.replace(/\.(png|webp|jpg|jpeg|gif)$/i, '');
        resultMap.set(diskFile, {
          avatarId: diskFile,
          name: String(personasMap[diskFile] || fallbackDisplayName),
          description: String(descObj.description ?? (diskFile === activeAvatarId ? pu.persona_description ?? '' : '')),
          lorebook: String(descObj.lorebook ?? (diskFile === activeAvatarId ? pu.persona_description_lorebook ?? '' : '')),
          title: String(descObj.title ?? ''),
          connections: Array.isArray(descObj.connections) ? descObj.connections : [],
          lukerDedicatedChars: [],
          isLukerCharacterOnly: false,
          avatarUrl: resolvePersonaAvatarUrl(diskFile),
          isActive: diskFile === activeAvatarId,
        });
      }
    }
  }

  const list = [...resultMap.values()];
  for (const item of list) {
    const meta = ensureProfileMeta(item.avatarId);
    const mergedCharNames = new Set(meta.boundCharacters.filter(Boolean));

    for (const cName of item.lukerDedicatedChars || []) {
      if (cName) mergedCharNames.add(cName);
    }

    for (const conn of item.connections) {
      if (!conn?.id) continue;
      if (conn.type === 'character') {
        const matchedChar = charByAvatar.get(conn.id);
        const charName = matchedChar?.name || String(conn.id).replace(/\.(png|webp|jpg|jpeg)$/i, '');
        if (charName) mergedCharNames.add(charName);
      } else if (conn.type === 'group') {
        const gName = groupById.get(String(conn.id));
        if (gName) mergedCharNames.add(gName);
      }
    }

    if (!picker) meta.boundCharacters = [...mergedCharNames];
    item.meta = picker ? { ...meta, boundCharacters: [...mergedCharNames] } : meta;
    item.resolvedChars = item.meta.boundCharacters.map((cName) => {
      const found = charByNameLower.get(cName.toLowerCase());
      return {
        name: cName,
        avatar: found?.avatar || '',
        avatarUrl: found?.avatarUrl || '',
        isCurrent: Boolean(found?.isCurrent),
      };
    });
  }
  rosterCharacters.set(list, hostChars);
  return list;
}

function normalizePersonaSameNameKey(rawName) {
  return normalizeSingleGroupPath(String(rawName || '').replaceAll('/', '·'));
}

/**
 * 扫描当前所有同名 User（同一个显示名下存在 >= 2 个不同 avatarId 的人设）
 */
function collectSameNamePersonaBuckets(personas) {
  const buckets = new Map();
  for (const p of personas || []) {
    const cleanName = normalizePersonaSameNameKey(p?.name);
    if (!cleanName) continue;
    const keyLower = cleanName.toLowerCase();
    if (!buckets.has(keyLower)) {
      buckets.set(keyLower, {
        name: cleanName,
        keyLower,
        members: [],
      });
    }
    buckets.get(keyLower).members.push(p);
  }
  return [...buckets.values()]
    .filter((b) => b.members.length >= 2)
    .sort((a, b) => {
      if (b.members.length !== a.members.length) return b.members.length - a.members.length;
      return a.name.localeCompare(b.name, 'zh-CN');
    });
}

/**
 * 核心：自动分组构建器
 * 1. 如果一个角色卡下面绑了多个（或任意）User，这些 User 自动归为以该角色卡命名的一组！
 * 2. 同时合并用户创建的「自定义分组」；当开启 settings.autoGroupSameName 时，>=2 个同名的 User 自动归为同名分组（或并入已有同名自定义组）。
 * 3. 既没绑角色也没进任何分组的 User 归入「未分组」。
 */
function buildUnifiedPersonaGroups(personas, hostChars = rosterCharacters.get(personas) ?? getHostCharacters()) {
  const settings = getSettings();
  const charByNameLower = new Map(hostChars.map((c) => [c.name.toLowerCase(), c]));
  const currentChar = getCurrentCharacter();

  // 1. 收集所有绑定了 User 的角色，自动聚合成「角色分组」
  const charBuckets = new Map();
  for (const p of personas) {
    for (const cName of p.meta.boundCharacters) {
      const clean = String(cName || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!charBuckets.has(key)) {
        const hostChar = charByNameLower.get(key);
        charBuckets.set(key, {
          id: `char:${clean}`,
          type: 'character',
          name: hostChar?.name || clean,
          avatarUrl: hostChar?.avatarUrl || '',
          isCurrentChar: Boolean(
            currentChar && currentChar.name.toLowerCase() === key
          ),
          members: [],
        });
      }
      charBuckets.get(key).members.push(p);
    }
  }

  // 排序角色自动分组：当前聊天角色置顶 -> 绑定了多个 User 的角色组优先 -> 按人数降序 -> 名称排序
  const characterGroups = [...charBuckets.values()].sort((a, b) => {
    if (a.isCurrentChar !== b.isCurrentChar) return a.isCurrentChar ? -1 : 1;
    if (b.members.length !== a.members.length) return b.members.length - a.members.length;
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  // 2. 收集所有「自定义分组」+ 可选的「同名 User 自动分组」
  const customGroupNames = new Set(settings.groups.filter(Boolean));
  for (const p of personas) {
    for (const g of getProfileGroups(p.meta)) {
      customGroupNames.add(g);
    }
  }

  const sameNameBuckets = collectSameNamePersonaBuckets(personas);
  const sameNameTargetGroupByLower = new Map();
  const sameNameMetaByGroup = new Map();

  if (settings.autoGroupSameName && sameNameBuckets.length > 0) {
    const excludedLower = new Set(
      (settings.excludedAutoSameNames || []).map((s) => String(s || '').trim().toLowerCase())
    );
    const existingGroupArr = [...customGroupNames];

    for (const b of sameNameBuckets) {
      const matchedExisting = existingGroupArr.find((g) => {
        const sp = splitGroupPath(g);
        return (
          g.toLowerCase() === b.keyLower ||
          (sp.isSubgroup && sp.child.toLowerCase() === b.keyLower)
        );
      });
      if (matchedExisting) {
        sameNameTargetGroupByLower.set(b.keyLower, matchedExisting);
        sameNameMetaByGroup.set(matchedExisting, { bucket: b, isAutoOnly: false });
      } else if (!excludedLower.has(b.keyLower)) {
        customGroupNames.add(b.name);
        sameNameTargetGroupByLower.set(b.keyLower, b.name);
        sameNameMetaByGroup.set(b.name, { bucket: b, isAutoOnly: true });
      }
    }
  }

  const groupedAvatarIds = new Set();
  const customGroups = rankWardrobeGroups([...customGroupNames], Array.isArray(settings.wardrobeGroupOrder) ? settings.wardrobeGroupOrder : []).map((gName) => {
    const snMeta = sameNameMetaByGroup.get(gName) || null;
    const members = personas.filter((p) => {
      if (hasProfileGroup(p.meta, gName)) return true;
      if (settings.autoGroupSameName) {
        const pKey = normalizePersonaSameNameKey(p.name).toLowerCase();
        if (pKey && sameNameTargetGroupByLower.get(pKey) === gName) return true;
      }
      return false;
    });
    for (const m of members) groupedAvatarIds.add(m.avatarId);
    const repMember = members.find((m) => m.isActive) || members[0] || null;
    return {
      id: `group:${gName}`,
      type: 'group',
      name: gName,
      isSameNameGroup: Boolean(snMeta),
      isAutoSameNameOnly: Boolean(snMeta?.isAutoOnly),
      repAvatarUrl: snMeta && repMember ? repMember.avatarUrl : '',
      members,
    };
  });

  // 3. 收集既不在任何角色组、也不在任何自定义/同名自动组里的「未分组」User
  const ungroupedMembers = personas.filter(
    (p) => p.meta.boundCharacters.length === 0 && !groupedAvatarIds.has(p.avatarId)
  );

  return {
    characterGroups,
    customGroups,
    ungroupedMembers,
    sameNameBuckets,
  };
}

/**
 * 为角色添加候选人设，保留宿主的多选偏好和 Luker 专属绑定。
 */
async function bindPersonaToCharacter(avatarId, characterName, { skipRefresh = false } = {}) {
  const cleanName = String(characterName || '').trim();
  if (!avatarId || !cleanName) return;

  const meta = ensureProfileMeta(avatarId);
  if (!meta.boundCharacters.some((c) => c.toLowerCase() === cleanName.toLowerCase())) {
    meta.boundCharacters.push(cleanName);
  }

  try {
    const context = getContext();
    const rawChars =
      Array.isArray(context.characters) && context.characters.length > 0
        ? context.characters
        : state.cachedHostCharacters;
    const currentAvatar = getCurrentCharacter()?.avatar || '';
    const matchedChars = rawChars
      .filter((c) => String(c?.name || '').trim().toLowerCase() === cleanName.toLowerCase())
      .sort((a, b) => (a?.avatar === currentAvatar ? -1 : b?.avatar === currentAvatar ? 1 : 0));
    const pu = context.powerUserSettings || globalThis.power_user;

    const isLukerHost = typeof state.hostPersonasModule?.setCharacterDedicatedPersonaEntries === 'function';

    // Luker uses the first dedicated persona for unassigned chats. Keep the
    // card data intact and store additional choices only in the wardrobe.
    for (const rawChar of matchedChars) {
      if (!isLukerHost && rawChar?.avatar && pu) {
        // 2. 标准原版酒馆 / TRT 环境：100% 走原版 power_user.persona_descriptions[avatarId].connections
        if (!pu.persona_descriptions) pu.persona_descriptions = {};
        if (!pu.persona_descriptions[avatarId]) {
          pu.persona_descriptions[avatarId] = {
            description: '',
            position: 0,
            depth: 2,
            role: 0,
            lorebook: '',
            title: '',
            connections: [],
          };
        }
        if (!Array.isArray(pu.persona_descriptions[avatarId].connections)) {
          pu.persona_descriptions[avatarId].connections = [];
        }
        const conns = pu.persona_descriptions[avatarId].connections;
        if (!conns.some((c) => c.type === 'character' && c.id === rawChar.avatar)) {
          conns.push({ type: 'character', id: rawChar.avatar });
        }
      }
    }

    if (!skipRefresh) {
      state.hostPersonasModule?.updatePersonaConnectionsAvatarList?.();
      state.hostPersonasModule?.updatePersonaUIStates?.();
    }
  } catch (_e) {}

  if (!skipRefresh) {
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
  }
}

async function unbindPersonaFromCharacter(avatarId, characterName, { skipRefresh = false } = {}) {
  const cleanName = String(characterName || '').trim();
  if (!avatarId || !cleanName) return;

  const meta = ensureProfileMeta(avatarId);
  meta.boundCharacters = meta.boundCharacters.filter(
    (c) => c.toLowerCase() !== cleanName.toLowerCase()
  );

  try {
    const context = getContext();
    const rawChars =
      Array.isArray(context.characters) && context.characters.length > 0
        ? context.characters
        : state.cachedHostCharacters;
    const currentAvatar = getCurrentCharacter()?.avatar || '';
    const matchedChars = rawChars
      .filter((c) => String(c?.name || '').trim().toLowerCase() === cleanName.toLowerCase())
      .sort((a, b) => (a?.avatar === currentAvatar ? -1 : b?.avatar === currentAvatar ? 1 : 0));
    const pu = context.powerUserSettings || globalThis.power_user;

    for (const rawChar of matchedChars) {
      // 1. Luker 环境：同步从所有同名版本角色卡（如 高位禁锢.png / 高位禁锢3.png）的 dedicated_personas 移除，彻底防止残留反弹
      if (
        rawChar?.avatar &&
        typeof state.hostPersonasModule?.setCharacterDedicatedPersonaEntries === 'function'
      ) {
        const currentDedicated = extractLukerDedicatedPersonas(rawChar);
        const nextEntries = currentDedicated.filter(
          (e) => String(e?.avatar || '').trim() !== avatarId
        );
        if (nextEntries.length !== currentDedicated.length) {
          await state.hostPersonasModule.setCharacterDedicatedPersonaEntries(
            rawChar.avatar,
            nextEntries,
            { restoreRemovedToGlobal: true }
          );
        }
      }

      // 2. 标准 SillyTavern 环境：从 connections 移除
      if (rawChar?.avatar && Array.isArray(pu?.persona_descriptions?.[avatarId]?.connections)) {
        pu.persona_descriptions[avatarId].connections =
          pu.persona_descriptions[avatarId].connections.filter(
            (c) => !(c.type === 'character' && c.id === rawChar.avatar)
          );
      }
    }
    if (!skipRefresh) {
      state.hostPersonasModule?.updatePersonaConnectionsAvatarList?.();
      state.hostPersonasModule?.updatePersonaUIStates?.();
    }
  } catch (_e) {}

  if (!skipRefresh) {
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
  }
}

async function switchActivePersona(avatarId, { allowChatAutoLock = false, skipRefresh = false, stillCurrent } = {}) {
  if (!avatarId) return false;
  await probeHostModules();
  if (stillCurrent && !stillCurrent()) return false;
  const target = currentChatPersonas([avatarId]).find((p) => p.avatarId === avatarId);
  const markRecentlyUsed = () => {
    try {
      const meta = ensureProfileMeta(avatarId);
      meta.lastUsedAt = Date.now();
      saveSettings();
    } catch (_e) {}
  };

  // 防护：在衣柜面板/管理列表中切换人设时（allowChatAutoLock = false），临时挂起 power_user.persona_auto_lock 并传入 syncChatPersona: false，
  // 绝不允许酒馆静默把后台打开着的聊天存档（chat_metadata.persona）强行覆写成另一个人设！
  const context = getContext();
  const pu = context?.powerUserSettings || globalThis.power_user;
  const meta = context?.chatMetadata || globalThis.chat_metadata;
  const shouldProtectChatLock = !allowChatAutoLock && Boolean(meta && typeof meta === 'object');
  const hadLock = shouldProtectChatLock ? Object.hasOwn(meta, 'persona') : false;
  const prevLock = shouldProtectChatLock ? meta.persona : undefined;
  const hadLastUser = shouldProtectChatLock ? Object.hasOwn(meta, 'last_user_persona') : false;
  const prevLastUser = shouldProtectChatLock && meta.last_user_persona ? structuredClone(meta.last_user_persona) : undefined;
  const hadTracked = shouldProtectChatLock ? Object.hasOwn(meta, 'luker_last_user_persona') : false;
  const prevTracked = shouldProtectChatLock && meta.luker_last_user_persona ? structuredClone(meta.luker_last_user_persona) : undefined;
  const prevAutoLock = pu?.persona_auto_lock;

  const restoreChatLockGuard = () => {
    if (!shouldProtectChatLock) return;
    if (pu) pu.persona_auto_lock = prevAutoLock;
    if (meta) {
      if (hadLock) meta.persona = prevLock;
      else delete meta.persona;
      if (hadLastUser) meta.last_user_persona = prevLastUser;
      else delete meta.last_user_persona;
      if (hadTracked) meta.luker_last_user_persona = prevTracked;
      else delete meta.luker_last_user_persona;
    }
  };

  if (shouldProtectChatLock && pu) {
    pu.persona_auto_lock = false;
  }

  try {
    if (typeof state.hostPersonasModule?.setUserAvatar === 'function') {
      await state.hostPersonasModule.setUserAvatar(
        avatarId,
        shouldProtectChatLock ? { syncChatPersona: false } : undefined
      );
      restoreChatLockGuard();
      markRecentlyUsed();
      globalThis.toastr?.success?.(`已切换：${target?.name || avatarId}`);
      if (!skipRefresh) refreshAllViews();
      return true;
    }

    const escapedId = CSS.escape ? CSS.escape(avatarId) : avatarId.replaceAll('"', '\\"');
    const domAvatar = document.querySelector(
      `#user_avatar_block .avatar-container[data-avatar-id="${escapedId}"]`
    );
    if (domAvatar) {
      domAvatar.click();
      restoreChatLockGuard();
      markRecentlyUsed();
      globalThis.toastr?.success?.(`已切换：${target?.name || avatarId}`);
      if (!skipRefresh) refreshAllViews();
      return true;
    }

    try {
      if (typeof context.executeSlashCommandsWithOptions === 'function') {
        await context.executeSlashCommandsWithOptions(`/persona-set mode=lookup "${avatarId}"`);
        restoreChatLockGuard();
        markRecentlyUsed();
        globalThis.toastr?.success?.(`已切换：${target?.name || avatarId}`);
        if (!skipRefresh) refreshAllViews();
        return true;
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] /persona-set 切换失败:`, err);
    }
  } finally {
    restoreChatLockGuard();
  }

  return false;
}

async function updateHostPersonaData(avatarId, { description, lorebook }, { deferCommit = false } = {}) {
  try {
    const context = getContext();
    const pu = context.powerUserSettings || globalThis.power_user;
    const isCurrent = avatarId === getActiveAvatarId();
    const isGlobal = Boolean(pu?.personas && Object.hasOwn(pu.personas, avatarId));

    if (pu) {
      if (isGlobal || !pu.persona_descriptions?.[avatarId]) {
        if (!pu.persona_descriptions) pu.persona_descriptions = {};
        if (isGlobal && !pu.persona_descriptions[avatarId]) {
          pu.persona_descriptions[avatarId] = {
            description: '',
            position: 0,
            depth: 2,
            role: 0,
            lorebook: '',
            title: '',
            connections: [],
          };
        }
      }
      if (description !== undefined) {
        if (pu.persona_descriptions?.[avatarId]) {
          pu.persona_descriptions[avatarId].description = description;
        }
        if (isCurrent) {
          pu.persona_description = description;
        }
      }
      if (lorebook !== undefined) {
        if (pu.persona_descriptions?.[avatarId]) {
          pu.persona_descriptions[avatarId].lorebook = lorebook;
        }
        if (isCurrent) {
          pu.persona_description_lorebook = lorebook;
        }
      }
    }

    // Luker 兼容：如果该 User 也存在于某些角色卡的 dedicated_personas 中，同步更新角色卡内的 dedicated_personas
    if (typeof state.hostPersonasModule?.setCharacterDedicatedPersonaEntries === 'function') {
      const rawChars = Array.isArray(context.characters) ? context.characters : [];
      for (const rawChar of rawChars) {
        if (!rawChar?.avatar) continue;
        const dedicated = extractLukerDedicatedPersonas(rawChar);
        const idx = dedicated.findIndex((e) => String(e?.avatar || '').trim() === avatarId);
        if (idx !== -1) {
          const nextEntries = dedicated.map((e, i) => {
            if (i !== idx) return e;
            return {
              ...e,
              ...(description !== undefined ? { description } : {}),
              ...(lorebook !== undefined ? { lorebook } : {}),
            };
          });
          await state.hostPersonasModule.setCharacterDedicatedPersonaEntries(
            rawChar.avatar,
            nextEntries
          );
        }
      }
    }

    if (isCurrent) {
      if (description !== undefined) {
        const descInput = document.querySelector('#persona_description');
        if (descInput && descInput.value !== description) {
          descInput.value = description;
          descInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      if (lorebook !== undefined) {
        const loreBtn = document.querySelector('#persona_lore_button');
        if (loreBtn) {
          loreBtn.classList.toggle('world_set', Boolean(lorebook));
        }
        const loreSelect = document.querySelector('#persona_description_lorebook');
        if (loreSelect) {
          loreSelect.value = lorebook || '';
        }
      }
      state.hostPersonasModule?.setPersonaDescription?.();
    }

    if (!deferCommit) {
      saveSettings();
      refreshAllViews();
    }
    return true;
  } catch (err) {
    console.error(`[${MODULE_ID}] 更新 Persona 数据失败:`, err);
    return false;
  }
}

/**
 * 一键应用/恢复某套状态快照预设
 */
async function applyPersonaSnapshotPreset(persona, presetId, { skipRefresh = false } = {}) {
  if (!persona) return false;
  const meta = ensureProfileMeta(persona.avatarId);
  const preset = meta.presets.find((p) => p.id === presetId);
  if (!preset) return false;

  meta.extraWorldbooks = structuredClone(preset.extraWorldbooks || []);
  meta.traits = structuredClone(preset.traits || []);
  meta.activePresetId = preset.id;

  const targetBook = preset.lorebook !== undefined ? preset.lorebook : persona.lorebook;
  const targetDesc = preset.description !== undefined ? preset.description : persona.description;

  await updateHostPersonaData(persona.avatarId, {
    description: targetDesc,
    lorebook: targetBook,
  }, { deferCommit: true });

  // 如果快照里保存了主世界书各条目的启用/常驻状态，同步还原
  const entryStates = preset.primaryEntryStates;
  if (targetBook && entryStates && typeof entryStates === 'object' && Object.keys(entryStates).length > 0) {
    try {
      const worldData = await fetchWorldbookData(targetBook);
      let changed = false;
      for (const [key, savedState] of Object.entries(entryStates)) {
        if (worldData?.entries?.[key] && savedState) {
          if (Boolean(worldData.entries[key].disable) !== Boolean(savedState.disable)) {
            worldData.entries[key].disable = Boolean(savedState.disable);
            changed = true;
          }
          if (Boolean(worldData.entries[key].constant) !== Boolean(savedState.constant)) {
            worldData.entries[key].constant = Boolean(savedState.constant);
            changed = true;
          }
        }
      }
      if (changed) {
        await saveWorldbookData(targetBook, worldData);
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] 还原快照主世界书条目开关失败:`, err);
    }
  }

  saveSettings();
  if (!skipRefresh) refreshAllViews();
  globalThis.toastr?.success?.(`已切换至状态快照「${preset.name}」`);
  return true;
}

function isElementVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetHeight > 0;
}

function bindModalBackdropEvents(modal) {
  if (!modal || modal.dataset.backdropBound === '1') return;
  modal.dataset.backdropBound = '1';

  // 点击/轻触遮罩空白处直接关闭弹窗
  modal.addEventListener('click', (e) => {
    if (e.target === modal && !modal.classList.contains('stm-embedded-wardrobe')) {
      modal.classList.add('st-pw-hidden');
    }
  });

  // 阻止 touchstart / mousedown 冒泡到 html，避免触发 Luker 全局抽屉自动收起逻辑
  modal.addEventListener('mousedown', (e) => {
    e.stopPropagation();
  });
  modal.addEventListener(
    'touchstart',
    (e) => {
      e.stopPropagation();
    },
    { passive: true }
  );
}

function closeTopmostWardrobeModal() {
  const modalIds = [
    '#st_pw_group_member_modal',
    '#st_pw_chat_picker_modal',
    '#st_pw_preview_modal',
    '#st_pw_wb_inspector_modal',
    '#stm_pw_wardrobe_modal',
  ];
  for (const sel of modalIds) {
    const el = document.querySelector(sel);
    if (el && sel === '#stm_pw_wardrobe_modal' && el.classList.contains('stm-embedded-wardrobe')) continue;
    if (el && !el.classList.contains('st-pw-hidden')) {
      el.classList.add('st-pw-hidden');
      return true;
    }
  }
  return false;
}

function openNativePersonaDrawer({ fromWandClick = false } = {}) {
  removeReturnToWardrobePill();
  if (!fromWandClick) {
    const extMenu = document.querySelector('#extensionsMenu');
    const extBtn = document.querySelector('#extensionsMenuButton');
    if (extMenu && window.getComputedStyle(extMenu).display !== 'none') {
      if (extBtn) {
        extBtn.click();
      } else {
        extMenu.style.display = 'none';
      }
    }
  }
  if (!state.diskAvatarFetched || !state.diskAvatarSet || state.diskAvatarSet.size === 0) {
    refreshDiskAvatarSet().then(() => {
      invalidateRenderedHtmlCache();
      refreshAllViews();
    });
  }
  const drawerContent = document.querySelector('#PersonaManagement');
  const drawerToggle =
    document.querySelector('#persona-management-button > .drawer-toggle') ||
    document.querySelector('#persona-management-button .drawer-icon');
  if (drawerContent && drawerToggle) {
    if (!drawerContent.classList.contains('openDrawer')) {
      drawerToggle.click();
    }
    return true;
  }
  void import('./wardrobe').then(m => m.openStandaloneWardrobeModal()).catch(err => {
    console.warn('[StarPort] 打开人设衣柜失败', err);
  });
  return false;
}

function removeReturnToWardrobePill() {
  if (state.minimizedReturnPill) {
    state.minimizedReturnPill.remove();
    state.minimizedReturnPill = null;
  }
  document.querySelector('#st_pw_return_pill')?.remove();
}

async function fetchWorldbookData(worldbookName) {
  const name = String(worldbookName || '').trim();
  if (!name) throw new Error('世界书名称为空');

  const context = getContext();
  if (typeof context.loadWorldInfo === 'function') {
    const data = await context.loadWorldInfo(name);
    if (data && typeof data === 'object') {
      if (!data.entries || typeof data.entries !== 'object') {
        data.entries = {};
      }
      state.worldbookCache.set(name, {
        fetchedAt: Date.now(),
        data,
      });
      return data;
    }
  }

  const headers =
    typeof context.getRequestHeaders === 'function'
      ? context.getRequestHeaders()
      : { 'Content-Type': 'application/json' };

  const response = await fetch('/api/worldinfo/get', {
    method: 'POST',
    headers,
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error(`读取世界书「${name}」失败 (HTTP ${response.status})`);
  }

  const data = await response.json();
  if (!data || typeof data !== 'object') {
    throw new Error(`世界书「${name}」返回格式无效`);
  }
  if (!data.entries || typeof data.entries !== 'object') {
    data.entries = {};
  }
  state.worldbookCache.set(name, {
    fetchedAt: Date.now(),
    data,
  });
  return data;
}

async function saveWorldbookData(worldbookName, worldData) {
  const name = String(worldbookName || '').trim();
  if (!name || !worldData) throw new Error('世界书名称或数据为空');

  const context = getContext();
  if (typeof context.saveWorldInfo === 'function') {
    await context.saveWorldInfo(name, worldData, true);
    state.worldbookCache.set(name, {
      fetchedAt: Date.now(),
      data: worldData,
    });
    context.reloadWorldInfoEditor?.(name, false);
    return true;
  }

  const headers =
    typeof context.getRequestHeaders === 'function'
      ? context.getRequestHeaders()
      : { 'Content-Type': 'application/json' };

  const response = await fetch('/api/worldinfo/edit', {
    method: 'POST',
    headers,
    body: JSON.stringify({ name, data: worldData }),
  });

  if (!response.ok) {
    throw new Error(`保存世界书「${name}」失败 (HTTP ${response.status})`);
  }

  state.worldbookCache.set(name, {
    fetchedAt: Date.now(),
    data: worldData,
  });

  const editorSelect = document.querySelector('#world_editor_select');
  if (editorSelect) {
    const selectedOpt = editorSelect.options?.[editorSelect.selectedIndex];
    if (selectedOpt && (selectedOpt.textContent.trim() === name || selectedOpt.value === name)) {
      globalThis.jQuery?.(editorSelect).trigger('change');
    }
  }

  return true;
}

async function evaluateActivePersonaInjections(chatMessages = []) {
  const settings = getSettings();
  if (!settings.enabled) {
    return { blocks: [], summary: [] };
  }

  const activeAvatarId = getActiveAvatarId();
  if (!activeAvatarId) {
    return { blocks: [], summary: [] };
  }

  const profile = ensureProfileMeta(activeAvatarId);
  const scanDepth = Math.max(1, Number(settings.scanDepth) || 5);
  const recentText = chatMessages
    .filter((m) => m && typeof m === 'object' && !m.is_system)
    .slice(-scanDepth)
    .map((m) => String(m?.mes ?? ''))
    .join('\n')
    .toLowerCase();

  const blocks = [];
  const summary = [];

  for (const trait of profile.traits) {
    if (!trait || !trait.enabled || !String(trait.content || '').trim()) continue;
    if (trait.triggerMode === 'keyword') {
      const kwList = String(trait.keywords || '')
        .split(/[,，]/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const matchedKw = kwList.find((kw) => recentText.includes(kw));
      if (!matchedKw) continue;
      blocks.push(`[${trait.title || '设定'}]\n${trait.content.trim()}`);
      summary.push({
        type: 'trait',
        title: trait.title || '未命名设定',
        reason: `关键词: ${matchedKw}`,
      });
    } else {
      blocks.push(`[${trait.title || '设定'}]\n${trait.content.trim()}`);
      summary.push({
        type: 'trait',
        title: trait.title || '未命名设定',
        reason: '常驻',
      });
    }
  }

  for (const extraBook of profile.extraWorldbooks) {
    if (!extraBook || !extraBook.enabled || !extraBook.name) continue;
    try {
      let worldData = state.worldbookCache.get(extraBook.name)?.data;
      if (!worldData) {
        worldData = await fetchWorldbookData(extraBook.name);
      }
      const entries = Object.values(worldData?.entries || {});
      for (const entry of entries) {
        if (!entry || entry.disable || !String(entry.content || '').trim()) continue;
        if (entry.constant) {
          blocks.push(entry.content.trim());
          summary.push({
            type: 'worldbook',
            book: extraBook.name,
            title: entry.comment || `#${entry.uid}`,
            reason: '常驻',
          });
        } else {
          const keys = Array.isArray(entry.key) ? entry.key : [];
          const hit = keys
            .map((k) => String(k || '').trim().toLowerCase())
            .filter(Boolean)
            .find((k) => recentText.includes(k));
          if (hit) {
            blocks.push(entry.content.trim());
            summary.push({
              type: 'worldbook',
              book: extraBook.name,
              title: entry.comment || `#${entry.uid}`,
              reason: `关键词: ${hit}`,
            });
          }
        }
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] 读取附加世界书「${extraBook.name}」跳过:`, err);
    }
  }

  state.lastPromptInjectedSummary = summary;
  return { blocks, summary };
}

globalThis.PersonaWardrobe_interceptGeneration = async function (
  chat,
  _contextSize,
  _abort,
  type
) {
  if (type === 'quiet') return;
  try {
    const { blocks } = await evaluateActivePersonaInjections(Array.isArray(chat) ? chat : []);
    if (!blocks.length || !Array.isArray(chat) || chat.length === 0) return;

    const combinedNote = {
      is_user: false,
      is_system: false,
      name: 'Persona Wardrobe',
      send_date: Date.now(),
      mes: blocks.join('\n\n'),
      extra: {
        isSmallSys: true,
        source: MODULE_ID,
      },
    };

    const insertPos = Math.max(0, chat.length - 1);
    chat.splice(insertPos, 0, combinedNote);
  } catch (err) {
    console.error(`[${MODULE_ID}] 生成拦截器执行异常:`, err);
  }
};

function matchesSearch(p, q) {
  if (!q) return true;
  const hay = [
    p.name,
    p.avatarId,
    p.description,
    p.lorebook,
    ...getProfileGroups(p.meta),
    p.meta.note,
    ...(p.meta.tags || []),
    ...(p.meta.boundCharacters || []),
    ...(p.meta.extraWorldbooks || []).map((b) => b.name),
    ...(p.meta.traits || []).map((t) => `${t.title} ${t.keywords}`),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

// Secondary wardrobe dialogs are mounted on body (above the StarPort sheet).
// Copy just the current palette so the host's unrelated dialogs are untouched.
function inheritEmbeddedWardrobePalette(modal) {
  const wardrobe = document.querySelector('#stm_pw_wardrobe_modal.stm-embedded-wardrobe');
  modal.classList.toggle('st-pw-themed-aux', Boolean(wardrobe));
  const css = wardrobe && getComputedStyle(wardrobe);
  for (const token of ['text','em','accent','dialog-bg','input-bg','border','border-subtle','border-strong','hover-bg','selected-bg']) {
    const prop = '--st-pw-' + token;
    const value = css?.getPropertyValue(prop).trim();
    if (value) modal.style.setProperty(prop, value);
    else modal.style.removeProperty(prop);
  }
}

// A new message changes usage counters in the existing profile objects.
// Keep the mounted list and its character lookup until a real roster edit.
let usageFrame = 0;
function queueWardrobeUsage() {
  if (usageFrame || !wardrobeVisible()) return;
  usageFrame = requestAnimationFrame(() => {
    usageFrame = 0;
    const modal = document.querySelector('#stm_pw_wardrobe_modal:not(.st-pw-hidden)');
    const snapshot = modal && displayedRosters.get(modal);
    if (snapshot) state.renderWorkbench?.({ snapshot });
  });
}

function refreshAllViews() {
  const visible = wardrobeVisible();
  if (!visible && !document.querySelector('#st_pw_drawer_active_user')) return;
  syncHostThemePalette();
  const personas = visible ? getHostPersonas() : currentChatPersonas();
  const active = personas.find((p) => p.isActive);

  const activeUserEl = document.querySelector('#st_pw_drawer_active_user');
  const primaryBookEl = document.querySelector('#st_pw_drawer_primary_book');
  const extraSummaryEl = document.querySelector('#st_pw_drawer_extra_summary');

  if (activeUserEl) {
    const activeGroups = active ? getProfileGroups(active.meta) : [];
    activeUserEl.textContent = active
      ? `${active.name}${activeGroups.length ? ` (${activeGroups.join(' / ')})` : ''}`
      : '未检测到';
  }
  if (primaryBookEl) {
    primaryBookEl.textContent = active?.lorebook || '未绑定';
  }
  if (extraSummaryEl) {
    const ebCount = active ? active.meta.extraWorldbooks.filter((b) => b.enabled).length : 0;
    const trCount = active ? active.meta.traits.filter((t) => t.enabled).length : 0;
    extraSummaryEl.textContent = `${ebCount} 附加书 · ${trCount} 随身设定`;
  }

  if (visible) state.renderWorkbench?.({ snapshot: personas });
}

function renderPickerPersonaItemHtml(
  p,
  {
    isBoundToChar = false,
    isHighlighted = false,
    showUnlinkBtn = false,
    selectedAvatarId = '',
  } = {}
) {
  const extraCount = p.meta.extraWorldbooks.filter((b) => b.enabled).length;
  const traitCount = p.meta.traits.filter((t) => t.enabled).length;
  const presets = Array.isArray(p.meta.presets) ? p.meta.presets : [];
  const usage = getPersonaUsageSummary(p.avatarId);
  const hasUsage = usage.charCount > 0 || usage.chatCount > 0 || usage.durationMs > 0;
  const fallbackAvatarUrl = resolvePersonaDirectAvatarUrl(p.avatarId);
  const isChosen = selectedAvatarId && selectedAvatarId === p.avatarId;

  return `
    <div data-stn-frame="card" class="st-pw-persona-item st-pw-picker-card ${isChosen ? 'is-selected' : ''} ${p.isActive ? 'is-active-user' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}">
      <img class="st-pw-item-avatar b-loaded loaded" src="${escapeAttr(p.avatarUrl)}" data-real-src="${escapeAttr(p.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${escapeAttr(p.avatarId)}" data-fallback-src="${escapeAttr(fallbackAvatarUrl)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name">${sanitizeHtml(p.name)}</span>
          ${renderPersonaGroupTagsHtml(p.meta)}
          ${isHighlighted ? `<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-used-tag" title="本聊天档内曾使用过此 User">本档曾用</span>` : ''}
          ${p.isActive ? `<span data-stn-part="badge" class="st-pw-tiny-tag">当前</span>` : ''}
        </div>
        <div class="st-pw-item-sub-line">
          ${
            p.lorebook
              ? `<span class="st-pw-item-book">${sanitizeHtml(p.lorebook)}</span>`
              : `<span class="st-pw-muted">未绑书</span>`
          }
          ${extraCount ? `<span>+${extraCount}书</span>` : ''}
          ${traitCount ? `<span>· ${traitCount}设定</span>` : ''}
          ${
            hasUsage
              ? `<span class="st-pw-usage-badge">· ${usage.charCount}角/${usage.chatCount}档/${formatDurationShort(usage.durationMs)}</span>`
              : ''
          }
          ${
            p.meta.note
              ? `<span class="st-pw-muted">· ${sanitizeHtml(p.meta.note)}</span>`
              : ''
          }
        </div>
        ${
          presets.length > 0
            ? `
              <div class="st-pw-picker-preset-row">
                ${presets
                  .map(
                    (pr) => `
                      <button type="button" data-stn-action="choice" aria-pressed="${p.meta.activePresetId === pr.id}" class="st-pw-picker-preset-pill ${p.meta.activePresetId === pr.id ? 'is-active-preset' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}" data-preset-id="${escapeAttr(pr.id)}" title="选用此 User 并立即切换至状态快照「${escapeAttr(pr.name)}」">
                        <i class="fa-solid fa-bolt"></i> ${sanitizeHtml(pr.name)}
                      </button>
                    `
                  )
                  .join('')}
              </div>
            `
            : ''
        }
      </div>
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${p.meta.favorite ? 'is-fav' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}" title="收藏">
          <i class="fa-${p.meta.favorite ? 'solid' : 'regular'} fa-star"></i>
        </button>
        ${
          showUnlinkBtn && isBoundToChar
            ? `
              <button type="button" data-stn-part="icon" data-stn-intent="remove" class="st-pw-icon-btn st-pw-picker-unlink-one" data-avatar-id="${escapeAttr(p.avatarId)}" title="从当前角色移出此绑定">
                <i class="fa-solid fa-link-slash"></i>
              </button>
            `
            : ''
        }
        <button type="button" data-stn-action="choice" aria-pressed="${isChosen}" class="menu_button st-pw-mini-btn ${isChosen ? 'st-pw-primary-btn' : ''} st-pw-picker-choose-btn" data-avatar-id="${escapeAttr(p.avatarId)}">
          ${isChosen ? '✓ 已选' : '选用'}
        </button>
      </div>
    </div>
  `;
}

/**
 * 通用衣柜人设选择器组件：用于接管酒馆原生「进入新聊天选人设 / 角色连接人设」弹窗与「开始新聊天」内嵌预选
 */
function mountWardrobePickerWidget(
  hostEl,
  {
    title = '选择本次聊天 User 人设',
    subtitle = '',
    currentChar = null,
    connectedIds = [],
    highlightedIds = new Set(),
    selectedAvatarId = '',
    compactEmbed = false,
    hasRemoveAllBtn = false,
    onSelect = null,
    onKeepCurrent = null,
    onRemoveAll = null,
    onOpenWardrobe = null,
  } = {}
) {
  if (!hostEl) return;
  installHostThemeObserver();
  ensureAvatarMappings();
  const settings = getSettings();
  const curCharName = String(currentChar?.name || '').trim();
  let searchQuery = '';
  let autoBindChecked = false;
  let localCollapsed = new Set(state.collapsedSections);

  const computeBoundSet = (personas) => {
    const s = new Set(connectedIds.filter(Boolean));
    if (curCharName) {
      const lower = curCharName.toLowerCase();
      for (const p of personas) {
        if (p.meta.boundCharacters.some((c) => c.toLowerCase() === lower)) {
          s.add(p.avatarId);
        }
      }
    }
    return s;
  };

  const initialPersonas = currentChatPersonas(connectedIds);
  const initialBoundSet = computeBoundSet(initialPersonas);
  let activeTab = initialBoundSet.size > 0 ? 'char_bound' : 'all';
  let requestedDisk = false;

  function bindPickerRows() {
    hostEl.querySelectorAll('.st-pw-picker-folder-toggle').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const secId = el.getAttribute('data-section-id');
        if (!secId) return;
        if (localCollapsed.has(secId)) localCollapsed.delete(secId);
        else localCollapsed.add(secId);
        renderWidget();
      });
    });

    hostEl.querySelectorAll('.st-pw-fav-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-avatar-id');
        if (!id) return;
        const meta = ensureProfileMeta(id);
        meta.favorite = !meta.favorite;
        saveSettings();
        invalidateRenderedHtmlCache();
        renderWidget();
      });
    });

    hostEl.querySelectorAll('.st-pw-picker-unlink-one').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-avatar-id');
        if (!id || !curCharName) return;
        await unbindPersonaFromCharacter(id, curCharName);
        renderWidget();
      });
    });

    hostEl.querySelectorAll('.st-pw-picker-preset-pill').forEach((pill) => {
      pill.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = pill.getAttribute('data-avatar-id');
        const presetId = pill.getAttribute('data-preset-id') || '';
        if (!id) return;
        await onSelect?.({ avatarId: id, presetId, autoBind: autoBindChecked });
      });
    });

    hostEl.querySelectorAll('.st-pw-picker-card').forEach((card) => {
      card.addEventListener('click', async (e) => {
        if (
          e.target.closest('.st-pw-fav-btn') ||
          e.target.closest('.st-pw-picker-unlink-one') ||
          e.target.closest('.st-pw-picker-preset-pill')
        ) {
          return;
        }
        e.stopPropagation();
        const id = card.getAttribute('data-avatar-id');
        if (!id) return;
        await onSelect?.({ avatarId: id, presetId: '', autoBind: autoBindChecked });
      });
    });
  }

  function renderWidget(searchOnly = false, local = currentChatPersonas(connectedIds)) {
    const boundSet = computeBoundSet(local);
    if (activeTab === 'char_bound' && !boundSet.size) activeTab = 'all';
    const scoped = activeTab === 'char_bound';
    if (!scoped && !state.diskAvatarFetched && !requestedDisk) {
      requestedDisk = true;
      void ensureAvatarList().then(() => {
        if (hostEl.isConnected && activeTab !== 'char_bound') renderWidget(true);
      });
    }
    const personas = scoped ? local : getHostPersonas({ picker: true });
    const activePersona = personas.find((p) => p.isActive) || null;
    const { customGroups } = buildUnifiedPersonaGroups(personas, []);
    const sortBy = settings.sortBy || 'default';
    const viewMode = settings.viewMode || 'standard';
    const q = searchQuery.trim().toLowerCase();

    const groupNodes = buildCustomGroupHierarchy(customGroups);
    if (activeTab === 'char_bound' && boundSet.size === 0) {
      activeTab = 'all';
    }
    if (activeTab.startsWith('group:') && !customGroups.some((g) => g.id === activeTab)) {
      activeTab = boundSet.size > 0 ? 'char_bound' : 'all';
    }
    if (
      activeTab.startsWith('gparent:') &&
      !groupNodes.some((n) => n.kind === 'parent' && n.sectionId === activeTab)
    ) {
      activeTab = boundSet.size > 0 ? 'char_bound' : 'all';
    }

    const wasSearchFocused =
      document.activeElement &&
      hostEl.contains(document.activeElement) &&
      document.activeElement.classList.contains('st-pw-picker-search');
    const cursorPos = wasSearchFocused ? document.activeElement.selectionStart : null;
    const prevListEl = hostEl.querySelector('.st-pw-picker-list');
    const savedScrollTop = prevListEl ? prevListEl.scrollTop : 0;

    let listBodyHtml = '';
    const renderCard = (p) =>
      renderPickerPersonaItemHtml(p, {
        isBoundToChar: boundSet.has(p.avatarId),
        isHighlighted: highlightedIds.has(p.avatarId),
        showUnlinkBtn: Boolean(curCharName),
        selectedAvatarId,
      });

    if (activeTab === 'char_bound') {
      const boundList = sortPersonasList(
        personas.filter((p) => boundSet.has(p.avatarId) && matchesSearch(p, q)),
        sortBy
      );
      listBodyHtml = boundList.length
        ? `<div class="st-pw-flat-list-body">${boundList.map(renderCard).join('')}</div>`
        : `<div class="st-pw-empty-state">无匹配的绑定人设，可切换上方「全部」或分组标签选用其他 User</div>`;
    } else if (activeTab === 'fav') {
      const favList = sortPersonasList(
        personas.filter((p) => p.meta.favorite && matchesSearch(p, q)),
        sortBy
      );
      listBodyHtml = favList.length
        ? `<div class="st-pw-flat-list-body">${favList.map(renderCard).join('')}</div>`
        : `<div class="st-pw-empty-state">暂无收藏的 User</div>`;
    } else if (activeTab === 'chatted') {
      const chatList = sortPersonasList(
        personas.filter((p) => {
          const u = getPersonaUsageSummary(p.avatarId);
          return (u.chatCount > 0 || u.durationMs > 0) && matchesSearch(p, q);
        }),
        sortBy
      );
      listBodyHtml = chatList.length
        ? `<div class="st-pw-flat-list-body">${chatList.map(renderCard).join('')}</div>`
        : `<div class="st-pw-empty-state">暂无有聊天记录的 User</div>`;
    } else if (activeTab.startsWith('gparent:')) {
      const pTarget = activeTab.slice('gparent:'.length);
      const pList = sortPersonasList(
        personas.filter(
          (p) =>
            getProfileGroups(p.meta).some((g) => splitGroupPath(g).parent === pTarget) &&
            matchesSearch(p, q)
        ),
        sortBy
      );
      listBodyHtml = pList.length
        ? `<div class="st-pw-flat-list-body">${pList.map(renderCard).join('')}</div>`
        : `<div class="st-pw-empty-state">该大类下无匹配 User</div>`;
    } else if (activeTab.startsWith('group:')) {
      const grp = customGroups.find((g) => g.id === activeTab);
      const grpList = sortPersonasList(
        (grp ? grp.members : []).filter((p) => matchesSearch(p, q)),
        sortBy
      );
      listBodyHtml = grpList.length
        ? `<div class="st-pw-flat-list-body">${grpList.map(renderCard).join('')}</div>`
        : `<div class="st-pw-empty-state">该分组下无匹配 User</div>`;
    } else {
      // activeTab === 'all'：若存在自定义分组且未搜索，按两级自定义分组折叠树展示，体验与主衣柜一致
      if (!q && customGroups.length > 0) {
        const secs = [];
        if (boundSet.size > 0 && curCharName) {
          const secId = `picker_char:${curCharName}`;
          const isCol = localCollapsed.has(secId);
          const bMembers = sortPersonasList(
            personas.filter((p) => boundSet.has(p.avatarId)),
            sortBy
          );
          secs.push(`
            <div class="st-pw-folder-section" data-section-id="${escapeAttr(secId)}">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${escapeAttr(secId)}">
                  <i class="fa-solid fa-chevron-${isCol ? 'right' : 'down'} st-pw-folder-arrow"></i>
                  <i class="fa-solid fa-user-tag st-pw-folder-icon"></i>
                  <span class="st-pw-folder-name">${sanitizeHtml(curCharName)}（当前角色绑定）</span>
                  <span class="st-pw-folder-count">${bMembers.length}</span>
                </div>
              </div>
              ${isCol ? '' : `<div class="st-pw-folder-body">${bMembers.map(renderCard).join('')}</div>`}
            </div>
          `);
        }
        for (const node of groupNodes) {
          if (node.kind === 'leaf') {
            const grp = node.group;
            const isCol = localCollapsed.has(grp.id);
            const gMembers = sortPersonasList(grp.members, sortBy);
            if (gMembers.length === 0) continue;
            secs.push(`
              <div class="st-pw-folder-section" data-section-id="${escapeAttr(grp.id)}">
                <div class="st-pw-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${escapeAttr(grp.id)}">
                    <i class="fa-solid fa-chevron-${isCol ? 'right' : 'down'} st-pw-folder-arrow"></i>
                    <i class="fa-${grp.isSameNameGroup ? 'solid fa-user-group' : 'regular fa-folder'} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${sanitizeHtml(grp.name)}</span>
                    <span class="st-pw-folder-count">${gMembers.length}</span>
                    ${grp.isSameNameGroup ? `<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag">同名</span>` : ''}
                  </div>
                </div>
                ${isCol ? '' : `<div class="st-pw-folder-body">${gMembers.map(renderCard).join('')}</div>`}
              </div>
            `);
          } else {
            if (node.uniqueCount === 0) continue;
            const isParentCol = localCollapsed.has(node.sectionId);
            const directMembers = node.directGroup
              ? sortPersonasList(node.directGroup.members, sortBy)
              : [];
            const childSecs = node.children
              .map((ch) => {
                const cMembers = sortPersonasList(ch.group.members, sortBy);
                if (cMembers.length === 0) return '';
                const isChildCol = localCollapsed.has(ch.group.id);
                return `
                  <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="${escapeAttr(ch.group.id)}">
                    <div class="st-pw-folder-header">
                      <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${escapeAttr(ch.group.id)}">
                        <i class="fa-solid fa-chevron-${isChildCol ? 'right' : 'down'} st-pw-folder-arrow"></i>
                        <i class="fa-solid fa-folder-tree st-pw-folder-icon"></i>
                        <span class="st-pw-folder-name">${sanitizeHtml(ch.childName)}</span>
                        <span class="st-pw-folder-count">${cMembers.length}</span>
                      </div>
                    </div>
                    ${isChildCol ? '' : `<div class="st-pw-folder-body">${cMembers.map(renderCard).join('')}</div>`}
                  </div>
                `;
              })
              .filter(Boolean)
              .join('');

            secs.push(`
              <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${escapeAttr(node.sectionId)}">
                <div class="st-pw-folder-header st-pw-parent-folder-header">
                  <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="${escapeAttr(node.sectionId)}">
                    <i class="fa-solid fa-chevron-${isParentCol ? 'right' : 'down'} st-pw-folder-arrow"></i>
                    <i class="fa-solid fa-folder${isParentCol ? '' : '-open'} st-pw-folder-icon"></i>
                    <span class="st-pw-folder-name">${sanitizeHtml(node.parentName)}</span>
                    <span class="st-pw-folder-count">${node.uniqueCount}</span>
                    <span data-stn-part="badge" class="st-pw-tiny-tag">${node.children.length}子组</span>
                  </div>
                </div>
                ${
                  isParentCol
                    ? ''
                    : `
                      ${directMembers.length ? `<div class="st-pw-folder-body">${directMembers.map(renderCard).join('')}</div>` : ''}
                      <div class="st-pw-subfolders-wrap">${childSecs}</div>
                    `
                }
              </div>
            `);
          }
        }
        const groupedIdsInPicker = new Set(
          customGroups.flatMap((g) => g.members.map((m) => m.avatarId))
        );
        const restList = sortPersonasList(
          personas.filter(
            (p) => !groupedIdsInPicker.has(p.avatarId) && !boundSet.has(p.avatarId)
          ),
          sortBy
        );
        if (restList.length > 0) {
          const isCol = localCollapsed.has('picker_ungrouped');
          secs.push(`
            <div class="st-pw-folder-section" data-section-id="picker_ungrouped">
              <div class="st-pw-folder-header">
                <div class="st-pw-folder-title-wrap st-pw-picker-folder-toggle" data-section-id="picker_ungrouped">
                  <i class="fa-solid fa-chevron-${isCol ? 'right' : 'down'} st-pw-folder-arrow"></i>
                  <span class="st-pw-folder-name st-pw-muted">其他未分组</span>
                  <span class="st-pw-folder-count">${restList.length}</span>
                </div>
              </div>
              ${isCol ? '' : `<div class="st-pw-folder-body">${restList.map(renderCard).join('')}</div>`}
            </div>
          `);
        }
        listBodyHtml = secs.length
          ? secs.join('')
          : `<div class="st-pw-empty-state">暂无人设</div>`;
      } else {
        const flatAll = sortPersonasList(
          personas.filter((p) => matchesSearch(p, q)),
          sortBy
        );
        listBodyHtml = flatAll.length
          ? `<div class="st-pw-flat-list-body">${flatAll.map(renderCard).join('')}</div>`
          : `<div class="st-pw-empty-state">无匹配人设</div>`;
      }
    }

    if (searchOnly && prevListEl) {
      prevListEl.innerHTML = listBodyHtml;
      prevListEl.scrollTop = 0;
      bindPickerRows();
      return;
    }
    const favCount = personas.filter((p) => p.meta.favorite).length;
    const chattedCount = personas.filter((p) => {
      const u = getPersonaUsageSummary(p.avatarId);
      return u.chatCount > 0 || u.durationMs > 0;
    }).length;

    hostEl.innerHTML = `
      <div class="st-pw-picker-wrap ${compactEmbed ? 'is-compact-embed' : ''}">
        ${
          compactEmbed
            ? ''
            : `
              <div class="st-pw-picker-header">
                <div class="st-pw-picker-title-group">
                  ${
                    currentChar?.avatarUrl
                      ? `<img class="st-pw-picker-char-avatar" src="${escapeAttr(currentChar.avatarUrl)}" alt="" onerror="this.style.display='none'" />`
                      : `<i class="fa-solid fa-masks-theater st-pw-picker-icon"></i>`
                  }
                  <div class="st-pw-picker-titles">
                    <div class="st-pw-picker-main-title">${sanitizeHtml(title)}</div>
                    <div class="st-pw-picker-sub-title">
                      ${subtitle ? `${sanitizeHtml(subtitle)} · ` : ''}当前使用：<strong>${sanitizeHtml(activePersona?.name || '无')}</strong>
                    </div>
                  </div>
                </div>
              </div>
            `
        }

        <div class="st-pw-picker-toolbar">
          <input data-stn-part="search" type="text" class="text_pole st-pw-picker-search st-pw-themed-search" placeholder="搜索 User、分组、标签、世界书…" value="${escapeAttr(searchQuery)}" autocomplete="off" />
          <select data-stn-part="filter" class="text_pole st-pw-sort-select st-pw-picker-sort" title="排序方式">
            <option value="default" ${sortBy === 'default' ? 'selected' : ''}>排序：默认</option>
            <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>排序：最近使用</option>
            <option value="duration" ${sortBy === 'duration' ? 'selected' : ''}>排序：聊天时长</option>
            <option value="chats" ${sortBy === 'chats' ? 'selected' : ''}>排序：聊天档数</option>
            <option value="fav" ${sortBy === 'fav' ? 'selected' : ''}>排序：收藏优先</option>
            <option value="name" ${sortBy === 'name' ? 'selected' : ''}>排序：名称 A-Z</option>
          </select>
          <div data-stn-part="segments" class="st-pw-view-seg" role="group" aria-label="视图切换">
            <button type="button" class="st-pw-view-seg-btn ${viewMode === 'standard' ? 'active' : ''}" data-view-mode="standard" title="标准双行视图"><i class="fa-solid fa-bars"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${viewMode === 'compact' ? 'active' : ''}" data-view-mode="compact" title="紧凑单行视图"><i class="fa-solid fa-grip-lines"></i></button>
            <button type="button" class="st-pw-view-seg-btn ${viewMode === 'grid' ? 'active' : ''}" data-view-mode="grid" title="头像宫格视图"><i class="fa-solid fa-border-all"></i></button>
          </div>
        </div>

        <div data-stn-part="segments" class="st-pw-group-tabs st-pw-picker-tabs">
          ${
            boundSet.size > 0
              ? `
                <button type="button" class="st-pw-filter-pill ${activeTab === 'char_bound' ? 'active' : ''}" data-picker-tab="char_bound">
                  <i class="fa-solid fa-star"></i> 当前角色绑定 (${boundSet.size})
                </button>
              `
              : ''
          }
          <button type="button" class="st-pw-filter-pill ${activeTab === 'all' ? 'active' : ''}" data-picker-tab="all">
            全部${scoped ? '' : ' (' + personas.length + ')'}
          </button>
          ${
            chattedCount > 0
              ? `<button type="button" class="st-pw-filter-pill ${activeTab === 'chatted' ? 'active' : ''}" data-picker-tab="chatted">已聊过 (${chattedCount})</button>`
              : ''
          }
          ${
            favCount > 0
              ? `<button type="button" class="st-pw-filter-pill ${activeTab === 'fav' ? 'active' : ''}" data-picker-tab="fav">收藏 (${favCount})</button>`
              : ''
          }
          ${
            groupNodes.length <= 3 && customGroups.length <= 4
              ? groupNodes
                  .map((node) =>
                    node.kind === 'parent'
                      ? `
                        <button type="button" class="st-pw-filter-pill ${activeTab === node.sectionId ? 'active' : ''}" data-picker-tab="${escapeAttr(node.sectionId)}">
                          <i class="fa-solid fa-folder-open"></i> ${sanitizeHtml(node.parentName)} (${node.uniqueCount})
                        </button>
                      `
                      : `
                        <button type="button" class="st-pw-filter-pill ${activeTab === node.group.id ? 'active' : ''}" data-picker-tab="${escapeAttr(node.group.id)}">
                          ${sanitizeHtml(node.group.name)} (${node.group.members.length})
                        </button>
                      `
                  )
                  .join('')
              : `
                <select data-stn-part="filter" class="text_pole st-pw-char-filter-select st-pw-picker-group-select ${activeTab.startsWith('group:') || activeTab.startsWith('gparent:') ? 'is-active-select' : ''}">
                  <option value="all">按分组筛选 (${customGroups.length})…</option>
                  ${groupNodes
                    .map((node) => {
                      if (node.kind === 'leaf') {
                        return `<option value="${escapeAttr(node.group.id)}" ${activeTab === node.group.id ? 'selected' : ''}>📁 ${sanitizeHtml(node.group.name)} (${node.group.members.length})</option>`;
                      }
                      const pOpt = `<option value="${escapeAttr(node.sectionId)}" ${activeTab === node.sectionId ? 'selected' : ''}>📁 ${sanitizeHtml(node.parentName)} · 全部 (${node.uniqueCount})</option>`;
                      const cOpts = node.children
                        .map(
                          (ch) =>
                            `<option value="${escapeAttr(ch.group.id)}" ${activeTab === ch.group.id ? 'selected' : ''}>　├ 📂 ${sanitizeHtml(ch.childName)} (${ch.group.members.length})</option>`
                        )
                        .join('');
                      return pOpt + cOpts;
                    })
                    .join('')}
                </select>
              `
          }
        </div>

        <div class="st-pw-persona-list st-pw-picker-list is-view-${escapeAttr(viewMode)}">
          ${listBodyHtml}
        </div>

        <div class="st-pw-picker-footer">
          <div class="st-pw-picker-footer-left">
            ${
              curCharName
                ? `
                  <label class="st-pw-picker-bind-chk" title="勾选后，若从「全部」或其他分组选用了尚未绑定此角色的 User，会自动将其加入「${escapeAttr(curCharName)}」的角色组">
                    <input data-stn-part="check" type="checkbox" class="st-pw-picker-auto-bind" ${autoBindChecked ? 'checked' : ''} />
                    <span>顺便绑到「${sanitizeHtml(curCharName)}」</span>
                  </label>
                `
                : ''
            }
          </div>
          ${
            compactEmbed
              ? ''
              : `
                <div class="st-pw-picker-footer-btns">
                  ${
                    hasRemoveAllBtn && boundSet.size > 0
                      ? `<button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-picker-remove-all-btn">清空此卡绑定</button>`
                      : ''
                  }
                  <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-picker-open-wardrobe-btn">
                    <i class="fa-solid fa-id-card-clip"></i> 打开人设管理
                  </button>
                  <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-picker-keep-btn">
                    保持当前 (${sanitizeHtml(activePersona?.name || '不切换')})
                  </button>
                </div>
              `
          }
        </div>
      </div>
    `;

    bindAvatarErrorFallback(hostEl);

    if (wasSearchFocused) {
      const nextSearch = hostEl.querySelector('.st-pw-picker-search');
      if (nextSearch) {
        nextSearch.focus({ preventScroll: true });
        if (typeof cursorPos === 'number') {
          nextSearch.setSelectionRange(cursorPos, cursorPos);
        }
      }
    }
    const nextListEl = hostEl.querySelector('.st-pw-picker-list');
    if (nextListEl && savedScrollTop > 0) {
      nextListEl.scrollTop = savedScrollTop;
    }

    const searchEl = hostEl.querySelector('.st-pw-picker-search');
    searchEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
      }
    });
    bindSearchInput(searchEl, value => {
      searchQuery = value;
      renderWidget(true);
    });

    hostEl.querySelector('.st-pw-picker-sort')?.addEventListener('change', (e) => {
      settings.sortBy = e.target.value || 'default';
      e.target.blur?.();
      saveSettings();
      invalidateRenderedHtmlCache();
      renderWidget();
    });

    hostEl.querySelectorAll('.st-pw-view-seg-btn[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        settings.viewMode = btn.getAttribute('data-view-mode') || 'standard';
        saveSettings();
        invalidateRenderedHtmlCache();
        renderWidget();
      });
    });

    hostEl.querySelectorAll('[data-picker-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        activeTab = btn.getAttribute('data-picker-tab') || 'all';
        renderWidget();
      });
    });

    hostEl.querySelector('.st-pw-picker-group-select')?.addEventListener('change', (e) => {
      activeTab = e.target.value || 'all';
      e.target.blur?.();
      renderWidget();
    });

    hostEl.querySelector('.st-pw-picker-auto-bind')?.addEventListener('change', (e) => {
      autoBindChecked = Boolean(e.target.checked);
    });

    bindPickerRows();

    hostEl.querySelector('.st-pw-picker-keep-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      onKeepCurrent?.();
    });

    hostEl.querySelector('.st-pw-picker-remove-all-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      onRemoveAll?.();
    });

    hostEl.querySelector('.st-pw-picker-open-wardrobe-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      onOpenWardrobe?.();
    });
  }

  renderWidget(false, initialPersonas);
}

async function applyChosenPersonaForChat({
  avatarId,
  presetId = '',
  autoBind = false,
  charName = '',
  lockToChatIfEnabled = true,
  stillCurrent,
} = {}) {
  if (!avatarId) return;
  await probeHostModules();
  if (stillCurrent && !stillCurrent()) return;

  if (autoBind && charName) {
    await bindPersonaToCharacter(avatarId, charName, { skipRefresh: true });
  }

  const chosenChat = getContext().chatMetadata;
  if (!await switchActivePersona(avatarId, { allowChatAutoLock: lockToChatIfEnabled, skipRefresh: true, stillCurrent })) return;
  if (getContext().chatMetadata !== chosenChat || (stillCurrent && !stillCurrent())) return;

  if (presetId) {
    const pObj = currentChatPersonas([avatarId]).find((p) => p.avatarId === avatarId);
    if (pObj) {
      await applyPersonaSnapshotPreset(pObj, presetId, { skipRefresh: true });
    }
  }

  if (lockToChatIfEnabled && getContext().chatMetadata === chosenChat) {
    try {
      const context = getContext();
      if (typeof state.hostPersonasModule?.lockPersona === 'function') {
        await state.hostPersonasModule.lockPersona('chat');
      } else if (typeof state.hostPersonasModule?.setPersonaLockState === 'function') {
        await state.hostPersonasModule.setPersonaLockState(true, 'chat');
      } else if (context.chatMetadata && typeof context.chatMetadata === 'object') {
        context.chatMetadata.persona = avatarId;
        context.saveMetadataDebounced?.();
      }
      if (context.chatMetadata && typeof context.chatMetadata === 'object' && context.chatMetadata.persona !== avatarId) {
        context.chatMetadata.persona = avatarId;
        context.saveMetadataDebounced?.();
      }
    } catch (_e) {}
  }

  invalidateRenderedHtmlCache();
  refreshAllViews();
}

function closePopupDialogSuppressingDefaultPersona(dlg) {
  let pu = null;
  let savedDefault = undefined;
  let hadDefault = false;
  try {
    const context = getContext();
    pu = context.powerUserSettings || globalThis.power_user;
    if (pu && pu.default_persona) {
      savedDefault = pu.default_persona;
      hadDefault = true;
      pu.default_persona = null;
    }
  } catch (_e) {}

  const restoreDefault = () => {
    if (hadDefault && pu && !pu.default_persona) {
      pu.default_persona = savedDefault;
    }
  };

  try {
    const PopupClass = getContext()?.Popup || state.hostPopupModule?.Popup;
    const popupInst = PopupClass?.util?.popups?.find((p) => p?.dlg === dlg);
    if (popupInst && typeof popupInst.complete === 'function') {
      Promise.resolve(popupInst.complete(null)).finally(() => {
        setTimeout(restoreDefault, 35);
      });
      return;
    }
  } catch (_e) {}

  const okBtn = dlg.querySelector('.popup-button-ok');
  if (okBtn) {
    okBtn.click();
  } else {
    try {
      dlg.close?.();
    } catch (_e) {}
  }
  setTimeout(restoreDefault, 35);
}

/**
 * 原位接管酒馆/TRT/Luker 原生 askForPersonaSelection (<dialog.popup> 含 .persona-list.avatars_inline)
 */
function enhanceAskForPersonaSelectionDialog(dlg) {
  if (!(dlg instanceof HTMLElement) || dlg.dataset.stPwTaken === '1') return;
  if (!getSettings().takeoverChatPersonaSelector) return;

  const contentRoot = dlg.querySelector('.popup-content');
  const nativePersonaList = contentRoot?.querySelector('.persona-list.avatars_inline');
  if (!contentRoot || !nativePersonaList) return;

  dlg.dataset.stPwTaken = '1';

  const connectedNativeBlocks = new Map();
  const highlightedIds = new Set();
  nativePersonaList
    .querySelectorAll('.avatar[data-type="persona"][data-pid]')
    .forEach((block) => {
      const pid = String(block.getAttribute('data-pid') || '').trim();
      if (!pid) return;
      connectedNativeBlocks.set(pid, block);
      if (block.classList.contains('is_active')) {
        highlightedIds.add(pid);
      }
    });

  // 若用户刚刚在「开始新聊天？」弹窗里已经提前选定了 User，直接静默完成此二次弹窗，避免重复询问！
  if (
    state.pendingNewChatPersonaChoice &&
    state.pendingNewChatPersonaChoice.confirmed &&
    state.pendingNewChatPersonaChoice.suppressPopupUntil > Date.now()
  ) {
    const choice = state.pendingNewChatPersonaChoice;
    choice.consumedByPopup = true;
    state.pendingNewChatPersonaChoice = null;
    dlg.style.display = 'none';
    dlg.style.opacity = '0';
    dlg.style.pointerEvents = 'none';

    setTimeout(async () => {
      if (choice.autoBind && choice.charName) {
        await bindPersonaToCharacter(choice.avatarId, choice.charName, { skipRefresh: true });
      }
      const matchedBlock = connectedNativeBlocks.get(choice.avatarId);
      if (matchedBlock) {
        matchedBlock.click();
        setTimeout(async () => {
          ensureProfileMeta(choice.avatarId).lastUsedAt = Date.now();
          if (choice.presetId && !choice.appliedFallback) {
            const pObj = currentChatPersonas([choice.avatarId]).find((p) => p.avatarId === choice.avatarId);
            if (pObj) await applyPersonaSnapshotPreset(pObj, choice.presetId, { skipRefresh: true });
          }
          saveSettings();
          refreshAllViews();
        }, 50);
      } else {
        closePopupDialogSuppressingDefaultPersona(dlg);
        if (!choice.appliedFallback) {
          setTimeout(async () => {
            await applyChosenPersonaForChat({
              avatarId: choice.avatarId,
              presetId: choice.presetId,
              autoBind: false,
              charName: choice.charName,
              lockToChatIfEnabled: true,
            });
          }, 40);
        }
      }
    }, 0);
    return;
  }

  const currentChar = getCurrentCharacter();
  const removeAllNativeBtn = dlg.querySelector('.popup-controls .popup-button-custom[data-result="2"]');
  const nativeTitle = contentRoot.querySelector('h3')?.textContent?.trim() || '';

  dlg.classList.add('st-pw-chat-picker-dialog');
  Array.from(contentRoot.children).forEach((ch) => {
    if (ch instanceof HTMLElement) {
      ch.style.display = 'none';
    }
  });

  const hostEl = document.createElement('div');
  hostEl.dataset.stnPart = 'panel';
  hostEl.className = 'st-pw-chat-picker-host';
  hostEl.addEventListener('mousedown', (e) => e.stopPropagation());
  hostEl.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  contentRoot.appendChild(hostEl);

  const displayTitle = currentChar?.name
    ? `为「${currentChar.name}」选择聊天 User`
    : nativeTitle || '选择聊天 User 人设';

  mountWardrobePickerWidget(hostEl, {
    title: displayTitle,
    subtitle: connectedNativeBlocks.size > 0 ? `已关联 ${connectedNativeBlocks.size} 套人设，也可切到全部分组任选` : '',
    currentChar,
    connectedIds: [...connectedNativeBlocks.keys()],
    highlightedIds,
    hasRemoveAllBtn: Boolean(removeAllNativeBtn),
    onSelect: async ({ avatarId, presetId, autoBind }) => {
      if (autoBind && currentChar?.name) {
        await bindPersonaToCharacter(avatarId, currentChar.name, { skipRefresh: true });
      }
      const nativeBlock = connectedNativeBlocks.get(avatarId);
      if (nativeBlock) {
        nativeBlock.click();
        setTimeout(async () => {
          try {
            ensureProfileMeta(avatarId).lastUsedAt = Date.now();
            if (presetId) {
              const pObj = currentChatPersonas([avatarId]).find((p) => p.avatarId === avatarId);
              if (pObj) await applyPersonaSnapshotPreset(pObj, presetId, { skipRefresh: true });
            }
            saveSettings();
            refreshAllViews();
          } catch (_e) {}
        }, 60);
      } else {
        closePopupDialogSuppressingDefaultPersona(dlg);
        setTimeout(async () => {
          await applyChosenPersonaForChat({
            avatarId,
            presetId,
            autoBind: false,
            charName: currentChar?.name || '',
            lockToChatIfEnabled: true,
          });
        }, 40);
      }
    },
    onKeepCurrent: () => {
      closePopupDialogSuppressingDefaultPersona(dlg);
    },
    onRemoveAll: async () => {
      if (currentChar?.name) {
        const lower = currentChar.name.toLowerCase();
        for (const p of currentChatPersonas([...connectedNativeBlocks.keys()])) {
          const meta = ensureProfileMeta(p.avatarId);
          meta.boundCharacters = meta.boundCharacters.filter(c => c.toLowerCase() !== lower);
        }
        chatRoster = null;
        saveSettings();
        invalidateRenderedHtmlCache();
      }
      if (removeAllNativeBtn) {
        removeAllNativeBtn.click();
      } else {
        closePopupDialogSuppressingDefaultPersona(dlg);
      }
      setTimeout(() => refreshAllViews(), 50);
    },
    onOpenWardrobe: () => {
      closePopupDialogSuppressingDefaultPersona(dlg);
      setTimeout(() => openNativePersonaDrawer(), 40);
    },
  });
}

/**
 * 增强酒馆「开始新聊天？」确认弹窗 (#del_chat_checkbox)：即使角色未绑多个人设，也能在开新档时直接从衣柜选定本次 User 与快照
 */
function enhanceNewChatConfirmDialog(dlg) {
  if (!(dlg instanceof HTMLElement) || dlg.dataset.stPwNewChatEnhanced === '1') return;
  if (!getSettings().takeoverChatPersonaSelector) return;

  const delChk = dlg.querySelector('#del_chat_checkbox');
  const contentRoot = dlg.querySelector('.popup-content');
  if (!delChk || !contentRoot) return;

  dlg.dataset.stPwNewChatEnhanced = '1';
  state.pendingNewChatPersonaChoice = null;

  const currentChar = getCurrentCharacter();
  let isExpanded = false;
  let chosenAvatarId = '';
  let chosenPresetId = '';
  let chosenAutoBind = false;

  const box = document.createElement('div');
  box.className = 'st-pw-newchat-inline-box';
  box.addEventListener('mousedown', (e) => e.stopPropagation());
  box.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  contentRoot.appendChild(box);

  const okBtn = dlg.querySelector('.popup-button-ok');
  okBtn?.addEventListener(
    'click',
    () => {
      if (!chosenAvatarId) return;
      state.pendingNewChatPersonaChoice = {
        avatarId: chosenAvatarId,
        presetId: chosenPresetId,
        autoBind: chosenAutoBind,
        charName: currentChar?.name || '',
        confirmed: true,
        consumedByPopup: false,
        appliedFallback: false,
        suppressPopupUntil: Date.now() + 5000,
      };
    },
    true
  );

  const cancelBtn = dlg.querySelector('.popup-button-cancel');
  cancelBtn?.addEventListener('click', () => {
    state.pendingNewChatPersonaChoice = null;
  });
  dlg.addEventListener('cancel', () => {
    state.pendingNewChatPersonaChoice = null;
  });

  function renderNewChatBox() {
    const personas = currentChatPersonas([chosenAvatarId]);
    const activePersona = personas.find((p) => p.isActive) || personas[0] || null;
    const displayPersona =
      (chosenAvatarId && personas.find((p) => p.avatarId === chosenAvatarId)) || activePersona;
    const chosenPreset =
      chosenPresetId && displayPersona
        ? (displayPersona.meta?.presets || []).find((pr) => pr.id === chosenPresetId)
        : null;
    const boundCount = currentChar?.name
      ? personas.filter((p) =>
          p.meta.boundCharacters.some((c) => c.toLowerCase() === currentChar.name.toLowerCase())
        ).length
      : 0;

    dlg.classList.toggle('st-pw-newchat-expanded-dialog', isExpanded);

    box.innerHTML = `
      <div class="st-pw-newchat-bar ${chosenAvatarId ? 'has-explicit-choice' : ''}">
        <div class="st-pw-newchat-cur">
          ${
            displayPersona
              ? `<img class="st-pw-newchat-avatar b-loaded loaded" src="${escapeAttr(displayPersona.avatarUrl)}" data-avatar-id="${escapeAttr(displayPersona.avatarId)}" data-fallback-src="${escapeAttr(resolvePersonaDirectAvatarUrl(displayPersona.avatarId))}" alt="" />`
              : ''
          }
          <div class="st-pw-newchat-info">
            <div class="st-pw-newchat-label">
              ${chosenAvatarId ? '已选新档 User：' : '新聊天 User：'}<strong>${sanitizeHtml(displayPersona?.name || '默认')}</strong>
              ${chosenPreset ? `<span data-stn-part="badge" class="st-pw-tiny-tag">⚡ ${sanitizeHtml(chosenPreset.name)}</span>` : ''}
            </div>
            <div class="st-pw-newchat-sub">
              ${
                !chosenAvatarId && boundCount >= 2
                  ? `该角色绑有 ${boundCount} 套人设（点确定后将弹出人设选择，也可在此提前选定）`
                  : displayPersona?.lorebook
                    ? `主世界书：${sanitizeHtml(displayPersona.lorebook)}`
                    : '可点右侧按分组切换新档人设'
              }
            </div>
          </div>
        </div>
        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-newchat-toggle-btn">
          <i class="fa-solid fa-id-card-clip"></i> ${isExpanded ? '收起列表 ▴' : '按分组选人设 ▾'}
        </button>
      </div>
      ${isExpanded ? `<div class="st-pw-newchat-picker-mount"></div>` : ''}
    `;

    bindAvatarErrorFallback(box);

    box.querySelector('.st-pw-newchat-toggle-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      isExpanded = !isExpanded;
      renderNewChatBox();
    });

    if (isExpanded) {
      const mountEl = box.querySelector('.st-pw-newchat-picker-mount');
      mountWardrobePickerWidget(mountEl, {
        currentChar,
        selectedAvatarId: chosenAvatarId || activePersona?.avatarId || '',
        compactEmbed: true,
        onSelect: async ({ avatarId, presetId, autoBind }) => {
          chosenAvatarId = avatarId;
          chosenPresetId = presetId || '';
          chosenAutoBind = Boolean(autoBind);
          isExpanded = false;
          renderNewChatBox();
        },
      });
    }
  }

  renderNewChatBox();
}

function openStandaloneChatPersonaPickerModal(currentChar, connectedPersonas = []) {
  const chat = getContext().chatMetadata;
  let modal = document.querySelector('#st_pw_chat_picker_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'st_pw_chat_picker_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop';
    document.body.appendChild(modal);
  }
  inheritEmbeddedWardrobePalette(modal);
  bindModalBackdropEvents(modal);
  modal.classList.remove('st-pw-hidden');
  modal.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog st-pw-standalone-picker-dialog" role="dialog" aria-modal="true">
      <div data-stn-part="panel" class="st-pw-chat-picker-host"></div>
    </div>
  `;

  const hostEl = modal.querySelector('.st-pw-chat-picker-host');
  mountWardrobePickerWidget(hostEl, {
    title: currentChar?.name ? `为「${currentChar.name}」选择本次聊天 User` : '选择聊天 User 人设',
    subtitle: connectedPersonas.length > 0 ? `检测到 ${connectedPersonas.length} 套关联人设` : '',
    currentChar,
    connectedIds: connectedPersonas.map((p) => p.avatarId),
    onSelect: async ({ avatarId, presetId, autoBind }) => {
      modal.classList.add('st-pw-hidden');
      if (!shellActive.peek() || getContext().chatMetadata !== chat) return;
      await applyChosenPersonaForChat({
        avatarId,
        presetId,
        autoBind,
        charName: currentChar?.name || '',
        lockToChatIfEnabled: true,
      });
    },
    onKeepCurrent: () => {
      modal.classList.add('st-pw-hidden');
    },
    onOpenWardrobe: () => {
      modal.classList.add('st-pw-hidden');
      openNativePersonaDrawer();
    },
  });
}

function inspectAndEnhanceDialogNode(node) {
  if (!document.body.classList.contains('stn-shell')) return;
  if (!(node instanceof HTMLElement)) return;
  if (node.matches?.('dialog.popup')) {
    if (node.querySelector('.persona-list.avatars_inline')) {
      enhanceAskForPersonaSelectionDialog(node);
    } else if (node.querySelector('#del_chat_checkbox')) {
      enhanceNewChatConfirmDialog(node);
    }
  }
}

function observeHostPersonaPopups() {
  if (state.popupObserver || typeof MutationObserver !== 'function' || !document.body) return;

  try {
    document.querySelectorAll('dialog.popup').forEach((dlg) => inspectAndEnhanceDialogNode(dlg));
  } catch (_e) {}

  const observer = new MutationObserver((mutations) => {
    for (const mut of mutations) {
      for (const added of mut.addedNodes || []) {
        if (!(added instanceof HTMLElement)) continue;
        inspectAndEnhanceDialogNode(added);
      }
    }
  });

  try {
    observer.observe(document.body, { childList: true });
    state.popupObserver = observer;

  } catch (_e) {}
}

function onChatChanged() {
  chatRoster = null;
  document.getElementById('st_pw_chat_picker_modal')?.remove();
  const revision = ++state.chatRevision;
  const shell = shellActive.peek();
  const settings = getSettings();
  if (!settings.enabled) return;
  const auto = settings.autoSwitchOnCharacterChat === true;
  const picker = shell && settings.takeoverChatPersonaSelector;
  if (shell) {
    // 部分宿主只发 CHAT_CHANGED。超时仅释放缓存，不阻塞聊天。
    const load = {};
    chatRoster = load;
    setTimeout(() => { if (chatRoster === load) chatRoster = null; }, 1000);
    recordCurrentOpenChatStats();
    refreshAllViews();
  }

  // 1. 若用户在「开始新聊天？」确认框中预选了本次新档的 User：
  // 注意：不可立即清空 state.pendingNewChatPersonaChoice，因为宿主 loadPersonaForCurrentChat 内部先 await getUserAvatars() 后才弹出 askForPersonaSelection！
  // 保持 suppressPopupUntil 存活以静默拦截随后可能弹出的二次弹窗；若 320ms 后仍未触发弹窗（如角色仅绑 0~1 个人设），由兜底逻辑完成切换。
  if (
    state.pendingNewChatPersonaChoice &&
    state.pendingNewChatPersonaChoice.confirmed &&
    state.pendingNewChatPersonaChoice.suppressPopupUntil > Date.now()
  ) {
    const choiceRef = state.pendingNewChatPersonaChoice;
    setTimeout(async () => {
      if (!shellActive.peek() || choiceRef.consumedByPopup || choiceRef.appliedFallback) {
        return;
      }
      choiceRef.appliedFallback = true;
      await applyChosenPersonaForChat({
        avatarId: choiceRef.avatarId,
        presetId: choiceRef.presetId,
        autoBind: choiceRef.autoBind,
        charName: choiceRef.charName,
        lockToChatIfEnabled: true,
      });
    }, 320);
    return;
  }

  if (!auto && !picker) return;
  const activeChat = getContext();
  if (activeChat.groupId || activeChat.chatMetadata?.persona) return;
  try {
    const currentChar = getCurrentCharacter();
    if (!currentChar?.name) return;

    const personas = shell ? chatPersonas() : currentChatPersonas();
    const matchedList = personas.filter((p) =>
      p.meta.boundCharacters.some((c) => c.toLowerCase() === currentChar.name.toLowerCase())
    );

    const isLukerHost =
      typeof state.hostPersonasModule?.setCharacterDedicatedPersonaEntries === 'function';

    // Offer a picker for an unassigned new chat without rewriting any
    // dedicated personas stored in the Luker character card.
    if (isLukerHost && matchedList.length >= 1) {
      const context = getContext();
      const chatArr = Array.isArray(context.chat) ? context.chat : [];
      const hasUserMsg = chatArr.some((m) => m?.is_user);
      const isLocked = Boolean(context.chatMetadata?.persona);
      const chatKey = `${currentChar.avatar || currentChar.name}::${context.chatId || ''}`;
      if (!hasUserMsg && !isLocked && state.lastLukerPromptedChatKey !== chatKey) {
        const metadata = context.chatMetadata;
        const stillCurrent = () => {
          const live = getContext();
          return state.chatRevision === revision && !live.groupId && !live.chatMetadata?.persona &&
            live.chatMetadata === metadata && currentChar.avatar === getCurrentCharacter()?.avatar &&
            chatKey === `${currentChar.avatar || currentChar.name}::${live.chatId || ''}` &&
            !(live.chat || []).some(m => m?.is_user);
        };
        if (matchedList.length >= 2 && picker) {
          state.lastLukerPromptedChatKey = chatKey;
          setTimeout(() => {
            if (!shellActive.peek() || !stillCurrent() || !getSettings().takeoverChatPersonaSelector) return;
            if (!document.querySelector('dialog.st-pw-chat-picker-dialog[open]')) {
              openStandaloneChatPersonaPickerModal(currentChar, matchedList);
            }
          }, 90);
          return;
        }
        if (matchedList.length === 1 && auto) {
          const canSwitch = () => stillCurrent() && getSettings().enabled && getSettings().autoSwitchOnCharacterChat === true;
          setTimeout(() => {
            if (!canSwitch()) return;
            const matches = currentChatPersonas().filter(p => p.meta.boundCharacters.length);
            if (matches.length !== 1 || matches[0].avatarId !== matchedList[0].avatarId) return;
            state.lastLukerPromptedChatKey = chatKey;
            void applyChosenPersonaForChat({
              stillCurrent: canSwitch,
              avatarId: matchedList[0].avatarId,
              charName: currentChar.name,
              lockToChatIfEnabled: true,
            });
          }, 90);
          return;
        }
      }
    }

    if (!auto || (isLukerHost && !shell)) return;
    if (matchedList.length > 0 && !matchedList.some((p) => p.isActive)) {
      const names = matchedList.map((p) => p.name).join(' / ');
      globalThis.toastr?.info?.(
        `当前角色「${currentChar.name}」组内有 ${matchedList.length} 套人设：${names}`
      );
    }
  } catch (_e) {}
}

function registerSlashCommands() {
  try {
    const context = getContext();
    const { SlashCommandParser, SlashCommand, SlashCommandArgument, ARGUMENT_TYPE } = context;
    if (!SlashCommandParser?.addCommandObject || !SlashCommand?.fromProps) return;
    if (SlashCommandParser.commands?.['pwardrobe']) return;

    SlashCommandParser.addCommandObject(
      SlashCommand.fromProps({
        name: 'pwardrobe',
        aliases: ['userwardrobe'],
        callback: async (_namedArgs, unnamedArgs) => {
          const query = String(unnamedArgs ?? '').trim();
          if (!query) {
            openNativePersonaDrawer();
            return '';
          }
          await ensureAvatarList();
          const personas = getHostPersonas();
          const hit = personas.find(
            (p) =>
              p.name.toLowerCase() === query.toLowerCase() ||
              p.avatarId.toLowerCase() === query.toLowerCase()
          );
          if (hit) {
            await switchActivePersona(hit.avatarId);
            return hit.name;
          }
          openNativePersonaDrawer();
          return '';
        },
        unnamedArgumentList: SlashCommandArgument?.fromProps
          ? [
              SlashCommandArgument.fromProps({
                description: 'User 名字（留空打开管理面板）',
                typeList: ARGUMENT_TYPE?.STRING ? [ARGUMENT_TYPE.STRING] : ['string'],
                isRequired: false,
              }),
            ]
          : [],
        helpString: '<div>打开 User 人设管理，或直接按名字切换当前 User。</div>',
      })
    );
  } catch (err) {
    console.warn(`[${MODULE_ID}] 注册斜杠命令跳过:`, err);
  }
}

async function reloadPersonaAvatarHttpCache(avatarId) {
  const clean = String(avatarId || '').trim();
  if (!clean) return;
  const urls = [`User Avatars/${encodeURIComponent(clean)}`];
  try {
    const context = getContext();
    if (typeof context.getThumbnailUrl === 'function' && !state.personaThumbnailUnsupported) {
      urls.push(context.getThumbnailUrl('persona', clean));
    }
  } catch (_e) {}
  await Promise.all(
    urls.map((u) => fetch(u, { cache: 'reload' }).catch(() => {}))
  );
}

/**
 * 适配 TauriTavern (Android / HarmonyOS) 物理与侧滑返回手势 (__TAURITAVERN_HANDLE_BACK__)：
 * 当本插件全屏弹窗处于打开状态时，侧滑返回优先关闭顶层弹窗，避免穿透关闭底层聊天界面
 */
function installTauriTavernBackBridge() {
  const BACK_KEY = '__TAURITAVERN_HANDLE_BACK__';
  if (globalThis[BACK_KEY]?._stPwWrapped) return;
  if (!isTauriTavernHost() && typeof globalThis[BACK_KEY] !== 'function') return;

  const prevHandler =
    typeof globalThis[BACK_KEY] === 'function' ? globalThis[BACK_KEY] : null;

  const wrappedBackHandler = () => {
    // 若当前有顶层原生 <dialog open> 弹窗（如输入/确认/头像裁剪框），优先交给宿主关闭顶层 dialog
    if (hasOpenHostPopupDialog()) {
      return prevHandler ? Boolean(prevHandler()) : false;
    }
    if (closeTopmostWardrobeModal()) {
      return true;
    }
    return prevHandler ? Boolean(prevHandler()) : false;
  };
  wrappedBackHandler._stPwWrapped = true;
  wrappedBackHandler._stPwPrev = prevHandler;
  globalThis[BACK_KEY] = wrappedBackHandler;

  state.disposers.push(() => {
    if (globalThis[BACK_KEY] === wrappedBackHandler) {
      if (prevHandler) {
        globalThis[BACK_KEY] = prevHandler;
      } else {
        delete globalThis[BACK_KEY];
      }
    }
  });
}

async function initExtension() {
  if (state.initialized) return;
  state.initialized = true;

  // Chat-specific bindings and locks use host metadata. Loading the disk
  // roster and resolving every avatar belongs to the picker/editor.
  await waitForTauriTavernReady();
  await probeHostModules();
  getSettings();
  registerSlashCommands();
  state.disposers.push(shellActive.subscribe(on => {
    if (on) observeHostPersonaPopups();
    else {
      state.popupObserver?.disconnect();
      state.popupObserver = null;
      document.getElementById('st_pw_chat_picker_modal')?.remove();
      state.pendingNewChatPersonaChoice = null;
    }
  }));
  if (shellActive.peek()) recordCurrentOpenChatStats();
  refreshAllViews();

  const onGlobalKeydown = (e) => {
    state.lastUserInteractionAt = Date.now();
    if (e.key === 'Escape') {
      // 若顶层有原生 <dialog open> 弹窗正在展示，按 Esc 仅关闭顶层 dialog，不连带关闭底下衣柜总管
      if (hasOpenHostPopupDialog()) return;
      if (closeTopmostWardrobeModal()) {
        e.stopPropagation();
      }
    }
  };
  document.addEventListener('keydown', onGlobalKeydown);
  state.disposers.push(() => document.removeEventListener('keydown', onGlobalKeydown));

  const onUserActivity = () => {
    state.lastUserInteractionAt = Date.now();
  };
  document.addEventListener('mousedown', onUserActivity, { passive: true });
  document.addEventListener('touchstart', onUserActivity, { passive: true });
  state.disposers.push(() => {
    document.removeEventListener('mousedown', onUserActivity);
    document.removeEventListener('touchstart', onUserActivity);
  });

  // 实时聊天活跃计时器：仅在内存中静默累加活跃时长，绝不在定时器中调用 saveSettings() 触发全局 SETTINGS_UPDATED 导致滚动回顶
  const liveTimerId = setInterval(() => {
    try {
      if (!shellActive.peek() || document.hidden) return;
      if (Date.now() - state.lastUserInteractionAt > 120_000) return;
      const context = getContext();
      const activeId = getActiveAvatarId();
      if (!activeId) return;

      let entityKey = '';
      let chatFile = '';

      if (context.groupId) {
        const hostGroups = Array.isArray(context.groups) ? context.groups : [];
        const activeGroup = hostGroups.find((g) => String(g?.id) === String(context.groupId));
        if (!activeGroup) return;
        entityKey = String(activeGroup.avatar_url || `group:${activeGroup.id}`).trim();
        chatFile = String(
          activeGroup.chat_id ||
            context.chatId ||
            (typeof context.getCurrentChatId === 'function' ? context.getCurrentChatId() : '') ||
            'active_group_chat'
        )
          .replace(/\.jsonl$/i, '')
          .trim();
      } else {
        const charId = context.characterId;
        if (charId === undefined || charId === null || Number(charId) < 0) return;
        const charObj = context.characters?.[charId];
        if (!charObj?.avatar) return;
        entityKey = String(charObj.avatar).trim();
        chatFile = String(
          charObj.chat ||
            context.chatId ||
            (typeof context.getCurrentChatId === 'function' ? context.getCurrentChatId() : '') ||
            'active_chat'
        )
          .replace(/\.jsonl$/i, '')
          .trim();
      }

      if (!entityKey || !chatFile) return;

      const meta = ensureProfileMeta(activeId);
      const chatKey = `${entityKey}::${chatFile}`;
      if (meta.usageStats.chats[chatKey]) {
        meta.usageStats.chats[chatKey].durationMs =
          (Number(meta.usageStats.chats[chatKey].durationMs) || 0) + 15_000;
        meta.usageStats.chats[chatKey].lastActive = Date.now();
      } else {
        meta.usageStats.extraLiveMs = (Number(meta.usageStats.extraLiveMs) || 0) + 15_000;
      }
      state.lastUsageDirty = true;
    } catch (_e) {}
  }, 15_000);
  state.disposers.push(() => clearInterval(liveTimerId));

  const onVisibilityChange = () => {
    if (document.hidden && state.lastUsageDirty) {
      state.lastUsageDirty = false;
      saveSettings();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  state.disposers.push(() => document.removeEventListener('visibilitychange', onVisibilityChange));

  // 监听原生头像上传文件框 (#avatar_upload_file)：无需先去原生列表，上传或更换头像后自动破除缩略图缓存并刷新插件头像
  const onAvatarFileSelected = (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement) || target.id !== 'avatar_upload_file') return;
    if (!target.files || target.files.length === 0) return;
    const overwriteName =
      document.querySelector('#avatar_upload_overwrite')?.value?.trim() || getActiveAvatarId();
    if (!wardrobeVisible()) {
      invalidateAvatarList();
      if (overwriteName) state.avatarCacheBust.set(overwriteName, Date.now());
      return;
    }
    for (const delayMs of [700, 2000, 4200]) {
      setTimeout(async () => {
        if (!wardrobeVisible()) return;
        const now = Date.now();
        if (overwriteName) {
          state.avatarCacheBust.set(overwriteName, now);
          await reloadPersonaAvatarHttpCache(overwriteName);
        }
        const curActive = getActiveAvatarId();
        if (curActive) {
          state.avatarCacheBust.set(curActive, now);
          if (curActive !== overwriteName) {
            await reloadPersonaAvatarHttpCache(curActive);
          }
        }
        await refreshDiskAvatarSet();
        invalidateRenderedHtmlCache();
        refreshAllViews();
      }, delayMs);
    }
  };
  document.addEventListener('change', onAvatarFileSelected, true);
  state.disposers.push(() => document.removeEventListener('change', onAvatarFileSelected, true));

  try {
    const context = getContext();
    const { eventSource } = context;
    const evtTypes = context.eventTypes || context.event_types;
    if (eventSource && evtTypes) {
      const subscribe = (evtName, handler) => {
        if (!evtName) return;
        eventSource.on(evtName, handler);
        state.disposers.push(() => eventSource.removeListener?.(evtName, handler));
      };

      const onAppOrSettingsLoaded = async () => {
        await waitForTauriTavernReady();
        await probeHostModules();
        installTauriTavernBackBridge();
        invalidateAvatarList();
        if (wardrobeVisible()) {
          await ensureAvatarList();
          harvestCurrentNativeDomAvatars();
        }
        invalidateRenderedHtmlCache();
        if (shellActive.peek()) recordCurrentOpenChatStats();
        refreshAllViews();
      };

      const onChatMessageActivity = () => {
        if (!shellActive.peek() && !wardrobeVisible()) return;
        state.lastUserInteractionAt = Date.now();
        if (state.lastUsageDirty) {
          state.lastUsageDirty = false;
          saveSettings();
        }
        recordCurrentOpenChatStats();
        queueWardrobeUsage();
      };

      subscribe(evtTypes.APP_READY, onAppOrSettingsLoaded);
      subscribe(evtTypes.SETTINGS_LOADED_AFTER, onAppOrSettingsLoaded);
      subscribe(evtTypes.EXTENSION_SETTINGS_LOADED, onAppOrSettingsLoaded);
      subscribe(evtTypes.CHAT_LOADED, () => {
        if (shellActive.peek()) recordCurrentOpenChatStats();
        chatRoster = null;
        queueWardrobeUsage();
      });
      subscribe(evtTypes.CHARACTER_EDITED, () => { chatRoster = null; });
      subscribe(evtTypes.CHAT_CHANGED, () => {
        if (state.lastUsageDirty) {
          state.lastUsageDirty = false;
          saveSettings();
        }
        onChatChanged();
      });
      subscribe(evtTypes.MESSAGE_SENT, onChatMessageActivity);
      subscribe(evtTypes.MESSAGE_RECEIVED, onChatMessageActivity);
      subscribe(evtTypes.GENERATION_ENDED, onChatMessageActivity);
      // 保存其他模块也会收到此事件。面板重开时会自行读取最新人设。
      let settingsFrame = 0;
      subscribe(evtTypes.SETTINGS_UPDATED, () => {
        if (settingsFrame || !wardrobeVisible()) return;
        settingsFrame = requestAnimationFrame(() => {
          settingsFrame = 0;
          const visible = ['#stm_pw_wardrobe_modal', '#st_pw_drawer_active_user']
            .some(selector => document.querySelector(selector)?.getClientRects().length);
          if (visible) refreshAllViews();
        });
      });
      state.disposers.push(() => cancelAnimationFrame(settingsFrame));
      subscribe(evtTypes.WORLDINFO_UPDATED, () => {
        state.worldbookCache.clear();
        refreshAllViews();
      });
      subscribe(evtTypes.PERSONA_CHANGED, () => {
        chatRoster = null;
        if (shellActive.peek()) recordCurrentOpenChatStats();
        refreshAllViews();
      });
      subscribe(evtTypes.PERSONA_CREATED, async () => {
        chatRoster = null;
        invalidateAvatarList();
        if (wardrobeVisible()) await ensureAvatarList();
        invalidateRenderedHtmlCache();
        refreshAllViews();
      });
      subscribe(evtTypes.PERSONA_UPDATED, () => {
        chatRoster = null;
        invalidateRenderedHtmlCache();
        refreshAllViews();
      });
      subscribe(evtTypes.PERSONA_RENAMED, () => {
        chatRoster = null;
        invalidateRenderedHtmlCache();
        refreshAllViews();
      });
      subscribe(evtTypes.PERSONA_DELETED, async () => {
        chatRoster = null;
        invalidateAvatarList();
        if (wardrobeVisible()) await ensureAvatarList();
        invalidateRenderedHtmlCache();
        refreshAllViews();
      });
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 事件订阅警告:`, err);
  }
}

export async function onActivate() {
  await initExtension();
}

export async function onDisable() {
  if (usageFrame) cancelAnimationFrame(usageFrame);
  usageFrame = 0;
  chatRoster = null;
  if (state.updateCheckTimerId) {
    clearTimeout(state.updateCheckTimerId);
    state.updateCheckTimerId = null;
  }
  if (state.harvestTimerId) {
    clearTimeout(state.harvestTimerId);
    state.harvestTimerId = null;
  }
  if (state.avatarCacheSaveTimer) {
    clearTimeout(state.avatarCacheSaveTimer);
    state.avatarCacheSaveTimer = null;
  }
  while (state.disposers.length) {
    const dispose = state.disposers.pop();
    try {
      dispose?.();
    } catch (_e) {}
  }
  removeReturnToWardrobePill();
  cleanupHostThemePalette();
  document.querySelector('#st_pw_group_member_modal')?.remove();
  document.querySelector('#st_pw_chat_picker_modal')?.remove();
  document.querySelector('#stm_pw_wardrobe_modal')?.remove();
  document.querySelector('#st_pw_wb_inspector_modal')?.remove();
  document.querySelector('#st_pw_preview_modal')?.remove();
  document.querySelector('#st_pw_topbar_btn')?.remove();
  document.querySelector('#st_pw_wand_btn')?.remove();
  document.querySelector('#st_persona_wardrobe_settings')?.remove();
  document.querySelector('#st_pw_share_pack_file_input')?.remove();
  state.worldbookCache.clear();
  state.popupObserver?.disconnect();
  state.popupObserver = null;
  state.initialized = false;
}

export async function onClean() {
  state.worldbookCache.clear();
}


let avatarListRequest;
let scannedMappings = false;
function invalidateAvatarList() {
  state.diskAvatarFetched = false;
  scannedMappings = false;
}
function ensureAvatarMappings() {
  if (scannedMappings) return;
  scanExternalAvatarMappings();
  scannedMappings = true;
}
async function ensureAvatarList() {
  if (!state.diskAvatarFetched) {
    avatarListRequest ??= refreshDiskAvatarSet().finally(() => { avatarListRequest = undefined; });
    await avatarListRequest;
    scannedMappings = false;
  }
  ensureAvatarMappings();
}

export async function ensureBundledWardrobeInitialized({ backgroundHooks = false } = {}) {
  if (backgroundHooks) return initExtension();
  installHostThemeObserver();
  await probeHostModules();
  getSettings();
  await ensureAvatarList();
}

export async function runBundledWardrobeInterceptor(chat, contextSize, abort, type) {
  if (typeof globalThis.PersonaWardrobe_interceptGeneration === 'function') {
    await globalThis.PersonaWardrobe_interceptGeneration(chat, contextSize, abort, type);
  }
}

// Shared state and operations used by the lazy wardrobe workbench.
export {
  MODULE_ID, state, invalidateRenderedHtmlCache, refreshDiskAvatarSet,
  getContext, probeHostModules, sanitizeHtml, escapeAttr,
  getSettings, saveSettings, syncHostThemePalette, normalizeSingleGroupPath,
  splitGroupPath, buildCustomGroupHierarchy, getProfileGroups, setProfileGroups,
  hasProfileGroup, renderPersonaGroupTagsHtml, ensureProfileMeta, formatDurationShort,
  getPersonaUsageSummary, sortPersonasList, attributeChatMessagesToPersonas, currentChatPersonas,
  recordCurrentOpenChatStats, getHostCharacters, getCurrentCharacter, getActiveAvatarId,
  resolvePersonaDirectAvatarUrl, isTinyPlaceholderDataUri, harvestCurrentNativeDomAvatars, runUniversalNativeAvatarHarvest,
  bindAvatarErrorFallback, rosterCharacters, displayedRosters, getHostPersonas,
  normalizePersonaSameNameKey, collectSameNamePersonaBuckets, buildUnifiedPersonaGroups, bindPersonaToCharacter,
  unbindPersonaFromCharacter, switchActivePersona, updateHostPersonaData, applyPersonaSnapshotPreset,
  isElementVisible, bindModalBackdropEvents, openNativePersonaDrawer, removeReturnToWardrobePill,
  fetchWorldbookData, saveWorldbookData, evaluateActivePersonaInjections, matchesSearch,
  inheritEmbeddedWardrobePalette, refreshAllViews,
};
