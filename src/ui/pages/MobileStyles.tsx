import { useRef, useState } from 'preact/hooks';
import { BUILTIN_STYLE_PRESETS, matchStylePreset, resolveStylePresetSource } from '../../core/illust';
import { shortList } from '../../core/styleShortcuts';
import { settings, saveSettings, type StylePreset } from '../../st/st';
import { activateStylePreset, illustTick } from '../../tools/illust/engine';
import './mobileStyles.css';

const colors = [
  '#5284f6,#294cb5', '#705cea,#30285f', '#00a795,#1d5057',
  '#e0785b,#793c2a', '#413785,#1b1839', '#eb6998,#842e50',
];
const title = (p: StylePreset) => p.name.replace(/^NAI\s+/i, '');
const description = (p: StylePreset) =>
  (p.descZh || p.prefixTags || p.tags?.join(' · ') || p.suffixTags || '').replace(/（(?:NAI )?默认推荐）$/, '');

type Props = {
  presets: StylePreset[];
  current: StylePreset;
  onEdit: (id: string) => void;
  onNew: () => void;
  onInspect: () => void;
  cover: (path?: string) => string;
  onImport: () => void;
  onExport: () => void;
};

export function MobileStyles({presets, current, onEdit, onNew, onInspect, cover, onImport, onExport}: Props) {
  void illustTick.value;
  const [expanded, setExpanded] = useState(true);
  const [libraryMenu, setLibraryMenu] = useState(false);
  const library = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [list, setList] = useState(false);
  const filterTabs = [['all','全部'],['favorite','★ 收藏'],['custom','自建'],['builtin','内置']] as const;
  const otherFilter = !filterTabs.some(([id]) => id === filter);
  const prefs = settings().styleShortcuts ?? { favorites: [], recent: [] };
  const favorites = new Set(prefs.favorites);
  const quick = shortList(presets, prefs);
  const indexes = new Map(presets.map((p, i) => [p.id, i]));
  const background = (p: StylePreset) => ({
    backgroundImage: 'linear-gradient(135deg,' + colors[(indexes.get(p.id) ?? 0) % colors.length] + ')',
  });
  const toggle = (id: string) => {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    settings().styleShortcuts = { ...prefs, favorites: [...favorites] };
    saveSettings();
    illustTick.value++;
  };
  const close = () => {
    library.current?.close();
    setOpen(false);
  };
  const select = (id: string) => {
    if (id !== current.id) activateStylePreset(id);
    close();
  };
  const show = () => {
    setLibraryMenu(false);
    setQuery('');
    setFilter('all');
    setOpen(true);
    library.current?.showModal();
    library.current?.querySelector('.ms-grid')?.scrollTo(0, 0);
  };
  const shown = open ? presets.filter(p => {
    if (!matchStylePreset(p, query)) return false;
    if (filter === 'all') return true;
    if (filter === 'favorite') return favorites.has(p.id);
    if (filter.startsWith('tag:')) return p.tags?.includes(filter.slice(4));
    const source = resolveStylePresetSource(p);
    if (source === 'gpt') return filter === (BUILTIN_STYLE_PRESETS.some(b => b.id === p.id) ? 'builtin' : 'custom');
    return source === filter;
  }) : [];
  const inspect = () => {close(); onInspect();};
  return <section class="ms-styles">
    <header><button type="button" class="ms-fold-button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
      <span aria-hidden="true">{expanded?'▾':'▸'}</span> <b>画风预设</b>
    </button>
      {expanded ? <>
        <button type="button" class="ms-inspect" onClick={onInspect}>识图导入</button>
        <button type="button" onClick={show}>全部 {presets.length} 套 ›</button>
      </> : <small>{current.name}</small>}
    </header>
    {expanded && <>
    <div class="ms-current">
      <strong style={background(current)}>
        {current.previewPath && <img key={current.id} src={cover(current.previewPath)} alt="" onError={e => {e.currentTarget.hidden = true;}} />}
        <span>在用</span>
      </strong>
      <div><b>{favorites.has(current.id) && '★ '}{current.name}</b><small>{description(current)}</small></div>
      <button type="button" onClick={() => onEdit(current.id)}>编辑</button>
    </div>
    <div class="ms-quick">
      <div><span>★ 收藏与最近常用</span><small>点标签秒切</small></div>
      <nav aria-label="收藏与最近常用">
        {quick.map(p => <button type="button" key={p.id} aria-pressed={p.id === current.id}
          title={p.name} onClick={() => select(p.id)}>
          {favorites.has(p.id) && <i>★</i>}{title(p)}
        </button>)}
      </nav>
    </div>
    </>}
    <dialog ref={library} class="ms-library" aria-label="全部画风预设" onClose={e => { if (!e.currentTarget.open) setOpen(false); }}
      onKeyDown={e => {if (e.key === 'Escape') e.stopPropagation();}}
      onClick={e => {if (e.target === library.current && e.clientY < e.currentTarget.getBoundingClientRect().top) close();}}>
      <header><b>画风预设库 ({presets.length})</b>
        <button type="button" class="ms-new" onClick={() => {close(); onNew();}}>+ 新建</button>
        <button type="button" aria-label="画风库选项" aria-expanded={libraryMenu} onClick={()=>setLibraryMenu(!libraryMenu)}>···</button>
        <button type="button" class="ms-close" aria-label="关闭" onClick={close}>×</button>
      </header>
      {libraryMenu && <div class="ms-library-options">
        <button type="button" onClick={inspect}>识图导入</button>
        <button type="button" onClick={()=>{setLibraryMenu(false);close();onImport();}}>勾选导入</button>
        <button type="button" onClick={()=>{setLibraryMenu(false);close();onExport();}}>勾选导出</button>
      </div>}
      <div class="ms-search">
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>
        <input type="search" aria-label="搜索画风" placeholder={`搜索 ${presets.length} 条画师串、标签…`}
          value={query} onInput={e => setQuery(e.currentTarget.value)} />
        <button type="button" aria-pressed={list} onClick={() => setList(true)}>列表</button>
        <button type="button" aria-pressed={!list} onClick={() => setList(false)}>画廊</button>
      </div>
      <div class="ms-filter-tabs" role="group" aria-label="筛选画风">
        {filterTabs.map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}
      </div>
      {(libraryMenu || otherFilter) && <label class="ms-filter">来源与标签
        <select aria-label="来源与标签" value={otherFilter ? filter : 'all'} onChange={e => setFilter(e.currentTarget.value)}>
          <option value="all">全部</option>
          {presets.some(p => resolveStylePresetSource(p) === 'baibai') && <option value="baibai">柏宝绘</option>}
          {presets.some(p => resolveStylePresetSource(p) === 'chatu8') && <option value="chatu8">智绘姬</option>}
          {open && [...new Set(presets.flatMap(p => p.tags || []))].map(tag => <option key={tag} value={'tag:'+tag}>#{tag}</option>)}
        </select>
      </label>}
      <div class={list ? 'ms-grid is-list' : 'ms-grid'} key={filter+':'+query}>
        {shown.map(p => <article key={p.id} class={p.id === current.id ? 'is-active' : ''}>
          <button type="button" class="ms-pick" onClick={() => select(p.id)} aria-label={'使用'+p.name}>
            <span style={background(p)}>
              {p.previewPath && <img loading="lazy" src={cover(p.previewPath)} alt="" onError={e => { e.currentTarget.hidden = true; }}/>}
              {p.id === current.id && <em>✓ 在用</em>}
              <small>{description(p)}</small>
            </span>
            <b>{p.name}</b>
          </button>
          <button type="button" class="ms-star" aria-label={'收藏'+p.name} aria-pressed={favorites.has(p.id)} onClick={() => toggle(p.id)}>{favorites.has(p.id) ? '★' : '☆'}</button>
          <button type="button" class="ms-edit" aria-label={'编辑'+p.name} onClick={() => {close(); onEdit(p.id);}}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M2 1 1 2l1 2 2-2zM3 5l2-2 8 8-2 2zM12 14l3 1-1-3z"/></svg>
          </button>
        </article>)}
        {open && !shown.length && <p>没有符合条件的画风</p>}
      </div>
    </dialog>
  </section>;
}
