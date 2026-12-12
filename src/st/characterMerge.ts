/** Luker 只接受规范的卡片内容字段。avatar 用于定位，chat 是宿主保存的会话指针。 */
export function characterMergeBody(
  avatar: string,
  data: Record<string, unknown>,
  legacy: Record<string, unknown>,
  chat?: string,
): string {
  const luker = Boolean((globalThis as { Luker?: unknown }).Luker)
    || (typeof document !== 'undefined' && !!document.getElementById('luker_update_controls'));
  return JSON.stringify({ avatar, chat, ...(luker ? {} : legacy), data });
}
