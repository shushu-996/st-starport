import { expect, it, vi, afterEach } from 'vitest';
import { importChatPreset } from './importChatPreset';

afterEach(() => vi.unstubAllGlobals());

it.each(['取消', '覆盖', '新增', '失败'])('只保存预设时%s，不切换当前连接', async action => {
  const list = { presets: [{ old: true }], preset_names: { A: 0 } };
  const savePreset = vi.fn();
  if (action === '失败') savePreset.mockRejectedValue(new Error('保存失败'));
  const host = { mainApi: 'openai', getPresetManager: () => ({ getPresetList: () => list, savePreset }), eventSource: { emit: vi.fn() }, eventTypes: { OAI_PRESET_IMPORT_READY: 'ready' } };
  const add = vi.fn();
  vi.stubGlobal('document', { querySelector: () => ({ add }) });
  vi.stubGlobal('Option', class {});
  vi.stubGlobal('confirm', () => action !== '取消');
  const name = action === '新增' ? 'B' : 'A';
  const result = importChatPreset(host, name, { model: 'new' });
  if (action === '失败') await expect(result).rejects.toThrow('保存失败');
  else expect(await result).toBe(action !== '取消');
  if (action === '取消') expect(savePreset).not.toHaveBeenCalled();
  else expect(savePreset).toHaveBeenCalledWith(name, { model: 'new' }, { skipUpdate: true });
  expect(add).toHaveBeenCalledTimes(action === '新增' ? 1 : 0);
  expect(list.presets).toEqual(action === '新增' ? [{ old: true }, { model: 'new' }] : action === '覆盖' ? [{ model: 'new' }] : [{ old: true }]);
});
