import { afterEach, expect, it, vi } from 'vitest';
import { activateChatPreset } from './presetSwitch';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const select = { value: '1', options: ['B', 'A'].map((textContent, i) => ({ textContent, value: String(i), dataset: {} })) };
  vi.stubGlobal('document', { querySelector: () => select });
  const menu = {
    getSelectedPresetName: () => select.options[Number(select.value)].textContent,
    selectPreset: vi.fn(async (value: string) => { select.value = value; }),
  };
  const host = { getPresetManager: () => menu, chatCompletionSettings: { preset_settings_openai: 'A' } };
  return { select, host, menu };
}
it('selects index zero and waits for application after the menu changes', async () => {
  const { host, menu } = fixture();
  await activateChatPreset(host, 'B', async () => {
    expect(menu.getSelectedPresetName()).toBe('B');
    await Promise.resolve();
    host.chatCompletionSettings.preset_settings_openai = 'B';
  });
  expect(menu.selectPreset).toHaveBeenCalledWith('0');
});
it('rejects a changed menu when generation still uses A', async () => {
  const { host } = fixture();
  await expect(activateChatPreset(host, 'B')).rejects.toThrow('未切换');
});
it('does not guess when a card preset and a global preset share a name', async () => {
  const { select, host, menu } = fixture();
  select.options.push({textContent:'B',value:'card',dataset:{lukerCharBound:'1'}});
  await expect(activateChatPreset(host, 'B')).rejects.toThrow('同名');
  expect(menu.selectPreset).not.toHaveBeenCalled();
});
it('does not match similar names', async () => {
  const { host, menu } = fixture();
  await expect(activateChatPreset(host, 'BB')).rejects.toThrow('未找到');
  expect(menu.selectPreset).not.toHaveBeenCalled();
});
