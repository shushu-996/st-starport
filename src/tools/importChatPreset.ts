import type { Any } from '../st/st';

// 与酒馆 openai.js 导入时提示的连接字段保持一致。
const connectionFields = [
  'reverse_proxy', 'proxy_password', 'custom_url', 'custom_include_body', 'custom_exclude_body',
  'custom_include_headers', 'vertexai_region', 'vertexai_express_project_id', 'azure_base_url',
  'azure_deployment_name', 'workers_ai_account_id',
];

export async function importChatPreset(host: Any, name: string, body: Record<string, unknown>): Promise<boolean> {
  const pm = host.getPresetManager('openai');
  const select = document.querySelector<HTMLSelectElement>('#settings_preset_openai');
  if (host.mainApi !== 'openai' || !pm || !select) throw new Error('请先在 API 设置里选择聊天补全。');
  const fields = connectionFields.filter(key => body[key]);
  if (fields.length && !confirm('预设包含连接设置（' + fields.join('、') + '）。确定保留这些设置？取消可选择移除。')) {
    if (!confirm('移除连接设置后继续导入？取消将停止导入。')) return false;
    for (const key of connectionFields) delete body[key];
  }
  const { presets, preset_names } = pm.getPresetList();
  if (Object.hasOwn(preset_names, name) && !confirm('已有预设「' + name + '」，确定覆盖？')) return false;
  await host.eventSource.emit(host.eventTypes.OAI_PRESET_IMPORT_READY, { data: body, presetName: name });
  // 酒馆原生文件导入会直接选中预设。这里只保存并同步列表，启用由导入面板决定。
  await pm.savePreset(name, body, { skipUpdate: true });
  if (Object.hasOwn(preset_names, name)) {
    presets[preset_names[name]] = body;
  } else {
    const index = presets.push(body) - 1;
    Object.defineProperty(preset_names, name, { value: index, writable: true, enumerable: true, configurable: true });
    select.add(new Option(name, String(index)));
  }
  return true;
}
