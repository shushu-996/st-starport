/** Only prompt_order contains the actual on/off switches. Unordered prompts
 * have no switch; applying a profile must never insert them into an order. */
type Entry = { identifier?: string; enabled?: boolean };
type Preset = { prompt_order?: { character_id?: number | string; order?: Entry[] }[] };
export type SwitchSnapshot = Record<string, Record<string, boolean>>;
export type SwitchProfile = { id: string; name: string; switches: SwitchSnapshot };

function visit(preset: Preset, fn: (bucket: string, id: string, entry: Entry) => void) {
  if (!Array.isArray(preset.prompt_order)) return;
  for (const bucket of preset.prompt_order) {
    if (bucket?.character_id == null || !Array.isArray(bucket.order)) continue;
    for (const entry of bucket.order) {
      if (typeof entry?.identifier === 'string' && entry.identifier) {
        fn(String(bucket.character_id), entry.identifier, entry);
      }
    }
  }
}

export function capturePresetSwitches(preset: Preset): SwitchSnapshot {
  const snapshot: SwitchSnapshot = Object.create(null);
  visit(preset, (bucket, id, entry) => {
    snapshot[bucket] ??= Object.create(null);
    snapshot[bucket][id] = Boolean(entry.enabled);
  });
  return snapshot;
}

export function applyPresetSwitches(preset: Preset, snapshot: SwitchSnapshot) {
  const changed = new Set<string>();
  visit(preset, (bucket, id, entry) => {
    if (!Object.hasOwn(snapshot, bucket)) return;
    const saved = snapshot[bucket];
    if (!saved || !Object.hasOwn(saved, id)) return;
    const enabled = saved[id];
    if (typeof enabled !== 'boolean' || enabled === Boolean(entry.enabled)) return;
    entry.enabled = enabled;
    changed.add(id);
  });
  return changed.size;
}

/** Account scope is provided by extensionSettings. In Luker, a card's
 * preset is a separate resource even if its display name equals a global one. */
export function presetSwitchProfileKey(name: string, avatar?: string) {
  return JSON.stringify([avatar ? 'character' : 'global', avatar ?? '', name]);
}
