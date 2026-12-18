import {afterEach,it,expect,vi} from 'vitest';
import {petController} from './paperCompanion';
afterEach(()=>vi.useRealTimers());
function setup(){
 vi.useFakeTimers();let draft=false;
 const show=vi.fn(),c=petController(show,()=>draft),r={};
 c.start(r);return {c,r,show,type:()=>{draft=true;c.input()}};
}
it('accepts a late reply without a timeout failure and stays happy until re-entry',()=>{
 const {c,r,show}=setup();c.end(r,false);vi.advanceTimersByTime(5000);
 expect(show).not.toHaveBeenCalledWith('fail');
 c.received(r);vi.advanceTimersByTime(60000);expect(show).toHaveBeenLastCalledWith('happy');
 c.input();expect(show).toHaveBeenLastCalledWith('happy');
 c.enterChat();expect(show).toHaveBeenLastCalledWith('idle');
});
it('keeps the previous mood on stop and ignores receipts from a different chat',()=>{
 const {c,r,show}=setup();c.received(r);
 const next={};c.start(next);c.end(next,true);c.cancel();vi.runAllTimers();
 expect(show).toHaveBeenLastCalledWith('happy');expect(show).not.toHaveBeenCalledWith('fail');
 c.start(r);c.enterChat();c.received(r);expect(show).toHaveBeenLastCalledWith('idle');
});
it('uses a completed stream and returns to happy after a confirmed error',()=>{
 const {c,r,show}=setup();c.end(r,false,true);vi.runAllTimers();expect(show).toHaveBeenLastCalledWith('happy');
 const next={};c.start(next);c.end(next,true);vi.advanceTimersByTime(350);
 expect(show).toHaveBeenLastCalledWith('fail');vi.advanceTimersByTime(3000);expect(show).toHaveBeenLastCalledWith('happy');
});
it('prioritises real replies and active drafts over a request error',()=>{
 const {c,r,show,type}=setup();c.end(r,true);c.received(r);vi.runAllTimers();
 expect(show).not.toHaveBeenCalledWith('fail');expect(show).toHaveBeenLastCalledWith('happy');
 type();expect(show).toHaveBeenLastCalledWith('typing');
});
it('keeps a delivered reply even if a request in that round failed',()=>{
 const {c,r,show}=setup();c.end(r,true,true);vi.runAllTimers();
 expect(show).not.toHaveBeenCalledWith('fail');expect(show).toHaveBeenLastCalledWith('happy');
});
it('a retry supersedes the previous round and unload releases timers',()=>{
 const {c,r,show}=setup();c.end(r,true);c.start({});c.received(r);vi.runAllTimers();expect(show).toHaveBeenLastCalledWith('wait');c.dispose();expect(vi.getTimerCount()).toBe(0);
});
