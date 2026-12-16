/**
 * 星撰 · 单字段历史版本与一键撤销栈（纯函数）：
 * - 每个字段最多保留最近 15 版（MAX_FIELD_HISTORY = 15）；
 * - 连续相同内容自动去重，不浪费历史槽位；
 * - 支持按版本 ID 回退或直接撤销回上一版，并把回退前的当前文本也推入栈中防误操作。
 */

export const MAX_FIELD_HISTORY = 15;

export type RevisionSource = 'manual' | 'ai' | 'import' | 'rollback';

export interface FieldRevisionEntry {
  id: string;
  value: string;
  timestamp: string;
  source: RevisionSource;
  summary?: string;
}

export type FieldHistoryMap = Record<string, FieldRevisionEntry[]>;

function makeRevId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getFieldRevisions(map: FieldHistoryMap, fieldKey: string): FieldRevisionEntry[] {
  return Array.isArray(map[fieldKey]) ? map[fieldKey] : [];
}

/**
 * 将某字段变更前的旧值压入该字段的历史栈（栈顶为最近一版）。
 */
export function pushFieldRevision(
  map: FieldHistoryMap,
  fieldKey: string,
  previousValue: string,
  source: RevisionSource = 'manual',
  summary?: string,
  nowIso = new Date().toISOString(),
): FieldHistoryMap {
  const key = fieldKey.trim();
  if (!key) return map;
  const val = String(previousValue ?? '');
  const existing = getFieldRevisions(map, key);

  if (existing.length > 0 && existing[0].value === val) {
    return map;
  }

  const nextEntry: FieldRevisionEntry = {
    id: makeRevId(),
    value: val,
    timestamp: nowIso,
    source,
    ...(summary ? { summary } : {}),
  };

  const nextList = [nextEntry, ...existing].slice(0, MAX_FIELD_HISTORY);
  return {
    ...map,
    [key]: nextList,
  };
}

/**
 * 回退到指定版本（省略 revisionId 时默认回退到最近一版）。
 * 若 currentValue 与目标版本不同，会自动移除目标槽位并将 currentValue 作为 rollback 记录保留（总数仍不超过 15）。
 */
export function rollbackFieldRevision(
  map: FieldHistoryMap,
  fieldKey: string,
  currentValue: string,
  revisionId?: string,
  nowIso = new Date().toISOString(),
): {
  ok: boolean;
  restoredValue: string;
  nextMap: FieldHistoryMap;
} {
  const key = fieldKey.trim();
  const list = getFieldRevisions(map, key);
  if (!list.length) {
    return { ok: false, restoredValue: currentValue, nextMap: map };
  }

  const targetIdx = revisionId ? list.findIndex((r) => r.id === revisionId) : 0;
  if (targetIdx < 0) {
    return { ok: false, restoredValue: currentValue, nextMap: map };
  }

  const target = list[targetIdx];
  const remaining = list.filter((_, i) => i !== targetIdx);

  let updatedList = remaining;
  if (currentValue !== target.value && (remaining.length === 0 || remaining[0].value !== currentValue)) {
    updatedList = [
      {
        id: makeRevId(),
        value: currentValue,
        timestamp: nowIso,
        source: 'rollback' as const,
        summary: '回退前自动留底',
      },
      ...remaining,
    ].slice(0, MAX_FIELD_HISTORY);
  }

  return {
    ok: true,
    restoredValue: target.value,
    nextMap: {
      ...map,
      [key]: updatedList,
    },
  };
}
