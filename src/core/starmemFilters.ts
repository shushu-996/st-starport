import { parseStarMemDetailTitles } from './starmemDetailFilter';

export type StarMemFilterRules = { excludeTags: string; extractTags: string; excludeRegex: string; excludeDetailTitles: string };
export type StarMemFilterProfile = StarMemFilterRules & { id: string; name: string };
export type StarMemFilterBinding = { key: string; profileId: string };
export const DEFAULT_FILTER_ID = 'default';
export const MAX_FILTER_PROFILES = 100;

export type StarMemFilterSettings = StarMemFilterRules & {
  filterProfiles: StarMemFilterProfile[];
  filterBindings: StarMemFilterBinding[];
  /** null: follow current card then Tavern preset, default: always use legacy rules, other ID: manual override. */
  filterSelection: string | null;
};

export function starMemFilterPresetKey(api: unknown, preset: unknown): string {
  return typeof api === 'string' && api.trim() && typeof preset === 'string' && preset.trim()
    ? JSON.stringify([api.trim(), preset]) : '';
}

/** Preset keys are two-tuples. A distinct shape avoids collisions even for an API named "card". */
export function starMemFilterCardKey(avatar: unknown): string {
  return typeof avatar === 'string' && avatar.trim() && avatar !== 'none'
    ? JSON.stringify(['card', 'avatar', avatar]) : '';
}

export function relinkStarMemFilterCard<T extends StarMemFilterSettings>(cfg: T, oldAvatar: unknown, newAvatar: unknown): T {
  const oldKey = starMemFilterCardKey(oldAvatar), newKey = starMemFilterCardKey(newAvatar);
  const old = oldKey && cfg.filterBindings.find(b => b.key === oldKey);
  if (!old || !newKey || newKey === oldKey) return cfg;
  const rest = bindStarMemFilter(cfg, oldKey, null);
  return rest.filterBindings.some(b => b.key === newKey) ? rest : bindStarMemFilter(rest, newKey, old.profileId);
}

export function normalizeStarMemFilterRules(raw: Partial<StarMemFilterRules> = {}): StarMemFilterRules {
  return {
    excludeDetailTitles: parseStarMemDetailTitles(raw.excludeDetailTitles).join("\n"),
    excludeTags: typeof raw.excludeTags === 'string' ? raw.excludeTags.trim() : '',
    extractTags: typeof raw.extractTags === 'string' ? raw.extractTags.trim() : '',
    excludeRegex: typeof raw.excludeRegex === 'string' ? raw.excludeRegex.replace(/\r\n/g, '\n').trim() : '',
  };
}

export function normalizeStarMemFilterSettings(raw: Partial<StarMemFilterSettings>): StarMemFilterSettings {
  const filterProfiles: StarMemFilterProfile[] = [];
  const names = new Set<string>(), ids = new Set<string>();
  for (const p of Array.isArray(raw.filterProfiles) ? raw.filterProfiles : []) {
    if (!p || typeof p.id !== 'string' || typeof p.name !== 'string') continue;
    const name = p.name.trim().slice(0, 48);
    if (!name || !/^[a-zA-Z0-9_-]{1,100}$/.test(p.id) || p.id === DEFAULT_FILTER_ID || ids.has(p.id) || names.has(name)) continue;
    ids.add(p.id);
    names.add(name);
    filterProfiles.push({ id: p.id, name, ...normalizeStarMemFilterRules(p) });
    if (filterProfiles.length >= MAX_FILTER_PROFILES) break;
  }
  const bindings = new Map<string, string>();
  for (const b of Array.isArray(raw.filterBindings) ? raw.filterBindings : []) {
    if (!b || typeof b.key !== 'string' || !ids.has(b.profileId)) continue;
    let canonical = '';
    try {
      const pair = JSON.parse(b.key);
      if (Array.isArray(pair) && pair.length === 2) canonical = starMemFilterPresetKey(pair[0], pair[1]);
      if (Array.isArray(pair) && pair.length === 3 && pair[0] === 'card' && pair[1] === 'avatar') {
        canonical = starMemFilterCardKey(pair[2]);
      }
    } catch { /* previous or damaged setting */ }
    if (canonical) bindings.set(canonical, b.profileId);
  }
  return {
    ...normalizeStarMemFilterRules(raw),
    filterProfiles,
    filterBindings: Array.from(bindings, ([key, profileId]) => ({key, profileId})),
    filterSelection: raw.filterSelection === DEFAULT_FILTER_ID || (typeof raw.filterSelection === 'string' && ids.has(raw.filterSelection))
      ? raw.filterSelection : null,
  };
}

export function resolveStarMemFilter(cfg: StarMemFilterSettings, presetKey: string, cardKey = ''): StarMemFilterProfile {
  const id = cfg.filterSelection ?? cfg.filterBindings.find(b => b.key === cardKey)?.profileId
    ?? cfg.filterBindings.find(b => b.key === presetKey)?.profileId;
  return cfg.filterProfiles.find(p => p.id === id) ?? {
    id: DEFAULT_FILTER_ID, name: '默认规则', ...normalizeStarMemFilterRules(cfg),
  };
}

export function starMemFilterFingerprint(profile: StarMemFilterRules): string {
  return JSON.stringify([profile.excludeTags, profile.extractTags, profile.excludeRegex, profile.excludeDetailTitles]);
}

export function saveStarMemFilterProfile<T extends StarMemFilterSettings>(cfg: T, profile: StarMemFilterProfile): T {
  const {id, name} = profile;
  const rules = normalizeStarMemFilterRules(profile);
  if (id === DEFAULT_FILTER_ID) return {...cfg, ...rules};
  const exists = cfg.filterProfiles.some(p => p.id === id);
  if (exists) return {...cfg, filterProfiles: cfg.filterProfiles.map(p => p.id === id ? {...p, ...rules} : p)};
  return {...cfg, filterProfiles: [...cfg.filterProfiles, {id, name, ...rules}], filterSelection: id};
}

export function bindStarMemFilter<T extends StarMemFilterSettings>(cfg: T, scopeKey: string, profileId: string | null): T {
  const rest = cfg.filterBindings.filter(b => b.key !== scopeKey);
  if (scopeKey && profileId && cfg.filterProfiles.some(p => p.id === profileId)) rest.push({key: scopeKey, profileId});
  return {...cfg, filterBindings: rest};
}

export function deleteStarMemFilter<T extends StarMemFilterSettings>(cfg: T, profileId: string): T {
  return {
    ...cfg,
    filterProfiles: cfg.filterProfiles.filter(p => p.id !== profileId),
    filterBindings: cfg.filterBindings.filter(b => b.profileId !== profileId),
    filterSelection: cfg.filterSelection === profileId ? null : cfg.filterSelection,
  };
}
