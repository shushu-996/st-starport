import { useEffect, useState } from 'preact/hooks';
import { daysSinceFirstChat, readCardStats, readChatFloors, type CardChatStats } from '../../core/cardChatStats';
import { ctx } from '../../st/st';
import { parseTime } from '../../shell/recent';
import { getChatAlias } from '../../tools/chatNotes';
import { thumbnailUrl } from '../../tools/cards/cards';
import { IllustMobileSheet } from '../IllustMobileSheet';
import './cardChatStats.css';

async function post(path: string, body: object, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(path, {
    method: 'POST', headers: ctx().getRequestHeaders(), cache: 'no-cache', body: JSON.stringify(body), signal,
  });
  if (!res.ok) throw Error(String(res.status));
  return res.json();
}

// 只按排序模式或角色切换发起读取。搜索、翻页、切换分类不请求，也不触发酒馆重建统计。
function useRead<T>(key: string | null, load: (key: string, signal: AbortSignal) => Promise<T>) {
  const [value, setValue] = useState<T | 'failed' | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setValue(null);
    if (!key) return;
    const ac = new AbortController();
    void load(key, ac.signal).then(data => {
      if (!ac.signal.aborted) setValue(data);
    }).catch(() => { if (!ac.signal.aborted) setValue('failed'); });
    return () => ac.abort();
  }, [key, attempt, load]);
  return { value, retry: () => setAttempt(n => n + 1) };
}

async function loadStats(_: string, signal: AbortSignal) {
  return readCardStats(await post('/api/stats/get', {}, signal));
}

export function useCardRanking(enabled: boolean) {
  const { value, retry } = useRead(enabled ? 'most' : null, loadStats);
  const stats = enabled && value instanceof Map ? value : null;
  const notice = enabled && !stats?.size && <div class="stn-ct-stats-notice" role="status">
    {value === null ? '正在读取酒馆统计…' : <>
      {stats ? '酒馆暂无消息统计，可点每行右侧查看对话。' : '读不到酒馆统计，暂按最近聊过排列。'}
      <button type="button" class="stn-ct-link" onClick={retry}>重试</button>
    </>}
  </div>;
  return { stats, notice };
}

async function loadChats(avatar: string, signal: AbortSignal) {
  const raw = await post('/api/characters/chats', { avatar_url: avatar }, signal);
  return readChatFloors(raw).map(({ id, floors, last }) => ({ id, floors, time: parseTime(last) }))
    .sort((a, b) => b.time - a.time);
}

const number = new Intl.NumberFormat('zh-CN');
const date = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
type Props = { avatar: string; name: string; stats: CardChatStats | null };

export function CardMessageCount(props: Props) {
  const [open, setOpen] = useState(false);
  const { stats, name } = props;
  const label = stats ? number.format(stats.total) + ' 条' : '暂无统计';
  return <>
    <button type="button" class="stn-ct-messages" aria-haspopup="dialog" onClick={() => setOpen(true)}
      title="查看相识天数、双方消息和各对话楼数" aria-label={name + '，' + label + '，查看对话统计'}>
      {label}<span aria-hidden="true">›</span>
    </button>
    {open && <ChatDetails {...props} onClose={() => setOpen(false)} />}
  </>;
}

function ChatDetails({ avatar, name, stats, onClose }: Props & { onClose: () => void }) {
  const { value, retry } = useRead(avatar, loadChats);
  const first = stats?.first;
  const chats = Array.isArray(value) ? value : null;
  const max = chats?.reduce((m, chat) => Math.max(m, chat.floors ?? 0), 1) ?? 1;
  return <IllustMobileSheet title={name + ' · 对话统计'} className="stn-ct-chat-sheet" onClose={onClose}>
    <div class="stn-ct-summary">
      <img src={thumbnailUrl(avatar)} alt="" />
      <div>{first ? <>
        <b>相识第 <strong>{number.format(daysSinceFirstChat(first))}</strong> 天</b>
        <small>初次聊天于 {date.format(first)}</small>
      </> : <b>暂无初次聊天日期</b>}</div>
    </div>
    {stats && <div class="stn-ct-totals">
      {([['双方消息', stats.total], ['你发的', stats.sent], ['角色回复', stats.replies]] as const).map(([label, count]) =>
        <div key={label}>{label}<b>{number.format(count)}</b></div>)}
    </div>}
    <div class="stn-ct-chat-head"><b>对话{chats && ' · ' + chats.length}</b><span>楼数</span></div>
    {!chats && <div class="stn-ct-stats-notice" role="status">{value === 'failed'
      ? <>暂无可读取的对话。<button type="button" class="sp-im-link" onClick={retry}>重试</button></>
      : '正在读取这张卡的对话…'}</div>}
    {chats?.length === 0 && <div class="stn-ct-stats-notice">暂无对话</div>}
    {chats?.map(({ id, floors, time }) => {
      const alias = getChatAlias({ avatar, chatId: id });
      return <div key={id} class="stn-ct-chat">
        <div><span title={id}>{alias || id}</span><b>{floors === null ? '—' : number.format(floors) + ' 楼'}</b></div>
        <div><small>{time > 0 && Number.isFinite(new Date(time).getTime()) ? date.format(time) : '日期未知'}</small>
          <span class="stn-ct-meter" aria-hidden="true"><i style={{ width: ((floors ?? 0) / max * 100) + '%' }} /></span></div>
      </div>;
    })}
    <div class="stn-ct-chat-note">消息数沿用酒馆统计，扣除重抽。楼数按各存档分别计算，分支可能包含相同的前文。</div>
  </IllustMobileSheet>;
}
