import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { computeStarMemArchiveSeamDepth, createEmptyStarMemArchive, normalizeStarMemConfig, upsertStarMemPresetEntries } from '../../core/starmem';
import { currentStarMemChatKey, starMemActiveArchive, syncStarMemExtensionPrompts } from './engine';
import { settings } from '../../st/st';

const sent = new Map<string, [string, number, number]>();
const host = {
  getCurrentChatId: ()=>'mock-chat', mainApi:'openai', characterId:0, characters:[{avatar:'mock.png',name:'模拟'}],
  chat: Array.from({length:12},()=>({mes:'模拟对谈',is_user:false})), chatCompletionSettings:{} as Record<string,unknown>,
  extensionSettings:{}, setExtensionPrompt:(id:string,text:string,position:number,depth:number)=>sent.set(id,[text,position,depth]),
};
beforeEach(()=>{
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
  vi.stubGlobal('document',{getElementById:()=>null});
  host.chatCompletionSettings={};
  settings().starMem=normalizeStarMemConfig({enabled:true,dynamicDepth:3,algoRecallEnabled:false,storyClockEnabled:false});
  const archive=createEmptyStarMemArchive(currentStarMemChatKey()!, '模拟');
  archive.lastRecordedFloor=6; archive.stage.location='花园';
  starMemActiveArchive.value=archive;
  sent.clear();
});
afterEach(()=>{starMemActiveArchive.value=null;vi.unstubAllGlobals()});
it('default follows the seam, then the UI can select a real prefix or independent fixed depth',()=>{
  const cfg=settings().starMem!;
  syncStarMemExtensionPrompts();
  const previous=sent.get('starmem_state')!;
  expect(previous[0]).toContain('花园'); expect(previous.slice(1)).toEqual([1,5]);
  expect(sent.get('starmem_recall')?.slice(1)).toEqual([1,3]);
  cfg.statePlacement='before-chat';
  syncStarMemExtensionPrompts();
  expect(sent.get('starmem_state')).toEqual([previous[0],0,0]);
  expect(sent.get('starmem_recall')?.slice(1)).toEqual([1,3]);
  cfg.statePlacement='fixed-depth';cfg.stateDepth=9;
  syncStarMemExtensionPrompts();
  expect(sent.get('starmem_state')).toEqual([previous[0],1,9]);
  cfg.stateDepth=9999;
  syncStarMemExtensionPrompts();expect(sent.get('starmem_state')?.slice(1)).toEqual([1,12]);
  cfg.stateDepth=0;
  syncStarMemExtensionPrompts();expect(sent.get('starmem_state')?.slice(1)).toEqual([1,0]);
});
it('does not duplicate a managed preset macro, a custom macro, or merged-tail/macro-only',()=>{
  const cfg=settings().starMem!;
  cfg.statePlacement='before-chat';
  upsertStarMemPresetEntries(host.chatCompletionSettings,'seam',{role:'system',dynamicDepth:3,seamDepth:999});
  syncStarMemExtensionPrompts();
  expect(sent.get('starmem_state')?.[0]).toBe('');
  const rows=host.chatCompletionSettings.prompts as Record<string,unknown>[];
  expect(rows.find(x=>x.content==='{{starmem_state}}')?.injection_depth).toBe(5);
  host.chatCompletionSettings={prompts:[{identifier:'author',name:'作者放置',content:'{{starmem_state}}',injection_position:0}],prompt_order:[{character_id:100001,order:[{identifier:'author',enabled:true}]}]};
  syncStarMemExtensionPrompts();expect(sent.get('starmem_state')?.[0]).toBe('');
  host.chatCompletionSettings={};cfg.dynamicSplitMode='merged-tail';
  syncStarMemExtensionPrompts();expect(sent.get('starmem_state')?.[0]).toBe('');expect(sent.get('starmem_dynamic')?.[0]).toContain('花园');
  cfg.injectionMode='macro-only';
  syncStarMemExtensionPrompts();expect([...sent.values()].every(([content])=>content==='')).toBe(true);
});

it('describes the actual visible messages on each side of the last summary', () => {
  const at = (lastRecordedFloor: number, visible: number[]) => computeStarMemArchiveSeamDepth({
    lastRecordedFloor, messages: Array.from({length: 85}, (_, i) => ({is_system: !visible.includes(i)})),
  }).positionSummary;
  expect(at(80, [80,81,82])).toContain('第 80 楼之后、第 81 楼之前');
  expect(at(80, [79,82,83])).toContain('第 79 楼之后、第 82 楼之前');
  expect(at(80, [82,83])).toContain('第 82 楼之前');
  expect(at(80, [80])).toContain('第 80 楼之后');
  expect(at(0, [1,2])).toContain('第一次总结');
});

const delivered = () => [...sent.values()].filter(([text]) => Boolean(text));
const containing = (word: string) => delivered().filter(([text]) => text.includes(word));
it('places individual modules, merges equal destinations and restores the original layout without stale copies', () => {
  const a = starMemActiveArchive.value!;
  const cfg = settings().starMem!;
  a.stage.milestones=[{id:'1',event:'约好骑车',date:'2026-04-05'}];
  a.characters['模拟']={name:'模拟',identity:'调音师',currentMood:'',unresolvedMind:'',attitudeToUser:'旧友',
    recentAnswered:[],relations:{},memories:[{id:'m',floor:1,summary:'',detail:'打捞书包'}],updatedFloor:6};
  a.frozenStaticBlock='长期档案';
  a.knowing=[{id:'k',holder:'模拟',fact:'知道暗号',source:'',certainty:'确知',floor:4}];
  cfg.statePlacement='fixed-depth';cfg.stateDepth=4;
  syncStarMemExtensionPrompts();
  const before=delivered();
  cfg.moduleLayout={enabled:true,allBeforeChat:false,slots:{
    stage:{position:'before-chat',depth:1},characterState:{position:'auto-seam',depth:1},
    relationships:{position:'fixed-depth',depth:0},characterMemories:{position:'fixed-depth',depth:9999},
    timeline:{position:'fixed-depth',depth:3},
  }};
  syncStarMemExtensionPrompts();
  for (const [word,position,depth] of [['花园',0,0],['调音师',1,5],['旧友',1,0],['打捞书包',1,12],
    ['长期档案',1,3],['知道暗号',1,4],['约好骑车',1,4]] as const) {
    expect(containing(word),word).toHaveLength(1);
    expect(containing(word)[0].slice(1)).toEqual([position,depth]);
  }
  expect(containing('旧友')[0][0]).toContain('[模拟]');
  cfg.moduleLayout.allBeforeChat=true;
  syncStarMemExtensionPrompts();
  expect(delivered()).toHaveLength(1);
  expect(delivered()[0].slice(1)).toEqual([0,0]);
  expect(delivered()[0][0]).toContain('知道暗号');
  cfg.moduleLayout.enabled=false;
  syncStarMemExtensionPrompts();
  expect(delivered()).toEqual(before);
  expect(cfg.stateDepth).toBe(4);
});
it('respects partial and full macro coverage and removes custom slots when leaving auto injection',()=>{
  const cfg=settings().starMem!;
  cfg.moduleLayout={enabled:true,allBeforeChat:true,slots:{}};
  starMemActiveArchive.value!.frozenStaticBlock='长期档案';
  syncStarMemExtensionPrompts();
  expect(containing('花园')).toHaveLength(1);
  host.chatCompletionSettings={prompts:[{identifier:'custom',name:'自定',content:'{{starmem_state}}',injection_position:0}],
    prompt_order:[{character_id:100001,order:[{identifier:'custom',enabled:true}]}]};
  syncStarMemExtensionPrompts();
  expect(containing('花园')).toHaveLength(0);
  expect(containing('长期档案')).toHaveLength(1);
  cfg.injectionMode='macro-only';
  syncStarMemExtensionPrompts();
  expect(delivered()).toHaveLength(0);
  cfg.injectionMode='auto';
  upsertStarMemPresetEntries(host.chatCompletionSettings,'combined',{role:'system',dynamicDepth:3});
  syncStarMemExtensionPrompts();
  expect(delivered()).toHaveLength(0);
});
it('does not retain a custom prompt in the original merged layout or after disabling StarMem',()=>{
  const cfg=settings().starMem!;
  cfg.dynamicSplitMode='merged-tail';
  cfg.moduleLayout={enabled:true,allBeforeChat:true,slots:{}};
  syncStarMemExtensionPrompts();
  expect(containing('花园')[0].slice(1)).toEqual([0,0]);
  cfg.moduleLayout.enabled=false;
  syncStarMemExtensionPrompts();
  expect(containing('花园')).toHaveLength(1);
  expect(sent.get('starmem_dynamic')?.slice(1)).toEqual([1,3]);
  cfg.moduleLayout.enabled=true;
  syncStarMemExtensionPrompts();
  cfg.enabled=false;
  syncStarMemExtensionPrompts();
  expect(delivered()).toHaveLength(0);
});
