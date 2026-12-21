import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { installUsage } from './usage';
import { installFlowCapture } from './capture';
import { thinkingDefaults } from '../../core/geminiThinking';

let enabled = true;
const host = vi.hoisted(() => ({
  chat: [] as any[], mainApi: 'openai', powerUserSettings: {},
  eventSource: { on: vi.fn() },
  eventTypes: new Proxy({} as Record<string,string>, {get: (_,k) => k}),
}));
vi.mock('../../st/st', () => ({ctx:()=>host, settings:()=>({showBird:false,geminiThinking:{...thinkingDefaults,mode:'params'}}), loaded:{}}));
vi.mock('../../st/perf', () => ({slow:vi.fn()}));
vi.mock('../../look/paperCompanion', () => ({installPaperCompanion:vi.fn(),pet:null}));
vi.mock('../../look/paperLayout', () => ({paperStats:{value:false}}));
vi.mock('../../look/look', () => ({lookShown:()=>false}));
vi.mock('../chatReading', () => ({readingChat:()=>false}));
vi.mock('./floorDisplay', () => ({installFloorDisplay:vi.fn(),restoreFloorDisplay:vi.fn()}));
vi.mock('../../ui/views', () => ({compactLayout:{value:false},shellActive:{value:false,peek:()=>false,subscribe:vi.fn()}}));

const url='/api/backends/chat-completions/generate';
const send=(type:string, internal=false)=>window.fetch(url,{
  body:JSON.stringify({type}), [Symbol.for('acu.internal-generation-fetch')]:internal,
});
async function emit(event:string,...args:unknown[]){
  for(const [name,fn] of host.eventSource.on.mock.calls) if(name===event) await fn(...args);
}

beforeEach(()=>{
  vi.useFakeTimers();
  vi.stubGlobal('window',{fetch:vi.fn(async()=>new Response('{"usage":{"prompt_tokens":456,"completion_tokens":123}}'))});
  vi.stubGlobal('document',{body:{classList:{add:vi.fn()}},querySelectorAll:()=>[],querySelector:()=>null,getElementById:(id:string)=>id==='mes_stop'?{}:null});
  vi.stubGlobal('getComputedStyle',()=>({display:'block'}));
  host.chat.length=0;
  host.eventSource.on.mockClear();
  enabled = true;
  installFlowCapture(() => enabled);
  installUsage(() => enabled);
});
afterEach(async()=>{
  await emit('CHAT_CHANGED');
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('只处理同一主提示词一次，原版停用用量时仍可单独调档',async()=>{
  for (const active of [false,true]) {
    enabled=active;
    const prompt=[{role:'user',content:'写信'}];
    await emit('GENERATION_STARTED','normal',{},false);
    await emit('CHAT_COMPLETION_PROMPT_READY',{chat:prompt});
    await emit('GENERATE_AFTER_DATA',{prompt},false);
    const params={type:'normal',chat_completion_source:'custom',model:'gemini-4-carbon'};
    const side={...params,messages:structuredClone(prompt)};
    await emit('CHAT_COMPLETION_SETTINGS_READY',side);
    expect(side).not.toHaveProperty('reasoning_effort');
    const main={...params,messages:prompt.slice()};
    await emit('CHAT_COMPLETION_SETTINGS_READY',main);
    expect(main).toHaveProperty('reasoning_effort','low');
    const repeat={...params,messages:prompt};
    await emit('CHAT_COMPLETION_SETTINGS_READY',repeat);
    expect(repeat).not.toHaveProperty('reasoning_effort');
    await send('normal');
    host.chat.push({mes:'写信'});
    await emit('MESSAGE_RECEIVED',host.chat.length-1,'normal');
    if (active) expect(host.chat.at(-1).extra.stn_usage.gemini.length).toBe(2);
    else expect(host.chat.at(-1).extra).toBeUndefined();
  }
});

it('excludes pre-send recall even when ACU shares the chat endpoint after prompt assembly',async()=>{
  await emit('GENERATION_STARTED','normal',{},false);
  vi.setSystemTime(Date.now()+12000);
  await emit('GENERATION_STARTED','quiet',{},false);
  await emit('CHAT_COMPLETION_PROMPT_READY',{chat:[]});
  await send('quiet');
  await emit('STREAM_TOKEN_RECEIVED','召回片段');
  await emit('GENERATION_ENDED');
  await emit('CHAT_COMPLETION_PROMPT_READY',{chat:[]});
  await send('normal',true);
  await send('quiet');
  vi.setSystemTime(Date.now()+20000);
  await send('normal');
  vi.setSystemTime(Date.now()+3000);
  await emit('STREAM_TOKEN_RECEIVED','<think>推理');
  await send('normal',true);
  vi.setSystemTime(Date.now()+4000);
  await emit('STREAM_TOKEN_RECEIVED','正文');
  vi.setSystemTime(Date.now()+5000);
  host.chat.push({mes:'正文'});
  await emit('MESSAGE_RECEIVED',0,'normal');
  expect(host.chat[0].extra.stn_usage).toMatchObject({wait:3000,think:4000,write:5000,output:123});
});

it('does not create a timed reply from standalone database requests',async()=>{
  await emit('GENERATION_STARTED','quiet',{},false);
  await send('normal',true);
  await emit('GENERATION_ENDED');
  host.chat.push({mes:'已有内容'});
  await emit('MESSAGE_RECEIVED',0,'normal');
  expect(host.chat[0].extra).toBeUndefined();
});

it('keeps the full wait for non-streaming main requests and ignores a cancelled preparation',async()=>{
  await emit('GENERATION_STARTED','normal',{},false);
  vi.setSystemTime(Date.now()+8000);
  await emit('GENERATION_STOPPED');
  await emit('GENERATION_STARTED','normal',{},false);
  await emit('CHAT_COMPLETION_PROMPT_READY',{chat:[]});
  vi.setSystemTime(Date.now()+9000);
  await send('normal');
  vi.setSystemTime(Date.now()+6000);
  host.chat.push({mes:'整段回复'});
  await emit('MESSAGE_RECEIVED',0,'normal');
  expect(host.chat[0].extra.stn_usage).toMatchObject({wait:6000,think:0,write:0});
});

it('leaves native generation responses and message metadata alone while recording is disabled', async () => {
  enabled = false;
  const clone = vi.spyOn(Response.prototype, 'clone');
  try {
    await emit('GENERATION_STARTED','normal',{},false);
    await emit('CHAT_COMPLETION_PROMPT_READY',{chat:[]});
    await send('normal');
    host.chat.push({mes:'原生消息'});
    await emit('MESSAGE_RECEIVED',0,'normal');
    expect(host.chat[0].extra).toBeUndefined();
    expect(clone).not.toHaveBeenCalled();
  } finally { clone.mockRestore(); }
});
