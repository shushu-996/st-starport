import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createEmptyStarMemArchive, normalizeStarMemConfig, upsertStarMemPresetEntries } from '../../core/starmem';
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
