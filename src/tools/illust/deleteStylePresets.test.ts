import { expect, it, vi } from 'vitest';
import { BUILTIN_STYLE_PRESETS } from '../../core/illust';
import { deleteStylePresets } from './engine';

const state = vi.hoisted(() => ({
  settings: {
    stylePresets: Object.fromEntries(['a','b','c'].map(id=>[id,{id,name:id,source:'custom',boundRecipe:{vibeIds:['v']}}])),
    styleShortcuts:{favorites:['b','c'],recent:['a','b'],groups:[{name:'画风',ids:['a','b','c']}]},
    vibes:{v:{id:'v',boundStyleId:'a'}},
    illust:{activeStyleId:'a',backend:'openai',oaiPromptMode:'natural'},
  },
  mark:vi.fn(), save:vi.fn(),
}));
vi.mock('../../st/st',async original=>({...await original<object>(),settings:()=>state.settings,flushSettingsNow:state.save,saveSettings:state.save}));
vi.mock('../../st/store',async original=>({...await original<object>(),markDeleted:state.mark}));

it('批删整组后重绑尚存画风，保护内置项并只保存一次',()=>{
  const s=state.settings, builtin=BUILTIN_STYLE_PRESETS[0].id;
  s.stylePresets[builtin]={...s.stylePresets.c,id:builtin};
  expect(deleteStylePresets(['a','b','b',builtin,'unknown'])).toBe(2);
  expect(Object.keys(s.stylePresets)).toEqual(['c',builtin]);
  expect(s.styleShortcuts.favorites).toEqual(['c']);
  expect(s.styleShortcuts.recent).not.toContain('a');
  expect(s.styleShortcuts.recent).not.toContain('b');
  expect(s.styleShortcuts.groups[0].ids).toEqual(['c']);
  expect(s.vibes.v.boundStyleId).toBe('c');
  expect(s.illust.activeStyleId).toBe('gpt-cinematic-illust');
  expect(state.mark.mock.calls).toEqual([['stylePresets','a'],['stylePresets','b']]);
  expect(deleteStylePresets(['a',builtin])).toBe(0);
  expect(state.save).toHaveBeenCalledTimes(1);
});
