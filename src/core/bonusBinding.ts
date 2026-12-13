import type { ExtractedDirectorJsonResult } from './directorTransport';

type Item = Record<string, unknown>;
type Card = Item & { sceneTags: string; interactionTags: string };

function isItem(v: unknown): v is Item {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

function asItems(v: unknown): Item[] {
  return Array.isArray(v) ? v.filter(isItem) : isItem(v) ? [v] : [];
}

function firstText(...values: unknown[]): string {
  for (const value of values) if (typeof value === 'string' && value.trim()) return value.trim();
  return '';
}

// Tool bridges serialize separate calls as individual lines. Only join a
// complete sequence of explicitly identified cards, never examples or prose.
function unwrapCards(response: ExtractedDirectorJsonResult, multiple: boolean): unknown {
  const { value, cleanedReply } = response;
  const identified = (v: unknown) => isItem(v) && firstText(v.presetId, v.preset_id);
  if (!multiple || !identified(value) || !/}\s*\n\s*{/.test(cleanedReply)) return value;
  try {
    const calls: unknown[] = cleanedReply.trim().split(/\n+/).map(line => JSON.parse(line));
    if (calls.length > 1 && calls.every(identified)) return calls;
  } catch {
    // Normal formatted JSON or a mixed reply: keep the shared parser's choice.
  }
  return value;
}

// Both drawing paths must agree which cards belong to the story and which
// belong to the draw. A one-card draw does NOT imply a one-scene reply is it.
export function partitionDirectorScenes(
  response: ExtractedDirectorJsonResult, ids: readonly string[], resolveId: (id: string) => string,
) {
  const root = unwrapCards(response, ids.length > 1);
  const obj = isItem(root) ? root : undefined;
  const ordinary = Array.isArray(root) ? asItems(root)
    : Array.isArray(obj?.scenes) ? asItems(obj.scenes)
    : Array.isArray(obj?.images) ? asItems(obj.images)
    : isItem(obj?.scene) ? [obj.scene]
    : obj && (!('bonus' in obj) || firstText(obj.sceneTags, obj.scene_tags, obj.tag, obj.interactionTags, obj.composition_tags)) ? [obj] : [];
  const requested = new Set(ids);
  const matched = new Map<string, Card>();
  const identifiers = (item: Item) => [item.presetId, item.preset_id]
    .filter(v => v != null && (typeof v !== 'string' || v.trim()));
  const hasId = (item: Item) => identifiers(item).length > 0;

  function take(item: Item, anonymousId?: string) {
    const keys = identifiers(item);
    if (keys.some(v => typeof v !== 'string')) return;
    const names = keys.map(v => String(v).trim()).map(v => requested.has(v) ? v : resolveId(v));
    const id = names[0] ?? anonymousId;
    if (!id || !requested.has(id) || names.some(v => v !== id) || matched.has(id)) return;
    const sceneTags = firstText(item.sceneTags, item.scene_tags, item.tag, item.prompt);
    const interactionTags = firstText(item.interactionTags, item.composition_tags);
    if (!sceneTags && !interactionTags) return;
    matched.set(id, { ...item, sceneTags, interactionTags });
  }

  if (ids.length) {
    // Only an explicit bonus container can identify an anonymous single card.
    // Prefer ID matches there over legacy identified scenes/arrays/objects.
    const raw = obj?.bonus;
    const explicit = asItems(raw);
    const fallback = ids.length === 1 && explicit.length === 1 && (!Array.isArray(raw) || raw.length === 1)
      ? ids[0] : undefined;
    for (const item of explicit) take(item, fallback);
    for (const item of ordinary) {
      if (hasId(item) && !firstText(item.anchorText, item.anchor_text, item.position)) take(item);
    }
  }
  const story = ids.length ? ordinary.filter(item => !hasId(item)) : ordinary;
  const bonus = [...requested].flatMap(id => {
    const item = matched.get(id);
    return item ? [{ id, item }] : [];
  });
  return { story, bonus };
}
