import type { StarMemConfig, StarMemPresetInspection, StarMemSeamPlacement, StarMemSendModule, StarMemStatePlacement } from './starmem';

export type PlacementKey = StarMemSendModule | 'knowing';
export type ModuleSlot = { position: StarMemStatePlacement | 'inherit'; depth: number };
export type ModuleLayout = {
  enabled: boolean;
  allBeforeChat: boolean;
  slots: Partial<Record<PlacementKey, ModuleSlot>>;
};

export const placementNames: Record<PlacementKey, string> = {
  stage: '当前舞台', milestones: '重要约定与日程', knowing: '知情边界',
  characterState: '人物状态', relationships: '人物关系', characterMemories: '人物亲历',
  timeline: '剧情纪要与章节', threads: '伏笔与已了结事项', recall: '本轮相关往事',
};
export const placementKeys = Object.keys(placementNames) as PlacementKey[];

export function normalizeModuleLayout(raw?: Partial<ModuleLayout>): ModuleLayout {
  const slots: ModuleLayout['slots'] = {};
  for (const key of placementKeys) {
    const slot = raw?.slots?.[key];
    if (!slot || !['auto-seam', 'fixed-depth', 'before-chat', 'inherit'].includes(slot.position)) continue;
    const depth = Number.isFinite(slot.depth) ? Math.min(9999, Math.max(0, Math.round(slot.depth))) : 1;
    slots[key] = { position: slot.position, depth };
  }
  return { enabled: raw?.enabled === true, allBeforeChat: raw?.allBeforeChat === true, slots };
}

export interface ModuleTarget {
  position: 0 | 1;
  depth: number;
  label: string;
  macro?: boolean;
}
export interface PlacedMemory extends ModuleTarget { text: string }
export interface MemoryLayoutPlan {
  archive: ModuleTarget;
  state: { keys: Set<PlacementKey>; target: ModuleTarget }[];
  recall: ModuleTarget;
}

type Coverage = Pick<StarMemPresetInspection, 'coversStatic'|'coversState'|'coversRecall'>;
export function planMemoryLayout(cfg: StarMemConfig, seam: StarMemSeamPlacement, coverage: Coverage): MemoryLayoutPlan | undefined {
  const layout = cfg.moduleLayout;
  if (!layout.enabled || cfg.recordEngine === 'classic-summary' || cfg.injectionMode !== 'auto') return;
  // With no override, retain the host's original keys, prompts and caching behavior.
  if (!layout.allBeforeChat && !Object.values(layout.slots).some(slot=>slot.position!=='inherit')) return;
  const prefix: ModuleTarget = {position: 0, depth: 0, label: '聊天记录前'};
  const macro = (name: string): ModuleTarget => ({position: 0, depth: 0, label: name + ' · 按宏位置', macro: true});
  const target = (key: PlacementKey, fallback: ModuleSlot): ModuleTarget => {
    if (layout.allBeforeChat) return prefix;
    const slot = layout.slots[key];
    const { position, depth } = slot && slot.position !== 'inherit' ? slot : fallback;
    if (position === 'before-chat') return prefix;
    if (position === 'auto-seam') return {position: 1, depth: seam.effectiveExtensionDepth, label: seam.positionSummary};
    const actual = Math.min(depth, seam.totalVisibleCount || 32);
    return {position: 1, depth: actual, label: actual === 0 ? '聊天末尾' : '距末尾 ' + actual + ' 条'};
  };
  const tail: ModuleSlot = {position:'fixed-depth', depth:cfg.dynamicDepth};
  const stateDefault: ModuleSlot = cfg.dynamicSplitMode === 'merged-tail' ? tail : {position: cfg.statePlacement, depth: cfg.stateDepth};
  const state: MemoryLayoutPlan['state'] = [];
  for (const key of placementKeys) {
    if (key === 'recall' || (key !== 'knowing' && !cfg.moduleSend[key])) continue;
    const dest = coverage.coversState ? macro('剧情与人物近况') : target(key, stateDefault);
    let group = state.find(g => g.target.position === dest.position && g.target.depth === dest.depth);
    if (!group) {
      group = {keys: new Set(), target: dest};
      state.push(group);
    }
    group.keys.add(key);
  }
  return {
    archive: coverage.coversStatic ? macro('长期记忆') : target('timeline', {position:'before-chat',depth:0}),
    state,
    recall: coverage.coversRecall ? macro('本轮相关往事') : target('recall', tail),
  };
}

/** Merge only automatic messages at the same location. Preserve archive → state → live order. */
export function mergeMemorySlots(parts: PlacedMemory[]): PlacedMemory[] {
  const slots: PlacedMemory[] = [];
  for (const part of parts) {
    if (!part.text) continue;
    const existing = !part.macro && slots.find(s => !s.macro && s.position === part.position && s.depth === part.depth);
    if (existing) existing.text += '\n\n' + part.text;
    else slots.push({...part});
  }
  return slots.sort((a,b) => Number(!!a.macro) - Number(!!b.macro) || a.position - b.position || b.depth - a.depth);
}
