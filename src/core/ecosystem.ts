/**
 * 全工具箱生态联动纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 人设衣柜 (`st-persona-wardrobe`) 两级嵌套分组（`大类/子分组`）解析与游玩时长格式化；
 * 2. 柏宝书 (`ST-BaiBai-Book`) 五档内心好感 / 外在态度文案映射与快照摘要提取；
 * 3. 角色卡专属「生图画风/方案」与「衣柜状态快照」键值编解码。
 */

export interface WardrobeFolderNode {
  topCategory: string;
  fullNames: string[];
}

/** 解析衣柜 `groups` 字符串列表，聚合为「一级分类 -> 完整组名列表」 */
export function groupWardrobeFolders(rawGroups: unknown): WardrobeFolderNode[] {
  if (!Array.isArray(rawGroups)) return [];
  const map = new Map<string, string[]>();
  for (const item of rawGroups) {
    const g = String(item ?? '').trim();
    if (!g) continue;
    const slash = g.indexOf('/');
    const top = slash > 0 ? g.slice(0, slash).trim() : g;
    const list = map.get(top) ?? [];
    if (!list.includes(g)) list.push(g);
    map.set(top, list);
  }
  return [...map.entries()].map(([topCategory, fullNames]) => ({ topCategory, fullNames }));
}

/** 格式化衣柜统计的游玩毫秒数为易读时长 */
export function formatPlayDuration(ms: unknown): string {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return '';
  const totalMin = Math.floor(n / 60000);
  if (totalMin < 1) return '<1分钟';
  if (totalMin < 60) return `${totalMin}分钟`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h}小时${m}分` : `${h}小时`;
}

export const INNER_AFFINITY_LABELS: Record<number, { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' }> = {
  [-2]: { text: '强烈反感', tone: 'bad' },
  [-1]: { text: '心存抵触', tone: 'bad' },
  [0]: { text: '无明显好恶', tone: 'dim' },
  [1]: { text: '颇有好感', tone: 'ok' },
  [2]: { text: '感情深厚', tone: 'accent' },
};

export const OUTER_AFFINITY_LABELS: Record<number, { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' }> = {
  [-2]: { text: '明显敌对', tone: 'bad' },
  [-1]: { text: '冷淡疏远', tone: 'dim' },
  [0]: { text: '态度平淡', tone: 'dim' },
  [1]: { text: '友善亲近', tone: 'ok' },
  [2]: { text: '热情主动', tone: 'accent' },
};

export function describeNpcAffinity(
  kind: 'inner' | 'outer',
  level: unknown,
): { text: string; tone: 'bad' | 'dim' | 'ok' | 'accent' } | null {
  if (level === null || level === undefined || level === '') return null;
  const n = Number(level);
  if (!Number.isFinite(n)) return null;
  const tbl = kind === 'inner' ? INNER_AFFINITY_LABELS : OUTER_AFFINITY_LABELS;
  return tbl[n] ?? null;
}

export type CardIllustTarget =
  | { kind: 'style'; id: string }
  | { kind: 'plan'; id: string }
  | { kind: 'gpt'; id: string };

export function encodeCardIllustTarget(target: CardIllustTarget): string {
  return `${target.kind}:${target.id}`;
}

export function decodeCardIllustTarget(raw: unknown): CardIllustTarget | null {
  const s = String(raw ?? '').trim();
  if (s.startsWith('gpt:') && s.slice(4)) return { kind: 'gpt', id: s.slice(4) };
  if (s.startsWith('style:') && s.slice(6)) return { kind: 'style', id: s.slice(6) };
  if (s.startsWith('plan:') && s.slice(5)) return { kind: 'plan', id: s.slice(5) };
  return null;
}

export function encodeWardrobeSnapKey(avatarId: string, presetId: string): string {
  return `${avatarId}::${presetId}`;
}

export function decodeWardrobeSnapKey(raw: unknown): { avatarId: string; presetId: string } | null {
  const s = String(raw ?? '').trim();
  const idx = s.indexOf('::');
  if (idx <= 0 || idx + 2 >= s.length) return null;
  return { avatarId: s.slice(0, idx), presetId: s.slice(idx + 2) };
}

// ------------------------------------------------ 龙血玄黄·数据库 (AlbusKen/shujuku · AutoCardUpdaterAPI) 纯解析逻辑 ---

export interface AcuSheetTable {
  key: string;
  name: string;
  headers: string[];
  rows: string[][];
}

export interface AcuParsedNpc {
  id: string;
  name: string;
  gender: string;
  identity: string;
  relation: string;
  appearance: string;
  outfit: string;
  condition: string;
  attitude: string;
  location: string;
}

export interface AcuParsedItem {
  id: string;
  name: string;
  qty: string;
  desc: string;
  status: string;
}

export interface AcuParsedLedger {
  available: boolean;
  time: string;
  location: string;
  weather: string;
  protagonist: {
    name: string;
    gender: string;
    identity: string;
    appearance: string;
    outfit: string;
    condition: string;
  } | null;
  npcs: AcuParsedNpc[];
  items: AcuParsedItem[];
  events: string[];
  sheets: AcuSheetTable[];
}

function cleanCell(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).replace(/\s+/g, ' ').trim();
}

function isPlaceholderVal(s: string): boolean {
  if (!s) return true;
  return /^(?:-|—|无|暂无|未知|未填写|null|undefined|N\/A|none)$/i.test(s);
}

function findColIdx(headers: string[], patterns: RegExp[]): number {
  for (const re of patterns) {
    const idx = headers.findIndex((h) => re.test(h));
    if (idx >= 0) return idx;
  }
  return -1;
}

function pickCol(row: string[], idx: number): string {
  if (idx < 0 || idx >= row.length) return '';
  const v = cleanCell(row[idx]);
  return isPlaceholderVal(v) ? '' : v;
}

/**
 * 解析 `window.AutoCardUpdaterAPI.exportTableAsJson()` 返回的多表对象（支持标准二维数组表、键值双列表与自定义扩展表）。
 */
export function parseAcuTableSnapshot(rawTables: unknown): AcuParsedLedger | null {
  if (!rawTables || typeof rawTables !== 'object' || Array.isArray(rawTables)) return null;
  const obj = rawTables as Record<string, unknown>;
  const sheets: AcuSheetTable[] = [];

  for (const [key, val] of Object.entries(obj)) {
    if (key === 'mate' || !val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    if (!key.startsWith('sheet_') && !Array.isArray(rec.content)) continue;
    const name = cleanCell(rec.name ?? key);
    const rawContent = Array.isArray(rec.content) ? rec.content : [];
    if (rawContent.length === 0) continue;

    const firstRow = Array.isArray(rawContent[0])
      ? (rawContent[0] as unknown[]).map(cleanCell)
      : Array.isArray((rec.sourceData as Record<string, unknown> | undefined)?.headers)
        ? ((rec.sourceData as { headers: unknown[] }).headers).map(cleanCell)
        : [];
    if (firstRow.length === 0) continue;

    // 部分表第 0 列是内部 `row_id` 或空列头，统一定位并剔除纯空行
    const dropCol0 = /^(?:row_id|id|序号|#)$/i.test(firstRow[0]) && firstRow.length > 2;
    const headers = dropCol0 ? firstRow.slice(1) : firstRow;
    const rows: string[][] = [];
    for (let r = 1; r < rawContent.length; r++) {
      const rowArr = rawContent[r];
      if (!Array.isArray(rowArr)) continue;
      const cells = (dropCol0 ? rowArr.slice(1) : rowArr).map(cleanCell);
      if (cells.some((c) => !isPlaceholderVal(c))) {
        rows.push(cells);
      }
    }
    sheets.push({ key, name, headers, rows });
  }

  if (sheets.length === 0) return null;

  let time = '';
  let location = '';
  let weather = '';
  const protagAcc = {
    name: '',
    gender: '',
    identity: '',
    appearance: '',
    outfit: '',
    condition: '',
  };
  const npcs: AcuParsedNpc[] = [];
  const items: AcuParsedItem[] = [];
  const events: string[] = [];

  for (const sheet of sheets) {
    const sName = sheet.name;
    const { headers, rows } = sheet;
    if (rows.length === 0) continue;

    // 兼容「属性 / 值」两列纵表（如主角状态表、全局环境表）
    const isKvTwoCol =
      headers.length === 2 &&
      /^(?:属性|项目|字段|键|名称|状态项|条目|key)$/i.test(headers[0]) &&
      /^(?:值|内容|当前值|数值|说明|描述|状态|value)$/i.test(headers[1]);

    if (isKvTwoCol) {
      for (const [kRaw, vRaw] of rows) {
        const k = cleanCell(kRaw);
        const v = cleanCell(vRaw);
        if (!k || isPlaceholderVal(v)) continue;
        if (!time && /(?:时间|日期|时辰|季节|纪年)/.test(k)) time = v;
        else if (!location && /(?:地点|位置|场景|区域|所在)/.test(k)) location = v;
        else if (!weather && /(?:天气|气候|环境)/.test(k)) weather = v;
        else if (/(?:主角|玩家)?(?:姓名|名字|称呼)/.test(k) && !protagAcc.name) protagAcc.name = v;
        else if (/性别/.test(k) && !protagAcc.gender) protagAcc.gender = v;
        else if (/(?:身份|职业|境界|头衔|称号)/.test(k) && !protagAcc.identity) protagAcc.identity = v;
        else if (/(?:外貌|长相|体型|特征|形象)/.test(k) && !protagAcc.appearance) protagAcc.appearance = v;
        else if (/(?:服装|衣着|穿搭|穿着|服饰|装束)/.test(k) && !protagAcc.outfit) protagAcc.outfit = v;
        else if (/(?:状态|伤势|身体|健康|生理|情绪|心情)/.test(k) && !protagAcc.condition) {
          protagAcc.condition = protagAcc.condition ? `${protagAcc.condition}；${v}` : v;
        }
      }
      continue;
    }

    // 1. 时空 / 场景 / 全局状态表
    if (/(?:时空|场景|时间|地点|环境|世界状态|全局状态|当前局势)/.test(sName)) {
      const lastRow = rows[rows.length - 1];
      const tIdx = findColIdx(headers, [/(?:时间|日期|时辰|时代)/]);
      const lIdx = findColIdx(headers, [/(?:地点|位置|场景|区域|所在)/]);
      const wIdx = findColIdx(headers, [/(?:天气|气候|氛围|环境)/]);
      if (!time) time = pickCol(lastRow, tIdx);
      if (!location) location = pickCol(lastRow, lIdx);
      if (!weather) weather = pickCol(lastRow, wIdx);
    }

    // 2. 主角 / 玩家表
    if (/(?:主角|玩家|user|自身)/i.test(sName) && !/(?:关系|好感)/.test(sName)) {
      const row = rows[rows.length - 1];
      protagAcc.name ||= pickCol(row, findColIdx(headers, [/(?:姓名|名字|名称|称呼)/]));
      protagAcc.gender ||= pickCol(row, findColIdx(headers, [/性别/]));
      protagAcc.identity ||= pickCol(row, findColIdx(headers, [/(?:身份|职业|境界|称号|头衔)/]));
      protagAcc.appearance ||= pickCol(row, findColIdx(headers, [/(?:外貌|体貌|特征|长相|形象)/]));
      protagAcc.outfit ||= pickCol(row, findColIdx(headers, [/(?:服装|衣着|穿着|穿搭|服饰|装束)/]));
      protagAcc.condition ||= pickCol(row, findColIdx(headers, [/(?:状态|伤势|健康|身体|情绪|心理)/]));
      if (!location) location = pickCol(row, findColIdx(headers, [/(?:当前位置|所在地点|位置|地点)/]));
      if (!time) time = pickCol(row, findColIdx(headers, [/(?:当前时间|时间|日期)/]));
      continue;
    }

    // 3. 人物 / NPC / 角色关系表
    if (/(?:人物|角色|npc|关系|羁绊|同伴|登场|群像)/i.test(sName)) {
      const nameIdx = findColIdx(headers, [/^(?:姓名|名字|角色名|人物|名称|角色|称呼)$/ , /(?:姓名|名字|角色|人物)/]);
      if (nameIdx >= 0) {
        const genderIdx = findColIdx(headers, [/性别/]);
        const idIdx = findColIdx(headers, [/(?:身份|职业|定位|头衔|称号|阵营)/]);
        const relIdx = findColIdx(headers, [/(?:关系|羁绊|立场)/]);
        const appIdx = findColIdx(headers, [/(?:外貌|体貌|特征|长相|形象)/]);
        const outIdx = findColIdx(headers, [/(?:服装|衣着|穿着|穿搭|服饰|装束)/]);
        const condIdx = findColIdx(headers, [/(?:状态|伤势|近况|当前动作|生理|情绪|心情)/]);
        const attIdx = findColIdx(headers, [/(?:好感|态度|看法|信任|情感|心理)/]);
        const locIdx = findColIdx(headers, [/(?:位置|地点|所在|在场)/]);

        for (const row of rows) {
          const name = pickCol(row, nameIdx);
          if (!name) continue;
          npcs.push({
            id: `${sheet.key}:${name}`,
            name,
            gender: pickCol(row, genderIdx),
            identity: pickCol(row, idIdx),
            relation: pickCol(row, relIdx),
            appearance: pickCol(row, appIdx),
            outfit: pickCol(row, outIdx),
            condition: pickCol(row, condIdx),
            attitude: pickCol(row, attIdx),
            location: pickCol(row, locIdx),
          });
        }
        continue;
      }
    }

    // 4. 背包 / 物品 / 道具表
    if (/(?:物品|背包|道具|装备|行囊|资产|持有)/.test(sName)) {
      const nameIdx = findColIdx(headers, [/(?:物品|道具|装备|名称|名字)/]);
      if (nameIdx >= 0) {
        const qtyIdx = findColIdx(headers, [/(?:数量|个数|持有量|余量)/]);
        const descIdx = findColIdx(headers, [/(?:描述|说明|效果|备注|详情|作用)/]);
        const stIdx = findColIdx(headers, [/(?:状态|归属|位置|穿戴)/]);
        for (const row of rows) {
          const name = pickCol(row, nameIdx);
          if (!name) continue;
          items.push({
            id: `${sheet.key}:${name}`,
            name,
            qty: pickCol(row, qtyIdx),
            desc: pickCol(row, descIdx),
            status: pickCol(row, stIdx),
          });
        }
        continue;
      }
    }

    // 5. 纪要 / 总结 / 事件 / 任务表（提取最近 5 条关键动态）
    if (/(?:纪要|大纲|总结|事件|经历|任务|历史)/.test(sName)) {
      const sumIdx = findColIdx(headers, [/(?:内容|事件|纪要|摘要|概述|描述|详情|目标)/]);
      const timeCol = findColIdx(headers, [/(?:时间|日期|章节|阶段)/]);
      for (const row of rows.slice(-5)) {
        const body = sumIdx >= 0 ? pickCol(row, sumIdx) : row.filter((c) => !isPlaceholderVal(c)).join(' · ');
        if (!body) continue;
        const prefix = pickCol(row, timeCol);
        events.push(prefix && !body.includes(prefix) ? `[${prefix}] ${body}` : body);
      }
    }

    // 兜底：若任意表含有「当前时间 / 当前地点」列但上面还未提取到
    if (!time || !location) {
      const lastRow = rows[rows.length - 1];
      if (!time) time = pickCol(lastRow, findColIdx(headers, [/^(?:当前时间|故事时间|时间|日期)$/]));
      if (!location) location = pickCol(lastRow, findColIdx(headers, [/^(?:当前地点|当前位置|故事地点|所在地点)$/]));
    }
  }

  const hasProtag = Boolean(
    protagAcc.name || protagAcc.gender || protagAcc.identity || protagAcc.appearance || protagAcc.outfit || protagAcc.condition,
  );

  return {
    available: true,
    time,
    location,
    weather,
    protagonist: hasProtag ? protagAcc : null,
    npcs,
    items,
    events: events.slice(-5),
    sheets,
  };
}

/**
 * 将龙血数据库实时表格格式化为星绘导演提示词上下文（防止画回初始旧服装/旧场景）。
 */
export function formatAcuLiveDirectorContext(
  ledger: AcuParsedLedger | null,
  charName: string,
  userName: string,
): string {
  if (!ledger) return '';
  const lines: string[] = [];
  const sceneMeta = [ledger.time, ledger.location, ledger.weather].filter(Boolean).join(' · ');
  if (sceneMeta) {
    lines.push(`- 当前故事时间与场景（龙血数据库）：${sceneMeta}`);
  }
  const p = ledger.protagonist;
  if (p) {
    const pParts = [
      p.appearance ? `外貌: ${p.appearance}` : '',
      p.outfit ? `当前穿着: ${p.outfit}` : '',
      p.condition ? `状态: ${p.condition}` : '',
    ].filter(Boolean);
    if (pParts.length > 0) {
      lines.push(`- 玩家(${p.name || userName})实时状态：${pParts.join('；')}`);
    }
  }
  const prioritizedNpcs = [...ledger.npcs].sort((a, b) => {
    const aMain = a.name === charName || (charName && a.name.includes(charName)) ? 1 : 0;
    const bMain = b.name === charName || (charName && b.name.includes(charName)) ? 1 : 0;
    return bMain - aMain;
  });
  for (const npc of prioritizedNpcs.slice(0, 5)) {
    const nParts = [
      npc.appearance ? `外貌: ${npc.appearance}` : '',
      npc.outfit ? `当前穿着: ${npc.outfit}` : '',
      npc.condition ? `状态: ${npc.condition}` : '',
      npc.location ? `所在: ${npc.location}` : '',
    ].filter(Boolean);
    if (nParts.length > 0 && (npc.name === charName || prioritizedNpcs.length <= 4 || npc.outfit || npc.appearance)) {
      lines.push(`- 角色(${npc.name})实时状态：${nParts.join('；')}`);
    }
  }
  return lines.join('\n');
}

/**
 * 识别由「龙血玄黄·数据库 (`shujuku`)」或「柏宝书 (`ST-BaiBai-Book`)」自动维护的动态世界书条目，
 * 用于在世界书工作台打标提示并防止玩家误删实时表格/纪要快照。
 */
export function detectDynamicMemoryWorldEntry(
  commentOrTitle: unknown,
): { owner: 'acu' | 'baibai'; badge: string; tip: string } | null {
  const raw = String(commentOrTitle ?? '').trim();
  if (!raw) return null;
  const stripped = raw.replace(/^\[来自:[^\]]+\]\s*/u, '');
  const acuNorm = stripped.replace(/^ACU-\[[^\]]+\]-/, '');
  if (!acuNorm.startsWith('外部导入-')) {
    if (
      /^ACU-\[[^\]]+\]-/.test(stripped) ||
      acuNorm.startsWith('TavernDB-ACU-') ||
      acuNorm.startsWith('重要人物条目') ||
      acuNorm.startsWith('总结条目') ||
      acuNorm.startsWith('小总结条目')
    ) {
      return {
        owner: 'acu',
        badge: '⚡ 龙血动态',
        tip: '由「龙血玄黄·数据库」自动同步的实时表格/纪要条目，建议由数据库插件管理，避免误合并或误删',
      };
    }
  }
  if (/^(?:\[?柏宝书\]?|ST-BaiBai-Book|BaiBaiBook)/i.test(stripped)) {
    return {
      owner: 'baibai',
      badge: '⚡ 柏宝书动态',
      tip: '由「柏宝书」自动生成的剧情记忆条目，建议避免手动覆盖或误删',
    };
  }
  return null;
}
