import { expect, it, vi } from 'vitest';
import { setCardItem, migrateGlobalModel, globalValue, profileOf, setGlobal, setGlobalModel } from './setup';
import { autoApplyOnSwitch, afterSwitches } from './autoapply';

const room = { characterId: 0, characters: ['A', 'B'].map(avatar => ({ avatar, name: avatar })) };
const state = { profiles: {}, globalModel: undefined as { model: string } | undefined };
let live = { model: 'global', preset: 'global' };
let waitForHost: Promise<void>;
let started: () => void;
let presetChangesModel = false;

vi.mock('../../st/st', () => ({
  settings: () => state, peekSettings: () => state, ctx: () => room, currentCharacter: () => room.characters[room.characterId],
  loaded: {}, saveSettings: vi.fn(), charaFileName: (name: string) => name,
}));
vi.mock('../../st/store', () => ({ markDeleted: vi.fn() }));
vi.mock('../../st/worldInfoGlobal', () => ({ readGlobalWorldNames: () => [] }));
vi.mock('../model', () => ({
  modelsApply: () => true, presetBindsConnection: () => false, currentModel: () => ({ model: live.model }),
  sameModel: (a: {model: string}, b: {model: string}) => a?.model === b?.model,
  withoutModelGuard: (fn: () => Promise<boolean>) => fn(),
  setModel: async (m: {model: string}) => { started(); await waitForHost; live.model = m.model; return true; },
}));
vi.mock('../cards/cards', () => ({
  archiveVersion: { value: 0 }, currentPresetName: () => live.preset, presetApi: () => 'api',
  presetNames: () => ['A', 'global', 'next'], cardInfo: () => ({ world: {} }),
  installedExtensions: () => [], requiredExtensions: () => [],
  switchPreset: async (n: string) => { started(); await waitForHost; live.preset = n; if (presetChangesModel) live.model = 'native'; return true; },
}));
vi.mock('./env', () => ({ refreshEnv: vi.fn() }));
vi.mock('../scripts/notice', () => ({}));
let station = 'original';
vi.mock('../ecosystem', () => ({
  currentApiStationId: () => station,
  switchApiStationById: async (id: string) => { station = id; return true; },
}));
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

it('全局快切不创建绑定，已有专属配置在解绑后跟随最新全局', async () => {
  room.characterId = 0;
  state.profiles = {};
  started = vi.fn();
  waitForHost = Promise.resolve();
  const model = (name: string) => ({ source: 'custom', model: name });
  await setGlobalModel(model('first'));
  await setGlobal('apiStation', 'first');
  expect([live.model, station]).toEqual(['first', 'first']);
  expect(profileOf('A')?.model).toBeUndefined();
  expect(profileOf('A')?.apiStation).toBeUndefined();

  await setCardItem('A', 'A', 'model', model('private'));
  await setCardItem('A', 'A', 'apiStation', 'private');
  await setGlobalModel(model('next'));
  await setGlobal('apiStation', 'next');
  expect([live.model, station]).toEqual(['private', 'private']);
  expect(globalValue('model')).toEqual(model('next'));
  expect(globalValue('apiStation')).toBe('next');
  await setCardItem('A', 'A', 'apiStation', null);
  await setCardItem('A', 'A', 'model', null);
  expect([live.model, station]).toEqual(['next', 'next']);
});

it('切换全局预设不写本卡，解绑后使用最新全局预设', async () => {
  room.characterId = 0;
  state.profiles = {};
  started = vi.fn();
  waitForHost = Promise.resolve();
  await setGlobal('preset', 'global');
  expect(live.preset).toBe('global');
  expect(profileOf('A')?.preset).toBeUndefined();
  await setCardItem('A', 'A', 'preset', 'A');
  await setGlobal('preset', 'next');
  expect(live.preset).toBe('A');
  expect(profileOf('A')?.preset?.name).toBe('A');
  expect(globalValue('preset')).toBe('next');
  await setCardItem('A', 'A', 'preset', null);
  expect(live.preset).toBe('next');
  expect(profileOf('A')?.preset).toBeUndefined();
});

it('全局预设连带换模型时保留本卡专属模型和全局原值', async () => {
  room.characterId = 0;
  state.profiles = {};
  started = vi.fn();
  waitForHost = Promise.resolve();
  live = { preset: 'global', model: 'original' };
  await setCardItem('A', 'A', 'model', { source: 'custom', model: 'private' });
  presetChangesModel = true;
  try { await setGlobal('preset', 'next'); } finally { presetChangesModel = false; }
  expect(live).toEqual({ preset: 'next', model: 'private' });
  await setCardItem('A', 'A', 'model', null);
  expect(live.model).toBe('original');
});
