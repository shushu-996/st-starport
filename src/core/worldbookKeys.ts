// Keywords can themselves be slash-delimited regexes, including commas in
// quantifiers or character classes. Only a complete regex owns its commas.
export function splitWorldKeys(input: string): string[] {
  const keys: string[] = [];
  const delimiter = /[,，]/;
  for (let start = 0; start < input.length;) {
    if (delimiter.test(input[start]) || /\s/.test(input[start])) { start++; continue; }
    let end = start;
    if (input[start] === '/') {
      for (let i = start + 1; i < input.length; i++) {
        if (input[i] === '\\') { i++; continue; }
        if (input[i] !== '/') continue;
        const tail = /^[a-z]*\s*(?=[,，]|$)/i.exec(input.slice(i + 1));
        if (tail && i > start + 1) end = i + 1 + tail[0].length;
        break;
      }
    }
    while (end < input.length && !delimiter.test(input[end])) end++;
    const value = input.slice(start, end).trim();
    if (value) keys.push(value);
    start = end + 1;
  }
  return keys;
}
