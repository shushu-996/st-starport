import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { RspGroupPickerModal, type GroupOption } from './pages/rspShared';

export function GroupRail({ title, allLabel, selected, options, onSelect, actions }: {
  title: string;
  allLabel: string;
  selected: string;
  options: GroupOption[];
  onSelect: (value: string) => void;
  actions?: ComponentChildren;
}) {
  const [open, setOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const all: GroupOption = { value: 'all', label: allLabel };
  const quick = options.slice(0, 6);
  const active = options.find(o => o.value === selected);
  if (active && !quick.includes(active)) quick.splice(0, 1, active);
  useLayoutEffect(() => {
    const row = track.current;
    const item = row?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!row || !item) return;
    const x = item.offsetLeft;
    if (x < row.scrollLeft || x + item.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = x - (row.clientWidth - item.offsetWidth) / 2;
  }, [selected, open]);

  return <div class="stm-group-rail" role="group" aria-label={title}>
    <div data-stn-part="segments" class="stm-group-track" ref={track}>
      {[all, ...quick].map(o => <button type="button" key={o.value} title={o.label}
        aria-pressed={selected === o.value} onClick={() => onSelect(selected === o.value ? 'all' : o.value)}>
        <span>{o.label}</span>{o.count !== undefined && <small>{o.count}</small>}
      </button>)}
    </div>
    <button data-stn-part="filter" class="stm-group-more" ref={trigger} type="button" title={title} aria-haspopup="dialog"
      aria-label={title + '，共 ' + options.length + ' 项'} aria-expanded={open} onClick={() => setOpen(true)}>
      <i class="fa-solid fa-list-ul" aria-hidden="true" /><small>{options.length}</small>
    </button>
    {actions}
    {open && <RspGroupPickerModal title={title} selected={selected} allOption={all} options={options}
      searchPlaceholder={'搜索' + title + '…'} onSelect={onSelect}
      onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }} />}
  </div>;
}
