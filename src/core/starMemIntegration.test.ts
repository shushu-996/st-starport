import {it,expect} from 'vitest';
import {applyStarMemScribeOutput,createEmptyStarMemArchive,normalizeStarMemArchive,strictStarMemView} from './starmem';
import {applyMemoryChanges,reviewMemory,type ReviewCheckpoint} from './starMemReview';
import {graphNeighbours,memoryGraph} from './starMemGraph';
import {reconcileMemory} from './starMemMerge';
import {buildZipArchive,extractAllEntriesFromZip} from './illust';
import {exportMemoryVault,readMemoryVault,readWikiCore} from './starMemVault';
import {continueStory,inspectMemory} from './starMemCare';

function scenario() {
  const a=createEmptyStarMemArchive('a');
  a.timeline=[{id:'t',floor:3,summary:'两人相遇。',time:'',location:'',present:['甲','乙'],cause:'',effect:''}];
  a.stage.present=['甲'];
  for(const name of ['甲','乙']) a.characters[name]={name,identity:'乘客',relations:{},currentMood:'',unresolvedMind:'',
    updatedFloor:3,recentAnswered:[],attitudeToUser:'',memories:[{id:'m',floor:3,detail:'乘车',summary:'乘车'}]};
  return normalizeStarMemArchive(a);
}
const history=Array.from({length:5},(_,floor)=>({floor,isUser:false,isSystem:floor===4,omitted:floor===3,name:'甲',text:'原文'+floor}));
const request={keyword:'',instruction:'',batchSize:1};

it('并发编辑按人物小节和条目 ID 合并，冲突可单选，水位与快照整体处理',()=>{
  const base=scenario(),local=scenario(),remote=scenario();
  local.characters.甲!.identity='司机';
  remote.characters.甲!.currentMood='平静';
  local.timeline[0]!.summary='本地';
  remote.timeline[0]!.summary='云端';
  local.lastRecordedFloor=10;
  remote.lastRecordedFloor=12;
  remote.knowing.push({id:'a',holder:'乙',floor:1,fact:'事实',source:'',certainty:'确知'});
  const {archive,conflicts}=reconcileMemory(local,{base,remote});
  expect(archive.characters.甲).toMatchObject({identity:'司机',currentMood:'平静'});
  expect(archive.timeline[0]?.summary).toBe('本地');
  expect(archive.knowing).toHaveLength(1);
  expect(conflicts).toHaveLength(2);
  const selected=new Set(conflicts.map(d=>d.path));
  const result=reconcileMemory(local,{base,remote},selected).archive;
  expect(result.lastRecordedFloor).toBe(12);
  expect(result.timeline[0]?.summary).toBe('云端');
  local.timeline=[];
  expect(reconcileMemory(local,{base,remote}).conflicts[0]!.local).toBe('已移除');
  expect(reconcileMemory(local,{remote}).conflicts[0]!.path).toContain('整档');
  expect(()=>reconcileMemory(local,{remote:{...remote,chatKey:'b'}})).toThrow('不同聊天');
});

it('原生工具多路取证，调用编号配对，排除隐藏记录，压缩保留证据',async()=>{
  for(const contextTokens of [1,128000]) {
    const changes=await reviewMemory(scenario(),{...request,nativeTools:true,contextTokens,fullScan:true},history,async(_s,input,n,_t,round,turns)=>{
      if(n>1)return '{"changes":[]}';
      if(!round)return JSON.stringify({tool_calls:[
        {id:'a',type:'function',function:{name:'read_floors',arguments:'{"floors":[1,3,4]}'}},
        {id:'b',type:'function',function:{name:'search_history',arguments:'{"search":["原文2"]}'}},
      ]});
      expect(turns.map(t=>t.tool_call_id)).toEqual(contextTokens===1?[]:[undefined,'a','b']);
      const wire=input+JSON.stringify(turns);
      expect(wire).toContain('原文2');
      expect(wire).not.toMatch(/原文[34]/);
      return JSON.stringify({changes:[{key:'tl:t',after:'新剧情',reason:'文字记录',evidence:2,quote:'原文2'}]});
    });
    expect(changes[0]?.after).toBe('新剧情');
  }
});

it('全员画像分批中断从断点恢复，保留局部锁，人物不串写',async()=>{
  const a=scenario();
  a.characters.乙!.lockedFields=['identity'];
  let point:ReviewCheckpoint|undefined;
  const seen:number[]=[];
  const task=()=>reviewMemory(a,{...request,allPeople:true},history,async(_s,input,n)=>{
    if(n===5 && !seen.includes(5)){seen.push(n);throw new Error('停止')}
    seen.push(n);
    const {batch,context,targets}=JSON.parse(input);
    if(context.name==='乙')expect(targets.some((t:{key:string})=>t.key==='identity')).toBe(false);
    return JSON.stringify({changes:[{key:'currentMood',after:context.name+'开心',reason:'核对',evidence:batch[0].floor,quote:batch[0].text}]});
  },{resume:point,save:async p=>{point=structuredClone(p)}});
  await expect(task()).rejects.toThrow('停止');
  expect(point).toMatchObject({personIndex:1,offset:1});
  const changes=await task();
  expect(seen).toEqual([1,2,3,4,5,5,6]);
  expect(changes).toHaveLength(2);
  applyMemoryChanges(a,undefined,changes);
  expect(a.characters.甲!.currentMood).toBe('甲开心');
  expect(a.characters.乙!.currentMood).toBe('乙开心');
  expect(await task()).toEqual(changes);
});

it('双向事件关联只在已准入候选之间传播一次，缺失引用单独报告',()=>{
  const a=scenario();
  expect(memoryGraph(a).links.get('mem:甲:m')!.has('tl:t')).toBe(true);
  expect([...graphNeighbours(a,['mem:甲:m','tl:t','mem:乙:m'],[1,0,0])]).toEqual([0,1,0]);
  expect([...graphNeighbours(a,['mem:甲:m','mem:乙:m'],[1,0])]).toEqual([0,0]);
  a.characters.甲!.relationshipHistory=[{id:'r',from:'甲',to:'乙',floor:3,startFloor:3,endFloor:3,storyTime:'',
    beforeState:'',afterState:'朋友',reason:'',evidence:'',certainty:'客观事实',relatedEventId:'missing'}];
  expect(inspectMemory(a)[0]?.title).toBe('关系引用失效');
});

it('同楼重新排序不交换事件 ID，严格视角不读取别人没有见证的公开对白',()=>{
  const a=scenario();
  a.timeline.push({...a.timeline[0]!,id:'t2',summary:'甲独自登车'});
  applyStarMemScribeOutput(a,'【时间线】\n楼层：#3\n在场：甲\n事件：甲独自登车。\n公开对白：“走了”\n【时间线】\n楼层：#3\n在场：甲、乙\n事件：两人相遇',{floor:3,userName:'玩家'});
  expect(a.timeline.find(e=>e.id==='t2')?.publicLine).toBe('“走了”');
  a.stage.present=['乙'];
  expect(strictStarMemView(a,{mainCharName:'乙',userName:'玩家'}).timeline.some(e=>e.publicLine)).toBe(false);
});

it('期限衰减只休眠未锁定短期待办，继续推进可唤醒，过期与完成分开',()=>{
  const a=scenario();
  applyStarMemScribeOutput(a,'【伏笔】\n还书 | 进行中 | 尚未 | 约定 | 短期\n看海 | 进行中 | 等待 | 约定 | 长期',{floor:3,userName:'玩家'});
  applyStarMemScribeOutput(a,'【时间线】\n事件：列车抵达新的车站。',{floor:58,userName:'玩家'});
  expect(a.threads.map(t=>t.status)).toEqual(['dormant','active']);
  applyStarMemScribeOutput(a,'【伏笔】\n还书 | 进行中 | 取回\n看海 | 已过期 | 停航',{floor:59,userName:'玩家'});
  expect(normalizeStarMemArchive(a).threads.map(t=>t.status)).toEqual(['active','expired']);
});

it('WikiCore 全库只读迁入空档，前史不占新楼，原文导回不执行笔记标记',async()=>{
  const zip=(count:number)=>buildZipArchive(Object.entries({
    'wikicore-export.json':JSON.stringify({schema:'st-wikicore-export-v1',mode:'full',vaultId:'abc',compiledThrough:900,rawCount:1,wikiCount:count}),
    'wiki/characters/甲.md':'---\ntitle: 甲\naliases: [小甲]\n---\n## 核心设定 <!-- locked -->\n- 船工\n## 人际关系\n- [[乙]]：朋友\n## 已知事实\n- 见过船\n## 秘密\n私密原件',
    'wiki/_meta/loops.json':JSON.stringify({items:[{id:'p',kind:'promise',scope:'immediate',status:'dormant',text:'还书'}]}),
    'wiki/_meta/timeline.md':'- [F899] 离港 cite:raw/chats/f899.md#F899',
    'raw/chats/f899.md':'## F899 | 甲\n旧聊天全文',
  }).map(([path,text])=>({path:'vault/'+path,data:new TextEncoder().encode(text)})));
  await expect(readWikiCore(zip(4))).rejects.toThrow('清单');
  const {draft}=await readWikiCore(zip(3));
  const a=continueStory(normalizeStarMemArchive(draft),createEmptyStarMemArchive('new'));
  expect(a.characters.甲).toMatchObject({identity:'船工',lockedFields:['identity'],relations:{乙:'朋友'}});
  expect(a.threads[0]?.status).toBe('dormant');
  expect(a.lastRecordedFloor).toBe(0);
  expect(a.priorStory?.through).toBe(900);
  expect(a.priorStory?.entries).toEqual([{floor:899,text:'离港'}]);
  expect(a.priorStory?.sources).toHaveLength(4);
  expect(JSON.stringify(a.characters)).not.toContain('私密原件');
  expect((await extractAllEntriesFromZip(exportMemoryVault(a))).some(f=>f.path.startsWith('前史资料/'))).toBe(false);
  const bytes=exportMemoryVault(a,history);
  expect((await extractAllEntriesFromZip(bytes)).filter(f=>f.path.startsWith('前史资料/'))).toHaveLength(4);
  const raw=(await extractAllEntriesFromZip(bytes)).find(f=>f.path.startsWith('raw/'))!;
  expect(new TextDecoder().decode(raw.bytes)).not.toMatch(/原文[34]/);
  expect((await readMemoryVault(a,bytes)).edits).toEqual([]);
});
