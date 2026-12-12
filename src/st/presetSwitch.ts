interface Manager {
  selectPreset?: (value: string) => Promise<void>;
  findPreset?: (name: string) => unknown;
  getSelectedPresetName?: () => string;
}
interface Host {
  getPresetManager?: (api: string) => Manager;
  chatCompletionSettings?: { preset_settings_openai?: string };
}

/** 按选项值切换，避免 /preset 的近似匹配。分组标题不是预设，卡内和全局可能同名。 */
export async function activateChatPreset(host: Host, name: string, application?: () => Promise<void>) {
  const pm = host.getPresetManager?.('openai');
  if (!pm?.selectPreset) throw Error('酒馆预设管理器不可用');
  const select = document.querySelector<HTMLSelectElement>('#settings_preset_openai');
  const options = Array.from(select?.options ?? []).filter(o =>
    !o.disabled && o.dataset.presetGroupHeader !== 'true' && o.textContent?.trim() === name);
  if (options.length > 1) throw Error('有同名预设，请在原生面板选择卡内或全局预设。');
  const value = select ? options[0]?.value : pm.findPreset?.(name);
  if (value == null || value === '' || value === false || value === -1) throw Error('未找到指定预设');
  await pm.selectPreset(String(value));
  await application?.();
  const live = host.chatCompletionSettings?.preset_settings_openai;
  if (pm.getSelectedPresetName?.().trim() !== name || (select && select.value !== String(value))
      || (live && live.trim() !== name && options[0]?.dataset.lukerCharBound !== '1')) {
    throw Error('酒馆未切换到所选预设，请检查原生面板。');
  }
}
