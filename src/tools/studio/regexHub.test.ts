import { afterEach, describe, expect, it, vi } from 'vitest';
import { loaded } from '../../st/st';
import { presetsWithRegexCounts } from '../cards/cards';
import { presetsWithScripts } from '../scripts/th';
import { importedRegexes, loadPresetRegexes, saveRegexBatch, loadAllScopedRegexes, readGlobalRegexGroups, setRegexGroupsBatch, suggestRegexGroup } from './regexHub';

function host(context: object, getTavernRegexes: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('window', { SillyTavern: { getContext: () => context }, TavernHelper: { getTavernRegexes } });
}

afterEach(() => {
  delete loaded.regexEngine;
  vi.unstubAllGlobals();
});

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

  it('stores global regex groups in server extensionSettings and ignores non-global group tags', async () => {
    const extensionSettings: Record<string, unknown> = {
      regex: [{ id: 'g1', scriptName: 'Rule 1' }],
      starmap_tools: { regexGroups: {} },
    };
    const saveSettingsDebounced = vi.fn();
    host({
      extensionSettings,
      saveSettingsDebounced,
      chatCompletionSettings: { extensions: { regex_scripts: [{ id: 'g1', scriptName: 'Preset Same Id' }] } },
    }, vi.fn());

    setRegexGroupsBatch([{ id: 'g1', group: '隐藏思考' }]);
    expect(readGlobalRegexGroups()).toEqual({ g1: '隐藏思考' });
    expect(saveSettingsDebounced).toHaveBeenCalled();

    const loaded = await loadAllScopedRegexes();
    expect(loaded.find((x) => x.scope === 'global')?.group).toBe('隐藏思考');
    expect(loaded.find((x) => x.scope === 'preset')?.group).toBe('');
  });

  it('suggests sensible local groups without overwriting existing ones', () => {
    expect(suggestRegexGroup({ name: '隐藏模型思维 think', findRegex: '', replaceString: '' })).toBe('隐藏思考');
    expect(suggestRegexGroup({ name: '【文风】句末标点', findRegex: '', replaceString: '' })).toBe('文风');
    expect(suggestRegexGroup({ name: 'MVU 流式更新', findRegex: '', replaceString: '' })).toBe('变量脚本');
    expect(suggestRegexGroup({ name: '删除-选项残留', findRegex: '', replaceString: '' })).toBe('排版清理');
  });
});

it('persists each selected scope once and refreshes the native list only after all writes', async () => {
  const calls: string[] = [];
  const context = {
    extensionSettings: {}, saveSettingsDebounced: vi.fn(),
    characterId: 0, characters: [{ avatar: 'test.png' }],
    loadRegexScripts: () => calls.push('refresh'),
  };
  vi.stubGlobal('window', {
    SillyTavern: { getContext: () => context },
    TavernHelper: { replaceTavernRegexes: async (_: unknown, opts: {type: string}) => calls.push(opts.type) },
  });
  expect(await saveRegexBatch(['preset', 'character', 'preset'], [], () => false)).toBe(true);
  expect(calls).toEqual(['preset', 'character', 'refresh']);
});

describe('regex destinations', () => {
  it.each([undefined, { GLOBAL: 10, SCOPED: 22, PRESET: 33 }])('keeps card rules separate from preset rules (%j)', async SCRIPT_TYPES => {
    const writes = vi.fn();
    loaded.regexEngine = { SCRIPT_TYPES, saveScriptsByType: writes };
    const preset = { id: 'shared', scriptName: '预设', findRegex: 'a', placement: [1], minDepth: 5, promptOnly: true };
    const character = { ...preset, scriptName: '角色卡' };
    host({ characterId: 0, characters: [{ avatar: 'a.png', data: { extensions: { regex_scripts: [character] } } }],
      chatCompletionSettings: { extensions: { regex_scripts: [preset] } },
      extensionSettings: { regex: [] }, saveSettingsDebounced: vi.fn() }, vi.fn());
    const rows = (await loadAllScopedRegexes()).map(x => ({ ...x, enabled: false }));
    expect(await saveRegexBatch(['preset', 'character'], rows, () => false)).toBe(true);
    expect(writes).toHaveBeenNthCalledWith(1, [expect.objectContaining({ ...preset, disabled: true })], SCRIPT_TYPES?.PRESET ?? 2);
    expect(writes).toHaveBeenNthCalledWith(2, [expect.objectContaining({ ...character, disabled: true })], SCRIPT_TYPES?.SCOPED ?? 1);
  });

  it('does not copy the old preset into a newly selected preset after an async save', async () => {
    const next = { extensions: { regex_scripts: [{ id: 'next' }] } };
    const context = { extensionSettings: {}, chatCompletionSettings: { extensions: { regex_scripts: [{ id: 'first' }] } }, saveSettingsDebounced: vi.fn() };
    host(context, vi.fn());
    loaded.regexEngine = { saveScriptsByType: async () => { context.chatCompletionSettings = next; } };
    const added = importedRegexes([{ id: 'same', scriptName: 'A', findRegex: 'test', placement: [1], minDepth: 5 }], 'preset');
    expect(added[0].id).not.toBe('same');
    expect(added[0].enabled).toBe(false);
    expect(await saveRegexBatch(['preset'], added, () => false)).toBe(true);
    expect(next.extensions.regex_scripts).toEqual([{ id: 'next' }]);
  });

  it('avoids synchronous lazy slot reads on both tabs and hydrates only the requested preset', async () => {
    const presets: unknown[] = [];
    const sync = vi.fn(() => { throw new Error('sync XHR'); });
    for (let i = 0; i < 100; i++) Object.defineProperty(presets, i, { get: sync });
    const pm = {
      getSelectedPresetName: () => 'p0',
      getPresetListRaw: () => ({ presets, preset_names: Array.from({ length: 100 }, (_, i) => 'p' + i), settings: { extensions: {} } }),
      ensurePresetHydrated: vi.fn().mockResolvedValueOnce({}).mockResolvedValueOnce(null),
      readPresetExtensionField: vi.fn(() => [{ id: 'ok', scriptName: 'ok', findRegex: 'x' }]),
    };
    host({ getPresetManager: () => pm, extensionSettings: {} }, vi.fn());
    expect(presetsWithRegexCounts()[1]).toEqual({ p: 'p1', n: null });
    expect(presetsWithScripts()[1].count).toBeNull();
    expect(sync).not.toHaveBeenCalled();
    expect(pm.ensurePresetHydrated).not.toHaveBeenCalled();
    expect((await loadPresetRegexes('p12'))[0].id).toBe('ok');
    expect(pm.ensurePresetHydrated).toHaveBeenCalledWith('p12');
    await expect(loadPresetRegexes('p13')).rejects.toThrow();
    expect(pm.readPresetExtensionField).toHaveBeenCalledTimes(1);
  });
});
