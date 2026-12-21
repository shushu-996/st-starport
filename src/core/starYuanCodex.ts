import { signal } from '@preact/signals';
import { type StylePreset } from '../st/st';
import { inspectStylePresetsBackupFile, commitSelectiveStylePresetsImport, illustTick } from '../tools/illust/engine';
import { importNaiv4vibeFiles } from '../tools/illust/vibeRuntime';
import { parseNaiv4vibePayload } from '../core/vibe';

const origin = 'https://nai.graxiv.com';
// Only keep the session in this page. Neither the password nor the token goes into the Tavern sync file.
export const session = signal('');
export interface Recipe {
  id: number; title: string; coverUrl: string; samples: { coverUrl: string }[];
  imported?: boolean;
  artistString: string; positivePrompt: string; qualityPrompt: string; negativePrompt: string;
  modelShort: string; sourceChannel: string; vibeBundleUrl: string; samplePage: number; samplePages: number;
  remixOf: number | null; remixTitle: string; contributorQq: string; contributorName: string;
  votes: { likes: number; dislikes: number; mine: number };
}

/** 老版网站 ZIP 只有固定 ID。星绘收藏的副本即使改名、换 ID 也保留来源。 */
export function importedStyles(styles: StylePreset[]) {
  const index = new Map<number, StylePreset>();
  for (const style of styles) {
    const match = style.catalogRef ? /^codex:(\d+)$/.exec(style.catalogRef) : /^codex_style_(\d+)$/.exec(style.id);
    if (!match) continue;
    const id = Number(match[1]);
    const previous = index.get(id);
    if (!previous || (style.addedAt ?? 0) >= (previous.addedAt ?? 0)) index.set(id, style);
  }
  return index;
}

export async function request(path: string, body?: object, signal?: AbortSignal) {
  const token = session.value;
  const res = await fetch(origin + path, {
    method: body ? 'POST' : 'GET', credentials: 'omit', redirect: 'error', signal,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    if (res.status === 401 && token === session.value) session.value = '';
    const error = res.headers.get('content-type')?.includes('application/json') ? (await res.json()).error : '';
    throw new Error(error || `法典请求失败（${res.status}）`);
  }
  return res;
}

export function remixBody(p: StylePreset) {
  return { title: p.name, prefixTags: p.prefixTags, suffixTags: p.suffixTags ?? '', negativeTags: p.negativeTags,
    steps: p.boundRecipe?.steps, cfgScale: p.boundRecipe?.cfgScale, sampler: p.boundRecipe?.sampler };
}

export async function collect(entry: Recipe, withVibe: boolean) {
  const url = '/api/codex/export-bundle?ids=' + entry.id + '&format=';
  const zip = await (await request(url + 'starpaint_zip')).blob();
  const { presets, coverFiles } = await inspectStylePresetsBackupFile(new File([zip], 'styles.zip'));
  const [preset] = presets;
  if (presets.length !== 1 || preset.id !== 'codex_style_' + entry.id) throw new Error('画风来源不符，请刷新法典后重试');
  preset.catalogRef = 'codex:' + entry.id;
  let vibe: File | undefined;
  if (withVibe) {
    const text = await (await request(url + 'starpaint_vibebundle')).text();
    parseNaiv4vibePayload(text);
    vibe = new File([text], 'reference.naiv4vibebundle');
  }
  const result = await commitSelectiveStylePresetsImport(presets, coverFiles, { mode: 'merge', dupStrategy: 'copy' });
  const localId = result.idRemap.get(preset.id)!;
  let count = 0;
  if (vibe) {
    try {
      const saved = await importNaiv4vibeFiles([vibe], () => { illustTick.value++; }, localId);
      count = saved.autoBound;
    } catch (error) {
      return { warning: '画风已入库，Vibe 保存失败。' + (error as Error).message };
    }
  }
  return { notice: '画风已入库' + (result.coverCount ? ' · 已保存封面' : entry.coverUrl ? ' · 封面未保存' : '') +
    (count ? ` · 已绑定 ${count} 个 Vibe` : '') + '，当前生图设置保持不变' };
}

export async function syncImports(ids: number[]) {
  const data = await (await request('/api/codex/imports', { ids })).json();
  if (data.ok !== true) throw new Error('星渊未确认导入记录');
}

export async function preselectedIds() {
  const data = await (await request('/api/codex/preselection')).json();
  if (data.ok !== true || !Array.isArray(data.ids) || !data.ids.every((id: number) => Number.isSafeInteger(id) && id > 0)) {
    throw new Error('无法读取星渊预选清单');
  }
  return [...new Set<number>(data.ids)];
}

/** 每套单独落库，Vibe 总是绑定本次分配的本地 ID，停止后只需继续剩余项。 */
export async function collectSelection(entries: (Recipe | number)[], withVibe: boolean, signal: AbortSignal,
  progress: (done: number) => void) {
  const saved: number[] = [];
  const problems: string[] = [];
  let notice = '';
  for (const [i, item] of entries.entries()) {
    if (signal.aborted || !session.value) break;
    const id = typeof item === 'number' ? item : item.id;
    try {
      // 网页预选只返回编号，逐条读取配方，沿用单套导入的 Vibe 和来源校验。
      const entry: Recipe = typeof item === 'number'
        ? (await (await request('/api/codex/entry/' + id + '?samplePage=1')).json()).entry : item;
      if (entry?.id !== id) throw new Error('配方来源不符，请重新读取预选');
      const result = await collect(entry, withVibe && !!entry.vibeBundleUrl);
      saved.push(entry.id);
      if (result.warning) problems.push(`#${entry.id} ${result.warning}`);
      if (result.notice) notice = result.notice;
    } catch (e) {
      problems.push(`#${id} ${(e as Error).message}`);
    }
    progress(i + 1);
  }
  if (saved.length && session.value) {
    try { await syncImports(saved); }
    catch (e) { problems.push('网页记录未同步，可在导入历史重试。' + (e as Error).message); }
  }
  const summary = entries.length === 1 && saved.length ? notice : `已导入 ${saved.length} / ${entries.length} 套`;
  return { saved, text: [signal.aborted && '已停止', summary, ...problems].filter(Boolean).join('\n'), failed: problems.length > 0 };
}
