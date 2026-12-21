import { useStyleLibrary } from './StyleLibraryTools';
import { ActionFeedback } from '../common';
import { paperLayout } from '../../look/paperLayout';
import { SearchField } from '../SearchField';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { createStyleThumbnail } from '../../tools/illust/naiInspect';
import { BUILTIN_STYLE_PRESETS, resolveStylePresetSource } from '../../core/illust';
import { shortList } from '../../core/styleShortcuts';
import { styleModelVersion, styleTopicTags } from '../../core/styleLibrary';
import { settings, saveSettings, toast, type StylePreset } from '../../st/st';
import { IllustMobileSheet, IllustSheetConfirm } from '../IllustMobileSheet';
import { activateStylePreset, deleteStylePreset, exportSelectedStylePresetsToFile, illustTick, saveStylePreset } from '../../tools/illust/engine';
import { IllustStudioIcon } from './IllustStudioIcon';
import './mobileStyles.css';

const colors = [
  '#5284f6,#294cb5', '#705cea,#30285f', '#00a795,#1d5057',
  '#e0785b,#793c2a', '#413785,#1b1839', '#eb6998,#842e50',
];
const title = (p: StylePreset) => p.name.replace(/^NAI\s+/i, '');
const description = (p: StylePreset) =>
  (p.descZh || p.prefixTags || p.tags?.join(' · ') || p.suffixTags || '').replace(/（(?:NAI )?默认推荐）$/, '');

export type MobileStyleEditor = {
  fresh: boolean;
  cannotSave: boolean;
  tags: string;
  setTags: (raw: string) => void;
  preview?: string;
  pickCover: () => void;
  clearCover: () => void;
  activate: () => void;
};

type StyleDraft = {
  value: StylePreset;
  fresh: boolean;
  favorite: boolean;
  tags: string;
  coverFile?: File;
  preview?: string;
};

type Props = {
  catalog?: ComponentChildren;
  presets: StylePreset[];
  current: StylePreset;
  fields: (value: StylePreset, change: (next: StylePreset) => void, editor: MobileStyleEditor) => ComponentChildren;
  natural: boolean;
  onInspect: () => void;
  cover: (path?: string) => string;
  onImport: () => void;
  onExport: (selectedStyleId?: string) => void;
};

export function MobileStyles({presets, current, fields, natural, onInspect, cover, onImport, onExport, catalog}: Props) {
  void illustTick.value;
  const [expanded, setExpanded] = useState(true);
  const [libraryMenu, setLibraryMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [list, setList] = useState(true);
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
  const [draft, setDraft] = useState<StyleDraft>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const coverInput = useRef<HTMLInputElement>(null);
  const cannotSave = !draft?.value.name.trim() || saving;
  useEffect(() => {
    const url = draft?.preview;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [draft?.preview]);
  const [removing, setRemoving] = useState(false);
  const [batch, setBatch] = useState<Set<string>>();
  const [exporting, setExporting] = useState(false);
  const close = () => {
    setOpen(false);
    setBatch(undefined);
  };
  const edit = (p?:StylePreset) => {
    setLibraryMenu(false);
    setSaveError('');
    let initValue: StylePreset;
    if (p) {
      const reverseVibeIds = Object.values(settings().vibes ?? {})
        .filter((v) => v && v.boundStyleId === p.id)
        .map((v) => v!.id);
      const mergedVibeIds = Array.from(new Set([...(p.boundRecipe?.vibeIds ?? []), ...reverseVibeIds]));
      initValue = mergedVibeIds.length > 0
        ? { ...p, boundRecipe: { ...(p.boundRecipe ?? {}), vibeIds: mergedVibeIds } }
        : p;
    } else {
      initValue = {
        id:(natural?'gpt_custom_':'style_')+Date.now(),name:'',prefixTags:'',
        suffixTags:natural?'no text or speech bubbles':(current.suffixTags||'masterpiece, best quality, very aesthetic'),
        negativeTags:natural?'text, speech bubbles, watermark':current.negativeTags,
        source:natural?'gpt':'custom',updatedAt:new Date().toISOString(),
      };
    }
    setDraft({
      tags:p?.tags?.join(', ') ?? '',
      fresh:!p, favorite:p?favorites.has(p.id):true,
      value:initValue,
    });
  };
  const patchDraft = (patch: Partial<StyleDraft>) => {
    setDraft(prev => prev && {...prev,...patch});
    setSaveError('');
  };
  const save = async (intent: 'save' | 'activate' | 'copy' = 'save') => {
    if (!draft || cannotSave) return;
    setSaving(true);
    setSaveError('');
    try {
      // 上传推迟到确认，以免取消编辑也在酒馆里留下文件。
      const value = {...draft.value, name:draft.value.name.trim()};
      if (draft.coverFile) {
        const thumb = await createStyleThumbnail(draft.coverFile);
        if (!thumb) throw new Error('生成封面缩略图失败，请换一张图片再试。');
        value.previewPath = thumb;
      }
      if (intent === 'copy') {
        value.id = (natural ? 'gpt_custom_' : 'style_') + Date.now();
        value.name += ' (副本)';
        value.source = natural ? 'gpt' : 'custom';
        saveStylePreset(value);
        edit(value);
        return;
      }
      saveStylePreset(value);
      if (draft.favorite !== favorites.has(value.id)) toggle(value.id);
      if (draft.fresh || intent === 'activate') {
        activateStylePreset(value.id);
      } else if (value.id === current.id) {
        activateStylePreset(value.id, { quiet: true });
      }
      setDraft(undefined);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  const exportBatch = async () => {
    if (!batch?.size || exporting) return;
    setExporting(true);
    try {
      await exportSelectedStylePresetsToFile(batch, {includeBuiltin:true,zip:true});
      setBatch(undefined);
    } catch (err) {
      toast('error',String(err));
    } finally {
      setExporting(false);
    }
  };
  const select = (id: string) => {
    if (batch) {
      const next=new Set(batch);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setBatch(next);
    } else if (id !== current.id) activateStylePreset(id);
  };
  const show = () => {
    setLibraryMenu(false);
    setQuery('');
    setFilter('all');
    setOpen(true);
  };
  const { shown, toolbar } = useStyleLibrary(open ? presets : [], true, query, p => {
    if (filter === 'all') return true;
    if (filter === 'favorite') return favorites.has(p.id);
    if (filter.startsWith('tag:')) return p.tags?.includes(filter.slice(4)) ?? false;
    const source = resolveStylePresetSource(p);
    if (source === 'gpt') return filter === (BUILTIN_STYLE_PRESETS.some(b => b.id === p.id) ? 'builtin' : 'custom');
    return source === filter;
  });
  const inspect = () => {close(); onInspect();};
  return <section class="ms-styles" data-stn-bookmark="current">
    <header>
      <button type="button" data-stn-part="fold-trigger" class="ms-fold-button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        <b>画风预设</b>{!expanded && <small>{current.name}</small>}
      </button>
      <button type="button" class="ms-library" onClick={show}>
        画风库 · {presets.length} 套 <IllustStudioIcon name="angle" size={14}/>
      </button>
    </header>
    {expanded && <>
    <div class="ms-current">
      <strong data-stn-part="artwork">
        <svg aria-hidden="true" viewBox="0 0 72 78" preserveAspectRatio="xMidYMid slice">
          <circle cx="49" cy="23" r="9" fill="#fff9df"/>
          <path fill="#fff" opacity=".74" d="M0 17q7-3 13 1 7-5 11 0 9-1 13 3H0zm31 12q10-4 13-1 7-6 15-2 8-1 13-3v7H31Z"/>
          <path fill="#7b98d5" d="M0 38l9 3 18-11 10 9 7-2 11 8 17-8v20H0Z"/>
          <path fill="#dce9fe" d="m13 39 14-9 9 8-9-4-4 3 2-3Z"/>
          <path fill="#4668ac" d="m0 39 17 5 16 9 19-7 8 1 12-7v38H0Z"/>
          <path fill="#233d74" d="m0 43 7 4 6-13 1 8 3-1-1 6 4-2v7l15 9 37-13v30H0Z"/>
          <path stroke="#26427a" stroke-width="1.5" fill="none" d="m31 18 3 1 3-2m-14-4 2 1 3-2"/>
        </svg>
        {current.previewPath && <img key={current.previewPath} src={cover(current.previewPath)} alt="" onError={e => {e.currentTarget.hidden = true;}} />}
        <span>在用</span>
      </strong>
      <div><b title={current.name}>{favorites.has(current.id) && '★ '}{current.name}</b><small>{description(current)}</small></div>
      <button type="button" onClick={() => edit(current)}>编辑</button>
    </div>
    <div class="ms-tools" role="group" aria-label="画风导入导出">
      {catalog}
      <button data-stn-intent="import" type="button" onClick={onInspect}><IllustStudioIcon name="image"/>识图导入</button>
      <button data-stn-intent="import" type="button" onClick={onImport}><IllustStudioIcon name="import"/>导入画风</button>
      <button data-stn-intent="export" type="button" onClick={()=>onExport(current.id)}><IllustStudioIcon name="export"/>导出画风</button>
    </div>
    <div class="ms-quick">
      <div><IllustStudioIcon name="star" size={14}/>收藏与最近常用</div>
      <nav aria-label="收藏与最近常用">
        {quick.map(p => <button type="button" key={p.id} aria-pressed={p.id === current.id}
          title={p.name} onClick={() => select(p.id)}>
          {favorites.has(p.id) && <i>★</i>}{title(p)}
        </button>)}
      </nav>
    </div>
    </>}
    {open && <IllustMobileSheet full className="sp-im-style-library" title={`画风预设库 (${presets.length})`} onClose={close} busy={exporting}
      actions={<>
        <button data-stn-intent="create" type="button" class="sp-im-btn primary sm" onClick={()=>edit()}>+ 新建</button>
        <button type="button" class="sp-im-btn icon" aria-label="画风库选项" aria-expanded={libraryMenu} onClick={()=>setLibraryMenu(!libraryMenu)}>···</button>
      </>}>
      {libraryMenu && <div data-stn-part="tools" data-stn-frame="none" class="sp-im-chips" style={{background:'var(--im-card)',padding:8,borderRadius:12}}>
        <button data-stn-intent="import" type="button" class="sp-im-btn sm" onClick={inspect}>识图导入</button>
        <button data-stn-intent="import" type="button" class="sp-im-btn sm" onClick={()=>{close();onImport();}}>勾选导入 JSON/ZIP</button>
        <button type="button" class="sp-im-btn sm" onClick={()=>{setLibraryMenu(false);setBatch(batch?undefined:new Set());}}>
          {batch?'退出多选':'勾选导出 / 批量'}
        </button>
      </div>}
      <div class="sp-im-row" style={{gap:6}}>
        <SearchField class="sp-im-input" style={{background:'var(--im-card)'}} type="search" aria-label="搜索画风" placeholder="搜索画师串、分组、标签…"
          value={query} onSearch={setQuery} />
        <div class="sp-im-seg blue" data-stn-part="segments" role="group" aria-label="画风库显示样式" style={{width:94,flexShrink:0}}>
          <button type="button" aria-pressed={list} onClick={() => setList(true)}>列表</button>
          <button type="button" aria-pressed={!list} onClick={() => setList(false)}>画廊</button>
        </div>
      </div>
      <div class="sp-im-seg blue" data-stn-part="segments" role="group" aria-label="筛选画风">
        {filterTabs.map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}
      </div>
      {(libraryMenu || otherFilter) && <div class="sp-im-row">
        <select data-stn-part="filter" class="sp-im-input" aria-label="来源与标签" value={otherFilter ? filter : 'all'} onChange={e => setFilter(e.currentTarget.value)}>
          <option value="all">来源与标签：全部</option>
          {presets.some(p => resolveStylePresetSource(p) === 'baibai') && <option value="baibai">柏宝绘</option>}
          {presets.some(p => resolveStylePresetSource(p) === 'chatu8') && <option value="chatu8">智绘姬</option>}
          {[...new Set(presets.flatMap(styleTopicTags))].map(tag => <option key={tag} value={'tag:'+tag}>#{tag}</option>)}
        </select>
        <button data-stn-intent="backup" type="button" class="sp-im-link" onClick={()=>{close();onExport();}}>自建库备份</button>
      </div>}
      {!batch && toolbar}
      {batch && <div class="sp-im-between sp-im-style-batch">
        <b>已选 {batch.size} 套画风</b>
        <button data-stn-intent="export" type="button" class="sp-im-btn primary sm" disabled={exporting||!batch.size} onClick={()=>void exportBatch()}>{exporting?'打包中…':'导出 ZIP'}</button>
        <button type="button" class="sp-im-btn sm" disabled={exporting} onClick={()=>setBatch(undefined)}>退出</button>
      </div>}
      <div class={list?'sp-im-styles-list':'sp-im-styles-grid'}>
        {shown.map(p=>{
          const active = p.id === current.id;
          const model = styleModelVersion(p);
          const builtin = BUILTIN_STYLE_PRESETS.some(b=>b.id===p.id);
          return <article data-stn-frame="card" key={p.id} aria-current={active}>
            <button type="button" class="sp-im-style-pick" onClick={()=>select(p.id)}
              aria-label={(batch?'选择':'使用')+p.name} aria-pressed={batch?batch.has(p.id):active}>
              {batch && <span class="sp-im-style-check" aria-hidden="true">{batch.has(p.id)?'✓':''}</span>}
              <span class="sp-im-style-art" style={background(p)}>
                {paperLayout.value && (!list || !active) && <IllustStudioIcon name="image" size={list ? 18 : 28} />}
                {p.previewPath && <img loading="lazy" src={cover(p.previewPath)} alt="" onError={e=>{e.currentTarget.hidden=true;}}/>}
                {list ? (active && <strong>✓</strong>) : <small>{active ? (model && model+' · ')+'✓ 在用' : model || (builtin?'内置':'自建')}</small>}
              </span>
              <span class="sp-im-item-text"><b>{p.name}</b>{list && <small>{model && model+' · '}{description(p)}</small>}</span>
            </button>
            <button type="button" class="sp-im-btn icon" aria-label={'收藏'+p.name} aria-pressed={favorites.has(p.id)} onClick={()=>toggle(p.id)}>★</button>
            <button type="button" class={list?'sp-im-btn sm':'sp-im-link'} aria-label={'编辑'+p.name} onClick={()=>edit(p)}>编辑</button>
          </article>;
        })}
      </div>
      {!shown.length && <div class="sp-im-sub">没有符合条件的画风</div>}
    </IllustMobileSheet>}
    {draft && <IllustMobileSheet key={draft.value.id} full className="sp-im-style-editor"
      title={draft.fresh?'新建画风预设':'编辑画风预设'} busy={saving} onClose={()=>setDraft(undefined)}
      actions={!draft.fresh && <button data-stn-intent="copy" type="button" class="sp-im-btn" disabled={cannotSave}
        onClick={()=>void save('copy')}>复制副本</button>}
      footer={<>
        <ActionFeedback tone="error" text={saveError} />
        {!draft.fresh && !BUILTIN_STYLE_PRESETS.some(p=>p.id===draft.value.id)
          ? <button data-stn-intent="delete" type="button" class="sp-im-btn danger" disabled={saving} onClick={()=>setRemoving(true)}>删除</button>
          : <button type="button" class="sp-im-btn" disabled={saving} onClick={()=>setDraft(undefined)}>取消</button>}
        <button data-stn-intent="save" type="button" class="sp-im-btn primary" disabled={cannotSave} onClick={()=>void save()}>
          {saving?'保存中…':'保存画风'}
        </button>
      </>}>
      <div data-stn-part="card" class="sp-im-card" inert={saving}>
        <input type="file" hidden accept="image/*" ref={coverInput} onChange={e=>{
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (file) patchDraft({coverFile:file, preview:URL.createObjectURL(file)});
        }}/>
        {fields(draft.value, value=>patchDraft({value}), {
          fresh:draft.fresh, cannotSave, tags:draft.tags, setTags:tags=>patchDraft({tags}),
          preview:draft.preview, pickCover:()=>coverInput.current?.click(),
          clearCover:()=>patchDraft({coverFile:undefined, preview:undefined, value:{...draft.value, previewPath:undefined}}),
          activate:()=>void save('activate'),
        })}
        <label class="sp-im-check">
          <input data-stn-part="check" type="checkbox" checked={draft.favorite} onChange={e=>patchDraft({favorite:e.currentTarget.checked})}/>
          标星收藏（置顶显示在首页常用区）
        </label>
      </div>
    </IllustMobileSheet>}
    {draft && removing && <IllustSheetConfirm title="删除画风" message={`确定删除画风「${draft.value.name}」？删除后不可恢复。`}
      onClose={()=>setRemoving(false)} onConfirm={()=>{
        deleteStylePreset(draft.value.id);
        if (batch?.has(draft.value.id)) setBatch(new Set([...batch].filter(id=>id!==draft.value.id)));
        setRemoving(false);setDraft(undefined);
      }}/>}
  </section>;
}
