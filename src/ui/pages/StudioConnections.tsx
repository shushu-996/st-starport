import { SearchField } from '../SearchField';
import { getIllustConfig } from '../../tools/illust/engine';
import { useEffect, useState, useMemo } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { missingShared, rememberSharedKey, sharedEntry, sharedUrl, vaultRef } from '../../tools/studio/sharedApi';
import { scanPluginApis } from '../../tools/studio/apiImport';
import { apiVaultEntries, ensureApiVaultLoaded, isHttpApiUrl, readApiEntryKey, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { confirmText } from '../../st/st';
import { deleteApiVaultEntry } from '../../tools/studio/apiVault';
import { matchDirectorEntry } from './directorConnection';
import { IllustMobileSheet } from '../IllustMobileSheet';
import { getApiSourceMeta } from '../../tools/studio/apiSources';
import { ApiV5Editor } from './ApiV5Editor';
import { ApiDialog, ApiSearch } from './ApiV5Parts';
import { useTouchStudio } from '../useStudioMobile';

export type ApiChoice = { name: string; detail: string; select: () => void | Promise<void>; edit?: () => void; remove?: () => void };
type Group = { label: string; items: ApiChoice[]; hint?: string };

export function ApiChoices({groups, onClose, footer, children, busy, problem, title = "选择副 API", controls, headerAction}: {
  headerAction?: ComponentChildren;
  groups: Group[]; onClose: () => void; footer?: ComponentChildren; children?: ComponentChildren;
  busy?: boolean; problem?: string; title?: string; controls?: ComponentChildren;
}) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const query = search.trim().toLowerCase();
  const results = groups.map(group => ({ ...group, items: group.items.filter(item =>
    [group.label, item.name, item.detail].join(' ').toLowerCase().includes(query)) })).filter(g => g.items.length);
  return <ApiDialog title={title} onClose={onClose} busy={busy} footer={footer} studioSheet={Boolean(headerAction)} headerAction={headerAction}>
    {children}
    <ApiSearch value={search} onChange={value => {setSearch(value); setExpanded({});}} placeholder="搜索连接名称、插件或模型…" />
    {controls}
    {problem && <p role="alert" class="stm-api-v5-note">{problem}</p>}
    {results.map(group => {
      const collapsible = group.label === '其他插件已填' || group.label === '酒馆 API 配置';
      const open = !collapsible || (expanded[group.label] ?? Boolean(query));
      const label = `${group.label} (${group.items.length})`;
      return <div key={group.label}>
        <div class="stm-api-v5-between stm-api-v5-picker-head">
          {collapsible ? <button type="button" class="link stm-picker-group" aria-expanded={open}
            onClick={() => setExpanded(previous => ({...previous, [group.label]: !open}))}>
            <b>{label}</b><span aria-hidden="true">{open ? '▾' : '▸'}</span>
          </button> : <b>{label}</b>}
          <small>{group.hint}</small>
        </div>
        {open && group.items.map((item, i) => <div key={i} class="stm-api-v5-row">
          <span class="stm-api-v5-info"><b>{item.name}</b><small>{item.detail}</small></span>
          <div class="stm-picker-actions">
            {item.edit && <button type="button" class="link" onClick={item.edit} disabled={busy}>编辑</button>}
            {item.remove && <button type="button" class="link danger" onClick={item.remove} disabled={busy}>删除</button>}
            <button type="button" class="primary" disabled={busy} onClick={() => void item.select()}>选用</button>
          </div>
        </div>)}
      </div>;
    })}
    {!results.length && <p class="stm-api-v5-empty">没有匹配的连接</p>}
  </ApiDialog>;
}

/** A named, shared connection is always edited in the host library. Dedicated
 * endpoints (e.g. images-only APIs) are not advertised to the host as chat. */
export function StudioServiceBinding({kind, apiRef, url, apiKey, onPick, onSeparate}: {
  kind:'image'|'voice'; apiRef?:string; url:string; apiKey:string;
  onPick:(entry:ApiVaultEntry)=>void|Promise<void>; onSeparate:()=>void;
}) {
  const [editing,setEditing] = useState<Partial<ApiVaultEntry>>();
  const current = sharedEntry(apiRef, kind);
  const purpose = kind==='voice' ? '语音' : '生图';
  const draft = {id:'',source:'custom',group:'',name:'',model:'',url,apiKey,updatedAt:0};
  const canImport = !apiRef && sharedUrl(draft,'director');
  return <>
    <small class="stn-muted">{apiRef ? current
      ? '跟随副 API · ' + current.name + '。' + purpose + '模型单独设置。' : missingShared
      : purpose + '专用接口不作为聊天连接。'}
      {current && <button type="button" class="stn-linkbtn" onClick={()=>setEditing(current)}>编辑酒馆连接</button>}
      {apiRef && <button type="button" class="stn-linkbtn" onClick={onSeparate}>改用专用接口</button>}
      {canImport && <button type="button" class="stn-linkbtn" onClick={()=>setEditing({...draft,name:new URL(url).hostname})}>也支持聊天？存入酒馆</button>}
    </small>
    {editing && <ApiV5Editor initial={editing} purpose={kind} onClose={()=>setEditing(undefined)}
      onSaved={async (entry, key)=>{
        rememberSharedKey(entry,key);
        await onPick({...entry, url:sharedUrl(entry,kind),apiKey:''});
      }}/>}
  </>;
}

export function StudioPicker({onClose, kind, onPick, special = [], onImport}: {
  onClose: () => void; kind: 'voice' | 'image' | 'director' | 'nai';
  onPick: (entry: ApiVaultEntry) => void | Promise<void>;
  special?: ApiChoice[]; onImport?: () => void | Promise<void>;
}) {
  const [scanned] = useState(() => kind === 'nai' ? [] : scanPluginApis().filter(e => sharedUrl({...e,updatedAt:0},kind)));
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [target,setTarget] = useState<ApiVaultEntry>();
  const [key,setKey] = useState('');
  const [editing, setEditing] = useState<Partial<ApiVaultEntry>>();
  const [directorSearch,setDirectorSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('');
  const manage = kind !== 'nai';
  const directorSheet = useTouchStudio() && kind === 'director';
  const groupNames = [...new Set(apiVaultEntries.value.filter(e=>kind!=='nai' && sharedUrl(e,kind)).map(entry=>entry.group).filter(Boolean))];
  const [form,setForm] = useState<'list'|'new'>('list');
  const [url,setUrl] = useState('');
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  const back = () => {setTarget(undefined); setForm('list'); setError(''); setKey('');};
  async function pick(entry: ApiVaultEntry, supplied = '') {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (entry.nativeProfileId && kind !== 'nai') {
        const url = sharedUrl(entry,kind);
        if (!url) throw new Error(missingShared);
        const byId = kind === 'director' && entry.source === 'custom' && getIllustConfig().directorPresetMode === 'independent';
        if (!byId && !supplied.trim() && !await readApiEntryKey(entry) && (entry.secretId || entry.source !== 'custom')) {
          setTarget(entry);
          return;
        }
        rememberSharedKey(entry, supplied);
        await onPick({...entry, url, apiKey:''});
      } else {
        await onPick({...entry, apiKey: supplied.trim() || entry.apiKey});
      }
      onClose();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  if (editing) return <ApiV5Editor purpose={kind==='nai' ? undefined : kind} initial={editing} onClose={()=>setEditing(undefined)} studioDirector={directorSheet}
    onStudioDelete={directorSheet && editing.id ? async () => {
      await deleteApiVaultEntry(editing.id!);
      setEditing(undefined);
      setActiveGroup('');
    } : undefined}
    onSaved={async (saved, supplied) => { await pick(saved, supplied); }} />;
  if (target || form === 'new') return <ApiDialog title={target ? '补填一次密钥' : 'NovelAI 专用接口'} busy={busy} onClose={back}
    footer={<button type="button" class="primary" disabled={busy || (target ? !key.trim() : !isHttpApiUrl(url.trim()))}
      onClick={()=>void pick(target ?? {id:'manual', name:new URL(url.trim()).hostname, source:'custom', group:'',
        url:url.trim(), apiKey:'', model:'', updatedAt:0}, key)}>应用到当前功能</button>}>
    {target ? <p>{target.name} · 仅供本次页面使用，不写入角色或连接库。</p> : <>
      <label class="stm-api-v5-field">接口地址<input value={url} onInput={e=>setUrl(e.currentTarget.value)} /></label>
      <small>NovelAI 使用独立协议，不是酒馆聊天连接。</small>
    </>}
    <label class="stm-api-v5-field">API 密钥<input type="password" autoComplete="off" value={key} onInput={e=>setKey(e.currentTarget.value)} /></label>
    {error && <p role="alert">{error}</p>}
  </ApiDialog>;
  const sources: Group[] = [
    {label:'已保存的接入点',items:special.map(option => ({...option,select:async()=>{
      setBusy(true);
      try { await option.select(); onClose(); } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
    }}))},
    {label:'其他插件已填',hint:kind==='voice'?'需支持语音合成':kind==='image'?'需支持生图':'', items:scanned.map(item=>({
      name:item.name,detail:item.plugin+' · '+(item.model || item.url),select:()=>setEditing({...item,id:undefined}),
    }))},
  ];
  if (directorSheet) {
    // 星绘用连接库卡片，第三方已填的只读接入点仍能单独选用。
    const cfg = getIllustConfig();
    const query = directorSearch.trim().toLowerCase();
    const matches = (...parts:string[]) => parts.join(' ').toLowerCase().includes(query);
    const channels = cfg.directorChannels || [];
    const current = channels.find(channel=>channel.id===cfg.activeDirectorChannelId);
    const activeEntry = current && cfg.directorSource==='custom' ? matchDirectorEntry(current,apiVaultEntries.value) : undefined;
    const entries = apiVaultEntries.value.flatMap(entry=>{
      const url = sharedUrl(entry,'director');
      if (!isHttpApiUrl(url)) return [];
      const address = new URL(url);
      const channel = entry===activeEntry ? current : channels.find(c=>c.name===entry.name && c.url===url && c.model===entry.model);
      return [{entry,url,channel,group:entry.group || '通用反代',address:address.origin + address.pathname}];
    });
    const filters = [...new Set(entries.map(e=>e.group))];
    const connections = entries.filter(({entry,group,address})=>
      (!activeGroup || group===activeGroup) && matches(entry.name,group,entry.model,address));
    const external = activeGroup ? [] : sources.flatMap(g=>g.items.filter(item=>matches(g.label,item.name,item.detail)));
    return <IllustMobileSheet title="星港 · 副 API 与连接库" onClose={onClose} busy={busy}
      actions={<button type="button" class="sp-im-btn primary sm" disabled={busy} onClick={()=>setEditing({source:'custom'})}>+ 新建渠道</button>}
      footer={<button type="button" class="sp-im-btn primary" disabled={busy} onClick={onClose}>返回星绘</button>}>
      <div class="sp-im-card" style={{gap:8}}>
        <div class="sp-im-between">
          <span class="sp-im-sub">选择连接库里的副 API 后，导演跟随它的地址、认证和模型，不切换主聊天。</span>
          {onImport && <button type="button" class="sp-im-link" disabled={busy} onClick={async()=>{
            setBusy(true); setError('');
            try { await onImport(); } catch (e) {setError((e as Error).message);} finally {setBusy(false);}
          }}>导入柏宝绘</button>}
        </div>
        <SearchField class="sp-im-input" aria-label="搜索连接" placeholder={`搜索 ${entries.length + sources.reduce((n,g)=>n+g.items.length,0)} 条连接（名称 / 分组 / 模型 / 地址）…`}
          value={directorSearch} onSearch={setDirectorSearch} />
        <div class="sp-im-chips sp-im-api-filters">
          {['',...filters].map(group=><button key={group} type="button" class="sp-im-chip" aria-pressed={activeGroup===group}
            onClick={()=>setActiveGroup(group)}><span>{group || '全部'}</span></button>)}
        </div>
        {error && <span role="alert" class="sp-im-sub" style={{color:'var(--im-danger)'}}>{error}</span>}
      </div>
      <div class="sp-im-api-list">
        {connections.map(({entry,url,group,address,channel})=>{
          const active=entry===activeEntry;
          return <div key={entry.id} class="sp-im-card" aria-current={active}>
            <div class="sp-im-between">
              <div class="sp-im-row sp-im-api-name">
                <b title={entry.name}>{entry.name}</b><span title={group}>{group}</span>
                {active && <span>当前使用</span>}
              </div>
              <div class="sp-im-row" style={{gap:5,flexShrink:0}}>
                <button type="button" class={`sp-im-btn sm ${active?'':'primary'}`} disabled={busy}
                  onClick={()=>void pick(entry)}>{active?'重连':'选用'}</button>
                <button type="button" class="sp-im-btn sm" disabled={busy} onClick={()=>setEditing(entry)}>编辑</button>
              </div>
            </div>
            <span class="sp-im-sub">{[getApiSourceMeta(entry.source).label,entry.model].filter(Boolean).join(' · ')}</span>
            <small class="sp-im-hint">{address}{channel && ` · 思考 ${channel.reasoningEffort||'默认'} · SSE ${channel.stream?'开':'关'}`}</small>
          </div>;
        })}
        {external.map((item,i)=><div class="sp-im-card" key={i}>
          <div class="sp-im-between"><b>{item.name}</b>
            <button type="button" class="sp-im-btn sm primary" disabled={busy} onClick={()=>void item.select()}>选用</button>
          </div>
          <span class="sp-im-sub">{item.detail}</span>
        </div>)}
        {!connections.length && !external.length && <span class="sp-im-sub">没有匹配的连接</span>}
      </div>
    </IllustMobileSheet>;
  }
  const groups: Group[] = [
    {label:'已保存的副 API',items:kind==='nai' ? [] : apiVaultEntries.value.flatMap(entry=>{
      if (manage && activeGroup && entry.group!==activeGroup) return [];
      const url = sharedUrl(entry,kind);
      if (!isHttpApiUrl(url)) return [];
      return [{
        name:entry.name, detail:[entry.group,entry.model || url].filter(Boolean).join(' · '),
        select:()=>pick(entry),
        ...(manage ? {
          edit:()=>setEditing(entry),
          remove:async()=>{
            if (!await confirmText('删除 API 配置',entry.name,'删除')) return;
            try { await deleteApiVaultEntry(entry.id); } catch(error) { setError((error as Error).message); }
          },
        } : {}),
      }];
    })},
    ...sources,
  ];
  const create = <button type="button" class="primary" onClick={()=>manage ? setEditing({source:'custom'}) : setForm('new')} disabled={busy}>
    {manage ? '＋ 新建渠道' : '填写 NovelAI 专用接口'}
  </button>;
  const importButton = onImport && <button type="button" disabled={busy} onClick={async()=>{
    setBusy(true);setError('');
    try {await onImport();} catch(e) {setError((e as Error).message);} finally {setBusy(false);}
  }}>导入柏宝绘</button>;
  return <ApiChoices groups={groups} busy={busy} problem={error} onClose={onClose}
    title={manage ? '副 API 与连接库' : '选择副 API'}
    controls={manage && groupNames.length>0 && <div class="stm-picker-filters">
      {['',...groupNames].map(group=><button type="button" key={group} aria-pressed={group===activeGroup}
        onClick={()=>setActiveGroup(group)}>{group || '全部分组'}</button>)}
    </div>}
    footer={<>{importButton}{create}</>}>
    {manage && <small class="stn-muted">{kind==='director' ? '跟随副 API 的地址、认证和模型。' :
      '跟随副 API 的地址和认证，保留' + (kind==='voice' ? '语音' : '生图') + '模型。请确认服务支持该功能。'}其他插件的配置需确认后存入酒馆，不会自动同步。</small>}
  </ApiChoices>;
}

export function TextChannelPicker({options,value,disabled,onPick,follow}:{
  options:{id:string;label:string;shortLabel:string}[]; value:string; disabled?:boolean;
  onPick:(id:string)=>void; follow?:boolean;
}) {
  const [open,setOpen]=useState(false);
  const list=follow?[{id:'',label:'跟随星绘当前导演模型（默认）',shortLabel:'跟随星绘'},...options]:options;
  const [editing,setEditing]=useState<Partial<ApiVaultEntry>>();
  const scanned=useMemo(()=>open ? scanPluginApis().filter(e=>sharedUrl({...e,updatedAt:0},'director')) : [],[open]);
  useEffect(()=>{ if(open) void ensureApiVaultLoaded(); },[open]);
  const groups: Group[] = ['模型渠道', '酒馆 API 配置'].map((label, i) => ({label,
    items:list.filter(o => o.id.startsWith('vault:') === (i === 1)).map(o => ({
      name:o.shortLabel,detail:o.label,select:()=>{onPick(o.id);setOpen(false);}
    }))
  }));
  groups.splice(1, 0,{label:'其他插件已填',items:scanned.map(entry=>({
    name:entry.name,detail:entry.plugin+' · '+(entry.model || entry.url),
    select:()=>setEditing({...entry,id:undefined}),
  }))});
  return <>
    <button class="text_pole stm-subapi-select" type="button" disabled={disabled} onClick={()=>setOpen(true)}>
      {list.find(o=>o.id===value)?.label || '重新选择副 API'} ›
    </button>
    {editing ? <ApiV5Editor initial={editing} purpose="director" onClose={()=>setEditing(undefined)}
      onSaved={entry=>{onPick(vaultRef(entry));setOpen(false);}}/> :
      open && <ApiChoices groups={groups} onClose={()=>setOpen(false)} />}
  </>;
}
