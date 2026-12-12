import { importStudioChannel } from '../../tools/illust/engine';
import { useEffect, useState, useMemo } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { toMvuStoredApiUrl } from '../../core/mvu';
import { scanPluginApis } from '../../tools/studio/apiImport';
import { apiVaultEntries, ensureApiVaultLoaded, isHttpApiUrl, readApiEntryKey, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { confirmText } from '../../st/st';
import { deleteApiVaultEntry } from '../../tools/studio/apiVault';
import { ApiV5Editor } from './ApiV5Editor';
import { ApiDialog, ApiSearch } from './ApiV5Parts';
import { useStudioMobile } from '../useStudioMobile';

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

export function StudioPicker({onClose, kind, onPick, special = [], onImport}: {
  onClose: () => void; kind: 'voice' | 'image' | 'director' | 'nai';
  onPick: (entry: ApiVaultEntry) => void | Promise<void>;
  special?: ApiChoice[]; onImport?: () => void | Promise<void>;
}) {
  const [scanned] = useState(() => kind === 'nai' ? [] : scanPluginApis());
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [target,setTarget] = useState<ApiVaultEntry>();
  const [key,setKey] = useState('');
  const [editing, setEditing] = useState<Partial<ApiVaultEntry>>();
  const [activeGroup, setActiveGroup] = useState('');
  const manage = Boolean(onImport) || kind === 'director';
  const directorSheet = useStudioMobile() && kind === 'director';
  const groupNames = [...new Set(apiVaultEntries.value.map(entry=>entry.group).filter(Boolean))];
  const [form,setForm] = useState<'list'|'new'>('list');
  const [url,setUrl] = useState('');
  const [model,setModel] = useState('');
  useEffect(() => { void ensureApiVaultLoaded(); }, []);
  const back = () => {setTarget(undefined); setForm('list'); setError(''); setKey('');};
  async function pick(entry: ApiVaultEntry, supplied = '') {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const apiKey = supplied.trim() || await readApiEntryKey(entry);
      if (!apiKey && entry.secretId) {setTarget(entry); return;}
      await onPick({...entry, apiKey});
      onClose();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  if (editing) return <ApiV5Editor initial={editing} onClose={()=>setEditing(undefined)}
    onSaved={async (saved, supplied) => {
      const url = saved.url || toMvuStoredApiUrl('',saved.source);
      if (!isHttpApiUrl(url)) throw new Error('此连接没有可用于独立导演的接口地址');
      await onPick({...saved,url,apiKey:supplied || await readApiEntryKey(saved)});
      onClose();
    }} />;
  if (target || form === 'new') return <ApiDialog title={target ? '补填一次密钥' : '新建连接'} busy={busy} onClose={back}
    footer={<button type="button" class="primary" disabled={busy || (target ? !key.trim() : !isHttpApiUrl(url.trim()))}
      onClick={()=>void pick(target ?? {id:'manual', name:new URL(url.trim()).hostname, source:'custom', group:'',
        url:url.trim(), apiKey:'', model:model.trim(), updatedAt:0}, key)}>应用到当前功能</button>}>
    {target ? <p>{target.name} · {target.url}</p> : <>
      <label class="stm-api-v5-field">接口地址<input value={url} onInput={e=>setUrl(e.currentTarget.value)} /></label>
      {kind === 'director' && <label class="stm-api-v5-field">模型<input value={model} onInput={e=>setModel(e.currentTarget.value)} /></label>}
    </>}
    <label class="stm-api-v5-field">API 密钥<input type="password" autoComplete="off" value={key} onInput={e=>setKey(e.currentTarget.value)} /></label>
    {error && <p role="alert">{error}</p>}
  </ApiDialog>;
  const groups: Group[] = [
    {label:'已保存的接入点',items:special.map(option => ({...option,select:async()=>{
      setBusy(true);
      try { await option.select(); onClose(); } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
    }}))},
    {label:'其他插件已填',hint:kind==='voice'?'需支持语音合成':kind==='image'?'需支持生图':'', items:scanned.map(item=>({
      name:item.name,detail:item.plugin+' · '+(item.model || item.url),select:()=>pick({...item,updatedAt:0}),
    }))},
    {label:'酒馆 API 配置',items:kind==='nai' ? [] : apiVaultEntries.value.flatMap(entry=>{
      if (manage && activeGroup && entry.group!==activeGroup) return [];
      const url = entry.url.trim() || toMvuStoredApiUrl('',entry.source);
      if (!isHttpApiUrl(url)) return [];
      return [{
        name:entry.name, detail:[entry.group,entry.model || url].filter(Boolean).join(' · '),
        select:()=>pick({...entry,url}),
        ...(manage ? {
          edit:()=>setEditing(entry),
          remove:async()=>{
            if (!await confirmText('删除 API 配置',entry.name,'删除')) return;
            try { await deleteApiVaultEntry(entry.id); } catch(error) { setError((error as Error).message); }
          },
        } : {}),
      }];
    })},
  ];
  const create = <button type="button" class="primary" onClick={()=>manage ? setEditing({source:'custom'}) : setForm('new')} disabled={busy}>
    {manage ? '＋ 新建渠道' : '＋ 新建连接'}
  </button>;
  const importButton = onImport && <button type="button" disabled={busy} onClick={()=>void onImport()}>导入柏宝绘</button>;
  return <ApiChoices groups={groups} busy={busy} problem={error} onClose={onClose}
    headerAction={directorSheet ? create : undefined}
    title={directorSheet ? '星港 · 副 API 与连接库' : manage ? '副 API 与连接库' : '选择副 API'}
    controls={manage && groupNames.length>0 && <div class="stm-picker-filters">
      {['',...groupNames].map(group=><button type="button" key={group} aria-pressed={group===activeGroup}
        onClick={()=>setActiveGroup(group)}>{group || '全部分组'}</button>)}
    </div>}
    footer={directorSheet ? undefined : <>{importButton}{create}</>}>
    {directorSheet && <div class="stm-api-v5-between"><small>与星港共用连接库，选用后立即切换星绘导演渠道。</small>{importButton}</div>}
  </ApiChoices>;
}

export function TextChannelPicker({options,value,disabled,onPick,follow}:{
  options:{id:string;label:string;shortLabel:string}[]; value:string; disabled?:boolean;
  onPick:(id:string)=>void; follow?:boolean;
}) {
  const [open,setOpen]=useState(false);
  const list=follow?[{id:'',label:'跟随星绘当前导演模型（默认）',shortLabel:'跟随星绘'},...options]:options;
  const scanned=useMemo(()=>open ? scanPluginApis() : [],[open]);
  useEffect(()=>{ if(open) void ensureApiVaultLoaded(); },[open]);
  const groups: Group[] = ['模型渠道', '酒馆 API 配置'].map((label, i) => ({label,
    items:list.filter(o => o.id.startsWith('vault:') === (i === 1)).map(o => ({
      name:o.shortLabel,detail:o.label,select:()=>{onPick(o.id);setOpen(false);}
    }))
  }));
  groups.splice(1, 0,{label:'其他插件已填',items:scanned.map(entry=>({
    name:entry.name,detail:entry.plugin+' · '+(entry.model || entry.url),
    select:()=>{
      const channel=importStudioChannel({name:entry.name,url:entry.url,key:entry.apiKey,model:entry.model},false);
      onPick(channel.id);
      setOpen(false);
    }
  }))});
  return <>
    <button class="text_pole stm-subapi-select" type="button" disabled={disabled} onClick={()=>setOpen(true)}>
      {list.find(o=>o.id===value)?.label || '重新选择副 API'} ›
    </button>
    {open && <ApiChoices groups={groups} onClose={()=>setOpen(false)} />}
  </>;
}
