/** A compact text excerpt only. Never evaluate macros or mount persona HTML to render a list row. */
export function wardrobeBioSnippet(description: string): string {
  const text = description.slice(0, 4096)
    .replace(/<!--[^]*?(?:-->|$)|<(script|style)\b[^>]*>[^]*?(?:<\/\1\s*>|$)/gi, ' ')
    .replace(/<\/?[\p{L}_][^<>]*>/gu, ' ')
    .replace(/!?\[([^\]\n]*)\]\([^()\n]*\)/g, '$1')
    .replace(/^[\t ]*(?:#{1,6}|[-*>])\s+|\*\*|__|~~|`/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  const chars = Array.from(text);
  return chars.length > 64 ? chars.slice(0, 64).join('') + '…' : text;
}
