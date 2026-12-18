import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SearchField } from '../SearchField';
import { MemoryIcon } from './MemoryLesson';
import {
  findTimelineJumps, timelineJumpPage, timelineJumpSwipe,
  type TimelineJump, type TimelineJumpMode,
} from './memoryTimelineJumpModel';

const modes = [['date', '日期'], ['chapter', '章节'], ['floor', '楼层']] as const;
const placeholders = { date: '搜索日期，如 5月20日', chapter: '搜索章节名称', floor: '搜索楼层，如 28 或 #28' };

export function TimelineListIcon({ crosshair = false }: { crosshair?: boolean }) {
  return <svg class="mem-symbol" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round">
    <path d={crosshair
      ? 'M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'
      : 'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1'}/>
  </svg>;
}

export function MemoryTimelineJump({ entries, allSelected, close, choose, showAll }: {
  entries: readonly TimelineJump[]; allSelected: boolean;
  close: () => void; choose: (entry: TimelineJump) => void; showAll: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const blockClick = useRef(0);
  const [mode, setMode] = useState<TimelineJumpMode>('floor');
  const [query, setQuery] = useState('');
  const [requested, setRequested] = useState(1);
  const { results, nearest } = useMemo(() => findTimelineJumps(entries, mode, query), [entries, mode, query]);
  const { rows, page, total } = timelineJumpPage(results, requested);
  useEffect(() => {
    const element = dialog.current;
    if (element?.isConnected) element.showModal();
    return () => { element?.close(); };
  }, []);
  useEffect(() => { if (list.current) list.current.scrollTop = 0; }, [page, mode, query]);
  function search(value: string) {
    setQuery(value);
    setRequested(1);
  }
  function turn(delta: number) {
    setRequested(Math.min(total, Math.max(1, page + delta)));
  }
  return <dialog data-stn-part="dialog" data-stn-frame="viewport" ref={dialog} class="mem-lesson mem-window mem-jump-sheet" aria-label="快速定位"
    onCancel={event => { event.preventDefault(); close(); }} onKeyDown={event => event.stopPropagation()}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
    <header class="mem-sheet-heading"><b>快速定位</b>
      <button data-stn-part="icon" type="button" aria-label="关闭" autoFocus onClick={close}><MemoryIcon name="close"/></button>
    </header>
    <div data-stn-part="segments" class="mem-jump-tabs" role="group" aria-label="定位方式">
      {modes.map(([value, label]) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => {
        if (mode === value) return;
        setMode(value);
        if (input.current) input.current.value = '';
        search('');
      }}>{label}</button>)}
    </div>
    <div data-stn-part="search-box" class="mem-find mem-jump-search">
      <MemoryIcon name="search"/>
      <SearchField inputRef={input} type="search" placeholder={placeholders[mode]} aria-label={placeholders[mode]}
        value={query} onSearch={search}/>
      {query && <button type="button" aria-label="清空搜索" onClick={()=>{
        if (input.current) { input.current.value = ''; input.current.focus(); }
        search('');
      }}><MemoryIcon name="close"/></button>}
    </div>
    <button data-stn-part="option" class="mem-jump-all" type="button" aria-pressed={allSelected} onClick={showAll}>
      <b>全部节点</b>{allSelected && <MemoryIcon name="yes"/>}
    </button>
    {nearest && <small class="mem-jump-note">没有这一楼的记录，显示最近的楼层。</small>}
    <div ref={list} class="mem-jump-list" aria-label="可定位的节点"
      onPointerDown={event => {
        blockClick.current = 0; // Only suppress an accidental click from this same swipe.
        if (event.pointerType === 'touch' && event.isPrimary) gesture.current = { id:event.pointerId, x:event.clientX, y:event.clientY };
      }}
      onPointerCancel={()=>{ gesture.current = null; }}
      onPointerUp={event=>{
        const start=gesture.current;
        if (start?.id !== event.pointerId) return;
        gesture.current=null;
        const shift=timelineJumpSwipe(event.clientX-start.x,event.clientY-start.y);
        if (!shift) return;
        blockClick.current = performance.now() + 350;
        turn(shift);
      }}
      onClickCapture={event=>{
        if (event.detail && performance.now() < blockClick.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}>
      {!rows.length && <small class="mem-jump-note">没找到节点，换个关键词试试。</small>}
      {rows.map(entry=><button type="button" class={`mem-jump-row is-${entry.mode}`} key={entry.targetId} onClick={()=>choose(entry)}>
        {entry.mode === 'floor' ? <>
          <b>#{entry.floor}</b><span title={entry.detail}>{entry.title}</span><small>{entry.clock}</small>
        </> : <>
          <b>{entry.title}</b><small>{entry.detail}</small>
        </>}
        <MemoryIcon name="right"/>
      </button>)}
    </div>
    {total > 1 && <>
      <footer class="mem-jump-pages" aria-label="定位结果翻页">
        <button type="button" disabled={page <= 1} onClick={()=>turn(-1)}>‹ 上一页</button>
        <output aria-live="polite">{page} / {total}</output>
        <button type="button" disabled={page >= total} onClick={()=>turn(1)}>下一页 ›</button>
      </footer>
      <small class="mem-jump-swipe">左右滑动也可翻页</small>
    </>}
  </dialog>;
}
