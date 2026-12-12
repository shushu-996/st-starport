// 龙血玄黄 v1.7+ 只公开文本代理，不能把它当成 OpenAI 站点。
type Message = { role: 'system' | 'user' | 'assistant'; content: string };
function database() {
  return (globalThis as typeof globalThis & {
    AutoCardUpdaterAPI?: { callAI?: (messages: Message[], opts: {presetName?: string}) => Promise<string | null> }
  }).AutoCardUpdaterAPI;
}

export function databaseAvailable() {
  return typeof database()?.callAI === 'function';
}

export async function requestDatabaseText(messages: Message[], preset = '') {
  const api = database();
  if (!api?.callAI) throw new Error('龙血玄黄数据库未就绪，请检查插件是否已启用');
  const presetName = preset.trim();
  const result = await api.callAI(messages, presetName ? { presetName } : {});
  if (typeof result !== 'string' || !result.trim()) throw new Error('数据库未返回文本，请检查数据库内的 API 配置与预设名称');
  return result;
}
