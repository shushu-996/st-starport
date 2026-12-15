import {afterEach,it,expect,vi} from 'vitest';
import {petController} from './fufuPet';
afterEach(()=>vi.useRealTimers());
function setup(){
 vi.useFakeTimers();let draft=false;
 const show=vi.fn(),c=petController(show,()=>draft),r={};
 c.start(r);return {c,r,show,type:()=>{draft=true;c.input()}};
}
it('waits for a delayed reply, including a swipe on the same floor',()=>{
 const {c,r,show}=setup(); c.end(r,false);vi.advanceTimersByTime(900);c.received(r,true);
 expect(show).toHaveBeenLastCalledWith('happy');vi.advanceTimersByTime(1600);expect(show).toHaveBeenLastCalledWith('idle');
});
it('does not fail after stop or chat change',()=>{
 const {c,r,show}=setup();c.end(r,true);c.cancel();vi.runAllTimers();expect(show).not.toHaveBeenCalledWith('fail');
});
it('shows failure for three seconds and recovers',()=>{
 const {c,r,show}=setup();c.end(r,false);vi.advanceTimersByTime(1200+2999);expect(show).toHaveBeenLastCalledWith('fail');
 vi.advanceTimersByTime(1);expect(show).toHaveBeenLastCalledWith('idle');
});
it('typing interrupts failure, even with a late response',()=>{
 const {c,r,show,type}=setup();c.end(r,true);vi.advanceTimersByTime(250);type();c.received(r,true);vi.runAllTimers();expect(show).toHaveBeenLastCalledWith('typing');
});
it('a retry supersedes the previous round and unload releases timers',()=>{
 const {c,r,show}=setup();c.end(r,true);c.start({});c.received(r,true);vi.runAllTimers();expect(show).toHaveBeenLastCalledWith('wait');c.dispose();expect(vi.getTimerCount()).toBe(0);
});
