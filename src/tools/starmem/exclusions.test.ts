import { expect, it, vi, afterEach } from 'vitest';
import { createEmptyStarMemArchive, normalizeStarMemConfig } from '../../core/starmem';
import { describeExcludedRange, describeExclusions, formatExcludedFloors, parseExcludedFloors } from '../../core/starMemExclusions';
import { settings } from '../../st/st';
import {
  currentStarMemChatKey, currentStarMemExclusions, currentClassicCoverage,
  setOmittedStarMemFloors, starMemActiveArchive, starMemStaleFromFloor,
  syncCurrentChatClassicSummariesNow, toggleOmitStarMemFloor, isMessageOmittedForStarMem,
} from './engine';

vi.mock('../studio/idb',()=>({ idbGet:vi.fn(), idbSet:vi.fn(), idbDel:vi.fn() }));
function setup(classic=false) {
  vi.useFakeTimers();
  const chat = Array.from({length:292}, (_,i): Record<string,any> => ({
    mes:i%2 ? '<summary>地点：雨巷；事件：第'+i+'楼</summary>' : '问'+i,
    is_user:i%2===0, extra:{}, is_system:i<260,
  }));
  const host = { getCurrentChatId:()=> 'chat', characterId:0, characters:[{avatar:'test.png',name:'测试'}],
    extensionSettings:{}, chat, chatCompletionSettings:{}, setExtensionPrompt:vi.fn(), saveChatDebounced:vi.fn() };
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>host}});
  vi.stubGlobal('document',{getElementById:()=>null,querySelector:()=>null});
  settings().starMem=normalizeStarMemConfig({recordEngine:classic?'classic-summary':'scribe', enabled:true,
    autoHideOldFloors:false,vectorEnabled:false,algoRecallEnabled:false});
  starMemActiveArchive.value=createEmptyStarMemArchive(currentStarMemChatKey()!);
  return host;
}
afterEach(()=>{
  starMemActiveArchive.value=null;
  starMemStaleFromFloor.value=null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it('批量范围不再截断 120 楼，非法范围和空白区分处理',()=>{
  expect(parseExcludedFloors('0-291',291)).toHaveLength(292);
  expect(parseExcludedFloors('#1，#3 至 #5、5  8-7',10)).toEqual([1,3,4,5,7,8]);
  for (const invalid of ['5, xx','1-','999','-4',',,,','0-9007199254740992']) {
    expect(parseExcludedFloors(invalid,291)).toBeNull();
  }
  expect(parseExcludedFloors(' ',291)).toEqual([]);
  const floors=[0,1,2,8,11,12,140];
  expect(parseExcludedFloors(formatExcludedFloors(floors),291)).toEqual(floors);
});
it('默认不排除普通隐藏楼，分开记录入口和时间，保留未变更的历史标记',()=>{
  const {chat,saveChatDebounced}=setup();
  expect(currentStarMemExclusions().floors).toEqual([]);
  chat[1].extra.stn_mem_omit=true;
  chat[2].stn_mem_omit=true;
  chat[2].stn_mem_omit_meta={source:'invalid',at:'not a date'};
  toggleOmitStarMemFloor(3,'menu');
  toggleOmitStarMemFloor(4);
  setOmittedStarMemFloors([1,2,3,4,5,6]);
  vi.advanceTimersByTime(1000);
  setOmittedStarMemFloors([1,2,3,4,5,6,7],'notice');
  const saved=JSON.parse(JSON.stringify(chat));
  const {groups}=describeExclusions(saved);
  expect(groups).toContainEqual({source:'历史标记',at:'',floors:[1,2]});
  expect(groups).toContainEqual({source:'档案管理',at:chat[5].stn_mem_omit_meta.at,floors:[5,6]});
  expect(groups[0]).toMatchObject({source:'当前存档提醒',floors:[7]});
  expect(groups.map(g=>g.source)).toEqual(expect.arrayContaining(['消息菜单','楼层按钮']));
  expect(groups.filter(g=>g.at)).toHaveLength(4);
  expect(saveChatDebounced).toHaveBeenCalledTimes(4);
  expect(chat[1].stn_mem_omit_meta).toBeUndefined();
  chat[3].extra.bbs_omit=true;
  setOmittedStarMemFloors([]);
  expect(currentStarMemExclusions().floors).toEqual([]);
  expect(chat[3].stn_mem_omit_meta).toBeUndefined();
  expect(isMessageOmittedForStarMem(chat[3])).toBe(true);
  expect(chat[1].is_system).toBe(true);
  expect(chat[1].extra.stn_mem_omit).toBeUndefined();
});
it('292 楼中恢复 60 条旧标记，古法从 86 条自动补回 146 条，保留原文与隐藏状态',async()=>{
  const {chat,saveChatDebounced}=setup(true);
  const pristine=JSON.stringify(chat);
  for (let i=1;i<120;i+=2) (i%4===1?chat[i]:chat[i].extra).stn_mem_omit=true;
  expect(await syncCurrentChatClassicSummariesNow()).toBe(86);
  expect(currentStarMemExclusions().groups[0]).toMatchObject({source:'历史标记',at:''});
  expect(currentStarMemExclusions().floors).toHaveLength(60);
  expect(describeExcludedRange(currentStarMemExclusions().floors)).toBe('#1 至 #119（奇数楼）');
  setOmittedStarMemFloors([]);
  await vi.advanceTimersByTimeAsync(0);
  expect(currentClassicCoverage()).toMatchObject({count:146,first:1,last:291});
  expect(starMemActiveArchive.value?.timeline).toHaveLength(146);
  expect(JSON.stringify(chat)).toBe(pristine);
  expect(saveChatDebounced).toHaveBeenCalledTimes(1);
  expect(starMemStaleFromFloor.value).toBeNull();
});
