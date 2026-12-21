import { afterEach, expect, it, vi } from 'vitest';
import {
  applyFloorStoryTimesToArchive, createEmptyStarMemArchive, normalizeStarMemConfig,
  parseSjcTimeMarkers, syncClassicSummariesIntoArchive,
} from '../../core/starmem';
import { settings } from '../../st/st';
import { classicCoverage, readClassicHistory } from './classicHistory';
import {
  accountStarMemBatches, collectRawClassicFloors, currentStarMemChatKey, repairStarMemSummary,
  starMemActiveArchive, starMemLastError, syncCurrentChatClassicSummariesNow, updateStarMemConfig,
} from './engine';

vi.mock('../studio/idb', () => ({ idbSet: vi.fn(), idbGet: vi.fn(), idbDel: vi.fn() }));
afterEach(() => {
  starMemActiveArchive.value = null;
  starMemLastError.value = '';
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const row = (floor: number, rawMes: string) => ({
  floor, rawMes, isUser: false, storyTime: parseSjcTimeMarkers(rawMes) ?? undefined,
});
it('同步已有时间树也刷新现场，SJC 校时，手改锁定和旧楼补录不倒退', () => {
  const a = createEmptyStarMemArchive('classic');
  const f = row(4, '<summary>地点：车站；等车</summary><summary>地点：图书馆；在场：小林、小林、小李；事件：还书。</summary>\n<!-- SJC-end | date=2026-12-15 | weekday=周二 | time=10:30 -->');
  syncClassicSummariesIntoArchive(a,[f]);
  Object.assign(a.stage, { startDate:'2026-12-14', location:'车站', situation:'等车', updatedFloor:2 });
  expect(syncClassicSummariesIntoArchive(a,[f]).changed).toBe(true);
  applyFloorStoryTimesToArchive(a,[f]);
  expect(a.stage).toMatchObject({ location:'图书馆', present:['小林','小李'], situation:'还书。', updatedFloor:4, time:'10:30', dayIndex:2 });
  expect(a.timeline[0].summary).toContain('等车');
  expect(syncClassicSummariesIntoArchive(a,[f]).changed).toBe(false);
  syncClassicSummariesIntoArchive(a,[row(2,'<summary>地点：车站；等车</summary>')]);
  expect(a.stage.location).toBe('图书馆');
  a.stage.lockedFields = ['location','present','situation'];
  syncClassicSummariesIntoArchive(a,[row(4,'<summary>地点：花园；在场：小池；散步</summary>')]);
  expect(a.stage).toMatchObject({location:'图书馆',present:['小林','小李'],situation:'还书。'});
  a.stage.lockedFields = [];
  syncClassicSummariesIntoArchive(a,[row(4,'<摘录>换了回复。</摘录>')],'摘录');
  expect(a.stage).toMatchObject({ location:'',present:[],situation:'换了回复。' });
  syncClassicSummariesIntoArchive(a,[row(4,'')]);
  expect(a.stage.situation).toBe('换了回复。');
  syncClassicSummariesIntoArchive(a,[row(2,'<summary>地点：车站；等车</summary>'),{...f, omitted:true}]);
  expect(a.stage).toMatchObject({ location:'车站',situation:'等车',updatedFloor:2 });
});

const history = Array.from({length:292}, (_,i) => ({
  is_user: i%2===0, mes: i%2===0 ? '问'+i : '<summary>地点：雨巷；事件：第'+i+'楼</summary>',
}));
function mockApi(offset: number) {
  const page = (end: number) => {
    const startIndex = Math.max(0,end-128);
    return { startIndex, totalCount:292, messages:history.slice(startIndex,end), hasMoreBefore:startIndex>0 };
  };
  const before = vi.fn(async (p:{startIndex:number})=>page(p.startIndex));
  const tail = vi.fn(async ()=>page(292));
  return {
    windowInfo:async()=>({ windowStartIndex:offset, windowLength:292-offset, totalCount:292 }),
    handle:()=>({ history:{ tail,before } }),
  };
}
it('完整数组不拉取历史，原文无摘要、忽略和空楼分别统计', async () => {
  const api = mockApi(0);
  const full = history.map((m,i) => i<120 ? {...m,mes:'旧正文'} : m);
  expect(await readClassicHistory(full,api)).toBe(full);
  expect(api.handle().history.tail).not.toHaveBeenCalled();
  const rows = collectRawClassicFloors(true,full);
  rows[1].omitted=true;
  rows[3].rawMes='';
  const stats=classicCoverage(rows,'summary');
  expect(stats).toMatchObject({count:86,first:121,last:291,skipped:[1],empty:[3]});
  expect(stats.missing).toHaveLength(58);
});
it.each([0,120])('TRT 前段占位或尾窗 %i，86 条补回 146 条且不覆盖活跃回复',async offset=>{
  const window = offset ? history.slice(offset) : history.map((m,i)=>i<120?{...m,mes:''}:m);
  window[window.length-1] = {is_user:false,mes:'<summary>当前未保存</summary>'};
  const full=await readClassicHistory(window,mockApi(offset));
  expect(full).toHaveLength(292);
  expect(full.at(-1)).toBe(window.at(-1));
  expect(window.length).toBe(292-offset);
  const rows=collectRawClassicFloors(true,full);
  expect(classicCoverage(rows,'summary')).toMatchObject({count:146,first:1,last:291});
  const a=createEmptyStarMemArchive('test');
  syncClassicSummariesIntoArchive(a,rows);
  expect(a.timeline).toHaveLength(146);
  expect(a.stage.situation).toBe('当前未保存');
});
it('分页中断、聊天边界不一致时不拼接其他聊天', async()=>{
  const api=mockApi(120);
  api.handle().history.before.mockRejectedValueOnce(new Error('expired'));
  await expect(readClassicHistory(history.slice(120),api)).rejects.toThrow('expired');
  await expect(readClassicHistory([{mes:'其他聊天'}, ...history.slice(121)],api)).rejects.toThrow('聊天内容已变化');
});
function mockHost(api: ReturnType<typeof mockApi>,chat=history.slice(120)) {
  vi.useFakeTimers();
  const host = {getCurrentChatId:()=>'mock-chat',mainApi:'openai',characterId:0,characters:[{avatar:'mock.png',name:'模拟'}],
    chat,chatCompletionSettings:{},extensionSettings:{},getRequestHeaders:()=>({}),setExtensionPrompt:vi.fn(),saveSettingsDebounced:vi.fn()};
  vi.stubGlobal('window',{SillyTavern:{getContext:()=>host},__TAURITAVERN__:{api:{chat:{current:api}}}});
  vi.stubGlobal('document',{getElementById:()=>null,querySelector:()=>null});
  const fetch=vi.fn(async()=>new Response('{}'));
  vi.stubGlobal('fetch',fetch);
  settings().starMem=normalizeStarMemConfig({enabled:true,recordEngine:'classic-summary',vectorEnabled:false,autoHideOldFloors:false,algoRecallEnabled:false});
  starMemActiveArchive.value=createEmptyStarMemArchive(currentStarMemChatKey()!);
  return fetch;
}
it('古法误入全量重修也只同步，不重建，不向模型发送请求',async()=>{
  const fetch=mockHost(mockApi(120));
  const a=starMemActiveArchive.value!;
  a.stage.milestones.push({id:'test',date:'2026-12-15',event:'保留'});
  await repairStarMemSummary({startFloor:0,endFloor:291,fullRebuild:true});
  expect(starMemActiveArchive.value?.timeline).toHaveLength(146);
  expect(starMemActiveArchive.value?.stage.milestones[0].event).toBe('保留');
  expect(await accountStarMemBatches([{startFloor:0,endFloor:121}])).toEqual({okBatches:[]});
  expect(starMemLastError.value).toBe('');
  expect(fetch).toHaveBeenCalled();
  expect(fetch.mock.calls.every(args=>String((args as unknown[])[0])==='/api/files/upload')).toBe(true);
});
it('TRT 分页失败不裁剪旧档，恢复后可重试',async()=>{
  const api=mockApi(120);
  mockHost(api);
  const a=starMemActiveArchive.value!;
  a.lastRecordedFloor=291;
  a.stage.situation='旧档';
  api.handle().history.before.mockRejectedValueOnce(new Error('expired'));
  expect(await syncCurrentChatClassicSummariesNow()).toBe(0);
  expect(starMemActiveArchive.value).toBe(a);
  expect(starMemLastError.value).toContain('保留原档');
  expect(await syncCurrentChatClassicSummariesNow()).toBe(146);
  expect(starMemLastError.value).toBe('');
});
it('切换引擎清除上次的模型错误',()=>{
  mockHost(mockApi(0),history);
  starMemLastError.value='结构块错误';
  updateStarMemConfig(p=>({...p,recordEngine:'scribe'}));
  expect(starMemLastError.value).toBe('');
});
