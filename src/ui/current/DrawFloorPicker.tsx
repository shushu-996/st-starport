import { SearchField } from '../SearchField';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { DrawSheet } from './DrawSheet';
import { drawFloorExcerpt, drawFloors, searchDrawFloors } from './drawFloors';
import { isStoryChatMessage } from '../../core/illust';

type Props = {
  chat: Parameters<typeof drawFloors>[0];
  extraTags?: string[];
  picked: number;
  latest: number;
  onPick: (floor: number) => void;
};

export function DrawFloorPicker({ chat, extraTags, picked, latest, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const fixed = picked >= 0 && isStoryChatMessage(chat[picked]);
  return <>
    <button type="button" class="stm-draw-choose" aria-haspopup="dialog" aria-expanded={open}
      aria-label={fixed ? `选择配图楼层，当前 #${picked}` : `选择配图楼层，最新楼 #${latest}`}
      onClick={() => setOpen(true)}>
      <span>{fixed ? `#${picked} · ${chat[picked]?.is_user ? '玩家' : '角色'}` : `最新楼 (#${latest})`}</span>
      <i class="fa-solid fa-chevron-down" aria-hidden="true" />
    </button>
    {open && <DrawSheet title="选择配图楼层" onClose={() => setOpen(false)}>
      <FloorList chat={chat} extraTags={extraTags} picked={fixed ? picked : -1} latest={latest}
        onPick={floor => { onPick(floor); setOpen(false); }} />
    </DrawSheet>}
  </>;
}

function FloorList({ chat, extraTags, picked, latest, onPick }: Props) {
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  // 只在选择器打开时生成全文索引，不让手动填写提示词时每个字都扫描整个存档。
  const rows = useMemo(() => drawFloors(chat, extraTags), [chat, chat.length, extraTags, latest]);
  const matches = useMemo(() => searchDrawFloors(rows, query), [rows, query]);
  const showLatest = !query.trim() || '最新楼'.includes(query.trim());
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query]);
  return <div class="stm-floor-browser" onKeyDown={e => {
    if (e.isComposing || e.keyCode === 229) return;
    const search = e.target instanceof HTMLInputElement;
    if (!(e.key === 'ArrowDown' || e.key === 'ArrowUp' || (search && e.key === 'Enter'))) return;
    e.preventDefault();
    const options = list.current?.querySelectorAll<HTMLButtonElement>('button');
    if (!options?.length) return;
    if (e.key === 'Enter') {
      if (options.length === 1) options[0].click();
      else options[0].focus();
      return;
    }
    const index = Array.from(options).indexOf(e.target as HTMLButtonElement);
    if (e.key === 'ArrowUp' && index === 0) e.currentTarget.querySelector('input')?.focus();
    else options[index < 0 && e.key === 'ArrowUp' ? options.length - 1 : index + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
  }}>
    <div data-stn-part="search-box" class="stm-current-search">
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
      <SearchField type="search" value={query} placeholder="搜索楼层号、名字或正文" aria-label="搜索配图楼层"
        onSearch={setQuery} />
      {query && <button data-stn-part="icon" type="button" aria-label="清空搜索" class="stm-current-icon"
        onClick={() => setQuery('')}><i class="fa-solid fa-xmark" /></button>}
    </div>
    <div class="stm-current-sheet-body" ref={list}>
      {showLatest && <button type="button" data-stn-part="option" class="stm-draw-option" aria-pressed={picked === -1} onClick={() => onPick(-1)}>
        <span>跟随最新楼 <small>当前 #{latest}</small></span>
        {picked === -1 && <i class="fa-solid fa-check" aria-hidden="true" />}
      </button>}
      {matches.map(row =>
        <button type="button" key={row.id} data-stn-part="option" class="stm-draw-option" aria-pressed={picked === row.id} onClick={() => onPick(row.id)}>
          <span class="stm-draw-index">#{row.id}</span>
          <span><strong>{row.name || (row.isUser ? '玩家' : '角色')}{row.isUser && row.name && row.name !== '玩家' && ' · 玩家'}</strong>
            <small>{drawFloorExcerpt(row.text, query) || '剧情楼层'}</small></span>
          {picked === row.id && <i class="fa-solid fa-check" aria-hidden="true" />}
        </button>)}
      {!showLatest && !matches.length && <p class="stn-muted" role="status">没有匹配的楼层</p>}
    </div>
  </div>;
}
