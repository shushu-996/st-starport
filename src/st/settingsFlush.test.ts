import { afterEach, expect, it, vi } from 'vitest';
import { flushSettingsNow, onSaveSettings } from './st';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); onSaveSettings(()=>{}); });

it('连续修改后手动保存只提交一次，额外备份不阻塞返回', async () => {
  vi.useFakeTimers();
  const host = { saveSettings:vi.fn(async()=>({ok:true})), saveSettingsDebounced:vi.fn() };
  vi.stubGlobal('window', {SillyTavern:{getContext:()=>host}});
  const schedule = vi.fn(()=>new Promise<void>(()=>{}));
  onSaveSettings(schedule);
  await flushSettingsNow();
  await flushSettingsNow();
  await flushSettingsNow('confirmed');
  await vi.advanceTimersByTimeAsync(2000);
  expect(host.saveSettings).toHaveBeenCalledOnce();
  expect(host.saveSettingsDebounced).not.toHaveBeenCalled();
  expect(schedule).toHaveBeenCalledOnce();
});

it('明确失败或推迟写入不报成功，确认后监听器异常仍算已写入', async () => {
  const saveSettings = vi.fn();
  vi.stubGlobal('window', {SillyTavern:{getContext:()=>({saveSettings})}});
  vi.stubGlobal('Luker', {});
  for (const outcome of [false, {ok:false,status:'deferred'}, undefined]) {
    saveSettings.mockResolvedValueOnce(outcome);
    await expect(flushSettingsNow('confirmed')).rejects.toThrow('未确认');
  }
  saveSettings.mockImplementationOnce(async (_count, options) => { options.onSaved(); throw Error('listener'); });
  await expect(flushSettingsNow('confirmed')).resolves.toBeUndefined();
});
