import type { Lane, SceneLineGroup } from './sceneLines';
import type { IllustBackendId, IllustConfig, StylePreset } from '../st/st';
import { hasExplicitNsfwPositiveTags } from './directorModes';
import { listBonusCategories, stylePresetsForBackend, type DirectorScenePlan } from './illust';

export interface SceneRule {
  keywords: string;
  positive: string;
  negative: string;
  remove: string;
  styleId: string;
}
export type SceneRoute = { backend: IllustBackendId; model: string };
export interface SceneSettings {
  lines?: Partial<Record<Lane,SceneLineGroup>>;
  sfw?: SceneRoute;
  nsfw?: SceneRoute;
  nsfwWords?: string;
  rules?: SceneRule[];
  pool?: string[];
}

const split = (text?: string) => (typeof text === 'string' ? text : '').split(/[,，、\n]/).map(t => t.trim().toLowerCase()).filter(Boolean);

export function resolveScene(
  base: IllustConfig, plan: DirectorScenePlan, styles: StylePreset[],
  options: { category?: string; previous?: string; reuse?: string; random?: number } = {},
) {
  const settings = base.sceneSettings ?? {};
  const text = [plan.anchorText, plan.captionZh, plan.sceneTags, plan.interactionTags, plan.nlSummary,
    plan.charDynamicTags, plan.userDynamicTags,
    ...(plan.presentCharacters ?? []).flatMap(c => [c.name, c.dynamicTags, c.nl])].filter(Boolean).join('\n').toLowerCase();
  const matches = (words: string) => split(words).some(word => text.includes(word));
  const rules = Array.isArray(settings.rules) ? settings.rules.filter(r => r && matches(r.keywords)) : [];
  const positive = [base.extraPositiveTags, ...rules.map(r => r.positive)].filter(Boolean).join(', ');
  const adult = !!(options.category && listBonusCategories(base.bonus).some(c => c.id === options.category && c.isNsfw))
    || hasExplicitNsfwPositiveTags(text.replace(/_/g, ' ') + '\n' + positive)
    || /裸露|全裸|裸体|性交|性爱|性行为/.test(text) || matches(settings.nsfwWords ?? '');
  const route = adult ? settings.nsfw : settings.sfw;
  const backend = route == null ? base.backend : route.backend;
  if (!['openai', 'novelai', 'sdwebui', 'comfyui'].includes(backend)) throw new Error('场景分流后端无效，请重新选择。');
  const model = typeof route?.model === 'string' ? route.model.trim() : '';
  const cfg: IllustConfig = {
    ...base, backend,
    ...(model && backend === 'novelai' && { naiModel: model }),
    ...(model && backend === 'openai' && { oaiModel: model }),
    ...(model && backend === 'sdwebui' && { sdModel: model }),
    extraPositiveTags: positive,
    extraNegativeTags: [base.extraNegativeTags, ...rules.map(r => r.negative)].filter(Boolean).join(', '),
  };
  const visible = stylePresetsForBackend(styles, backend, cfg.oaiModel, cfg.oaiPromptMode);
  const group = settings.lines?.[adult ? 'nsfw' : 'sfw'];
  const groupStyle = group?.backend === backend && group.styleId ? visible.find(s => s.id === group.styleId) : undefined;
  const fixed = rules.map(r => visible.find(s => s.id === r.styleId)).find(Boolean) ?? groupStyle;
  const pool = visible.filter(s => Array.isArray(settings.pool) && settings.pool.includes(s.id));
  const candidates = pool.length > 1 ? pool.filter(s => s.id !== options.previous) : pool;
  const picked = fixed ?? pool.find(s => s.id === options.reuse)
    ?? (candidates.length ? candidates[Math.floor((options.random ?? Math.random()) * candidates.length)] : undefined);
  const style = picked ?? visible.find(s => s.id === cfg.activeStyleId) ?? visible[0];
  const remove = new Set(rules.flatMap(r => split(r.remove)));
  const clean = (tags: string) => (tags ?? '').split(/[,，\n]/).filter(t => !remove.has(t.trim().toLowerCase())).join(',');
  const scene = remove.size ? {
    ...plan, sceneTags: clean(plan.sceneTags), interactionTags: clean(plan.interactionTags),
    charDynamicTags: clean(plan.charDynamicTags), userDynamicTags: clean(plan.userDynamicTags),
    presentCharacters: plan.presentCharacters?.map(c => c.dynamicTags ? { ...c, dynamicTags: clean(c.dynamicTags) } : c),
  } : plan;
  if (remove.size) cfg.extraPositiveTags = clean(positive);
  return { cfg, style, scene, adult, rules, pool, randomized: !fixed && pool.length > 0,
    sdOverride: backend === 'sdwebui' ? model : undefined };
}
