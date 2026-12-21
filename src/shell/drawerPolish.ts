import { bindSearchInput } from '../core/searchInput';
/**
 * 酒馆原生 7 大顶栏抽屉（预设 / 扩展 / API / 人设 / 世界书 / 设置 / 背景）的非破坏式交互增强：
 * 1. 保留酒馆全部原生 DOM 节点、事件监听与第三方插件注入块，绝不搬移受酒馆 jQuery 显隐控制的表单节点；
 * 2. 在每个原生面板顶栏右侧注入一键跳往星港增强台（API 保险箱、预设缝合、人设衣柜、世界书缝合、正则台、主题工坊）的轻量胶囊；
 * 3. 为「API」面板顶栏注入实时连接状态胶囊与免翻页快捷「连接」按钮；
 * 4. 为「预设」面板顶栏注入当前正在编辑的预设名提示；
 * 5. 为「扩展」面板注入即时搜索框与已加载扩展计数，彻底告别在三十多个折叠块里肉眼大海捞针。
 */
import { matchSearch } from '../core/text';
import { ctx } from '../st/st';
import { currentPresetName } from '../tools/cards/cards';
import { activeConnection } from '../tools/model';
import { shellActive, openGlobal, openStarPortWardrobe, openStarPortWorldbook, type GlobalTab } from '../ui/views';
import { currentPersona } from '../st/personas';
import { drawerByKey, openDrawers, sheetNoteElement, type DrawerKey } from './drawers';

interface JumpSpec {
  tab: GlobalTab;
  label: string;
  icon: string;
  title: string;
}

const DRAWER_JUMPS: Partial<Record<DrawerKey, JumpSpec>> = {
  api: {
    tab: 'models',
    label: 'API 保险箱',
    icon: 'fa-vault',
    title: '打开星航台「API 连接保险箱与模型路由」一键快切多组地址与密钥',
  },
  preset: {
    tab: 'presets',
    label: '缝合与预设库',
    icon: 'fa-scissors',
    title: '打开星航台「预设排序缝合与预设库」',
  },
  persona: {
    tab: 'personas',
    label: '人设衣柜',
    icon: 'fa-shirt',
    title: '在星港衣柜中打开当前人设，管理分组、世界书和时期快照',
  },
  worldinfo: {
    tab: 'worlds',
    label: '星港世界书台',
    icon: 'fa-book-atlas',
    title: '在星港内置世界书工作台中打开（支持自由拖拽排序、新条目、备份与双栏缝合）',
  },
  extensions: {
    tab: 'regex',
    label: '正则与脚本',
    icon: 'fa-code',
    title: '打开星航台「正则与脚本快切台」',
  },
  settings: {
    tab: 'looks',
    label: '主题工坊',
    icon: 'fa-palette',
    title: '打开星航台「主题美化工坊」调整配色、字体与阅读宽度',
  },
  backgrounds: {
    tab: 'looks',
    label: '主题工坊',
    icon: 'fa-palette',
    title: '打开星航台「主题美化工坊」调整背景遮罩暗度与阅读样式',
  },
};

function openCurrentWardrobe(panel: HTMLElement | null): void {
  const id = currentPersona() || panel?.querySelector<HTMLElement>('#user_avatar_block .avatar-container.selected[data-avatar-id]')?.dataset.avatarId;
  openStarPortWardrobe(id || undefined);
}

function injectJumpButtons(): void {
  for (const [key, spec] of Object.entries(DRAWER_JUMPS) as [DrawerKey, JumpSpec][]) {
    const d = drawerByKey[key];
    const panel = d ? document.getElementById(d.id) : null;
    const head = panel?.querySelector<HTMLElement>(':scope > .stn-sheet-head');
    if (!head || head.querySelector(':scope > .stm-drawer-jump')) continue;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stm-drawer-jump';
    if (key === 'persona') btn.classList.add('stn-btn', 'stn-btn-small');
    btn.title = spec.title;
    btn.innerHTML = `<i class="fa-solid ${spec.icon} fa-fw" aria-hidden="true"></i><span>${spec.label}</span><i class="fa-solid fa-arrow-up-right-from-square stm-drawer-jump-arr" aria-hidden="true"></i>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (key === 'persona') {
        openCurrentWardrobe(panel);
        return;
      }
      if (key === 'worldinfo') {
        const sel = document.querySelector<HTMLSelectElement>('#WorldInfo #world_editor_select');
        const picked = sel && sel.value !== '' ? sel.selectedOptions[0]?.textContent?.trim() : '';
        openStarPortWorldbook(picked);
        return;
      }
      openGlobal(spec.tab);
    });

    const closeBtn = head.querySelector(':scope > .stn-titlebar-x');
    if (closeBtn) head.insertBefore(btn, closeBtn);
    else head.appendChild(btn);
  }
}

function triggerVisibleConnectButton(): void {
  const apiBlock = document.getElementById('rm_api_block');
  if (!apiBlock) return;
  const candidates = apiBlock.querySelectorAll<HTMLElement>('.api_button');
  for (const btn of candidates) {
    if (btn.offsetParent !== null || btn.getClientRects().length > 0) {
      const $ = window.jQuery;
      if ($) $(btn).trigger('click');
      else btn.click();
      return;
    }
  }
}

function syncApiDrawerHeader(): void {
  const note = sheetNoteElement('api');
  if (!note) return;
  const st = String(ctx().onlineStatus ?? '');
  const connected = Boolean(st && st !== 'no_connection');
  const conn = activeConnection();
  const shortModel = conn.model ? conn.model.split('/').pop()! : '';
  const statusKey = `${connected ? '1' : '0'}|${conn.api}|${shortModel}`;
  if (note.dataset.stmApiHead === statusKey) return;
  note.dataset.stmApiHead = statusKey;
  note.replaceChildren();

  const badge = document.createElement('span');
  badge.className = `stm-drawer-status-pill ${connected ? 'ok' : 'warn'}`;
  const dot = document.createElement('i');
  dot.className = 'stm-drawer-status-dot';
  const txt = document.createElement('span');
  txt.textContent = connected
    ? `已连接 · ${conn.api}${shortModel ? ` · ${shortModel}` : ''}`
    : `未连接${conn.api ? ` · ${conn.api}` : ''}`;
  badge.append(dot, txt);
  badge.title = connected
    ? `当前已连接 ${conn.api}${conn.model ? `\n模型：${conn.model}` : ''}`
    : '当前尚未连接 API，填好地址和密钥后点右侧「立即连接」即可测试连接';

  const connectBtn = document.createElement('button');
  connectBtn.type = 'button';
  connectBtn.className = 'stm-drawer-connect-btn';
  connectBtn.innerHTML = '<i class="fa-solid fa-bolt" aria-hidden="true"></i><span>立即连接</span>';
  connectBtn.title = '直接触发当前 API 渠道的「连接 (Connect)」按钮，无需翻到底部';
  connectBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerVisibleConnectButton();
  });

  note.append(badge, connectBtn);
}

function syncPresetDrawerHeader(): void {
  const note = sheetNoteElement('preset');
  if (!note) return;
  const cur = currentPresetName();
  const text = cur ? `当前预设：${cur}` : '';
  if (note.textContent !== text) {
    note.textContent = text;
    note.title = text;
  }
}

let resetExtSearch: (() => void) | null = null;

function installExtensionsSearch(): void {
  const extPanel = document.getElementById('rm_extensions_block');
  const block = extPanel?.querySelector<HTMLElement>(':scope > .extensions_block');
  if (!block || block.querySelector(':scope > .stm-ext-search-row')) return;

  const topRow = block.querySelector<HTMLElement>(':scope > .flex-container');
  const row = document.createElement('div');
  row.dataset.stnPart = 'tools';
  row.className = 'stm-ext-search-row';
  row.innerHTML = `
    <label data-stn-part="search-box" class="stm-ext-search-box">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input data-stn-part="search" type="search" class="stm-ext-search-input" placeholder="搜索扩展或内置功能（如：正则、酒馆助手、柏宝、小白X）…" autocomplete="off" />
      <button data-stn-part="icon" type="button" class="stm-ext-search-clear" title="清空搜索" aria-label="清空搜索" hidden>
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </label>
    <span class="stm-ext-search-count"></span>
  `;

  if (topRow?.nextSibling) block.insertBefore(row, topRow.nextSibling);
  else block.prepend(row);

  const input = row.querySelector<HTMLInputElement>('.stm-ext-search-input')!;
  const clearBtn = row.querySelector<HTMLButtonElement>('.stm-ext-search-clear')!;
  const countEl = row.querySelector<HTMLElement>('.stm-ext-search-count')!;

  const applyFilter = () => {
    if (!shellActive.peek() || !row.isConnected) return;
    const q = input.value.trim().toLowerCase();
    clearBtn.hidden = !q;
    const cols = block.querySelectorAll<HTMLElement>('#extensions_settings > *, #extensions_settings2 > *');
    let total = 0;
    let shown = 0;
    for (const item of cols) {
      if (item.children.length === 0 && !item.textContent?.trim()) {
        item.removeAttribute('data-stm-ext-filtered');
        continue;
      }
      const header = item.querySelector<HTMLElement>('.inline-drawer-header, h3, h4, b');
      const title = (header?.textContent ?? item.textContent?.slice(0, 120) ?? '').trim();
      if (!title) continue;
      total += 1;
      const hit = !q || matchSearch(q, title, item.id);
      if (hit) {
        item.removeAttribute('data-stm-ext-filtered');
        shown += 1;
      } else {
        item.setAttribute('data-stm-ext-filtered', '1');
      }
    }
    countEl.textContent = q ? `${shown} / ${total} 项` : `共 ${total} 项`;
  };

  bindSearchInput(input, applyFilter);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.isComposing && input.value) {
      e.stopPropagation();
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.focus();
  });

  resetExtSearch = () => {
    if (input.value) {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    } else applyFilter();
  };

  applyFilter();
}

function installWorldInfoToolbarPolish(): void {
  const popup = document.querySelector<HTMLElement>('#WorldInfo #world_popup');
  const primaryToolbar = popup?.querySelector<HTMLElement>(':scope > .world_popup_primary_toolbar');
  if (!popup || !primaryToolbar || primaryToolbar.querySelector('.stm-wi-tools-toggle')) return;

  const actionsHost = primaryToolbar.querySelector<HTMLElement>('.world_popup_primary_actions') ?? primaryToolbar;

  const spBtn = document.createElement('button');
  spBtn.type = 'button';
  spBtn.className = 'menu_button stm-wi-starport-btn';
  spBtn.title = '在星港内置世界书工作台中打开当前选中的世界书，享受清爽卡片排序与缝合界面';
  spBtn.innerHTML = '<i class="fa-solid fa-compass" aria-hidden="true"></i><span>星港编辑</span>';
  spBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const sel = document.querySelector<HTMLSelectElement>('#WorldInfo #world_editor_select');
    const picked = sel && sel.value !== '' ? sel.selectedOptions[0]?.textContent?.trim() : '';
    openStarPortWorldbook(picked);
  });
  actionsHost.prepend(spBtn);

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'menu_button stm-wi-tools-toggle';
  const syncLabel = () => {
    const expanded = popup.getAttribute('data-stm-wi-tools') === 'open';
    toggleBtn.classList.toggle('active', expanded);
    toggleBtn.setAttribute('aria-expanded', String(expanded));
    toggleBtn.title = expanded ? '收起低频管理与批量操作按钮' : '展开改名、复制、删除、批量选择与高级搜索语法';
    toggleBtn.innerHTML = expanded
      ? '<i class="fa-solid fa-sliders" aria-hidden="true"></i><span>收起工具</span>'
      : '<i class="fa-solid fa-sliders" aria-hidden="true"></i><span>更多工具</span>';
  };
  syncLabel();
  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const next = popup.getAttribute('data-stm-wi-tools') === 'open' ? 'closed' : 'open';
    popup.setAttribute('data-stm-wi-tools', next);
    syncLabel();
  });
  actionsHost.appendChild(toggleBtn);
}

let installed = false;

export function installDrawerPolish(): void {
  if (installed) return;
  installed = true;

  const setup = () => {
    injectJumpButtons();
    installExtensionsSearch();
    installWorldInfoToolbarPolish();
    syncApiDrawerHeader();
    syncPresetDrawerHeader();
  };

  let prevExtOpen = false;
  let timer = 0;
  shellActive.subscribe(on => {
    if (on) { setup(); return; }
    clearTimeout(timer);
    timer = 0;
    prevExtOpen = false;
    resetExtSearch = null;
    document.querySelectorAll('#rm_extensions_block .stm-ext-search-row, #WorldInfo .stm-wi-tools-toggle, #WorldInfo .stm-wi-starport-btn').forEach(el => el.remove());
    document.querySelectorAll('#rm_extensions_block [data-stm-ext-filtered]').forEach(el => el.removeAttribute('data-stm-ext-filtered'));
    document.getElementById('world_popup')?.removeAttribute('data-stm-wi-tools');
  });
  openDrawers.subscribe((open) => {
    if (!shellActive.peek()) return;
    if (open.includes('api')) syncApiDrawerHeader();
    if (open.includes('preset')) syncPresetDrawerHeader();
    if (open.includes('worldinfo')) installWorldInfoToolbarPolish();
    const extNow = open.includes('extensions');
    if (extNow) {
      installExtensionsSearch();
      resetExtSearch?.();
    } else if (prevExtOpen) {
      resetExtSearch?.();
    }
    prevExtOpen = extNow;
  });

  const c = ctx();
  const et = c.eventTypes ?? {};
  for (const k of [
    'APP_READY',
    'EXTENSION_SETTINGS_LOADED',
    'ONLINE_STATUS_CHANGED',
    'MAIN_API_CHANGED',
    'CHATCOMPLETION_SOURCE_CHANGED',
    'CHATCOMPLETION_MODEL_CHANGED',
    'CONNECTION_PROFILE_LOADED',
    'OAI_PRESET_CHANGED_AFTER',
    'SETTINGS_UPDATED',
  ]) {
    const ev = et[k];
    if (ev && c.eventSource?.on) {
      c.eventSource.on(ev, () => {
        if (!shellActive.peek() || timer) return;
        timer = window.setTimeout(() => {
          timer = 0;
          if (!shellActive.peek()) return;
          injectJumpButtons();
          if (openDrawers.value.includes('api')) syncApiDrawerHeader();
          if (openDrawers.value.includes('preset')) syncPresetDrawerHeader();
        }, 30);
      });
    }
  }
}
