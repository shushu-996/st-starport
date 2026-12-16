import { describe, expect, it } from 'vitest';
import { buildDirectorPrompt, isDirectorThinkingTruncatedError, isToolTransportUpstreamErrorMessage, parseDirectorPlans } from './illust';

const target = '山顶的雪线旁立着一面橙色信号旗。';
const long = '沿着蜿蜒的山路向上走。'.repeat(1100) + target;
const final = '{"sceneTags":"snow mountain"}';
const sample = '\x60\x60\x60json\n{"sceneTags":"bedroom"}\n\x60\x60\x60';

describe('星绘长楼与导演返回边界', () => {
  it.each([true, false])('保留整楼、划线和画面调整末尾，思维链开关 %s', enableNaiThinking => {
    const options = { messageText: long, charName: '甲', userName: '乙', enableNaiThinking };
    for (const maxImages of [1, 6]) {
      const q = buildDirectorPrompt({ ...options, maxImages });
      expect(q.messages.at(-1)?.content.includes(target)).toBe(true);
    }
    const q = buildDirectorPrompt({ ...options, messageText: '当前楼', focusPassage: long,
      selectionInstruction: '保留原样'.repeat(300) + '只画信号旗', recentContext: '前楼起点' + '过往'.repeat(500) });
    expect(q.user.includes(target)).toBe(true);
    expect(q.user.includes('前楼起点')).toBe(true);
    expect(q.user.includes('只画信号旗')).toBe(true);
    const many = buildDirectorPrompt({ ...options, messageText: '当前楼', focusPassages: [long, long + '第二处'] });
    expect(many.user.split(target)).toHaveLength(3);
  });

  it('最后的真实分镜覆盖围栏样例，兼容数组和别名', () => {
    expect(parseDirectorPlans('{"scenes":[{"sceneTags":"snow"},{}]}')[0].sceneTags).toBe('snow');
    expect(parseDirectorPlans(sample + '\n' + final)[0].sceneTags).toBe('snow mountain');
    const plans = parseDirectorPlans(sample + '\n[{"char_tags":"hat"},{"char_tags":"coat"}]', target, { maxImages: 2 });
    expect(plans.map(p => p.charDynamicTags)).toEqual(['hat', 'coat']);
    expect(parseDirectorPlans(sample + '\n[]', target, { minImages: 0 })).toEqual([]);
  });

  it.each(['{"error":"bad request"}', '{}', '{"cast":"char","captionZh":"无画面"}',
    '{"scenes":[{"sceneTags":"  "}]}', '{"sceneTags":{"error":"bad"}}',
    '<thinking>{"sceneTags":"bedroom"}</thinking>抱歉，无法回答',
    sample + '\n{}', sample + '\n{"char_tags":bad}', sample + '\n{"directorModeId":"x","sceneTags":"snow',
    sample + '\n{"sceneTags":"snow', sample + '\n{"error":"bad request"}'])('无效输出不能补成默认图 %s', raw => {
    expect(() => parseDirectorPlans(raw, target)).toThrow();
  });

  it.each(['<think>结束</think>', '[NAI 三层输出前思维链协议]', '结尾</thinking>', '<think>举例：' + final + '</think>'])(
    '没有最终答案不谎报长度或使用思考里的示例 %s', raw => {
      expect(() => parseDirectorPlans(raw)).toThrow();
      try { parseDirectorPlans(raw); } catch (e) { expect(isDirectorThinkingTruncatedError(e)).toBe(false); }
    });
  it('输入过长不会触发工具降级重试', () => {
    expect(isToolTransportUpstreamErrorMessage('HTTP 400: context_length_exceeded')).toBe(false);
  });
  it('不完整 JSON 单独提示', () => {
    expect(() => parseDirectorPlans('{"sceneTags":"snow')).toThrow(/JSON.*不完整/);
  });
});
