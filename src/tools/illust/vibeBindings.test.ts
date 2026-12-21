import { expect, it, vi } from 'vitest';
import { bindVibeToStyleInSettings, reassignDeletedVibeStyles } from './vibeRuntime';

const data = vi.hoisted(() => ({
  vibes: { v: { id:'v', boundStyleId:'a', strength:0.4, infoExtracted:1 } },
  stylePresets: { a:{id:'a'}, b:{id:'b'} } as Record<string,{id:string;boundRecipe?:{vibeIds:string[];vibeParams:Record<string,{strength:number}>}}>,
}));
vi.mock('../../st/st', async importOriginal => ({ ...await importOriginal<object>(), settings:()=>data }));

it('旧单绑可追加第二串，独立调参并单独解绑', () => {
  bindVibeToStyleInSettings('v','b');
  expect(data.stylePresets.a.boundRecipe?.vibeIds).toEqual(['v']);
  expect(data.stylePresets.b.boundRecipe?.vibeIds).toEqual(['v']);
  data.stylePresets.a.boundRecipe!.vibeParams.v.strength = 0.8;
  expect(data.stylePresets.b.boundRecipe?.vibeParams.v.strength).toBe(0.4);
  bindVibeToStyleInSettings('v',['a']);
  expect(data.stylePresets.a.boundRecipe?.vibeParams.v.strength).toBe(0.8);
  expect(data.stylePresets.b.boundRecipe?.vibeIds).toBeUndefined();
  expect(data.vibes.v.boundStyleId).toBe('a');
  bindVibeToStyleInSettings('v',['a','b']);
  delete data.stylePresets.a;
  reassignDeletedVibeStyles(new Set(['a']));
  expect(data.vibes.v.boundStyleId).toBe('b');
  delete data.stylePresets.b;
  reassignDeletedVibeStyles(new Set(['b']));
  expect(data.vibes.v.boundStyleId).toBeUndefined();
});
