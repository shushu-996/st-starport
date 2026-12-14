export const series = {
  celestial: ['星月同港', '环绕星群', '宽幅流光'],
  letter: ['港口来信', '寄出', '回信'],
  issue: ['人物特刊', '封面', '封底'],
  vinyl: ['黑胶夜曲', '序曲', '落针时刻'],
  premiere: ['首映票根', '青豆', '红樱'],
} as const;
export type Series = keyof typeof series;
export function isSeries(mode: string): mode is Series {
  return Object.hasOwn(series, mode);
}

export const lettering = {
  stamp: ['邮票署名', 'STARPORT', 16],
  post: ['邮戳', '星 港', 6],
  mast: ['刊名', 'Nocturne', 32],
  prefix: ['期号前缀', 'N°', 4],
  label: ['唱片厂牌', 'Starport Records', 32],
  album: ['专辑名', 'Nocturne', 24],
  speed: ['转速', '33⅓', 6],
  sideA: ['白封标记', 'A', 2],
  sideB: ['黑封标记', 'B', 2],
  premiere: ['票面标题', 'PREMIÈRE', 18],
  caption: ['票下题字', 'Première', 24],
  cinema: ['影院上行', 'STARPORT', 12],
  theatre: ['影院下行', 'CINEMA', 12],
  unit: ['用量单位', 'tokens', 10],
  subtitle: ['海报副标题', 'EDITORIAL · ARCHIVE', 40],
  note: ['便签眉题', 'LOVE · Archive', 40],
  ornament: ['卡头饰线', '▾  ·  ☾  ·  ▾', 24],
} as const;
export type Labels = Record<keyof typeof lettering, string>;
export function normalizeLabels(input?: Partial<Labels>): Labels {
  const result = {} as Labels;
  for (const k of Object.keys(lettering) as (keyof Labels)[]) {
    const [, fallback, limit] = lettering[k];
    const value = input?.[k];
    result[k] = typeof value === 'string' ? Array.from(value.replace(/[\u0000-\u001f]/g, '')).slice(0,limit).join('') : fallback;
  }
  return result;
}
export const fields: Record<Series, (keyof Labels)[]> = {
  celestial: ['unit'], letter: ['stamp','post','unit'], issue: ['mast','prefix','unit'],
  vinyl: ['label','album','speed','sideA','sideB','unit'],
  premiere: ['premiere','caption','cinema','theatre','unit'],
};

export type Crop = { zoom: number; x: number; y: number };
export function crop(raw?: Partial<Crop>): Crop {
  const clamp = (n: unknown, fallback: number, min=0) =>
    typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.max(min,Math.min(min+100,n))) : fallback;
  return {zoom: clamp(raw?.zoom,100,100), x: clamp(raw?.x,50), y: clamp(raw?.y,24)};
}

// Hidden story history (is_system=true, type="") is still a normal floor.
export const portraitSelector = '.mes:not(.smallSysMes):not([type]:not([type=""])):not([hidden]):not([style*="display: none"]):not([style*="display:none"])';
export function latestTwo<T>(floors: T[]): Set<T> {
  return new Set(floors.slice(-2));
}
