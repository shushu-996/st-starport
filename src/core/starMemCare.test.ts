import { expect, it } from 'vitest';
import { buildStarMemInjectionPrompts, collectStarMemVectorDocs, createEmptyStarMemArchive, normalizeStarMemArchive, reconcileStarMemWithChatFloor, strictStarMemView } from './starmem';
import { continueStory, inspectMemory, knowledgeSource, requestedQuoteFloor } from './starMemCare';

function fixture() {
  const a = createEmptyStarMemArchive('a');
  a.lastRecordedFloor = 900;
  a.timeline = [{id:'x', floor:880, time:'下午', location:'山顶', present:['甲'], summary:'到达山顶。',cause:'',effect:''}];
  a.knowing = [{id:'k',holder:'乙',source:'私下告知',floor:20,certainty:'确知',fact:'钥匙在厨房'}];
  a.threads = [{id:'w',title:'回信',status:'active',progress:'等待',startedFloor:20,updatedFloor:120}];
  a.stage.present=['甲'];
  return a;
}

it('体检只读，标出同文事件、否定分歧和停滞线索', () => {
  const a = fixture();
  a.timeline.push({...a.timeline[0]!,floor:890,id:'y',summary:'到达山顶'});
  a.knowing.push({...a.knowing[0]!,id:'b',fact:'钥匙不在厨房'});
  const before = JSON.stringify(a);
  expect(inspectMemory(a).map(i=>i.title)).toEqual(['事件内容相同','知情记录待核对','伏笔久未推进']);
  expect(JSON.stringify(a)).toBe(before);
  a.threads[0]!.locked = true;
  expect(inspectMemory(a)).toHaveLength(2);
});

it('旧楼保存在独立前史，删楼和二次搬家不覆盖旧楼', () => {
  const a = fixture();
  const b = normalizeStarMemArchive(continueStory(a, createEmptyStarMemArchive('b')));
  expect(b.lastRecordedFloor).toBe(0);
  expect(b.timeline).toHaveLength(0);
  expect(b.priorStory?.through).toBe(900);
  expect(b.threads[0]?.updatedFloor).toBe(0);
  expect(a.threads[0]?.updatedFloor).toBe(120);
  b.lastRecordedFloor=8;
  reconcileStarMemWithChatFloor(b,4);
  expect(b.priorStory?.entries[0]?.floor).toBe(880);
  b.lastRecordedFloor=4;
  b.timeline.push({...a.timeline[0]!,floor:3,summary:'又过一天'});
  const c = continueStory(b, createEmptyStarMemArchive('c'));
  expect(c.priorStory?.entries.map(e=>e.floor)).toEqual([880,903]);
  const built=buildStarMemInjectionPrompts(c,{config:{enableStaticEpoch:false,maxMemoriesPerChar:4},userName:'我',mainCharName:'甲',latestUserInput:''});
  expect(built.statePrompt).toContain('F905');
  expect(built.statePrompt).toContain('到达山顶');
});

it('严格视角仅允许共同见证的记录，主控、离场人、固定块、旧候选和引楼均不能旁路',()=>{
  const a=fixture();
  for (const name of ['甲','乙','我']) a.characters[name]={name,identity:name+'的身份',aliases:[name+'同学'],currentMood:'',
    attitudeToUser:'',unresolvedMind:'挂念',recentAnswered:[],memories:[],relations:{},updatedFloor:2};
  a.stage.present=['甲同学','我','乙'];
  a.stage.situation='旁白泄露';
  a.frozenStaticBlock='旧冻结泄露';
  a.priorStory={through:30,entries:[{floor:6,text:'前史泄露'}]};
  a.knowing.push({id:'p',floor:1,holder:'我',source:'亲眼',fact:'主控心事',certainty:'确知'},
    {id:'q',floor:2,holder:'甲、乙',source:'亲眼',fact:'桥塌了',certainty:'确知'});
  a.timeline.push({...a.timeline[0]!,id:'all',floor:885,summary:'共乘渡船',present:['甲','乙'],cause:'幕后动机'},
    {...a.timeline[0]!,id:'private',floor:889,summary:'内心独白，不该给别人看',present:['甲','乙']});
  const old=JSON.stringify(a);
  const scene={userName:'我',mainCharName:'甲',latestUserInput:'还记得乙和钥匙吗？'};
  const docs=collectStarMemVectorDocs(a);
  const projected=strictStarMemView(a,scene);
  expect(collectStarMemVectorDocs(projected).map(d=>d.docKey).sort()).toEqual(['know:q','tl:all']);
  const built=buildStarMemInjectionPrompts(a,{...scene,config:{strictPov:true,enableStaticEpoch:true,maxMemoriesPerChar:5},
    semanticDocs:docs,semanticScores:new Map(docs.map(d=>[d.docKey,1])),quote:{floor:880,text:'原文泄露'}});
  expect(built.staticPrompt).toBe('');
  expect(built.dynamicPrompt).toContain('共乘渡船');
  expect(built.dynamicPrompt).toContain('桥塌了');
  expect(built.dynamicPrompt).not.toMatch(/身份|主控心事|到达山顶|钥匙|泄露|独白|幕后动机|回信/);
  expect(JSON.stringify(a)).toBe(old);
  a.stage.present=['甲同学'];
  expect(Object.keys(strictStarMemView(a,scene).characters)).toEqual(['甲']);
  a.stage.present=['我'];
  expect(strictStarMemView(a,scene).timeline).toEqual([]);
});

it('明确问原话才定位到单楼',()=>{
  expect(requestedQuoteFloor('第 82 楼说了什么')).toBe(82);
  expect(requestedQuoteFloor('查 #11 的口令')).toBe(11);
  expect(requestedQuoteFloor('爬到第 3 楼')).toBeUndefined();
  expect(requestedQuoteFloor('还记得原话吗')).toBeUndefined();
});

it('点名离场人不能借语义召回拿到私密知情',()=>{
  const a=fixture();
  expect(knowledgeSource(a.knowing[0]!)).toBe('私密');
  const built=buildStarMemInjectionPrompts(a,{config:{enableStaticEpoch:false,maxMemoriesPerChar:4},userName:'我',mainCharName:'甲',latestUserInput:'乙的钥匙在哪',semanticScores:new Map([['know:k',1]])});
  expect(built.dynamicPrompt).not.toContain('钥匙在厨房');
  expect(built.semanticInjectedKeys??[]).not.toContain('know:k');
});

it('追问多次往事时临时扩容，关闭开关或零配额时不扩容', () => {
  const a = fixture();
  a.frozenThroughFloor = 850;
  a.timeline = ['东岸渡口重逢','灯节结伴游园','戏院后台相认','雪夜留宿山庄'].map((summary,i) => ({
    ...a.timeline[0]!, id:'k'+i, floor:100*(i+1), summary, time:'', location:'',
  }));
  const semanticScores = new Map(a.timeline.map(t => ['tl:'+t.id, 0.95]));
  const recall = (latestUserInput:string, expandHistory=true, vectorRecallTopK=2) =>
    buildStarMemInjectionPrompts(a, {
      config:{ enableStaticEpoch:true, maxMemoriesPerChar:4, vectorRecallTopK, expandHistory },
      userName:'我', mainCharName:'甲', latestUserInput, semanticScores,
    }).semanticInjectedKeys ?? [];
  expect(recall('我们一共见过几次？分别是什么时候？')).toHaveLength(4);
  expect(recall('还记得吗？',false)).toHaveLength(2);
  expect(recall('今天一起看雪吧')).toHaveLength(2);
  expect(recall('哪几次？',true,0)).toHaveLength(0);
});

it('静态归档、合并和分置的总预算都不突破估值上限',()=>{
  const a=fixture();
  a.stage.situation='很长的情节'.repeat(500);
  a.frozenStaticBlock='旧归档'.repeat(100);
  for(const maxInjectionTokens of [400,700,1200]){
    const b=buildStarMemInjectionPrompts(a,{config:{enableStaticEpoch:true,maxMemoriesPerChar:4,maxInjectionTokens},userName:'我',mainCharName:'甲',latestUserInput:'第 7 楼原话',quote:{floor:7,text:'原话'.repeat(80)}});
    expect(b.staticTokens+Math.max(b.dynamicTokens,b.stateTokens+b.recallTokens)).toBeLessThanOrEqual(maxInjectionTokens);
    expect(b.dynamicTokens).toBeGreaterThan(0);
    expect(b.trimmedByBudget).toBe(true);
    expect(b.recallPrompt.includes('指定楼层原文')).toBe(!!b.allInjectedDocKeys?.includes('raw:7'));
  }
});
