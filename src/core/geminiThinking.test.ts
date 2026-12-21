import { expect, it } from 'vitest';
import { thinkingDefaults, thinkingResult, tuneThinking } from './geminiThinking';

const cfg = {...thinkingDefaults,mode:'soft' as const,budget:250,words:3000,usage:true};
function payload(extra:Record<string,unknown> = {}): Record<string,any> {
  return {type:'normal',model:'google/gemini-4-neon-preview',chat_completion_source:'custom',stream:true,
    messages:[{role:'developer',content:'<story-record>\n正文一千二百到一千八百字。'},{role:'user',content:'<other>三千字'}], ...extra};
}

it('只修改目标聊天请求，不改原消息，保护跨行字数区间并累计重复段落',()=>{
  const data=payload({custom_include_body:'- temperature: 1\n- vendor: yes'}), messages=data.messages;
  const report=tuneThinking(data,cfg)!;
  expect(report).toMatchObject({tag:'story-record', min:1800,max:1800,reminder:true,budget:250});
  expect(data.messages[0].content).toContain('250 Token');
  expect(data.messages.slice(1)).toEqual(messages);
  expect(messages).toHaveLength(2);
  expect(JSON.parse(data.custom_include_body)).toEqual({temperature:1,vendor:'yes',reasoning_effort:'low',stream_options:{include_usage:true}});
  expect(thinkingResult(report,'<think><story-record>其他</story-record></think><story-record>一二</story-record>\n<story-record>三</story-record>')).toMatchObject({length:3, complete:true});
  expect(thinkingResult(report,'<story-record>未完')).toMatchObject({length:2,complete:false});
});

it('不接管后台、未知模型、图像、结构化任务或已停用功能',()=>{
  for (const extra of [{type:'quiet'},{type:'impersonate'},{model:'carbon-copy'},{request_images:true},{json_schema:{}},{chat_completion_source:'claude'}]) {
    const d=payload(extra);
    expect(tuneThinking(d,cfg)).toBeUndefined();
    expect(d).toEqual(payload(extra));
  }
  expect(tuneThinking(payload(),thinkingDefaults)).toBeUndefined();
});

it('仅调参数不附带提示或请求用量，Google、OpenRouter 与通用档位互斥',()=>{
  const params={...cfg,mode:'params' as const,transport:'google' as const};
  const d=payload({model:'gemini-helium',reasoning_effort:'high',custom_include_body:'extra_body:\n  vendor: 9\n  google:\n    other: true'});
  expect(tuneThinking(d,params)?.reminder).toBe(false);
  expect(JSON.parse(d.custom_include_body)).toEqual({extra_body:{vendor:9,google:{other:true,thinking_config:{thinking_level:'minimal'}}}});
  expect(d.reasoning_effort).toBeUndefined();
  const r=payload({custom_url:'https://openrouter.ai/api/v1/',custom_include_body:'reasoning: {exclude: true}'});
  tuneThinking(r,params);
  expect(JSON.parse(r.custom_include_body)).toEqual({reasoning:{exclude:true,effort:'low'}});
  for(const source of ['openrouter','vertexai','makersuite','openai']){
    const request=payload({chat_completion_source:source});
    tuneThinking(request,params);
    expect(request.reasoning_effort).toBe('low');
    expect(request.custom_include_body).toBeUndefined();
  }
});

it('中文区间允许在两端标明单位，保护提醒不改写上限',()=>{
  const d=payload({messages:[{role:'system',content:'<story-record> 正文三字到十字。'}]});
  expect(tuneThinking(d,{...cfg,words:0})).toMatchObject({min:3,max:10});
});

it('尊重覆盖模型、无效 YAML、已有参数与排除项',()=>{
  for(const extra of [{custom_include_body:'model: another'},{custom_include_body:'bad: ['},{custom_include_body:'reasoning_effort: high'},{custom_exclude_body:'- reasoning_effort'}]){
    const d=payload(extra);
    tuneThinking(d,{...cfg,mode:'params'});
    expect(d).toEqual(payload(extra));
  }
});

it('只护预设可仅统计，别名精确匹配，手动标签不当作正则',()=>{
  const d=payload({model:'MyRelay',reasoning_effort:'high'});
  const r=tuneThinking(d,{...cfg,mode:'preset',protect:'check',usage:false,alias:'myrelay',tag:'<main.text>'})!;
  expect(d).toEqual(payload({model:'MyRelay',reasoning_effort:'high'}));
  expect(thinkingResult(r,'<mainXtext>不是</mainXtext><main.text>正文</main.text>')).toMatchObject({length:2,complete:true});
});
