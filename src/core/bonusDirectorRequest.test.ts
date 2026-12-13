import {describe, expect, it} from 'vitest';
import {
  BUILTIN_BONUS_THEMES, buildBonusDirectorInstruction, buildSameRoundBonusInstruction,
  buildDirectorPrompt, type BonusThemePreset,
} from './illust';

const fish = BUILTIN_BONUS_THEMES.find(t => t.id === 'bn_deepsea_mermaid')!;
const fixture = {
  charName: '甲', userName: '乙', backend: 'novelai' as const,
  cardDesc: '青色眼睛', userPersonaDesc: '有一颗泪痣',
  charAnchor: {name: '甲', subjectTag: '1girl', tags: 'silver hair, cyan eyes', outfitTags: 'linen jacket', updatedAt: ''},
  messageText: '他们在酒店里说着悄悄话。', recentContext: '旧楼派对', liveMemoryContext: '账本西服',
  worldInfoContext: '世界书的客房', directorCustomPrompt: '偏'.repeat(1500) + '超出个人预算',
};
function standalone(themes: BonusThemePreset[], mood = false) {
  const instruction = buildBonusDirectorInstruction({
    themes, selectedCastNames:['甲','乙'], useStoryMood:mood, customNote:'最后一张加海螺', rng:()=>0.3,
  });
  return buildDirectorPrompt({
    ...fixture, minImages: themes.length, maxImages: themes.length,
    bonusTask:{kind:'standalone', instruction, useStoryMood:mood, restyleOnly:themes.every(t=>t.restyleOutfit)},
  });
}

describe('bonus director request boundaries',()=>{
  it('keeps every chosen theme and final wish independently of the personal prompt limit',()=>{
    for (const count of [1,2,3,6,20]) {
      const themes=[...BUILTIN_BONUS_THEMES.filter(t=>t!==fish).slice(0,count-1),fish];
      const d=standalone(themes);
      for (const t of themes) {
        expect(d.system).toContain(t.prompt);
        expect(d.system).toContain('presetId='+JSON.stringify(t.id));
      }
      expect(d.system.indexOf(fish.prompt)).toBeLessThan(d.system.indexOf('偏'.repeat(1500)));
      expect(d.system).toContain('最后一张加海螺');
      expect(d.system).not.toContain('超出个人预算');
      expect(d.messages.filter(m=>m.content.includes(fish.prompt))).toHaveLength(1);
    }
  });

  it('isolates AU from plot and outfit instructions without dropping identities',()=>{
    const d=standalone([fish]);
    const request=d.system+d.user;
    for (const token of ['青色眼睛','有一颗泪痣','silver hair','cyan eyes','主题指定的变身','"anchorText": ""']) expect(request).toContain(token);
    for (const token of ['linen jacket','仅正文真实发生','还原当楼','必须从<最新剧情正文>',fixture.messageText,fixture.recentContext,fixture.liveMemoryContext,fixture.worldInfoContext]) expect(request).not.toContain(token);
    const mood=standalone([fish],true);
    expect(mood.user).toContain(fixture.messageText);
    expect(mood.user).toContain('仅作情绪和关系参考');
    expect(mood.user).not.toContain(fixture.liveMemoryContext);
    expect(standalone([{...fish,restyleOutfit:false}]).user).toContain('linen jacket');
  });

  it('retains normal story instructions and every attached same-round bonus',()=>{
    const themes=[...BUILTIN_BONUS_THEMES.slice(0,5),fish];
    const instruction=buildSameRoundBonusInstruction({themes,wantNaturalLanguage:true,rng:()=>0.3});
    const normal=buildDirectorPrompt(fixture);
    const both=buildDirectorPrompt({...fixture,bonusTask:{kind:'sameRound',instruction}});
    expect(normal.system).not.toContain(fish.prompt);
    expect(both.system).toContain(instruction);
    expect(both.system).toContain(fixture.worldInfoContext);
    expect(both.user).toContain(fixture.messageText);
    expect(both.user).toContain(fixture.liveMemoryContext);
    expect(both.user).toContain('bonus 数组');
    expect(both.system).toContain('偏'.repeat(1500));
    expect(both.system).not.toContain('超出个人预算');
    expect(both.system).toContain('仅正文真实发生');
  });
});
