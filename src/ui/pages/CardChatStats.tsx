import { useEffect, useMemo, useState } from 'preact/hooks';
import { daysSinceFirstChat, type ChatCounts, type ScanCard } from '../../core/cardChatStats';
import { currentCardScan, readConversationCounts, type CardScan } from '../../tools/cards/chatScan';
import { getChatAlias } from '../../tools/chatNotes';
import { thumbnailUrl } from '../../tools/cards/cards';
import { IllustMobileSheet } from '../IllustMobileSheet';
import { MoreMenu } from '../Menu';
import './cardChatStats.css';

const number = new Intl.NumberFormat('zh-CN');
const date = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
export type RankCell = { total?: number; stale: boolean; failed: boolean; open: () => void };

export function useCardRanking(enabled: boolean, cards: ScanCard[]) {
  const [selected, select] = useState<ScanCard | null>(null);
  const scan = enabled ? currentCardScan() : null;
  const version = scan?.revision.value;
  const stats = useMemo(() => {
    if (!scan) return null;
    const map = new Map<string, RankCell>();
    for (const card of cards) {
      const total = scan.previous(card.avatar);
      const stale = total !== undefined && scan.total(card) === undefined;
      map.set(card.avatar, { total, stale, failed: scan.failed.has(card.avatar), open: () => select(card) });
    }
    return map;
  }, [scan, version, cards]);

  useEffect(() => { if (!enabled) select(null); }, [enabled]);
  if (!scan || !stats) return { stats, notice: null };
  const failed = cards.filter(card => scan.failed.has(card.avatar));
  const pending = cards.filter(card => scan.total(card) === undefined).length;
  const active = scan.running || scan.paused;
  const bar = <div class="stn-ct-scan">
    <span role="status">{active
      ? (scan.running ? '扫描中 ' : '已暂停 ') + scan.done + ' / ' + scan.size
      : '按总楼数 · ' + (pending ? '待更新 ' + pending + ' / ' + cards.length : '已更新 ' + cards.length + ' 张')}
      {failed.length > 0 && ' · 失败 ' + failed.length}</span>
    <button type="button" class="stn-ct-trigger" disabled={!active && !pending}
      title="只读取新卡、变动过的卡和上次未成功的卡"
      onClick={() => scan.running ? scan.pause() : scan.paused ? scan.resume() : scan.start(cards)}>
      {scan.running ? '暂停' : scan.paused ? '继续扫描' : '快速更新'}
    </button>
    {!active && cards.length > 0 && <MoreMenu title="排行榜" items={[
      ...(failed.length ? [{ icon: 'fa-rotate-right', text: '重试失败', onClick: () => scan.start(failed) }] : []),
      { icon: 'fa-arrows-rotate', text: '全部重扫', onClick: () => scan.start(cards, 'full') },
    ]} />}
  </div>;

  // 弹窗挂在列表外。扫描中角色换位、移出首屏时，不卸载正在查看的明细。
  const notice = <>{bar}{selected && <ChatDetails key={selected.avatar} card={selected} scan={scan}
    onClose={() => select(null)} />}</>;
  return { stats, notice };
}

export function CardMessageCount({ name, stats }: { name: string; stats: RankCell }) {
  const label = stats.total !== undefined ? number.format(stats.total) + ' 楼' : stats.failed ? '重试' : '待扫描';
  return <button type="button" class="stn-ct-messages" aria-haspopup="dialog" onClick={stats.open}
    title={stats.stale ? '上次统计的楼数，点击更新' : '查看相识天数、双方消息和各对话楼数'}
    aria-label={name + '，' + (stats.stale ? '待更新，上次统计 ' : '') + label + '，查看对话统计'}>
    {stats.stale && <i class="fa-solid fa-rotate-right" aria-hidden="true" />}
    {label}<span aria-hidden="true">›</span>
  </button>;
}

type ChatList = Awaited<ReturnType<CardScan['inspect']>>;

function ChatDetails({ card, scan, onClose }: { card: ScanCard; scan: CardScan; onClose: () => void }) {
  const { avatar, name } = card;
  const [attempt, retry] = useState(0);
  const [chats, setChats] = useState<ChatList | null>(null);
  const [counts, setCounts] = useState<ChatCounts | null>(null);
  const [failed, fail] = useState(false);
  const [done, progress] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    fail(false); setCounts(null); setChats(null); progress(0);
    void (async () => {
      // 先回填总榜，关闭明细只中止后续逐档发言统计。
      const list = await scan.inspect(card);
      if (ac.signal.aborted) return;
      setChats(list);
      const result = await readConversationCounts(card, list, ac.signal, n => { if (!ac.signal.aborted) progress(n); });
      if (!ac.signal.aborted) setCounts(result);
    })().catch(() => { if (!ac.signal.aborted) fail(true); });
    return () => ac.abort();
  }, [attempt, card, scan]);

  const first = counts?.first;
  const max = chats?.reduce((m, chat) => Math.max(m, chat.floors), 1) ?? 1;
  const total = chats?.reduce((sum, chat) => sum + chat.floors, 0);
  return <IllustMobileSheet title={name + ' · 对话统计'} className="stn-ct-chat-sheet" onClose={onClose}>
    <div class="stn-ct-summary">
      <img src={thumbnailUrl(avatar)} alt="" />
      <div>{first ? <>
        <b>相识第 <strong>{number.format(daysSinceFirstChat(first))}</strong> 天</b>
        <small>首次发言于 {date.format(first)}</small>
      </> : <b>{counts ? '暂无首次发言日期' : failed ? '统计未完成' : '正在读取存档…'}</b>}
        {!counts && !failed && !!chats?.length && <small>核算发言 {done} / {chats.length}</small>}
      </div>
    </div>
    {total !== undefined && <div class="stn-ct-totals">
      {([['存档总楼数', total], ['你发的', counts?.sent], ['角色回复', counts?.replies]] as const).map(([label, count]) =>
        <div key={label}>{label}<b>{count === undefined ? '—' : number.format(count)}</b></div>)}
    </div>}
    {failed && <div class="stn-ct-stats-notice" role="status">
      {chats ? '楼数已更新，未能核算全部发言。' : '未能读取对话列表。'}
      <button type="button" class="sp-im-link" onClick={() => retry(n => n + 1)}>重试</button>
    </div>}
    <div class="stn-ct-chat-head"><b>对话{chats && ' · ' + chats.length}</b><span>楼数</span></div>
    {chats?.length === 0 && <div class="stn-ct-stats-notice">暂无对话</div>}
    {chats?.map(({ id, floors, time }) => {
      const alias = getChatAlias({ avatar, chatId: id });
      return <div key={id} class="stn-ct-chat">
        <div><span title={id}>{alias || id}</span><b>{number.format(floors)} 楼</b></div>
        <div><small>{time > 0 && Number.isFinite(new Date(time).getTime()) ? date.format(time) : '日期未知'}</small>
          <span class="stn-ct-meter" aria-hidden="true"><i style={{ width: (floors / max * 100) + '%' }} /></span></div>
      </div>;
    })}
    <div class="stn-ct-chat-note">总榜按各存档楼数相加，分支共有的前文会分别计入。系统楼不计入双方发言，重抽不另计。</div>
  </IllustMobileSheet>;
}
