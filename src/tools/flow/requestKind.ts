/** 宿主将生成类型放在请求体顶层，不扫描消息中的字符串。 */
export function isBackgroundRequest(body: RequestInit['body']): boolean {
  if (typeof body !== 'string') return false;
  // 酒馆将 type 放在首位，长聊天走这条路径，避免再解析整份提示词。
  const head = /^\s*\{\s*"type"\s*:\s*"([a-z_]+)"/i.exec(body);
  if (head) return head[1] === 'quiet' || head[1] === 'impersonate';
  try {
    const type = JSON.parse(body)?.type;
    return type === 'quiet' || type === 'impersonate';
  } catch {
    return false;
  }
}
