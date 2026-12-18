import { chooseText, type Any } from '../st/st';

// 与酒馆 openai.js 导入时提示的连接字段保持一致。
const connectionFields = [
  'reverse_proxy', 'proxy_password', 'custom_url', 'custom_include_body', 'custom_exclude_body',
  'custom_include_headers', 'vertexai_region', 'vertexai_express_project_id', 'azure_base_url',
  'azure_deployment_name', 'workers_ai_account_id',
];

// 酒馆保存前会清理文件名。查重、写入和导入后的启用必须使用同一个名字。
export function chatPresetName(raw: string): string {
  const name = raw.replace(/[\x00-\x1f\x80-\x9f\\/?<>:*|"]/g, '').replace(/[. ]+$/, '');
  if (/^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i.test(name)) return '';
  const bytes = new TextEncoder().encode(name);
  if (bytes.length <= 255) return name;
  let end = 255;
  while ((bytes[end] & 0xc0) === 0x80) end--;
  return new TextDecoder().decode(bytes.subarray(0, end)).replace(/[. ]+$/, '');
}

// 宿主可能在大小写不敏感的文件系统上。明确告诉用户将覆盖的现有名称，避免磁盘与列表分歧。
function resolvePresetName(requested: string, names: Record<string, number>) {
  if (Object.hasOwn(names, requested)) return requested;
  const folded = requested.toLowerCase();
  const matches = Object.keys(names).filter(name => name.toLowerCase() === folded);
  if (matches.length > 1) throw new Error('有多份仅大小写不同的同名预设，请重命名文件后再导入。');
  return matches[0] ?? requested;
}

export async function importChatPreset(
  host: Any, rawName: string, body: Record<string, unknown>, onSaved?: (name: string) => void,
): Promise<boolean> {
  const requested = chatPresetName(rawName);
  if (!requested) throw new Error('预设文件名不可用，请重命名后再导入。');
  const pm = host.getPresetManager('openai');
  const select = document.querySelector<HTMLSelectElement>('#settings_preset_openai');
  if (host.mainApi !== 'openai' || !pm || !select) throw new Error('请先在 API 设置里选择聊天补全。');
  const fields = connectionFields.filter(key => body[key]);
  if (fields.length) {
    const keep = await chooseText('保留预设里的连接设置？', '包含 ' + fields.join('、') + '。不保留时可以选择移除后导入。', '保留', '不保留', host);
    if (keep === null) return false;
    if (!keep) {
      if (!await chooseText('移除连接设置后继续导入？', '取消将停止导入。', '移除并导入', '取消', host)) return false;
      body = { ...body };
      for (const key of connectionFields) delete body[key];
    }
  }
  const { presets, preset_names } = pm.getPresetList();
  const name = resolvePresetName(requested, preset_names);
  const exists = Object.hasOwn(preset_names, name);
  const index = exists ? preset_names[name] : null;
  const original = exists ? presets[index] : undefined;
  const savedContents = exists ? JSON.stringify(original) : undefined;
  const checkTarget = () => {
    // getContext() 返回快照，确认后必须重新读取当前 API。
    const active = typeof window !== 'undefined' && window.SillyTavern ? window.SillyTavern.getContext() : host;
    if (active.mainApi !== 'openai' || select.isConnected === false) throw new Error('连接已切换，请重新导入。');
    const current = pm.getPresetList();
    if (current.presets !== presets || current.preset_names !== preset_names ||
        resolvePresetName(requested, current.preset_names) !== name || Object.hasOwn(current.preset_names, name) !== exists ||
        (exists && (preset_names[name] !== index || presets[index] !== original || JSON.stringify(original) !== savedContents))) {
      throw new Error('等待确认时预设已变化，请重新导入。');
    }
  };
  if (exists) {
    const message = name === requested ? '已有预设「' + name + '」，确定覆盖？'
      : '「' + requested + '」和已有的「' + name + '」仅大小写不同，可能指向同一文件。确定覆盖「' + name + '」？';
    if (!await chooseText('覆盖同名预设？', message, '覆盖', '取消', host)) return false;
  }
  checkTarget();
  await host.eventSource.emit(host.eventTypes.OAI_PRESET_IMPORT_READY, { data: body, presetName: name });
  // 异步导入监听器也可能在这段时间内新建同名预设。
  checkTarget();
  // 酒馆原生文件导入会直接选中预设。这里只保存并同步列表，启用由导入面板决定。
  await pm.savePreset(name, body, { skipUpdate: true });
  if (Object.hasOwn(preset_names, name)) {
    presets[preset_names[name]] = body;
  } else {
    const index = presets.push(body) - 1;
    Object.defineProperty(preset_names, name, { value: index, writable: true, enumerable: true, configurable: true });
    select.add(new Option(name, String(index)));
  }
  onSaved?.(name);
  return true;
}
