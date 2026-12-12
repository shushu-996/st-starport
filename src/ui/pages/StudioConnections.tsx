import { importStudioChannel } from '../../tools/illust/engine';
import { useEffect, useState, useMemo } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { toMvuStoredApiUrl } from '../../core/mvu';
import { scanPluginApis } from '../../tools/studio/apiImport';
import { apiVaultEntries, ensureApiVaultLoaded, isHttpApiUrl, readApiEntryKey, type ApiVaultEntry } from '../../tools/studio/apiVault';
import { databaseAvailable } from '../../tools/studio/databaseApi';
import { ApiDialog, ApiSearch } from './ApiV5Parts';

export function DatabaseNotice() {
  return databaseAvailable() ? <p class="stm-api-v5-note">龙血玄黄只提供文本代发，不能导入 MVU。使用代发请到「星绘 → 导演模型 → 选择副 API」。</p> : null;
}

export type ApiChoice = { name: string; detail: string; select: () => void | Promise<void> };
type Group = { label: string; items: ApiChoice[]; hint?: string };

export function ApiChoices({groups, onClose, footer, children, busy, problem}: {
  groups: Group[]; onClose: () => void; footer?: ComponentChildren; children?: ComponentChildren;
  busy?: boolean; problem?: string;
}) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const results = groups.map(group => ({ ...group, items: group.items.filter(item =>
    [group.label, item.name, item.detail].join(' ').toLowerCase().includes(query)) })).filter(g => g.items.length);
  return <ApiDialog title="选择副 API" onClose={onClose} busy={busy} footer={footer}>
    {children}
    <ApiSearch value={search} onChange={setSearch} placeholder="搜索连接名称、插件或模型…" />
    {problem && <p role="alert" class="stm-api-v5-note">{problem}</p>}
    {results.map(group => <div key={group.label}>
      <div class="stm-api-v5-between stm-api-v5-picker-head"><b>{group.label} ({group.items.length})</b><small>{group.hint}</small></div>
      {group.items.map((item,i) => <div key={i} class="stm-api-v5-row">
        <span class="stm-api-v5-info"><b>{item.name}</b><small>{item.detail}</small></span>
        <button type="button" class="primary" disabled={busy} onClick={() => void item.select()}>选用</button>
      </div>)}
    </div>)}
    {!results.length && <p class="stm-api-v5-empty">没有匹配的连接</p>}
  </ApiDialog>;
}

export function StudioPicker({onClose, kind, onPick, special = [], onDatabase, preset = ''}: {
  onClose: () => void; kind: 'voice' | 'image' | 'director' | 'nai';
  onPick: (entry: ApiVaultEntry) => void | Promise<void>;
  special?: ApiChoice[]; onDatabase?: (preset: string) => void; preset?: string;
}) {
  const [scanned] = useState(() => kind === 'nai' ? [] : scanPluginApis());
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [target,setTarget] = useState<ApiVaultEntry>();
  const [key,setKey] = useState('');
  const [form,setForm] = useState<'list'|'new'|'preset'>('list');
  const [name,setName] = useState(preset);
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
  const database = onDatabase && databaseAvailable() ? [
    {name:'龙血玄黄数据库', detail:'使用数据库当前配置代发文本', select:()=>{onDatabase(''); onClose();}},
    {name:'指定数据库预设', detail:'按预设名称调用，无需填写密钥', select:()=>setForm('preset')},
  ] : [];
  if (form === 'preset') return <ApiDialog title="指定数据库预设" onClose={back}
    footer={<button type="button" class="primary" disabled={!name.trim()} onClick={()=>{onDatabase?.(name.trim());onClose();}}>选用</button>}>
    <label class="stm-api-v5-field">数据库未开放预设列表，请填写完整的 API 预设名
      <input value={name} onInput={e=>setName(e.currentTarget.value)} /></label>
  </ApiDialog>;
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
    {label:'数据库代发',items:database}, {label:'已保存的接入点',items:special.map(option => ({...option,select:async()=>{
      setBusy(true);
      try { await option.select(); onClose(); } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
    }}))},
    {label:'其他插件已填',hint:kind==='voice'?'需支持语音合成':kind==='image'?'需支持生图':'', items:scanned.map(item=>({
      name:item.name,detail:item.plugin+' · '+(item.model || item.url),select:()=>pick({...item,updatedAt:0}),
    }))},
    {label:'酒馆 API 配置',items:kind==='nai' ? [] : apiVaultEntries.value.flatMap(entry=>{
      const url = entry.url.trim() || toMvuStoredApiUrl('',entry.source);
      return isHttpApiUrl(url) ? [{name:entry.name,detail:entry.model || entry.group || url,select:()=>pick({...entry,url})}] : [];
    })},
  ];
  return <ApiChoices groups={groups} busy={busy} problem={error} onClose={onClose}
    footer={<button type="button" class="primary" onClick={()=>setForm('new')} disabled={busy}>＋ 新建连接</button>} />;
}

export function TextChannelPicker({options,value,disabled,onPick,follow}:{
  options:{id:string;label:string;shortLabel:string}[]; value:string; disabled?:boolean;
  onPick:(id:string)=>void; follow?:boolean;
}) {
  const [open,setOpen]=useState(false);
  const list=follow?[{id:'',label:'跟随星绘当前导演模型（默认）',shortLabel:'跟随星绘'},...options]:options;
  const scanned=useMemo(()=>open ? scanPluginApis() : [],[open]);
  useEffect(()=>{ if(open) void ensureApiVaultLoaded(); },[open]);
  const groups:Group[]=['数据库代发','模型渠道'].map((label,i)=>({label,
    items:list.filter(o=>o.id.startsWith('acu:')===(i===0)).map(o=>({
      name:o.shortLabel,detail:o.label,select:()=>{onPick(o.id);setOpen(false);}
    }))
  }));
  groups.splice(1,0,{label:'其他插件已填',items:scanned.map(entry=>({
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
