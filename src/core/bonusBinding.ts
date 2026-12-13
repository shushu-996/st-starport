// Director responses may be reordered, sparse, or contain unrelated scenes.
// Never spend a second card on a duplicate, or relabel a scene with another ID.
export function bindBonusItems(items: readonly unknown[], ids: readonly string[]) {
  const requested = new Set(ids);
  const matched = new Map<string,Record<string,unknown>>();
  for (const entry of items) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const item = entry as Record<string,unknown>;
    const raw = item.presetId ?? item.preset_id;
    if (raw != null && typeof raw !== 'string') continue;
    const id = raw?.trim() || (ids.length === 1 && items.length === 1 ? ids[0] : '');
    if (!id || !requested.has(id) || matched.has(id)) continue;
    matched.set(id,item);
  }
  return [...requested].flatMap(id => {
    const item = matched.get(id);
    return item ? [{ id, item }] : [];
  });
}
