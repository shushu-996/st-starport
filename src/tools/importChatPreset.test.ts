import { expect, it, vi, afterEach } from 'vitest';
import { chatPresetName, importChatPreset } from './importChatPreset';

afterEach(() => vi.unstubAllGlobals());

it.each(['取消', '覆盖', '新增', '失败'])('只保存预设时%s，不切换当前连接', async action => {
  const list = { presets: [{ old: true }], preset_names: { A: 0 } };
  const savePreset = vi.fn();
  if (action === '失败') savePreset.mockRejectedValue(new Error('保存失败'));
  const host = { mainApi: 'openai', Popup: { show: { confirm: async () => action === '取消' ? 0 : 1 } },
    getPresetManager: () => ({ getPresetList: () => list, savePreset }), eventSource: { emit: vi.fn() }, eventTypes: { OAI_PRESET_IMPORT_READY: 'ready' } };
  const add = vi.fn();
  vi.stubGlobal('document', { querySelector: () => ({ add }) });
  vi.stubGlobal('Option', class {});
  vi.stubGlobal('confirm', () => { throw new Error('不应打开浏览器确认框'); });
  const name = action === '新增' ? 'B' : 'A';
  const result = importChatPreset(host, name, { model: 'new' });
  if (action === '失败') await expect(result).rejects.toThrow('保存失败');
  else expect(await result).toBe(action !== '取消');
  if (action === '取消') expect(savePreset).not.toHaveBeenCalled();
  else expect(savePreset).toHaveBeenCalledWith(name, { model: 'new' }, { skipUpdate: true });
  expect(add).toHaveBeenCalledTimes(action === '新增' ? 1 : 0);
  expect(list.presets).toEqual(action === '新增' ? [{ old: true }, { model: 'new' }] : action === '覆盖' ? [{ model: 'new' }] : [{ old: true }]);
});

function presetFixture() {
  const list = { presets: [{ model: 'old' }], preset_names: { A: 0 } };
  const confirm = vi.fn();
  const savePreset = vi.fn();
  const emit = vi.fn();
  const select = { add: vi.fn(), isConnected: true };
  const host = { mainApi: 'openai', Popup: { show: { confirm } },
    getPresetManager: () => ({ getPresetList: () => list, savePreset }), eventSource: { emit }, eventTypes: { OAI_PRESET_IMPORT_READY: 'ready' } };
  vi.stubGlobal('document', { querySelector: () => select });
  vi.stubGlobal('Option', class {});
  const body = { model: 'new', custom_url: 'https://example.invalid', proxy_password: '测试值', custom_exclude_body: '' };
  return { host, confirm, savePreset, emit, select, body, list };
}

it.each([
  { answers: [null], applied: false },
  { answers: [0, 0], applied: false },
  { answers: [0, null], applied: false },
  { answers: [0, 1, 0], applied: false },
  { answers: [0, 1, null], applied: false },
  { answers: [1, 0], applied: false },
  { answers: [1, 1], applied: true },
  { answers: [0, 1, 1], applied: true },
])('导入依次等待连接设置、移除、覆盖的答复 $answers', async ({ answers, applied }) => {
  const { host, confirm, savePreset, emit, select, body, list } = presetFixture();
  const original = { ...body };
  for (const value of answers) confirm.mockResolvedValueOnce(value);
  expect(await importChatPreset(host, 'A', body)).toBe(applied);
  expect(confirm).toHaveBeenCalledTimes(answers.length);
  expect(JSON.stringify(confirm.mock.calls)).not.toContain('测试值');
  expect(JSON.stringify(confirm.mock.calls)).not.toContain('example.invalid');
  expect(select.add).not.toHaveBeenCalled();
  expect(emit).toHaveBeenCalledTimes(applied ? 1 : 0);
  expect(savePreset).toHaveBeenCalledTimes(applied ? 1 : 0);
  expect(body).toEqual(original);
  const target = answers[0] === 1 ? original : { model: 'new' };
  if (applied) {
    expect(emit).toHaveBeenCalledWith('ready', { data: target, presetName: 'A' });
    expect(savePreset).toHaveBeenCalledWith('A', target, { skipUpdate: true });
  }
  expect(list.presets).toEqual([applied ? target : { model: 'old' }]);
});

it('同名覆盖等到答复才继续，等待中被换掉的目标不能覆盖', async () => {
  const { host, confirm, emit, savePreset, list } = presetFixture();
  let answer!: (v: number) => void;
  confirm.mockReturnValue(new Promise<number>(resolve => { answer = resolve; }));
  const result = importChatPreset(host, 'A', { model: 'new' });
  expect(emit).not.toHaveBeenCalled();
  expect(savePreset).not.toHaveBeenCalled();
  list.presets[0] = { model: 'other' };
  answer(1);
  await expect(result).rejects.toThrow('预设已变化');
  expect(emit).not.toHaveBeenCalled();
  expect(savePreset).not.toHaveBeenCalled();
  expect(list.presets[0].model).toBe('other');
});

it('酒馆弹窗失败时不会继续移除设置或导入', async () => {
  const { host, confirm, savePreset, body, emit } = presetFixture();
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    confirm.mockRejectedValue(new Error('Popup unavailable'));
    expect(await importChatPreset(host, 'B', body)).toBe(false);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(emit).not.toHaveBeenCalled();
    expect(savePreset).not.toHaveBeenCalled();
  } finally { warn.mockRestore(); }
});

it('getContext 返回的 API 快照过期时拒绝写入', async () => {
  const { host, confirm, savePreset, emit } = presetFixture();
  let mainApi = 'openai';
  vi.stubGlobal('window', { SillyTavern: { getContext: () => ({ ...host, mainApi }) } });
  confirm.mockImplementation(async () => { mainApi = 'kobold'; return 1; });
  await expect(importChatPreset(host, 'A', {})).rejects.toThrow('连接已切换');
  expect(emit).not.toHaveBeenCalled();
  expect(savePreset).not.toHaveBeenCalled();
});

it.each(['新增', '修改'])('导入事件监听器在等待期间%s同名预设时放弃写入', async change => {
  const { host, confirm, savePreset, emit, list } = presetFixture();
  confirm.mockResolvedValue(1);
  emit.mockImplementation(async () => {
    if (change === '新增') Object.assign(list.preset_names, { B: list.presets.push({ model: 'another' }) - 1 });
    else list.presets[0].model = 'another';
  });
  await expect(importChatPreset(host, change === '新增' ? 'B' : 'A', {})).rejects.toThrow('预设已变化');
  expect(savePreset).not.toHaveBeenCalled();
});

it('酒馆会清理预设文件名，清理后的名字同样要经过覆盖确认', async () => {
  const { host, confirm, savePreset } = presetFixture();
  confirm.mockResolvedValueOnce(0).mockResolvedValueOnce(1);
  expect(await importChatPreset(host, 'A:* .', {})).toBe(false);
  expect(savePreset).not.toHaveBeenCalled();
  expect(await importChatPreset(host, 'A:* .', {})).toBe(true);
  expect(savePreset).toHaveBeenCalledWith('A', {}, { skipUpdate: true });
  expect(chatPresetName('日常叙事')).toBe('日常叙事');
  expect(chatPresetName('NUL')).toBe('');
  expect(chatPresetName('A' + '海'.repeat(100))).toBe('A' + '海'.repeat(84));
});

it('名字只有大小写不同时明确询问，并沿用确认过的现有名称', async () => {
  const { host, confirm, savePreset, emit, select, list } = presetFixture();
  const saved = vi.fn();
  confirm.mockResolvedValueOnce(0).mockResolvedValueOnce(1);
  expect(await importChatPreset(host, 'a', { model: 'new' }, saved)).toBe(false);
  expect(saved).not.toHaveBeenCalled();
  expect(savePreset).not.toHaveBeenCalled();
  expect(confirm.mock.calls[0][1]).toContain('仅大小写不同');
  expect(await importChatPreset(host, 'a', { model: 'new' }, saved)).toBe(true);
  expect(emit).toHaveBeenCalledWith('ready', { data: { model: 'new' }, presetName: 'A' });
  expect(savePreset).toHaveBeenCalledWith('A', { model: 'new' }, { skipUpdate: true });
  expect(saved).toHaveBeenCalledWith('A');
  expect(select.add).not.toHaveBeenCalled();
  expect(list.preset_names).toEqual({ A: 0 });
});

it('同名只差大小写的条目在 ready 事件期间出现，也不能静默覆盖', async () => {
  const { host, emit, list, savePreset } = presetFixture();
  emit.mockImplementation(async () => {
    Object.assign(list.preset_names, { B: list.presets.push({ model: 'other' }) - 1 });
  });
  await expect(importChatPreset(host, 'b', {})).rejects.toThrow('预设已变化');
  expect(savePreset).not.toHaveBeenCalled();
});
