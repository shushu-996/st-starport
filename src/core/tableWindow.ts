/** Prefix offsets for a short window of a variable-height roster. */
export function rowOffsets(keys: readonly string[], heightByKey: ReadonlyMap<string, number>, estimate: number): number[] {
  const offsets = [0];
  for (const key of keys) offsets.push(offsets[offsets.length - 1] + (heightByKey.get(key) ?? estimate));
  return offsets;
}

/** Find the row whose top is at or immediately above a pixel offset. */
export function rowAt(offsets: readonly number[], y: number): number {
  let lo = 0, hi = offsets.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (offsets[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return Math.max(0, Math.min(offsets.length - 2, lo));
}

export function tableWindow(offsets: readonly number[], scrollTop: number, viewportHeight: number, overscan = 3) {
  const count = offsets.length - 1;
  const start = Math.max(0, rowAt(offsets, scrollTop) - overscan);
  const end = Math.min(count, rowAt(offsets, scrollTop + viewportHeight) + 1 + overscan);
  return { start, end, top: offsets[start], bottom: offsets[count] - offsets[end] };
}

/** Preserve the visible row's position as measured heights replace estimates. */
export function rowAnchorShift(previous: readonly number[], next: readonly number[], scrollTop: number): number {
  const anchor = rowAt(previous, scrollTop);
  return (next[anchor] ?? 0) - (previous[anchor] ?? 0);
}
