import { useEffect } from 'preact/hooks';
import { SuggestedInput } from '../StarSelect';
import type { IllustConfig,StylePreset } from '../../st/st';
import { NAI_MODELS,stylePresetsForBackend } from '../../core/illust';
import { MAX_BACKUPS,type Lane,type SceneLineGroup,type SceneBackup } from '../../core/sceneLines';
import type { SceneSettings } from '../../core/sceneRules';
import { ensureApiVaultLoaded } from '../../tools/studio/apiVault';
import { sceneConnection,lineOptions } from '../../tools/illust/sceneConnections';

export function SceneLinesEditor({lane,cfg,styles,settings,save}:{
  lane:Lane;cfg:IllustConfig;styles:StylePreset[];settings:SceneSettings;save:(next:SceneSettings)=>void
}) {
  useEffect(()=>{void ensureApiVaultLoaded().catch(()=>{});},[]);
  const target=settings[lane],backend=target?.backend || cfg.backend;
  if(backend!=='novelai' && backend!=='openai')return <small>此后端沿用当前工作流。可从连接库设置备用线路的后端：GPT / 兼容接口、NovelAI。</small>;
  const group:SceneLineGroup=settings.lines?.[lane]?.backend===backend ? settings.lines[lane]! : {backend};
  const options=lineOptions(backend);
  const list=Array.isArray(group.backups)?group.backups.filter(x=>x && typeof x==='object').slice(0,MAX_BACKUPS):[];
  const patch=(part:Partial<SceneLineGroup>)=>save({...settings,lines:{...settings.lines,[lane]:{...group,...part}}});
  const update=(i:number,x:Partial<SceneBackup>)=>patch({backups:list.map((v,j)=>i===j?{...v,...x}:v)});
  const shift=(i:number,j:number)=>{const copy=list.slice();[copy[i],copy[j]]=[copy[j],copy[i]];patch({backups:copy});};
  const model=target?.model || (backend==='openai'?cfg.oaiModel:cfg.naiModel);
  const selectRef=(value:string|undefined, set:(v:string)=>void, blank:string)=><select class="text_pole stn-select" value={value||''} onChange={e=>set(e.currentTarget.value)}>
    <option value="">{blank}</option>
    {value && !options.some(p=>p.ref===value) && <option value={value}>{sceneConnection(value,backend)?.name||'已删除或不兼容（请重选）'}</option>}
    {options.map(p=><option key={p.ref} value={p.ref}>{p.name}</option>)}</select>;
  const selectStyle=(value:string|undefined,set:(v:string)=>void,m:string,blank:string)=><select class="text_pole stn-select" value={value||''} onChange={e=>set(e.currentTarget.value)}>
    <option value="">{blank}</option>
    {stylePresetsForBackend(styles,backend,m,cfg.oaiPromptMode).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>;
  return <div class="stm-line-editor">
    <div class="stm-route-row">
      <label>主线路 · API 连接{selectRef(group.ref,ref=>patch({ref}), '沿用当前生图接口')}</label>
      <label>主线路 · 默认画风{selectStyle(group.styleId,styleId=>patch({styleId}),model,'沿用原画风 / 随机池')}</label>
    </div>
    <details data-stn-part="subsection" class="stm-rule"><summary>备用线路 · 已配 {list.filter(b=>b.ref && b.enabled!==false).length} 条</summary>
      <label class="stm-line-check"><input data-stn-part="check" type="checkbox" checked={group.auto!==false} onChange={e=>patch({auto:e.currentTarget.checked})}/> 主线忙时，新图自动分流</label>
      <small>从上到下选择本组可用的线路。默认只换 API，保留模型、关键词命中的画风和参考图。已接单或结果不明的图不会重发。</small>
      {list.map((b,i)=>{
        const entry=b.ref?sceneConnection(b.ref,backend):undefined,active=b.model||model;
        const known=!!entry?.models.includes(active), confirmed=!!entry?.binding && b.confirmed?.binding===entry.binding && b.confirmed.model===active;
        return <div data-stn-part="subsection" class="stm-line-item" key={i}>
          <label class="stm-line-check"><input data-stn-part="check" type="checkbox" checked={b.enabled!==false} onChange={e=>update(i,{enabled:e.currentTarget.checked})}/>启用备用 {i+1}</label>
          <label>API 连接{selectRef(b.ref,ref=>update(i,{ref,confirmed:undefined}),'请选择已保存连接')}</label>
          <label>备用模型<SuggestedInput title="备用模型" value={b.model||''} placeholder={'沿用原模型 · '+model}
            options={entry?.models.length ? entry.models : backend==='novelai'?NAI_MODELS.map(m=>m.id):[]} live
            onValue={model=>update(i,{model,confirmed:undefined})}/></label>
          {entry && !known && <label class="stm-line-check"><input data-stn-part="check" type="checkbox" checked={confirmed}
            onChange={e=>update(i,{confirmed:e.currentTarget.checked && entry.binding?{model:active,binding:entry.binding}:undefined})}/>
            已向此站确认支持 {active}（否则自动跳过）</label>}
          {b.ref && !entry && <small role="alert">无法找到兼容连接，这条备用不会接单。</small>}
          <label>备用画风{selectStyle(b.styleId,styleId=>update(i,{styleId}),active,'沿用此图最终画风（含关键词）')}</label>
          <div class="stm-line-actions"><button type="button" data-stn-intent="move" class="stn-btn" disabled={!i} onClick={()=>shift(i,i-1)}>上移</button>
            <button type="button" data-stn-intent="move" class="stn-btn" disabled={i===list.length-1} onClick={()=>shift(i,i+1)}>下移</button>
            <button type="button" class="stn-btn" data-stn-intent="delete" onClick={()=>patch({backups:list.filter((_,j)=>j!==i)})}>移除</button></div>
        </div>;
      })}
      <button type="button" class="stn-btn" data-stn-intent="create" disabled={list.length>=MAX_BACKUPS} onClick={()=>patch({backups:[...list,{ref:''}]})}>＋ 添加备用线路</button>
    </details>
  </div>;
}
