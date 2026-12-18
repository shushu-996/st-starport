import { SearchField } from '../SearchField';
import { useRef, useState } from 'preact/hooks';
import { exportDiagnostics } from '../../tools/diag';
import { openBonusBoxDialog } from '../../tools/illust/engine';
import { openNaiInspector } from '../../tools/illust/naiInspect';
import { openFloorCatalog } from '../FloorCatalogDialog';
import { currentCharacter } from '../../st/st';
import { openCharFolderManager, openStarWriter } from '../views';
import { findTasks, taskGroups, type Task } from './catalog';
import { dockChoices, hiddenDock, hideDockChoice, openCurrent, type CurrentPage } from './navigation';

function visit(route: Task['route']) {
  switch (route) {
    case 'orbit': return void import('../Orbit').then(m=>m.openOrbit());
    case 'catalog': return openFloorCatalog();
    case 'bonus': return openBonusBoxDialog(undefined, 'draw');
    case 'inspect': return void openNaiInspector({ preferredTab: 'params' });
    case 'folders': return openCharFolderManager();
    case 'writer': return openStarWriter(currentCharacter()?.avatar ? String(currentCharacter()!.avatar) : undefined);
    case 'diagnostics': return void exportDiagnostics();
    default: openCurrent(route);
  }
}

function Shortcut({ item, group }: { item: Task; group?: string }) {
  return (
    <button type="button" class="stm-current-line" onClick={() => visit(item.route)}>
      <span class="stm-current-label">{item.label}{group && <small>{group}</small>}</span>
      {item.hint && <span class="stm-current-value">{item.hint}</span>}
      <i class="fa-solid fa-chevron-right" aria-hidden="true" />
    </button>
  );
}

// 每次从子页返回，恢复原来的查询与展开项。离开该次“找功能”后自然释放。
type Filter = { text: string; group: number; limit: number };
const filters = new WeakMap<CurrentPage, Filter>();
export function Finder({ page }: { page: CurrentPage }) {
  const input = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<Filter>(() => filters.get(page) ?? { text: '', group: -1, limit: 6 });
  function update(next: Partial<Filter>) {
    const value = { ...filter, ...next };
    filters.set(page, value);
    setFilter(value);
  }
  const results = findTasks(filter.text);
  return (
    <div class="stm-current-find">
      <div data-stn-part="search-box" class="stm-current-search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <SearchField inputRef={input} type="search" value={filter.text} placeholder="搜索功能，如画风、头像、变量" aria-label="搜索功能"
          onSearch={text => update({ text, limit: 6 })} />
        {filter.text && <button data-stn-part="icon" type="button" class="stm-current-icon" aria-label="清空搜索" onClick={() => {
          update({ text: '', limit: 6 }); input.current?.focus();
        }}><i class="fa-solid fa-xmark" /></button>}
      </div>
      {!filter.text.trim() && <details class="stm-current-box stm-orbit-pins">
        <summary>常驻入口 · 选六项</summary>
        <label>收起一项<select value={hiddenDock.value} onChange={e=>hideDockChoice(e.currentTarget.value)}>
          {dockChoices.map(([id,title])=><option key={id} value={id}>{title}</option>)}
        </select></label>
        <button type="button" class="stn-btn" onClick={()=>{
          const id=dockChoices.find(([id])=>id===hiddenDock.value)![0];
          if(id==='orbit') visit('orbit');
          else void import('../views').then(m=>m.openView(id));
        }}>打开已收起的入口</button>
      </details>}
      {filter.text.trim() ? <>
        <div class="stm-current-count" role="status">{results.length ? `找到 ${results.length} 项` : '没有找到相关功能，换个词试试'}</div>
        <div class="stm-current-box">
          {results.slice(0, filter.limit).map(({ entry, group }) => <Shortcut item={entry} group={group} key={entry.label} />)}
          {results.length > filter.limit && <button type="button" class="stm-current-more" onClick={() => update({ limit: filter.limit + 6 })}>查看更多</button>}
        </div>
      </> : <div class="stm-current-box">
        {taskGroups.map(({ name, desc, icon, entries }, i) => {
          const open = filter.group === i;
          return (
            <section class="stm-current-lane" key={name}>
              <button type="button" aria-expanded={open} aria-controls={`stm-ct-lane-${i}`} onClick={() => update({ group: open ? -1 : i })}>
                <i class={`fa-solid ${icon}`} aria-hidden="true" />
                <span>{name}{!open && <small>{desc}</small>}</span>
                <i class="fa-solid fa-chevron-down" aria-hidden="true" />
              </button>
              <div id={`stm-ct-lane-${i}`} hidden={!open}>{open && entries.map((entry) => <Shortcut item={entry} key={entry.label} />)}</div>
            </section>
          );
        })}
      </div>}
    </div>
  );
}
