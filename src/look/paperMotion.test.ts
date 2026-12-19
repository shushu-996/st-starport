import {afterEach,expect,it,vi} from 'vitest';
import {thoughtClock,updateStatusText} from './paperMotion';

afterEach(()=>vi.useRealTimers());
const title=()=>({isConnected:true,textContent:''} as HTMLElement);
it('keeps one clock when a streamed heading is replaced and prefers the host duration',()=>{
 vi.useFakeTimers();
 const clock=thoughtClock(),a=title(),b=title();
 clock.update('native:1',a,'thinking');
 expect(a.textContent).toBe('思考中 · 0 秒');
 vi.advanceTimersByTime(1270);
 clock.update('native:1',b,'thinking');
 expect(b.textContent).toBe('思考中 · 1 秒');
 expect(vi.getTimerCount()).toBe(1);
 vi.advanceTimersByTime(800);
 expect(b.textContent).toBe('思考中 · 2 秒');
 clock.update('native:1',b,'done','3.2s');
 expect(b.textContent).toBe('思考了 3.2 秒');
 expect(vi.getTimerCount()).toBe(0);
});
it('measures only live thoughts and releases timers on stop, removal and switch',()=>{
 vi.useFakeTimers();
 const clock=thoughtClock(),a=title(),b=title();
 clock.update('tag:1',a,'done');
 expect(a.textContent).toBe('思考记录');
 clock.update('tag:1',a,'thinking');
 vi.advanceTimersByTime(1520);
 clock.update('tag:1',a,'done');
 clock.update('tag:1',a,'done');
 expect(a.textContent).toBe('思考了 1.5 秒');
 clock.update('tag:1',a,'thinking');
 clock.update('tag:2',b,'thinking');
 clock.update('tag:1',a,'stopped');
 expect(a.textContent).toBe('已停止');
 Object.assign(b,{isConnected:false});
 vi.advanceTimersByTime(1100);
 expect(vi.getTimerCount()).toBe(0);
 clock.update('tag:1',a,'thinking');
 clock.clear();
 expect(vi.getTimerCount()).toBe(0);
});

it('updates elapsed characters without replacing the status node or rewriting identical labels',()=>{
 const write=vi.fn();
 const text={nodeType:3,nextSibling:null,get nodeValue(){return '等待回复 · 1 秒'},set nodeValue(v:string){write(v)}};
 const node={firstChild:text} as unknown as Element;
 updateStatusText(node,'等待回复 · 1 秒');
 expect(write).not.toHaveBeenCalled();
 updateStatusText(node,'等待回复 · 2 秒');
 expect(write).toHaveBeenCalledWith('等待回复 · 2 秒');
 expect(node.textContent).toBeUndefined();
});
