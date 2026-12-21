import type { StylePreset } from '../st/st';
import type { StyleShortcuts } from './styleShortcuts';

export type StyleGroup = { name: string; ids: string[] };
export const styleOrders = { original: '默认顺序', newest: '最近添加', oldest: '最早添加', recent: '最近使用', name: '名称顺序', favorite: '收藏优先' };
export type StyleOrder = keyof typeof styleOrders;

// 读取画风包的版本标签。画师串、标题和当前生图设置都不能说明原配方用了什么模型。
const modelTag = /^NAI (V\d+(?:\.\d+)?)$/i;

export function styleTopicTags(style: StylePreset) {
  return (style.tags ?? []).filter(tag => !modelTag.test(tag.trim()));
}

export function styleModelVersion(style: StylePreset): string {
  for (const tag of style.tags ?? []) {
    const match = modelTag.exec(tag.trim());
    if (match) return match[1].toUpperCase();
  }
  return '';
}

export function styleModelChoices(styles: StylePreset[]) {
  const versions = new Set(styles.map(styleModelVersion));
  const unknown = versions.delete('');
  if (!versions.size) return [];
  const choices: [string, string][] = [['', '全版本']];
  for (const v of [...versions].sort((a,b) => b.localeCompare(a, 'en', { numeric: true }))) choices.push([v, v]);
  if (unknown) choices.push(['-', '未标注']);
  return choices;
}

export function sortStyles(items: StylePreset[], prefs: StyleShortcuts) {
  const order = prefs.order;
  if (!order || order === 'original') return items;
  const sorted = items.slice();
  if (order === 'name') return sorted.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}));
  if (order === 'newest' || order === 'oldest') {
    // 内置与早期画风沿用原有入库顺序，同批导入按库内顺序区分先后。
    sorted.sort((a,b) => (a.addedAt ?? 0) - (b.addedAt ?? 0));
    return order === 'newest' ? sorted.reverse() : sorted;
  }
  const rank = new Map((order === 'recent' ? prefs.recent : prefs.favorites).map((id,i) => [id,i]));
  return sorted.sort((a,b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size));
}

export function styleMembership(groups: StyleGroup[]) {
  return new Map(groups.flatMap(g => g.ids.map(id => [id, g.name] as const)));
}

// 只维护画风 ID，内置画风和其他后端暂时不可见的画风也能保留归属。空组留给用户管理。
export function moveStyles(groups: StyleGroup[], moves: Map<string,string>) {
  const result = new Map(groups.map(g => [g.name, g.ids.filter(id => !moves.has(id))]));
  for (const [id, name] of moves) {
    if (!name) continue;
    if (!result.has(name)) result.set(name, []);
    result.get(name)!.push(id);
  }
  return Array.from(result, ([name, ids]) => ({name, ids}));
}

const genres: [RegExp,string][] = [
  [/水彩|watercolou?r/i,'水彩'], [/水墨|国风|古风|ink wash/i,'国风水墨'],
  [/厚涂|painterly|oil painting/i,'厚涂'], [/平涂|赛璐璐|cel[ _-]?shad/i,'赛璐璐'],
  [/像素|pixel art/i,'像素'], [/素描|线稿|sketch|line[ _]?art/i,'素描线稿'],
  [/韩漫|webtoon/i,'韩漫'], [/漫画|manga|comic/i,'漫画'], [/写实|摄影|photoreal/i,'写实'],
  [/插画|轻小说|illustration/i,'插画'],
];

export function suggestStyleGroup(p: StylePreset) {
  const tag = p.tags?.find(t => t.trim())?.trim();
  const prefix = p.name.trim().match(/^(?:【([^】]+)】|\[([^\]]+)\])/);
  if (tag || prefix) return tag || (prefix?.[1] || prefix?.[2] || '').trim();
  for (const text of [p.name, p.descZh, p.prefixTags, p.suffixTags]) {
    const hit = text && genres.find(([pattern]) => pattern.test(text));
    if (hit) return hit[1];
  }
  return '';
}

export function proposeStyleGroups(items: StylePreset[], groups: StyleGroup[]) {
  const existing = styleMembership(groups);
  const moves = new Map<string,string>();
  for (const p of items) {
    if (existing.has(p.id)) continue;
    const name = suggestStyleGroup(p);
    if (name) moves.set(p.id, name);
  }
  return moves;
}
