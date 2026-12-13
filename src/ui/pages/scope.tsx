import { SheetDock } from '../SheetDock';
/**
 * 正则、脚本、模型标签的三个分段「全局 N / 预设自带 N / 角色卡自带 N」：一次只看一段，一栏从上到下。
 * 电脑和手机一样。选了哪段按标签记住：点进详情再返回还是原来那段。
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import type { RegexScope } from '../../tools/studio/regexHub';
import { openGlobal, requestedRegex } from '../views';

export type Seg = 'now' | 'presets' | 'cards';

const remembered = signal<Record<string, Seg>>({});
/** 从别处跳过来时先选好分段（比如预设脚本的通知 → 「预设自带」） */
export function showSeg(id: string, seg: Seg): void { remembered.value = { ...remembered.value, [id]: seg }; }

export function scopeSegment(id: string): Seg {
  return remembered.value[id] ?? 'now';
}

/** Paint the active tab first, then read its data. Reuse stale data across revision bumps so toggles never flash back to "正在读取…". */
export function useScopeData<T>(active: boolean, read: () => T, revision: string | number): T | undefined {
  const [result, setResult] = useState<{ revision: string | number; read: () => T; data: T }>();
  const fresh = result?.revision === revision && result.read === read;
  useEffect(() => {
    if (active && !fresh) setResult({ revision, read, data: read() });
  }, [active, fresh, read, revision]);
  return result ? result.data : undefined;
}

const SCOPE_PAGE_SIZE = 40;

export function ScopeRows<T>({ items, render, empty }: { items?: T[]; render: (item: T) => ComponentChildren; empty: string }) {
  const [limit, setLimit] = useState(SCOPE_PAGE_SIZE);
  if (!items) return <small class="stn-muted" role="status">正在读取…</small>;
  if (!items.length) return <small class="stn-muted">{empty}</small>;
  return <>
    {items.slice(0, limit).map(render)}
    {items.length > limit && <button type="button" class="stn-btn stn-btn-small" onClick={() => setLimit(limit + SCOPE_PAGE_SIZE)}>
      显示更多（还有 {items.length - limit} 项）
    </button>}
  </>;
}

export function openStarPortRegex(scope: 'all' | RegexScope, id?: string): void {
  showSeg('regex', 'now');
  requestedRegex.value = { scope, id };
  openGlobal('regex', { asSheet: true });
}

export function openStarPortApiSettings(): void {
  showSeg('models', 'now');
  openGlobal('models', { asSheet: true });
}

export function ScopePage({ id, lead, nowCount, presetCount, cardCount, labels, now, presets, cards, focus }: {
  /** 记住选了哪段用的名字（正则 / 脚本各一个） */
  id: string;
  /** 分段上面一行字，说清这页管的是什么（脚本页：标签叫「脚本」，这里写全名） */
  lead?: string;
  /** 不传就不写数量（模型页的全局只有一个） */
  nowCount?: number;
  presetCount?: number;
  cardCount?: number;
  /** 分段名不是「全局 / 预设自带 / 角色卡自带」时传（模型页：全局 / 预设专用 / 角色卡专用），后面照样跟数量 */
  labels?: [string, string, string];
  now: ComponentChildren;
  presets: ComponentChildren;
  cards: ComponentChildren;
  /** 只看「全局」这一块（列表在「选择」时），分段先藏起来 */
  focus?: boolean;
}) {
  const seg = focus ? 'now' : scopeSegment(id);
  const [l0, l1, l2] = labels ?? ['全局', '预设自带', '角色卡自带'];
  const all: { id: Seg; label: string }[] = [
    { id: 'now', label: nowCount === undefined ? l0 : `${l0} ${nowCount}` },
    { id: 'presets', label: presetCount === undefined ? l1 : `${l1} ${presetCount}` },
    { id: 'cards', label: cardCount === undefined ? l2 : `${l2} ${cardCount}` },
  ];
  return (
    <div class="stn-page">
      {lead && <p class="stn-page-lead">{lead}</p>}
      {!focus && (
        <SheetDock class="stn-vseg stn-scope-seg stm-scope-tabs" role="tablist">
          {all.map((it) => (
            <button key={it.id} type="button" role="tab" aria-selected={seg === it.id} class={seg === it.id ? 'active' : ''}
              onClick={() => showSeg(id, it.id)}>{it.label}</button>
          ))}
        </SheetDock>
      )}
      <div class="stn-page-group">{seg === 'now' ? now : seg === 'presets' ? presets : cards}</div>
    </div>
  );
}
