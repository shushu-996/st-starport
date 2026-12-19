import { MenuHead, MenuOpt } from '../MenuOption';
export { MenuHead, MenuOpt } from '../MenuOption';
import { SearchField } from '../SearchField';
import { ApiSearch } from './ApiV5Parts';
/**
 * 角色档案：每一项写现在用的是什么、谁在用（全局 / 本卡专用 / …），点框在原地改。
 * 规则见 dev/角色档案重做-spec.md；读写本卡专用走 tools/env/setup.ts。
 */
import type { ComponentChildren } from 'preact';
import { signal } from '@preact/signals';
import { matchSearch } from '../../core/text';
import { CardLocalNav, CardPickerField, useCardLocalHost } from './CardLocalNav';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { isPhone } from '../Menu';
import { APP_NAME, confirmBox, ctx, loaded, settings, toast, type Any } from '../../st/st';
import { confirmedWorldImport } from '../../tools/worldImport';
import { apiLabel, archiveVersion, setPrimaryWorld, currentPresetName, formatWorldBookCountText, getWorldBookCounts, presetApi, presetNames, thumbnailUrl, worldNames, type CardInfo } from '../../tools/cards/cards';
import { currentModel, modelLabel, modelsApply, sameModel, SOURCE_LABEL, stModelList, type ModelChoice } from '../../tools/model';
import { attachBook, attachedBooks, bookOwners, cardUses, detachBook, globalRegex, globalValue, makeGlobal, ownBooks, presetModel, profileOf, setCardItem, setCardUse, setGlobal, setGlobalModel, worldFacts } from '../../tools/env/setup';
import { decodeWardrobeSnapKey, encodeWardrobeSnapKey } from '../../core/ecosystem';
import { unnamedRegex } from '../../core/setup';
import {
  currentApiStationId,
  ecosystemTick,
  readApiSwitcherStations,
  readLukerDedicatedPersonas,
  wardrobeAvailable,
  wardrobeMetaOf,
} from '../../tools/ecosystem';
import { buildEnvReport } from '../../tools/env/env';
import { working } from '../../st/busy';
import { bindPersona, boundPersonas, personaTick, unbindPersona, watchPersonas } from './parts';
import { createPersona, lockChatPersona, markManualChatPersonaChoice, personaDesc, personaIds, personaLabel, personaName, personaThumb, personaTitle, switchUserAvatarSafely } from '../../st/personas';
import { shortSaveName } from '../../shell/recent';
import { GLOBAL_TAB_LABELS, openDetail, openGlobal, openStarPortPreset, openStarPortWardrobe, openStarPortWorldbook, pickPersona, useFocusSection, type Detail } from '../views';
import { openStarPortApiSettings, openStarPortRegex } from './scope';
export { pickPersona };
import { Toggle } from '../common';

// --------------------------------------------------------------- bits ---

export type PillKind = 'global' | 'card' | 'chat' | 'preset' | 'persona';
const PILL_TEXT: Record<PillKind, string> = { global: '全局', card: '本卡专用', chat: '本存档专用', preset: '本预设专用', persona: '本人设专用' };

/** 谁在用这一项：灰色「全局」，其余蓝色带图标。 */
export function Pill({ kind, img }: { kind: PillKind; img?: string }) {
  const icon = kind === 'chat' ? <i class="fa-solid fa-message" aria-hidden="true" />
    : kind === 'preset' ? <i class="fa-solid fa-sliders" aria-hidden="true" />
      : (kind === 'card' || kind === 'persona') && img ? <img class="stn-pill-av" src={img} alt="" /> : null;
  return <span data-stn-part="badge" class={`stn-pill ${kind === 'global' ? 'stn-pill-g' : 'stn-pill-c'}`}>{icon}{PILL_TEXT[kind]}</span>;
}


export interface Opt { key: string; title: string; sub?: string; /** 选项右边的小东西（比如美化的色块） */ trail?: ComponentChildren; /** 分组：和上一个不同时，前面加一个小标题 */ group?: string; lead?: string; /** lead 是横图（背景）：长方形，不是圆头像 */ wideLead?: boolean; selected?: boolean; disabled?: boolean; onPick: () => void }

const cardPickRows: Record<string, [string, string]> = {
  '用户人设': ['我的人设', 'user'], '对话预设': ['预设', 'sliders'], '对话模型': ['模型', 'microchip'],
  '衣柜快照': ['衣柜快照', 'camera'], 'API 站点': ['API 站点', 'globe'], '生图画风': ['画风', 'image'],
  '角色配音': ['音色', 'microphone'], '界面美化': ['主题', 'wand-magic-sparkles'], '背景': ['聊天背景', 'layer-group'],
  '龙血模板': ['龙血模板', 'table'], '龙血推进': ['剧情推进', 'timeline'],
};

/**
 * 一行：左边小字名字，右边整行是框（全名换行、标签在右、箭头图标）。点框弹出选择框：
 * 电脑上盖在下面的内容上；手机上从底部弹出（点外面关掉）。选项多（超过 8 个）时上面有搜索框。
 * 选择框里：top（「全局」和「让所有卡都用」，都是关于全局的，放最上面不用往下翻）→ head（「卡名专用」小标题）+ options → bottom（去面板的按钮）。
 */
export function PickRow({ k, title, placeholder, value, sub, lead, pill, thumb, disabled, busy, open, onToggle, onClose, above, top, head, options, bottom, cls }: {
  k: string; title?: string; placeholder?: string; value: ComponentChildren; sub?: string; lead?: string; pill?: ComponentChildren; thumb?: string; disabled?: boolean;
  /** 正在换：箭头换成转圈，框不变淡（变淡 + 还是旧的值，看着像卡住了） */
  busy?: boolean;
  open: boolean; onToggle: () => void; onClose: () => void;
  above?: ComponentChildren; top?: ComponentChildren; head?: string; options?: Opt[]; bottom?: ComponentChildren;
  cls?: string;
}) {
  const nav = useContext(CardLocalNav);
  const picker = useContext(CardPickerField);
  const direct = picker?.field === k;
  const opened = useRef(false);
  // 目录直达也由原选择器负责初始化范围、写入与关闭；不模拟 DOM 点击。
  useLayoutEffect(() => {
    if (!direct) { opened.current = false; return; }
    if (open) opened.current = true;
    else if (opened.current) { opened.current = false; picker.onBack(); }
    else if (!busy && !disabled) onToggle();
  }, [direct, open, busy, disabled]);
  if (picker && !direct) return null;
  if (direct && !open && (busy || disabled)) return <p class="stn-muted">{busy ? '正在切换…' : '当前无法切换此项。'}</p>;
  const compact = nav && cardPickRows[k];
  return (
    <Popup title={title ?? k} placeholder={placeholder} open={open} onClose={onClose} above={above} top={top} head={head} options={options} bottom={bottom} cls={cls} inline={direct}>
      {direct ? null : compact ? (
        <button type="button" class="stn-pick-row" data-pick-key={k} disabled={disabled || busy} aria-busy={busy || undefined} aria-expanded={open} aria-haspopup="listbox" onClick={onToggle}>
          <i class={`fa-solid fa-${compact[1]} stn-pick-icon`} aria-hidden="true" />
          <span class="stn-pick-k">{compact[0]}</span>
          {lead && <img class="stn-pick-lead" src={lead} alt="" />}
          <span class="stn-pick-v" title={sub}>{value}</span>
          {thumb && <img class="stn-pick-thumb" src={thumb} alt="" />}
          {busy ? <span class="stn-spin stn-pick-ar" role="status" aria-label="正在换" /> : <i class="fa-solid fa-chevron-right stn-pick-ar" aria-hidden="true" />}
        </button>
      ) : <div class="stn-pick-row" data-pick-key={k}>
        <span class="stn-pick-k">{k}</span>
        <button type="button" class={`stn-pick-box ${open ? 'open' : ''}`} disabled={disabled || busy} aria-busy={busy || undefined} aria-expanded={open} aria-haspopup="listbox" onClick={onToggle}>
          {lead && <img class="stn-pick-lead" src={lead} alt="" />}
          <span class="stn-pick-v">{value}{sub && <small>{sub}</small>}</span>
          {pill}
          {thumb && <img class="stn-pick-thumb" src={thumb} alt="" />}
          {busy ? <span class="stn-spin stn-pick-ar" role="status" aria-label="正在换" />
            : !disabled && <i class={`fa-solid ${open ? 'fa-chevron-up' : 'fa-chevron-down'} stn-pick-ar`} aria-hidden="true" />}
        </button>
      </div>}
    </Popup>
  );
}

/** 点一个按钮（children）弹出的选择框，PickRow、「＋ 附加世界书」、首页的排序和筛选共用。 */
export function Popup({ title, placeholder, open, onClose, above, top, head, options, bottom, wide, cls, fixed, inline, children }: {
  title: string; placeholder?: string; open: boolean; onClose: () => void;
  /** 标题下面、不跟着列表滚动的一块（比如人设的「本卡 | 本存档」） */
  above?: ComponentChildren;
  top?: ComponentChildren; head?: string; options?: Opt[]; bottom?: ComponentChildren;
  /** 选择框和按钮左边对齐（PickRow 里是和框对齐） */
  wide?: boolean;
  /** 外层再加的 class（各处自己定选择框在电脑上的位置和宽度） */
  cls?: string;
  /** 电脑上按屏幕位置贴着按钮弹出：按钮在会滚动、会裁切的框里（比如角色表）时用，不然选择框会被框裁掉。外面一滚动就关掉 */
  fixed?: boolean;
  inline?: boolean;
  children: ComponentChildren;
}) {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const host = useCardLocalHost();
  useEffect(() => {
    if (!open) { setQ(''); return; }
    if (inline) return;
    // 电脑上选择框往下展开，按钮在面板底部时会被面板挡住一截：把面板滚到能看全
    if (!host && !isPhone() && !fixed) sheetRef.current?.scrollIntoView({ block: 'nearest' });
    const scroll = (e: Event) => { if (!sheetRef.current?.contains(e.target as Node)) onClose(); };
    if (fixed && !isPhone()) window.addEventListener('scroll', scroll, true);
    // 手机上点外面是点到遮罩上，遮罩自己会关（这里再关，那一下点击会落到下面的按钮上）
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!host && !isPhone() && !ref.current?.contains(t) && !sheetRef.current?.contains(t)) onClose(); };
    // Esc 只关这个选择框，不要连带关掉外面的全局工具箱或酒馆面板
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc, true); window.removeEventListener('scroll', scroll, true); };
  }, [open]);
  // fixed：贴着按钮左下角；下面放不下就放到按钮上面。全局工具箱的窗口带 transform，fixed 是相对窗口算的：先放上去，量一下差多少再挪
  useLayoutEffect(() => {
    const m = sheetRef.current, b = ref.current?.getBoundingClientRect();
    if (!open || !fixed || !m || !b || isPhone()) return;
    const h = m.offsetHeight;
    const top = window.innerHeight - b.bottom < h + 12 && b.top > window.innerHeight - b.bottom ? b.top - 4 - h : b.bottom + 4;
    Object.assign(m.style, { position: 'fixed', top: `${top}px`, left: `${b.left}px`, right: 'auto', width: '320px' });
    const r = m.getBoundingClientRect();
    m.style.top = `${top + (top - r.top)}px`;
    m.style.left = `${b.left + (b.left - r.left)}px`;
  }, [open]);
  // 手机上从底部弹出：放到页面最外层（工具箱面板里的 fixed 会被面板裁掉）
  const sheet = (node: ComponentChildren) => !inline && (host || isPhone())
    ? createPortal(<div class="stn-scope stn-menu-portal">{node}</div>, host ?? document.body) : node;
  const list = (options ?? []).filter((o) => matchSearch(q, o.title, o.sub));
  return (
    <div class={`stn-pick ${inline ? 'stm-picker-inline' : ''} ${open ? 'open' : ''} ${wide ? 'wide' : ''} ${cls ?? ''}`} ref={ref}>
      {children}
      {open && sheet(<>
        {!inline && <div data-stn-part="overlay" class="stn-menu-scrim" onClick={onClose} />}
        <div data-stn-part="menu" data-stn-dialog={inline ? undefined : 'choice'} class="stn-menu" role="listbox" aria-label={title} ref={sheetRef}>
          {!inline && <div class="stn-menu-title">{title}<button data-stn-part="icon" type="button" class="stn-iconbtn" aria-label="关闭" onClick={onClose}><i class="fa-solid fa-xmark" /></button></div>}
          {above}
          {(options?.length ?? 0) > 8 && <ApiSearch placeholder={placeholder ?? `搜${title}名字`} value={q} onChange={setQ} />}
          <div class="stn-menu-scroll">
            {!q.trim() && top}
            {head && <>{!q.trim() && top && <MenuLine />}<MenuHead>{head}</MenuHead></>}
            {list.map((o, i) => [o.group && o.group !== list[i - 1]?.group && <MenuHead key={`g:${o.group}`}>{o.group}</MenuHead>, <MenuOpt key={o.key} title={o.title} sub={o.sub} lead={o.lead} wideLead={o.wideLead} trail={o.trail} selected={o.selected} disabled={o.disabled} onPick={o.onPick} />])}
            {q.trim() && !list.length && <div class="stn-menu-empty">没有找到「{q.trim()}」</div>}
            {!q.trim() && bottom}
          </div>
        </div>
      </>)}
    </div>
  );
}

const MenuLine = () => <div class="stn-menu-line" />;
/** 菜单里的一个动作（不是选项）：左边灰色图标。 */
export function MenuAct({ icon, title, sub, onPick }: { icon: string; title: string; sub?: string; onPick: () => void }) {
  return (
    <button type="button" class="stn-menu-opt stn-menu-all" onClick={onPick}>
      <span class="stn-menu-tick"><i class={`fa-solid ${icon}`} aria-hidden="true" /></span>
      <span class="stn-menu-t">{title}{sub && <small>{sub}</small>}</span>
    </button>
  );
}
const MenuAll = ({ name, onPick }: { name: string; onPick: () => void }) => <MenuAct icon="fa-arrow-right" title={`让所有卡都用「${name}」`} sub="没设本卡专用的卡也会换成它" onPick={onPick} />;
/** 菜单底部的按钮。`inside`：在工具箱里打开详情（结尾 ›），否则去酒馆面板（结尾 ↗）。 */
export function MenuFoot({ label, onClick, inside }: { label: string; onClick: () => void; inside?: boolean }) {
  return <div class="stn-menu-foot"><button type="button" class="stn-btn stn-btn-small" onClick={onClick}><span class="stn-menu-foot-t">{label}</span> <i class={`fa-solid ${inside ? 'fa-chevron-right' : 'fa-arrow-up-right-from-square'}`} aria-hidden="true" /></button></div>;
}

/** 分区右上角的面板快捷入口。 */
export function PanelBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" class="stn-btn stn-btn-small" onClick={(e) => { e.stopPropagation(); onClick(); }}>{label} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /></button>;
}

/**
 * 角色档案的一块：标题行（标题、收起时的摘要、面板按钮、箭头），点标题那一行在原地展开 / 收起。
 * 常用的几块（预设和模型、世界书、人设）默认展开，其余默认收起。
 */
export function FoldSection({ title, summary, tone, action, defaultOpen = false, want, children }: {
  title: string; summary?: string; tone?: 'ok' | 'warn' | 'dim'; action?: ComponentChildren; defaultOpen?: boolean;
  /** 变成 true 时展开这一块、滚到它（顶栏点人设头像时，聊天工具箱里的「用户人设」） */
  want?: boolean;
  children?: ComponentChildren;
}) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  useFocusSection(title, ref, () => setOpen(true));
  useEffect(() => { if (want) { setOpen(true); ref.current?.scrollIntoView({ block: 'start' }); } }, [want]);
  const can = !!children;
  return (
    <section ref={ref} data-stn-part="card" class="stn-card-section stn-setup stn-fold">
      <div data-stn-part="fold-trigger" class={`stn-fold-head ${can ? 'can' : ''}`} role={can ? 'button' : undefined} tabIndex={can ? 0 : undefined} aria-expanded={can ? open : undefined}
        onClick={() => can && setOpen(!open)} onKeyDown={(e) => { if (can && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(!open); } }}>
        <h3 class="stn-card-section-title">{title}</h3>
        <span class={`stn-fold-sum ${tone ?? ''}`}>{open && can ? '' : summary}</span>
        {action && <span class="stn-setup-acts">{action}</span>}
        {can && <i class={`fa-solid ${open ? 'fa-chevron-up' : 'fa-chevron-down'} stn-pick-ar`} aria-hidden="true" />}
      </div>
      {open && can && <div class="stn-fold-body">{children}</div>}
    </section>
  );
}

/**
 * 列表里的一条：名字（全名）、原因小字；右边按钮（移除）、开关（开 = 启用），最右边是编辑（各行的笔对齐）。
 * 能开关的用开关表示状态，和全局工具箱的列表一样。以前用「停用 / 启用」按钮，按钮上写的是点了会怎样，
 * 玩家会把它当成现在的状态看反。不能开关的（不在这里管的）停用时名字是灰的。
 */
export function UseRow({ name, on, sub, action, onToggle, onEdit }: {
  name: string; on: boolean; sub?: string;
  /** 普通按钮，比如「移除」 */
  action?: { label: string; onClick: () => void };
  onToggle?: (on: boolean) => void;
  onEdit?: () => void;
}) {
  return (
    <div class={`stn-use ${on ? 'on' : ''}`}>
      <span class="stn-use-n">{name}{sub && <small>{sub}</small>}</span>
      {action && <button type="button" class="stn-btn stn-btn-small stn-use-act" onClick={action.onClick}>{action.label}</button>}
      {onToggle && <Toggle checked={on} onChange={onToggle} title={`${on ? '停用' : '启用'}「${name}」`} />}
      {onEdit && <button data-stn-part="icon" type="button" class="stn-iconbtn stn-use-edit" title={`编辑「${name}」`} aria-label={`编辑「${name}」`} onClick={onEdit}><i class="fa-solid fa-pen" /></button>}
    </div>
  );
}
/** 列表里一段的小标题：来源、数量、一句说明（不能收起）。 */
export const GroupHead = ({ title, count, unit = '条', note }: { title: string; count?: number; unit?: string; note?: string }) => {
  const small = [count !== undefined ? `${count} ${unit}` : '', note ?? ''].filter(Boolean).join(' · ');
  return <div class="stn-group-head"><span>{title}</span>{small && <small>{small}</small>}</div>;
};
/** 一段里出了问题（没允许运行）：一句话 + 去改的按钮。 */
const GroupIssue = ({ text, button, onClick }: { text: string; button?: string; onClick?: () => void }) => (
  <div class="stn-group-issue"><span>{text}</span>{button && onClick && <button type="button" class="stn-btn stn-btn-small" onClick={onClick}>{button}</button>}</div>
);

/** 同一时间只开一个选择框。 */
function useOpen(): [string | null, (k: string) => void, () => void] {
  const [open, set] = useState<string | null>(null);
  return [open, (k) => set(open === k ? null : k), () => set(null)];
}

/** 「让所有卡都用」：改完弹提示，能撤销。 */
function allCards(info: CardInfo, key: string, label: string): void {
  const undo = makeGlobal(info.avatar, info.name, key);
  toast('success', `所有卡都用「${label}」了。点这里撤销。`, APP_NAME, { onclick: () => { void undo(); }, timeOut: 8000 });
}

// ------------------------------------------------------ 预设和模型 ---

export function PresetModelSection({ info, bare, primaryOnly }: { info: CardInfo; bare?: boolean; primaryOnly?: boolean }) {
  const nav = useContext(CardLocalNav);
  void archiveVersion.value;
  void ecosystemTick.value;
  const [open, toggle, close] = useOpen();
  // 刚选的值：换好之前就显示它（框里还写着旧的，看着像没点上）
  const [pending, setPending] = useState<{ k: 'preset' | 'model' | 'apiStation'; value: string; sub?: string } | null>(null);
  const p = profileOf(info.avatar);
  const live = info.isCurrent;
  // 换卡时自动换、提示里点「换回」也算：正在聊的这张卡，那一行一样转圈
  const presetBusy = pending?.k === 'preset' || (live && working.value.has('preset'));
  const modelBusy = pending?.k === 'model' || (live && working.value.has('model'));
  const stationBusy = pending?.k === 'apiStation';
  const busy = presetBusy || modelBusy || stationBusy;
  const api = presetApi();
  const names = presetNames();
  const own = p?.preset && p.preset.api === api ? p.preset.name : undefined;
  const preset = live ? currentPresetName() : own ?? String(globalValue('preset') ?? '');
  const globalPreset = String(globalValue('preset') ?? '');
  const run = async (next: NonNullable<typeof pending>, f: () => Promise<void>) => { close(); setPending(next); try { await f(); } finally { setPending(null); } };
  // 每次打开都回到全局快切。编辑未打开的角色档案时仍只改那张卡。
  const [binding, setBinding] = useState(false);
  const cardOnly = !live || binding;
  const openChoice = (key: 'preset' | 'model' | 'apiStation') => { setBinding(false); toggle(key); };
  const scopeTabs = (bound?: string, presetOnly = false) => live && <div class="stn-menu-scope">
    <div data-stn-part="segments" class="stn-tabs" role="tablist" aria-label="切换范围">
      <button type="button" role="tab" aria-selected={!binding} class={!binding ? 'active' : ''} onClick={() => setBinding(false)}>切换全局</button>
      <button type="button" role="tab" aria-selected={binding} class={binding ? 'active' : ''} onClick={() => setBinding(true)}>绑定本卡</button>
    </div>
    <small>{binding ? '选中后只绑定「' + info.name + '」，不改全局。'
      : presetOnly ? '当前预设有专用模型，切换全局会保留预设绑定。'
      : bound ? '本卡仍优先使用「' + bound + '」。可在「绑定本卡」中解绑。'
      : '选中后切换所有跟随全局的角色卡。'}</small>
  </div>;
  const pickModel = (m: ModelChoice) => run({ k: 'model', value: m.model, sub: SOURCE_LABEL[m.source] ?? m.source }, () => cardOnly ? setCardItem(info.avatar, info.name, 'model', m) : setGlobalModel(m));

  // API 快切站点列表（装了 st-api-switcher 且存了站点时显示）
  const openPreset = () => nav ? nav.onOpen({ kind: 'preset', name: preset }) : openStarPortPreset(preset, { asSheet: true });
  const openApi = () => nav ? nav.onOpen({ kind: 'models' }) : openStarPortApiSettings();
  const stations = readApiSwitcherStations();
  const ownStationId = p?.apiStation;
  const liveStationId = currentApiStationId();
  const globalStationId = String(globalValue('apiStation') ?? liveStationId);
  const shownStationId = live ? liveStationId || ownStationId || '' : ownStationId || globalStationId;
  const shownStation = stations.find((s) => s.id === shownStationId);
  const globalStation = stations.find((s) => s.id === globalStationId);

  // 模型：本卡专用 > 预设专用模型 > 全局
  const fromPreset = presetModel(preset) ?? undefined;
  const model: ModelChoice | null = live ? currentModel() : p?.model ?? fromPreset ?? (globalValue('model') as ModelChoice | null);
  const modelKind: PillKind = p?.model ? 'card' : fromPreset && sameModel(fromPreset, model) ? 'preset' : 'global';
  const globalModel = globalValue('model') as ModelChoice | null;
  const choice = cardOnly ? p?.model ?? model : globalModel ?? model;
  const cardImg = thumbnailUrl(info.avatar);

  const inner = (
    <>
      <PickRow k="对话预设" value={pending?.k === 'preset' ? pending.value : preset || '没有预设'} pill={<Pill kind={own ? 'card' : 'global'} img={cardImg} />} disabled={busy} busy={presetBusy} open={open === 'preset'} onToggle={() => openChoice('preset')} onClose={close}
        above={scopeTabs(own && names.includes(own) ? own : undefined)}
        top={cardOnly && <>
          <MenuOpt title={p?.preset ? '解除本卡绑定，跟随全局' : '跟随全局'} sub={`和其他卡一样：${globalPreset || '—'}`} selected={!own} onPick={() => run({ k: 'preset', value: globalPreset }, () => setCardItem(info.avatar, info.name, 'preset', null))} />
          {live && own && own === currentPresetName() && <MenuAll name={own} onPick={() => { close(); allCards(info, 'preset', own); }} />}
        </>}
        head={cardOnly ? info.name + '专用预设' : '全局预设'}
        options={names.map((n) => ({ key: n, title: n, selected: (cardOnly ? own : globalPreset) === n, onPick: () => run({ k: 'preset', value: n }, () => cardOnly ? setCardItem(info.avatar, info.name, 'preset', n) : setGlobal('preset', n)) }))}
        bottom={<>
          {preset && names.includes(preset) && <MenuFoot inside label={nav ? '生成参数' : `「${preset}」的详情`} onClick={() => { close(); if (nav) nav.onOpen({ kind: 'preset', name: preset, tab: 'params' }); else { openGlobal('presets', { asSheet: true }); openDetail({ kind: 'preset', name: preset }, GLOBAL_TAB_LABELS.presets); } }} />}
          <MenuFoot inside label="预设工作台" onClick={() => { close(); openPreset(); }} />
        </>} />
      {!primaryOnly && p?.preset && p.preset.api === api && !names.includes(p.preset.name) && <div class="stn-pick-hint warn">这张卡专用的「{p.preset.name}」已经删掉了，现在用全局的。</div>}
      {!primaryOnly && p?.preset && p.preset.api !== api && <div class="stn-pick-hint warn">这张卡专用的「{p.preset.name}」是「{apiLabel(p.preset.api)}」的预设，现在用的是「{apiLabel(api)}」，所以没换。</div>}

      {!primaryOnly && stations.length > 0 && (
        <PickRow
          k="API 站点"
          value={pending?.k === 'apiStation' ? pending.value : shownStation ? shownStation.name : '跟随当前连接'}
          sub={pending?.k === 'apiStation' ? pending.sub : shownStation?.model || undefined}
          pill={<Pill kind={ownStationId ? 'card' : 'global'} img={cardImg} />}
          disabled={busy}
          busy={stationBusy}
          open={open === 'apiStation'}
          onToggle={() => openChoice('apiStation')}
          above={scopeTabs(stations.find(s => s.id === ownStationId)?.name ?? ownStationId)}
          onClose={close}
          top={cardOnly && <MenuOpt title={ownStationId ? "解除本卡绑定，跟随全局" : "跟随全局"} sub={globalStation ? `和其他卡一样：${globalStation.name}` : '不随换卡自动切换 API 站点'} selected={!ownStationId} onPick={() => run({ k: 'apiStation', value: globalStation?.name ?? '全局连接' }, () => setCardItem(info.avatar, info.name, 'apiStation', null))} />}
          head={cardOnly ? info.name + '专用 API 站点' : '全局 API 站点'}
          options={stations.map((st) => ({
            key: st.id,
            title: `${st.favorite ? '★ ' : ''}${st.name}`,
            sub: [st.model, st.url].filter(Boolean).join(' · '),
            group: st.group || undefined,
            selected: (cardOnly ? ownStationId : globalStationId) === st.id,
            onPick: () => run({ k: 'apiStation', value: st.name, sub: st.model }, () => cardOnly ? setCardItem(info.avatar, info.name, 'apiStation', st.id) : setGlobal('apiStation', st.id)),
          }))}
          bottom={<MenuFoot inside label="API 连接设置" onClick={() => { close(); openApi(); }} />}
        />
      )}

      {modelsApply() && (
        <PickRow k="对话模型" value={pending?.k === 'model' ? pending.value : model ? model.model : 'API 未连接'}
          sub={pending?.k === 'model' ? pending.sub : model ? (SOURCE_LABEL[model.source] ?? model.source) : undefined}
          pill={model ? <Pill kind={modelKind} img={cardImg} /> : undefined} disabled={busy || (live && !model)} busy={modelBusy} open={open === 'model'} onToggle={() => openChoice('model')} onClose={close}
          above={scopeTabs(p?.model?.model, modelKind === 'preset')}
          top={cardOnly && <>
            <MenuOpt title={p?.model ? "解除本卡绑定" : "不绑定本卡"} sub={fromPreset ? "跟随预设：" + modelLabel(fromPreset) : `跟随全局：${globalModel ? modelLabel(globalModel) : '—'}`} selected={!p?.model} onPick={() => run({ k: 'model', value: globalModel?.model ?? '', sub: globalModel ? SOURCE_LABEL[globalModel.source] ?? globalModel.source : undefined }, () => setCardItem(info.avatar, info.name, 'model', null))} />
            {live && p?.model && sameModel(p.model, currentModel()) && <MenuAll name={modelLabel(p.model)} onPick={() => { close(); allCards(info, 'model', modelLabel(p.model!)); }} />}
          </>}
          head={cardOnly ? info.name + '专用模型' : '全局模型'}
          options={stModelList(choice?.source ?? '').map((o) => ({ key: o.id, title: o.label, selected: (cardOnly ? p?.model : globalModel)?.model === o.id,
            onPick: () => pickModel({ source: choice!.source, model: o.id }) }))}
          bottom={<>
            <MenuHead>列表里没有，手动填写</MenuHead>
            <ModelForm key={cardOnly ? 'card' : 'global'} initial={choice ?? undefined} onUse={pickModel} />
            <MenuFoot inside label="API 连接设置" onClick={() => { close(); openApi(); }} />
          </>} />
      )}
      {!primaryOnly && modelsApply() && live && !model && <div class="stn-pick-hint">连上 API 后才能选模型。</div>}
    </>
  );

  if (bare) return inner;
  return (
    <FoldSection title="预设和模型" summary={preset || '没有预设'} defaultOpen action={<>
      <PanelBtn label="预设工作台" onClick={openPreset} />
      <PanelBtn label="API 设置" onClick={openApi} />
    </>}>
      {inner}
    </FoldSection>
  );
}

/** 模型没有列表可选：选服务、填模型名。 */
export function ModelForm({ initial, onUse }: { initial?: ModelChoice; onUse: (m: ModelChoice) => void }) {
  const [source, setSource] = useState(initial?.source ?? 'openrouter');
  const [name, setName] = useState(initial?.model ?? '');
  const sources = Object.keys(SOURCE_LABEL);
  const ok = name.trim().length > 0;
  return (
    <div class="stn-menu-form">
      <select class="text_pole stn-select" value={source} onChange={(e) => setSource((e.currentTarget as HTMLSelectElement).value)}>
        {!sources.includes(source) && <option value={source}>{source}</option>}
        {sources.map((s) => <option key={s} value={s}>{SOURCE_LABEL[s]}</option>)}
      </select>
      <input class="text_pole stn-input" placeholder="模型名，和「API 设置」里的一样" value={name} onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && ok) onUse({ source, model: name.trim() }); }} />
      <button type="button" class="stn-btn stn-btn-small stn-btn-primary" disabled={!ok} onClick={() => onUse({ source, model: name.trim() })}>用这个</button>
    </div>
  );
}

// ----------------------------------------------------------- 人设 ---

export function PersonaSetupSection({ info, bare, primaryOnly }: { info: CardInfo; bare?: boolean; primaryOnly?: boolean }) {
  const nav = useContext(CardLocalNav);
  void personaTick.value;
  useEffect(watchPersonas, []);
  const [open, toggle, close] = useOpen();
  const want = !nav && pickPersona.value && info.isCurrent;
  const c = ctx();
  const pu = c.powerUserSettings ?? {};
  const all = personaIds();
  const bound = boundPersonas(info.avatar);
  const def = String(pu.default_persona ?? '');
  const live = info.isCurrent;
  const cur = live ? String(loaded.personas?.user_avatar ?? '') : bound[0] ?? def;
  // 这段聊天锁定的人设（酒馆的「锁定到这个聊天」）：比本卡专用、全局都优先
  const locked = live ? String(c.chatMetadata?.persona ?? '') : '';
  const kind: PillKind = locked && locked === cur ? 'chat' : bound.length ? 'card' : 'global';
  // 本卡的人设：这张卡没锁定的聊天用它
  const cardLevel = bound[0] ?? def;
  const chatId = live ? String(c.getCurrentChatId?.() ?? '') : '';
  const chatName = chatId ? shortSaveName(chatId, info.name) : '';
  // 菜单改的是哪一层：打开时这段聊天锁定了就先显示「本存档」
  const [scope, setScope] = useState<'card' | 'chat'>('card');
  const openMenu = () => { if (open !== 'p') setScope(locked ? 'chat' : 'card'); toggle('p'); };
  // 等这一块展开、滚到位，再打开选择框（选择框按那一行的位置摆）
  useEffect(() => {
    if (!want) return;
    const t = setTimeout(() => { pickPersona.value = false; if (open !== 'p') openMenu(); }, 300);
    return () => clearTimeout(t);
  }, [want]);
  const use = async (id: string | null) => {
    close();
    const before = bound.slice();
    const was = String(loaded.personas?.user_avatar ?? '');
    // 选「全局」= 解开这张卡绑的人设；选一个 = 绑上它（酒馆没开「一张卡连多个人设」时会换掉原来的）
    if (id) bindPersona(id, info.avatar); else for (const b of before) unbindPersona(b, info.avatar);
    const to = id ?? def;
    // 这段聊天锁定了人设：只改本卡，眼前这段聊天不换；未锁定时换上本卡人设，但不触发酒馆自动锁死本存档
    if (live && !locked && to && to !== was) {
      markManualChatPersonaChoice(to);
      await switchUserAvatarSafely(to);
    }
    personaTick.value++;
    if (before.length && !before.includes(id ?? '')) {
      toast('success', id ? `已把「${info.name}」的人设换成「${personaName(id)}」。点这里撤销。` : `「${info.name}」的人设改回全局了。点这里撤销。`, APP_NAME, {
        timeOut: 8000,
        onclick: async () => { if (id) unbindPersona(id, info.avatar); for (const b of before) bindPersona(b, info.avatar); if (live && !locked && was) { markManualChatPersonaChoice(was); await switchUserAvatarSafely(was); } personaTick.value++; },
      });
    }
  };
  const lock = async (id: string | null) => {
    close();
    try { await lockChatPersona(id, cardLevel); } catch (e) { toast('error', `没能换人设。请再试一次。（${(e as Error).message}）`); }
    personaTick.value++;
  };
  // 复制现在这个人设：给这张卡用（绑上）或只给这段聊天用（锁定），然后打开新人设的页面改
  const copyFor = async (src: string, where: 'card' | 'chat') => {
    close();
    const to = where === 'card' ? `${personaName(src)} · ${info.name}` : `${personaName(src)} 副本`;
    try {
      const id = await createPersona({ name: to, description: personaDesc(src), from: src });
      if (where === 'card') {
        bindPersona(id, info.avatar);
        if (live && !locked) await switchUserAvatarSafely(id);
        toast('success', locked ? `已复制成「${to}」，这张卡的其他聊天用它。` : `已复制成「${to}」，「${info.name}」现在用它。`);
      } else {
        await lockChatPersona(id);
        toast('success', `已复制成「${to}」，这段聊天现在用它。`);
      }
      personaTick.value++;
      if (nav) nav.onOpen({ kind: 'personas', id });
      else { openGlobal('personas', { asSheet: true }); openDetail({ kind: 'persona', id }, GLOBAL_TAB_LABELS.personas); }
    } catch (e) { toast('error', `没能复制人设。请再试一次。（${(e as Error).message}）`); }
  };
  const wardrobe = (id?: string) => {
    close();
    if (nav) nav.onOpen({ kind: 'personas', id });
    else if (id) openStarPortWardrobe(id);
    else openGlobal('personas', { asSheet: true });
  };
  const newFor = (d: Detail) => {
    close();
    if (nav && d.kind === 'persona-new') nav.onOpen(d);
    else if (nav && d.kind === 'persona') nav.onOpen({ kind: 'personas', id: d.id });
    else { openGlobal('personas', { asSheet: true }); openDetail(d, GLOBAL_TAB_LABELS.personas); }
  };
  // 编辑现在这个人设：打开全局工具箱里它的页面（不用先换成正在用的；不常用的设置在那页的「高级设置 ↗」里）
  const edit = () => { close(); if (cur) newFor({ kind: 'persona', id: cur }); else wardrobe(); };
  const chatScope = live && scope === 'chat';
  const makeDefault = (id: string) => {
    close();
    const prevDef = def;
    const before = bound.slice();
    pu.default_persona = id;
    for (const b of before) unbindPersona(b, info.avatar);
    c.saveSettingsDebounced();
    personaTick.value++;
    toast('success', `所有卡都用「${personaName(id)}」了。点这里撤销。`, APP_NAME, {
      onclick: () => { pu.default_persona = prevDef; for (const b of before) bindPersona(b, info.avatar); c.saveSettingsDebounced(); personaTick.value++; }, timeOut: 8000,
    });
  };
  const hasWardrobe = wardrobeAvailable();
  const wMeta = cur ? wardrobeMetaOf(cur) : null;
  const cardProf = profileOf(info.avatar);
  const parsedSnap = decodeWardrobeSnapKey(cardProf?.wardrobeSnap);
  const boundSnap = parsedSnap && parsedSnap.avatarId === cur ? wMeta?.presets.find((x) => x.id === parsedSnap.presetId) : undefined;
  const activeSnap = wMeta?.presets.find((x) => x.id === wMeta.activePresetId);
  const rawChar = (c.characters ?? []).find((x: Any) => x?.avatar === info.avatar);
  const lukerDedicated = readLukerDedicatedPersonas(rawChar);

  const inner = (
    <>
      <PickRow k="用户人设" value={cur ? personaName(cur) : '没有人设'} sub={cur ? personaTitle(cur) || undefined : undefined} lead={cur ? personaThumb(cur) : undefined}
        pill={<Pill kind={kind} img={thumbnailUrl(info.avatar)} />} open={open === 'p'} onToggle={openMenu} onClose={close}
        above={live && <div class="stn-menu-scope">
          <div data-stn-part="segments" class="stn-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={!chatScope} class={chatScope ? '' : 'active'} onClick={() => setScope('card')}>本卡</button>
            <button type="button" role="tab" aria-selected={chatScope} class={chatScope ? 'active' : ''} onClick={() => setScope('chat')}>本存档</button>
          </div>
          <small>{chatScope ? `只改现在这段聊天「${chatName}」。这张卡的其他聊天和新聊天，还用本卡的人设。` : locked ? '这张卡的其他聊天都用它，以后新开的也是。' : '这张卡的所有聊天都用它，以后新开的也是。'}</small>
        </div>}
        top={chatScope
          ? <MenuOpt title="跟着本卡" sub={cardLevel ? `现在是：${personaLabel(cardLevel)}` : undefined} selected={!locked} onPick={() => { void lock(null); }} />
          : <>
            <MenuOpt title="全局" lead={def ? personaThumb(def) : undefined} sub={def ? `和其他卡一样：${personaLabel(def)}` : '酒馆里还没设默认人设，会沿用上次用的'} selected={!bound.length} onPick={() => { void use(null); }} />
            {bound.length === 1 && <MenuAll name={personaName(bound[0])} onPick={() => makeDefault(bound[0])} />}
          </>}
        head={chatScope ? '本存档专用' : `${info.name}专用`}
        options={all.map((id) => {
          const meta = wardrobeMetaOf(id);
          const groupTag = meta?.groups?.[0];
          return chatScope
            ? { key: id, title: personaName(id), sub: [personaTitle(id), meta?.durationText].filter(Boolean).join(' · ') || undefined, group: groupTag, lead: personaThumb(id), selected: locked === id, onPick: () => { void lock(id); } }
            : { key: id, title: personaName(id), sub: [personaTitle(id), meta?.durationText].filter(Boolean).join(' · ') || undefined, group: groupTag, lead: personaThumb(id), selected: bound.includes(id), onPick: () => { void use(id); } };
        })}
        bottom={<>
          <MenuLine />
          {nav && (!chatScope || chatId) && <MenuAct icon="fa-plus" title="新建人设" onPick={() => newFor(chatScope ? { kind: 'persona-new', forChat: chatId } : { kind: 'persona-new', forCard: info.avatar })} />}
          {nav && cur && <MenuAct icon="fa-pen" title="编辑人设" onPick={edit} />}
          {nav && cur && <MenuAct icon="fa-images" title="人设头像轮换" onPick={() => { close(); nav.onOpen({ kind: 'persona-avatar-rotation', id: cur }); }} />}
          {!nav && hasWardrobe && <MenuAct icon="fa-shirt" title="打开内置人设衣柜（分组 / 快照 / 详情）" onPick={() => { close(); openGlobal('personas', { asSheet: true }); }} />}
          {cur && <MenuAct icon="fa-copy" title={chatScope ? `复制「${personaName(cur)}」给本存档用` : `复制「${personaName(cur)}」给「${info.name}」用`} sub={`在原来的基础上改，不影响「${personaName(cur)}」`} onPick={() => { void copyFor(cur, chatScope ? 'chat' : 'card'); }} />}
          <MenuFoot inside label="人设衣柜管理" onClick={() => wardrobe()} />
        </>} />
      {!primaryOnly && cur && wMeta && wMeta.presets.length > 0 && (
        <PickRow
          k="衣柜快照"
          value={boundSnap ? boundSnap.name : activeSnap ? activeSnap.name : '保持当前状态'}
          pill={<Pill kind={boundSnap ? 'card' : 'global'} img={thumbnailUrl(info.avatar)} />}
          open={open === 'snap'}
          onToggle={() => toggle('snap')}
          onClose={close}
          top={<MenuOpt title="不限定快照（保持人设当前状态）" selected={!boundSnap} onPick={() => { close(); void setCardItem(info.avatar, info.name, 'wardrobeSnap', null); }} />}
          head={`进「${info.name}」时自动套用「${personaName(cur)}」的哪套状态快照`}
          options={wMeta.presets.map((pr) => ({
            key: pr.id,
            title: pr.name,
            sub: pr.lorebook ? `关联世界书：${pr.lorebook}` : undefined,
            selected: boundSnap?.id === pr.id,
            onPick: () => { close(); void setCardItem(info.avatar, info.name, 'wardrobeSnap', encodeWardrobeSnapKey(cur, pr.id)); },
          }))}
          bottom={<MenuFoot inside label="打开人设衣柜管理快照" onClick={() => { wardrobe(cur); }} />}
        />
      )}
      {!primaryOnly && lukerDedicated.length > 0 && (
        <div class="stn-pick-hint">Luker 卡内自带专属人设：{lukerDedicated.map((d) => d.name).join('、')}。</div>
      )}
      {!primaryOnly && locked && (
        <div class="stn-pick-hint">
          本存档已锁定为「{personaName(locked)}」 · <button type="button" class="stn-linkbtn" onClick={() => { void lock(null); }}>解除锁定</button>
        </div>
      )}
    </>
  );

  if (bare) return inner;
  return (
    <FoldSection title="用户人设" summary={cur ? personaLabel(cur) : '没有人设'} defaultOpen want={want} action={<>
      {hasWardrobe && <PanelBtn label="人设衣柜" onClick={() => wardrobe()} />}
      <PanelBtn label="编辑人设" onClick={edit} />
    </>}>
      {inner}
    </FoldSection>
  );
}

// --------------------------------------------------------- 世界书 ---

function worldSetup(info: CardInfo) {
  const avatar = info.avatar;
  const live = info.isCurrent;
  const set = profileOf(avatar)?.worlds ?? {};
  const facts = worldFacts(avatar);
  const owners = bookOwners(avatar);
  const attached = attachedBooks(avatar);
  const known = worldNames();
  // 世界书列表还没读到时不筛（不然全都当成删掉了）
  const exists = (w: string) => !known.length || known.includes(w);
  // 全局的：真正的全局 + 这张卡单独设过的（停用了的也列出来）；这张卡自己的书在上面两组里，不重复
  const globals = [...new Set([...facts.global, ...Object.keys(set)])].filter((w) => exists(w) && !facts.mine.has(w)).sort((a, b) => a.localeCompare(b, 'zh'));
  const report = live ? buildEnvReport() : null;
  const chat = report ? report.items.filter((i) => i.scope === 'chat' && i.kind === 'worldbook').map((i) => i.name) : [];
  const persona = report ? report.items.filter((i) => i.scope === 'persona' && i.kind === 'worldbook').map((i) => i.name) : [];
  const onCount = (info.world.state === 'ok' ? 1 : 0) + attached.filter(exists).length + globals.filter((w) => cardUses(avatar, `w:${w}`)).length + chat.length + persona.length;
  return { avatar, set, facts, owners, attached, known, exists, globals, chat, persona, onCount };
}

export function cardWorldCount(info: CardInfo): number {
  return worldSetup(info).onCount;
}

export function WorldSetupSection({ info, openWorld, cardBook, defaultOpen }: { info: CardInfo; openWorld: (name: string) => void; cardBook: ComponentChildren; defaultOpen?: boolean }) {
  const nav = useContext(CardLocalNav);
  void archiveVersion.value;
  const [picker, setPicker] = useState<'primary' | 'extra' | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const importing = useRef<'primary' | 'extra'>('primary');
  const { avatar, set, facts, owners, attached, known, exists, globals, chat, persona, onCount } = worldSetup(info);
  const primary = info.world.name;
  const changePrimary = async (name: string) => {
    if (busy || primary === name) return;
    const promote = name && attached.includes(name);
    const note = '保留世界书文件和卡内原稿。' + (promote ? '选中的书将从附加列表移到主世界书。' : '')
      + (primary && facts.global.has(primary) ? '原书仍可能通过全局设置启用。' : '');
    if ((primary || promote) && !await confirmBox(name ? '更换主世界书？' : '解绑主世界书？',
      name ? '将「' + info.name + '」的主世界书' + (primary ? '从「' + primary + '」改为' : '设为') + '「' + name + '」。'
        : '解除「' + info.name + '」与「' + primary + '」的主绑定。', note, name ? '确认换绑' : '确认解绑')) return;
    setBusy(true);
    try { await setPrimaryWorld(avatar, primary, name); } finally { setBusy(false); }
  };
  const detach = (w: string) => {
    detachBook(avatar, w);
    toast('success', `已从「${info.name}」移除世界书「${w}」。点这里撤销。`, APP_NAME, { onclick: () => { if (!ownBooks(avatar).has(w)) attachBook(avatar, w); }, timeOut: 8000 });
  };
  const bind = (name: string, kind: 'primary' | 'extra') => {
    setPicker(null);
    if (kind === 'primary') void changePrimary(name);
    else if (!ownBooks(avatar).has(name) && !facts.global.has(name)) attachBook(avatar, name);
    else toast('warning', '这本世界书已经绑定或全局启用。', APP_NAME);
  };
  const options = (kind: 'primary' | 'extra'): Opt[] => !picker || picker !== kind ? [] :
    [...known].sort((a, b) => a.localeCompare(b, 'zh')).map(w => {
      const sub = w === primary ? '当前主世界书' : attached.includes(w) ? (kind === 'primary' ? '移为主世界书' : '已附加')
        : facts.global.has(w) ? '全局启用' : undefined;
      return { key:w, title:w, sub, selected:w === primary, disabled:w === primary || (kind === 'extra' && !!sub), onPick:() => bind(w, kind) };
    });
  const importAndBind = async (file: File, kind: 'primary' | 'extra') => {
    try {
      const name = await confirmedWorldImport(file, loaded.worldInfo?.importWorldInfo);
      if (name) bind(name, kind);
    } catch (err) { toast('error', String(err), APP_NAME); }
  };
  const bookPicker = (kind: 'primary' | 'extra') => {
    const main = kind === 'primary';
    const label = main ? (primary ? '换绑' : '绑定主世界书') : '添加附加世界书';
    return <Popup title={main ? '选择主世界书' : label} placeholder="搜索世界书" open={picker === kind}
      onClose={() => setPicker(null)} wide options={options(kind)}
      bottom={<>
        {known.length ? <MenuLine /> : <div class="stn-menu-empty">还没有世界书。</div>}
        <MenuAct icon="fa-plus" title="从文件导入并绑定" onPick={() => { importing.current = kind; setPicker(null); fileRef.current?.click(); }} />
      </>}>
      <div class="stn-btn-row stn-use-add">
        <button type="button" class="stn-btn stn-btn-small" disabled={busy || info.shallow} aria-expanded={picker === kind} onClick={() => setPicker(picker === kind ? null : kind)}>
          <i class={'fa-solid ' + (main && primary ? 'fa-arrows-rotate' : 'fa-plus')} aria-hidden="true" /> {label}
        </button>
        {main && primary && <button type="button" class="stn-btn stn-btn-small" disabled={busy || info.shallow} onClick={() => void changePrimary('')}>解绑</button>}
      </div>
    </Popup>;
  };
  const guess = info.world.state === 'none' ? known.find(w => (w === info.name || w === info.world.importName)
    && !attached.includes(w) && !owners.get(w)) : undefined;
  const preferredCardBook =
    (info.world.state === 'ok' && info.world.name) ||
    attached.find(exists) ||
    chat[0] ||
    persona[0] ||
    globals.find((w) => cardUses(avatar, `w:${w}`)) ||
    undefined;
  return (
    <FoldSection title="世界书" summary={onCount ? `${onCount} 本启用` : '没有'} defaultOpen={defaultOpen ?? (info.world.state === 'missing' || info.world.state === 'unbound')} action={<>
      <PanelBtn label="工作台" onClick={() => nav ? nav.onOpen({ kind: 'world', name: preferredCardBook }) : openStarPortWorldbook(preferredCardBook, { asSheet: true })} />
    </>}>
      <div class="stn-use-group">
        <GroupHead title="主世界书" note={primary ? undefined : '未绑定'} />
        {primary && <UseRow name={primary} on={info.world.state === 'ok'}
          sub={info.world.state === 'ok' ? formatWorldBookCountText(getWorldBookCounts(primary), info.world.embedded) : '找不到这本书，可以换绑或解绑'}
          onEdit={info.world.state === 'ok' ? () => openWorld(primary) : undefined} />}
        {guess && <div class="stn-use-guess"><span>发现同名世界书「{guess}」</span>
          <button type="button" disabled={busy || info.shallow} class="stn-btn stn-btn-small" onClick={() => void changePrimary(guess)}>设为主书</button></div>}
        {bookPicker('primary')}
        {cardBook}
      </div>
      <div class="stn-use-group">
        <GroupHead title="附加世界书" count={attached.length} unit="本" />
        {attached.map((w) => {
          const ok = exists(w);
          const sub = ok ? formatWorldBookCountText(getWorldBookCounts(w)) : '这本已经不在了';
          return <UseRow key={w} name={w} on={ok} sub={sub} action={{ label: '移除', onClick: () => detach(w) }} onEdit={ok ? () => openWorld(w) : undefined} />;
        })}
        {bookPicker('extra')}
      </div>
      {globals.length > 0 && <div class="stn-use-group">
        <GroupHead title="全局" count={globals.length} unit="本" note="所有卡共用" />
        {globals.map((w) => {
          const key = `w:${w}`;
          const on = !!cardUses(avatar, key);
          const owner = owners.get(w);
          const reasonSub = owner ? (on ? `角色卡「${owner}」的书，这张卡也启用` : `角色卡「${owner}」的书，进别的卡自动停用`)
            : w in set ? (set[w] ? '只在这张卡启用' : '只在这张卡停用') : undefined;
          const countSub = formatWorldBookCountText(getWorldBookCounts(w));
          const sub = [countSub, reasonSub].filter(Boolean).join(' · ') || undefined;
          return <UseRow key={`g${w}`} name={w} on={on} sub={sub} onToggle={(v) => { void setCardUse(avatar, info.name, key, v); }} onEdit={() => openWorld(w)} />;
        })}
      </div>}
      {chat.length > 0 && <div class="stn-use-group"><GroupHead title="这个存档的" />{chat.map((w) => <UseRow key={`c${w}`} name={w} on sub={formatWorldBookCountText(getWorldBookCounts(w))} onEdit={() => openWorld(w)} />)}</div>}
      {persona.length > 0 && <div class="stn-use-group"><GroupHead title={`人设「${personaName(String(loaded.personas?.user_avatar ?? ''))}」的`} />{persona.map((w) => <UseRow key={`p${w}`} name={w} on sub={formatWorldBookCountText(getWorldBookCounts(w))} onEdit={() => openWorld(w)} />)}</div>}
      <input ref={fileRef} type="file" accept=".json,.png,application/json,image/png" style={{ display: 'none' }} onChange={(e) => {
        const input = e.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (file) void importAndBind(file, importing.current);
      }} />
    </FoldSection>
  );
}

// ----------------------------------------------------------- 正则 ---

export function RegexSetupSection({ info, openScoped }: { info: CardInfo; openScoped: () => void }) {
  const nav = useContext(CardLocalNav);
  const editRule = (scope: 'character' | 'global' | 'preset', id: string) =>
    nav ? nav.onOpen({ kind: 'regex', scope, id }) : openStarPortRegex(scope, id);
  void archiveVersion.value;
  const [q, setQ] = useState('');
  const avatar = info.avatar;
  const p = profileOf(avatar);
  const live = info.isCurrent;
  const report = live ? buildEnvReport() : null;
  const cardItem = report?.items.find((i) => i.id === 'rx:c');
  const presetItem = report?.items.find((i) => i.id === 'rx:p');
  const card: Any[] = (live ? [] : (ctx().characters ?? []).find((c: Any) => c.avatar === avatar)?.data?.extensions?.regex_scripts) ?? [];
  const preset = currentPresetName();
  const match = (n: string) => matchSearch(q, n);
  const allowed = live ? !!cardItem?.enabled : info.regex.allowed;
  const presetAllowed = !!presetItem?.enabled;
  const cardRows = live ? (cardItem?.subItems ?? []).map((s) => ({ key: s.id, name: s.name, on: s.enabled, toggle: s.toggle }))
    : card.map((r, i) => ({ key: String(r.id ?? i), name: unnamedRegex(r.scriptName), on: !r.disabled, toggle: undefined }));
  const presetRows = (presetItem?.subItems ?? []).map((s) => ({ key: s.id, name: s.name, on: s.enabled, toggle: s.toggle }));
  const globRows = globalRegex().map((r: Any) => {
    const id = String(r.id);
    const key = `r:${id}`;
    const on = !!cardUses(avatar, key);
    const sub = p?.regex && id in p.regex ? (on ? '只在这张卡启用' : '只在这张卡停用') : !on ? '所有卡都停用' : undefined;
    return { id, key, name: unnamedRegex(r.scriptName), on, sub };
  });
  const total = cardRows.filter((r) => r.on && allowed).length + globRows.filter((r) => r.on).length + presetRows.filter((r) => r.on && presetAllowed).length;
  const count = cardRows.length + globRows.length + presetRows.length;
  // 卡和预设里的正则：开关改在卡 / 预设里（和酒馆一样）；没允许运行时不能开关
  const flip = (r: { toggle?: (v: boolean) => unknown }, ok: boolean) => (r.toggle && ok ? (v: boolean) => { void r.toggle!(v); } : undefined);
  return (
    <FoldSection title="正则" summary={count ? `${total} 条启用` : '没有'} tone={count ? undefined : 'dim'} action={<PanelBtn label="正则面板" onClick={openScoped} />}>
      {count > 0 && <>
        {count > 8 && <SearchField class="text_pole stn-input stn-search" placeholder="搜正则名字" value={q} onSearch={setQ} />}
        {cardRows.length > 0 && <div class="stn-use-group">
          <GroupHead title="角色卡里的" count={cardRows.length} />
          {!allowed && <GroupIssue text="酒馆还没允许这张卡的正则运行" button={live ? '允许运行' : undefined} onClick={() => { void cardItem?.toggle?.(true); }} />}
          {cardRows.filter((r) => match(r.name)).map((r) => (
            <UseRow key={`c${r.key}`} name={r.name} on={r.on && allowed} onToggle={flip(r, allowed)} onEdit={live ? () => editRule('character', r.key) : undefined} />
          ))}
        </div>}
        {globRows.length > 0 && <div class="stn-use-group">
          <GroupHead title="全局" count={globRows.length} note="所有卡共用" />
          {globRows.filter((r) => match(r.name)).map((r) => (
            <UseRow key={`g${r.id}`} name={r.name} on={r.on} sub={r.sub} onEdit={() => editRule('global', r.id)}
              onToggle={(v) => { void setCardUse(avatar, info.name, r.key, v); }} />
          ))}
        </div>}
        {presetRows.length > 0 && <div class="stn-use-group">
          <GroupHead title={`预设「${preset}」里的`} count={presetRows.length} note="改了会存进预设" />
          {!presetAllowed && <GroupIssue text={`酒馆还没允许预设「${preset}」的正则运行`} button="允许运行" onClick={() => { void presetItem?.toggle?.(true); }} />}
          {presetRows.filter((r) => match(r.name)).map((r) => (
            <UseRow key={`p${r.key}`} name={r.name} on={r.on && presetAllowed} onToggle={flip(r, presetAllowed)} onEdit={() => editRule('preset', r.key)} />
          ))}
        </div>}
      </>}
    </FoldSection>
  );
}
