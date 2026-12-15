/** Local calendar day of a chat message, never the date the chat was opened. */
export function portraitDay(value: unknown): string {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const local = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|\s*@|\s+\d+h)/);
  const date = local ? new Date(+local[1], +local[2]-1, +local[3])
    : /^\d{10,13}$/.test(raw) ? new Date(+raw * (raw.length===10 ? 1000 : 1))
    : new Date(raw.replace(/(\d)(am|pm)\b/i,'$1 $2'));
  if (!Number.isFinite(date.getTime()) || date.getFullYear()<1000) return '';
  if (local && (date.getMonth()+1!==+local[2] || date.getDate()!==+local[3])) return '';
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
}
