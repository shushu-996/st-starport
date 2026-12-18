import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {defaultIllustConfig,BUILTIN_BONUS_THEMES,type DirectorScenePlan} from '../../core/illust';
import {resetIllustGatesForTest} from '../../core/illustRateLimit';
import {settings,type Any} from '../../st/st';
import {apiVaultEntries,ensureApiVaultLoaded} from '../studio/apiVault';
const plan:DirectorScenePlan={cast:'scenery',anchorText:'岸上',captionZh:'港口',sceneTags:'harbor, blue sky, rain, boats',interactionTags:'',charDynamicTags:'',userDynamicTags:''};
let room:Any,engine:typeof import('./engine');
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const mk=(id:string)=>({id,nativeProfileId:id,name:'站点 '+id,mode:'cc' as const,group:'测试',source:'custom',url:'https://'+id+'.invalid/v1',apiKey:'fixture-'+id,model:'gpt-image-2',updatedAt:1});
const msg=()=>({mes:'岸上有许多船只，天空晴朗，夕阳的光打在船身上。',swipe_id:0,extra:{},is_user:false});
let requested:{host:string;model:string;auth:string;prompt:string}[],uploads:number,downloads:number;
let naiPreviewOrder=false;
let onGenerate:(request:RequestInit,url:string)=>Promise<Response>;
beforeEach(async()=>{
 room={extensionSettings:{},chat:[msg(),msg(),msg()],chatMetadata:{},chatId:'route-test',characterId:0,name1:'User',name2:'Sailor',characters:[{name:'Sailor',avatar:'fixture.png'}],
 getRequestHeaders:()=>({'Content-Type':'application/json'}),saveChatDebounced:()=>{},saveSettingsDebounced:()=>{},eventTypes:{},eventSource:{on:()=>{},emit:()=>{}}};
 const w={SillyTavern:{getContext:()=>room},location:{origin:'https://tavern.invalid'},addEventListener:()=>{},dispatchEvent:()=>{},toastr:{info:()=>{},warning:()=>{},success:()=>{},error:()=>{}}};
 vi.stubGlobal('window',w);vi.stubGlobal('document',{addEventListener:()=>{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null});
 requested=[];uploads=0;downloads=0;naiPreviewOrder=false;
 onGenerate=async()=>Response.json({data:[{b64_json:png}]});
 vi.stubGlobal('fetch',vi.fn(async(input:string,init:RequestInit={})=>{
  if(input==='/api/images/upload')return Response.json({path:'/user/images/fixture/'+(++uploads)+'.png'});
  if(input==='https://asset.invalid/preview.png' || input==='https://asset.invalid/final.png'){
   downloads++;return new Response(Uint8Array.from(atob(png), c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}});
  }
  if(input.startsWith('https://') && input.endsWith('/user/subscription'))return Response.json({});
  if(input.startsWith('https://') && input.endsWith('/ai/generate-image')){
   const b=JSON.parse(init.body as string);
   requested.push({host:new URL(input).host,model:b.model,auth:new Headers(init.headers).get('Authorization')||'',prompt:b.input});
   return naiPreviewOrder?Response.json({state:'running',data:[{b64_json:png}]}):
    new Response(Uint8Array.from(atob(png),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}});
  }
  if(input.startsWith('https://') && input.endsWith('/images/generations')){const b=JSON.parse(init.body as string);requested.push({host:new URL(input).host,model:b.model,auth:new Headers(init.headers).get('Authorization')||'',prompt:b.prompt});return onGenerate(init,input);}
  throw Error('unexpected fixture request '+input);
 }));
 engine=await import('./engine');
 await ensureApiVaultLoaded();apiVaultEntries.value=['a','b','c','d'].map(mk);
 settings().illust={...defaultIllustConfig(),enabled:true,autoGenerate:true,concurrency:1,backend:'openai',oaiApiRef:undefined,oaiApiKey:'initial-not-for-routing',oaiApiUrl:'https://global.invalid/v1',oaiModel:'gpt-image-2',oaiProtocol:'images',autoLockCharacters:false,
 sceneSettings:{sfw:{backend:'openai',model:'gpt-image-2'},nsfw:{backend:'openai',model:'gpt-image-2'},nsfwWords:'otherlane',
 rules:[{keywords:'rain',positive:'seagulls',negative:'blur',styleId:'gpt-rule',remove:''}],
 lines:{sfw:{backend:'openai',ref:'vault:a',backups:[{ref:'vault:b'}]},nsfw:{backend:'openai',ref:'vault:c',backups:[{ref:'vault:d'}]}}}};
 settings().stylePresets={'gpt-rule':{id:'gpt-rule',name:'Rule style',prefixTags:'museum print',negativeTags:'watermark',updatedAt:'2026'}};
},15000);
afterEach(()=>{vi.unstubAllGlobals();resetIllustGatesForTest();});
it('manual same-floor batch reaches two actual transports and persists both results, original keywords, references configuration and independent secrets',async()=>{
 const image=await engine.generateIllustrationForMessage(0,{overridePlans:[plan,plan]});
 expect(image,JSON.stringify(engine.floorErrors.value)).toBeTruthy();const out=engine.readMessageIllustrations(room.chat[0]);
 expect(out).toHaveLength(2);expect(uploads).toBe(2);
 expect(requested.map(x=>[x.host,x.model,x.auth]).sort()).toEqual([['a.invalid','gpt-image-2','Bearer fixture-a'],['b.invalid','gpt-image-2','Bearer fixture-b']]);
 expect(out.map(i=>i.assembled.sceneChoice?.styleId)).toEqual(['gpt-rule','gpt-rule']);expect(requested[0].prompt).toBe(requested[1].prompt);
 expect(out.map(i=>i.assembled.sceneChoice?.line?.name).sort()).toEqual(['站点 a','站点 b']);expect(JSON.stringify(out)).not.toContain('fixture-a');
 expect(settings().illust!.oaiApiKey).toBe('initial-not-for-routing');
});
it('selection, auto-trigger and redraw honor the classified lane and append one new version instead of a duplicate',async()=>{
 const privatePlan={...plan,sceneTags:'otherlane, rain'};
 const old=await engine.generateIllustrationForMessage(0,{isAutoTrigger:true,overridePlan:privatePlan});
 expect(old,JSON.stringify(engine.floorErrors.value)).toBeTruthy();const next=await engine.generateIllustrationForMessage(1,{focusPassage:'岸上',overridePlan:plan});
 expect(next).toBeTruthy();
 const redrawn=await engine.generateIllustrationForMessage(0,{replaceIllustId:old!.id,overridePlan:privatePlan});
 expect(redrawn?.versions).toHaveLength(2);expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(1);
 expect(requested.map(i=>i.host)).toEqual(['c.invalid','a.invalid','d.invalid']);
});
it.each(['network','502','202','bad-json','403'])('never makes another billable POST after %s',async kind=>{
 onGenerate=async()=>{if(kind==='network')throw new TypeError('lost response');if(kind==='bad-json')return new Response('no image');if(kind==='202')return Response.json({id:'queued-job',status:'queued',data:[{url:'https://b.invalid/task-status/not-an-image'}]},{status:202});return new Response('failed',{status:Number(kind)});};
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
 expect(requested.map(x=>x.host)).toEqual(['a.invalid']);expect(uploads).toBe(0);
});
it('only posts the configured backup with its own key when primary has in-flight work, never replays or writes a canceled image',async()=>{
 let enter!:()=>void,finish!:()=>void;const incoming=new Promise<void>(r=>enter=r),hold=new Promise<void>(r=>finish=r);
 onGenerate=async(_init,url)=>{if(url.includes('a.invalid')){enter();await hold;}return Response.json({data:[{b64_json:png}]});};
 const a=engine.generateIllustrationForMessage(0,{overridePlan:plan});await incoming;
 expect(await engine.generateIllustrationForMessage(1,{overridePlan:plan})).toBeTruthy();
 engine.cancelAllIllustGenerations();finish();await a;
 expect(requested.map(r=>r.host)).toEqual(['a.invalid','b.invalid']);expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
});

it('pins an already waiting task to its original profile identity when the vault is edited under the same ref',async()=>{
 settings().illust!.sceneSettings!.lines!.sfw!.backups=[];
 let enter!:()=>void,finish!:()=>void;const ready=new Promise<void>(r=>enter=r),hold=new Promise<void>(r=>finish=r);
 onGenerate=async()=>{enter();await hold;return Response.json({data:[{b64_json:png}]});};
 const active=engine.generateIllustrationForMessage(0,{overridePlan:plan});await ready;
 const pending=engine.generateIllustrationForMessage(1,{overridePlan:plan});
 await new Promise(r=>setTimeout(r,40));
 apiVaultEntries.value=apiVaultEntries.value.map(e=>e.id==='a'?{...e,url:'https://other.invalid/v1',apiKey:'fixture-other'}:e);
 finish();await active;expect(await pending).toBeNull();
 expect(requested.map(r=>r.host)).toEqual(['a.invalid']);expect(JSON.stringify(engine.floorErrors.value)).toContain('变更');
});

const preview='https://asset.invalid/preview.png';
it.each([
 {status:'queued',task_id:'fixture-order',url:preview},
 {state:'processing',url:preview},
 [{state:'processing',url:preview}],
 {data:[{status:'in_progress',url:preview}]},
 {response:{result:{task:{state:'running'}}},url:preview},
])('does not GET valid preview bytes or save another picture for HTTP 200 pending receipts %#',async body=>{
 onGenerate=async()=>Response.json(body);
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeNull();
 expect(requested.map(r=>r.host)).toEqual(['a.invalid']);
 expect(downloads).toBe(0);expect(uploads).toBe(0);
 expect(engine.readMessageIllustrations(room.chat[0])).toHaveLength(0);
 expect(JSON.stringify(engine.floorErrors.value)).toContain('已接单');
});
it('retrieves and persists a genuinely completed image url even with a task id',async()=>{
 onGenerate=async()=>Response.json({status:'completed',task_id:'finished-fixture',data:[{url:'https://asset.invalid/final.png'}]});
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:plan})).toBeTruthy();
 expect(requested).toHaveLength(1);expect(downloads).toBe(1);expect(uploads).toBe(1);
});
it('queued blind boxes are not persisted or offered in the common failed draw retry list',async()=>{
 onGenerate=async()=>Response.json({status:'queued',url:preview});
 const onBonusResult=vi.fn(), theme=BUILTIN_BONUS_THEMES[0];
 expect(await engine.generateIllustrationForMessage(0,{bonusDraw:{themes:[theme]},overridePlan:plan,onBonusResult})).toBeNull();
 expect(engine.pendingBonusCount(0)).toBe(0);
 expect(onBonusResult.mock.calls[0][0]).toMatchObject({requested:1,cards:[],summary:expect.stringContaining('线路已接单')});
 expect(downloads).toBe(0);expect(uploads).toBe(0);expect(requested).toHaveLength(1);
});
it('NovelAI direct routing does not save embedded PNGs from a nonterminal JSON order',async()=>{
 apiVaultEntries.value=['c','d'].map(id=>({...mk(id),model:'nai-diffusion-4-5-full'}));
 const config=settings().illust!;
 config.naiTransport='direct';
 config.sceneSettings!.nsfw={backend:'novelai',model:'nai-diffusion-4-5-full'};
 config.sceneSettings!.lines!.nsfw={backend:'novelai',ref:'vault:c',backups:[{ref:'vault:d'}]};
 const privatePlan={...plan,sceneTags:'otherlane, rain'};
 naiPreviewOrder=true;
 expect(await engine.generateIllustrationForMessage(0,{overridePlan:privatePlan})).toBeNull();
 expect(JSON.stringify(engine.floorErrors.value)).toContain('已接单');
 expect(requested.map(i=>i.host)).toEqual(['c.invalid']);expect(uploads).toBe(0);
 naiPreviewOrder=false;
 expect(await engine.generateIllustrationForMessage(1,{overridePlan:privatePlan})).toBeTruthy();
 expect(requested.map(i=>i.host)).toEqual(['c.invalid','d.invalid']);expect(uploads).toBe(1);
});
