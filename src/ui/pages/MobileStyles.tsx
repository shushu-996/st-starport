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
  const actions = <>
    <button type="button" class="ms-new" onClick={() => {close(); onNew();}}>+ 新建</button>
    <button type="button" class="ms-inspect" onClick={() => {close(); onInspect();}}>识图</button>
  </>;
  return <section class="ms-styles">
    <header><button type="button" class="ms-fold-button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
      <span aria-hidden="true">{expanded?'▾':'▸'}</span> <b>画风预设</b>
    </button><small>{expanded ? presets.length+' 套' : current.name}</small>
      <button type="button" onClick={show}>全部 {presets.length} 套 ›</button>
    </header>
    {expanded && <>
    <div class="ms-current">
      <strong style={background(current)}>{Array.from(title(current)).slice(0,2).join('')}</strong>
      <div><b>{current.name}</b><small>{description(current)}</small></div>
      <button type="button" onClick={() => onEdit(current.id)}>编辑</button>
    </div>
    <div class="ms-quick">
      <div><span>★ 收藏与最近常用</span>{actions}</div>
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
      <header><b>全部画风预设 ({presets.length})</b>{actions}
        <button type="button" aria-label="画风库选项" aria-expanded={libraryMenu} onClick={()=>setLibraryMenu(!libraryMenu)}>···</button>
        <button type="button" class="ms-close" aria-label="关闭" onClick={close}>×</button>
      </header>
      {libraryMenu && <div class="ms-library-options">
        <button type="button" onClick={()=>{setLibraryMenu(false);close();onImport();}}>勾选导入</button>
        <button type="button" onClick={()=>{setLibraryMenu(false);close();onExport();}}>勾选导出</button>
      </div>}
      <div class="ms-search">
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>
        <input type="search" aria-label="搜索画风" placeholder={`搜索 ${presets.length} 条画师串、标签…`}
          value={query} onInput={e => setQuery(e.currentTarget.value)} />
        <label class="ms-filter"><select aria-label="筛选画风" value={filter} onChange={e => setFilter(e.currentTarget.value)}>
          <option value="all">全部</option><option value="favorite">收藏</option>
          <option value="builtin">内置</option><option value="custom">自建</option>
          {presets.some(p => resolveStylePresetSource(p) === 'baibai') && <option value="baibai">柏宝绘</option>}
          {presets.some(p => resolveStylePresetSource(p) === 'chatu8') && <option value="chatu8">智绘姬</option>}
          {open && [...new Set(presets.flatMap(p => p.tags || []))].map(tag => <option key={tag} value={'tag:'+tag}>#{tag}</option>)}
        </select></label>
        <button type="button" aria-label="列表" aria-pressed={list} onClick={() => setList(true)}>
          <svg width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.4"><path d="M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10"/></svg>
        </button>
        <button type="button" aria-label="画廊" aria-pressed={!list} onClick={() => setList(false)}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z"/></svg>
        </button>
      </div>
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
