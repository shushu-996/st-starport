import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { buildSent, type SentItem, type SentView } from '../core/sentItems';
import { captures, currentChat, flowFocus, previewBusy, previewNextPrompt, type Capture } from '../tools/flow/capture';
import { fmtMoney, sideCost } from '../core/usage';
import { currentStack, openCurrent, backCurrent, openCardLocal, replaceCurrent, type UsageDetail } from './current/navigation';
import { CurrentLine } from './current/Line';
import { useFloors } from './FlowChat';
import './current/dataViews.css';
import { ctx, toast } from '../st/st';
import { paperStats } from '../look/paperLayout';
import { paperProfile } from '../look/paperLayout';
import { timestampsOn, setTimestampsOn, birdOn, costOn, floorOn, setBirdOn, setCostOn, setFloorOn, setTimerOn, setTokensOn, timerOn, tokensOn, usageTick } from '../tools/flow/usage';
import { isPhone } from './Menu';
import { jumpToChatFloor } from '../tools/perfEngine';
import { closePanel } from './Panel';
import { lookShown } from '../look/look';
import { Banner, Big, WholeChatGroup, WholeChatPage, ContextSection, ContextZoom, OutputSection, RoundCostSection, TimeSection, UnitToggle, bannerFor, cacheBreak, previousCapture, roundTitle, showPct, vsLast, timingOf, sec, useReplyTokens, floorsOf, pctText } from './FlowRound';
import { USAGE_COPY as U } from './copy';
import { SentItemPage, SentList, wiInfo, PART_NAME, PART_COLOR } from './FlowSent';

/** 「第 23 楼（AI 回复）」：这一轮写的是哪一楼、谁写的 */
function floorText(c: Capture): string {
  if (c.genType === 'preview') return '下一轮（预览，未发送）';
  const who: Record<string, string> = { swipe: 'AI 回复 · 重新生成', regenerate: 'AI 回复 · 重新生成', continue: 'AI 回复 · 继续', impersonate: '用户 · AI 代写' };
  return `${c.targetFloor != null ? `第 ${c.targetFloor} 楼` : '新的一楼'}（${who[c.genType] ?? 'AI 回复'}）`;
}

/** 发给 AI 的时间：今天写「今天 02:10」，别的日子写「11-27 02:10」 */
function sentAt(t: Date): string {
  const p2 = (n: number) => String(n).padStart(2, '0');
  const hm = `${p2(t.getHours())}:${p2(t.getMinutes())}`;
  return new Date().toDateString() === t.toDateString() ? `今天 ${hm}` : `${p2(t.getMonth() + 1)}-${p2(t.getDate())} ${hm}`;
}

/** 这一轮输入的总 Token：接口给的准数，没有就用估算 */
const inputOf = (c: Capture): number => c.usage?.input || c.result.totalTokens;

export function PreviewButton({ onDone, row }: { onDone: () => void; row?: boolean }) {
  return (
    <button
      type="button"
      class={row ? 'stm-current-line' : 'stn-btn'}
      disabled={previewBusy.value}
      title="把下一轮要发给 AI 的内容先拼出来看看，不会真的发送，不花钱，也不改动聊天"
      onClick={async () => {
        const ok = await previewNextPrompt();
        if (ok) onDone();
        else toast('warning', '没能预览。请先打开一个角色，并使用 Chat Completion。');
      }}
    >
      {row ? <>
        <i class="fa-solid fa-book-open" aria-hidden="true" />
        <span class="stm-current-label">{previewBusy.value ? '正在预览…' : '预览下一轮输入'}
          <small>只拼好内容，不会发给模型。</small>
        </span>
        <i class="fa-solid fa-chevron-right" aria-hidden="true" />
      </> : previewBusy.value ? '正在预览…' : '预览下一轮'}
    </button>
  );
}
import { CheckRow, Chip } from './common';
import { saveSingleBlob } from '../st/saveFile';
import { roundReport } from '../tools/flow/roundReport';

// ------------------------------------------------- 花费、在聊天里显示 ---

/**
 * 消息里的哪个位置：一个小示意图（头像 + 几行字），要说的那个位置用主文字色，其余用弱色。
 * avatar：电脑上头像下面 / 手机上名字下面；bottom：正文底下。
 */
function PlaceIcon({ at, phone }: { at: 'avatar' | 'bottom'; phone: boolean }) {
  const on = 'currentColor';
  const off = 'color-mix(in srgb, currentColor 20%, transparent)';
  return (
    <svg class="stn-show-place" viewBox="0 0 28 20" aria-hidden="true">
      <circle cx="5" cy="5" r="4" fill={off} />
      {phone
        ? <rect x="11" y="6" width="9" height="2.4" rx="1.2" fill={at === 'avatar' ? on : off} />
        : <rect x="1.5" y="11" width="7" height="2.4" rx="1.2" fill={at === 'avatar' ? on : off} />}
      <rect x="11" y={phone ? 10.5 : 2} width="16" height="2.4" rx="1.2" fill={off} />
      <rect x="11" y={phone ? 14 : 7} width="12" height="2.4" rx="1.2" fill={off} />
      <rect x="11" y={phone ? 17.5 : 12} width={phone ? 0 : 16} height="2.4" rx="1.2" fill={off} />
      {at === 'bottom' && <rect x="11" y={phone ? 17.5 : 16.5} width="11" height="2.4" rx="1.2" fill={on} />}
    </svg>
  );
}

/** 一行开关：左边勾选框和名字，右边是它在聊天里长什么样。前面写「例：」，不然会被当成这段聊天的真实数字。 */
function ShowRow({ label, sample, checked, onChange }: { label: string; sample: ComponentChildren; checked: boolean; onChange: (v: boolean) => void }) {
  return <CheckRow label={<span class="stn-show-row"><span>{label}</span><small>例：{sample}</small></span>} checked={checked} onChange={onChange} />;
}

/**
 * 在聊天里显示：放在最上面，平时收起来，右边写着现在开了哪些。
 * 点开后按位置分两组，每组标题前一个小示意图标出位置；每行右边是它在聊天里的样子。
 */
export function ShowInChat({ expanded }: { expanded?: boolean }) {
  void usageTick.value;
  const phone = isPhone();
  // 别人做的美化：每一楼用的是酒馆自带的用时和 tokens（写法也是酒馆的），不显示花费
  const journal = paperStats.value;
  const ours = lookShown();
  const floor = floorOn(), timer = timerOn(), tokens = tokensOn(), cost = costOn(), bird = birdOn();
  const on = [floor && U.showFloor, journal && timestampsOn() && '发送时间', timer && U.showTimer, tokens && U.showTokens, cost && U.showCost, bird && U.showBird].filter(Boolean) as string[];
  return (
    <details class="stn-sec stn-show" open={expanded}>
      <summary class="stn-sec-h">
        <b>{U.showTitle}</b>
        <span class="stn-show-sum">{on.length ? on.join(' · ') : U.showNone}</span>
        <i class="fa-solid fa-chevron-down stn-show-ar" aria-hidden="true" />
      </summary>
      <div class="stn-show-body">
      <div class="stn-show-block">
      <div class="stn-show-group"><PlaceIcon at="avatar" phone={phone} />{journal ? (paperProfile.value.floorLabel || '消息信息栏') : U.showUnderAvatar(phone || ours)}</div>
      <div class="stn-show-list">
        <ShowRow label={U.showFloor} sample={journal ? '第 23 楼' : '#23'} checked={floor} onChange={setFloorOn} />
        {journal && <ShowRow label="发送时间" sample="19:39" checked={timestampsOn()} onChange={setTimestampsOn} />}
        <ShowRow label={U.showTimer} sample={journal || ours ? '54 秒' : '54.2s'} checked={timer} onChange={setTimerOn} />
        <ShowRow label={U.showTokens} sample={journal ? '949 Token' : ours ? '949 tokens' : '949t'} checked={tokens} onChange={setTokensOn} />
        <ShowRow label={U.showCost} sample="$0.21" checked={cost} onChange={setCostOn} />
      </div>
      {journal ? <p class="stn-show-note">此处的显示设置由纸张主题共用，保留酒馆原有设置。没有记录用量时显示估算值，前面带「约」。</p> : !ours && <p class="stn-show-note">{U.showOthersLook}</p>}
      </div>
      <div class="stn-show-block">
      <div class="stn-show-group"><PlaceIcon at="bottom" phone={phone} />{U.showBottom}</div>
      <div class="stn-show-list">
        <ShowRow label={U.showBird} sample={<><i class="fa-solid fa-compass stn-show-crow" />写完了 · 54 秒 · $0.21</>} checked={bird} onChange={setBirdOn} />
      </div>
      </div>
      </div>
    </details>
  );
}

const numberText = (value: number) => Math.round(value).toLocaleString('en-US');
type OpenUsage = (view: UsageDetail['view'], item?: string, anchor?: HTMLElement) => void;

type InputSession = {
  source: string | null;
  expanded: Set<string>;
  returnKey?: string;
  listScroll?: number;
};
const inputSessions = new WeakMap<UsageDetail, InputSession>();
function inputSession(page?: UsageDetail): InputSession | undefined {
  if (!page || (page.view!=='input' && page.view!=='order')) return;
  let found=inputSessions.get(page);
  if (!found) inputSessions.set(page,found={source:null,expanded:new Set()});
  return found;
}

function restoreInputRow(root: HTMLElement | null, state?: InputSession) {
  if (!root || state?.returnKey===undefined) return;
  const row=Array.from(root.querySelectorAll<HTMLElement>('[data-flow-item]')).find(el=>el.dataset.flowItem===state.returnKey);
  const scroll=root.closest<HTMLElement>('.stn-body');
  if (row && scroll && state.listScroll!==undefined) {
    scroll.scrollTop=state.listScroll;
    const box=row.getBoundingClientRect(), view=scroll.getBoundingClientRect();
    if (box.top<view.top) scroll.scrollTop+=box.top-view.top-6;
    else if (box.bottom>view.bottom) scroll.scrollTop+=box.bottom-view.bottom+6;
  }
  if (row) row.focus({preventScroll:true});
  state.returnKey=undefined;
  state.listScroll=undefined;
}

function ItemPager({rows, item, go}:{rows:SentItem[];item:SentItem;go:(key:string)=>void}) {
  const i=rows.findIndex(row=>row.key===item.key);
  if (i<0) return null;
  return <nav class="stm-data-item-pager" aria-label="浏览此组输入">
    <button type="button" class="stn-btn stn-btn-small" disabled={i===0} onClick={()=>go(rows[i-1]!.key)}>↑ 上一条</button>
    <small aria-live="polite">{i+1} / {rows.length}</small>
    <button type="button" class="stn-btn stn-btn-small" disabled={i===rows.length-1} onClick={()=>go(rows[i+1]!.key)}>↓ 下一条</button>
  </nav>;
}

/** 首屏只放这一次模型请求。插件后台用量仍在花费明细中单独列出。 */
function RoundExport({ cap }: { cap: Capture }) {
  const [open, setOpen] = useState(false);
  const [include, setInclude] = useState(false);
  if (!open) return <CurrentLine icon="file-export" label="导出本轮诊断" value="本地预览" onClick={()=>setOpen(true)} />;
  const floor = ctx().chat?.[cap.targetFloor ?? -1];
  const text = roundReport(cap, include, floor && !floor.is_user && !floor.is_system ? floor.mes : undefined);
  return <div class="stn-field">
    <CheckRow label="附带提示词、世界书标题和当前楼层正文" checked={include} onChange={setInclude}
      detail="默认只含统计与消息顺序。正文会遮盖常见凭据和链接，仍可能含隐私，请检查后再分享。" />
    <textarea class="text_pole" style={{width:'100%',boxSizing:'border-box'}} aria-label="本轮诊断预览" rows={9} readOnly value={text} />
    <div class="stn-row">
      <button type="button" class="stn-btn" onClick={()=>setOpen(false)}>收起</button>
      <button data-stn-intent="export" type="button" class="stn-btn" onClick={async()=>{
        try { await saveSingleBlob(new Blob([text],{type:'text/plain;charset=utf-8'}), 'starport-round-' + cap.id + '.txt', 'txt'); }
        catch(err) { toast('error', '导出失败 · ' + err); }
      }}>导出文本</button>
    </div>
  </div>;
}

function RoundSummary({ cap, rounds, select, open }: {
  cap: Capture; rounds: Capture[]; select: (id: number) => void; open: OpenUsage;
}) {
  const u = cap.usage;
  const preview = cap.genType === 'preview';
  const reply = useReplyTokens(cap);
  const input = inputOf(cap);
  const output = !preview && u && (u.output || u.wait != null) ? reply?.out : undefined;
  const total = input + (output ?? 0);
  const time = u && timingOf(u);
  const canBill = !!u?.input || !!Object.keys(u?.side ?? {}).length;
  const charge = u?.cost == null ? null : fmtMoney(u.cost + (sideCost(u.side) ?? 0));
  const approximate = !u?.input || (output != null && !u?.output);
  const label = output == null ? '仅输入' : `输入 ${numberText(input)}　输出 ${numberText(output)}`;
  const full = floorsOf(cap).unsent.other.length > 0;
  return <div class="stm-current-box">
    <label class="stm-data-select">
      <i class="fa-regular fa-comment" aria-hidden="true" />
      <span>本轮用量</span>
      <select aria-label="查看轮次" value={cap.id} onChange={e => select(Number(e.currentTarget.value))}>
        {rounds.filter(c => c.genType !== 'quiet' || c.id === cap.id).map(c =>
          <option key={c.id} value={c.id}>{roundTitle(c)}</option>)}
      </select>
      <i class="fa-solid fa-chevron-down" aria-hidden="true" />
    </label>
    <div class="stm-data-hero">
      <div>
        <strong>{approximate && '约 '}{numberText(total)} <small>tokens</small></strong>
        {!preview && canBill && <button type="button" class="stm-data-link" aria-label="花费明细"
          onClick={() => open('cost')}>{charge ?? '花费明细'} <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>}
      </div>
      <small>{preview ? '预览 · 未发送' : label}</small>
      {output != null && total > 0 && <div class="stm-data-meter" role="img" aria-label={label}>
        <i style={{ flexGrow: input }} /><i style={{ flexGrow: output }} />
      </div>}
    </div>
    <CurrentLine icon="paper-plane" label="发给模型的内容" value={`${u?.input ? '' : '约 '}${numberText(input)} tokens`} onClick={() => open('input')} />
    <RoundExport key={cap.id} cap={cap} />
    {full && <button type="button" class="stm-data-warning" onClick={() => open('input')}>上下文已满，查看没发送的楼层</button>}
    {!preview && <>
      <CurrentLine icon="comment-dots" label="模型回复" value={output == null ? (u ? '未记录' : '待生成') : `${u?.output ? '' : '约 '}${numberText(output)} tokens`} onClick={() => open('output')} />
      <CurrentLine icon="clock-rotate-left" label="等待与生成时间" value={time ? sec(time.total) : u ? '未记录' : '待生成'} onClick={() => open('time')} />
    </>}
  </div>;
}

/** 真实聊天楼层：预览、已删除的楼层不显示入口；定位失败不要把人带离详情。 */
function ReadFloor({ floor }: { floor?: number | null }) {
  if (floor == null || floor < 0 || !ctx().chat?.[floor]) return null;
  const chat = currentChat.value;
  const locate = async () => {
    const from = currentStack.peek();
    if (chat !== currentChat.peek()) return;
    const found = await jumpToChatFloor(floor).catch(() => false);
    if (from !== currentStack.peek() || chat !== currentChat.peek()) return;
    if (!found) toast('warning', '未能定位到第 ' + floor + ' 楼。');
    else if (isPhone()) closePanel();
  };
  return <CurrentLine icon="book-open" label="阅读这一楼" value={'第 ' + floor + ' 楼'} onClick={() => void locate()} />;
}

function ChatUsage() {
  const floors = useFloors();
  const [metric, setMetric] = useState<'input' | 'cost' | 'time'>('input');
  const canShow = floors.some(f => metric === 'input' ? f.input > 0 : metric === 'cost' ? f.cost != null : !!f.timing);
  return <div class="stm-data stn-flow">
    <div data-stn-part="segments" class="stm-data-seg" role="tablist" aria-label="趋势类型">
      {([['input', '输入 Token'], ['cost', '花费'], ['time', '耗时']] as const).map(([key, title]) =>
        <button type="button" role="tab" key={key} aria-selected={metric === key} onClick={() => setMetric(key)}>{title}</button>)}
    </div>
    <WholeChatGroup />
    {canShow && floors.length > 1
      ? <WholeChatPage metric={metric} />
      : <p class="stm-data-note">{!canShow ? '还没有这项记录。' : '有两楼以上的记录后，就能对比趋势。'}</p>}
  </div>;
}

function InputUsage({ cap, sent, open, session }: { cap: Capture; sent: SentView; open: OpenUsage; session: InputSession }) {
  const [source, setSource] = useState<string | null>(session.source);
  const changeSource=(part:string|null)=>{session.source=part;setSource(part)};
  const sources = new Map<keyof typeof PART_NAME, number>();
  for (const item of sent.items) sources.set(item.part, (sources.get(item.part) ?? 0) + item.tokens);
  return <div class="stm-data stn-flow">
    {cap.genType === 'preview' && <p class="stm-data-note">这是预览，不发送给模型。世界书只显示合并后的内容。</p>}
    <ContextSection cap={cap} v={sent} />
    {!!cap.usage?.input && <p class="stm-data-note">输入总数来自接口回报。下方各项按本地内容占比估算。</p>}
    <div class="stm-current-section"><b>按来源查看</b></div>
    <div class="stm-current-box">
      {Array.from(sources, ([part, tokens]) => {
        const active = source === part;
        const rows = sent.items.filter(item => item.part === part);
        return <div key={part} class="stm-data-source">
          <button type="button" class="stm-current-line" aria-expanded={rows.length>1?active:undefined}
            data-flow-item={rows.length===1?rows[0]?.key:undefined}
            onClick={e => rows.length === 1 ? open('item', rows[0].key,e.currentTarget) : changeSource(active ? null : part)}>
            <span class="stm-data-dot" style={{ background: PART_COLOR[part] }} />
            <span class="stm-current-label">{PART_NAME[part]}</span>
            <span class="stm-current-value">{showPct.value ? pctText(tokens, sent.total) : numberText(tokens) + ' tokens'}</span>
            <i class={'fa-solid fa-chevron-' + (active ? 'down' : 'right')} aria-hidden="true" />
          </button>
          {active && rows.map(row => <button key={row.key} type="button" class="stm-current-line stm-data-sub"
            data-flow-item={row.key} onClick={e => open('item', row.key,e.currentTarget)}><span class="stm-current-label">{row.label}</span>
            <span class="stm-current-value">{showPct.value ? pctText(row.tokens, sent.total) : numberText(row.tokens) + ' t'}</span>
            <i class="fa-solid fa-chevron-right" aria-hidden="true" /></button>)}
        </div>;
      })}
      <CurrentLine icon="layer-group" label="查看实际发送顺序" onClick={() => open('order')} />
    </div>
  </div>;
}

export function FlowView({ detail }: { detail?: UsageDetail } = {}) {
  void usageTick.value;
  const chatId = currentChat.value;
  const list = captures.value.filter(c => c.chatId === chatId);
  // 进入预设/世界书编辑器会卸载用量页。回来后也沿用原先选的那轮。
  const [selection, setSelection] = useState<{ chat: string; id: number } | null>(() =>
    detail?.round == null ? null : { chat: detail.chat, id: detail.round });
  const select = (id: number) => setSelection({ chat: chatId, id });
  const focus = flowFocus.value;
  useLayoutEffect(() => {
    if (focus == null) return;
    const hit = list.find(c => c.targetFloor === focus && c.genType !== 'quiet' && c.genType !== 'preview');
    flowFocus.value = null;
    if (hit) select(hit.id);
    if (detail) backCurrent();
  }, [focus]);
  const id = detail?.round ?? (selection?.chat === chatId ? selection.id : undefined);
  const cap = list.find(c => c.id === id) ?? list.find(c => c.genType !== 'quiet') ?? list[0];
  const prev = cap ? previousCapture(list, cap) : null;
  const brk = useMemo(() => cap && prev ? cacheBreak(prev.result.messages, cap.result.messages) : null, [cap, prev]);
  const view = detail?.view;
  const needSent = view === 'input' || view === 'order' || view === 'item';
  // 只有打开输入详情才拆整份消息，不在首屏创建每一条的全文。
  const sent = useMemo(() => needSent && cap ? buildSent(
    { messages: cap.result.messages, wi: wiInfo(cap.wi), total: inputOf(cap) },
    prev ? { messages: prev.result.messages, wi: wiInfo(prev.wi), total: inputOf(prev) } : null,
  ) : null, [needSent, cap, prev, cap && inputOf(cap), prev && inputOf(prev)]);
  const session = inputSession(detail);
  const listRoot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (session?.returnKey===undefined) return;
    // Panel restores its saved scroll before locating a sibling selected in detail.
    const frame=requestAnimationFrame(()=>restoreInputRow(listRoot.current,session));
    return ()=>cancelAnimationFrame(frame);
  }, [session]);
  const open: OpenUsage = (next, item, anchor) => {
    if (next==='item' && session && anchor) {
      session.returnKey=item;
      session.listScroll=anchor.closest<HTMLElement>('.stn-body')?.scrollTop;
    }
    openCurrent({ id: 'usageDetail', view: next, chat: chatId, round: cap?.id, item });
  };
  if (view === 'chat') return <ChatUsage />;
  if (view === 'display') return <div class="stm-data"><ShowInChat expanded /></div>;
  if (detail && (detail.chat !== chatId || !cap || cap.id !== detail.round)) {
    return <p class="stm-data-note">这条记录已不在当前聊天里，请返回重新选择。</p>;
  }
  if (view === 'item' && sent) {
    const item = sent.items.find(it => it.key === detail?.item);
    const parent=currentStack.peek().at(-2);
    const opener=parent?.id==='usageDetail' && parent.chat===chatId && parent.round===cap.id ? parent:undefined;
    const from=inputSession(opener);
    const siblings=item && opener?.view==='order' ? sent.groups.find(g=>g.items.some(it=>it.key===item.key))?.items
      : item ? sent.items.filter(it=>it.part===item.part) : undefined;
    const go=(key:string)=>{
      if (detail) replaceCurrent(detail, { ...detail, item: key }, () => { if (from) from.returnKey = key; });
    };
    return <div class="stm-data stn-flow"><section class="stn-sec">{item
      ? <>{siblings && <ItemPager rows={siblings} item={item} go={go}/>}
        <SentItemPage it={item} presetName={cap.presetName} /></>
      : '这段内容已不可用，请返回重新选择。'}</section>
      {item?.floor != null && <div class="stm-current-box"><ReadFloor floor={item.floor} /></div>}
    </div>;
  }
  if (view === 'input' && sent && session) return <div ref={listRoot}><InputUsage cap={cap} sent={sent} open={open} session={session}/></div>;
  if (view === 'order' && sent && session) {
    return <div class="stm-data stn-flow" ref={listRoot}>
      <section class="stn-sec" data-lint-spacing="ok">
        <div class="stn-sec-h">
          <b>本轮输入</b>
          {!cap.result.aligned && <Chip color="#c98a00" title="拿不到预设的结构，来源是按文字推测的">推测</Chip>}
          <span class="stn-push"><UnitToggle /></span>
        </div>
        <div class="stn-sent-meta">
          <span>楼层</span><span>{floorText(cap)}</span>
          {cap.genType !== 'preview' && <><span>发送时间</span><span>{sentAt(cap.time)}</span></>}
          {cap.presetName && <><span>预设</span><span>{cap.presetName}</span></>}
        </div>
        <div class="stn-in-top">
          <Big value={`${cap.usage?.input ? '' : '约 '}${numberText(sent.total)}`} unit="Token" />
          {sent.delta !== null && <span class="stn-in-cmp">{vsLast(sent.delta)}</span>}
        </div>
        <ContextZoom cap={cap} used={sent.total} bracket={cap.usage?.cached != null ? { tokens: cap.usage.cached, label: `已缓存 ${numberText(cap.usage.cached)}` }
          : prev ? { tokens: sent.same, label: `可走缓存 约 ${numberText(sent.same)}` } : null} />
      </section>
      <section class="stn-sec" data-lint-spacing="ok">
        <p class="stn-sec-note stn-sent-order">轻点一段查看内容和来源。</p>
        <SentList v={sent} onOpen={(it,anchor) => open('item', it.key,anchor)} pct={showPct.value} expanded={session.expanded} />
      </section>
    </div>;
  }
  if (view === 'time') return <div class="stm-data stn-flow">{cap.usage?.wait != null
    ? <TimeSection cap={cap} /> : <p class="stm-data-note">这一轮还没有记录到用时。</p>}</div>;
  if (view === 'output') return <div class="stm-data stn-flow">
    <OutputSection cap={cap} />
    <div class="stm-current-box">
      <ReadFloor floor={cap.targetFloor} />
      {cap.usage?.wait != null && <CurrentLine icon="clock-rotate-left" label="耗时分布" onClick={() => open('time')} />}
    </div>
  </div>;
  if (view === 'cost') return <div class="stm-data stn-flow">
    <RoundCostSection cap={cap} />
    <div class="stm-current-box">
      <CurrentLine icon="paper-plane" label="查看输入明细" onClick={() => open('input')} />
      <CurrentLine icon="comment-dots" label="查看输出明细" onClick={() => open('output')} />
    </div>
  </div>;

  const banner = cap && bannerFor(cap, brk, prev, () => openCardLocal({ kind: 'preset', tab: 'params', field: 'reply' }));
  const globalWI = cap?.result.totals.wi_global;
  const globalBooks = cap && [...new Set(cap.wi.filter(e => e.category === 'wi_global').map(e => e.book))];
  const openPreview = () => {
    const next = captures.peek().find(c => c.chatId === chatId && c.genType === 'preview');
    if (chatId !== currentChat.peek() || !next) return;
    select(next.id);
    openCurrent({ id: 'usageDetail', view: 'input', chat: chatId, round: next.id });
  };
  const floors = ctx().chat?.length || 0;
  return <div class="stm-data">
    {cap ? <RoundSummary cap={cap} rounds={list} select={select} open={open} />
      : <div class="stm-current-box stm-current-pad"><b>本轮用量</b>
        <p class="stm-data-note">{ctx().mainApi === 'openai' ? '发一条消息后，这里会显示输入、回复和耗时。' : '本轮明细只支持 Chat Completion 接口。'}</p>
      </div>}
    {banner && <Banner data={banner} onOpenSent={() => open('input')} />}
    {globalWI > 0 && <div data-stn-part="card" data-stn-frame="focus" class="stn-warn">全局世界书「{globalBooks.join('、')}」也发给了 AI，约 {globalWI} tokens。不是这张卡用的话，请把它关掉。</div>}
    <div class="stm-current-section"><b>整份聊天</b></div>
    <div class="stm-current-box">
      <CurrentLine icon="sliders" label="用量趋势" value={floors ? floors + ' 楼' : ''} onClick={() => open('chat')} />
      {(ctx().mainApi === 'openai' || cap) && <PreviewButton row onDone={openPreview} />}
    </div>
    <div class="stm-current-section"><b>显示</b></div>
    <div class="stm-current-box">
      <CurrentLine icon="layer-group" label="楼层与底栏统计" onClick={() => open('display')} />
    </div>
  </div>;
}
