import {afterEach,expect,it,vi} from 'vitest';
import {base,digest,getPackage,mirror,type Pack} from './themePackages';

afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
async function fixture(){
 const css='body{color:blue}';
 const data=JSON.stringify({format:'starport-css-1',template:css,assets:{}});
 const bytes=await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
 const v:Pack={file:'demo/mini.stheme',variant:'轻量版',installed:100,bytes:bytes.byteLength,
  sha256:await digest(new Uint8Array(bytes)),cssSha256:await digest(new TextEncoder().encode(css))};
 return {css,bytes,v};
}
function waitForAbort(_:string,init:RequestInit){
 return new Promise<Response>((_,reject)=>init.signal!.addEventListener('abort',()=>reject(Error('aborted'))));
}
it('uses just the mirror when it is fast',async()=>{
 const {v,bytes,css}=await fixture();
 const fetch=vi.fn(async()=>new Response(bytes));
 vi.stubGlobal('fetch',fetch);
 expect(await getPackage(v)).toBe(css);
 expect(fetch).toHaveBeenCalledTimes(1);
 expect(fetch).toHaveBeenCalledWith(mirror+v.file+'?rev='+v.sha256,expect.anything());
});
it('starts the second source on a stalled connection and cancels the losing download',async()=>{
 const {v,bytes,css}=await fixture();
 vi.useFakeTimers();
 const fetch=vi.fn(waitForAbort).mockImplementationOnce(waitForAbort).mockResolvedValueOnce(new Response(bytes));
 vi.stubGlobal('fetch',fetch);
 const result=getPackage(v);
 await vi.advanceTimersByTimeAsync(2999);expect(fetch).toHaveBeenCalledTimes(1);
 await vi.advanceTimersByTimeAsync(1);
 expect(await result).toBe(css);
 expect(fetch.mock.calls[1][0]).toBe(base+v.file+'?rev='+v.sha256);
 expect(fetch.mock.calls[0][1].signal!.aborted).toBe(true);
 expect(vi.getTimerCount()).toBe(0);
});
it('keeps the original slow stream alive until a verified package wins',async()=>{
 const {v,bytes,css}=await fixture();
 vi.useFakeTimers();
 let stream!:ReadableStreamDefaultController<Uint8Array>;
 const slow=new Response(new ReadableStream<Uint8Array>({start(c){stream=c}}));
 const fetch=vi.fn(waitForAbort).mockResolvedValueOnce(slow);
 vi.stubGlobal('fetch',fetch);
 const result=getPackage(v);
 for(let i=0;i<4;i++){
  stream.enqueue(new Uint8Array(bytes,i,1));
  await vi.advanceTimersByTimeAsync(1000);
 }
 expect(fetch).toHaveBeenCalledTimes(2);
 stream.enqueue(new Uint8Array(bytes,4));stream.close();
 expect(await result).toBe(css);
 expect(fetch.mock.calls[1][1].signal!.aborted).toBe(true);
});
it('retries invalid bytes without installing them, and rejects two bad downloads',async()=>{
 const {v,bytes,css}=await fixture();
 const fetch=vi.fn(async()=>new Response('bad')).mockResolvedValueOnce(new Response('bad')).mockResolvedValueOnce(new Response(bytes));
 vi.stubGlobal('fetch',fetch);
 expect(await getPackage(v)).toBe(css);
 await expect(getPackage(v)).rejects.toThrow('校验失败');
 expect(fetch).toHaveBeenCalledTimes(4);
});
