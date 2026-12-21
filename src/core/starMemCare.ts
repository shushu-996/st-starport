import type { StarMemArchive, StarMemKnowingItem } from './starmem';
import { memoryGraph } from './starMemGraph';

export interface PriorStory {
  sources?:{path:string;text:string}[];
  through: number;
  entries: { floor: number; text: string }[];
}

export function inspectMemory(archive: StarMemArchive) {
  const issues: { title: string; detail: string; tab: 'timeline'|'stage'|'threads'; query: string; keys: string[] }[] = [];
  for(const ref of memoryGraph(archive).broken) issues.push({
    title:'关系引用失效',detail:ref.name+' · #'+ref.floor+' 的来源不存在 · '+ref.id,
    tab:'timeline',query:'#'+ref.floor,keys:[ref.id],
  });
  const ids=new Set<string>();
  for(const row of archive.timeline) {
    if(ids.has(row.id)) issues.push({title:'事件编号重复',detail:'#'+row.floor+' · '+row.summary,
      tab:'timeline',query:row.summary,keys:['tl:'+row.id]});
    ids.add(row.id);
  }
  const seen = new Map<string, StarMemArchive['timeline'][number]>();
  const facts = new Map<string, StarMemKnowingItem>();
  const normalize = (s: string) => s.normalize('NFKC').replace(/[\s，。、“”！？,.!?]/g, '');
  for (const row of archive.timeline) {
    const key = normalize(row.summary);
    if (!key) continue;
    const first = seen.get(key);
    if (first) issues.push({ title: '事件内容相同', detail: `#${first.floor} 和 #${row.floor} · ${row.summary}`, tab: 'timeline', query: row.summary.slice(0, 24), keys: ['tl:'+first.id,'tl:'+row.id] });
    else seen.set(key, row);
  }
  for (const row of archive.knowing) {
    const key = normalize(row.holder) + '\n' + normalize(row.fact).replace(/不(?=是|在|会|知情)|没(?=有)/, '');
    const first = facts.get(key);
    if (first && (first.certainty !== row.certainty || normalize(first.fact) !== normalize(row.fact))) {
      issues.push({ title: '知情记录待核对', detail: `${row.holder} · #${first.floor} ${first.certainty}「${first.fact}」与 #${row.floor} ${row.certainty}「${row.fact}」`, tab: 'stage', query: row.holder, keys: ['know:'+first.id,'know:'+row.id] });
    } else if (!first) facts.set(key, row);
  }
  for (const row of archive.threads) {
    const gap = archive.lastRecordedFloor - row.updatedFloor;
    if (!row.locked && row.status === 'active' && gap >= 50) {
      issues.push({ title: '伏笔久未推进', detail: `${row.title} · 已过 ${gap} 楼，上次更新 #${row.updatedFloor}`, tab: 'threads', query: row.title, keys: ['th:'+row.id] });
    }
  }
  return issues;
}

// 输入为已规范化的独立副本。旧楼编号仅用于展示和查证，绝不进入新聊天的删楼、隐藏或补记计算。
export function continueStory(source: StarMemArchive, empty: StarMemArchive): StarMemArchive {
  const base = source.priorStory?.through ?? 0;
  const entries = [
    ...(source.priorStory?.entries ?? []),
    ...source.chapters.map(c => ({ floor: base + c.toFloor, text: `《${c.title}》${c.summary}` })),
    ...source.timeline.map(t => ({ floor: base + t.floor, text: [t.time, t.location, t.summary].filter(Boolean).join(' · ') })),
  ].sort((a,b) => a.floor - b.floor);
  empty.priorStory = { through: Math.max(base + source.lastRecordedFloor, entries.at(-1)?.floor ?? 0), entries };
  if(source.priorStory?.sources) empty.priorStory.sources=source.priorStory.sources;
  empty.stage = { ...source.stage, updatedFloor: 0 };
  empty.knowing = source.knowing.map(k => ({ ...k, floor: 0 }));
  empty.threads = source.threads.map(t => ({ ...t, startedFloor: 0, updatedFloor: 0 }));
  for (const [name, c] of Object.entries(source.characters)) {
    empty.characters[name] = { ...c, updatedFloor: 0,
      memories: c.memories.map(m => ({ ...m, floor: 0 })),
      relationshipHistory: c.relationshipHistory?.map(r => ({ ...r, floor: 0, startFloor: 0, endFloor: 0 })),
    };
  }
  return empty;
}

export function requestedQuoteFloor(input: string): number | undefined {
  if (!/原话|原文|说了什么|说的什么|台词|口令|暗号|金额|原句/.test(input)) return;
  const hit = /(?:第\s*#?\s*(\d{1,7})\s*楼|#(\d{1,7})(?!\d))/.exec(input);
  if (hit) return Number(hit[1] ?? hit[2]);
}

export const asksForHistory = (input: string) =>
  /几次|多少次|哪几回|分别是(?:什么|哪|谁|何时)|历次|逐次|每一次|还记得.{0,18}[吗么？?]/.test(input);

export function historyLimit(input: string, regular: number, enabled: boolean): number {
  return enabled && asksForHistory(input) ? Math.max(regular, Math.min(24, regular * 2)) : regular;
}

export function knowledgeSource(k: StarMemKnowingItem): string {
  if (/保密|秘密|私下|独知|仅.+知/.test(k.source) || privatePassage(k.fact)) return '私密';
  if (/听说|转述|听闻|传闻|传言|告知|据说/.test(k.source)) return '转述';
  if (/亲历|目睹|亲眼|亲耳|在场/.test(k.source)) return '亲历';
  return '';
}

export function privatePassage(text: string): boolean {
  return /内心独白|心理活动|心声|私密|秘密|仅[^，。\n]{1,18}知晓|<\/?(?:think|thought|private|secret|analysis)\b/i.test(text);
}
