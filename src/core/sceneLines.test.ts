import {describe,expect,it,vi} from 'vitest';
import {defaultIllustConfig, type DirectorScenePlan} from './illust';
import {resolveScene} from './sceneRules';
import {SceneAdmission,planLines,type LineProfile,type SceneLineGroup} from './sceneLines';
import {gateAvailability,noteIllustRateLimited,resetIllustGatesForTest} from './illustRateLimit';
const styles=['gpt-a','gpt-b','gpt-rule'].map(id=>({id,name:id,prefixTags:'style '+id,negativeTags:'bad '+id,updatedAt:''}));
const fixturePlan:DirectorScenePlan={cast:'scenery',sceneTags:'rain',captionZh:'',anchorText:'',interactionTags:'',charDynamicTags:'',userDynamicTags:''};
const group:SceneLineGroup={backend:'openai',ref:'vault:A',styleId:'gpt-a',backups:[{ref:'vault:B'},{ref:'vault:C'}]};
const profile=(ref:string):LineProfile|undefined=> ref==='deleted' ? undefined : {ref,url:'https://'+ref.slice(-1)+'.invalid/v1',name:ref.slice(-1),models:['gpt-image-2','gpt-image-1.5'],binding:'test'};
const mk=(patch:Partial<SceneLineGroup>={},adult=false)=>{
  const base={...defaultIllustConfig(),oaiModel:'gpt-image-2',oaiApiKey:'test-old',sceneSettings:{
    sfw:{backend:'openai' as const,model:'gpt-image-2'},nsfw:{backend:'openai' as const,model:'gpt-image-2'},nsfwWords:'private',
    rules:[{keywords:'rain',styleId:'gpt-rule',positive:'wet',negative:'noise',remove:''}],lines:{sfw:{...group,...patch},nsfw:{...group,ref:'vault:D',backups:[]}}}};
  const result=resolveScene(base,{...fixturePlan,sceneTags:adult?'private, rain':'rain'},styles);
  return {base,result,p:planLines(result,styles,profile)!};
};
const fresh=()=>new AbortController().signal;
const ok=()=>({busy:false,reason:'',delay:0});
describe('scene lines',()=>{
it('resolves the final keyword artwork once; copies the current model, locks, tags and size but never the previous key',()=>{
 const {p,base,result}=mk();expect(p.choices.map(c=>c.name)).toEqual(['A','B','C']);
 for(const {cfg,style} of p.choices){expect(cfg.oaiApiKey).toBe('');expect(cfg.oaiModel).toBe('gpt-image-2');expect(style).toBe(result.style);expect(style.id).toBe('gpt-rule');expect(cfg.extraPositiveTags).toContain('wet');expect(cfg.oaiSendRefImages).toBe(base.oaiSendRefImages);}
 expect(base.oaiApiKey).toBe('test-old');expect(base.oaiApiRef).toBeUndefined();expect(mk({},true).p.choices.map(c=>c.name)).toEqual(['D']);
});
it('explicit substitutions are opt in and restricted to supported models/styles',()=>{
 const {p}=mk({backups:[{ref:'vault:B',model:'gpt-image-1.5',styleId:'gpt-b'},{ref:'vault:C',model:'unknown'},{ref:'vault:X',styleId:'gone'}]});
 expect(p.choices.map(x=>[x.name,x.cfg.oaiModel,x.style.id])).toEqual([['A','gpt-image-2','gpt-rule'],['B','gpt-image-1.5','gpt-b']]);expect(p.skipped).toHaveLength(2);
});
it('considers manual capability confirmation only for the exact same station binding and model',()=>{
 const {p}=mk({backups:[{ref:'vault:B',model:'custom',confirmed:{model:'custom',binding:'test'}},{ref:'vault:C',model:'custom',confirmed:{model:'custom',binding:'old'}}]});
 expect(p.choices.map(x=>x.name)).toEqual(['A','B']);expect(p.skipped).toHaveLength(1);
});
it('preserves ordering, disable switches and distinct canonical endpoints',()=>{
 expect(mk({auto:false}).p.choices).toHaveLength(1);
 const {p}=mk({backups:[{ref:'vault:A'},{ref:'vault:C',enabled:false},{ref:'deleted'},{ref:'vault:B'}]});
 expect(p.choices.map(x=>[x.name,x.index])).toEqual([['A',0],['B',4]]);expect(p.skipped).toHaveLength(2);
 expect(()=>mk({ref:'deleted'})).toThrow(/主线路/);
});
it('keeps the next compatible station when an earlier backup is already known not to accept this scene’s references',()=>{
 const x=mk(), p=planLines(x.result,styles,profile,c=>c.oaiApiRef==='vault:B'?'no reference edits':undefined)!;
 expect(p.choices.map(c=>c.name)).toEqual(['A','C']);expect(p.skipped).toEqual(['备用 1：no reference edits']);
});
it('is a no-op before configuration, including a group persisted for a different backend',()=>{
 const {result}=mk({ref:'',backups:[]});expect(planLines(result,styles,profile)).toBeUndefined();
 expect(planLines({...result,cfg:{...result.cfg,backend:'novelai'}},styles,profile)).toBeUndefined();
});
it('atomically assigns A/B/C; fourth pending task wakes on C without waiting for A; repeated release is harmless',async()=>{
 const {p}=mk(), pool=new SceneAdmission(ok), signal=fresh(), l=await Promise.all([1,2,3].map(()=>pool.acquire(p,1,signal)));
 expect(l.map(x=>x.choice.name)).toEqual(['A','B','C']);
 const wait=vi.fn(), pending=pool.acquire(p,1,signal,wait);expect(wait).toHaveBeenCalledOnce();
 l[2].release();const d=await pending;expect(d.choice.name).toBe('C');l[2].release();d.release();l[1].release();l[0].release();
 expect((await pool.acquire(p,1,signal)).choice.name).toBe('A');
});
it('overlapping preparatory tasks distribute even if the shared concurrency setting is four',async()=>{
 const {p}=mk(),pool=new SceneAdmission(ok),sig=fresh(),[a,b]=await Promise.all([pool.acquire(p,4,sig),pool.acquire(p,4,sig)]);
 expect([a.choice.name,b.choice.name]).toEqual(['A','B']);a.entered();a.release();b.release();
});
it('an aborted pending task never holds a station or sends; new tasks avoid recorded 429 cooldown',async()=>{
 const {p}=mk({backups:[]}),pool=new SceneAdmission(ok),a=await pool.acquire(p,1,fresh());
 const ctl=new AbortController(), waiter=pool.acquire(p,1,ctl.signal);ctl.abort();await expect(waiter).rejects.toMatchObject({name:'AbortError'});
 a.release();(await pool.acquire(p,1,fresh())).release();
 const full=mk().p;noteIllustRateLimited(full.choices[0].gate,4000);const r=await new SceneAdmission(gateAvailability).acquire(full,1,fresh());
 expect(r.choice.name).toBe('B');expect(r.reason).toContain('限流');r.release();resetIllustGatesForTest();
});
});
