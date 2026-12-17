export const vertexAccountKey = 'vertexai_service_account_json';

export function looksLikeServiceAccount(text: string): boolean {
  return /"private_key"\s*:|"type"\s*:\s*"service_account"|-----BEGIN PRIVATE KEY-----/.test(text);
}

// Never surface JSON.parse diagnostics: they can contain part of the private key.
export function validateVertexAccount(text: string) {
  let data;
  // 支持说明文字和 Markdown 围栏中的单份账号，多份拼接仍交给 JSON.parse 拒绝。
  const raw = text.trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  const json = start >= 0 && end > start && !raw.startsWith('[') ? raw.slice(start, end + 1) : raw;
  try { data = JSON.parse(json); }
  catch { throw new Error('服务账号 JSON 格式有误，请粘贴完整文件内容'); }
  if (data?.type !== 'service_account') throw new Error('请选择 Google 服务账号 JSON 文件');
  const missing = ['project_id', 'private_key', 'client_email', 'client_id']
    .filter(k => typeof data[k] !== 'string' || !data[k].trim());
  if (missing.length) throw new Error('服务账号缺少字段 ' + missing.join('、'));
  if (!/^-----BEGIN PRIVATE KEY-----[\s\S]+-----END PRIVATE KEY-----$/.test(data.private_key.trim())) {
    throw new Error('服务账号私钥格式有误，请使用原始 JSON 文件');
  }
  return JSON.stringify(data);
}
