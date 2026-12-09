import { describe, expect, it } from 'vitest';
import { buildDirectorPrompt, parseDirectorPlans } from './illust';

describe('multi-segment selection illustration protocol', () => {
  it('formats multiple same-floor selected passages into a single 1-to-1 batch director prompt', () => {
    const res = buildDirectorPrompt({
      messageText: '第一段雨夜站台。\n\n第二段便利店热可可。\n\n第三段屋檐下并肩看霓虹。',
      charName: '伊兹卡特',
      userName: '贺西楼',
      focusPassages: [
        '第一段雨夜站台。',
        '第二段便利店热可可。',
        '第三段屋檐下并肩看霓虹。',
      ],
    });

    expect(res.user).toContain('<玩家同楼多段划线指定生图片段列表（共 3 段');
    expect(res.user).toContain('[片段 1]\n第一段雨夜站台。');
    expect(res.user).toContain('[片段 2]\n第二段便利店热可可。');
    expect(res.user).toContain('[片段 3]\n第三段屋檐下并肩看霓虹。');
    expect(res.system).toContain('scenes[0] 必须专门描绘 [片段 1]');
    expect(res.system).toContain('scenes[2] 必须专门描绘 [片段 3]');
  });

  it('binds each parsed scene 1-to-1 to its own selected segment anchorText', () => {
    const rawJson = JSON.stringify({
      scenes: [
        {
          cast: 'both',
          captionZh: '雨夜站台',
          charDynamicTags: 'holding umbrella',
          userDynamicTags: 'looking up',
          interactionTags: 'cowboy shot',
          sceneTags: 'rain, station',
        },
        {
          cast: 'char',
          captionZh: '递来热可可',
          charDynamicTags: 'handing cup',
          userDynamicTags: '',
          interactionTags: 'close-up',
          sceneTags: 'convenience store, warm lighting',
        },
        {
          cast: 'both',
          captionZh: '屋檐看霓虹',
          charDynamicTags: 'side glance',
          userDynamicTags: 'holding warm cup',
          interactionTags: 'from behind, medium shot',
          sceneTags: 'eaves, neon lights',
        },
      ],
    });

    const plans = parseDirectorPlans(
      rawJson,
      '第一段雨夜站台撑伞。\n\n第二段便利店递热可可。\n\n第三段屋檐下并肩看霓虹。',
      {
        minImages: 3,
        maxImages: 3,
        focusAnchors: [
          '第一段雨夜站台撑伞。',
          '第二段便利店递热可可。',
          '第三段屋檐下并肩看霓虹。',
        ],
      },
    );

    expect(plans).toHaveLength(3);
    expect(plans[0].anchorText).toBe('第一段雨夜站台撑伞。');
    expect(plans[1].anchorText).toBe('第二段便利店递热可可。');
    expect(plans[2].anchorText).toBe('第三段屋檐下并肩看霓虹。');
    expect(plans[1].captionZh).toBe('递来热可可');
  });
});
