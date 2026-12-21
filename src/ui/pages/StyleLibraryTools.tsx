import { useState } from 'preact/hooks';
import { settings, saveSettings, toast, type StylePreset } from '../../st/st';
import { deleteStylePresets, getIllustConfig, illustTick } from '../../tools/illust/engine';
import { BUILTIN_STYLE_PRESETS, matchStylePreset } from '../../core/illust';
import { moveStyles, proposeStyleGroups, sortStyles, styleMembership, styleModelChoices, styleModelVersion, styleOrders, type StyleGroup, type StyleOrder } from '../../core/styleLibrary';
import type { StyleShortcuts } from '../../core/styleShortcuts';
import { IllustMobileSheet } from '../IllustMobileSheet';
import { SearchField } from '../SearchField';
import { SegmentChoices } from '../common';
import { RspModal, RspGroupPickerModal, type GroupOption } from './rspShared';

function saveLibrary(change: Partial<StyleShortcuts>) {
  const s = settings();
  s.styleShortcuts = { ...(s.styleShortcuts ?? { favorites: [], recent: [] }), ...change };
  saveSettings();
  illustTick.value++;
}

function GroupChoice({mobile, label, options, value, select}: {
  mobile:boolean; label:string; options:GroupOption[]; value:string; select:(value:string)=>void;
}) {
  const [open,setOpen] = useState(false);
  const [query,setQuery] = useState('');
  const [limit,setLimit] = useState(40);
  const close = () => { setOpen(false); setQuery(''); setLimit(40); };
  const active = options.find(o=>o.value===value);
  const filtered = open ? options.filter(o=>o.label.toLowerCase().includes(query.trim().toLowerCase())) : [];
  return <>
    <button type="button" data-stn-part="filter" class={mobile?'sp-im-btn':'stm-rsp-grp-trigger'}
      aria-label={label+' · '+(active?.label ?? '请选择')} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}>
      <span class="stn-ellipsis">{active?.label ?? label} ▾</span>
    </button>
    {open && (mobile ? <IllustMobileSheet title={label} onClose={close}>
      <SearchField class="sp-im-input" type="search" aria-label="搜索分组" placeholder="搜索分组…" value={query}
        onSearch={text=>{setQuery(text);setLimit(40);}}/>
      {filtered.slice(0,limit).map(o=><button type="button" key={o.value} data-stn-part="option" class="sp-im-item"
        aria-pressed={value===o.value} onClick={()=>{select(o.value);close();}}>
        <span class="stn-ellipsis">{value===o.value?'✓ ':''}{o.label}</span><small>{o.count}</small>
      </button>)}
      {!filtered.length && <span class="sp-im-sub">没有匹配的分组</span>}
      {limit<filtered.length && <button type="button" class="sp-im-btn" onClick={()=>setLimit(limit+40)}>加载更多（{limit}/{filtered.length}）</button>}
    </IllustMobileSheet> : <RspGroupPickerModal title={label} options={options} selected={value} onSelect={select} onClose={close}/>)}
  </>;
}

// 两端复用画风库原有的来源、标签与搜索结果。排序只作用于展示，不改变默认画风。
export function useStyleLibrary(source: StylePreset[], mobile: boolean, query: string, matchesSource: (style: StylePreset) => boolean) {
  const [filter, setFilter] = useState('');
  const [version, setVersion] = useState('');
  const models = styleModelChoices(source);
  const model = models.some(([key]) => key === version) ? version : '';
  const [open, setOpen] = useState(false);
  const prefs = settings().styleShortcuts ?? { favorites: [], recent: [] };
  const groups = prefs.groups ?? [];
  const membership = styleMembership(groups);
  const items = source.filter(p => matchesSource(p) && (!model || (styleModelVersion(p) || '-') === model)
    && matchStylePreset(p, query, membership.get(p.id)));
  const current = groups.some(g => 'g:' + g.name === filter) || filter === '-' ? filter : '';
  const counts = new Map<string,number>();
  for (const p of items) {
    const name = membership.get(p.id) ?? '';
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const shown = sortStyles(current ? items.filter(p => current === '-' ? !membership.has(p.id)
    : membership.get(p.id) === current.slice(2)) : items, prefs);
  const select = mobile ? 'sp-im-input' : 'text_pole stn-select';
  const toolbar = <>
    {models.length > 0 && <SegmentChoices label="画风模型版本" options={models} value={model} onSelect={setVersion} />}
    <div data-stn-part="tools" class={mobile ? 'sp-im-row' : 'stm-style-toolbar'}>
      <div class={mobile ? 'sp-im-grid' : 'stm-style-toolbar'} style={{flex:1,minWidth:0}}>
        <GroupChoice mobile={mobile} label="画风分组" value={current} select={setFilter} options={[
          {value:'',label:'全部分组',count:items.length}, {value:'-',label:'未分组',count:counts.get('') ?? 0},
          ...groups.map(g=>({value:'g:'+g.name,label:g.name,count:counts.get(g.name) ?? 0})),
        ]}/>
        <select data-stn-part="field" class={select} aria-label="画风排序" value={prefs.order ?? 'original'}
          onChange={e=>saveLibrary({order:e.currentTarget.value as StyleOrder})}>
          {Object.entries(styleOrders).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <button type="button" class={mobile ? 'sp-im-btn sm' : 'stn-btn stn-btn-small'} onClick={()=>setOpen(true)}>整理</button>
    </div>
    {open && <Organizer mobile={mobile} items={shown} groups={groups} active={current.slice(2)}
      onClose={()=>setOpen(false)} onChange={(next, group)=>{
        saveLibrary({groups:next});
        if (group !== undefined) setFilter(group ? 'g:'+group : '');
      }}/>}
  </>;
  return { shown, toolbar };
}

type Mode = 'move' | 'auto' | 'groups' | 'remove';
function Organizer({mobile, items, groups, active, onClose, onChange}: {
  mobile:boolean; items:StylePreset[]; groups:StyleGroup[]; active:string;
  onClose:()=>void; onChange:(next:StyleGroup[], group?:string)=>void;
}) {
  const [mode,setMode] = useState<Mode>('move');
  const [query,setQuery] = useState('');
  const [picked,setPicked] = useState(new Set<string>());
  const [target,setTarget] = useState('');
  const [draft,setDraft] = useState('');
  const [editing,setEditing] = useState('');
  const [deleting,setDeleting] = useState(false);
  const [limit,setLimit] = useState(60);
  const membership = styleMembership(groups);
  const auto = mode === 'auto';
  const manage = mode === 'groups';
  const remove = mode === 'remove';
  const proposals = auto ? proposeStyleGroups(items, groups) : new Map<string,string>();
  const rows = items.filter(p => (!remove || !BUILTIN_STYLE_PRESETS.some(b => b.id === p.id))
    && (!auto || proposals.has(p.id)) && matchStylePreset(p,query,membership.get(p.id)));
  const selected = remove ? items.filter(p => picked.has(p.id)) : [];
  const all = rows.length > 0 && rows.every(p=>picked.has(p.id));
  const changeMode = (next:Mode) => {
    setMode(next);
    setPicked(next === 'auto' ? new Set(proposeStyleGroups(items, groups).keys()) : new Set());
    setDraft(''); setEditing(''); setDeleting(false); setQuery(''); setLimit(60);
  };
  const toggle = (ids:string[], add:boolean) => {
    const next = new Set(picked);
    for (const id of ids) { if (add) next.add(id); else next.delete(id); }
    setPicked(next);
  };
  const name = draft.trim();
  const duplicate = groups.some(g => g.name === name && g.name !== editing);
  const create = target === '+';
  const saveGroup = () => {
    if (!name || duplicate) return;
    const next = editing ? groups.map(g=>g.name===editing ? {...g,name} : g) : [...groups,{name,ids:[]}];
    onChange(next, editing && editing === active ? name : undefined);
    setEditing(''); setDraft(''); setTarget('g:'+name); setQuery('');
  };
  const apply = () => {
    const moves = new Map<string,string>();
    for (const id of picked) {
      const group = auto ? proposals.get(id) : create ? name : target.slice(2);
      if (group !== undefined) moves.set(id,group);
    }
    onChange(moveStyles(groups,moves));
    onClose();
  };
  const btn = mobile ? 'sp-im-btn sm' : 'stm-rsp-btn soft';
  const primary = mobile ? 'sp-im-btn primary' : 'stm-rsp-btn primary';
  const input = mobile ? 'sp-im-input' : 'text_pole stn-input';
  const row = mobile ? 'sp-im-row' : 'stm-rsp-picker-search';
  const hint = mobile ? 'sp-im-sub' : 'stm-rsp-modal-tip';
  const nameInput = <input class={input} aria-label="分组名称" placeholder="输入分组名称" value={draft}
    onInput={e=>setDraft(e.currentTarget.value)}/>;
  const body = <>
    <div data-stn-part="segments" class={mobile ? 'sp-im-seg blue' : 'stn-tabs'} role="tablist" aria-label="整理方式" style={{flexWrap:'wrap'}}>
      {([['move','批量移动'],['auto','一键分组'],['groups','管理分组'],['remove','批量删除']] as const).map(([id,label])=>
        <button type="button" key={id} role="tab" aria-selected={mode===id} aria-pressed={mode===id}
          style={{flex:'1 1 40%'}} class={mode===id?'active':''} onClick={()=>{if(mode!==id) changeMode(id);}}>{label}</button>)}
    </div>
    {manage ? <>
      <p class={hint}>分组在各生图通道间共用，删除分组会将组内画风移回未分组。</p>
      {deleting ? <>
        <p>确认删除「{editing}」分组？画风会保留。</p>
        <div class={row}>
          <button type="button" class={btn} onClick={()=>{setEditing('');setDeleting(false);}}>取消</button>
          <button type="button" data-stn-intent="delete" class={btn} onClick={()=>{
            onChange(groups.filter(g=>g.name!==editing), editing===active ? '' : undefined);
            setDeleting(false); setEditing(''); setTarget('');
          }}>确认删除</button>
        </div>
      </> : <>
        <div class={row}>
          {nameInput}
          {editing && <button type="button" class={btn} onClick={()=>{setEditing('');setDraft('');}}>取消</button>}
          {editing
            ? <button type="button" data-stn-intent="save" class={btn} disabled={!name || duplicate || name===editing} onClick={saveGroup}>保存</button>
            : <button type="button" data-stn-intent="create" class={btn} disabled={!name || duplicate} onClick={saveGroup}>新建分组</button>}
        </div>
        {duplicate && <small role="alert">已有同名分组</small>}
        {!editing && groups.length>=6 && <SearchField class={input} type="search" aria-label="搜索已有分组" placeholder="搜索已有分组…" value={query} onSearch={setQuery}/>}
        {!editing && groups.filter(g=>g.name.toLowerCase().includes(query.trim().toLowerCase())).map(g=><div class={mobile?'sp-im-item':'stm-rsp-auto-row'} key={g.name}>
          <span class="stn-ellipsis">{g.name} · {g.ids.length}</span>
          <button type="button" class={btn} onClick={()=>{setEditing(g.name);setDraft(g.name);}}>改名</button>
          <button type="button" class={btn} data-stn-intent="delete" onClick={()=>{setEditing(g.name);setDeleting(true);setDraft('');}}>删除</button>
        </div>)}
      </>}
    </> : remove && deleting ? <>
      <p role="alert">确认删除以下 {selected.length} 套画风？删除后无法撤销。Vibe 素材会保留。</p>
      {picked.has(getIllustConfig().activeStyleId) && <p class={hint}>当前使用的画风也在其中，删除后会切换到本通道的默认画风。</p>}
      <ul>{selected.map(p=><li key={p.id} style={{overflowWrap:'anywhere'}}>{p.name}</li>)}</ul>
    </> : <>
      <p class={hint}>{remove ? '仅列出可删除的画风。全选包含全部搜索结果，换关键词后仍保留已选项。' : auto ? '仅处理当前列表中未分组的画风。优先按首个标签、名称前缀和画风关键词归类，可取消勾选。' : '勾选当前列表中的画风，批量移入已有分组或新建分组。'}</p>
      <div class={row}>
        <SearchField class={input} type="search" aria-label="搜索待整理画风" placeholder="搜索画风、标签…" value={query} onSearch={v=>{setQuery(v);setLimit(60);}}/>
        <button type="button" class={btn} disabled={!rows.length} onClick={()=>toggle(rows.map(p=>p.id),!all)}>{all?'取消全选':'全选当前'}</button>
      </div>
      {!rows.length && <p class={hint}>{auto && !query ? '没有可自动归类的画风，可在批量移动中手动分组。' : '没有匹配的画风'}</p>}
      {rows.slice(0,limit).map(p=><label key={p.id} class={mobile?'sp-im-item':'stm-rsp-auto-row'}>
        <input type="checkbox" data-stn-part="check" checked={picked.has(p.id)} onChange={e=>toggle([p.id],e.currentTarget.checked)}/>
        <span class="stn-ellipsis"><b>{p.name}</b></span>
        <small class="stn-ellipsis">{auto ? '→ '+proposals.get(p.id) : membership.get(p.id) || '未分组'}</small>
      </label>)}
      {rows.length>limit && <button type="button" class={btn} onClick={()=>setLimit(limit+60)}>加载更多（{limit}/{rows.length}）</button>}
    </>}
  </>;
  const done = <button type="button" class={primary} onClick={onClose}>完成</button>;
  const footer = remove ? <>
    <button type="button" class={btn} onClick={()=>deleting ? setDeleting(false) : onClose()}>{deleting?'返回选择':'取消'}</button>
    <button type="button" class={btn} data-stn-intent="delete" disabled={!selected.length} onClick={()=>{
      if (!deleting) { setDeleting(true); return; }
      const count = deleteStylePresets(selected.map(p=>p.id));
      onClose();
      toast('success', `已删除 ${count} 套画风`);
    }}>{deleting?'确认删除':`删除 (${selected.length})`}</button>
  </> : manage ? (mobile ? <div class="sp-im-row" style={{justifyContent:'flex-end'}}>{done}</div> : done) : <>
    {!auto && (create ? <>{nameInput}<button type="button" class={btn} onClick={()=>{setTarget('');setDraft('');}}>返回</button></>
      : <GroupChoice mobile={mobile} label="移入分组" value={target} select={setTarget} options={[
        {value:'+',label:'新建并移入'}, {value:'-',label:'移回未分组'},
        ...groups.map(g=>({value:'g:'+g.name,label:g.name})),
      ]}/>)}
    {auto && <button type="button" class={btn} onClick={onClose}>取消</button>}
    {!auto && create && !duplicate
      ? <button type="button" data-stn-intent="create" class={primary} disabled={!picked.size || !name} onClick={apply}>新建并移入 ({picked.size})</button>
      : <button type="button" data-stn-intent="move" class={primary} disabled={!picked.size || (!auto && !target)} onClick={apply}>
          {auto?'应用分组':'移动'} ({picked.size})
        </button>}
  </>;
  const title = '整理画师串';
  return mobile ? <IllustMobileSheet full title={title} onClose={onClose} footer={footer}>{body}</IllustMobileSheet>
    : <RspModal title={title} onClose={onClose} footer={<div class="stm-rsp-ed-foot">{footer}</div>}>{body}</RspModal>;
}
