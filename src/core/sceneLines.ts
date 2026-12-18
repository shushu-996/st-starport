import type { IllustConfig, StylePreset } from '../st/st';
import { NAI_MODELS, normalizeOpenAiBaseUrl, resolveOpenAiProtocol, stylePresetsForBackend } from './illust';
import { buildNaiRootUrl } from './naiQuota';
import { gateAvailability, normalizeConcurrency } from './illustRateLimit';
import type { resolveScene } from './sceneRules';

export type Lane = 'sfw' | 'nsfw';
export interface SceneBackup {
  ref: string;
  enabled?: boolean;
  confirmed?: {model:string;binding:string};
  /** Different models/styles are never inferred from the backup connection's defaults. */
  model?: string;
  styleId?: string;
}
export interface SceneLineGroup {
  /** Protocol family these refs were selected for (never reinterpret on a backend change). */
  backend: 'openai' | 'novelai';
  ref?: string;
  styleId?: string;
  auto?: boolean;
  backups?: SceneBackup[];
}
export type ResolvedScene = ReturnType<typeof resolveScene>;
export type LineProfile = {ref:string; name:string; url:string; models:readonly string[]; nativeNai?:boolean;binding?:string;check?:()=>void};
type Lookup = (ref:string, backend:SceneLineGroup['backend'])=>LineProfile|undefined;
export const MAX_BACKUPS = 8;
export function groupFor(scene: Pick<ResolvedScene,'cfg'|'adult'>) {
  const group = scene.cfg.sceneSettings?.lines?.[scene.adult ? 'nsfw' : 'sfw'];
  return group && group.backend === scene.cfg.backend ? group : undefined;
}
export function rateKey(cfg:IllustConfig) {
  const url = (cfg.backend === 'novelai' ? cfg.naiApiUrl || 'https://image.novelai.net' :
    cfg.backend === 'openai' ? cfg.oaiApiUrl || 'https://api.openai.com' :
    cfg.backend === 'sdwebui' ? cfg.sdApiUrl || 'http://127.0.0.1:7860' : cfg.comfyApiUrl || 'http://127.0.0.1:8188').trim().replace(/\/+$/, '');
  return cfg.backend + '::' + url;
}
const activeRef = (c:IllustConfig) => c.backend === 'novelai' ? c.naiApiRef : c.oaiApiRef;
const modelOf = (c:IllustConfig) => c.backend === 'novelai' ? c.naiModel || 'nai-diffusion-4-5-full' : c.oaiModel || 'image-2';
function canonical(cfg:IllustConfig) {
  const url = cfg.backend === 'novelai' ? buildNaiRootUrl(cfg.naiApiUrl) : normalizeOpenAiBaseUrl(cfg.oaiApiUrl || 'https://api.openai.com');
  try { const u=new URL(url);return cfg.backend+'::'+u.origin+u.pathname.replace(/\/+$/,''); }
  catch { return rateKey(cfg); }
}
export type LineChoice = {cfg:IllustConfig; style:StylePreset; name:string; index:number; gate:string; key:string; check?:()=>void};
function bind(cfg:IllustConfig,p:LineProfile):IllustConfig {
  return cfg.backend === 'novelai' ? {...cfg,naiApiRef:p.ref,naiApiUrl:p.url,naiApiKey:'',naiMode:'st-proxy'} :
    {...cfg,oaiApiRef:p.ref,oaiApiUrl:p.url,oaiApiKey:''};
}
const makeChoice = (cfg:IllustConfig,style:StylePreset,name:string,index:number,check?:()=>void):LineChoice =>
  ({cfg,style,name,index,gate:rateKey(cfg),key:canonical(cfg),check});

/** No requests, no reading/materializing credentials, and no rerolling scene rules or random styles. */
export function planLines(scene:ResolvedScene, styles:StylePreset[], lookup:Lookup, unsupported?:(cfg:IllustConfig)=>string|undefined) {
  const group=groupFor(scene);
  const {cfg,style}=scene;
  const extra=Array.isArray(group?.backups)?group.backups.slice(0,MAX_BACKUPS):[];
  if (!group || (!group.ref && (group.auto===false || !extra.some(x=>x?.ref && x.enabled!==false)))) return undefined;
  const ref=group.ref || activeRef(cfg);
  const primary=ref ? lookup(ref,group.backend) : undefined;
  if (ref && !primary) throw Error('本组主线路已删除或协议不匹配，未发送；请在场景分流中重选。');
  const base=primary ? bind(cfg,primary) : cfg;
  const choices=[makeChoice(base,style,primary?.name || '当前生图接口',0,primary?.check)];
  const used=new Set([choices[0].key]);
  const skipped:string[]=[];
  for (const [i,b] of extra.entries()) {
    if (!b?.ref || b.enabled===false || group.auto===false) continue;
    const skip=(t:string)=>skipped.push('备用 '+(i+1)+'：'+t);
    const p=lookup(b.ref,group.backend);
    if (!p) {skip('连接无效');continue;}
    let next=bind(base,p);
    const key=canonical(next);
    if (used.has(key)) {skip('同一接入点');continue;}
    const requested=(typeof b.model==='string'&&b.model.trim()) || modelOf(base);
    const models=p.models;
    if (!models.includes(requested) && !(p.binding && b.confirmed?.binding===p.binding && b.confirmed.model===requested) && !(p.nativeNai && NAI_MODELS.some(m=>m.id===requested))) {
      skip('未确认支持 '+requested);continue;
    }
    if (group.backend==='openai') {
      const oldProtocol=resolveOpenAiProtocol(base.oaiApiUrl,modelOf(base),base.oaiProtocol);
      if (resolveOpenAiProtocol(next.oaiApiUrl,requested,next.oaiProtocol)!==oldProtocol ||
          (next.oaiSendRefImages!==false && /^dall-e-[23]$/i.test(requested) && requested!==modelOf(base))) {
        skip('图片协议或参考图能力不匹配');continue;
      }
      next={...next,oaiModel:requested};
    } else {
      // Some NAI models cannot carry the same outfit references or Vibe encodings.
      // In doubt, keep the source model/line rather than relaxing the lock.
      if (requested!==modelOf(base) && (base.naiPreciseRefEnabled || base.activeVibeIds?.length)) {
        skip('模型更换无法保证精准参考或 Vibe');continue;
      }
      next={...next,naiModel:requested};
    }
    const styleId=b.styleId || style.id;
    const selected=styleId===style.id && requested===modelOf(base) ? style :
      stylePresetsForBackend(styles,next.backend,next.oaiModel,next.oaiPromptMode).find(s=>s.id===styleId);
    if (!selected) {skip('画风不兼容');continue;}
    const objection=unsupported?.(next);
    if(objection){skip(objection);continue;}
    used.add(key);
    choices.push(makeChoice(next,selected,p.name,i+1,p.check));
  }
  return {choices,skipped};
}

/** Per-page advisory admission before a billable call. The existing rate gate still owns spacing/429.
 * Check & reserve synchronously; queued tasks can wake for *any* still-compatible line. No remote replay. */
export class SceneAdmission {
  private leases=new Map<string,number>();
  private preparing=new Set<string>();
  private changes=new Set<()=>void>();
  constructor(private availability=gateAvailability) {}
  async acquire(plan:NonNullable<ReturnType<typeof planLines>>, concurrency:number, signal:AbortSignal, onWait?:(s:string)=>void) {
    const limit=normalizeConcurrency(concurrency);
    let notified=false;
    for (;;) {
      signal.throwIfAborted();
      let delay=Infinity;
      let primaryReason='';
      for (const c of plan.choices) {
        const held=this.leases.get(c.key)??0;
        const routedGate=this.availability(c.key,limit);
        const gate=routedGate.busy || c.gate===c.key ? routedGate : this.availability(c.gate,limit);
        if (held>=limit || this.preparing.has(c.key) || gate.busy) {
          if (!c.index) primaryReason=gate.reason || '主线路忙碌';
          // External/raw jobs use the underlying gate, not our leases.
          if (held<limit && !this.preparing.has(c.key)) delay=Math.min(delay,gate.delay||200);
          continue;
        }
        this.leases.set(c.key,held+1);
        this.preparing.add(c.key);
        let released=false,started=false;
        const entered=()=>{
          if(started)return;
          started=true;this.preparing.delete(c.key);for(const wake of [...this.changes])wake();
        };
        return {choice:c,reason:c.index ? primaryReason || '主线路忙碌' :
          notified ? '等待后使用主线路' : '主线路可用',entered,release:()=>{
          if(released)return;
          released=true;entered();
          const n=(this.leases.get(c.key)??1)-1;
          if(n)this.leases.set(c.key,n);else this.leases.delete(c.key);
          for(const wake of [...this.changes])wake();
        }};
      }
      if (!notified) {onWait?.(['线路忙碌，等待可用线路',...plan.skipped].join('；'));notified=true;}
      await new Promise<void>((resolve,reject)=>{
        let timer:ReturnType<typeof setTimeout>|undefined;
        const clear=()=>{if(timer!==undefined)clearTimeout(timer);this.changes.delete(wake);signal.removeEventListener('abort',abort);};
        const wake=()=>{clear();resolve();};
        const abort=()=>{clear();reject(signal.reason);};
        if(signal.aborted){abort();return;}
        this.changes.add(wake);signal.addEventListener('abort',abort,{once:true});
        if(Number.isFinite(delay))timer=setTimeout(wake,Math.max(1,delay));
      });
    }
  }
}
