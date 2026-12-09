/**
 * 第三方酒馆主题（如 Celestial Macaron、Cappuccino、Azure 等）的自动强调色派生。
 * 从主题的对白、正文、下划线、斜体四组色彩中提取最具代表性的有彩色相，
 * 并归一化饱和度与明度，使其在深/浅底面上清晰可读，且在主按钮白字（#fff）下保持足够对比度。
 */

export interface ThemeAccentVars {
  quote?: string;
  body?: string;
  underline?: string;
  em?: string;
}

export type RgbTuple = readonly [number, number, number];

/** 解析常见 rgb() / rgba() / #hex 字符串，返回 [r, g, b, a]（0–255, a: 0–1）。 */
export function parseThemeColorRgba(css?: string): [number, number, number, number] | null {
  if (!css || typeof css !== 'string') return null;
  const s = css.trim();
  if (!s) return null;
  const m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [clampByte(+m[1]), clampByte(+m[2]), clampByte(+m[3]), clamp01(a)];
  }
  const h = s.match(/^#([\da-f]{3,8})$/i)?.[1];
  if (h && (h.length === 3 || h.length === 4 || h.length === 6 || h.length === 8)) {
    const f = h.length <= 4 ? h.split('').map((x) => x + x).join('') : h;
    return [
      parseInt(f.slice(0, 2), 16),
      parseInt(f.slice(2, 4), 16),
      parseInt(f.slice(4, 6), 16),
      f.length === 8 ? clamp01(parseInt(f.slice(6, 8), 16) / 255) : 1,
    ];
  }
  return null;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(1, Math.max(0, n));
}

function clampByte(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(255, Math.max(0, n));
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s <= 0) {
    const v = Math.round(clamp01(l) * 255);
    return [v, v, v];
  }
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0, g1 = 0, b1 = 0;
  if (hp < 1) [r1, g1, b1] = [c, x, 0];
  else if (hp < 2) [r1, g1, b1] = [x, c, 0];
  else if (hp < 3) [r1, g1, b1] = [0, c, x];
  else if (hp < 4) [r1, g1, b1] = [0, x, c];
  else if (hp < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const m = l - c / 2;
  return [
    Math.round(clamp01(r1 + m) * 255),
    Math.round(clamp01(g1 + m) * 255),
    Math.round(clamp01(b1 + m) * 255),
  ];
}

function toHex([r, g, b]: RgbTuple): string {
  return `#${[r, g, b].map((v) => clampByte(Math.round(v)).toString(16).padStart(2, '0')).join('')}`;
}

function relLuminance([r, g, b]: RgbTuple): number {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function wcagContrast(a: RgbTuple, b: RgbTuple): number {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  return la >= lb ? (la + 0.05) / (lb + 0.05) : (lb + 0.05) / (la + 0.05);
}

/**
 * 从酒馆当前主题色板派生和谐强调色（#rrggbb）。
 * 若当前主题为纯黑白灰无彩色（四项色度均 < 22），返回 null 以便回退默认星蓝。
 */
export function deriveThemeAccent(
  vars: ThemeAccentVars,
  bgRgb: RgbTuple,
  isLightSurface: boolean,
  fallbackParse?: (css: string) => [number, number, number, number] | null,
): string | null {
  const candidates = [vars.quote, vars.body, vars.underline, vars.em];
  let picked: [number, number, number] | null = null;
  for (const raw of candidates) {
    if (!raw || !raw.trim()) continue;
    const rgba = parseThemeColorRgba(raw) ?? fallbackParse?.(raw) ?? null;
    if (!rgba || rgba[3] < 0.25) continue;
    const chroma = Math.max(rgba[0], rgba[1], rgba[2]) - Math.min(rgba[0], rgba[1], rgba[2]);
    if (chroma >= 22) {
      picked = [rgba[0], rgba[1], rgba[2]];
      break;
    }
  }
  if (!picked) return null;

  const [h, s, l] = rgbToHsl(picked[0], picked[1], picked[2]);
  if (isLightSurface) {
    const sNorm = clamp(s, 0.45, 0.80);
    let lNorm = clamp(l, 0.36, 0.46);
    while (lNorm > 0.26 && wcagContrast(hslToRgb(h, sNorm, lNorm), bgRgb) < 3.5) {
      lNorm = Math.round((lNorm - 0.02) * 100) / 100;
    }
    return toHex(hslToRgb(h, sNorm, lNorm));
  }

  const sNorm = clamp(s, 0.42, 0.78);
  let lNorm = clamp(l, 0.52, 0.60);
  // 兼顾深色面板底面可读性与主按钮白字（#fff）对比度
  while (lNorm > 0.46 && wcagContrast(hslToRgb(h, sNorm, lNorm), [255, 255, 255]) < 3.0) {
    lNorm = Math.round((lNorm - 0.02) * 100) / 100;
  }
  while (lNorm < 0.68 && wcagContrast(hslToRgb(h, sNorm, lNorm), bgRgb) < 3.4) {
    lNorm = Math.round((lNorm + 0.02) * 100) / 100;
  }
  return toHex(hslToRgb(h, sNorm, lNorm));
}
