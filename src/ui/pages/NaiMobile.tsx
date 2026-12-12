import { useState } from 'preact/hooks';
import { NAI_MODELS } from '../../core/illust';
import { getIllustConfig, updateIllustConfig } from '../../tools/illust/engine';
import { NaiQuotaBar } from '../NaiQuotaBar';
import { StudioPicker } from './StudioConnections';

const samplers = ['k_euler','k_euler_ancestral','k_dpmpp_2s_ancestral','k_dpmpp_2m','k_dpmpp_sde','k_dpmpp_2m_sde','ddim_v3'];

export function NaiSampler({value, change, optional, fixed}: {
  value:string; change:(v:string)=>void; optional?:boolean; fixed?:boolean;
}) {
  const selected = fixed ? 'k_euler_ancestral' : value || (optional ? '' : 'k_euler_ancestral');
  return <select class="text_pole stn-select" disabled={fixed} value={selected} onChange={e=>change(e.currentTarget.value)}>
    {optional && <option value="">不绑定</option>}
    {selected && !samplers.includes(selected) && <option value={selected}>{selected}（原配置）</option>}
    {samplers.map(s=><option key={s} value={s}>{s}</option>)}
  </select>;
}

export function NaiFields({endpoints}: {endpoints: {url:string; key?:string; name:string}[]}) {
  const cfg = getIllustConfig();
  const [picking,setPicking] = useState(false);
  const [show,setShow] = useState(false);
  const endpoint = endpoints.find(ep=>ep.url.replace(/\/+$/,'')===cfg.naiApiUrl.replace(/\/+$/,'') && (!ep.key || ep.key===cfg.naiApiKey));
  const apply = (url:string,key='') => updateIllustConfig({naiApiUrl:url,naiApiKey:key,
    naiMode:!key && url.replace(/\/+$/,'')==='https://image.novelai.net' ? 'st-proxy':'direct'});
  return <>
    <div class="sp-fields">
      <div><label for="sp-nai-model">模型版本</label>
        <button type="button" onClick={()=>setPicking(true)}>接入点：{endpoint?.name || (cfg.naiMode==='st-proxy'?'酒馆代理':'自定义')} ›</button>
      </div>
      <select id="sp-nai-model" value={cfg.naiModel} onChange={e=>updateIllustConfig({naiModel:e.currentTarget.value})}>
        {NAI_MODELS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      <div><label for="sp-nai-url">接口地址</label>
        <select aria-label="连接方式" value={cfg.naiMode} onChange={e=>updateIllustConfig({naiMode:e.currentTarget.value as 'direct'|'st-proxy'})}>
          <option value="st-proxy">酒馆代理</option><option value="direct">直连 / 反代</option>
        </select>
      </div>
      <input id="sp-nai-url" value={cfg.naiApiUrl} placeholder="https://image.novelai.net"
        onChange={e=>{ const url=e.currentTarget.value.trim(); if(url!==cfg.naiApiUrl) apply(url); }} />
      <div><label for="sp-nai-key">NovelAI 密钥</label>
        <button type="button" class="sp-key" aria-label={show?'隐藏密钥':'显示密钥'} onClick={()=>setShow(!show)}>{show?'隐藏':cfg.naiApiKey?'已填':'未填'}</button>
      </div>
      <input id="sp-nai-key" type={show?'text':'password'} autoComplete="off" value={cfg.naiApiKey}
        placeholder={cfg.naiMode==='st-proxy'?'酒馆已填可留空':'填写密钥'} onChange={e=>updateIllustConfig({naiApiKey:e.currentTarget.value.trim()})} />
    </div>
    {picking && <StudioPicker kind="nai" onClose={()=>setPicking(false)} onPick={entry=>apply(entry.url,entry.apiKey)}
      special={[{name:'NovelAI 官方',detail:'酒馆代理',select:()=>apply('https://image.novelai.net')},
        ...endpoints.map(ep=>({name:ep.name,detail:'柏宝绘 · '+ep.url,select:()=>apply(ep.url,ep.key)}))]} />}
    <NaiQuotaBar strip />
  </>;
}
