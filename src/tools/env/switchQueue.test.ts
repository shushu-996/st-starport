import { expect, it, vi } from 'vitest';
import { setCardItem, migrateGlobalModel } from './setup';
import { autoApplyOnSwitch, afterSwitches } from './autoapply';

const room = { characterId: 0, characters: ['A', 'B'].map(avatar => ({ avatar, name: avatar })) };
const state = { profiles: {}, globalModel: undefined as { model: string } | undefined };
let live = { model: 'global', preset: 'global' };
let waitForHost: Promise<void>;
let started: () => void;

vi.mock('../../st/st', () => ({
  settings: () => state, ctx: () => room, currentCharacter: () => room.characters[room.characterId],
  loaded: {}, saveSettings: vi.fn(), charaFileName: (name: string) => name,
}));
vi.mock('../../st/store', () => ({}));
vi.mock('../../st/worldInfoGlobal', () => ({ readGlobalWorldNames: () => [] }));
vi.mock('../model', () => ({
  modelsApply: () => true, presetBindsConnection: () => false, currentModel: () => ({ model: live.model }),
  sameModel: (a: {model: string}, b: {model: string}) => a?.model === b?.model,
  withoutModelGuard: (fn: () => Promise<boolean>) => fn(),
  setModel: async (m: {model: string}) => { started(); await waitForHost; live.model = m.model; return true; },
}));
vi.mock('../cards/cards', () => ({
  archiveVersion: { value: 0 }, currentPresetName: () => live.preset, presetApi: () => 'api',
  presetNames: () => ['A', 'global'], cardInfo: () => ({ world: {} }),
  installedExtensions: () => [], requiredExtensions: () => [],
  switchPreset: async (n: string) => { started(); await waitForHost; live.preset = n; return true; },
}));
vi.mock('./env', () => ({ refreshEnv: vi.fn() }));
vi.mock('../scripts/notice', () => ({}));
vi.mock('../ecosystem', () => ({}));
vi.mock('../illust/engine', () => ({}));
vi.mock('../tts/engine', () => ({}));
vi.mock('../sources', () => ({}));
vi.mock('../../shell/drawers', () => ({}));
vi.mock('../../shell/nativeMode', () => ({}));
vi.mock('../../ui/views', () => ({}));

for (const key of ['model', 'preset'] as const) {
  for (const slow of [false, true]) it(`还原本卡 ${key}，切卡时操作仍在进行 = ${slow}`, async () => {
    state.profiles = {};
    live = { model: 'global', preset: 'global' };
    let finish!: () => void;
    waitForHost = new Promise<void>(resolve => { finish = resolve; });
    const inFlight = new Promise<void>(resolve => { started = resolve; });
    room.characterId = 0;
    await autoApplyOnSwitch(vi.fn());
    const change = setCardItem('A', 'A', key, key === 'model' ? { model: 'A' } : 'A');
    await inFlight;
    if (!slow) { finish(); await change; }
    room.characterId = 1;
    const switched = autoApplyOnSwitch(vi.fn());
    await new Promise(resolve => setTimeout(resolve, 0));
    finish();
    await Promise.all([change, switched]);
    expect(live[key]).toBe('global');
  });
}

it('启动迁移在切卡队列内完成，不重复入队', async () => {
  state.globalModel = { model: 'legacy' };
  started = vi.fn();
  waitForHost = Promise.resolve();
  await afterSwitches(migrateGlobalModel);
  expect(live.model).toBe('legacy');
});
