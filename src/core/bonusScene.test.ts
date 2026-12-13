import { describe, expect, it } from 'vitest';
import { BUILTIN_BONUS_THEMES, parseDirectorPlans, parseSameRoundBonusEntries, validateAndAssemblePrompts,
  type DirectorScenePlan, type BonusIllustrationMeta } from './illust';
import { bonusOutputMatches, bonusPlanMatches, staleBonusRedraw } from './bonusScene';

const sea=BUILTIN_BONUS_THEMES.find(t=>t.id==='bn_deepsea_mermaid')!;
const ride=BUILTIN_BONUS_THEMES.find(t=>t.id==='bn_carousel_night')!;
const ids=[sea.id,ride.id];
const parse=(scenes:unknown[],bonusThemeIds=ids)=>parseDirectorPlans(JSON.stringify({scenes}),'',{bonusThemeIds,maxImages:bonusThemeIds.length});
const one={presetId:sea.id,sceneTags:'underwater coral reef',charDynamicTags:'mermaid, fish tail'};
const two={presetId:ride.id,sceneTags:'carousel at sunset'};
const wrong:DirectorScenePlan={cast:'char',anchorText:'',captionZh:sea.name,charDynamicTags:'sweater',userDynamicTags:'',interactionTags:'reading',sceneTags:'hotel suite, bed, lamp'};
const valid={...wrong,...one};

describe('bonus illustration association',()=>{
  it('binds before limiting results; unknown and duplicated IDs never consume the missing card',()=>{
    const scenes=[{presetId:'absent'},two,two,one];
    expect(parse(scenes).map(p=>[p.bonusPresetId,p.sceneTags])).toEqual([[sea.id,one.sceneTags],[ride.id,two.sceneTags]]);
    expect(parse([two,two]).map(p=>p.bonusPresetId)).toEqual([ride.id]);
    expect(parse([two]).map(p=>p.bonusPresetId)).toEqual([ride.id]);
    const result=parseSameRoundBonusEntries(JSON.stringify({bonus:scenes}),[sea,ride]);
    expect(result.map(p=>p.theme.id)).toEqual(ids);
    expect(result.map(p=>p.sceneTags)).toEqual([one.sceneTags,two.sceneTags]);
    expect(parseSameRoundBonusEntries(JSON.stringify({bonus:[{...two,presetId:'unknown'}]}),[sea])).toEqual([]);
  });
  it('supports anonymous single cards only inside an explicit bonus container',()=>{
    expect(parse([{sceneTags:'ocean'}],[sea.id])).toEqual([]);
    expect(parseDirectorPlans(JSON.stringify({bonus:[{sceneTags:'ocean'}]}),'',{bonusThemeIds:[sea.id]})[0].bonusPresetId).toBe(sea.id);
    expect(parse([{sceneTags:'ocean'}])).toEqual([]);
    expect(parse([{presetId:'missing'}],[sea.id])).toEqual([]);
    expect(parseDirectorPlans(JSON.stringify({scenes:[two]}))[0]).not.toHaveProperty('bonusPresetId');
    expect(parseDirectorPlans(JSON.stringify({bonus:[one]}),'',{bonusThemeIds:[sea.id]})[0].sceneTags).toBe(one.sceneTags);
  });
  it('does not count a matching title, negative terms, or unrelated atmosphere as visual evidence',()=>{
    expect(bonusPlanMatches(sea,wrong)).toBe(false);
    expect(bonusPlanMatches(sea,{...wrong,sceneTags:'ocean'})).toBe(false);
    expect(bonusPlanMatches(sea,{...wrong,cast:'scenery',sceneTags:'underwater'})).toBe(true);
    expect(bonusPlanMatches(ride,valid)).toBe(false);
    expect(bonusPlanMatches(ride,{...wrong,sceneTags:'merry-go-round'})).toBe(true);
    expect(bonusPlanMatches({...sea,builtin:false},wrong)).toBe(true);
    expect(bonusPlanMatches({...sea,prompt:'custom artwork'},wrong)).toBe(true);
    expect(bonusPlanMatches(sea,{...wrong,sceneTags:'underwater',presentCharacters:[{name:'A',dynamicTags:'fish_tail'}]})).toBe(true);
  });
  for(const backend of ['novelai','sdwebui','comfyui','openai'] as const){
    it('checks the final positive output for '+backend,()=>{
      const output=validateAndAssemblePrompts({backend,plan:valid,naiUseCharPrompts:true,suppressDefaultOutfit:true});
      expect(bonusOutputMatches(sea,valid,output,backend==='novelai')).toBe(true);
      const stale={...output,basePrompt:'hotel',fullPrompt:'hotel',negativePrompt:'mermaid ocean',characterPrompts:[]};
      expect(bonusOutputMatches(sea,valid,stale,backend==='novelai')).toBe(false);
      const item={plan:wrong,assembled:stale,backend,bonusMeta:{themeId:sea.id,themeName:sea.name} as BonusIllustrationMeta};
      expect(staleBonusRedraw(item)).toBe(true);
      expect(staleBonusRedraw({...item,plan:{...wrong,bonusPromptEdited:true}})).toBe(false);
      expect(staleBonusRedraw({...item,bonusMeta:undefined})).toBe(false);
    });
  }
});
