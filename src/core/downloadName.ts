/**
 * 移动端（尤其是 Android DocumentsUI 文件保存器与 FAT/FUSE 文件系统）安全下载文件名清洗：
 * 1. 剥离换行、制表符与控制字符（Android SAF 遇到控制字符会直接报「无法保存文档」）；
 * 2. 过滤文件系统禁用符号与首尾句点/空格；
 * 3. 按 UTF-8 字节长度截断主文件名（默认 <= 120 字节），严防中文长分镜标题突破 Android 255 字节 NAME_MAX 导致 ENAMETOOLONG 保存失败。
 */

const KNOWN_EXT_RE = /\.(png|webp|jpe?g|gif|bmp|json|jsonl|zip|txt|md)$/i;

export function truncateUtf8ByBytes(input: string, maxBytes: number): string {
  if (!input || maxBytes <= 0) return '';
  const enc = new TextEncoder();
  if (enc.encode(input).length <= maxBytes) return input;
  let used = 0;
  let out = '';
  for (const ch of input) {
    const len = enc.encode(ch).length;
    if (used + len > maxBytes) break;
    out += ch;
    used += len;
  }
  return out;
}

export function sanitizeDownloadStem(rawName: string, fallback = 'illust', maxBytes = 120): string {
  const withoutExt = String(rawName ?? '')
    .replace(/[\x00-\x1f\x7f]+/g, ' ')
    .trim()
    .replace(KNOWN_EXT_RE, '')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s_]+|[.\s]+$/g, '');
  const truncated = truncateUtf8ByBytes(withoutExt, maxBytes).replace(/[.\s]+$/g, '');
  return truncated || fallback;
}

export function sanitizeDownloadFileName(rawName: string, defaultExt = 'png', fallbackStem = 'illust'): string {
  const cleanedRaw = String(rawName ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').trim();
  const extMatch = KNOWN_EXT_RE.exec(cleanedRaw);
  const ext = (extMatch ? extMatch[1] : defaultExt).toLowerCase().replace(/^\.+/, '') || 'png';
  const stem = sanitizeDownloadStem(cleanedRaw, fallbackStem, 120);
  return `${stem}.${ext}`;
}

export function originalImageName(url: string, title: string): string {
  const ext = /^data:image\/(png|webp|jpe?g|gif|bmp)[;,]/i.exec(url)?.[1]
    ?? /\.(png|webp|jpe?g|gif|bmp)$/i.exec(url.split(/[?#]/, 1)[0])?.[1];
  return ext ? sanitizeDownloadStem(title) + '.' + ext.toLowerCase() : sanitizeDownloadFileName(title, 'png');
}
