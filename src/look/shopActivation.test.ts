import {afterEach,expect,it,vi} from 'vitest';
import {shopOption,waitForShopTheme} from './shopActivation';
afterEach(()=>vi.useRealTimers());
const name='芙芙的手账 · 轻量版';
function picker(){
 const options=[{value:'原生',dataset:{themeName:'原生',themeSource:'builtin'}}];
 return {options,ownerDocument:{createElement:()=>({dataset:{}})},append:(o:typeof options[0])=>options.push(o)} as unknown as HTMLSelectElement;
}
it('adds only a verified missing user option, with source and name, once',()=>{
 const p=picker();
 expect(()=>shopOption(p,name,false)).toThrow();
 expect(()=>shopOption(p,'原生',true)).toThrow();
 const {option}=shopOption(p,name,true);
 expect(option.dataset).toEqual({themeSource:'user',themeName:name});
 expect(shopOption(p,name,true).option).toBe(option);
 expect(p.options).toHaveLength(2);
});
it('waits through an asynchronous change and stops checking when committed',async()=>{
 vi.useFakeTimers();
 const read=vi.fn().mockReturnValueOnce({name:'原生'}).mockReturnValue({name,source:'user'});
 const done=waitForShopTheme(name,read,()=>{});
 await vi.advanceTimersByTimeAsync(151);
 await done;
 expect(read).toHaveBeenCalledTimes(2);
 expect(vi.getTimerCount()).toBe(0);
});
it('does not report a rollback as a successful activation',async()=>{
 vi.useFakeTimers();
 const result=expect(waitForShopTheme(name,()=>({name:'原生'}),()=>{})).rejects.toThrow('没有确认');
 await vi.runAllTimersAsync();
 await result;
});
