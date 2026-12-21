/**
 * 工具箱的所有视图和"在哪里打开"的唯一规则：
 * - 聊天工具箱（右侧）= 当前这个聊天和这张卡：角色档案、信息流、变量（边玩边看）；
 * - 全局工具箱 = 按酒馆自己的东西分：预设、世界书、正则、插件、美化，加一个备份。
 *   三栏外壳开着时是居中的大 overlay；没有外壳（手机、或关掉了外壳）时是聊天工具箱里的一个标签。
 * - 在全局工具箱里点一张卡 / 一个预设 / 一本世界书：就地打开详情，带「‹ 返回」，不跳到别处。
 */
import { batch, computed, signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { MEMORY_NAME, ORBIT_NAME, WRITER_NAME } from '../core/name';
import type { RegexScope } from '../tools/studio/regexHub';

export type ViewId = 'flow' | 'vars' | 'card' | 'greetings' | 'illust' | 'voice' | 'memory' | 'notebook' | 'global';
export type GlobalTab = 'cards' | 'writer' | 'presets' | 'models' | 'personas' | 'illust' | 'voice' | 'memory' | 'worlds' | 'regex' | 'scripts' | 'plugins' | 'looks' | 'settings' | 'notebook' | 'backup' | 'wishes';
export type LooksSubMode = 'lib' | 'backgrounds' | 'fonts' | 'lab' | 'palette' | 'assets';

export const VIEW_LABELS: Record<ViewId, string> = {
  card: '本卡配套',
  greetings: '开场白',
  illust: '星绘',
  voice: '星声',
  memory: MEMORY_NAME,
  notebook: '手账',
  flow: '用量明细',
  vars: '变量状态',
  global: '星航台',
};

export const VIEW_ICONS: Record<ViewId, string> = {
  card: 'fa-id-card',
  greetings: 'fa-comments',
  illust: 'fa-wand-magic-sparkles',
  voice: 'fa-microphone-lines',
  memory: 'fa-diagram-project',
  notebook: 'fa-book-open',
  flow: 'fa-coins',
  vars: 'fa-compass-drafting',
  global: 'fa-globe',
};

export interface GlobalTabGroup {
  id: 'create' | 'prompt' | 'ext' | 'data';
  label: string;
  shortLabel: string;
  icon: string;
  tabs: GlobalTab[];
}

export const GLOBAL_TAB_GROUPS: GlobalTabGroup[] = [
  { id: 'create', label: '角色与视听', shortLabel: '角色与视听', icon: 'fa-wand-magic-sparkles', tabs: ['cards', 'writer', 'personas', 'illust', 'voice'] },
  { id: 'prompt', label: '核心配置', shortLabel: '核心配置', icon: 'fa-book-atlas', tabs: ['presets', 'worlds', 'models', 'regex'] },
  { id: 'ext', label: '外观与扩展', shortLabel: '外观与扩展', icon: 'fa-compass', tabs: ['looks', 'plugins', 'scripts'] },
  { id: 'data', label: '记录与工具', shortLabel: '记录与工具', icon: 'fa-box-archive', tabs: ['memory', 'settings', 'notebook', 'backup', 'wishes'] },
];

export const GLOBAL_TABS: GlobalTab[] = ['cards', 'writer', 'presets', 'models', 'personas', 'illust', 'voice', 'memory', 'worlds', 'regex', 'looks', 'plugins', 'scripts', 'settings', 'notebook', 'backup', 'wishes'];
export const GLOBAL_TAB_LABELS: Record<GlobalTab, string> = {
  cards: '角色总表',
  writer: WRITER_NAME,
  presets: '预设',
  models: '模型与API',
  personas: '人设衣柜',
  illust: '星绘',
  voice: '星声',
  memory: MEMORY_NAME,
  worlds: '世界书',
  regex: '正则',
  scripts: '脚本',
  plugins: '扩展',
  looks: '主题美化',
  settings: '常规设置',
  notebook: '手账',
  backup: '备份',
  wishes: '许愿池',
};
/** 电脑上全局工具箱左边竖排标签的图标（和导入窗口、左栏用的同一套）。 */
export const GLOBAL_TAB_ICONS: Record<GlobalTab, string> = {
  cards: 'fa-address-card',
  writer: 'fa-feather-pointed',
  presets: 'fa-sliders',
  models: 'fa-plug',
  personas: 'fa-face-smile',
  illust: 'fa-image',
  voice: 'fa-microphone-lines',
  memory: 'fa-diagram-project',
  worlds: 'fa-book-atlas',
  regex: 'fa-code',
  scripts: 'fa-scroll',
  plugins: 'fa-puzzle-piece',
  looks: 'fa-palette',
  settings: 'fa-user-cog',
  notebook: 'fa-book-open',
  backup: 'fa-box-archive',
  wishes: 'fa-paper-plane',
};

export type IllustStudioTab = 'conn' | 'styles' | 'director' | 'roster' | 'gallery' | 'delivery';

/** Whether the 全局工具箱 overlay is shown (shell mode, or standalone 星绘 on any screen). */
export const sheetOpen = signal(false);
/** 为 true 时以无侧栏独立大面板打开「星绘」，免绕道先进星航台再切页。 */
export const sheetStandaloneIllust = signal(false);
/** 「星绘」大面板当前激活的子分页（支持外部快捷按钮一键跳至指定分页）。 */
export const illustStudioTab = signal<IllustStudioTab>(typeof window !== 'undefined' && window.matchMedia?.('(max-width: 899px)').matches ? 'styles' : 'conn');

export type VoiceStudioTab = 'conn' | 'voices' | 'cast' | 'read';
/** 为 true 时以无侧栏独立大面板打开「星声」配音工坊。 */
export const sheetStandaloneVoice = signal(false);
/** 「星声」当前激活的子分页。 */
export const voiceStudioTab = signal<VoiceStudioTab>('conn');

export type MemoryStudioTab = 'archive' | 'manage' | 'settings';
/** 为 true 时以无侧栏独立大面板打开「星忆」五维记忆档案与设置。 */
export const sheetStandaloneMemory = signal(false);
/** 「星忆」当前激活的子分页。 */
export const requestedOrbitTimeline = signal<string | null>(null);
export const requestedRecall = signal(false);
export const memoryStudioTab = signal<MemoryStudioTab>('archive');

export type OrbitStudioTab = 'feed' | 'actors' | 'knowing' | 'settings';
/** 为 true 时以无侧栏独立工作台打开「星轨」离场世界动态、知情边界与设置。 */
export const sheetStandaloneOrbit = signal(false);
/** 「星轨」当前激活的子分页。 */
export const orbitStudioTab = signal<OrbitStudioTab>('feed');
/** 外部（如星忆人物卡片点「星轨」）请求直达并聚焦的角色姓名。 */
export const requestedOrbitPerson = signal<string>('');

/** 为 true 时以无侧栏独立全屏大面板打开「星撰 · 写卡台」。 */
export const sheetStandaloneWriter = signal(false);
export const hubSheetOpen = computed(() =>
  sheetOpen.value && !sheetStandaloneIllust.value && !sheetStandaloneVoice.value &&
  !sheetStandaloneMemory.value && !sheetStandaloneOrbit.value && !sheetStandaloneWriter.value,
);
/** 外部（如角色总表或角色档案 ⋯ 菜单）请求带指定角色卡直达星撰编辑。 */
export const requestedWriterAvatar = signal<string | null>(null);
export const globalTab = signal<GlobalTab>('personas');
/** True when the three-column shell is active (desktop and switched on). Kept in sync by Shell. */
export const compactLayout = signal(false);
export const shellActive = signal(false);
/** 顶栏点人设头像时置 true，由「角色档案 › 用户人设」接住并展开人设选择框。 */
export const pickPersona = signal(false);
/** 角色书架「随机抽卡」弹窗开关。 */
export const gachaOpen = signal(false);
export function openGacha(): void { gachaOpen.value = true; }
export function closeGacha(): void { gachaOpen.value = false; }

/** 角色分类管理弹窗开关（可传入默认选中的分类名）。 */
export const charFolderModalState = signal<{ open: boolean; focusFolder?: string; pickAvatar?: string }>({ open: false });
export function openCharFolderManager(focusFolder?: string): void {
  charFolderModalState.value = { open: true, focusFolder };
}
/** 右栏入口固定到所点角色，不能用聊天切换后可能变化的当前角色。 */
export function openCharFolderPicker(avatar: string): void {
  if (avatar) charFolderModalState.value = { open: true, pickAvatar: avatar };
}
export function closeCharFolderManager(): void {
  charFolderModalState.value = { open: false };
}

type Opener = (view: ViewId) => void;
let openInDock: Opener = () => {};
let beforeSheet: () => void = () => {};

/** Wiring from index.tsx, so this module has no imports and no cycles. */
export function configureViews(opts: { openInDock: Opener; beforeSheet: () => void }): void {
  openInDock = opts.openInDock;
  beforeSheet = opts.beforeSheet;
}

/** Older names still used by  and call sites. */
const LEGACY: Record<string, { view: ViewId; tab?: GlobalTab }> = {
  env: { view: 'card' }, cards: { view: 'card' },
  paint: { view: 'global', tab: 'illust' }, draw: { view: 'global', tab: 'illust' },
  maintain: { view: 'global', tab: 'backup' },
  bindings: { view: 'global', tab: 'cards' }, table: { view: 'global', tab: 'cards' },
  presets: { view: 'global', tab: 'presets' }, models: { view: 'global', tab: 'models' }, worlds: { view: 'global', tab: 'worlds' },
  regex: { view: 'global', tab: 'regex' }, scripts: { view: 'global', tab: 'scripts' }, plugins: { view: 'global', tab: 'plugins' }, backup: { view: 'global', tab: 'backup' },
  looks: { view: 'global', tab: 'looks' }, themes: { view: 'global', tab: 'looks' }, backgrounds: { view: 'global', tab: 'looks' },
  settings: { view: 'global', tab: 'settings' },
  memo: { view: 'notebook' }, memos: { view: 'notebook' }, quotes: { view: 'notebook' }, scrapbook: { view: 'notebook' },
  starmem: { view: 'global', tab: 'memory' }, xingyi: { view: 'global', tab: 'memory' },
  writer: { view: 'global', tab: 'writer' }, xingzhuan: { view: 'global', tab: 'writer' }, cardstudio: { view: 'global', tab: 'writer' },
  wish: { view: 'global', tab: 'wishes' }, wishes: { view: 'global', tab: 'wishes' }, feedback: { view: 'global', tab: 'wishes' },
};

export function resolveView(name: string): { view: ViewId; tab?: GlobalTab } | null {
  if ((Object.keys(VIEW_LABELS) as string[]).includes(name)) return { view: name as ViewId };
  return LEGACY[name] ?? null;
}

/** 外部（如酒馆世界书抽屉或世界书详情）指定直达「星航台 › 世界书工作台」并自动选中的世界书名。 */
export type WorldbookTab = 'manage' | 'stitch' | 'library';
export type PresetTab = 'manage' | 'stitch' | 'convert' | 'params' | 'library';
export const requestedDrawerRow = signal<import('../core/drawerSearch').RowTarget | null>(null);
export const requestedWorldBook = signal<{ name: string; tab: WorldbookTab; entryId?: string } | null>(null);
export const requestedPreset = signal<{ name: string; tab: PresetTab; entryId?: string; paramField?: 'context' | 'reply' } | null>(null);
export const requestedModelsTab = signal<'connections' | 'bindings' | 'mvu' | null>(null);
export const requestedRegex = signal<{ scope: 'all' | RegexScope; id?: string } | null>(null);
export const activeLooksSubMode = signal<LooksSubMode>('lib');
export const requestedLooksSubMode = signal<LooksSubMode | null>(null);
export const requestedLooksTopTab = signal<'library' | 'style' | 'layout' | null>(null);
export const requestedPluginFocus = signal<{ target: string | HTMLElement | { pluginId: string }; seq: number } | null>(null);
export type SettingsFocus = 'formatting' | 'thinking';
export const requestedSettingsFocus = signal<SettingsFocus | null>(null);
let pluginFocusSeq = 0;

export type PersonaSubTab = 'wardrobe' | 'weaver';
export const requestedWardrobeTarget = signal<{
  avatarId?: string;
  tab?: PersonaSubTab;
  weaverMode?: 'user' | 'npc' | 'opening';
} | null>(null);
interface GlobalOpenOptions {
  asSheet?: boolean;
  wardrobeAvatarId?: string;
  personaTab?: PersonaSubTab;
  weaverMode?: 'user' | 'npc' | 'opening';
}

export function openStarPortWardrobe(avatarId?: string): void {
  openGlobal('personas', { asSheet: true, wardrobeAvatarId: avatarId, personaTab: 'wardrobe' });
}

export function openStarPortPersonaWeaver(
  avatarId?: string,
  weaverMode?: 'user' | 'npc' | 'opening',
  options?: { asSheet?: boolean },
): void {
  openGlobal('personas', {
    asSheet: options?.asSheet ?? true,
    wardrobeAvatarId: avatarId,
    personaTab: 'weaver',
    weaverMode,
  });
}

export function openStarPortWorldbook(bookName?: string, options?: GlobalOpenOptions & { tab?: WorldbookTab; entryId?: string }): void {
  batch(() => {
    openGlobal('worlds', options);
    requestedWorldBook.value = { name: bookName?.trim() ?? '', tab: options?.tab ?? 'manage', ...(options?.entryId ? { entryId: options.entryId } : {}) };
  });
}

export function openStarPortPreset(presetName?: string, options?: GlobalOpenOptions & { tab?: PresetTab; entryId?: string }): void {
  batch(() => {
    openGlobal('presets', options);
    requestedPreset.value = { name: presetName?.trim() ?? '', tab: options?.tab ?? 'manage', ...(options?.entryId ? { entryId: options.entryId } : {}) };
  });
}

export function openStarPortPresetParams(field: 'context' | 'reply' = 'context', options?: GlobalOpenOptions): void {
  batch(() => {
    openGlobal('presets', options);
    requestedPreset.value = { name: '', tab: 'params', paramField: field };
  });
}

export function openStarPortBackgrounds(options?: GlobalOpenOptions): void {
  activeLooksSubMode.value = 'backgrounds';
  requestedLooksSubMode.value = 'backgrounds';
  openGlobal('looks', options);
}

export function openStarPortExtensionSettings(target?: string | HTMLElement | { pluginId: string }, options?: GlobalOpenOptions): void {
  requestedPluginFocus.value = { target: target ?? '', seq: ++pluginFocusSeq };
  openGlobal('plugins', options);
}

export function openStarPortSettings(focus?: SettingsFocus, options?: GlobalOpenOptions): void {
  requestedSettingsFocus.value = focus ?? null;
  openGlobal('settings', options);
}

function clearWorkbenchRequests(): void {
  requestedDrawerRow.value = null;
  requestedPreset.value = null;
  requestedWorldBook.value = null;
}

export function openGlobal(
  tab?: GlobalTab,
  { asSheet = false, wardrobeAvatarId, personaTab, weaverMode }: GlobalOpenOptions = {},
): void {
  clearWorkbenchRequests();
  requestedWardrobeTarget.value =
    wardrobeAvatarId || personaTab || weaverMode
      ? { avatarId: wardrobeAvatarId, tab: personaTab, weaverMode }
      : null;
  if (tab) globalTab.value = tab;
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  detailStack.value = [];
  if (asSheet || shellActive.value || sheetOpen.value) {
    beforeSheet();
    sheetOpen.value = true;
    return;
  }
  openInDock('global');
}

/** 一键直达独立「星绘」生图工坊大界面（电脑居中大窗、手机全屏页，不带星航台 11 栏侧边导航） */
export function openStarPaint(subTab?: IllustStudioTab): void {
  beforeSheet();
  detailStack.value = [];
  if (subTab) illustStudioTab.value = subTab;
  globalTab.value = 'illust';
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  sheetStandaloneIllust.value = true;
  sheetOpen.value = true;
}

/** 一键直达独立「星声」配音工坊大界面（电脑居中大窗、手机全屏页） */
export function openStarVoice(subTab?: VoiceStudioTab): void {
  beforeSheet();
  detailStack.value = [];
  if (subTab) voiceStudioTab.value = subTab;
  globalTab.value = 'voice';
  sheetStandaloneIllust.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  sheetStandaloneVoice.value = true;
  sheetOpen.value = true;
}

/** 一键直达独立「星忆」五维记忆面板大界面（电脑居中大窗、手机全屏页） */
export function openStarMemory(subTab?: MemoryStudioTab): void {
  beforeSheet();
  detailStack.value = [];
  if (subTab) memoryStudioTab.value = subTab;
  globalTab.value = 'memory';
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  sheetStandaloneMemory.value = true;
  sheetOpen.value = true;
}

/** 一键直达独立「星轨」离场世界工作台（电脑居中大窗、手机全屏页，可选聚焦指定角色） */
export function openStarOrbit(person = '', subTab?: OrbitStudioTab): void {
  beforeSheet();
  detailStack.value = [];
  const cleanPerson = person.trim();
  requestedOrbitPerson.value = cleanPerson;
  orbitStudioTab.value = subTab ?? (cleanPerson ? 'actors' : 'feed');
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneWriter.value = false;
  sheetStandaloneOrbit.value = true;
  sheetOpen.value = true;
  void ORBIT_NAME;
}

export let returnFromWriter: () => void = closeSheet;

/** 一键直达独立「星撰 · 写卡台」全屏界面（可选携带目标角色 avatar 直接载入编辑） */
export function openStarWriter(avatar?: string, back?: () => void): void {
  if (!sheetStandaloneWriter.value) {
    const tab = globalTab.value;
    returnFromWriter = back ?? (sheetStandaloneOrbit.value ? () => openStarOrbit()
      : sheetStandaloneMemory.value ? openStarMemory
      : sheetStandaloneIllust.value ? openStarPaint
      : sheetStandaloneVoice.value ? openStarVoice
      : sheetOpen.value ? () => openGlobal(tab) : closeSheet);
  }
  beforeSheet();
  detailStack.value = [];
  if (avatar?.trim()) requestedWriterAvatar.value = avatar.trim();
  globalTab.value = 'writer';
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = true;
  sheetOpen.value = true;
}

export function openView(view: ViewId): void {
  if (view === 'global') { openGlobal(); return; }
  clearWorkbenchRequests();
  // 一个时刻只看一样：要在右侧面板里看的东西，先把全局工具箱收起来，不然会被挡住
  sheetOpen.value = false;
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  detailStack.value = [];
  openInDock(view);
}

/**
 * 打开详情时要滚到哪一块（那一块的标题，比如「正则」「预设自带正则」）：那一块自己滚过去、闪一下，然后清掉。
 * 从「正则」「脚本」标签右边那块点进来时用，不然进去还得自己找。
 */
export const focusSection = signal<string | null>(null);

export function closeSheet(): void {
  clearWorkbenchRequests();
  requestedWardrobeTarget.value = null;
  requestedWriterAvatar.value = null;
  requestedOrbitPerson.value = '';
  focusSection.value = null;
  sheetOpen.value = false;
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  detailStack.value = [];
}

export function setGlobalTab(tab: GlobalTab): void {
  clearWorkbenchRequests();
  requestedWardrobeTarget.value = null;
  sheetStandaloneIllust.value = false;
  sheetStandaloneVoice.value = false;
  sheetStandaloneMemory.value = false;
  sheetStandaloneOrbit.value = false;
  sheetStandaloneWriter.value = false;
  globalTab.value = tab;
  detailStack.value = [];
}

// ------------------------------------------------------------ detail ---

export type Detail = { kind: 'card'; avatar: string } | { kind: 'preset'; name: string } | { kind: 'world'; name: string } | { kind: 'theme'; name: string }
  | { kind: 'persona'; id: string } | { kind: 'persona-avatar-rotation'; id: string } | { kind: 'character-avatar-rotation'; id: string; name: string }
  | { kind: 'persona-new'; forCard?: string; forChat?: string };
interface DetailEntry {
  d: Detail;
  back: string;
  closeSheetOnBack?: boolean;
  onBack?: () => void;
}

/** A stack, so card → preset → card can go back step by step. Cleared when switching tabs. */
export const detailStack = signal<DetailEntry[]>([]);
export function currentDetail(): DetailEntry | null {
  const st = detailStack.value;
  return st[st.length - 1] ?? null;
}

/**
 * `back` names where 「‹」 returns to, e.g. the tab name or the previous detail title.
 * 若从全局管理弹窗外部（如角色书架或今日选卡）直接点进详情，自动拉起弹窗，点返回时原路收起。
 */
export function openDetail(d: Detail, back: string, focus?: string, onBack?: () => void): void {
  clearWorkbenchRequests();
  focusSection.value = focus ?? null;
  let closeSheetOnBack = false;
  if (shellActive.value || sheetOpen.value) {
    if (!sheetOpen.value) {
      beforeSheet();
      sheetOpen.value = true;
      closeSheetOnBack = detailStack.value.length === 0;
    }
  } else {
    openInDock('global');
  }
  detailStack.value = [...detailStack.value, { d, back, closeSheetOnBack, onBack }];
}

/**
 * 一块的标题是要滚到的那一块，而且它在刚打开的详情页里（data-stn-detail）：滚过去、闪一下；收起的那块先展开（onHit）。
 * 聊天工具箱里同名的「正则」「脚本」不算，免得旁边那栏也跟着跳。
 */
export function useFocusSection(title: string, ref: { current: HTMLElement | null }, onHit?: () => void): void {
  const want = focusSection.value;
  useEffect(() => {
    if (want !== title || !ref.current?.closest('[data-stn-detail]')) return;
    focusSection.value = null;
    onHit?.();
    // 等展开、排好版再滚
    setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      el.classList.add('stn-flash');
      setTimeout(() => el.classList.remove('stn-flash'), 1800);
    }, 120);
  }, [want]);
}

export function goBack(): void {
  focusSection.value = null;
  const cur = detailStack.value;
  const popped = cur[cur.length - 1];
  const next = cur.slice(0, -1);
  detailStack.value = next;
  if (next.length === 0 && popped?.closeSheetOnBack) {
    sheetOpen.value = false;
  }
  popped?.onBack?.();
}
