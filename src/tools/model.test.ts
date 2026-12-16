import { afterEach, expect, it, vi } from 'vitest';
import { currentModel, setModel } from './model';

const host = vi.hoisted(() => ({
  mainApi: 'openai', chatCompletionSettings: {} as Record<string, string>, saveSettingsDebounced: vi.fn(),
}));
vi.mock('../st/st', () => ({ctx: () => host, loaded: {}, runSlash: () => { throw Error('Unexpected fuzzy selection'); }}));
vi.mock('../st/busy', () => ({track: (_: string, run: () => unknown) => run()}));
afterEach(() => vi.unstubAllGlobals());

it.each([
  ['vertexai', 'vertexai'], ['makersuite','google'], ['claude','claude'], ['openai','openai'],
])('%s accepts manual IDs absent from the host list, including after a refresh', async (source, field) => {
  host.chatCompletionSettings = {chat_completion_source:source, [field+'_model']:'old'};
  const select = {
    value:'old', options:[{value:'old'}], dispatchEvent:vi.fn(),
    add(option:{value:string}) { this.options.push(option); },
  };
  vi.stubGlobal('window',{});
  vi.stubGlobal('Option',class { constructor(public text: string, public value: string) {} });
  vi.stubGlobal('document',{querySelector:(selector:string) => selector === '#model_'+field+'_select' ? select : null});
  const m = {source, model:'new-version-xyz'};
  for (let i=0;i<2;i++) {
    expect(await setModel(m)).toBe(true);
    expect(currentModel()).toEqual(m);
    expect(select.value).toBe(m.model);
    expect(select.options.map(o=>o.value)).toEqual(['old',m.model]);
    select.options.pop();
  }
});
