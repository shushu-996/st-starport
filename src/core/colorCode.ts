/** Reading colors are stored as opaque six-digit hex. Never silently strip alpha. */
export function parseColorCode(raw: string): string | null {
  const text = raw.normalize('NFKC').trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)?.[1].toLowerCase();
  if (hex) return '#' + (hex.length === 3 ? hex.replace(/./g, '$&$&') : hex);
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(text);
  if (!rgb) return null;
  const channels = rgb.slice(1).map(Number);
  if (channels.some(c => c > 255)) return null;
  return '#' + channels.map(c => c.toString(16).padStart(2, '0')).join('');
}

export interface Hsv { h:number; s:number; v:number }

export function hexToHsv(hex: string): Hsv {
  const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255);
  const v = Math.max(r,g,b);
  const d = v - Math.min(r,g,b);
  const sector = !d ? 0 : v === r ? (g-b)/d : v === g ? 2+(b-r)/d : 4+(r-g)/d;
  return {h:(sector*60+360)%360, s:v ? d/v : 0, v};
}

export function hsvToHex({h,s,v}: Hsv): string {
  const channel = (n:number) => {
    const k = (n+h/60)%6;
    return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0');
  };
  return '#' + channel(5) + channel(3) + channel(1);
}
