import {it, expect} from 'vitest';
import {buildZipArchive, extractAllEntriesFromZip} from './illust';
import {createEmptyStarMemArchive, normalizeStarMemArchive, applyStarMemScribeOutput, resetUnlockedStarMemForFullRebuild} from './starmem';
import {applyMemoryChanges,reviewMemory, reviewTargets} from './starMemReview';
import {applyVaultEdits,exportMemoryVault,readMemoryVault} from './starMemVault';

const request = {keyword:'',instruction:'',batchSize:4};
const history=Array.from({length:12},(_,floor)=>({floor,name:'玩家',isUser:true,text:'见证'+floor,omitted:floor===8,isSystem:floor===9}));
function sample() {
  const a=createEmptyStarMemArchive('chat');
  a.characters['阿青']={name:'阿青',identity:'船工',currentMood:'高兴',attitudeToUser:'朋友',unresolvedMind:'',
    recentAnswered:[],memories:[],relations:{},lockedFields:['identity','relations'],updatedFloor:0};
  a.timeline=['天晴了','天晴了'].map((summary,i)=>({id:'e'+i,floor:i,time:'',location:'',present:['阿青'],summary,cause:'',effect:''}));
  return a;
}

it('局部锁支持存档往返，只保护指定字段，重修与重塑也保留',()=>{
  const a=normalizeStarMemArchive(sample());
  applyStarMemScribeOutput(a,'【角色·阿青】\n身份：医生\n此刻：难过\n关系：小舟：同事',{floor:6,userName:'小舟'});
  const r=a.characters['阿青']!;
  expect(r).toMatchObject({identity:'船工',currentMood:'难过',relations:{}});
  const targets=reviewTargets(a,{...request,person:'阿青'});
  expect(targets.map(t=>t.key)).not.toContain('identity');
  resetUnlockedStarMemForFullRebuild(a);
  expect(a.characters['阿青']).toMatchObject({identity:'船工',currentMood:''});
  expect(()=>applyMemoryChanges(a,'阿青',[{key:'identity',label:'',before:'船工',after:'医生',evidence:0,quote:'见证',reason:'理由'}])).toThrow('锁定');
});

it('多轮自主查楼和搜索只返回允许的原文，可核对跨楼证据',async()=>{
  const a=sample();
  const rounds:number[]=[];
  const changes=await reviewMemory(a,request,history,async(_s,input,_n,_t,round)=>{
    rounds.push(round);
    const floors=JSON.parse(input).batch.map((f:{floor:number})=>f.floor);
    expect(floors).not.toContain(8);
    expect(floors).not.toContain(9);
    if(round===0) return JSON.stringify({search:['见证7'],floors:[8,9]});
    expect(floors).toContain(7);
    if(round===1) return JSON.stringify({floors:[11]});
    expect(floors).toContain(11);
    return JSON.stringify({changes:[{key:'tl:e1',duplicateOf:'tl:e0',quote:'见证11',evidence:11,reason:'同一件事'}]});
  });
  expect(rounds).toEqual([0,1,2]);
  expect(a.timeline).toHaveLength(2);
  a.timeline[1]!.locked=true;
  expect(()=>applyMemoryChanges(a,undefined,changes)).toThrow('锁定');
  a.timeline[1]!.locked=false;
  applyMemoryChanges(a,undefined,changes);
  expect(a.timeline.map(t=>t.id)).toEqual(['e0']);
});

it('全档模式可查规则未命中的条目，追加查证可停用',async()=>{
  const a=sample();
  a.timeline[1]!.summary='另一件事';
  let count=0;
  const edits=await reviewMemory(a,{...request,searches:0,batchSize:0,fullScan:true},history,async(_s,input)=>{
    count++;
    expect(JSON.parse(input).targets).toHaveLength(2);
    return JSON.stringify({search:['见证7'],changes:[{key:'tl:e1',after:'修正',evidence:1,quote:'见证1',reason:'时序矛盾'}]});
  });
  expect(count).toBe(1);
  expect(edits[0]?.after).toBe('修正');
});

it('笔记往返按标记识别，保留手改与锁，拒绝串档、重复标记和失效预览',async()=>{
  const a=sample();
  const original=exportMemoryVault(a);
  expect((await readMemoryVault(a,original)).edits).toEqual([]);
  const files=await extractAllEntriesFromZip(original);
  const md=files.map(f=>({path:'笔记/'+f.path,data:f.path.endsWith('.md')?
    new TextEncoder().encode(new TextDecoder().decode(f.bytes).replace('船工','船长').replace('高兴','平静').replace('天晴了','雨停了').replaceAll('\n','\r\n')):f.bytes}));
  const zip=buildZipArchive(md);
  a.characters['阿青']!.currentMood='失望';
  const {edits}=await readMemoryVault(a,zip);
  expect(edits).toHaveLength(3);
  expect(edits.filter(e=>e.conflict)).toHaveLength(1);
  expect(edits.filter(e=>e.locked)).toHaveLength(1);
  expect(()=>applyVaultEdits(a,edits.filter(e=>e.locked))).toThrow('锁定');
  const ok=edits.filter(e=>!e.locked&&!e.conflict);
  applyVaultEdits(a,ok);
  expect(a.timeline[0]!.summary).toBe('雨停了');
  expect(a.characters['阿青']!.currentMood).toBe('失望');
  expect(()=>applyVaultEdits(a,ok)).toThrow('已修改');
  await expect(readMemoryVault(createEmptyStarMemArchive('another'),zip)).rejects.toThrow('当前聊天');
  const page=md.find(f=>f.path.includes('人物/'))!;
  await expect(readMemoryVault(a,buildZipArchive([...md,{...page,path:'笔记/副本.md'}]))).rejects.toThrow('重复');
});
