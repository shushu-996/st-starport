import type { Capture } from './capture';

export function roundReport(cap: Capture, includeText: boolean, currentReply?: string) {
  const u = cap.usage;
  const lines = [
    cap.genType === 'preview' ? '预览 · 未发送' : '本轮请求 · 文本快照',
    '目标楼层 ' + (cap.targetFloor ?? '未知'),
    '输入 ' + (u?.input || '约 ' + cap.result.totalTokens) + ' tokens · 输出 ' + (u?.output || '未记录'),
    '等待 ' + (u?.wait ?? '未知') + ' ms · 生成 ' + (u?.write ?? '未知') + ' ms · 主请求费用 ' + (u?.cost == null ? '未知' : '$' + u.cost),
    '触发世界书条目 ' + cap.wi.length,
  ];
  if (includeText) for (const w of cap.wi) lines.push(w.book + ' / ' + w.title);
  for (const [i,m] of cap.result.messages.entries()) {
    const role = ['user','assistant','system','tool','developer','function'].includes(m.role) ? m.role : 'other';
    lines.push('[' + (i+1) + '] ' + role + ' · ' + m.category + ' · ' + m.tokens + ' tokens');
    if (includeText) lines.push(m.content);
  }
  if (includeText && currentReply && cap.genType !== 'preview')
    lines.push('当前楼层正文（可能已编辑或切换版本）', currentReply);
  return lines.join('\n')
    .replace(/https?:\/\/[^\s<>"']+/gi, '[链接已隐藏]')
    .replace(/\b(?:authorization|api[-_ ]?key|access[-_ ]?token|password|cookie|secret)["']?\s*[:=][^\r\n]*/gi, '[凭据已隐藏]')
    .replace(/\b(?:bearer\s+[\w.~-]+|sk-[\w-]+|[\w.+-]+@[\w.-]+\.\w+)\b/gi, '[已隐藏]');
}
