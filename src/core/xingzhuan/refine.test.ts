import { expect, it } from 'vitest';
import { createBlankCardDraft, createBlankWorldEntry } from './cardModel';
import { applyRewrites, parseRewrites, rewriteMessages } from './refine';
import { buildFullCardSnapshotForPrompt, buildTrialRunPlan, buildUnifiedXingZaiMessages } from './promptBuilder';
import { pushFieldRevision, rollbackFieldRevision } from './history';

const a = {...createBlankWorldEntry(1), content:'原文甲', keys:['灯台'], mode:'keyword' as const, depth:5, raw:{future:true}};
const b = {...createBlankWorldEntry(2), content:'原文乙'};
const edit = {id:a.id,content:'改写甲',keys:['渡口'],depth:0,enabled:false};

it('仅发送勾选项，按 ID 处理乱序回复，默认不改触发和未知字段',()=>{
  expect(rewriteMessages([a],'润色',false)[1].content).not.toContain(b.content);
  const patches = parseRewrites(JSON.stringify([{id:b.id,content:'改写乙'},edit]),[a,b],false);
  const result = applyRewrites([b,a],[patches[1]]);
  expect(result[0]).toBe(b);
  expect(result[1]).toEqual({...a,content:'改写甲'});
  expect(a.content).toBe('原文甲');
});
it('明确勾选时更新主关键词，拒绝空绿灯、缺项、重复及越界',()=>{
  const patch = parseRewrites(JSON.stringify([edit]),[a],true);
  expect(applyRewrites([a],patch)[0].keys).toEqual(['渡口']);
  for (const rows of [[],[{...edit,keys:[]}],[{...edit,id:b.id}],[{...edit,content:''}]])
    expect(()=>parseRewrites(JSON.stringify(rows),[a],true)).toThrow();
  expect(()=>parseRewrites(JSON.stringify([edit,edit]),[a,b],false)).toThrow();
});
it('预览后正文或关键词变化、目标被删均拒绝覆盖',()=>{
  const patch = parseRewrites(JSON.stringify([edit]),[a],false);
  for (const rows of [[],[{...a,content:'手动编辑'}],[{...a,keys:['手动']}]] )
    expect(()=>applyRewrites(rows,patch)).toThrow();
});
it('一次撤销恢复多条内容和原始属性',()=>{
  const rev = pushFieldRevision({},'wb_entries',JSON.stringify([a,b]),'ai');
  const r = rollbackFieldRevision(rev,'wb_entries',JSON.stringify([edit]));
  expect(JSON.parse(r.restoredValue)).toEqual([a,b]);
  expect(JSON.parse(r.nextMap.wb_entries[0].value)).toEqual([edit]);
});
it('第 25 条之后仍能精准聚焦，审稿与长附件包含文末证据',()=>{
  const draft=createBlankCardDraft();
  const tail={...a,content:'灯'.repeat(4200)+'文末证据'};
  draft.worldbook.entries=[...Array.from({length:25},(_,i)=> createBlankWorldEntry(i)),tail];
  expect(buildFullCardSnapshotForPrompt(draft,{module:'worldbook',targetField:'worldbook_entry',targetFieldLabel:'灯台',targetItemId:a.id})).toContain('文末证据');
  const messages=buildUnifiedXingZaiMessages({draft,coachMode:'veteran',userMessage:'【整卡审稿】核对',currentAttachments:[
    {meta:{kind:'text',id:'id',name:'a.txt',size:91000,mimeType:'text/plain'},fullTextForCurrentTurn:'a'.repeat(91000)+'附件末章'},
  ]});
  const body=messages[messages.length-1].content;
  expect(body).toContain('文末证据');
  expect(body).toContain('附件末章');
});
it('试跑按序带入上轮，允许上轮角色发言触发绿灯，清空后不再命中',()=>{
  const draft=createBlankCardDraft();
  draft.greetings.firstMes='起航';
  draft.worldbook.entries=[a];
  const base={draft,userMessage:'继续'};
  const plan=buildTrialRunPlan({...base,previous:[{userMessage:'去哪',replyText:'灯台'}]});
  expect(plan.messages.slice(1).map(m=>m.content)).toEqual(['起航','去哪','灯台','继续']);
  expect(plan.matchedGreenEntries[0].id).toBe(a.id);
  expect(buildTrialRunPlan(base).matchedGreenEntries).toHaveLength(0);
});
