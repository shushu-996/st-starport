// Re-run from the candidate checkout: node scripts/bench-scene-lines.mjs /path/to/pristine-3.6.17 /path/to/results
// Both source trees require npm ci; this creates a uniquely named temporary Vitest fixture in each tree.
// Sends no network requests: every fetch and the Tavern host are replaced. No app account, keys or providers.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile),candidate=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
if(!process.argv[2]||!process.argv[3])throw Error('Provide a pristine upstream tree and output directory.');
const baseline=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]);
if(candidate===baseline)throw Error('Use a separate pristine baseline.');
fs.mkdirSync(output,{recursive:true});
const shared=fs.readFileSync(path.join(candidate,'src/tools/illust/sceneLinesFlow.test.ts'),'utf8').split("it('manual same-floor batch")[0];
async function run(root,label){
 const key='routePerf'+process.pid+'.test.ts',file=path.join(root,'src/tools/illust',key);
 const extra=label==='after'?"import {planLines} from '../../core/sceneLines';":"";
 const work=label==='after'?"planLines(x,styles,lookup)":"x";
 const fixture=shared+extra+`
import {resolveScene} from '../../core/sceneRules';
import {writeFileSync} from 'node:fs';
import {afterAll} from 'vitest';
const report={twoImages:[],oneImage:[],local:[]};
const styled={id:'gpt-rule',name:'rule',prefixTags:'museum print',negativeTags:'watermark',updatedAt:''};
const out=process.env.SCENE_BENCH_OUT;
afterAll(()=>writeFileSync(out,JSON.stringify(report,null,2)));
for (const ms of [30,220]) for(const images of [1,2]) it('real floor pipeline '+images+' images at '+ms+'ms',async()=>{
 const cfg=settings().illust;Object.assign(cfg,{oaiApiRef:'vault:a',oaiApiUrl:'https://a.invalid/v1',oaiApiKey:''});
 for(let round=0;round<6;round++){
  resetIllustGatesForTest();room.chat[0]=msg();requested=[];uploads=0;
  const started=performance.now(),starts=[];
  onGenerate=async()=>{starts.push(performance.now()-started);await new Promise(r=>setTimeout(r,ms));return Response.json({data:[{b64_json:png}]});};
  const val=await engine.generateIllustrationForMessage(0,{overridePlans:Array(images).fill(plan)});
  const done=performance.now()-started;
  expect(val,JSON.stringify(engine.floorErrors.value)).toBeTruthy();expect(uploads).toBe(images);
  if(round)(images===2?report.twoImages:report.oneImage).push({ms,elapsed:done,dispatch:starts,hosts:requested.map(x=>x.host)});
 }
},30000);
it('CPU resolves a floor and (if available) its saved pair; excludes HTTP and persistence',()=>{
 const cfg=settings().illust,styles=[styled],a={ref:'vault:a',name:'A',url:'https://a.invalid/v1',models:['gpt-image-2']},b={...a,ref:'vault:b',name:'B',url:'https://b.invalid/v1'};
 const lookup=(ref)=>ref===a.ref?a:b;
 for(let k=0;k<8;k++){const start=performance.now();let sink=0;
  for(let i=0;i<4000;i++){const x=resolveScene(cfg,plan,styles);const result=${work};sink+=x.style.id.length+!!result;}
  expect(sink).toBeGreaterThan(0);if(k)report.local.push((performance.now()-start)/4000);
 }
});
`;
 try{
 fs.writeFileSync(file,'// @ts-nocheck\n'+fixture,{flag:'wx'});
 const {stdout,stderr}=await exec(process.execPath,[path.join(root,'node_modules/vitest/vitest.mjs'),'run',path.relative(root,file)],{cwd:root,env:{...process.env,STARMAP_EDITION:'public',SCENE_BENCH_OUT:path.join(output,label+'.json')},maxBuffer:4*1024*1024});
 fs.writeFileSync(path.join(output,label+'.log'),stdout+stderr);
 }finally{if(fs.existsSync(file))fs.unlinkSync(file);}
}
await Promise.all([run(baseline,'before'),run(candidate,'after')]);
const reports=['before','after'].map(label=>JSON.parse(fs.readFileSync(path.join(output,label+'.json'))));
const med=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const summary={};
for (const key of ['oneImage','twoImages'])for(const ms of [30,220]){
 const pair=reports.map(r=>med(r[key].filter(x=>x.ms===ms).map(x=>x.elapsed)));
 summary[key+'-'+ms+'ms']={before:pair[0],after:pair[1],factor:pair[0]/pair[1]};
}
const local=reports.map(r=>med(r.local));summary.localMs={before:local[0],after:local[1],unit:'ms per scene'};
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
