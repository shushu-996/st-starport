import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadAllScopedRegexes } from './regexHub';

function host(context: object, getTavernRegexes: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context }, TavernHelper: { getTavernRegexes } });
}

afterEach(() => vi.unstubAllGlobals());

describe('reading scoped regexes', () => {
  it('treats empty native lists as loaded without calling Tavern Helper', async () => {
    const helper = vi.fn();
    host({
      characterId: 0,
      characters: [{ data: { extensions: { regex_scripts: [] } } }],
      chatCompletionSettings: { extensions: { regex_scripts: [] } },
      extensionSettings: { regex: [] },
    }, helper);
    expect(await loadAllScopedRegexes()).toEqual([]);
    expect(helper).not.toHaveBeenCalled();
  });

  it('starts missing scope reads together and discards a helper echo of global rules', async () => {
    const globalRules = [{ id: 'g', scriptName: 'Global' }];
    let finishPreset: (rules: unknown[]) => void = () => {};
    const preset = new Promise<unknown[]>((resolve) => { finishPreset = resolve; });
    const helper = vi.fn(({ type }: { type: string }) => type === 'preset' ? preset : globalRules);
    host({ characterId: 0, characters: [{}], extensionSettings: { regex: globalRules } }, helper);

    const result = loadAllScopedRegexes();
    expect(helper.mock.calls.map(([arg]) => arg.type)).toEqual(['preset', 'character']);
    finishPreset([{ id: 'p', script_name: 'Preset', enabled: true }]);
    expect((await result).map(({ id, scope }) => [id, scope])).toEqual([['g', 'global'], ['p', 'preset']]);
  });

  it('keeps rules explicitly stored in different native scopes even if their IDs match', async () => {
    const rule = { id: 'shared', scriptName: 'Shared' };
    const helper = vi.fn();
    host({
      extensionSettings: { regex: [rule] },
      chatCompletionSettings: { extensions: { regex_scripts: [rule] } },
    }, helper);
    expect((await loadAllScopedRegexes()).map(({ scope }) => scope)).toEqual(['global', 'preset']);
    expect(helper).not.toHaveBeenCalled();
  });
});
