import { describe, it, expect } from 'vitest';
import { defaultIllustConfig, resolveIllustConfig, validateAndAssemblePrompts, type DirectorScenePlan } from './illust';
import { resolveScene, type SceneSettings } from './sceneRules';

const styles = ['nai-a', 'nai-b', 'gpt-c'].map(id => ({ id, name:id, updatedAt:'2026-12-15', prefixTags:id, negativeTags:'' }));
const plan: DirectorScenePlan = { cast:'scenery', anchorText:'落雨的街道', captionZh:'小城', sceneTags:'night, rain, sun',
  interactionTags:'', charDynamicTags:'', userDynamicTags:'' };
const settings: SceneSettings = {
  sfw:{ backend:'openai', model:'custom-image' }, nsfw:{ backend:'novelai', model:'nai-diffusion-5-full' },
  nsfwWords:'私人场景，私密镜头', pool: styles.map(s=>s.id),
};
const base = resolveIllustConfig({sceneSettings:settings, backend:'comfyui', extraNegativeTags:'nsfw, explicit'});
describe('逐镜分流', () => {
  it('未设置时保持原配置和画风', () => {
    const cfg = {...defaultIllustConfig(), backend:'novelai' as const, activeStyleId:'nai-b'};
    const r = resolveScene(cfg, plan, styles);
    expect(r.cfg).toEqual(cfg);
    expect(r.style.id).toBe('nai-b');
  });
  it('同楼分镜互不影响，负面词不触发分流', () => {
    const normal = resolveScene(base,plan,styles);
    const explicit = resolveScene(base,{...plan,sceneTags:'rating:explicit'},styles);
    expect(normal.cfg).toMatchObject({backend:'openai',oaiModel:'custom-image'});
    expect(normal.style.id).toBe('gpt-c');
    expect(explicit.cfg).toMatchObject({backend:'novelai',naiModel:'nai-diffusion-5-full'});
    expect(explicit.style.id).not.toBe('gpt-c');
    expect(base.backend).toBe('comfyui');
  });
  it('自定义关键词、人物正向描述及特典分类独立生效', () => {
    expect(resolveScene(base,{...plan,captionZh:'私密镜头'},styles).adult).toBe(true);
    expect(resolveScene(base,{...plan,presentCharacters:[{name:'A',dynamicTags:'NSFW'}]},styles).adult).toBe(true);
    expect(resolveScene(base,plan,styles,{category:'intimate'}).adult).toBe(true);
  });
  it('抽取兼容画风，避免相邻重复，重绘沿用', () => {
    expect(resolveScene(base,plan,styles,{category:'intimate',previous:'nai-a',random:0}).style.id).toBe('nai-b');
    expect(resolveScene(base,plan,styles,{category:'intimate',previous:'nai-a',reuse:'nai-a'}).style.id).toBe('nai-a');
  });
  it('叠加规则并按完整标签移除，指定画风优先', () => {
    const sceneSettings:SceneSettings = {...settings, sfw:{backend:'sdwebui',model:'checkpoint-a'}, rules:[
      {keywords:'rain,雪',positive:'mist',negative:'fog',remove:'sun',styleId:'nai-a'},
      {keywords:'小城',positive:'water',negative:'cars',remove:'',styleId:'nai-b'},
    ]};
    const r=resolveScene({...base,sceneSettings},plan,styles,{previous:'nai-a'});
    expect(r.sdOverride).toBe('checkpoint-a');
    expect(r.style.id).toBe('nai-a');
    const output=validateAndAssemblePrompts({...r.cfg,plan:r.scene,style:r.style});
    expect(output.fullPrompt).toContain('mist');
    expect(output.fullPrompt).toContain('water');
    expect(output.fullPrompt).not.toContain('sun');
    expect(output.negativePrompt).toContain('cars');
    expect(plan.sceneTags).toContain('sun');
  });
  it('关键词不递归触发，删除画风后回到可用项', () => {
    const r=resolveScene({...base,sceneSettings:{pool:['gone'],rules:[
      {keywords:'rain',positive:'ocean',negative:'',remove:'',styleId:'gone'},
      {keywords:'ocean',positive:'sand',negative:'',remove:'',styleId:''},
    ]}}, plan, styles);
    expect(r.rules).toHaveLength(1);
    expect(r.randomized).toBe(false);
    expect(r.style.id).toBe('nai-a');
  });
});

it('精简导入：空规则、缺省模型和可选移除词不阻断出图，不改原始配置', () => {
  const partial = { sfw: { backend: 'openai' }, rules: [null, { keywords: 'rain', positive: 'mist' }], pool: null };
  const cfg = { ...base, oaiModel: 'original', sceneSettings: partial as unknown as SceneSettings };
  const r = resolveScene(cfg, plan, styles);
  expect(r.cfg).toMatchObject({ backend: 'openai', oaiModel: 'original' });
  expect(r.cfg.extraPositiveTags).toContain('mist');
  expect(r.rules).toHaveLength(1);
  expect(r.pool).toEqual([]);
  expect(partial.sfw).toEqual({ backend: 'openai' });
  expect(resolveScene({ ...cfg, sceneSettings: {rules: null} as unknown as SceneSettings }, plan, styles).rules).toEqual([]);
});

it('不因容错而把未知路由改投给默认服务', () => {
  const invalid = { sfw: { backend: 'not-configured' } } as unknown as SceneSettings;
  expect(() => resolveScene({ ...base, sceneSettings: invalid }, plan, styles)).toThrow('场景分流后端无效');
  const missing = { sfw: { model: 'unknown' } } as unknown as SceneSettings;
  expect(() => resolveScene({ ...base, sceneSettings: missing }, plan, styles)).toThrow('场景分流后端无效');
});
