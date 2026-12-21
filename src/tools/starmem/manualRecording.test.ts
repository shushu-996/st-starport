import { afterEach, expect, it, vi } from 'vitest';
import { createEmptyStarMemArchive, normalizeStarMemArchive, normalizeStarMemConfig, takeStarMemSnapshot } from '../../core/starmem';
import { settings } from '../../st/st';
import { idbGet, idbSet } from '../studio/idb';
import {
  abortStarMemAccounting, currentStarMemChatKey, starMemActiveArchive, starMemBusy, starMemLastError,
  starMemStatusText, triggerManualStarMemAccountLatest, retryPendingStarMemGaps, installStarMemRuntime,
  loadCurrentChatStarMemArchive, saveActiveStarMemArchive, resetCurrentStarMemArchive, mutateActiveStarMemArchive,
  importCurrentStarMemJsonText, memoryVersions, rollbackCurrentStarMemFloor, computeCurrentStarMemPreview,
  previewMemoryReview, commitMemoryReview, reviewSessions, starMemoryVersion, resolveMemoryMerge, pendingMerge,
} from './engine';

vi.mock('../studio/idb', () => ({ idbSet: vi.fn(async () => {}), idbGet: vi.fn(async () => undefined), idbDel: vi.fn(async () => {}) }));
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
  vi.stubGlobal('document',{querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null});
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
it('旧聊天读档等待期间切卡，不继承新角色的分支或覆盖存档', async () => {
  const { host } = setup(5);
  let release!: (r: Response) => void;
  const pending = new Promise<Response>(resolve => { release = resolve; });
  vi.mocked(fetch).mockReturnValueOnce(pending);
  const load = loadCurrentChatStarMemArchive();
  await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
  host.characters[0]!.avatar = 'another.png';
  Object.assign(host, { chatMetadata: { main_chat: 'parent.jsonl' } });
  const other = createEmptyStarMemArchive(currentStarMemChatKey());
  starMemActiveArchive.value = other;
  release(new Response(null, {status:404}));
  expect(await load).toBeNull();
  expect(starMemActiveArchive.value).toBe(other);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(idbSet).not.toHaveBeenCalled();
});

it.each(['local','server'])('拒绝 %s 中其他聊天的星忆，不自愈回写', async source => {
  setup(5);
  starMemActiveArchive.value = null;
  const foreign = createEmptyStarMemArchive('another');
  if (source === 'local') vi.mocked(idbGet).mockResolvedValueOnce(foreign);
  else vi.mocked(fetch).mockResolvedValueOnce(Response.json(foreign));
  expect(await loadCurrentChatStarMemArchive()).toBeNull();
  expect(starMemLastError.value).toContain('不匹配');
  expect(mutateActiveStarMemArchive(() => {})).toBeNull();
  expect(idbSet).not.toHaveBeenCalled();
});

it('远端不可用不等于新分支，不能用父档覆盖', async () => {
  const { host } = setup(5);
  Object.assign(host, { chatMetadata: { main_chat: 'parent.jsonl' } });
  starMemActiveArchive.value = null;
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null, {status:503}));
  expect(await loadCurrentChatStarMemArchive()).toBeNull();
  expect(starMemLastError.value).toContain('暂停新建');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(idbSet).not.toHaveBeenCalled();
});

it('切卡后排队的清空不能作用于新角色', async () => {
  const {host} = setup(5);
  const task = resetCurrentStarMemArchive();
  host.characters[0]!.avatar = 'another.png';
  await task;
  expect(idbSet).not.toHaveBeenCalled();
});

const reviewRequest = {keyword:'',instruction:'',batchSize:0};
const factChange = {key:'know:k',after:'信在车站',reason:'本人看过信封',evidence:2,quote:'消息2'};

it('画像重塑分批回读，保留锁定亲历、别名和其他人物，预览不写档',async()=>{
  const replies = [
    [{ ...factChange,key:'identity',after:'车站职员' }],
    [{ ...factChange,key:'rel:小雨',after:'搭档',evidence:5,quote:'消息5' }],
  ];
  const {host,calls}=setup(6,0,(_start,call,input)=>{
    const data = JSON.parse(input);
    expect(data.batch.some((f:{floor:number})=>f.floor===1)).toBe(false);
    if(call===2) expect(data.draft[0].after).toBe('车站职员');
    return JSON.stringify({changes:replies[call-1]});
  });
  Object.assign(host.chat[1]!,{extra:{bbs_omit:true}});
  current().characters['小林']={name:'小林',identity:'旧',aliases:['阿林'],currentMood:'',attitudeToUser:'',unresolvedMind:'',
    recentAnswered:[],memories:[{id:'1',floor:0,summary:'保留',detail:'',locked:true}],relations:{},updatedFloor:0};
  current().characters['小雨']={...current().characters['小林']!,name:'小雨',locked:true};
  const before=JSON.stringify(current());
  const preview=await previewMemoryReview({...reviewRequest,person:'小林',batchSize:3});
  expect(calls).toHaveLength(2);
  expect(JSON.stringify(current())).toBe(before);
  expect(idbSet).not.toHaveBeenCalled();
  await commitMemoryReview(preview,new Set(['identity','rel:小雨']));
  expect(current().characters['小林']).toMatchObject({identity:'车站职员',relations:{小雨:'搭档'},aliases:['阿林'],memories:[{locked:true}]});
  expect(current().characters['小雨']).toMatchObject({identity:'旧',locked:true});
  expect(vi.mocked(idbSet).mock.calls[0]![0]).toContain('starmem.versions.');
});

it('维护只写勾选项，拒绝伪造原话、锁定条目和变化的聊天',async()=>{
  let response = {...factChange,quote:'凭空捏造'};
  const {host}=setup(6,0,()=>JSON.stringify({changes:[response,{...factChange,key:'know:j'}]}));
  const row = {holder:'小雨',fact:'信在家',certainty:'确知' as const,source:'亲眼',floor:2};
  current().knowing = [{...row,id:'k'},{...row,id:'j',fact:'信不在家'},{...row,id:'l',locked:true}];
  await expect(previewMemoryReview(reviewRequest)).rejects.toThrow('核实');
  response = {...factChange,key:'know:l'};
  await expect(previewMemoryReview(reviewRequest)).rejects.toThrow('范围');
  response = factChange;
  const review=await previewMemoryReview(reviewRequest);
  host.chat[2]!.mes='换了回复';
  await expect(commitMemoryReview(review,new Set(['know:k']))).rejects.toThrow('已更新');
  expect(idbSet).not.toHaveBeenCalled();
  host.chat[2]!.mes='消息2';
  await commitMemoryReview(review,new Set(['know:k']));
  expect(current().knowing.map(k=>k.fact)).toEqual(['信在车站','信不在家','信在家']);
  await expect(commitMemoryReview(review,new Set(['know:j']))).rejects.toThrow('已更新');
});

it('维护过程中换卡或停止，晚到的结果不写档且释放队列',async()=>{
  let release!: (s:string)=>void;
  const {host}=setup(6,0,()=>new Promise(resolve=>{release=resolve}));
  current().timeline=[{id:'1',floor:2,time:'',location:'',present:[],summary:'记事',cause:'',effect:''}];
  const task=previewMemoryReview({...reviewRequest,keyword:'记事'});
  await vi.waitFor(()=>expect(release).toBeDefined());
  host.characters[0]!.avatar='another.png';
  abortStarMemAccounting();
  release('{"changes":[]}');
  await expect(task).rejects.toMatchObject({name:'AbortError'});
  expect(starMemBusy.value).toBe(false);
  expect(idbSet).not.toHaveBeenCalled();
});

it('两张卡连续保存时，各自的上传都能完成', async () => {
  const { host } = setup(5);
  await saveActiveStarMemArchive(current());
  host.characters[0]!.avatar = 'another.png';
  await saveActiveStarMemArchive(createEmptyStarMemArchive(currentStarMemChatKey()));
  await vi.advanceTimersByTimeAsync(650);
  const uploads = vi.mocked(fetch).mock.calls.filter(([url]) => url === '/api/files/upload');
  expect(new Set(uploads.map(([,init]) => JSON.parse(String(init!.body)).name)).size).toBe(2);
});

it('延迟读档不得用云端副本冲掉等待期间的手改', async () => {
  setup(8);
  let release!: (r: Response) => void;
  vi.mocked(fetch).mockReturnValueOnce(new Promise<Response>(resolve => { release = resolve; }));
  const load = loadCurrentChatStarMemArchive();
  await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
  const remote = normalizeStarMemArchive(current());
  remote.updatedAt = '2099-01-01T00:00:00.000Z';
  mutateActiveStarMemArchive(a => { a.stage.location = '刚刚改过'; });
  release(Response.json(remote));
  await load;
  expect(current().stage.location).toBe('刚刚改过');
  expect(idbSet).toHaveBeenCalledTimes(1);
});

it('旧窗口的写入遇到同一时间的其他版本时停止上传', async () => {
  setup(10);
  current().revision = 'first';
  const changed = normalizeStarMemArchive(current());
  changed.stage.location = '不能保存';
  vi.mocked(idbSet).mockImplementationOnce(async (_k, _v, check) => check!({...current(), revision:'elsewhere'}));
  await expect(saveActiveStarMemArchive(changed,{immediateServer:true})).rejects.toThrow('其他版本');
  expect(current().stage.location).toBe('');
  expect(fetch).not.toHaveBeenCalled();
});

it('回退前保留全部快照，可从本机版本再恢复', async () => {
  setup(40);
  const db = new Map<string,unknown>();
  vi.mocked(idbGet).mockImplementation(async key => db.get(key));
  vi.mocked(idbSet).mockImplementation(async (key,value,guard) => { guard?.(db.get(key)); db.set(key, value); });
  try {
    current().stage.location = '旧地点';
    takeStarMemSnapshot(current(), 9);
    current().stage.location = '新地点';
    takeStarMemSnapshot(current(), 19);
    const key = currentStarMemChatKey();
    expect(await rollbackCurrentStarMemFloor(9)).toBe(true);
    expect(current().stage.location).toBe('旧地点');
    const backups = await memoryVersions(key);
    expect(backups[0]!.archive.snapshots).toHaveLength(2);
    expect(await importCurrentStarMemJsonText(JSON.stringify(backups[0]!.archive))).toBe(true);
    expect(current().stage.location).toBe('新地点');
    expect(current().snapshots).toHaveLength(2);
    expect(await memoryVersions('other')).toEqual([]);
  } finally {
    vi.mocked(idbGet).mockReset();
    vi.mocked(idbSet).mockReset();
  }
});

it('只允许空档搬家，900 楼前史不影响新聊天首批记录', async () => {
  const {calls} = setup(12);
  const old = createEmptyStarMemArchive('old');
  old.stage.location = '原聊天';
  old.lastRecordedFloor = 900;
  const text = JSON.stringify(old);
  expect(await importCurrentStarMemJsonText(text)).toBe(false);
  expect(await importCurrentStarMemJsonText(text, 'continue')).toBe(true);
  expect(await importCurrentStarMemJsonText(text, 'continue')).toBe(false);
  await triggerManualStarMemAccountLatest();
  expect(calls).toEqual([0,10]);
  expect(current().priorStory?.through).toBe(900);
  expect(current().lastRecordedFloor).toBe(11);
});

it('指定楼层查证只取本档已隐藏、在场、未排除的原文', () => {
  const {host} = setup(16);
  const m = Object.assign(host.chat[3]!, {name:'小林',is_system:true,stn_mem_hidden:true,mes:'信件封口是蓝色的。',extra:{bbs_omit:false}});
  current().lastRecordedFloor=12;
  current().stage.present=['小林'];
  current().timeline.push({id:'e',floor:3,time:'',location:'',present:['小林'],summary:'收到信',cause:'',effect:''});
  const read = () => computeCurrentStarMemPreview('第 3 楼原话').recallPrompt;
  expect(read()).not.toContain('信件封口');
  settings().starMem!.directQuote = true;
  expect(read()).toContain('信件封口是蓝色的');
  m.extra.bbs_omit = true;
  expect(read()).not.toContain('信件封口');
  m.extra.bbs_omit = false;
  current().stage.present = ['另一人'];
  expect(read()).not.toContain('信件封口');
});

it('云端在其他设备修改后保留冲突版本，不上传陈旧副本', async () => {
  const {host} = setup(10);
  host.characters[0]!.avatar='cloud.png';
  const a = createEmptyStarMemArchive(currentStarMemChatKey());
  a.revision='1-2-3';
  a.stage.location = '旧地点';
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(a));
  await loadCurrentChatStarMemArchive();
  const copy = normalizeStarMemArchive(current());
  copy.stage.location = '本机修改';
  vi.mocked(fetch).mockResolvedValueOnce(new Response('{"revision":"4-5-6",', {status:206}))
    .mockResolvedValueOnce(Response.json({...a, revision:'4-5-6'}));
  await expect(saveActiveStarMemArchive(copy,{immediateServer:true})).rejects.toThrow('云端版本已变化');
  expect(vi.mocked(fetch).mock.calls.some(([url]) => url === '/api/files/upload')).toBe(false);
  expect(vi.mocked(idbSet).mock.calls.some(([key]) => String(key).startsWith('starmem.versions.'))).toBe(true);
  expect(current().stage.location).toBe('本机修改');
});

it('连续补记核对云端版本前缀后允许上传', async () => {
  const {host} = setup(10);
  host.characters[0]!.avatar='fresh.png';
  const a = createEmptyStarMemArchive(currentStarMemChatKey());
  a.revision='1-2-3';
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(a));
  await loadCurrentChatStarMemArchive();
  vi.mocked(fetch).mockResolvedValueOnce(new Response('{"revision":"1-2-3",', {status:206}));
  await saveActiveStarMemArchive(normalizeStarMemArchive(current()),{immediateServer:true});
  expect(vi.mocked(fetch).mock.calls.at(-1)?.[0]).toBe('/api/files/upload');
});

it('副模型明确拒绝上下文时对半拆批，不截断正文，不影响后续进度',async()=>{
  const {calls}=setup(12,0,(start,call)=>{
    if(call===1)throw new Error('HTTP 400 context_length_exceeded');
    return ok(start);
  });
  await triggerManualStarMemAccountLatest();
  expect(calls).toHaveLength(4);
  expect(current().lastRecordedFloor).toBe(11);
  expect(current().pendingGaps??[]).toHaveLength(0);
});

it('严格视角核对逐字公开对白，私密、换词与多事件楼不引用',()=>{
  const {host}=setup(10);
  settings().starMem!.directQuote=true;
  settings().starMem!.strictPov=true;
  current().lastRecordedFloor=8;
  current().stage.present=['小林'];
  const msg=Object.assign(host.chat[3]!,{name:'小林',is_system:true,stn_mem_hidden:true,mes:'他听到有人说“请进站”。窗前有人读信。'});
  current().timeline.push({id:'a',floor:3,present:['小林'],publicLine:'“请进站”',summary:'列车进站。',cause:'',effect:'',time:'',location:''});
  const read=()=>computeCurrentStarMemPreview('第 3 楼原话').recallPrompt;
  expect(read()).toContain('请进站');
  expect(read()).not.toContain('窗前');
  msg.mes='私密消息是“请进站”';
  expect(read()).not.toContain('请进站');
  msg.mes='“请离开”';
  expect(read()).not.toContain('请进站');
  msg.mes='“请进站”';
  current().timeline.push({...current().timeline[0]!,id:'b',present:['他人']});
  expect(read()).not.toContain('请进站');
});

it('会话续跑核对楼层与存档版本，预览只写会话区',async()=>{
  const {host,calls}=setup(6,0,(_start,i)=>{
    if(i===2) throw new Error('暂时断线');
    return '{"changes":[]}';
  });
  const db=new Map<string,unknown>();
  vi.mocked(idbGet).mockImplementation(async key=>db.get(key));
  vi.mocked(idbSet).mockImplementation(async (key,value,guard)=>{guard?.(db.get(key));db.set(key,structuredClone(value))});
  try {
    current().timeline=[{id:'t',floor:1,time:'',location:'',present:[],summary:'登上列车',cause:'',effect:''}];
    const req={...reviewRequest,fullScan:true,batchSize:2,persist:true};
    await expect(previewMemoryReview(req)).rejects.toThrow('暂时断线');
    const session=(await reviewSessions(currentStarMemChatKey()))[0]!;
    expect(session.point?.offset).toBe(2);
    await previewMemoryReview(req,session);
    expect(calls).toHaveLength(4);
    expect([...db.keys()]).toEqual([expect.stringContaining('starmem.reviews.')]);
    expect(await reviewSessions('other')).toEqual([]);
    host.chat[1]!.mes='重写了';
    expect(()=>previewMemoryReview(req,session)).toThrow('已变化');
  } finally {
    vi.mocked(idbGet).mockReset();
    vi.mocked(idbSet).mockReset();
  }
});

it('断线后重开仍保留待合并版本，确认后再同步，星标不会被普通备份挤掉',async()=>{
  const {host}=setup(6);
  host.characters[0]!.avatar='merge.png';
  const key=currentStarMemChatKey();
  let remote=createEmptyStarMemArchive(key);
  remote.revision='1-2-3';
  remote.stage.location='旧';
  const db=new Map<string,unknown>();
  vi.mocked(idbGet).mockImplementation(async k=>db.get(k));
  vi.mocked(idbSet).mockImplementation(async (k,v,guard)=>{guard?.(db.get(k));db.set(k,structuredClone(v))});
  vi.mocked(fetch).mockImplementation(async(url,init)=>{
    if(url==='/api/files/upload') remote=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(JSON.parse(String(init!.body)).data),c=>c.charCodeAt(0))));
    return Response.json(remote);
  });
  try {
    await loadCurrentChatStarMemArchive();
    const local=normalizeStarMemArchive(current());
    local.stage.location='本地';
    remote.revision='4-5-6';
    remote.stage.location='云端';
    remote.stage.situation='下雨';
    await expect(saveActiveStarMemArchive(local,{immediateServer:true})).rejects.toThrow('云端版本');
    await loadCurrentChatStarMemArchive();
    expect(current().stage.location).toBe('本地');
    expect(pendingMerge.value?.base?.stage.location).toBe('旧');
    await resolveMemoryMerge(current(),pendingMerge.value!,new Set());
    expect(remote.stage).toMatchObject({location:'本地',situation:'下雨'});
    expect(pendingMerge.value).toBeNull();
    const version=(await memoryVersions(key))[0]!;
    await starMemoryVersion(version);
    for(let i=0;i<4;i++)await importCurrentStarMemJsonText(JSON.stringify(remote));
    const versions=await memoryVersions(key);
    expect(versions).toHaveLength(4);
    expect(versions.some(r=>r.at===version.at && r.starred)).toBe(true);
  } finally {
    vi.mocked(idbGet).mockReset();
    vi.mocked(idbSet).mockReset();
  }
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
it('离线回复等星忆读档完成，按手动、立即与批次间隔处理同一尾楼',async()=>{
  const {calls, host} = setup(12);
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null, {status:404}));
  const events = new Map<string, (...args:unknown[])=>Promise<void>>();
  Object.assign(host, {
    eventTypes: { CHAT_CHANGED:'chat_changed' },
    eventSource: { on:(key:string, fn:(...args:unknown[])=>Promise<void>) => events.set(key, fn) },
    registerMacro: vi.fn(),
  });
  const tail = Object.assign(host.chat.at(-1)!, { extra: {astraOffline:true, astraGeneration:'abc'} });
  installStarMemRuntime();
  const notify = events.get('astra_offline_reply')!;
  events.get('chat_changed')!();
  await notify(tail);
  expect(calls).toEqual([]);
  Object.assign(settings().starMem!, {triggerMode:'immediate', floorInterval:20});
  await notify(tail);
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toEqual([]);
  Object.assign(settings().starMem!, {floorInterval:10});
  await notify({ ...tail });
  expect(calls).toEqual([]);
  await notify(tail);
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toEqual([0]);
  expect(current().lastRecordedFloor).toBe(9);
  await notify(tail);
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toEqual([0]);
});
