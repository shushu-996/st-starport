import {afterEach, expect, it, vi} from 'vitest';
import {hostWindow, virtualChat, hostSave} from './hostPerf';
afterEach(()=>vi.unstubAllGlobals());
it('TRT 只在实际托管聊天时避让',()=>{
  for(const managed of [false,true]){
    vi.stubGlobal('__TAURITAVERN__',{api:{chatSurface:{isManagedOwnershipRequired:()=>managed}}});
    expect(virtualChat()).toBe(managed);
    expect(hostWindow()).toBe(managed);
    expect(hostSave()).toBe(false);
  }
});
it('Astra 仅接管保存，Luker 另管窗口',()=>{
  vi.stubGlobal('__ASTRA_HOST__',{isAstraHost:true});
  expect(hostSave()).toBe(true); expect(hostWindow()).toBe(false);
  vi.stubGlobal('__ASTRA_HOST__',undefined);
  vi.stubGlobal('Luker',{});
  expect(hostSave()).toBe(true); expect(hostWindow()).toBe(true); expect(virtualChat()).toBe(false);
});
