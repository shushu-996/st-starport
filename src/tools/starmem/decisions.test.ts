import {it,expect,vi,afterEach} from 'vitest';
import {decideRecall} from './decisions';

vi.mock('../illust/engine',()=>({resolveSubApiEndpoint:()=>({rawUrl:'https://test.invalid/v1',model:'decision-test'})}));
vi.mock('../studio/apiVault',()=>({subApiAuth:async()=>({apiKey:'',provider:'custom'})}));
vi.mock('../studio/astraRelay',()=>({hasAstraRelay:()=>false}));
afterEach(()=>vi.unstubAllGlobals());

it('专用接口协商字段并按超限反馈拆批，只取准入候选，概率降序',async()=>{
  const fetcher=vi.fn(async(url:URL,opts:RequestInit)=>{
    expect(url.href).toBe('https://test.invalid/v1/decisions');
    const q=JSON.parse(opts.body as string);
    if(q.input)return new Response('state required',{status:422});
    const keys=Object.keys(q.questions);
    if(keys.length>2)return new Response('too large',{status:413});
    expect(q.state).toContain('本轮');
    expect(q.questions[keys[0]!].type).toBe('noul');
    return Response.json({answers:{M1:0.6,M2:{noul:0.4},M3:{probability:0.91},M4:1}});
  });
  vi.stubGlobal('fetch',fetcher);
  const res=await decideRecall('test',['一','二','三'],['本轮'],new AbortController().signal);
  expect(res).toBe('<pick>M3,M1</pick>');
  expect(fetcher).toHaveBeenCalledTimes(4);
});
it('缺少评分时拒绝使用不完整结果',async()=>{
  vi.stubGlobal('fetch',async()=>Response.json({answers:{}}));
  await expect(decideRecall('test',['一'],['本轮'],new AbortController().signal)).rejects.toThrow('不完整');
});
