import { afterEach, expect, it, vi } from 'vitest';
import { createEmptyStarMemArchive, normalizeStarMemArchive, normalizeStarMemConfig } from '../../core/starmem';
import { settings } from '../../st/st';
import { idbSet } from '../studio/idb';
import {
  abortStarMemAccounting, currentStarMemChatKey, starMemActiveArchive, starMemBusy, starMemLastError,
  starMemStatusText, triggerManualStarMemAccountLatest, retryPendingStarMemGaps,
} from './engine';

vi.mock('../studio/idb', () => ({ idbSet: vi.fn(), idbGet: vi.fn(), idbDel: vi.fn() }));
vi.mock('../illust/engine',()=>({resolveSubApiEndpoint:()=>null}));
const current=()=>starMemActiveArchive.value!;
const ok = (i:number) => [
  '【舞台】','地点：车站'+i,'态势：第'+i+'段剧情',
  '【时间线】','事件：第'+i+'段剧情结束，众人动身前往下一站。',
  '【角色·小林】','无变化',
].join('\n');
function setup(size:number,retries=0,request:(start:number,call:number,prompt:string)=>string|Promise<string>=ok) {
  vi.useFakeTimers();
  const calls:number[]=[];
  const host = {
    getCurrentChatId:()=> 'book', characterId:0, characters:[{avatar:'lin.png',name:'小林'}],name1:'小雨',
    chat:Array.from({length:size},(_,i)=>({is_user:i%2===0,mes:'消息'+i})),
    extensionSettings:{}, chatCompletionSettings:{}, setExtensionPrompt:vi.fn(),getRequestHeaders:()=>({}),
    generateRaw:({prompt}:{prompt:string})=>{
      const start=Number(prompt.match(/记录范围：#(\d+)/)?.[1]);
      calls.push(start);
      return request(start,calls.length,prompt);
    },
  };
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
  vi.stubGlobal('document',{querySelector:()=>null,getElementById:()=>null});
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('{}')));
  settings().starMem=normalizeStarMemConfig({enabled:true,recordEngine:'scribe',triggerMode:'manual',
    maxRecordRetries:retries,autoHideOldFloors:false,autoDream:false,algoRecallEnabled:false,vectorEnabled:false});
  starMemActiveArchive.value=createEmptyStarMemArchive(currentStarMemChatKey()!);
  return {calls,host};
}
afterEach(()=>{
  abortStarMemAccounting();
  starMemActiveArchive.value=null;
  starMemLastError.value='';
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it('292 楼跑足 30 批，逐批写入，重复点击不重算',async()=>{
  const {calls}=setup(292);
  await triggerManualStarMemAccountLatest();
  expect(calls).toEqual(Array.from({length:30},(_,i)=>i*10));
  expect(current().lastRecordedFloor).toBe(291);
  expect(current().timeline).toHaveLength(30);
  expect(idbSet).toHaveBeenCalledTimes(30);
  await triggerManualStarMemAccountLatest();
  expect(calls).toHaveLength(30);
});
it('重试上限兼容旧设置和显式关闭',()=>{
  expect(normalizeStarMemConfig({}).maxRecordRetries).toBe(3);
  expect(normalizeStarMemConfig({maxRecordRetries:0}).maxRecordRetries).toBe(0);
  expect(normalizeStarMemConfig({maxRecordRetries:98}).maxRecordRetries).toBe(20);
});
it('502、429、超时、空回复与无效格式按同一上限重试',async()=>{
  const {calls}=setup(20,5,(start,n)=>{
    if(n<=2) throw new Error(n===1?'HTTP 502':'HTTP 429');
    if(n===3) throw new DOMException('timeout','AbortError');
    if(n===4)return '';
    if(n===5)return '【舞台】\n？？';
    return ok(start);
  });
  const p=triggerManualStarMemAccountLatest();
  await vi.runAllTimersAsync();
  await p;
  expect(calls).toEqual([0,0,0,0,0,0,10]);
  expect(current().lastRecordedFloor).toBe(19);
  expect(current().pendingGaps).toEqual([]);
});
it('两处失败不丢前后批次。重新读档后只补失败段，不重跑已入库记录',async()=>{
  let fail=true;
  const {calls}=setup(72,1,(start)=>{
    if(fail && [10,30].includes(start)) throw new Error('HTTP 429');
    return ok(start);
  });
  const p=triggerManualStarMemAccountLatest();
  await vi.runAllTimersAsync();
  await p;
  expect(calls).toEqual([0,10,10,20,30,30,40,50,60,70]);
  expect(current().lastRecordedFloor).toBe(9);
  expect(current().pendingGaps?.map(g=>g.startFloor)).toEqual([10,30]);
  expect(current().timeline.map(t=>t.floor)).toEqual([9,29,49,59,69,71]);
  expect(starMemLastError.value).toContain('2 批待补');
  starMemActiveArchive.value=normalizeStarMemArchive(JSON.parse(JSON.stringify(current())));
  fail=false;
  await triggerManualStarMemAccountLatest();
  expect(calls.slice(10)).toEqual([10,30]);
  expect(current().pendingGaps).toEqual([]);
  expect(current().lastRecordedFloor).toBe(71);
  expect(current().timeline).toHaveLength(8);
  expect(current().stage.location).toBe('车站70');
});
it('缺时间线仅补时间线，零重试时仍落盘成功板块并继续',async()=>{
  const {calls}=setup(60,0,(start,n,prompt)=>{
    if(n<=6) return '【舞台】\n地点：车站'+start+'\n【角色·小林】\n无变化';
    expect(prompt).toContain('定向补提取');
    return '【时间线】\n无新增';
  });
  await triggerManualStarMemAccountLatest();
  expect(current().stage.location).toBe('车站50');
  expect(current().pendingGaps).toHaveLength(6);
  expect(current().pendingGaps?.[0].failedDimensions).toEqual(['timeline']);
  await retryPendingStarMemGaps();
  expect(calls).toHaveLength(12);
  expect(current().pendingGaps).toEqual([]);
  expect(current().lastRecordedFloor).toBe(59);
});
it('等待重试时立即停止，保留前四批，重启从第五批继续',async()=>{
  const {calls}=setup(70,3,(start,n)=>{
    if(n===5) throw new Error('HTTP 502');
    return ok(start);
  });
  const p=triggerManualStarMemAccountLatest();
  await vi.advanceTimersByTimeAsync(0);
  expect(starMemStatusText.value).toContain('重试 1/3');
  abortStarMemAccounting();
  await p;
  expect(starMemBusy.value).toBe(false);
  expect(current().lastRecordedFloor).toBe(39);
  expect(current().timeline).toHaveLength(4);
  expect(starMemLastError.value).toBe('');
  await triggerManualStarMemAccountLatest();
  expect(calls).toEqual([0,10,20,30,40,40,50,60]);
});
it('前段漏记中途停止再开，保留后段旧记录并继续至新楼',async()=>{
  const {calls}=setup(110,0,(start,n)=>{
    if(n===3) abortStarMemAccounting();
    return ok(start);
  });
  current().lastRecordedFloor=89;
  current().timeline.push({id:'existing',floor:72,time:'',location:'原文',present:[],summary:'已经记录',cause:'',effect:''});
  await triggerManualStarMemAccountLatest();
  expect(current().remainingLead).toEqual({startFloor:20,endFloor:71});
  starMemActiveArchive.value=normalizeStarMemArchive(current());
  await triggerManualStarMemAccountLatest();
  expect(calls).toEqual([0,10,20,20,30,40,50,60,70,90,100]);
  expect(current().timeline.find(t=>t.id==='existing')?.summary).toBe('已经记录');
  expect(current().lastRecordedFloor).toBe(109);
});
it('借用主模型时停止无需等候网络返回，迟到结果不能覆盖已存批次',async()=>{
  let finish!:(value:string)=>void;
  const pending=new Promise<string>(resolve=>{finish=resolve});
  const {calls}=setup(80,3,(start,n)=>n===2?pending:ok(start));
  const run=triggerManualStarMemAccountLatest();
  await vi.advanceTimersByTimeAsync(0);
  expect(starMemBusy.value).toBe(true);
  abortStarMemAccounting();
  await run;
  expect(starMemBusy.value).toBe(false);
  finish(ok(10));
  await vi.advanceTimersByTimeAsync(0);
  expect(current().lastRecordedFloor).toBe(9);
  expect(calls).toEqual([0,10]);
  expect(current().pendingGaps).toEqual([]);
});
it('重试只补缺失字段，部分成功后余下的额度仍有上限',async()=>{
  const {calls}=setup(20,2,(start,n,prompt)=>{
    if(start===10) return ok(start);
    if(n===1)return '【舞台】\n地点：雨巷\n【角色·小林】\n无变化';
    expect(prompt).toContain('定向补提取');
    throw new Error('HTTP 503');
  });
  const run=triggerManualStarMemAccountLatest();
  await vi.runAllTimersAsync();
  await run;
  expect(calls).toEqual([0,0,0,10]);
  expect(current().pendingGaps?.[0].failedDimensions).toEqual(['timeline']);
  expect(current().pendingGaps?.[0].blockedWatermark).toBe(19);
  expect(current().stage.location).toBe('车站10');
});
it('多人并发分片里有一组失败，保留成功组并留下人物缺口',async()=>{
  setup(10,0,(_start,_n,prompt)=>{
    if(prompt.includes('人物档案【角色·姓名】由另一分片负责')) return ok(0);
    if(prompt.includes('及本轮新登场人物')) throw new Error('HTTP 502');
    return '【角色·小雨】\n身份：记者';
  });
  current().stage.present=['小山','小云','小桥','小月','小青','小白'];
  await triggerManualStarMemAccountLatest();
  expect(current().characters['小雨']?.identity).toBe('记者');
  expect(current().pendingGaps?.[0].failedDimensions).toEqual(['characters']);
});
it('旧版首批事件在第 9 楼，续记不会覆盖第 0 到 9 楼',async()=>{
  const {calls}=setup(60);
  await triggerManualStarMemAccountLatest();
  delete current().remainingLead;
  current().lastExtractSummary=null;
  await triggerManualStarMemAccountLatest();
  expect(calls).toEqual([0,10,20,30,40,50]);
});
